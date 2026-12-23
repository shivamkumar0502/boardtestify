import { test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/guest";
process.env.WEB_ORIGIN = "http://localhost:5173";
process.env.JWT_SECRET = "guest-attempt-fixture-secret-".repeat(4);

const m = await import("../backend/src/models.js");

test("guest takes a test, result stays locked until login, then moves to the account", async () => {
  const db = process.env.TEST_MONGODB_URI
    ? null
    : await MongoMemoryServer.create({ instance: { args: ["--nounixsocket"] } });
  let server;
  try {
    await m.connect(process.env.TEST_MONGODB_URI || db.getUri());
    const { app } = await import("../backend/src/app.js");
    const { tick } = await import("../backend/src/attempts.js");
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const client = () => {
      let cookie = "";
      return async (path, { body, token, method } = {}) => {
        const res = await fetch(
          `http://127.0.0.1:${server.address().port}/api${path}`,
          {
            method: method || (body ? "POST" : "GET"),
            headers: {
              "Content-Type": "application/json",
              ...(cookie ? { Cookie: cookie } : {}),
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: body && JSON.stringify(body),
          },
        );
        const set = res.headers.get("set-cookie");
        if (set) cookie = set.split(";")[0];
        return { status: res.status, data: await res.json() };
      };
    };
    const academic = {
      session: "2026-27",
      classLevel: "10",
      stream: "GENERAL",
      subjectId: "a".repeat(24),
    };
    const base = { academic, maximumMarks: 2, negativeMarks: 0, options: [] };
    const q1 = await m.QuestionModel.create({
      hash: "guest-q1",
      status: "PUBLISHED",
      version: 1,
      data: {
        ...base,
        type: "SINGLE_CHOICE",
        text: "2+2?",
        options: [
          { id: "a", text: "3" },
          { id: "b", text: "4" },
        ],
        correct: ["b"],
        explanation: "secret-explanation",
      },
    });
    const q2 = await m.QuestionModel.create({
      hash: "guest-q2",
      status: "PUBLISHED",
      version: 1,
      data: { ...base, type: "SHORT_ANSWER", text: "Why?", correct: [], rubric: [] },
    });
    const makeTest = (premium) =>
      m.TestModel.create({
        status: "PUBLISHED",
        version: 1,
        data: {
          title: "Guest test",
          academic,
          mode: "CBT",
          premium,
          durationMinutes: 30,
          sections: [
            { id: "s", title: "S", questionIds: [String(q1._id), String(q2._id)] },
          ],
        },
      });
    const free = await makeTest(false),
      paid = await makeTest(true);
    async function take(call) {
      const g = await call("/auth/guest", {
        body: { classLevel: "10", stream: "GENERAL" },
      });
      assert.equal(g.status, 201);
      assert.equal(g.data.user.guest, true);
      const token = g.data.token;
      const a = await call(`/tests/${free._id}/start`, { body: {}, token });
      assert.equal(a.status, 201);
      assert.ok(!JSON.stringify(a.data).includes("secret-explanation"));
      for (const [q, value] of [
        [q1, ["b"]],
        [q2, "Because"],
      ]) {
        const saved = await call(`/attempts/${a.data.id}/answer`, {
          method: "PUT",
          token,
          body: {
            questionId: String(q._id),
            version: 0,
            value,
            review: false,
            visited: true,
            attachmentIds: [],
          },
        });
        assert.equal(saved.status, 200, JSON.stringify(saved.data));
      }
      const sent = await call(`/attempts/${a.data.id}/submit`, { body: {}, token });
      assert.equal(sent.status, 200);
      assert.ok(!JSON.stringify(sent.data).includes("secret-explanation"));
      return { token, id: a.data.id };
    }

    const call = client();
    const { token, id } = await take(call);
    for (const path of [
      `/attempts/${id}/result`,
      `/attempts/${id}/result/`,
      `/attempts/${id}/result?x=/api/auth/me`,
      "/attempts",
      "/analytics",
      "/analytics/detailed",
      "/admin/users",
    ])
      assert.equal((await call(path, { token })).status, 403, path);
    assert.equal(
      (await call(`/attempts/${id}/retry`, { token, body: { filter: "UNANSWERED" } })).status,
      403,
    );
    assert.equal(
      (await call(`/tests/${paid._id}/start`, { token, body: {} })).status,
      402,
    );
    await tick();
    assert.equal((await m.Attempt.findById(id)).evaluationState, "PENDING");

    const account = {
      email: "student@example.test",
      password: "Secure-password-123",
    };
    const reg = await call("/auth/register", {
      body: { ...account, name: "Ravi", classLevel: "10", stream: "GENERAL" },
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.guest, undefined);
    const result = await call(`/attempts/${id}/result`, { token: reg.data.token });
    assert.equal(result.status, 200);
    assert.equal(result.data.awardedMarks, 2);
    assert.equal((await call("/auth/me", { token })).status, 401);
    await tick();
    assert.notEqual((await m.Attempt.findById(id)).evaluationState, "PENDING");

    // A signed-in account is never replaced by a guest session.
    const again = await call("/auth/guest", {
      body: { classLevel: "12", stream: "ARTS" },
    });
    assert.equal(again.data.user.email, account.email);

    // Existing account logs in on another device, identified by token alone.
    const other = await take(client());
    const login = await client()("/auth/login", {
      body: account,
      token: other.token,
    });
    assert.equal(login.status, 200);
    assert.equal(
      (await call(`/attempts/${other.id}/result`, { token: login.data.token })).status,
      200,
    );
    // Another student still cannot read it.
    const stranger = client();
    const s = await stranger("/auth/guest", {
      body: { classLevel: "10", stream: "GENERAL" },
    });
    assert.equal(
      (await stranger(`/attempts/${other.id}`, { token: s.data.token })).status,
      404,
    );
  } finally {
    if (server) await new Promise((r) => server.close(r));
    await mongoose.disconnect();
    await db?.stop();
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) =>
  JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
test("class 10 app data matches its source and every question is answerable", () => {
  const source = read("content/class10/questions.json");
  const index = read("frontend/public/class10/data/index.json");
  assert.equal(index.subjects.length, source.subjects.length);
  const ids = new Set();
  for (const subject of source.subjects) {
    const data = read(`frontend/public/class10/data/${subject.id}.json`);
    for (const chapter of subject.groups.flatMap((g) => g.chapters)) {
      assert.deepEqual(data[chapter.id], chapter.questions);
      for (const q of chapter.questions) {
        assert.ok(!ids.has(q.id), q.id);
        ids.add(q.id);
        assert.equal(new Set(q.options).size, 4, q.id);
        assert.ok(q.options[q.answer], q.id);
      }
    }
  }
});

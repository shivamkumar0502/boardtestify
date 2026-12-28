import { useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, MessageCircle, Youtube } from "lucide-react";
import { getLanguage, tr, useLanguage } from "@boardtestify/i18n";
import { api, setToken } from "./api";
import { Logo, Notice, useApp, withNext } from "./main";
import { SeriesLibrary } from "./series";
import { Class10Practice } from "./class10";

const WHATSAPP = "https://whatsapp.com/channel/0029VbEgt002kNFozQPduL47";
const YOUTUBE = "https://www.youtube.com/@NitianGurukul?sub_confirmation=1";
const STREAMS = ["SCIENCE", "ARTS", "COMMERCE"];

// Always optional: nothing on the site depends on joining or subscribing.
export function FollowLinks() {
  useLanguage();
  return (
    <div className="follow-links">
      <div>
        <strong>{tr("Study with Nitian Gurukul")}</strong>
        <small className="muted">
          {tr("Optional: get updates on WhatsApp and free classes on YouTube.")}
        </small>
      </div>
      <div className="follow-actions">
        <a
          className="button subtle"
          href={WHATSAPP}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={17} />
          {tr("Join WhatsApp channel")}
        </a>
        <a
          className="button subtle"
          href={YOUTUBE}
          target="_blank"
          rel="noreferrer"
        >
          <Youtube size={17} />
          {tr("Subscribe on YouTube")}
        </a>
      </div>
    </div>
  );
}
export function FreeTest() {
  useLanguage();
  const { user, guest, ready, setUser } = useApp();
  const [params, setParams] = useSearchParams();
  const [level, setLevel] = useState(
      params.get("class") === "12" ? "12" : guest?.classLevel || "10",
    ),
    [stream, setStream] = useState(
      STREAMS.includes(params.get("stream"))
        ? params.get("stream")
        : STREAMS.includes(guest?.stream)
          ? guest.stream
          : "SCIENCE",
    ),
    [choosing, setChoosing] = useState(params.has("class")),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (user) return <Navigate to="/app/tests" replace />;
  async function begin(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api("/auth/guest", {
        classLevel: level,
        stream: level === "10" ? "GENERAL" : stream,
        language: getLanguage(),
      });
      setToken(r.token);
      setUser(r.user);
      setChoosing(false);
      setParams({}, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header className="public-nav">
        <Logo />
        <div className="row">
          {guest && !choosing && (
            <button
              className="button ghost"
              onClick={() => {
                setParams({}, { replace: true });
                setChoosing(true);
              }}
            >
              {tr("Change class")}
            </button>
          )}
          <Link className="button ghost" to="/login">
            {tr("Log in")}
          </Link>
        </div>
      </header>
      {guest && !choosing ? (
        <main className="guest-main">
          <SeriesLibrary key={`${guest.classLevel}-${guest.stream}`} />
        </main>
      ) : (
        <main className="reset-wrap">
          <div className="panel">
            <span className="eyebrow">{tr("FREE TEST · NO LOGIN")}</span>
            <h2>{tr("Choose your class and start")}</h2>
            <p>
              {tr(
                "Take the test now. You only need to log in when you want to see your result.",
              )}
            </p>
            <form onSubmit={begin}>
              <div className="grid-two">
                <label>
                  {tr("Class")}
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <option value="10">{tr("Class 10")}</option>
                    <option value="12">{tr("Class 12")}</option>
                  </select>
                </label>
                {level === "12" && (
                  <label>
                    {tr("Stream")}
                    <select
                      value={stream}
                      onChange={(e) => setStream(e.target.value)}
                    >
                      {STREAMS.map((s) => (
                        <option key={s} value={s}>
                          {tr(s)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <Notice error>{error}</Notice>
              <button
                className="button primary full"
                disabled={busy || !ready}
              >
                {busy || !ready ? tr("Please wait…") : tr("Show tests")}{" "}
                <ArrowUpRight size={17} />
              </button>
            </form>
          </div>
          {level === "10" && <Class10Practice />}
        </main>
      )}
    </>
  );
}
export function ResultLocked() {
  useLanguage();
  const { id } = useParams();
  const next = `/result/${id}`;
  return (
    <div className="reset-wrap">
      <Logo />
      <div className="panel">
        <span className="list-icon">
          <Check size={20} />
        </span>
        <h2>{tr("Test submitted!")}</h2>
        <p>
          {tr(
            "Your answers are saved. Create a free account or log in to see your score and correct answers.",
          )}
        </p>
        <div className="follow-actions">
          <Link className="button primary" to={withNext("/register", next)}>
            {tr("Create account and see result")}
          </Link>
          <Link className="button ghost" to={withNext("/login", next)}>
            {tr("Log in and see result")}
          </Link>
        </div>
      </div>
      <FollowLinks />
      <Link className="muted small" to="/free-test">
        {tr("Take another test")}
      </Link>
    </div>
  );
}

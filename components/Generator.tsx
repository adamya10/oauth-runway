"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Guide } from "@/lib/guide.ts";
import { GuideView } from "./GuideView.tsx";

const STAGES = {
  research: "Reading the provider's own docs",
  try: "Asking the provider's server what it supports",
  write: "Writing your guide",
  check: "Checking every quote against the page it came from"
} as const;
type Line = { text: string; failed?: boolean };
type Event =
  | { type: "stage"; stage: keyof typeof STAGES }
  | { type: "search"; text: string }
  | { type: "read"; url: string; ok: boolean }
  | { type: "done"; id: string | null; guide: Guide }
  | { type: "error"; message: string }
  | { type: "beat" };

export function Generator() {
  const router = useRouter();
  const [app, setApp] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [known, setKnown] = useState<{ slug: string; app: string } | null>(null);
  const [guide, setGuide] = useState<Guide | null>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!busy) return;
    const t0 = Date.now();
    const t = setInterval(() => setSeconds(Math.round((Date.now() - t0) / 1000)), 1000);
    return () => clearInterval(t);
  }, [busy]);
  useEffect(() => {
    // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a cleanup.
    list.current?.scrollTo(0, list.current.scrollHeight);
  }, [lines]);

  async function run(fresh = false) {
    setBusy(true); setError(""); setKnown(null); setGuide(null); setLines([]); setSeconds(0); setStage("Starting");
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ app, fresh }) });
      if (!res.headers.get("content-type")?.includes("ndjson")) {
        const j = (await res.json().catch(() => ({}))) as { error?: string; existing?: { slug: string; app: string } };
        if (j.existing) setKnown(j.existing);
        else setError(j.error ?? "Something went wrong. Please try again.");
        return;
      }
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      let finished = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        const rows = buf.split("\n");
        buf = rows.pop() ?? "";
        for (const row of rows) {
          if (!row) continue;
          const ev = JSON.parse(row) as Event;
          if (ev.type === "stage") setStage(STAGES[ev.stage]);
          else if (ev.type === "search") setLines((l) => [...l, { text: `Searched for “${ev.text}”` }]);
          else if (ev.type === "read") setLines((l) => [...l, ev.ok ? { text: `Read ${ev.url}` } : { text: `Couldn't read ${ev.url || "a page"}`, failed: true }]);
          else if (ev.type === "error") { finished = true; setError(ev.message); }
          else if (ev.type === "done") {
            finished = true;
            if (ev.id) router.push(`/g/${ev.id}`);
            else setGuide(ev.guide);
          }
        }
      }
      if (!finished) setError("The connection dropped before the guide was ready. Please try again.");
    } catch {
      setError("We lost the connection. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form className="ask" onSubmit={(e) => { e.preventDefault(); void run(); }}>
        <label htmlFor="app" className="visually-hidden">App name or website</label>
        <input id="app" value={app} onChange={(e) => setApp(e.target.value)} placeholder="App name or website, like Airtable" required minLength={2} maxLength={120} autoComplete="off" disabled={busy} />
        <button type="submit" disabled={busy}>{busy ? "Working" : "Get the guide"}</button>
      </form>
      {known && (
        <p className="note measure" style={{ marginTop: "1.25rem" }} role="status">
          We already have a guide for {known.app}. <Link href={`/guides/${known.slug}`}>Open it</Link>, or{" "}
          <button className="quiet" style={{ marginTop: "0.5rem" }} onClick={() => void run(true)}>Watch the agent write a new one</button>
        </p>
      )}
      {error && <p className="error measure" style={{ marginTop: "1.25rem" }} role="alert">{error}</p>}
      {busy && (
        <div className="progress note">
          <h3 role="status">{stage}</h3>
          <p className="soft">{seconds} {seconds === 1 ? "second" : "seconds"} so far. This can take a few minutes, so keep this page open.</p>
          <ol ref={list}>{lines.map((l, i) => <li key={i} className={l.failed ? "failed" : undefined}>{l.text}</li>)}</ol>
        </div>
      )}
      {guide && (
        <div style={{ marginTop: "2.5rem" }}>
          <p className="note warn measure">Saving isn't set up on this site, so this guide has no link. Download it before you leave.</p>
          <GuideView g={guide} canLink={false} />
        </div>
      )}
    </div>
  );
}

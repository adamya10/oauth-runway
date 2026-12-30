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
type Line = { tag: "start" | "step" | "search" | "read" | "skip"; text: string };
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
          if (ev.type === "stage") { setStage(STAGES[ev.stage]); setLines((l) => [...l, { tag: "step", text: STAGES[ev.stage] }]); }
          else if (ev.type === "search") setLines((l) => [...l, { tag: "search", text: ev.text }]);
          else if (ev.type === "read") setLines((l) => [...l, ev.ok ? { tag: "read", text: ev.url } : { tag: "skip", text: `Couldn't open ${ev.url || "a page"}` }]);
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
      <div className="term">
        <form className="ask" onSubmit={(e) => { e.preventDefault(); void run(); }}>
          <label htmlFor="app"><span aria-hidden="true">$ runway</span><span className="visually-hidden">App name or website</span></label>
          <input id="app" value={app} onChange={(e) => setApp(e.target.value)} placeholder="e.g. airtable" required minLength={2} maxLength={120} autoComplete="off" autoCapitalize="off" spellCheck={false} disabled={busy} />
          <button type="submit" disabled={busy}>{busy ? "Running" : "Run"}</button>
        </form>
        <div className="out">
          {busy && (
            <>
              <p className="visually-hidden" role="status">{stage}</p>
              <ol ref={list}>{lines.map((l, i) => <li key={i}><b className={l.tag}>{l.tag}</b><span>{l.text}</span></li>)}</ol>
              <p className="line now"><b className="step">{seconds}s</b><span>This can take a few minutes, so keep this page open.<i className="caret" aria-hidden="true" /></span></p>
            </>
          )}
          {!busy && error && <p className="line" role="alert"><b className="error">error</b><span>{error}</span></p>}
          {!busy && !error && known && (
            <div role="status">
              <p className="line"><b className="read">found</b><span>We already have a guide for {known.app}. <Link href={`/guides/${known.slug}`}>Open it</Link></span></p>
              <p className="line"><b className="step">or</b><span><button type="button" className="textlink" onClick={() => void run(true)}>watch the agent write a new one</button></span></p>
            </div>
          )}
          {!busy && !error && !known && !guide && (
            <>
              <p className="line"><b className="step">e.g.</b><span>What we found when an agent followed our own <Link href="/guides/github">GitHub guide</Link>:</span></p>
              <p className="line"><b className="read">tried</b><span>registered an app, signed in, landed on the right page</span></p>
              <p className="line"><b className="skip">open</b><span>creating the client secret is not confirmed</span></p>
              <p className="line"><b className="read">done</b><span>Easy. About 15 minutes. No approval wait to start.</span></p>
            </>
          )}
          {!busy && guide && <p className="line"><b className="read">done</b><span>Your guide is below.</span></p>}
        </div>
      </div>
      {guide && (
        <div style={{ marginTop: "2.5rem" }}>
          <p className="note warn measure">Saving isn't set up on this site, so this guide has no link. Download it before you leave.</p>
          <GuideView g={guide} canLink={false} />
        </div>
      )}
    </div>
  );
}

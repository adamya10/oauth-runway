"use client";
import { useState } from "react";
import { toMarkdown, type Guide } from "@/lib/guide.ts";

export function ShareBar({ guide, canLink }: { guide: Guide; canLink: boolean }) {
  const [said, setSaid] = useState("");
  const copy = async (text: string, ok: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid(ok);
    } catch {
      setSaid("Your browser blocked copying. Use Download instead.");
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toMarkdown(guide)], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${guide.app.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "guide"}-oauth-guide.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaid("Downloaded.");
  };
  return (
    <div>
      <div className="actions">
        {canLink && <button className="quiet" onClick={() => copy(location.origin + location.pathname, "Link copied.")}>Copy link</button>}
        <button className="quiet" onClick={() => copy(toMarkdown(guide), "Guide copied. Paste it into your agent or your team chat.")}>Copy for an agent</button>
        <button className="quiet" onClick={download}>Download</button>
      </div>
      <p className="soft" role="status" style={{ minHeight: "1.6em", fontSize: "0.9375rem", marginTop: "0.35rem" }}>{said}</p>
    </div>
  );
}

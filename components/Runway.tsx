import Link from "next/link";
import { PixelIcon } from "./PixelIcon.tsx";
import type { Guide } from "@/lib/guide.ts";

const MAX = 90;
// Stretched scale: an hour and a quarter both need to be visible.
const pos = (days: number) => (Math.log1p(Math.min(Math.max(days, 0), MAX) * 4) / Math.log1p(MAX * 4)) * 100;
const TICKS: [string, number][] = [["Today", 0], ["1 day", 1], ["1 week", 7], ["1 month", 30], ["3 months", 90]];

export function Track({ g }: { g: Guide }) {
  const work = Math.max(pos(g.handsOnMinutes / 480), 1.5);
  const end = Math.max(pos(g.handsOnMinutes / 480 + g.waitDays), work);
  return (
    <div className="track" aria-hidden="true">
      <div className="bar work" style={{ width: `${work}%` }} />
      {g.waitDays > 0 && <div className="bar waiting" style={{ left: `calc(${work}% + 2px)`, width: `calc(${end - work}% - 2px)` }} />}
    </div>
  );
}

export function Scale() {
  return (
    <div className="scale" aria-hidden="true">
      <div />
      <div className="ticks">{TICKS.map(([t, d]) => <span key={t} style={{ left: `${pos(d)}%` }}>{t}</span>)}</div>
    </div>
  );
}

export function Key() {
  return (
    <p className="key soft">
      <span><i className="bar work" />Your work</span>
      <span><i className="bar waiting" />Waiting for approval, slowest route</span>
    </p>
  );
}

export function Runway({ guides }: { guides: Guide[] }) {
  const sorted = [...guides].sort((a, b) => a.waitDays - b.waitDays || a.handsOnMinutes - b.handsOnMinutes);
  return (
    <div className="runway">
      <Scale />
      {sorted.map((g) => (
        <Link key={g.slug} href={`/guides/${g.slug}`} className="row">
          <span className="name"><PixelIcon slug={g.slug} />{g.app}</span>
          <Track g={g} />
          <span className="said">{g.difficulty}. {g.handsOn}. Approval wait: {g.wait.charAt(0).toLowerCase() + g.wait.slice(1)}.</span>
        </Link>
      ))}
      <Key />
    </div>
  );
}

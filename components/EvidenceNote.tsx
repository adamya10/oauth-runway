import { EVIDENCE_LABELS, safeHttpUrl, type Evidence } from "@/lib/guide.ts";

export function EvidenceNote({ e }: { e: Evidence }) {
  const url = safeHttpUrl(e.url);
  return (
    <span className={`ev ${e.status}`}>
      <b title={EVIDENCE_LABELS[e.status].long}>{EVIDENCE_LABELS[e.status].short}</b>
      {url && <>: <a href={url} target="_blank" rel="noreferrer nofollow">{new URL(url).host}</a></>}
      {e.status === "quoted" && e.quote && <>, “{e.quote}”</>}
      {e.note && <>. {e.note}</>}
    </span>
  );
}

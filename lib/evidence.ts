// The part that keeps the agent honest. The model says where a claim came from;
// this code checks the page it actually read and downgrades what it can't find.
import type { Evidence, Guide } from "./guide.ts";

export type Page = { url: string; text: string };

const MIN_WORDS = 4;

// Compare words only: punctuation, markdown marks, case and spacing all differ
// between a rendered page and the text the agent was given.
export function words(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}']+/gu, " ")
    .replace(/(^|\s)'+|'+(?=\s|$)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function sameUrl(a: string, b: string): boolean {
  const key = (u: string) => {
    try {
      const x = new URL(u);
      return x.host.replace(/^www\./, "") + x.pathname.replace(/\/+$/, "") + x.search;
    } catch {
      return u;
    }
  };
  return key(a) === key(b);
}

export function pageHasQuote(page: Page, quote: string): boolean {
  const q = words(quote);
  if (q.split(" ").length < MIN_WORDS) return false;
  return ` ${words(page.text)} `.includes(` ${q} `);
}

export function checkEvidence(e: Evidence, pages: Page[]): Evidence {
  // A live run never tests anything by hand, whatever the model says.
  if (e.status === "estimate") return { status: "estimate", note: e.note };
  if (e.status === "unconfirmed") return { ...e, quote: undefined };
  if (!e.quote || !e.url) {
    return { ...e, status: "unconfirmed", note: e.note ?? "No exact words were given to check." };
  }
  const cited = pages.find((p) => sameUrl(p.url, e.url!));
  if (cited && pageHasQuote(cited, e.quote)) return { ...e, status: "quoted" };
  const other = pages.find((p) => pageHasQuote(p, e.quote!));
  if (other) return { ...e, status: "quoted", url: other.url };
  return {
    ...e,
    status: "unconfirmed",
    note: cited
      ? "The agent read this page, but its exact words were not found there."
      : "The agent did not open this page, so the claim was not checked."
  };
}

export function checkGuide(g: Guide, pages: Page[]): Guide {
  return {
    ...g,
    testedByHand: undefined,
    waitEvidence: checkEvidence(g.waitEvidence, pages),
    requirements: g.requirements.map((r) => ({ ...r, evidence: checkEvidence(r.evidence, pages) })),
    steps: g.steps.map((s) => ({ ...s, evidence: checkEvidence(s.evidence, pages) })),
    blockers: g.blockers.map((b) => ({ ...b, evidence: checkEvidence(b.evidence, pages) }))
  };
}

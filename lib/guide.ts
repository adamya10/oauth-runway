// The shape of a guide, shared by the library, the live agent and the pages.

export type Difficulty = "Easy" | "Medium" | "Hard";

// How we know something. The labels a reader sees are in EVIDENCE_LABELS.
export type EvidenceStatus =
  | "tested" // done on the provider's real site, by an agent or a person
  | "quoted" // the exact words were found on the cited page by our code
  | "docs" // read in the provider's docs, exact words not re-checked by code
  | "estimate" // our judgment, not a fact from a source
  | "unconfirmed"; // we could not back this up

export type Evidence = {
  status: EvidenceStatus;
  url?: string;
  quote?: string; // a few exact words from the page
  note?: string;
};

export type Claim = { text: string; evidence: Evidence };

export type Step = {
  title: string;
  detail: string;
  owner: "you" | "agent" | "both";
  evidence: Evidence;
};

export type Blocker = { problem: string; fix: string; evidence: Evidence };

export type Route = {
  name: string;
  goodFor: string;
  approval: string;
  wait: string;
};

export type Guide = {
  slug: string;
  app: string;
  website: string;
  source: "library" | "live";
  checkedOn: string; // YYYY-MM-DD
  oauthSupport: "yes" | "no" | "unclear";
  difficulty: Difficulty;
  verdict: string; // one or two sentences: the answer
  handsOn: string; // e.g. "About 15 minutes"
  wait: string; // e.g. "None" or "Up to 12 weeks"
  handsOnMinutes: number; // rough upper figure, used only to draw the bar
  waitDays: number; // rough upper figure, used only to draw the bar
  waitEvidence: Evidence; // the wait is the headline claim, so it needs a source too
  routes: Route[];
  requirements: Claim[];
  steps: Step[];
  blockers: Blocker[];
  agentCan: string[];
  youMust: string[];
  unknowns: string[];
  testedByHand?: string; // what a person tried, and what happened
  attempts?: Attempt[]; // what our code tried against the provider itself
};

// A real request our code made to the provider, and what came back.
export type Attempt = { host: string; url: string; ok: boolean; result: string };

export const EVIDENCE_LABELS: Record<EvidenceStatus, { short: string; long: string }> = {
  tested: { short: "Tried for real", long: "An agent or a person did this on the provider's real site, and we describe what happened." },
  quoted: { short: "Matched to source", long: "Our code found these exact words on the linked page." },
  docs: { short: "From the docs", long: "Read in the provider's docs. The exact wording has not been re-checked by code." },
  estimate: { short: "Our estimate", long: "A judgment call, not a fact from a source." },
  unconfirmed: { short: "Not confirmed", long: "We could not back this up. Check it before you rely on it." }
};

export function allEvidence(g: Guide): Evidence[] {
  return [
    g.waitEvidence,
    ...g.requirements.map((r) => r.evidence),
    ...g.steps.map((s) => s.evidence),
    ...g.blockers.map((b) => b.evidence)
  ];
}

export function tally(g: Guide): Record<EvidenceStatus, number> {
  const t: Record<EvidenceStatus, number> = { tested: 0, quoted: 0, docs: 0, estimate: 0, unconfirmed: 0 };
  for (const e of allEvidence(g)) t[e.status] += 1;
  return t;
}

export function safeHttpUrl(u: string | undefined): string | undefined {
  if (!u) return undefined;
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : undefined;
  } catch {
    return undefined;
  }
}

const OWNER = { you: "You", agent: "An agent can do this", both: "You, with an agent's help" } as const;

export function toMarkdown(g: Guide): string {
  const cite = (e: Evidence) => {
    const url = safeHttpUrl(e.url);
    return ` _(${EVIDENCE_LABELS[e.status].short}${url ? `: ${url}` : ""}${e.note ? `. ${e.note}` : ""})_`;
  };
  const out: string[] = [
    `# Setting up an OAuth app for ${g.app}`,
    "",
    g.verdict,
    "",
    `- **Difficulty:** ${g.difficulty}`,
    `- **Hands-on time:** ${g.handsOn} (our estimate)`,
    `- **Waiting for approval:** ${g.wait}${cite(g.waitEvidence)}`,
    `- **Checked on:** ${g.checkedOn}`,
    `- **Tried for real:** ${g.testedByHand ?? "Not yet"}`,
    ""
  ];
  if (g.routes.length) {
    out.push("## Pick your route", "", "| Route | Good for | Approval | Wait |", "| --- | --- | --- | --- |");
    const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
    for (const r of g.routes) out.push(`| ${cell(r.name)} | ${cell(r.goodFor)} | ${cell(r.approval)} | ${cell(r.wait)} |`);
    out.push("");
  }
  if (g.requirements.length) out.push("## Before you start", "", ...g.requirements.map((r) => `- [ ] ${r.text}${cite(r.evidence)}`), "");
  if (g.steps.length) {
    out.push("## Steps", "");
    g.steps.forEach((s, i) => out.push(`${i + 1}. **${s.title}** (${OWNER[s.owner]})  `, `   ${s.detail}${cite(s.evidence)}`));
    out.push("");
  }
  if (g.blockers.length) out.push("## If you get stuck", "", ...g.blockers.map((b) => `- **${b.problem}** ${b.fix}${cite(b.evidence)}`), "");
  out.push("## Who does what", "", "**An agent can:**", ...g.agentCan.map((x) => `- ${x}`), "", "**You need to:**", ...g.youMust.map((x) => `- ${x}`), "");
  if (g.attempts?.length) out.push("## What our code tried", "", ...g.attempts.map((a) => `- ${a.result} (${a.url})`), "");
  if (g.unknowns.length) out.push("## What we could not confirm", "", ...g.unknowns.map((x) => `- ${x}`), "");
  return out.join("\n");
}

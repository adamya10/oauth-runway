import type { Metadata } from "next";
import Link from "next/link";
import { EVIDENCE_LABELS, tally } from "@/lib/guide.ts";
import { checksRanOn, library } from "@/lib/library.ts";

export const metadata: Metadata = { title: "How we check" };

const FOUND: { h: string; p: string; href?: string; link?: string }[] = [
  { h: "We read a guide the agent wrote live", p: "We asked for Linear, which isn't in our library. The code matched 13 of 15 claims to Linear's pages and marked two as not confirmed. We then checked two of the matched claims ourselves, the separate workspace advice and the link that fills in the setup form, and both were right. We also saw that the chart looked like no wait when the truth was no stated wait, so it now says so.", href: "/g/20261230-ad85fd28be31", link: "See the Linear guide" },
  { h: "We registered a real GitHub app, and the guide changed", p: "An agent followed our own steps in a real account. GitHub's form says redirect URI where we said callback URL, and it has a wildcard option we hadn't warned about. It also showed us the exact error for a wrong address, and that new apps look unproven to users. An agent could fill in the form itself, so we changed who does those steps." },
  { h: "Slack has old and new rules online at the same time", p: "Some Slack pages say you need 5 active workspaces and about 7 weeks. The newer ones say 10 workspaces and up to 10 weeks, plus a first check of up to 10 business days. We used the newer pages." },
  { h: "Notion's review is easy to misread", p: "Its docs say public connections must pass a security review. The rest of the sentence matters: that is only to be listed in the Marketplace. You can connect users without it." },
  { h: "Google has two different limits of 100", p: "One is 100 test users you add by hand, who lose access after 7 days. The other is 100 new users for the whole life of an unverified app, and it can't be reset. The guide keeps them apart." },
  { h: "We got Gmail's wait wrong at first", p: "Our first version said Google only promises several weeks for apps that read email. One quote failed our code's check, so we went back and found a second Google page that estimates 6 weeks. We corrected the guide." }
];
const OPEN = [
  "We didn't create a client secret on GitHub, so that step is still marked not confirmed.",
  "Only the GitHub guide has been tried for real. Notion, Slack and Gmail come from their docs.",
  "Google doesn't publish the price of the outside security assessment.",
  "Composio's list of ready-made apps didn't load for our reader, so each guide links to it instead of telling you what's on it."
];

export default function Page() {
  return (
    <>
      <section className="guide-head">
        <h1>How we check</h1>
        <p className="lead">A confident guide that is wrong can cost you weeks. So every step carries a label that says how we know it.</p>
      </section>
      <section className="block">
        <h2>What the labels mean</h2>
        <dl className="measure" style={{ display: "grid", gap: "0.9rem" }}>
          {Object.entries(EVIDENCE_LABELS).map(([k, l]) => <div key={k}><dt><b>{l.short}</b></dt><dd>{l.long}</dd></div>)}
        </dl>
      </section>
      <section className="block">
        <h2>What happens when the agent writes a guide</h2>
        <ol className="steps measure">
          <li><div><h3>It reads</h3><p>The agent searches, then opens the provider's own pages. You see each one as it happens.</p></div></li>
          <li><div><h3>It tries</h3><p>Our code asks the provider's server whether it publishes its OAuth settings and lets software register itself. We don't log in or create anything.</p></div></li>
          <li><div><h3>It writes</h3><p>The agent uses only those pages, and copies a few exact words for each claim.</p></div></li>
          <li><div><h3>We check it</h3><p>Our code, not the AI, looks for those words on the page. If they aren't there, the claim is marked not confirmed.</p></div></li>
        </ol>
        <p className="measure soft">This proves the words are on the page. It doesn't prove the agent understood them, so the link is always there for you to look.</p>
      </section>
      <section className="block">
        <h2>Where the ready-made guides stand</h2>
        <div className="scroll" tabIndex={0} role="region" aria-label="Evidence by guide">
          <table>
            <thead><tr><th scope="col">Guide</th>{Object.values(EVIDENCE_LABELS).map((l) => <th scope="col" key={l.short}>{l.short}</th>)}</tr></thead>
            <tbody>{library.map((g) => { const t = tally(g); return <tr key={g.slug}><th scope="row">{g.app}</th><td>{t.tested}</td><td>{t.quoted}</td><td>{t.docs}</td><td>{t.estimate}</td><td>{t.unconfirmed}</td></tr>; })}</tbody>
          </table>
        </div>
        <p className="measure soft">{checksRanOn ? `Our code last looked for the quotes on ${checksRanOn}.` : "Our code hasn't run its quote check on this copy yet, so nothing is marked as matched."}</p>
      </section>
      <section className="block">
        <h2>What checking changed</h2>
        <ul className="plain measure">{FOUND.map((f) => <li key={f.h}><h3>{f.h}</h3><p>{f.p}{f.href && <> <Link href={f.href}>{f.link}</Link>.</>}</p></li>)}</ul>
      </section>
      <section className="block">
        <h2>What we couldn't confirm</h2>
        <ul className="bullets measure">{OPEN.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
    </>
  );
}

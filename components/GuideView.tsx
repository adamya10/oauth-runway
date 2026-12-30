import { allEvidence, tally, type Guide } from "@/lib/guide.ts";
import { EvidenceNote } from "./EvidenceNote.tsx";
import { PixelIcon } from "./PixelIcon.tsx";
import { Key, Scale, Track } from "./Runway.tsx";
import { ShareBar } from "./ShareBar.tsx";

const OWNER = { you: "You do this", agent: "An agent can do this", both: "You, with an agent's help" } as const;

export function GuideView({ g, canLink }: { g: Guide; canLink: boolean }) {
  const t = tally(g);
  const total = allEvidence(g).length;
  const parts = [
    t.tested && `${t.tested} tried for real`,
    t.quoted && `${t.quoted} matched word for word to the source`,
    t.docs && `${t.docs} read in the docs`,
    t.estimate && `${t.estimate} our own estimate`,
    t.unconfirmed && `${t.unconfirmed} not confirmed`
  ].filter(Boolean);
  return (
    <article>
      <div className="guide-head">
        <h1 className="with-icon"><PixelIcon slug={g.slug} size={48} />{g.app} OAuth app</h1>
        <p className="lead">{g.verdict}</p>
        {g.oauthSupport !== "yes" && (
          <p className="note warn measure">{g.oauthSupport === "no" ? `As far as we could find, ${g.app} doesn't offer OAuth to outside developers. The steps below cover what it offers instead.` : `We couldn't confirm that ${g.app} offers OAuth to outside developers. Ask them before you build.`}</p>
        )}
        <dl className="facts">
          <div><dt>Difficulty</dt><dd>{g.difficulty}</dd></div>
          <div><dt>Your work</dt><dd>{g.handsOn}<span className="ev estimate"><b>Our estimate</b></span></dd></div>
          <div><dt>Waiting for approval</dt><dd>{g.wait}<EvidenceNote e={g.waitEvidence} /></dd></div>
        </dl>
        <div className="runway">
          <Scale />
          <div className="row"><span className="name"><PixelIcon slug={g.slug} />{g.app}</span><Track g={g} /></div>
          <Key />
          {g.waitDays === 0 && g.waitEvidence.status === "unconfirmed" && <p className="ev unconfirmed"><b>No wait is drawn because none is stated.</b> That doesn't mean there isn't one.</p>}
        </div>
        <ShareBar guide={g} canLink={canLink} />
      </div>

      <section className="block note measure">
        <h2>Do you need your own app?</h2>
        <p>Maybe not. If you use Composio, first check whether it already has a <a href="https://docs.composio.dev/toolkits/managed-auth" target="_blank" rel="noreferrer">ready-made app for {g.app}</a>. You need your own when you want your name on the consent screen, permissions the ready-made app doesn't ask for, or your own rate limits. <a href="https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app" target="_blank" rel="noreferrer">See how to choose</a>.</p>
      </section>

      {g.routes.length > 0 && (
        <section className="block">
          <h2>Pick your route</h2>
          <div className="scroll" tabIndex={0} role="region" aria-label="Routes">
            <table>
              <thead><tr><th scope="col">Route</th><th scope="col">Good for</th><th scope="col">Who approves</th><th scope="col">Wait</th></tr></thead>
              <tbody>{g.routes.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td>{r.goodFor}</td><td>{r.approval}</td><td>{r.wait}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      {g.requirements.length > 0 && (
        <section className="block">
          <h2>Have these ready</h2>
          <ul className="plain measure">{g.requirements.map((r) => <li key={r.text}>{r.text}<EvidenceNote e={r.evidence} /></li>)}</ul>
        </section>
      )}

      <section className="block">
        <h2>What to do, in order</h2>
        <ol className="steps">
          {g.steps.map((s) => (
            <li key={s.title}>
              <div>
                <div className="stephead"><h3>{s.title}</h3><span className={`owner ${s.owner}`}>{OWNER[s.owner]}</span></div>
                <p className="measure">{s.detail}</p>
                <EvidenceNote e={s.evidence} />
              </div>
            </li>
          ))}
        </ol>
        {g.source === "library" && <p className="measure soft">Using Composio? Its dashboard shows the callback URL to paste into {g.app}. When you're done, add your client ID and secret there as a new auth config.</p>}
      </section>

      {g.blockers.length > 0 && (
        <section className="block">
          <h2>If you get stuck</h2>
          <ul className="plain measure">{g.blockers.map((b) => <li key={b.problem}><h3>{b.problem}</h3><p>{b.fix}</p><EvidenceNote e={b.evidence} /></li>)}</ul>
        </section>
      )}

      <section className="block two">
        <div><h3>An agent can</h3><ul className="bullets">{g.agentCan.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div><h3>You need to</h3><ul className="bullets">{g.youMust.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </section>

      <section className="block note">
        <h2>How sure are we?</h2>
        <div className="measure" style={{ display: "grid", gap: "0.9rem" }}>
          <p>Of {total} claims: {parts.join(", ")}. Checked on {g.checkedOn}.</p>
          <p><b>Tried for real:</b> {g.testedByHand ?? "Not yet. Nobody has followed these steps start to finish."}</p>
          {g.attempts && g.attempts.length > 0 && <div><b>What our code tried:</b><ul className="bullets">{g.attempts.map((a) => <li key={a.host}>{a.result}</li>)}</ul></div>}
          {g.unknowns.length > 0 && <div><b>Confirm these yourself:</b><ul className="bullets">{g.unknowns.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          {g.source === "live" && <p className="soft">An AI agent wrote this guide from the pages it opened. The route table and the summary at the top aren't checked line by line, so follow the links before you plan around them.</p>}
        </div>
      </section>
    </article>
  );
}

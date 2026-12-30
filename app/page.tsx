import Link from "next/link";
import { Generator } from "@/components/Generator.tsx";
import { PixelDev } from "@/components/PixelDev.tsx";
import { Runway } from "@/components/Runway.tsx";
import { library } from "@/lib/library.ts";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="intro">
          <h1>Will your OAuth app take an hour or three months?</h1>
          <p className="lead">Before your users can connect an app to your agent, you may need to register with that provider and wait for approval. Find out what it takes and what to do first.</p>
        </div>
        <PixelDev />
        <Generator />
      </section>
      <section className="block" id="guides">
        <h2>Ready-made guides</h2>
        <Runway guides={library} />
      </section>
      <section className="block two">
        <div>
          <h2>Not on the list?</h2>
          <p style={{ marginTop: "0.75rem" }}>Type its name above. An agent reads the provider's own docs, writes a guide while you watch and gives you a link to share.</p>
        </div>
        <div>
          <h2>Can you trust it?</h2>
          <p style={{ marginTop: "0.75rem" }}>Every step says whether it was tested, matched to a source, estimated or not confirmed. <Link href="/how-we-check">See how we check</Link>.</p>
        </div>
      </section>
    </>
  );
}

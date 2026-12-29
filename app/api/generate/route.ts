import Anthropic from "@anthropic-ai/sdk";
import { GuideError, makeGuide } from "@/lib/agent.ts";
import { library } from "@/lib/library.ts";
import { saveGuide, startRun } from "@/lib/store.ts";

export const maxDuration = 300;

const LIMIT = Number(process.env.DAILY_LIMIT) || 40;

function friendly(err: unknown): string {
  if (err instanceof GuideError) return err.message;
  if (err instanceof Anthropic.AuthenticationError) return "The Claude API key was not accepted. The site owner needs to check it.";
  if (err instanceof Anthropic.APIError && /credit balance/i.test(err.message)) return "This site has run out of Claude API credits. The ready-made guides still work.";
  if (err instanceof Anthropic.RateLimitError) return "Too many guides are being written right now. Try again in a minute.";
  return "Something went wrong while writing this guide. Please try again.";
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { app?: unknown; fresh?: unknown } | null;
  const app = typeof body?.app === "string" ? body.app.trim().replace(/\s+/g, " ") : "";
  if (app.length < 2 || app.length > 120) return Response.json({ error: "Type an app name or a website address." }, { status: 400 });

  const bare = app.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  const known = library.find((g) => [g.slug, g.app.toLowerCase(), new URL(g.website).host.replace(/^www\./, "")].includes(bare));
  if (known && body?.fresh !== true) return Response.json({ existing: { slug: known.slug, app: known.app } });

  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "Live guides are switched off because no Claude API key is set. The ready-made guides still work." }, { status: 503 });
  if (!(await startRun(LIMIT))) return Response.json({ error: "Today's limit for live guides has been reached. The ready-made guides still work." }, { status: 429 });

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: unknown) => {
        try {
          controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
        } catch {
          // the reader left; let the run finish so the guide is still saved
        }
      };
      const beat = setInterval(() => send({ type: "beat" }), 10_000);
      try {
        const guide = await makeGuide(app, send);
        const id = await saveGuide(guide).catch((e) => (console.error("save failed", e), null));
        send({ type: "done", id, guide });
      } catch (err) {
        console.error("guide failed", err);
        send({ type: "error", message: friendly(err) });
      } finally {
        clearInterval(beat);
        try {
          controller.close();
        } catch {}
      }
    }
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}

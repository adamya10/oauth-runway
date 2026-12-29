// Opens every page our ready-made guides cite, looks for the exact words we quoted,
// and asks each provider's server for its OAuth settings. Runs before each build.
// It never fails the build: a claim we can't match just keeps its weaker label.
import { writeFile } from "node:fs/promises";
import { pageHasQuote } from "../lib/evidence.ts";
import { allEvidence, type Attempt } from "../lib/guide.ts";
import { oauthHosts, rawLibrary } from "../lib/library.ts";
import { probe } from "../lib/probe.ts";

const toText = (html: string) =>
  html
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(a|b|i|em|strong|span|code)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(rsquo|lsquo|apos);/g, "'")
    .replace(/&(quot|ldquo|rdquo);/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

const cache = new Map<string, Promise<string | null>>();
const open = (url: string) => {
  if (!cache.has(url)) {
    cache.set(url, fetch(url, { headers: { "user-agent": "Mozilla/5.0 (oauth-runway source check)" }, signal: AbortSignal.timeout(15_000) })
      .then(async (r) => (r.ok ? toText(await r.text()) : null))
      .catch(() => null));
  }
  return cache.get(url)!;
};

const results = (
  await Promise.all(
    rawLibrary.flatMap((g) =>
      allEvidence(g)
        .filter((e) => e.status === "docs" && e.quote && e.url)
        .map(async (e) => {
          const text = await open(e.url!);
          const found = text !== null && pageHasQuote({ url: e.url!, text }, e.quote!);
          return { slug: g.slug, url: e.url!, quote: e.quote!, opened: text !== null, found };
        })
    )
  )
);

const attempts: Record<string, Attempt[]> = {};
for (const [slug, hosts] of Object.entries(oauthHosts)) attempts[slug] = (await Promise.all(hosts.map(probe))).filter((a): a is Attempt => a !== null);

const opened = results.some((r) => r.opened);
await writeFile(new URL("../data/source-checks.json", import.meta.url), JSON.stringify({ ranOn: opened ? new Date().toISOString().slice(0, 10) : null, results, attempts }, null, 2) + "\n");
console.log(`Source check: ${results.filter((r) => r.found).length} of ${results.length} quotes matched, ${results.filter((r) => !r.opened).length} pages would not open.`);
for (const r of results.filter((x) => !x.found)) console.log(`  ${r.opened ? "not found" : "not opened"}: ${r.slug}: "${r.quote}" ${r.url}`);

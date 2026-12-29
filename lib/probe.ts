// The part of "try the setup" that needs no login: ask the provider's own server
// whether it publishes its OAuth settings, and whether software may register itself.
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import type { Attempt } from "./guide.ts";
import type { Page } from "./evidence.ts";

const PATHS = ["/.well-known/oauth-authorization-server", "/.well-known/openid-configuration"];
const MAX_BYTES = 200_000;

const blocked = new net.BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4]] as const) blocked.addSubnet(a, n, "ipv4");

// Only plain public IPv4. Hosts come from web pages, so they are not trusted.
export const isPublicIp = (ip: string) => net.isIPv4(ip) && !blocked.check(ip, "ipv4");

export const isSafeHost = (h: string) =>
  /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(h) && !/\.(local|internal|localhost|test|example|invalid)$/i.test(h) && !/(^|\.)example\.(com|org|net)$/i.test(h);

// Checked at connect time, so a name can't resolve to one address here and another later.
const publicLookup: net.LookupFunction = (hostname, _opts, cb) => {
  dns.lookup(hostname, { family: 4 }, (err, address) => {
    if (err) return cb(err, "", 4);
    if (!isPublicIp(address)) return cb(new Error("Address is not public"), "", 4);
    if (_opts && (_opts as { all?: boolean }).all) return (cb as unknown as (e: null, a: { address: string; family: number }[]) => void)(null, [{ address, family: 4 }]);
    cb(null, address, 4);
  });
};

type Settings = { authorization_endpoint?: unknown; registration_endpoint?: unknown; code_challenge_methods_supported?: unknown };

function getJson(url: string): Promise<Settings | null> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { lookup: publicLookup, headers: { accept: "application/json", "user-agent": "oauth-runway" }, signal: AbortSignal.timeout(5000) }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return resolve(null); // redirects are not followed
      }
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => {
        body += c;
        if (body.length > MAX_BYTES) req.destroy(new Error("Too large"));
      });
      res.on("end", () => {
        try {
          const j: unknown = JSON.parse(body);
          resolve(j && typeof j === "object" ? (j as Settings) : null);
        } catch {
          resolve(null);
        }
      });
      res.on("error", reject);
    });
    req.on("error", reject);
  });
}

export function describe(host: string, url: string, s: Settings | null): Attempt {
  if (!s || typeof s.authorization_endpoint !== "string") {
    return { host, url, ok: false, result: `We asked ${host} for its public OAuth settings and found none at the usual addresses, so expect to set this up by hand.` };
  }
  const selfRegister = typeof s.registration_endpoint === "string";
  const pkce = Array.isArray(s.code_challenge_methods_supported) && s.code_challenge_methods_supported.includes("S256");
  return {
    host, url, ok: true,
    result: `${host} publishes its OAuth settings${pkce ? ", and supports PKCE" : ""}. ${selfRegister ? "It also lists an address where software can register itself, so an agent may be able to create the app. We did not try that step." : "It doesn't list a way for software to register itself, so a person has to create the app."}`
  };
}

export async function probe(host: string): Promise<Attempt | null> {
  if (!isSafeHost(host)) return null;
  let reached = false;
  for (const p of PATHS) {
    const url = `https://${host}${p}`;
    try {
      const s = await getJson(url);
      reached = true;
      if (s && typeof s.authorization_endpoint === "string") return describe(host, url, s);
    } catch {
      // try the next address
    }
  }
  // If we never got an answer we learned nothing, so we say nothing.
  return reached ? describe(host, `https://${host}${PATHS[0]}`, null) : null;
}

// Find the provider's sign-in servers in the pages the agent read.
export function hostsFromPages(pages: Page[], max = 3): string[] {
  const count = new Map<string, number>();
  for (const p of pages) {
    for (const m of p.text.matchAll(/https:\/\/([a-z0-9.-]+)(\/[^\s"'<>)`\\]*)/gi)) {
      const host = m[1].toLowerCase();
      if (/(oauth|\/authorize|\/token)/i.test(m[2]) && !/^(docs|developers?|support|help|www)\./.test(host) && isSafeHost(host)) count.set(host, (count.get(host) ?? 0) + 1);
    }
  }
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, max).map(([h]) => h);
}

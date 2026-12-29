import assert from "node:assert/strict";
import { test } from "node:test";
import { checkEvidence, checkGuide, pageHasQuote, type Page } from "../lib/evidence.ts";
import { allEvidence, safeHttpUrl, toMarkdown } from "../lib/guide.ts";
import { library, rawLibrary } from "../lib/library.ts";
import { describe, hostsFromPages, isPublicIp, isSafeHost } from "../lib/probe.ts";

const page: Page = { url: "https://docs.acme.com/oauth/", text: "Apps are **reviewed** within\n 5 business days. Installation scope can’t be changed." };

test("a quote matches despite formatting, case and curly quotes", () => {
  assert.equal(pageHasQuote(page, "apps are reviewed within 5 business days"), true);
  assert.equal(pageHasQuote(page, "scope can't be changed"), true);
});
test("a changed number, a partial word or a tiny quote does not match", () => {
  assert.equal(pageHasQuote(page, "reviewed within 15 business days"), false);
  assert.equal(pageHasQuote(page, "reviewed within 5 business day"), false);
  assert.equal(pageHasQuote(page, "5 business"), false);
});
test("an invented quote is downgraded and a real one is confirmed", () => {
  assert.equal(checkEvidence({ status: "docs", url: page.url, quote: "approval is instant for all apps" }, [page]).status, "unconfirmed");
  assert.equal(checkEvidence({ status: "docs", url: "https://docs.acme.com/oauth", quote: "reviewed within 5 business days" }, [page]).status, "quoted");
});
test("a claim with no quote, or citing an unopened page, is not confirmed", () => {
  assert.equal(checkEvidence({ status: "docs", url: page.url }, [page]).status, "unconfirmed");
  assert.match(checkEvidence({ status: "docs", url: "https://other.com", quote: "words that are not there" }, [page]).note!, /did not open/);
});
test("a live guide can never claim it was tested by hand", () => {
  const g = checkGuide({ ...rawLibrary[0], testedByHand: "yes", steps: [{ title: "x", detail: "y", owner: "you", evidence: { status: "tested" } }] }, [page]);
  assert.equal(g.testedByHand, undefined);
  assert.equal(g.steps[0].evidence.status, "unconfirmed");
});
test("ready-made guides: every docs claim links to a page and exports cleanly", () => {
  for (const g of library) {
    for (const e of allEvidence(g)) if (e.status === "docs" || e.status === "quoted") assert.ok(safeHttpUrl(e.url), g.slug);
    assert.ok(!/undefined|\[object/.test(toMarkdown(g)));
  }
});
test("unsafe links and private addresses are refused", () => {
  assert.equal(safeHttpUrl("javascript:alert(1)"), undefined);
  for (const ip of ["127.0.0.1", "10.1.2.3", "169.254.169.254", "192.168.0.1", "::1"]) assert.equal(isPublicIp(ip), false, ip);
  assert.equal(isPublicIp("140.82.112.3"), true);
  for (const h of ["localhost", "127.0.0.1", "db.internal", "example.com"]) assert.equal(isSafeHost(h), false, h);
});
test("sign-in servers are found in pages, docs sites are skipped", () => {
  assert.deepEqual(hostsFromPages([{ url: "x", text: "GET https://auth.acme.com/oauth2/v1/authorize and https://docs.acme.com/oauth" }]), ["auth.acme.com"]);
});
test("self-registration is reported as untried", () => {
  assert.match(describe("a.com", "u", { authorization_endpoint: "x", registration_endpoint: "y" }).result, /did not try/);
});

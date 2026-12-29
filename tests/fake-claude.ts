// Stands in for the Claude API so the live flow can be tested without a key or
// credits: node tests/fake-claude.ts, then run the site with
// ANTHROPIC_BASE_URL=http://localhost:4010 ANTHROPIC_API_KEY=test
import http from "node:http";

const URL_ = "https://docs.acme-example.dev/oauth";
const PAGE = "Create an app in the developer console. Apps are reviewed within 5 business days. Until then your app is limited to 25 users. Send users to https://auth.acme-example.dev/oauth/authorize to sign in.";
const src = (quote: string) => ({ kind: "source", url: URL_, quote, note: "" });
const GUIDE = {
  found: true, app: "Acme (test data)", website: "https://acme-example.dev", oauthSupport: "yes", difficulty: "Medium",
  verdict: "This is made-up data used to test the site.", handsOn: "About 1 hour", handsOnMinutes: 60, wait: "5 business days", waitDays: 7,
  waitEvidence: src("Apps are reviewed within 5 business days"),
  routes: [{ name: "Fully approved", goodFor: "Everyone", approval: "Provider review", wait: "5 business days" }],
  requirements: [{ text: "A developer account.", evidence: src("Create an app in the developer console") }],
  steps: [
    { title: "Create the app", detail: "Use the console.", owner: "you", evidence: src("Create an app in the developer console") },
    { title: "Invented step", detail: "This quote is not on the page.", owner: "both", evidence: src("Every app is approved instantly and forever") }
  ],
  blockers: [{ problem: "New users are blocked.", fix: "Finish the review.", evidence: src("your app is limited to 25 users") }],
  agentCan: ["Write the code"], youMust: ["Sign in"], unknowns: ["Everything here is test data."]
};

http.createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  const r = JSON.parse(body) as { tools?: unknown[] };
  res.writeHead(200, { "content-type": "text/event-stream" });
  const ev = (type: string, o: object) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...o })}\n\n`);
  const wait = (ms: number) => new Promise((f) => setTimeout(f, ms));
  let i = 0;
  const block = (content_block: object, delta?: object) => {
    ev("content_block_start", { index: i, content_block });
    if (delta) ev("content_block_delta", { index: i, delta });
    ev("content_block_stop", { index: i++ });
  };
  ev("message_start", { message: { id: "msg_1", type: "message", role: "assistant", model: "fake", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } });
  if (r.tools) {
    block({ type: "server_tool_use", id: "s1", name: "web_search", input: {} }, { type: "input_json_delta", partial_json: '{"query":"acme oauth app review"}' });
    await wait(700);
    block({ type: "server_tool_use", id: "s2", name: "web_fetch", input: {} }, { type: "input_json_delta", partial_json: JSON.stringify({ url: URL_ }) });
    await wait(700);
    block({ type: "web_fetch_tool_result", tool_use_id: "s2", content: { type: "web_fetch_result", url: URL_, retrieved_at: null, content: { type: "document", title: "OAuth", citations: null, source: { type: "text", media_type: "text/plain", data: PAGE } } } });
    block({ type: "server_tool_use", id: "s3", name: "web_fetch", input: {} }, { type: "input_json_delta", partial_json: '{"url":"https://docs.acme-example.dev/gone"}' });
    block({ type: "web_fetch_tool_result", tool_use_id: "s3", content: { type: "web_fetch_tool_result_error", error_code: "url_not_accessible" } });
    block({ type: "text", text: "" }, { type: "text_delta", text: "Acme." });
    await wait(700);
  } else {
    await wait(700);
    block({ type: "text", text: "" }, { type: "text_delta", text: JSON.stringify(GUIDE) });
  }
  ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 9 } });
  ev("message_stop", {});
  res.end();
}).listen(4010, () => console.log("fake Claude on 4010"));

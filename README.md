# OAuth Runway

Look up an app and find out how long it takes to set up an OAuth app and get it approved, what you need, and what to do next. If the app isn't in the library, an agent researches it and writes a guide while you watch, then gives you a link to share.

Live site: https://oauth-runway-five.vercel.app

Example written live by the agent: https://oauth-runway-five.vercel.app/g/20261230-ad85fd28be31 (Linear)

Built by Adamya Rana with Claude, for the Composio APM, Integrations take-home.

## Try it

1. Open a ready-made guide: GitHub, Notion, Slack or Gmail. They go from "same day" to "plan for months".
2. Type any other app name or website. Watch the pages the agent opens, then share the link.
3. Read **How we check** to see what was confirmed, corrected and left open.

## Set it up

You need Node 22.18 or newer and a Claude API key with credit.

```bash
npm install
cp .env.example .env.local   # then add your ANTHROPIC_API_KEY
npm run dev
```

To put it on Vercel:

1. Import this repository. No build settings are needed.
2. Add `ANTHROPIC_API_KEY` as an environment variable.
3. In the project's Storage tab, create a **private** Blob store and connect it. This is what gives live guides a short link. Without it, live guides still work but can only be downloaded.
4. Redeploy.

Optional variables: `GUIDE_MODEL` (default `claude-sonnet-5-6`) and `DAILY_LIMIT` (live guides per day, default 40, needs the Blob store).

## How a live guide is made

1. **Read.** Claude searches the web and opens the provider's own pages.
2. **Try.** Our code asks the provider's server whether it publishes its OAuth settings and whether software can register itself. It never logs in or creates anything.
3. **Write.** Claude writes the guide from those pages only, and copies a few exact words for each claim.
4. **Check.** Our code looks for those words in the page text. Anything it can't find is marked "Not confirmed".

## Key decisions

- **Lead with time.** The developer's first question is whether this takes an hour or weeks, so the site opens with a chart that separates your work from waiting.
- **Ask "do you need your own app?" first.** Composio may already have a ready-made one, and skipping the setup is the fastest route of all.
- **Show routes, not one answer.** Slack and Gmail are quick for a pilot and slow for a full launch. One number would mislead people.
- **Four apps, chosen to be different.** No review, optional review, review with usage requirements, and review with an outside security assessment.
- **Code checks the AI.** A model marking its own work isn't evidence. Matching exact words is simple, and it catches invented claims.
- **Say what is unknown.** Every guide lists what to confirm before relying on it.

## Limitations

- A matched quote proves the words are on the page. It doesn't prove they were understood correctly.
- The summary, difficulty and route table in a live guide aren't checked line by line.
- Hands-on times are estimates.
- Pages that need a login, or only load in a browser, may be missed. PDFs are skipped.
- Only the GitHub guide has been tried on the real site: an agent registered an app and signed in, but didn't create a client secret. No approval was submitted to any provider.
- Guides don't update themselves. Each one shows the date it was checked.

## Tests

```bash
npm test                    # quote checking, link safety, exports
node tests/fake-claude.ts   # a stand-in for the Claude API, to run the live flow without a key
npm run check-sources       # looks for the ready-made guides' quotes on the live pages (also runs before each build)
```

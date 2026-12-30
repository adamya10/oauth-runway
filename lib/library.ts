// Ready-made guides. Every claim points to a provider page. Where a `quote` is
// given, `npm run check-sources` looks for those exact words on the live page and
// saves the result to data/source-checks.json, which upgrades the label.
import type { Attempt, Evidence, Guide } from "./guide.ts";
import checks from "../data/source-checks.json" with { type: "json" };

const docs = (url: string, quote?: string, note?: string): Evidence => ({ status: "docs", url, quote, note });
const tested = (note: string, url?: string): Evidence => ({ status: "tested", note, url });
const estimate = (note?: string): Evidence => ({ status: "estimate", note });
const unconfirmed = (note: string, url?: string): Evidence => ({ status: "unconfirmed", note, url });

const GH = "https://docs.github.com/en";
const GH_CREATE = `${GH}/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app`;
const GH_ORG = `${GH}/organizations/managing-oauth-access-to-your-organizations-data`;
const NOTION = "https://developers.notion.com/guides";
const NOTION_PUBLIC = `${NOTION}/get-started/public-connections`;
const NOTION_LISTING = `${NOTION}/connections-and-tokens/public-integrations/marketplace-listing`;
const SLACK = "https://docs.slack.dev";
const SLACK_DIST = `${SLACK}/app-management/distribution/`;
const SLACK_REVIEW = `${SLACK}/slack-marketplace/slack-marketplace-review-guide/`;
const G_RESTRICTED = "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification";
const G_AUDIENCE = "https://support.google.com/cloud/answer/15549945?hl=en";
const G_MIN_SCOPES = "https://support.google.com/cloud/answer/13807380?hl=en";

const github: Guide = {
  slug: "github",
  app: "GitHub",
  website: "https://github.com",
  source: "library",
  checkedOn: "2026-12-30",
  oauthSupport: "yes",
  difficulty: "Easy",
  verdict: "You can register the app and start connecting users the same day. The wait, if there is one, comes later: company accounts often need their own admin to approve you.",
  handsOn: "About 15 minutes",
  wait: "None to start",
  handsOnMinutes: 15,
  waitDays: 0,
  waitEvidence: tested("Our test app was created at once and its sign-in page worked straight away, with no review step. We signed in as the app's owner."),
  routes: [
    { name: "OAuth app", goodFor: "Signing people in and acting as them", approval: "None described in GitHub's setup docs", wait: "None" },
    { name: "GitHub App", goodFor: "Repo access with tighter permissions. GitHub prefers this one", approval: "The account or organization installs it", wait: "Depends on their admin" }
  ],
  requirements: [
    { text: "A GitHub account, or admin access to the organization that will own the app.", evidence: docs(GH_CREATE, "under any organization you have administrative access to") },
    { text: "Your redirect URI: the page GitHub sends people back to. GitHub's docs also call it a callback URL. You can add up to 10.", evidence: docs(GH_CREATE, "You can enter up to 10 callback URLs") },
    { text: "A public homepage URL and an app name you are happy for anyone to see.", evidence: docs(GH_CREATE, "Only use information in your OAuth app that you consider public") }
  ],
  steps: [
    { title: "Decide: OAuth app or GitHub App", detail: "If you need repository access, look at a GitHub App first. It gives you narrower permissions and tokens that expire.", owner: "both", evidence: docs(`${GH}/apps/oauth-apps/building-oauth-apps/best-practices-for-creating-an-oauth-app`, "In general, GitHub Apps are preferred over OAuth apps") },
    { title: "Open the registration form", detail: "Go to Settings, then Developer settings, then OAuth Apps, then New OAuth app.", owner: "both", evidence: tested("The menu was exactly here on 30 December 2026.", "https://github.com/settings/developers") },
    { title: "Fill in the form", detail: "Add the name, homepage and at least one redirect URI. Leave Allow wildcard matching off, because it lets sign-in tokens go to other pages and subdomains. Token expiry is on by default, so leave it on if your code can refresh tokens.", owner: "both", evidence: tested("An agent filled this in from a signed-in browser. GitHub created the app immediately.") },
    { title: "Create a client secret and store it", detail: "On your app's page, copy the client ID, then click Generate a new client secret. Put both in your secret store, never in your code.", owner: "you", evidence: unconfirmed("The button is there, but we didn't press it, so that no secret was created. What happens next is untested.") },
    { title: "Try the full sign-in", detail: "Send yourself through the flow and check that you land back on your redirect URI.", owner: "both", evidence: tested("We signed in to our test app and landed on the right page. We stopped there, before swapping the code for a token.") }
  ],
  blockers: [
    { problem: "GitHub says: The redirect_uri is not associated with this application.", fix: "The address in your sign-in link doesn't match one you saved. Add it to the app's Redirect URIs, or correct the link.", evidence: tested("We sent a wrong address on purpose and got this message.") },
    { problem: "New users may hesitate at the sign-in page.", fix: "GitHub shows people when your app was created and roughly how many users it has. Add a clear name and logo, and tell your first users what they will see.", evidence: tested("Our new app showed both of those lines. That it puts people off is our guess.") },
    { problem: "It works for you, but not on a company's repos.", fix: "Their organization is probably blocking unapproved apps. Ask an owner to approve yours, and tell customers about this before they connect.", evidence: docs(`${GH_ORG}/approving-oauth-apps-for-your-organization`, "must request approval from an organization owner before they can authorize an OAuth app") },
    { problem: "New organizations block you straight away.", fix: "That is the default setting. Plan for an approval step with every new company.", evidence: docs(`${GH_ORG}/enabling-oauth-app-access-restrictions-for-your-organization`, "OAuth app access restrictions are enabled by default") },
    { problem: "GitHub sends people to the wrong page.", fix: "If you leave out redirect_uri, GitHub uses the first callback URL you saved. Pass it every time.", evidence: docs(`${GH}/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps`, "GitHub will redirect users to the first callback URL configured in the OAuth app settings") }
  ],
  agentCan: ["Fill in the registration form, if you let it use your signed-in browser", "Compare an OAuth app with a GitHub App for your use case", "Write the name, description and callback URLs for you to paste", "Write the sign-in code and a test for it"],
  youMust: ["Sign in to GitHub and approve the registration", "Create and store the client secret", "Ask customer organizations to approve the app"],
  testedByHand: "Mostly. On 30 December 2026 an AI agent followed these steps in a real GitHub account. It registered an app, signed in and landed on the right page. It didn't create a client secret or swap the code for a token.",
  unknowns: ["Whether anything changes as your app grows. We tested a brand new app with one user, who was also its owner.", "How company approval looks in practice. That part comes from GitHub's docs."]
};

const notion: Guide = {
  slug: "notion",
  app: "Notion",
  website: "https://www.notion.com",
  source: "library",
  checkedOn: "2026-12-29",
  oauthSupport: "yes",
  difficulty: "Easy",
  verdict: "You can connect users without any review. Notion only reviews you if you want to be listed in its Marketplace. Choose your installation scope carefully, because you can't change it later.",
  handsOn: "About 20 minutes",
  wait: "None, or 5-10 business days to be listed",
  handsOnMinutes: 20,
  waitDays: 14,
  waitEvidence: docs(NOTION_LISTING),
  routes: [
    { name: "Selected workspaces", goodFor: "A few customers you can name today", approval: "None", wait: "None" },
    { name: "Any workspace, not listed", goodFor: "Most products", approval: "None", wait: "None" },
    { name: "Any workspace, in the Marketplace", goodFor: "Being found by Notion users", approval: "Notion reviews your listing", wait: "5-10 business days" }
  ],
  requirements: [
    { text: "A redirect URI, an app name and a Notion workspace to build in.", evidence: docs(NOTION_PUBLIC) },
    { text: "A decision on installation scope: any workspace, or only ones you choose.", evidence: docs(NOTION_LISTING, "Installation scope is set when the connection is created and can’t be changed afterward") },
    { text: "A server you control, to swap the code for a token.", evidence: docs(`${NOTION}/authorization/credential-security`, "Exchange the OAuth code for a token on a server you control") }
  ],
  steps: [
    { title: "Choose the installation scope", detail: "Pick Any workspace unless you are certain you only need a few. Only that option can ever be listed in the Marketplace.", owner: "both", evidence: docs(NOTION_LISTING, "Internal connections and OAuth integrations limited to selected workspaces aren’t eligible") },
    { title: "Create the public connection", detail: "In the Developer portal, open Public connections and click Create new connection. Add the name, workspace, redirect URI and what your app may read or change.", owner: "you", evidence: docs(NOTION_PUBLIC) },
    { title: "Copy the client ID and secret", detail: "They are on the Configuration tab. Put them in your secret store.", owner: "you", evidence: docs(NOTION_PUBLIC) },
    { title: "Build the sign-in and token swap", detail: "Send people to Notion, then exchange the returned code for a token on your server. You can start as soon as you have your credentials.", owner: "agent", evidence: docs(`${NOTION}/get-started/authorization`, "Marketplace submission or review is not required") },
    { title: "List it in the Marketplace, if you want to", detail: "Prepare the description, images and category, then submit. You can't edit the listing while it is being reviewed.", owner: "both", evidence: docs(NOTION_LISTING) }
  ],
  blockers: [
    { problem: "You chose Selected workspaces and now need everyone.", fix: "You can't switch. Create a new connection with Any workspace, and ask existing users to reconnect.", evidence: docs(NOTION_PUBLIC, undefined, "The reconnect step is our reading of what a new connection means.") },
    { problem: "The token request fails from the browser.", fix: "This is on purpose. Move the token swap to your server.", evidence: docs(`${NOTION}/authorization/credential-security`, "do not send CORS headers on purpose") },
    { problem: "You think you need a security review before launch.", fix: "Only for a Marketplace listing. You can launch without one.", evidence: docs(NOTION_PUBLIC, "You can create and use a public connection without listing it") }
  ],
  agentCan: ["Recommend a scope from your list of customers", "Write the sign-in and token code", "Draft the Marketplace listing"],
  youMust: ["Sign in and create the connection", "Choose the installation scope", "Submit the Marketplace listing"],
  unknowns: ["Whether every Notion plan can create a public connection. The setup page doesn't say who is allowed to."]
};

const slack: Guide = {
  slug: "slack",
  app: "Slack",
  website: "https://slack.com",
  source: "library",
  checkedOn: "2026-12-29",
  oauthSupport: "yes",
  difficulty: "Medium",
  verdict: "A pilot is quick, because you can share an unlisted app without review. Selling it widely is not. That goes through the Marketplace, which needs 10 active workspaces first and can take about 12 weeks.",
  handsOn: "1-2 hours for a pilot",
  wait: "None for a pilot, about 12 weeks to be listed",
  handsOnMinutes: 120,
  waitDays: 84,
  waitEvidence: docs(SLACK_REVIEW, "preliminary part of the review takes up to 10 business days", "About 12 weeks is the two parts added together."),
  routes: [
    { name: "One workspace", goodFor: "Your own team", approval: "Your workspace admin, if they require it", wait: "None" },
    { name: "Unlisted, shared by link", goodFor: "Pilots with early customers", approval: "No Slack review. Customer admins may need to approve", wait: "None" },
    { name: "Slack Marketplace", goodFor: "Selling to many companies", approval: "Two-part review by Slack", wait: "Up to 10 business days, then up to 10 weeks" }
  ],
  requirements: [
    { text: "A sign-in flow that handles more than one workspace.", evidence: docs(SLACK_DIST, "Installing your app on other workspaces means that you'll need to set up an OAuth 2.0 flow") },
    { text: "HTTPS on your redirect and event URLs.", evidence: docs(SLACK_DIST) },
    { text: "For the Marketplace: at least 10 active workspaces using your app, for the whole review.", evidence: docs(`${SLACK}/changelog/2026/09/01/slack-marketplace-install-requirement/`, "at least 10 installations on active workspaces") }
  ],
  steps: [
    { title: "Create the app and choose its scopes", detail: "Ask for as little as you can. Customer admins look at your permissions before they approve you.", owner: "both", evidence: docs(SLACK_DIST) },
    { title: "Build the multi-workspace sign-in", detail: "A new app only works in the workspace you made it in. Store a separate token for each workspace that installs it.", owner: "agent", evidence: docs(SLACK_DIST, "a newly built Slack app can only be installed in its associated workspace") },
    { title: "Turn on public distribution", detail: "Open Manage Distribution, finish the checklist and click Activate Public Distribution. You get a link customers can install from.", owner: "you", evidence: docs(SLACK_DIST) },
    { title: "Check what your app reads", detail: "If it reads channel history, test with the lower limits for unlisted apps. For an AI product this can decide which route you take.", owner: "both", evidence: docs(`${SLACK}/reference/methods/conversations.history/`, "Tier 1 instead of Tier 3, allowing 1 request per minute") },
    { title: "Apply to the Marketplace when you have the installs", detail: "Expect a first check, then a full review of how the app works. Put both on your launch plan.", owner: "you", evidence: docs(SLACK_REVIEW, "functional review takes up to 10 weeks for new submissions") }
  ],
  blockers: [
    { problem: "Reading messages is painfully slow.", fix: "Unlisted apps get 1 request a minute and 15 messages at a time. Listen for new messages instead of reading history, or plan for the Marketplace.", evidence: docs(`${SLACK}/apis/web-api/rate-limits/`, "get Tier 1 limits and at most 15 messages per request") },
    { problem: "You are selling an unlisted app.", fix: "Slack's terms name the Marketplace as the right place for commercial apps. Treat unlisted as a pilot and read the terms with someone who can advise you.", evidence: docs(`${SLACK}/changelog/`, "the Slack Marketplace is the only appropriate channel for commercially distributing apps") },
    { problem: "A customer can't install it.", fix: "Their workspace may only allow approved or Marketplace apps. Send their admin your list of scopes and why you need each one.", evidence: docs(SLACK_DIST) }
  ],
  agentCan: ["Suggest the smallest set of scopes", "Write the multi-workspace sign-in", "Draft the Marketplace listing and the scope explanations"],
  youMust: ["Create the app and turn on distribution", "Get 10 active workspaces", "Submit to the Marketplace and answer reviewers"],
  unknowns: [
    "Older Slack pages still say 5 workspaces and 7 weeks. We used the newer pages.",
    "A November 2026 update says apps are turned away when they have fewer than 10 workspaces and fewer than 20 monthly users. It isn't clear if many users can make up for too few workspaces."
  ]
};

const gmail: Guide = {
  slug: "gmail",
  app: "Gmail",
  website: "https://mail.google.com",
  source: "library",
  checkedOn: "2026-12-30",
  oauthSupport: "yes",
  difficulty: "Hard",
  verdict: "It depends on one choice: sending email is a manageable review, while reading email is a long one. If you only need to send, ask for gmail.send and nothing more.",
  handsOn: "Half a day to send, several days to read",
  wait: "About 10 business days to send, about 6 weeks to read",
  handsOnMinutes: 1440,
  waitDays: 42,
  waitEvidence: docs("https://support.google.com/cloud/answer/13463817?hl=en", undefined, "Google gives these as estimates and says they are not guaranteed."),
  routes: [
    { name: "Personal app", goodFor: "Connecting only your own account", approval: "None", wait: "None. You can't switch it to a public app later" },
    { name: "Testing mode", goodFor: "Building and demos", approval: "None, for up to 100 test users you add by hand", wait: "None" },
    { name: "Send only (gmail.send)", goodFor: "Outreach and notifications", approval: "Brand and sensitive scope checks", wait: "About 10 business days" },
    { name: "Read or change mail", goodFor: "Inbox assistants", approval: "Restricted scope review, usually with an outside security assessment", wait: "About 6 weeks, then a yearly assessment" }
  ],
  requirements: [
    { text: "A domain you own and have verified, with a public homepage and a privacy policy on it.", evidence: docs(G_RESTRICTED) },
    { text: "A clear reason for every scope, and why a smaller one won't do.", evidence: docs(G_RESTRICTED) },
    { text: "A demo video showing the sign-in and how you use each scope.", evidence: docs(G_RESTRICTED) },
    { text: "To read mail through your servers: a yearly assessment by an approved security company.", evidence: docs("https://support.google.com/cloud/answer/13463816?hl=en", "required to complete a security assessment every 12 months") }
  ],
  steps: [
    { title: "Pick the smallest scope", detail: "Sending alone avoids the outside security assessment. Reading, changing or managing drafts does not.", owner: "both", evidence: docs(G_MIN_SCOPES, "do not need to undergo a third-party security assessment") },
    { title: "Set up the project in testing mode", detail: "Create a Google Cloud project, turn on the Gmail API, fill in the consent screen and add your test users.", owner: "you", evidence: docs(G_AUDIENCE, "limited to up to 100 test users listed in the OAuth consent screen") },
    { title: "Build and test the connection", detail: "Expect test users to reconnect every 7 days. It is a testing rule, not a bug in your code.", owner: "agent", evidence: docs(G_AUDIENCE) },
    { title: "Verify your brand", detail: "Prove you own the domain, then publish your app name, logo, homepage and privacy policy.", owner: "you", evidence: docs(G_RESTRICTED) },
    { title: "Submit your scopes for review", detail: "Send the reasons and the video. For reading mail, allow about 6 weeks, and longer if you are slow to answer their questions.", owner: "both", evidence: docs(G_RESTRICTED, "restricted scopes verification process can potentially take several weeks to complete") },
    { title: "Complete the security assessment, if you need one", detail: "Required when restricted data passes through or is stored on your servers. Budget for it every year.", owner: "you", evidence: docs(G_RESTRICTED) }
  ],
  blockers: [
    { problem: "Test users keep getting signed out.", fix: "In testing mode, access ends after 7 days. This stops once the app is in production.", evidence: docs(G_AUDIENCE) },
    { problem: "New users are suddenly blocked.", fix: "Unverified apps stop at 100 new users for the life of the project, and it can't be reset. Submit for review well before then.", evidence: docs("https://support.google.com/googleapi/answer/7454865?hl=en", "limited to 100 new users until it is verified") },
    { problem: "You need to read mail but can't wait.", fix: "Launch with sending only, or with one company inside its own Google Workspace, while the review runs.", evidence: docs(G_RESTRICTED, undefined, "Internal apps are listed as an exception. The launch order is our suggestion.") }
  ],
  agentCan: ["Work out the smallest scope for your feature", "Draft the scope reasons, privacy policy points and a video script", "Write the connection and data deletion code"],
  youMust: ["Prove you own the domain", "Record and submit the demo video", "Hire the security assessor and sign off the result"],
  unknowns: ["What the security assessment costs. Google's page doesn't give a price.", "How long your own review will take. Google estimates 6 weeks for reading mail, but says that isn't guaranteed."]
};

type Check = { slug: string; url: string; quote: string; found: boolean };

function applyChecks(g: Guide): Guide {
  const up = (e: Evidence): Evidence => {
    if (e.status !== "docs" || !e.quote) return e;
    const hit = (checks.results as Check[]).find((c) => c.slug === g.slug && c.url === e.url && c.quote === e.quote);
    return hit?.found ? { ...e, status: "quoted" } : e;
  };
  return {
    ...g,
    waitEvidence: up(g.waitEvidence),
    attempts: (checks.attempts as Record<string, Attempt[]>)[g.slug],
    requirements: g.requirements.map((r) => ({ ...r, evidence: up(r.evidence) })),
    steps: g.steps.map((s) => ({ ...s, evidence: up(s.evidence) })),
    blockers: g.blockers.map((b) => ({ ...b, evidence: up(b.evidence) }))
  };
}

export const rawLibrary: Guide[] = [github, notion, slack, gmail];
export const library: Guide[] = rawLibrary.map(applyChecks);
export const checksRanOn: string | null = checks.ranOn as string | null;
export const findGuide = (slug: string) => library.find((g) => g.slug === slug);

// Where each provider would publish its OAuth settings, if it does.
export const oauthHosts: Record<string, string[]> = {
  github: ["github.com"],
  notion: ["api.notion.com"],
  slack: ["slack.com"],
  gmail: ["accounts.google.com"]
};

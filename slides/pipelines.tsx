/* Pipeline data for the two horizontal node flows.
   All names, prices and dates are illustrative examples, not GetMerch's real data. */
import type { PipelineStep } from "@/components/Pipeline";
import { ChatMock, ListMock, PriceMock, RecordMock, TextMock, ThreadMock } from "@/components/Mocks";

/* ------------------------------------------------------------------ tech stack, left to right */
export const stackFlow: PipelineStep[] = [
  {
    key: "start", title: "Where buyers start", hint: "GoHighLevel channels, unchanged",
    plain: "Nothing gets replaced. Buyers keep reaching GetMerch the same way, through web chat, SMS, email, social DMs or a phone call, and reps keep working in the GHL inbox they already know.",
    tech: "GHL stays the system of record for contacts, conversations, opportunities and calendars. A GHL workflow trigger (Customer Replied, Inbound Call ended, Form Submitted) fires a webhook to n8n. Conversation AI is switched to Suggestive mode for quote topics, so nothing unverified goes out automatically.",
    tools: ["GHL Conversations", "Voice AI", "Web chat widget", "Workflows", "Opportunities"],
    io: { in: "A buyer message, call or form on any GHL channel", does: "GHL logs it on the contact and fires a workflow webhook", out: "Event: contact id, channel, message text, attachments" },
    preview: <ListMock where="GHL · channels connected" rows={[{ l: "Web chat (getmerch.com)", badge: "Live", tone: "ok" }, { l: "SMS / A2P number", badge: "Live", tone: "ok" }, { l: "Email (sales@)", badge: "Live", tone: "ok" }, { l: "Voice AI line", badge: "Live", tone: "ok" }, { l: "Conversation AI · quote topics", badge: "Suggestive", tone: "warn" }, { l: "Instagram / Facebook DMs", badge: "Confirm", tone: "muted" }]} />,
  },
  {
    key: "connect", title: "Connect", hint: "n8n",
    plain: "A connector passes every new message to the brain and carries the answer back, retrying automatically if anything fails. Nobody copies anything by hand.",
    tech: "n8n receives the GHL webhook, normalises the payload, de-duplicates rapid double-texts (30-second debounce), calls the brain's API, and handles retries and error alerts. It also runs the timers (follow-ups, proof reminders) and the nightly catalog and stock sync.",
    tools: ["n8n (self-hosted)", "Webhook", "HTTP Request", "Schedule Trigger", "Error workflow"],
    io: { in: "GHL webhook event", does: "Cleans the data, debounces, calls the brain, retries on failure", out: "A clean request to the brain with the deal id" },
    preview: <ListMock where="n8n · executions" rows={[{ l: "GHL inbound → brain", r: "1.2 s", badge: "Success", tone: "ok" }, { l: "Follow-up timer · Q-2041 day 2", r: "0.4 s", badge: "Success", tone: "ok" }, { l: "Catalog sync · 10,412 SKUs", r: "3 m 10 s", badge: "Success", tone: "ok" }, { l: "GHL write-back", r: "retry 1", badge: "Retried", tone: "warn" }]} />,
  },
  {
    key: "memory", title: "Remember", hint: "Supabase · one deal record",
    plain: "Every channel reads and writes the same deal record, so a buyer who calls, then texts, then emails never has to repeat themselves.",
    tech: "Supabase Postgres holds the deal state (brief, chosen SKUs, quote versions, files, stage), the catalog and price matrix, and an audit log. pgvector powers meaning-based product search alongside normal SQL filters for stock, MOQ and print method.",
    tools: ["Supabase Postgres", "pgvector", "Row-level security", "Storage (logo files)"],
    io: { in: "Deal id + new message", does: "Loads the full deal state and history from every channel", out: "One structured deal record for the agents" },
    preview: <RecordMock where="Supabase · deals" title="Deal D-881 · Brightline Software" status="Quoting" fields={[["Channels", "Voice · web chat · SMS"], ["Items", "250 hoodies · 250 tumblers"], ["In-hands", "Mar 14 · Austin, TX"], ["Quote", "Q-2041 v1"], ["Files", "brightline-logo.png"], ["Owner", "Jordan (rep)"]]} />,
  },
  {
    key: "think", title: "Think (AI)", hint: "LangGraph · specialist agents",
    plain: "AI handles the parts that need judgement: understanding what the buyer wants, picking good products and writing a friendly reply. Each job has its own specialist with strict limits.",
    tech: "A LangGraph supervisor routes between specialists: Qualifier, Catalog Matcher, Design Lab Coordinator and Follow-up. Each has a narrow prompt, a JSON-schema output and only the tools it needs. Models via OpenAI or Anthropic, picked per step by cost and quality.",
    tools: ["LangGraph", "OpenAI / Claude", "Structured outputs", "Tool calling"], tone: "amber",
    io: { in: "Deal record + buyer message", does: "Supervisor picks the next specialist; it calls tools and drafts a reply", out: "Draft reply + proposed CRM updates (not sent yet)" },
    preview: <TextMock where="LangGraph · run trace" mono lines={["supervisor → qualifier      brief complete (fit 82)", "supervisor → catalog        3 SKUs found (in stock)", "supervisor → quote_engine   Q-2041 v1 · $8,445.00", "supervisor → drafter        reply drafted · 94 words", "→ verifier"]} />,
  },
  {
    key: "check", title: "Price & check", hint: "Code engine + verifier gate",
    plain: "Prices are calculated by ordinary code, never by AI. Before anything is sent, a checker confirms every number, product and date in the reply matches the real data.",
    tech: "The Quote Engine is plain Python/TypeScript with unit tests (quantity breaks, print locations x colours, setup, rush, shipping, margin floor). The verifier parses the draft and checks every $ amount against the quote, every product against the catalog and every date against the production calendar. If any check fails, or the deal is over the approval threshold, it becomes a draft for a rep instead.",
    tools: ["Quote Engine (code)", "Verifier", "Pydantic / Zod schemas", "Unit tests"], tone: "crit",
    io: { in: "Draft reply + quote + deal record", does: "Re-checks numbers, SKUs, dates and policy line by line", out: "Pass → send. Fail → rep approval draft" },
    preview: <ListMock where="Verifier · Q-2041 reply" rows={[{ l: "$21.84 / $5,460.00 match engine", badge: "Pass", tone: "ok" }, { l: "SKU G18500-BLK in stock (612)", badge: "Pass", tone: "ok" }, { l: "In-hands Mar 11 ≤ Mar 14", badge: "Pass", tone: "ok" }, { l: "No unapproved discount or promise", badge: "Pass", tone: "ok" }, { l: "Total $8,445 < $10k auto-send limit", badge: "Pass", tone: "ok" }]} />,
  },
  {
    key: "act", title: "Back in GHL", hint: "Reply sent · CRM updated",
    plain: "The buyer gets an accurate answer in seconds, and the rep sees everything already filled in on the GHL opportunity: what was quoted, why, and what happens next.",
    tech: "n8n writes back through the GHL API v2 (or the official MCP server): sends the message on the original channel, updates custom fields (quote total, in-hands date, fit score), moves the pipeline stage, adds tags, and creates a rep task when a human is needed.",
    tools: ["GHL API v2", "GHL MCP", "Custom fields", "Pipeline stages", "Tasks"],
    io: { in: "Verified reply + CRM changes", does: "Sends on the same channel; updates fields, stage and tags", out: "Buyer has the quote; rep sees a complete opportunity" },
    preview: <RecordMock where="GHL · Opportunity" title="Brightline · Conference merch" status="Quote sent" fields={[["Pipeline", "Sales › Quote sent"], ["Value", "$8,445.00"], ["Quote", "Q-2041 v1 (valid 14 days)"], ["In-hands", "Mar 14"], ["Fit score", "82 / 100"], ["Tags", "ai-quoted, design-requested"]]} />,
  },
];

/* ------------------------------------------------------------------ customer-to-close scenario */
export const salesJourney: PipelineStep[] = [
  {
    key: "inquiry", title: "Buyer asks", hint: "Web chat, 9:41 PM",
    plain: "Maya, events lead at a software company, opens the chat on getmerch.com late in the evening. Nobody is in the office, but she gets a real answer right away.",
    tech: "GHL web chat logs the message on a new contact and the Customer Replied trigger sends it to n8n. Because the AI drafts but code prices, there's no need to block out-of-hours quoting.",
    tools: ["GHL web chat", "Workflow trigger", "n8n"],
    io: { in: "“Need 250 hoodies + 250 tumblers with our logo for a conference in Austin, Mar 14. Budget ~ $9k.”", does: "GHL creates the contact; the event goes to the brain", out: "New deal D-881 opened in memory" },
    preview: <ThreadMock where="getmerch.com · web chat" msgs={[{ who: "buyer", name: "Maya · Brightline Software", text: "Hi! Need 250 hoodies + 250 tumblers with our logo for our conference booth in Austin, Mar 14. Budget is around $9k. Can you do it?" }]} />,
  },
  {
    key: "qualify", title: "Understand", hint: "Qualifier agent",
    plain: "The AI pulls out what matters (products, quantities, deadline, budget, who decides) and asks only about what's missing.",
    tech: "The Qualifier returns a JSON-schema brief. Missing fields (hoodie colour, size split, print locations) become one short question rather than a long form. Fit score uses budget vs. typical cost, timeline feasibility and company size.",
    tools: ["Qualifier agent", "JSON schema", "GHL contact lookup"], tone: "amber",
    io: { in: "Buyer message + contact record", does: "Extracts a structured brief and scores the fit", out: "Brief + one follow-up question" },
    preview: <RecordMock where="Deal D-881 · brief" title="Brightline Software" status="Fit 82" fields={[["Use", "Conference booth giveaway"], ["Items", "Hoodie × 250 · Tumbler × 250"], ["In-hands", "Mar 14 · Austin, TX"], ["Budget", "~$9,000"], ["Decides", "Maya (events lead)"], ["Missing", "Hoodie colour, print spots"]]} />,
  },
  {
    key: "match", title: "Find products", hint: "Catalog Matcher · real SKUs",
    plain: "Instead of guessing from memory, the AI searches GetMerch's live catalog and only suggests items that exist, are in stock and can carry her logo the way she wants.",
    tech: "search_catalog runs SQL filters (in stock ≥ qty, MOQ ≤ qty, method in [screen, laser]) plus a pgvector similarity search on “premium conference hoodie”. The agent may only name SKUs the tool returned.",
    tools: ["Catalog Matcher", "Supabase SQL + pgvector", "Nightly supplier sync"],
    io: { in: "Brief: hoodie black, 3-colour front, 1-colour back; tumbler laser", does: "Filters 10,412 SKUs by stock, MOQ and method; ranks by fit", out: "Two chosen SKUs, with backups" },
    preview: <ListMock where="Catalog search · D-881" rows={[{ l: "Gildan 18500 Hoodie · Black", r: "612 in stock", badge: "Chosen", tone: "ok" }, { l: "Independent SS4500 · Black", r: "340 in stock", badge: "Backup", tone: "muted" }, { l: "Polar Camel 20oz Tumbler · Navy · laser", r: "1,200", badge: "Chosen", tone: "ok" }, { l: "Yeti Rambler 30oz · Coral", r: "0", badge: "Out of stock", tone: "crit" }]} />,
  },
  {
    key: "price", title: "Price it", hint: "Quote Engine · code, not AI",
    plain: "The price is worked out by a calculator built from GetMerch's real price rules: quantity breaks, print colours, setup and shipping. The AI isn't allowed to change a single number.",
    tech: "Quote Engine (pure function, unit-tested): blank cost at the 250–499 tier + per-location print cost by colour count + screen setup + shipping. Checks the margin floor and the lowest-price guarantee table. Writes quote Q-2041 v1, valid 14 days.",
    tools: ["Quote Engine", "price_matrix", "production_calendar", "shipping_rates"], tone: "crit",
    io: { in: "2 SKUs, quantities, print spec, ship-to, in-hands date", does: "Calculates every line, the total and the delivery date", out: "Quote Q-2041 v1 · $8,445.00" },
    preview: <PriceMock where="Quote Engine · Q-2041 v1" title="Brightline · conference merch" status="Under budget" rows={[["Hoodie G18500 black × 250 (tier 250–499)", "$3,225.00"], ["Front print · 3 colours × 250", "$1,400.00"], ["Back print · 1 colour × 250", "$635.00"], ["Screen setup · 4 screens", "$200.00"], ["Tumbler 20oz navy · laser 1 side × 250", "$2,800.00"], ["Ground shipping → Austin, TX", "$185.00"]]} total={["Total · in-hands Mar 11", "$8,445.00"]} note="Hoodies $21.84/unit · tumblers $11.20/unit · example prices" />,
  },
  {
    key: "verify", title: "Double-check", hint: "Verifier gate",
    plain: "Before Maya sees anything, a checker reads the AI's reply and confirms every price, product and date in it is exactly what the systems say.",
    tech: "Rule-based checks plus a small judge model for tone and policy. Thresholds: auto-send if all checks pass and total < $10k, otherwise a rep approves it in GHL (Suggestive mode). Every check result is logged to the trace.",
    tools: ["Verifier", "Policy rules", "Judge model", "Trace log"], tone: "crit",
    io: { in: "Drafted reply + Q-2041 + deal record", does: "Checks numbers, SKUs, dates, promises and tone", out: "All 5 checks pass → OK to send" },
    preview: <ListMock where="Verifier · D-881" rows={[{ l: "Prices in reply = Q-2041", badge: "Pass", tone: "ok" }, { l: "SKUs exist and in stock", badge: "Pass", tone: "ok" }, { l: "Mar 11 in-hands feasible", badge: "Pass", tone: "ok" }, { l: "No free shipping / discount promised", badge: "Pass", tone: "ok" }, { l: "$8,445 < $10k auto-send limit", badge: "Pass", tone: "ok" }]} />,
  },
  {
    key: "reply", title: "Reply + CRM", hint: "Buyer & rep both see it",
    plain: "Maya gets a clear, accurate quote in under a minute. Jordan, the rep, wakes up to a fully filled-in opportunity instead of an empty chat log.",
    tech: "n8n sends the reply on web chat via GHL API, upserts the opportunity (value, stage Quote sent, custom fields), attaches the PDF quote and tags the contact. A Slack/GHL notification goes to the owner rep.",
    tools: ["GHL API v2", "Opportunities", "Custom fields", "PDF quote"],
    io: { in: "Verified reply + CRM changes", does: "Sends to Maya; updates the GHL opportunity", out: "Quote delivered; deal at “Quote sent”" },
    preview: <ChatMock where="getmerch.com · web chat" from="GetMerch Assistant" time="9:42 PM" card={{ title: "Your quote Q-2041 · $8,445.00", facts: [["Hoodies", "250 × Gildan 18500 black · $21.84"], ["Tumblers", "250 × Polar 20oz navy · $11.20"], ["Shipping", "$185 · Austin, TX"], ["In-hands", "Mar 11 (3 days early)"]], body: "That's under your $9k budget. Send your logo and our designers will prep print-ready artwork free within 48h.", actions: ["Upload logo", "Approve quote", "Talk to a person"] }} />,
  },
  {
    key: "follow", title: "Design & close", hint: "48h design · nudges · rep",
    plain: "Maya uploads her logo; a free design request opens automatically. If she goes quiet, polite reminders go out on a schedule, and the rep steps in when it's time to close.",
    tech: "Design Lab Coordinator inspects the file (PNG → needs vector), opens a 48h ticket linked to Q-2041. n8n timers: proof reminder at 24h, quote nudge on day 2 and 5. Objections (“can we do $8k?”) are re-quoted by the engine (e.g. swap back print), never discounted by the model.",
    tools: ["Design Lab Coordinator", "n8n timers", "Follow-up agent", "GHL tasks"],
    io: { in: "Logo upload, silence, or an objection", does: "Opens design ticket; schedules nudges; re-quotes if asked", out: "Proof approved → invoice → Won" },
    preview: <ListMock where="Deal D-881 · timeline" rows={[{ l: "Quote Q-2041 sent (AI, verified)", r: "Mon 9:42 PM" }, { l: "Logo uploaded · design ticket DL-554", r: "Tue 8:15 AM" }, { l: "Proof sent for approval", r: "Wed 2:30 PM" }, { l: "Asked for $8k → re-quote v2 (1-colour back removed)", r: "Thu 10:05 AM", badge: "Rep approved", tone: "warn" }, { l: "Invoice paid · stage Won", r: "Thu 4:40 PM", badge: "Won", tone: "ok" }]} />,
  },
];

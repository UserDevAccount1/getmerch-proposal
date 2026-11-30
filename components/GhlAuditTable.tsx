"use client";

import { useState } from "react";

type Verdict = "keep" | "extend" | "replace";

type Feature = {
  name: string;
  short: string;
  does: string;
  stops: string;
  plan: string;
  verdict: Verdict;
};

const FEATURES: Feature[] = [
  {
    name: "Conversation AI", short: "SMS · web chat · email · social · WhatsApp",
    does: "Answers inbound messages from a prompt plus a Knowledge Base (FAQs, URLs, files, tables). Suggestive mode (rep approves) or Auto-Pilot. Can book appointments and hand off to a human.",
    stops: "Retrieval is tuned for FAQ-style text. A 10,000-item catalog with tier prices, decoration rules and minimums gets chunked into paragraphs, so the model reads a few rows and fills the gaps itself. That is where invented prices and products come from.",
    plan: "Keep it as the inbox and the human handoff. Replies on quote or product questions come from our brain through the API, already checked. GHL sends them; it doesn't write them.",
    verdict: "keep",
  },
  {
    name: "Managed Agents", short: "Formerly Super Agents · plain-language setup",
    does: "Describe a role in plain words and GHL builds the trigger, Knowledge Base access and CRM actions. Fires on CRM events (tag added, form submitted, opportunity created). Newer releases add sub-agents and MCP app connectors.",
    stops: "Each agent is configured inside GHL, and its decisions live in a prompt. There's no shared, typed deal record the agents pass between them, and no test suite you can run before a prompt change goes live.",
    plan: "Use it for simple CRM chores (tagging, reminders). Sales decisions (qualification, pricing, stage moves) move to a pipeline we can test and version.",
    verdict: "extend",
  },
  {
    name: "Agent Studio", short: "Visual node builder · API & MCP tools · versions",
    does: "A node-based canvas with conditional routing, LLM nodes, API calls, MCP tools and versioning. The most capable native option.",
    stops: "It's built by hand, one node at a time, and the logic stays inside GHL. Complex branching (BANT scoring, objection loops, multi-item quotes) gets hard to read, hard to diff and hard to regression-test.",
    plan: "Optional: Agent Studio can call our brain as an API/MCP tool, so the flow stays visible in GHL while the hard logic runs in code.",
    verdict: "extend",
  },
  {
    name: "Workflow AI Action", short: "An AI step inside a GHL workflow",
    does: "One action inside a workflow that can plan and run tasks with the tools you give it, such as updating fields or sending messages.",
    stops: "It only runs when a GHL workflow fires, and retries, timers and external state are limited to what the workflow engine supports. Chaining several external AI calls this way is fragile.",
    plan: "Workflows stay as the trigger. Heavy lifting goes to n8n through a webhook, and the result comes back through the GHL API.",
    verdict: "keep",
  },
  {
    name: "Voice AI", short: "Inbound/outbound calls · transfer · booking",
    does: "Answers and places calls, qualifies, books and transfers. Can call tools mid-call.",
    stops: "Calls and chats don't share one live deal record by default. If a buyer calls about 250 hoodies and texts their logo an hour later, the text agent may not know the quantity, the date or the price already given.",
    plan: "Every channel reads and writes the same deal memory (Supabase), so voice, SMS and email continue one conversation.",
    verdict: "extend",
  },
  {
    name: "GHL MCP server & API v2", short: "Lets outside AI read & write GHL",
    does: "The official HighLevel MCP endpoint and REST API v2 expose contacts, conversations, opportunities, calendars and more to external AI clients.",
    stops: "Nothing here is wrong. It's exactly what we need, but it's a doorway, not a brain. Someone still has to build the reasoning, guardrails and memory on the other side.",
    plan: "This is how the brain connects: write-back through the official API or MCP, using a scoped private-integration token.",
    verdict: "keep",
  },
];

const LABEL: Record<Verdict, string> = { keep: "Keep as-is", extend: "Keep + extend", replace: "Replace" };

export default function GhlAuditTable() {
  const [i, setI] = useState(0);
  const f = FEATURES[i];
  return (
    <div className="audit">
      <div className="audit-list" role="tablist" aria-label="GoHighLevel AI features">
        {FEATURES.map((x, n) => (
          <button key={x.name} type="button" role="tab" aria-selected={n === i} className={`audit-item ${n === i ? "is-active" : ""}`} onClick={() => setI(n)}>
            <b>{x.name}</b><span>{x.short}</span>
          </button>
        ))}
      </div>
      <div className="audit-detail" role="tabpanel" aria-live="polite">
        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
          <h3 className="m-0" style={{ fontSize: "1.25rem" }}>{f.name}</h3>
          <span className={`verdict ${f.verdict}`}>{LABEL[f.verdict]}</span>
        </div>
        <div><span className="label">What it does well</span><p className="mb-0">{f.does}</p></div>
        <div className="panel is-coral"><span className="kicker">Where it stops for GetMerch</span><p>{f.stops}</p></div>
        <div className="panel is-pine"><span className="kicker">How our design uses it</span><p>{f.plan}</p></div>
      </div>
    </div>
  );
}

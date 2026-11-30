"use client";

import { useState } from "react";

type Agent = {
  key: string;
  name: string;
  tag: string;
  kind: "agent" | "code";
  job: string;
  reads: string;
  tools: string[];
  writes: string;
  never: string;
  model: string;
  handoff: string;
};

const AGENTS: Agent[] = [
  {
    key: "qualify", name: "Qualifier", tag: "Needs · budget · date", kind: "agent",
    job: "Turns a messy first message into a structured brief: what they want, how many, when they need it in hand, rough budget, who decides, and the use (event, staff, resale).",
    reads: "Buyer message, contact history from GHL, current deal state",
    tools: ["get_contact (GHL API)", "get_deal_state", "update_deal_state"],
    writes: "Brief { items[], qty, in_hands_date, budget_band, decision_maker, use_case } + a fit score from 0 to 100",
    never: "Quote a price or promise a date. It only asks and records.",
    model: "Fast, cheap model with structured (JSON-schema) output",
    handoff: "Brief complete → Catalog Matcher. Missing date or qty → asks one short question first.",
  },
  {
    key: "catalog", name: "Catalog Matcher", tag: "10,000+ SKUs, grounded", kind: "agent",
    job: "Finds real products that fit the brief: right category, colour in stock, decoration method allowed, minimum quantity met.",
    reads: "Brief + catalog index (filters on stock, MOQ and method, plus meaning-based search)",
    tools: ["search_catalog(filters, query)", "get_sku(sku_id)"],
    writes: "Up to 3 SKU options, each with sku_id, supplier, colours in stock, MOQ, allowed print methods",
    never: "Mention a product, colour or stock level that the search didn't return.",
    model: "Mid-size model; the answer must cite sku_ids from tool results",
    handoff: "Options chosen → Quote Engine. Nothing fits → offers closest alternatives or a rep.",
  },
  {
    key: "quote", name: "Quote Engine", tag: "Code, not AI", kind: "code",
    job: "Calculates the price: blank cost by quantity break, print cost per location and colour count, setup fees, rush and shipping, margin floor, and the lowest-price guarantee check.",
    reads: "sku_id, qty, size split, decoration spec, in-hands date",
    tools: ["price_matrix table", "production_calendar", "shipping_rates"],
    writes: "Quote { line_items[], unit_price, total, in_hands_date, valid_until, quote_id } with a version number",
    never: "Be bypassed. The LLM is not allowed to state a number that didn't come from here.",
    model: "No model. Plain Python/TypeScript with unit tests",
    handoff: "Quote v1 → Verifier → buyer. Over $10k or margin below floor → rep approval.",
  },
  {
    key: "design", name: "Design Lab Coordinator", tag: "Free 48h artwork", kind: "agent",
    job: "Collects the logo, checks the file (vector or raster, resolution), and opens a free design request with placement, colours and the deadline.",
    reads: "Uploaded files, brief, quote decoration spec",
    tools: ["inspect_file", "create_design_ticket", "attach_to_quote"],
    writes: "Design ticket { files, placement, pantone guesses, due = now + 48h } linked to the quote",
    never: "Promise artwork faster than the design team's real queue allows.",
    model: "Vision-capable model for file checks; rules for the SLA",
    handoff: "Proof ready → Follow-up agent sends it for approval.",
  },
  {
    key: "follow", name: "Follow-up & Objections", tag: "Nudges · price pushback", kind: "agent",
    job: "Chases quotes and proofs on a timer, answers objections (price, timing, minimums) using approved talking points, and moves the GHL stage.",
    reads: "Deal state, quote, last touch, approved objection playbook",
    tools: ["requote (calls Quote Engine)", "send_message (GHL)", "move_stage (GHL)", "create_task_for_rep"],
    writes: "Next message draft, stage change, or a rep task with a 3-line summary",
    never: "Invent a discount. Price changes always go back through the Quote Engine.",
    model: "Mid-size model + playbook retrieval; timers live in n8n, not in the prompt",
    handoff: "Ready to buy → invoice/checkout link. Stuck or angry → human rep.",
  },
];

export default function AgentInspector() {
  const [i, setI] = useState(0);
  const a = AGENTS[i];
  return (
    <div className="d-flex flex-column gap-2">
      <div className="supervisor">Sales Supervisor (router)<small>Reads the shared deal state, decides which specialist acts next, and enforces the order: qualify → match → price → design → follow up</small></div>
      <div className="agents" role="tablist" aria-label="Specialist agents">
        {AGENTS.map((x, n) => (
          <button key={x.key} type="button" role="tab" aria-selected={n === i} className={`agent-btn kind-${x.kind} ${n === i ? "is-active" : ""}`} onClick={() => setI(n)}>
            <b>{x.name}</b><span>{x.tag}</span>
          </button>
        ))}
      </div>
      <div className="panel" role="tabpanel" aria-live="polite">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h3 className="m-0">{a.name}</h3>
          <span className={`chip ${a.kind === "code" ? "no-ai" : "ai"}`}>{a.kind === "code" ? "Deterministic code" : "LLM agent"}</span>
        </div>
        <p className="mb-2">{a.job}</p>
        <dl className="kv">
          <div><dt>Reads</dt><dd>{a.reads}</dd></div>
          <div><dt>Tools</dt><dd className="d-flex flex-wrap gap-1">{a.tools.map((t) => <span className="tool-chip" key={t}>{t}</span>)}</dd></div>
          <div><dt>Writes</dt><dd>{a.writes}</dd></div>
          <div><dt>Never allowed</dt><dd style={{ color: "var(--coral)" }}>{a.never}</dd></div>
          <div><dt>Model</dt><dd>{a.model}</dd></div>
          <div><dt>Hands off</dt><dd>{a.handoff}</dd></div>
        </dl>
      </div>
    </div>
  );
}

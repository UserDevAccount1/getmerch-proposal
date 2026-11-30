"use client";

import { useState } from "react";

type Exec = "Code" | "Workflow" | "AI agent";

type Task = { name: string; exec: Exec; where: string; why: string };

const TASKS: Task[] = [
  { name: "Calculate a quote (tiers, print, setup, rush, shipping)", exec: "Code", where: "Quote Engine (Python/TS)", why: "Math has one right answer. Models guess; code doesn't." },
  { name: "Check a product, colour or stock level", exec: "Code", where: "Catalog DB query", why: "Facts come from the database, never from model memory." },
  { name: "Check that a delivery date is possible", exec: "Code", where: "Production calendar rules", why: "Promises to buyers must match real capacity." },
  { name: "Approve discounts and quotes above $10k", exec: "Code", where: "Verifier gate → rep approval", why: "A clear money threshold, and a person signs off." },
  { name: "Receive messages, route events, retry failures", exec: "Workflow", where: "GHL trigger → n8n", why: "Reliable plumbing with logs and retries." },
  { name: "Follow-up timers (day 1, 3, 7) and proof reminders", exec: "Workflow", where: "n8n schedules", why: "Timers belong in a scheduler, not inside a prompt." },
  { name: "Sync 10,000+ SKUs and supplier stock nightly", exec: "Workflow", where: "n8n → Supabase", why: "Keeps the catalog fresh without touching the agents." },
  { name: "Write back to GHL (fields, stage, tags, tasks)", exec: "Workflow", where: "GHL API v2 / MCP", why: "Every CRM change is a logged, repeatable API call." },
  { name: "Understand what the buyer actually wants", exec: "AI agent", where: "Qualifier", why: "Messy language needs judgement, so this is a model job." },
  { name: "Pick the best 3 product options for the use case", exec: "AI agent", where: "Catalog Matcher (on DB results)", why: "Matching taste and use to products needs judgement, but only from real results." },
  { name: "Write the reply in GetMerch's friendly tone", exec: "AI agent", where: "Any agent → Verifier", why: "Language is what models are good at." },
  { name: "Handle 'too expensive' or 'need it sooner'", exec: "AI agent", where: "Follow-up & Objections", why: "Uses approved talking points; any new price goes back to code." },
];

const FILTERS: ("All" | Exec)[] = ["All", "Code", "Workflow", "AI agent"];
const CLS: Record<Exec, string> = { Code: "exec-both", Workflow: "exec-workflow", "AI agent": "exec-ai-agent" };

export default function BlueprintMatrix() {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const rows = TASKS.filter((t) => f === "All" || t.exec === f);
  return (
    <div className="d-flex flex-column gap-3">
      <div className="seg" aria-label="Filter by engine">
        {FILTERS.map((x) => <button key={x} type="button" aria-pressed={x === f} onClick={() => setF(x)}>{x}{x !== "All" && ` · ${TASKS.filter((t) => t.exec === x).length}`}</button>)}
      </div>
      <div className="blueprint-grid">
        {rows.map((t) => (
          <div className={`blueprint-card ${t.exec === "AI agent" ? "exec-ai-agent" : t.exec === "Code" ? "exec-both" : ""}`} key={t.name}>
            <div className="d-flex justify-content-between gap-2 align-items-start">
              <h3>{t.name}</h3>
              <span className={`exec-badge ${CLS[t.exec]}`}>{t.exec}</span>
            </div>
            <p className="why">{t.why}</p>
            <span className="tool-chip align-self-start">{t.where}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

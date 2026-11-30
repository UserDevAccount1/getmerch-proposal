import type { SlideDef } from "./types";
import Pipeline from "@/components/Pipeline";
import GhlAuditTable from "@/components/GhlAuditTable";
import HallucinationCompare from "@/components/HallucinationCompare";
import AgentInspector from "@/components/AgentInspector";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import BlueprintMatrix from "@/components/BlueprintMatrix";
import SampleOutputs from "@/components/SampleOutputs";
import { salesJourney, stackFlow } from "./pipelines";

function Head({ eyebrow, q, title, lede }: { eyebrow: string; q?: string; title: string; lede?: string }) {
  return (
    <header className="d-flex flex-column gap-2">
      <div className="eyebrow"><span>{eyebrow}</span>{q && <span className="q">{q}</span>}</div>
      <h2>{title}</h2>
      {lede && <p className="lede">{lede}</p>}
    </header>
  );
}

function Plain({ children }: { children: React.ReactNode }) {
  return <div className="plain"><span className="label">In plain words</span><p>{children}</p></div>;
}

export const slides: SlideDef[] = [
  /* 1 ------------------------------------------------------------ title */
  {
    id: "title", section: "Intro", title: "An AI sales agent that doesn't guess",
    content: (
      <div className="title-slide d-flex flex-column gap-4 flex-grow-1">
        <div className="brand-mark"><b>GetMerch.com</b><span>· AI Sales Agent &amp; CRM Automation Proposal</span></div>
        <h1>An AI sales agent that <em>never guesses</em> a price.</h1>
        <p className="thesis">
          Keep <b>GoHighLevel</b> as the CRM and the channels your team already uses. Add a <b>grounded multi-agent brain</b> beside it, where
          <b> code calculates every quote</b>, <b>AI handles the conversation</b>, and <b>a verifier checks each reply</b> before a buyer sees it.
        </p>
        <div className="d-flex flex-wrap gap-2">
          <span className="chip now">GHL stays · zero rep retraining</span>
          <span className="chip ai">n8n + LangGraph + Supabase</span>
          <span className="chip gate">Rep approval on big or unusual deals</span>
        </div>
        <div className="grid-4" style={{ maxWidth: 980 }}>
          {[
            ["10,000+", "products the agent must quote accurately"],
            ["0", "prices written by a language model"],
            ["1", "deal record shared by voice, SMS, chat and email"],
            ["< 60 s", "from buyer question to a verified quote"],
          ].map(([v, k]) => <div className="stat" key={k}><span className="v">{v}</span><span className="k">{k}</span></div>)}
        </div>
        <p className="text-body-secondary mb-0" style={{ fontSize: ".85em" }}>Prepared for GetMerch.com · Senior AI Engineer / AI Agent &amp; Automation Engineer role · Use ← → to navigate, O for all slides.</p>
      </div>
    ),
  },

  /* 2 ------------------------------------------------------------ diagnosis */
  {
    id: "diagnosis", section: "The problem", title: "Why the current AI agent hallucinates",
    content: (
      <>
        <Head eyebrow="The problem" q="What we think is really going on" title="The AI isn't broken. It's being asked to do jobs a language model can't do reliably."
          lede="From what you've described (an AI sales agent inside GoHighLevel that makes things up), these four causes usually sit underneath. None of them is fixed by a better prompt." />
        <div className="grid-2">
          {[
            ["1", "It's doing math by guessing", "A model predicts the next likely word; it doesn't calculate. “250 hoodies, 3-colour front, 1-colour back, rush to Austin” has one right price, and the model produces a plausible one instead.", "“…that's $14.50 each with free shipping!”"],
            ["2", "Your catalog is too big for a prompt", "10,000+ products with colours, stock, minimums and print methods don't fit a Knowledge Base built for FAQs. It finds a few rows and fills in the rest.", "“Yes, the coral Yeti is in stock!” (it isn't)"],
            ["3", "Each channel has its own memory", "Voice AI, chat and email each see part of the deal. A buyer who calls, then texts a logo, gets asked to start over or gets a different answer.", "“What product were you interested in?”"],
            ["4", "Nothing checks the reply before it's sent", "In Auto-Pilot, whatever the model writes goes straight to the buyer. There's no step that compares the reply's prices, products and dates to the real data, and no tests before a prompt changes.", "Promises a date production can't hit"],
          ].map(([n, h, p, q]) => (
            <div className="panel" key={n}>
              <div className="d-flex gap-3 align-items-start">
                <span className="fail-num">{n}</span>
                <div><h3>{h}</h3><p>{p}</p><p className="quote-line">{q}</p></div>
              </div>
            </div>
          ))}
        </div>
        <Plain>Use AI for what it's good at: understanding people and writing replies. Let code handle prices, products and dates. Check every reply before it goes out.</Plain>
      </>
    ),
  },

  /* 3 ------------------------------------------------------------ GHL audit */
  {
    id: "ghl-audit", section: "GoHighLevel", title: "What GHL already does, and where it stops",
    content: (
      <>
        <Head eyebrow="GoHighLevel audit" q="Click each feature" title="GHL is a strong CRM and channel layer. It isn't an orchestration layer."
          lede="We're not replacing GHL. Its AI tools are each good at one job; what's missing is a brain that coordinates them, holds shared state, and is checked and tested like software." />
        <GhlAuditTable />
        <Plain>GHL is the front door and the filing cabinet. The brain beside it does the thinking, and the two talk through GHL&apos;s own official API and MCP server.</Plain>
      </>
    ),
  },

  /* 4 ------------------------------------------------------------ stack flow */
  {
    id: "stack", section: "Tech stack", title: "The tech stack, left to right",
    content: (
      <>
        <Head eyebrow="Tech stack" q="Click a step or press Play flow" title="Built around GoHighLevel, connected left to right"
          lede="Every buyer message takes the same path: in through GHL, into one shared memory, through specialist agents, through a price-and-fact check, and back to GHL." />
        <Pipeline steps={stackFlow} label="Tech stack flow" />
        <div className="row g-3">
          <div className="col-12 col-lg-4"><div className="plain h-100"><span className="label">In plain words</span><p>Data moves left to right: it starts in GHL, gets remembered in one place, gets AI help only where judgement is needed, gets checked, and lands back where reps already work.</p></div></div>
          <div className="col-12 col-lg-4"><div className="panel is-pine h-100"><span className="kicker">Why these tools</span><p><b>n8n</b> for reliable plumbing and timers, <b>LangGraph</b> for agents with shared state and handoffs, <b>Supabase</b> for one source of truth (SQL + vectors). All open, all self-hostable, no lock-in.</p></div></div>
          <div className="col-12 col-lg-4"><div className="panel h-100"><span className="kicker">Confirm in discovery</span><p>Your GHL plan and API access, where prices live today (sheet, ERP, supplier feeds), which channels matter most, and the deal size that should always go to a rep.</p></div></div>
        </div>
      </>
    ),
  },

  /* 5 ------------------------------------------------------------ architecture */
  {
    id: "architecture", section: "Architecture", title: "Solution architecture",
    content: (
      <>
        <Head eyebrow="Solution architecture" title="One brain, one memory, one gate, all wired into GHL"
          lede="GHL handles conversations and the CRM. n8n moves events. The LangGraph brain reasons. Code prices. The verifier checks. Results go back to GHL." />
        <ArchitectureDiagram />
        <div className="grid-3">
          <div className="panel"><span className="kicker">Shared state</span><p>The deal record in Supabase is the single place every agent and channel reads and writes, so state carries across voice, chat and email.</p></div>
          <div className="panel"><span className="kicker">Narrow agents</span><p>Each specialist has one job, a strict JSON output and only the tools it needs. Small jobs fail less and are easy to test.</p></div>
          <div className="panel"><span className="kicker">Fail safe</span><p>When a check fails, the system doesn&apos;t guess. It drops back to GHL Suggestive mode and a rep approves the draft.</p></div>
        </div>
      </>
    ),
  },

  /* 6 ------------------------------------------------------------ customer journey */
  {
    id: "journey", section: "Live scenario", title: "From first message to closed deal",
    content: (
      <>
        <Head eyebrow="Scenario" q="Brightline Software · 250 hoodies + 250 tumblers" title="What actually happens, step by step, from customer to GetMerch"
          lede="A real-shaped example: a buyer messages at 9:41 PM. Follow her request through each agent and see exactly what it produces." />
        <Pipeline steps={salesJourney} label="Customer to close scenario" />
        <Plain>The buyer gets an accurate quote in under a minute, day or night. The rep only steps in to approve a price change and close the deal, with every detail already filled in.</Plain>
      </>
    ),
  },

  /* 7 ------------------------------------------------------------ before / after */
  {
    id: "compare", section: "Before / after", title: "Today vs. proposed, on the same message",
    content: (
      <>
        <Head eyebrow="Before / after" q="Pick a scenario" title="Same buyer, same question, two very different answers"
          lede="On the left, a typical prompt-plus-Knowledge-Base agent. On the right, the grounded pipeline. Highlighted text shows where answers are invented and where they're verified." />
        <HallucinationCompare />
      </>
    ),
  },

  /* 8 ------------------------------------------------------------ agents */
  {
    id: "agents", section: "Multi-agent", title: "Inside the multi-agent brain",
    content: (
      <>
        <Head eyebrow="Multi-agent design" q="Click each specialist" title="A supervisor and specialists, each with strict limits"
          lede="One giant prompt that does everything is where hallucinations hide. Splitting the work gives each agent a small job, a fixed output format and a clear list of what it may never do." />
        <AgentInspector />
      </>
    ),
  },

  /* 9 ------------------------------------------------------------ grounding */
  {
    id: "grounding", section: "Grounding", title: "How 10,000+ products and prices stay accurate",
    content: (
      <>
        <Head eyebrow="Grounding" title="The model never answers from memory. It answers from the database."
          lede="Two different problems need two different tools: finding the right product is a search problem; pricing it is a math problem." />
        <div className="grid-2">
          <div className="panel">
            <span className="kicker" style={{ color: "var(--pine)" }}>Finding products · hybrid search</span>
            <h3>SQL filters first, meaning second</h3>
            <ul>
              <li><b>Hard filters (SQL):</b> in stock ≥ quantity, minimum order ≤ quantity, print method allowed, colour available.</li>
              <li><b>Meaning search (pgvector):</b> “premium hoodie for a tech conference” ranks the right items even if those words aren&apos;t in the title.</li>
              <li><b>Nightly sync (n8n):</b> supplier feeds refresh stock, colours and blank costs, so answers don&apos;t go stale like uploaded PDFs.</li>
              <li><b>Rule:</b> the agent may only name SKUs the search returned. Anything else fails the verifier.</li>
            </ul>
          </div>
          <div className="panel">
            <span className="kicker">Pricing · deterministic code</span>
            <h3>A calculator, not a conversation</h3>
            <pre className="code">{`quote = price(
  sku="G18500-BLK", qty=250,
  prints=[Front(colors=3), Back(colors=1)],
  ship_to="78701", in_hands="2027-03-14")

# blank tier 250-499   12.90
# front 3c / back 1c    5.60 + 2.54
# setup 4 screens       200.00
# → 21.84 / unit · margin 34% ✓
# → lowest-price check ✓`}</pre>
            <p className="mt-2">Unit-tested against GetMerch&apos;s real price sheets. When prices change, you update a table, not a prompt.</p>
          </div>
        </div>
        <Plain>Products come from a live search of the real catalog. Prices come from a calculator. The AI just explains the result in friendly words.</Plain>
      </>
    ),
  },

  /* 10 ------------------------------------------------------------ outputs */
  {
    id: "outputs", section: "Sample setup", title: "Sample setup outputs",
    content: (
      <>
        <Head eyebrow="Sample setup outputs" q="Click each tab" title="What buyers, reps and the design team actually see"
          lede="The same deal from every side: the buyer's chat, the GHL opportunity, the quote engine's output, the design ticket, a rep escalation, and the audit trail." />
        <SampleOutputs />
      </>
    ),
  },

  /* 11 ------------------------------------------------------------ blueprint */
  {
    id: "blueprint", section: "Who does what", title: "Code, workflow, or AI agent",
    content: (
      <>
        <Head eyebrow="Execution blueprint" q="Filter by engine" title="Every sales task goes to the right engine"
          lede="Code for anything with one right answer. Workflows for plumbing and timers. AI agents only for language and judgement." />
        <BlueprintMatrix />
      </>
    ),
  },

  /* 12 ------------------------------------------------------------ guardrails */
  {
    id: "guardrails", section: "Reliability", title: "Guardrails and testing",
    content: (
      <>
        <Head eyebrow="Reliability" title="Four gates before a reply is sent, and tests before a change ships"
          lede="Hallucinations aren't fixed once. They're kept out with checks on every message and a test suite on every change." />
        <div className="gate-list" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
          {[
            ["1 · Shape", "Every agent returns strict JSON (schema-validated). Malformed → retry once, then rep.", "Schema valid"],
            ["2 · Facts", "Every $ amount matches the quote; every product exists; every date fits the production calendar.", "0 unmatched facts"],
            ["3 · Policy", "No unapproved discounts, free shipping, guarantees or competitor claims; tone matches GetMerch.", "Policy clean"],
            ["4 · Human", "Over $10k, margin below floor, low confidence, or an upset buyer → GHL draft for a rep.", "Rep approved"],
          ].map(([h, p, e]) => (
            <div className="gate" key={h}><h3>{h}</h3><p className="mb-0" style={{ fontSize: ".9em" }}>{p}</p><div className="exit"><b>Passes when</b>{e}</div></div>
          ))}
        </div>
        <div className="grid-2">
          <div className="panel is-pine"><span className="kicker">Regression tests</span><p>A test set built from ~150 real past GetMerch conversations (quotes, out-of-stock items, rush orders, objections). Every prompt or model change runs against it, and it only ships if accuracy holds.</p></div>
          <div className="panel"><span className="kicker">What we measure weekly</span><ul><li>Quote accuracy (target 100%, enforced by code)</li><li>Replies that needed a rep, and why</li><li>Response time · cost per conversation</li><li>Quote → won rate vs. before</li></ul></div>
        </div>
      </>
    ),
  },

  /* 13 ------------------------------------------------------------ roadmap */
  {
    id: "roadmap", section: "Roadmap", title: "30-60-90 day rollout",
    content: (
      <>
        <Head eyebrow="Roadmap" title="Stop the hallucinations first, then scale"
          lede="Each phase ships something usable and has a clear exit test. Reps keep working in GHL the whole time." />
        <div className="grid-3">
          <div className="phase">
            <span className="label">Days 1–30</span><h3>Audit + guardrailed quoting</h3>
            <ul><li>Review current GHL bots, prompts and failure logs</li><li>Build the Quote Engine from your real price sheets</li><li>Catalog in Supabase with nightly sync</li><li>Verifier + GHL Suggestive mode for quote replies</li></ul>
            <div className="exit"><b>Exit test</b>100% of quotes match the price sheet on the test set</div>
          </div>
          <div className="phase p2">
            <span className="label">Days 31–60</span><h3>Multi-agent brain + memory</h3>
            <ul><li>LangGraph supervisor + Qualifier, Catalog, Design agents</li><li>Shared deal state across chat, SMS, email</li><li>n8n follow-up timers and GHL write-back</li><li>Auto-send for verified quotes under the limit</li></ul>
            <div className="exit"><b>Exit test</b>Buyer never asked to repeat info; reps approve fewer than 20% of drafts</div>
          </div>
          <div className="phase p3">
            <span className="label">Days 61–90</span><h3>Voice, objections, scale</h3>
            <ul><li>Voice AI connected to the same deal memory</li><li>Objection playbook + re-quoting</li><li>Regression suite + weekly metrics dashboard</li><li>Corporate stores / reorder campaigns</li></ul>
            <div className="exit"><b>Exit test</b>Quote → won rate up vs. baseline; zero price incidents</div>
          </div>
        </div>
      </>
    ),
  },

  /* 14 ------------------------------------------------------------ fit */
  {
    id: "fit", section: "Why this approach", title: "How this maps to the role",
    content: (
      <>
        <Head eyebrow="What you get" title="Every requirement in the role, delivered as working software"
          lede="The proposal isn't a slide exercise. Each piece maps to a responsibility in the Senior AI Engineer role." />
        <div className="table-wrap">
          <table className="table map-table">
            <thead><tr><th>Role asks for</th><th>Delivered here as</th></tr></thead>
            <tbody>
              {[
                ["AI sales agents: conversations, qualification, follow-ups", "Qualifier, Catalog Matcher, Follow-up & Objections agents, live on GHL channels"],
                ["Sophisticated CRM integrations and workflows", "GHL API v2 / MCP write-back, custom fields, stages and tasks via n8n"],
                ["Multi-step, multi-agent systems", "LangGraph supervisor with shared deal state and handoffs"],
                ["Advanced prompting architectures", "Narrow prompts per agent, JSON-schema outputs, tool-only facts, verifier"],
                ["Troubleshoot, improve and scale existing automations", "Days 1–30 audit of current GHL bots; regression suite and metrics"],
                ["Reliable, production-ready AI", "Code-calculated prices, 4-gate checks, tracing, rep fallback"],
                ["n8n / LangChain / LangGraph / OpenAI · custom code", "n8n + LangGraph + OpenAI/Claude + Python/TypeScript services on Supabase"],
              ].map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="panel is-pine"><span className="kicker">Next step</span><p>A 45-minute discovery call: look at the current GHL setup and 20 real conversations where the agent went wrong, then agree the first price sheet to encode. Days 1–30 start from there.</p></div>
      </>
    ),
  },
];

/* Solution architecture: GHL stays the front door; n8n moves events; the brain reasons; code prices; a gate checks; results go back to GHL. */

function Box({ x, y, w, h, cls, k, t, lines }: { x: number; y: number; w: number; h: number; cls: string; k: string; t: string; lines: string[] }) {
  return (
    <g>
      <rect className={`box ${cls}`} x={x} y={y} width={w} height={h} rx={10} />
      <text className="k" x={x + 14} y={y + 22}>{k}</text>
      <text className="t" x={x + 14} y={y + 42}>{t}</text>
      {lines.map((l, i) => <text key={l} className="s" x={x + 14} y={y + 64 + i * 18}>{l}</text>)}
    </g>
  );
}

function Chip({ x, y, w, label, dashed }: { x: number; y: number; w: number; label: string; dashed?: boolean }) {
  return (
    <g>
      <rect className="chipbox" x={x} y={y} width={w} height={26} rx={6} strokeDasharray={dashed ? "4 3" : undefined} />
      <text className="s" x={x + w / 2} y={y + 17} textAnchor="middle">{label}</text>
    </g>
  );
}

export default function ArchitectureDiagram() {
  return (
    <figure className="arch m-0" aria-label="Solution architecture diagram">
      <svg viewBox="0 0 1200 430" role="img">
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" style={{ color: "var(--muted)" }} />
          </marker>
        </defs>

        <Box x={16} y={40} w={200} h={300} cls="ghl" k="1 · Front door" t="GoHighLevel" lines={["SMS · web chat · email", "WhatsApp · social DMs", "Voice AI (calls)", "Contacts · opportunities", "Pipelines · calendars", "Rep inbox (unchanged)"]} />
        <Box x={256} y={40} w={180} h={150} cls="n8n" k="2 · Connect" t="n8n" lines={["Webhooks in / API out", "Retries · error alerts", "Follow-up timers", "Nightly catalog sync"]} />
        <Box x={256} y={220} w={180} h={120} cls="db" k="Watch" t="Traces & evals" lines={["Every step logged", "Regression test set", "Cost per deal"]} />

        <rect className="box brain" x={476} y={40} width={360} height={200} rx={10} />
        <text className="k" x={490} y={62}>3 · Think</text>
        <text className="t" x={490} y={82}>Multi-agent brain (LangGraph)</text>
        <Chip x={560} y={96} w={190} label="Sales Supervisor (router)" />
        <Chip x={490} y={140} w={104} label="Qualifier" />
        <Chip x={602} y={140} w={110} label="Catalog Matcher" />
        <Chip x={720} y={140} w={104} label="Quote Engine" dashed />
        <Chip x={490} y={176} w={160} label="Design Lab Coordinator" />
        <Chip x={658} y={176} w={166} label="Follow-up & Objections" />
        <text className="s" x={490} y={226}>Dashed = plain code, no AI. Prices are never written by a model.</text>

        <Box x={476} y={270} w={360} h={120} cls="db" k="Memory & truth" t="Supabase (Postgres + pgvector)" lines={["Deal state shared by every channel", "Catalog · price matrix · production calendar", "Quote versions · audit log"]} />

        <Box x={876} y={40} w={150} h={200} cls="gate" k="4 · Check" t="Verifier gate" lines={["Price = engine?", "SKU exists?", "Date feasible?", "Policy & tone OK?", "Confidence ≥ bar?"]} />
        <Box x={1050} y={40} w={134} h={200} cls="ghl" k="5 · Act" t="Write-back" lines={["Send reply", "Update deal", "Move stage", "Rep task"]} />

        {/* flows */}
        <path className="ln" d="M216,110 L256,110" markerEnd="url(#ah)" />
        <path className="ln" d="M436,110 L476,110" markerEnd="url(#ah)" />
        <path className="ln hot" d="M656,240 L656,270" markerEnd="url(#ah)" markerStart="url(#ah)" />
        <path className="ln" d="M836,140 L876,140" markerEnd="url(#ah)" />
        <path className="ln" d="M1026,110 L1050,110" markerEnd="url(#ah)" />
        <path className="ln red" d="M951,240 L951,300 L1117,300 L1117,240" markerEnd="url(#ah)" />
        <text className="s" x={958} y={318}>fails → draft for rep approval</text>
        <path className="ln" d="M346,190 L346,220" markerEnd="url(#ah)" />
        <path className="ln" d="M1160,240 L1160,410 L116,410 L116,340" markerEnd="url(#ah)" />
        <text className="s" x={560} y={404}>GHL API v2 / MCP · replies, fields, stages and tasks land back in GHL</text>
      </svg>
    </figure>
  );
}

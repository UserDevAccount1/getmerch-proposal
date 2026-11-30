"use client";

import { useState, type ReactNode } from "react";
import { ChatMock, ListMock, PriceMock, RecordMock, ThreadMock } from "@/components/Mocks";

type Tab = { key: string; label: string; who: string; body: ReactNode; caption: string };

const TABS: Tab[] = [
  {
    key: "buyer", label: "Buyer's chat", who: "What Maya sees",
    caption: "Grounded answer in under a minute. Every number came from the Quote Engine and passed the verifier.",
    body: (
      <ThreadMock where="getmerch.com · web chat · 9:41 PM" msgs={[
        { who: "buyer", name: "Maya", text: "Need 250 hoodies + 250 tumblers with our logo for a conference in Austin, Mar 14. Budget ~$9k." },
        { who: "bot", name: "GetMerch Assistant", text: "Happy to help! Quick one: what hoodie colour, and do you want the logo on the front only, or front and back?" },
        { who: "buyer", name: "Maya", text: "Black. 3-color logo front, small 1-color on back." },
        { who: "bot", name: "GetMerch Assistant", text: "Quote Q-2041: 250 Gildan 18500 black hoodies at $21.84 + 250 Polar 20oz navy tumblers (laser) at $11.20 + $185 shipping = $8,445.00, in-hands Mar 11. Send your logo and our designers will prep free artwork within 48h." },
      ]} />
    ),
  },
  {
    key: "ghl", label: "GHL opportunity", who: "What the rep sees",
    caption: "The rep opens GHL and everything is already there: no retyping, no reading the whole chat to work out what was promised.",
    body: (
      <div className="mock-pair">
        <RecordMock where="GHL · Opportunity · Brightline" title="Conference merch · Mar 14" status="Quote sent" fields={[["Stage", "Sales › Quote sent"], ["Value", "$8,445.00"], ["Owner", "Jordan"], ["Source", "Web chat · AI"], ["Fit score", "82"], ["Next step", "Proof approval"]]} />
        <RecordMock where="GHL · Custom fields" title="AI-filled fields" fields={[["quote_id", "Q-2041 v1"], ["in_hands_date", "2027-03-14"], ["budget_band", "$5k–$10k"], ["items", "Hoodie 250 · Tumbler 250"], ["decoration", "Screen 3+1 · Laser"], ["ai_confidence", "0.94"]]} />
      </div>
    ),
  },
  {
    key: "quote", label: "Quote engine", who: "What the code produced",
    caption: "Plain, tested code. The same inputs always give the same price, so you can trust it and audit it.",
    body: <PriceMock where="Quote Engine · Q-2041 v1 · JSON → table" title="Itemised quote" status="Margin OK · 34%" rows={[["G18500 black × 250 · blank @ $12.90", "$3,225.00"], ["Front 3c screen × 250 @ $5.60", "$1,400.00"], ["Back 1c screen × 250 @ $2.54", "$635.00"], ["Setup · 4 screens @ $50", "$200.00"], ["Polar 20oz navy laser × 250 @ $11.20", "$2,800.00"], ["UPS Ground → 78701", "$185.00"]]} total={["Total", "$8,445.00"]} note="Lowest-price guarantee check: passed against 3 competitor references. Example prices." />,
  },
  {
    key: "design", label: "Design ticket", who: "What the design team sees",
    caption: "The free 48h design promise is turned into a ticket with a deadline, the right file and the exact print spec.",
    body: <RecordMock where="Design Lab · DL-554" title="Brightline logo · hoodie + tumbler" status="Due Wed 8:15 AM" fields={[["Linked quote", "Q-2041 v1"], ["File", "brightline-logo.png (raster, 1200px)"], ["Needs", "Vector redraw · 3 spot colours"], ["Hoodie", "Front 11\" wide · back 3\" neck"], ["Tumbler", "Laser · 2.5\" · 1 side"], ["SLA", "48h free · proof to buyer"]]} />,
  },
  {
    key: "rep", label: "Rep escalation", who: "When a human is needed",
    caption: "Big or unusual deals go to a person with a 3-line summary and the decision they need to make.",
    body: (
      <ChatMock where="GHL · Internal notification" from="Sales Supervisor" time="Thu 10:05 AM" card={{
        title: "Approval needed · Brightline asks for $8k", tone: "amber",
        facts: [["Deal", "Q-2041 · $8,445"], ["Ask", "Hit $8,000"], ["Option", "v2: drop back print → $7,760"], ["Margin v2", "33% (above floor)"]],
        body: "Maya is happy with the proof and wants to sign today if we can get under $8k. Engine suggests removing the 1-colour back print.",
        note: "Summary written by AI from the deal history. Prices from Quote Engine.",
        actions: ["Approve v2", "Counter", "Call Maya"],
      }} />
    ),
  },
  {
    key: "trace", label: "Audit trail", who: "What the team can review",
    caption: "Every step is logged: which agent acted, which tools it used, what the checks said. Easy to debug and to prove.",
    body: <ListMock where="Trace · D-881 · run 3" rows={[{ l: "qualifier · brief extracted", r: "0.9 s", badge: "ok" }, { l: "catalog.search · 10,412 → 3", r: "0.3 s", badge: "ok" }, { l: "quote_engine · Q-2041 v1", r: "0.05 s", badge: "ok" }, { l: "drafter · 94 words", r: "1.4 s", badge: "ok" }, { l: "verifier · 5/5 checks", r: "0.2 s", badge: "pass" }, { l: "ghl.send + ghl.update_opportunity", r: "0.6 s", badge: "ok" }, { l: "Cost this turn", r: "$0.011", badge: "info", tone: "muted" }]} />,
  },
];

export default function SampleOutputs() {
  const [i, setI] = useState(0);
  const t = TABS[i];
  return (
    <div className="d-flex flex-column gap-3">
      <div className="seg" role="tablist" aria-label="Sample outputs">
        {TABS.map((x, n) => <button key={x.key} type="button" role="tab" aria-selected={n === i} onClick={() => setI(n)}>{x.label}</button>)}
      </div>
      <div className="row g-3" role="tabpanel" aria-live="polite">
        <div className="col-12 col-lg-4">
          <div className="panel h-100">
            <span className="label">{t.who}</span>
            <h3 className="mt-1">{t.label}</h3>
            <p>{t.caption}</p>
            <p className="mt-2 mb-0"><span className="sample-tag">Example data</span></p>
          </div>
        </div>
        <div className="col-12 col-lg-8">{t.body}</div>
      </div>
    </div>
  );
}

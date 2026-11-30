"use client";

import { useState, type ReactNode } from "react";

type Scenario = {
  key: string;
  label: string;
  buyer: string;
  bad: ReactNode;
  badFlags: string[];
  good: ReactNode;
  goodFlags: string[];
};

/* Example conversations. Prices are illustrative, not GetMerch's real price list. */
const SCENARIOS: Scenario[] = [
  {
    key: "quote", label: "Tiered print quote",
    buyer: "Hi! Price for 250 black hoodies, 3-color logo on the front, 1-color on the back? Need them by March 14.",
    bad: <>Great choice! 250 hoodies with front and back print come to <span className="hl-bad">$14.50 each, $3,625 total</span>, and <span className="hl-bad">shipping is free</span>. We can <span className="hl-bad">definitely have them by March 10</span>! 🎉</>,
    badFlags: ["Price guessed from a few Knowledge Base rows; the back print and setup fees were dropped", "Promised free shipping, which isn't in any policy", "Promised a date without checking production capacity"],
    good: <>For 250 Gildan 18500 hoodies (black), with 3 colors on the front and 1 on the back: <span className="hl-good">$21.84 each · $5,460.00 total</span>, including screen setup. Standard production gets them to you by <span className="hl-good">Mar 11 (in-hands)</span>, ahead of your Mar 14 date. Want our designers to prep the artwork for free? It takes about 48h.</>,
    goodFlags: ["Price came from the pricing engine (code), not the model", "SKU, colour and quantity tier confirmed in the catalog DB", "Delivery date checked against production + shipping rules before sending"],
  },
  {
    key: "catalog", label: "Product that may not exist",
    buyer: "Do you have the Yeti 30oz tumbler in coral with laser engraving? 75 units.",
    bad: <>Yes! The <span className="hl-bad">Yeti Rambler 30oz in Coral</span> with laser engraving is <span className="hl-bad">$18 each</span>, and we <span className="hl-bad">have plenty in stock</span>.</>,
    badFlags: ["Colour and stock invented. The model filled the gap with something plausible", "No way to know which SKU this price belongs to"],
    good: <>We carry the 30oz Rambler, but <span className="hl-good">coral isn't available from the supplier right now</span>. The closest options in stock for 75 units are <span className="hl-good">Canyon Red</span> or <span className="hl-good">Polar 30oz in Coral</span> (laser engraving available on both). Want a side-by-side quote?</>,
    goodFlags: ["Catalog search filtered by in-stock colour + decoration method", "If an item isn't there, the agent says so and offers real alternatives"],
  },
  {
    key: "switch", label: "Call, then text",
    buyer: "(texting, 2h after a phone call) ok here's our logo. so we're good for the 250?",
    bad: <>Thanks for the logo! <span className="hl-bad">Could you tell me what product and quantity</span> you're interested in? 😊</>,
    badFlags: ["Voice AI and Conversation AI didn't share deal state, so the buyer has to start over", "Logo file not linked to any quote or design request"],
    good: <>Got it, thanks! I&apos;ve attached your logo to <span className="hl-good">quote Q-2041 (250 hoodies, Mar 14)</span> from your call with us earlier. It&apos;s a PNG, so our designers will make a clean vector for free <span className="hl-good">within 48h</span> and send you a proof before anything is printed.</>,
    goodFlags: ["One deal record shared by voice, SMS and email", "File checked (raster vs vector) and a Design Lab ticket opened automatically"],
  },
];

export default function HallucinationCompare() {
  const [i, setI] = useState(0);
  const s = SCENARIOS[i];
  return (
    <div className="d-flex flex-column gap-3">
      <div className="seg" role="tablist" aria-label="Buyer scenarios">
        {SCENARIOS.map((x, n) => (
          <button key={x.key} type="button" role="tab" aria-selected={n === i} onClick={() => setI(n)}>{x.label}</button>
        ))}
      </div>
      <div className="compare">
        <div className="compare-col bad">
          <h3>Today · GHL prompt + Knowledge Base</h3>
          <div className="bubble buyer"><span className="who">Buyer</span>{s.buyer}</div>
          <div className="bubble bot"><span className="who">AI agent · auto-pilot</span>{s.bad}</div>
          <div className="d-flex flex-column gap-1">{s.badFlags.map((f) => <div className="flag bad" key={f}><i>✕</i>{f}</div>)}</div>
        </div>
        <div className="compare-col good">
          <h3>Proposed · grounded agents + pricing engine</h3>
          <div className="bubble buyer"><span className="who">Buyer</span>{s.buyer}</div>
          <div className="bubble bot"><span className="who">AI agent · verified before sending</span>{s.good}</div>
          <div className="d-flex flex-column gap-1">{s.goodFlags.map((f) => <div className="flag good" key={f}><i>✓</i>{f}</div>)}</div>
        </div>
      </div>
      <p className="text-body-secondary mb-0" style={{ fontSize: ".8rem" }}>Example conversations. Products, prices and dates are illustrative, not GetMerch&apos;s real price list.</p>
    </div>
  );
}

# Aurik X plan

2026-12-31 · Tekena

## Summary

Aurik X is one browser simulator for the whole gold value chain (Exploration, Mining, Processing, Refining, Marketing). People pick a stage or the full chain, run a shift, fix faults and get scored, guided by Tekena’s own voice. It runs on Aurik AI credits, so Prime members use their monthly credits and others top up.

- **First release:** the Process stage, a leach-train shift, 2D flowsheet, phone and desktop, voice guide on.
- **Working prototype:** [Aurik X layout](https://claude.ai/artifact/XZdyobLvNaSEfGqMK6UPBs) (tagged equipment, live panels, faults, trends, shift report).
- **Build route:** Claude builds and tests the simulator in its own repo; one Lovable job then embeds it at aurikprime.com/aurik-x/app behind login, Prime and credits.

## The complete product

Aurik X closes every gap the competitors leave open: it runs on a cheap phone, teaches the whole gold chain from published science, proves what you learned, and costs a few credits instead of an enterprise contract.

### Every competitor gap, fixed

| Gap in the market | Who has it | Aurik X fix |
|---|---|---|
| Needs a PC, console or VR rig | All five | Runs in any browser; installs on Android; works offline after first load; low-data mode for weak networks |
| Fun but not accurate | Oil Refinery, Gold Mining Simulator | Teaching model built from published equations and plant ranges; a “Why?” button on every number shows the science and source |
| Only one slice of the chain | Gold Mining Simulator (gravel only) | Five stages (Exploration, Mining, Processing, Refining, Marketing) plus a full-chain mode; vat leach and tank (CIL) plants |
| No teaching, only playing | All three games | Tekena’s voice coach, hints by difficulty, Aurik AI debrief, and a link from every mistake to the matching lesson and skill |
| Nothing to show afterwards | All five | Aurik skill badges with a public verify page, shift history and a printable skills record (an Aurik record, not a government licence) |
| No money view | Nucleares, enterprise tools | Every shift shows gold recovered, reagent and power cost, and profit; a plant economics mode for owners and investors |
| Built for big plants only | AVEVA, Siemens | Scenarios from small and artisanal operations in East Africa, alongside large-plant scenarios |
| Safety taught as a rule list | Most | Cyanide and gas-risk scenarios where wrong moves show consequences safely; safety mistakes cost the most points |
| English only, foreign context | All five | English, French and Swahili; Tanzanian and African plant settings |
| Enterprise price or one-off game | All five | Free preview, then credits; Prime membership includes monthly credits; team packs for mines, cooperatives and schools |
| Instructor needed to make scenarios | AVEVA, Siemens | Trainer mode (later): companies build their own shifts from templates without code |
| Flat screens only | Our MVP | 3D walk-around of the same plant in a later phase |

### The offer stack (approved: what one Prime membership gets)

| Included | What it gives the member |
|---|---|
| Aurik X simulator, all released stages | Practise running a gold plant without risking real gold or people |
| Monthly Aurik AI credits | Voice debriefs and questions answered in Tekena’s voice |
| Aurik Academy lessons and quizzes | The theory behind every shift, in short videos |
| Skill badges and verify page | Proof to show employers, partners or buyers |
| Weekly challenge shift and leaderboard | A reason to come back every week and compare with others |
| Tools (calculators and checklists already on the site) | Use the same numbers on a real site |
| Founding-member price (to set) | Reward for joining early |

### Approved additions

- **Guarantee:** if a member finishes the Process skill path and does not feel more confident running a leach, their next month is free.
- **Custom plant (premium):** an operator sends their plant details and Aurik builds a scenario of their own plant; it leads into Aurik consulting. Price on request.
- **School and cooperative packs:** a shared credit pool for a class or cooperative, with a group progress view for the teacher or leader.
- **Student edition:** free for students on Starter shifts of every released stage, with lessons, quizzes and skill badges; a low-price Student Prime (price to set) unlocks Operator and Expert shifts and a smaller monthly credit bundle. Students verify with a school email or a school code.

## What existing simulators teach us

Industrial operator trainers for gold plants exist but are built for big sites; nobody offers an affordable, browser-based, whole-chain trainer. Aurik X takes the best parts and adds what they lack.

| Feature | RefineX (refinery game) | Metso and similar trainers | Aurik X |
|---|---|---|---|
| Equipment tags and live panels | Yes | Yes | Yes |
| Faults with a clear reason | Yes | Yes | Yes |
| Flowsheet view | Yes | Yes | Yes, the main screen |
| Trends over time | No | Yes | Yes |
| Goals and score | “No mistakes” shift goal | Instructor-scored | Live goals, alarms, shift report |
| Choose stage and difficulty | No | No | Yes, 5 stages, 3 levels |
| Money view | No | Partly | Gold recovered against costs |
| Voice guide | No | No | Yes, Tekena’s voice |
| Platform | Windows PC | On-site installs | Browser, phone and desktop |
| Paid by | Store purchase | Enterprise contract | Aurik AI credits and Prime |

Sources: [Metso training simulators](https://www.metso.com/products-and-services/services/training-academy/), [Emerson on gold leach operator training](https://www.emersonautomationexperts.com/2015/technologies/simulation/preparing-the-next-generation-of-operators-for-advances-in-leaching/), [Mine2Learn gamified mining education](https://www.ltu.se/en/research/sun---natural-resources-for-sustainability-transitions/research-projects/seed-projects/research-projects/2025-06-11-a-gamified-approach-to-sustainable-mining-education-mine2learn), RefineX promo video studied 31 Dec 2026.

### Top 5 competitors

The serious trainers are sold to big companies through enterprise contracts, and the cheap game teaches very little. Aurik X sits between them: real process skills, in a browser, at a price an individual can afford.

| Competitor | Field | Price (USD) | Gaps | Where Aurik X stands out |
|---|---|---|---|---|
| [Nucleares](https://store.steampowered.com/app/1428420/Nucleares/) | Nuclear power | 14.99 one-off | Windows PC only; entertainment, no certificate; nothing on mining | Phone and browser; gold chain; skill badges people can show |
| [Oil Refinery - The Simulation](https://store.steampowered.com/app/3452740/Oil_Refinery__The_Simulation) | Petroleum refining | 14.99 one-off | Low accuracy; poor reviews; no teaching | Sourced teaching model, scored shifts and a voice coach |
| [Gold Mining Simulator](https://store.steampowered.com/app/451340/Gold_Mining_Simulator/) | Gold mining (placer) | 19.99 base on Steam, often on sale | Digging and washing gravel only; no cyanide plant, recovery, assay or sale | Whole gold chain, from finding to selling, with real costs |
| [AVEVA XR Studio](https://www.aveva.com/en/products/xr-for-training/) | Oil, gas, chemicals, power | Quote only (enterprise) | Built for one company’s plant; out of reach for individuals and small mines | Ready-made scenarios at credit prices for small and artisanal operators |
| [Siemens COMOS Walkinside](https://www.chemicalprocessing.com/environmental-health-safety/article/11339530/virtual-reality-helps-field-operators-improve-performance-chemical-processing) | Chemicals, oil and gas | Quote only (enterprise) | Same enterprise limits; needs a 3D model of your plant | Works on a cheap phone, in English, French and Swahili |
| **Aurik X** | Gold value chain | Free preview, then Aurik AI credits (prices to set) | 3D comes later; Process stage first | The only browser gold-processing simulator found in our search, with Tekena’s voice, skills proof and Prime membership |

RefineX itself has no public store page we could find; it stays in the comparison table above as the reference.

## Product structure

One simulator, one setup screen, the same five stages as the Aurik Chain. Each stage is practised through shifts: short scenarios that end with a score and a debrief.

| Stage | What players practise | Example faults |
|---|---|---|
| Exploration | Sampling, grade estimate, buy or walk away | Bad sample, salted material, fool’s gold |
| Mining | Ore vs waste, dilution, haulage | Pit-wall movement, truck breakdown |
| Processing | Leach control: lime and pH, cyanide, oxygen, grind, time | Blower trip, lime blockage, leak into bund |
| Refining | Carbon, elution, tailings losses | Worn screen, carbon fines, poor strip |
| Marketing | Weighing, assay, purity, price, sale | Wrong scale, purity dispute, price swing |

**Shift loop:**

1. Setup: pick stage(s) or full chain, difficulty (Starter, Operator, Expert), scenario.
2. Briefing: Tekena’s voice explains the plant and the goals.
3. Run: flowsheet with tagged equipment, live panels, controls, alarms, trends, 12 plant hours in about 5 minutes (adjustable).
4. Faults arrive on a timeline; the voice gives hints on Starter, fewer on Operator, none on Expert.
5. Shift report: score, gold recovered, costs, safety, timeline of what happened.
6. Aurik AI debrief (uses credits) and a link to the matching Skill badge.

**Screens:** setup · run (top bar, KPI strip, goals and alarms, flowsheet, equipment panel, trends) · shift report · profile with past shifts and badges · team view for companies (later).

## Voice guide in Tekena’s voice

Tekena’s cloned ElevenLabs voice (the same one as the daily videos) guides every shift, so Aurik X feels like training with him on site.

- **Pre-recorded lines (no credits):** briefings, goals, each fault’s alarm call, hints per difficulty, end-of-shift summary lines. Generated once per scenario and stored with the simulator, so they play offline and cost nothing per player.
- **Live lines (credits):** the Aurik AI debrief and answers to questions during a shift, spoken in Tekena’s voice as they are generated.
- **Controls:** voice on or off, volume, captions always shown, replay last line.
- **Languages:** English first; French and Swahili lines added when the site’s languages are covered.
- **Rules:** calm, short lines; never safety-critical advice beyond the scenario; labelled as an AI voice in settings.

## Funded by Aurik AI credits

Aurik X uses the same credit wallet as the Aurik AI chat button: one balance, one checkout, one ledger.

| Action | Credits | Why |
|---|---|---|
| Free preview shift (Starter, Process) | 0 | Lets everyone try it |
| Full shift (any stage, any difficulty) | To set (suggest 5) | Covers hosting and saved results |
| Aurik AI debrief after a shift | To set (suggest 3) | Each AI answer costs money to run |
| Question to the voice coach during a shift | 1 | Same as one Aurik AI chat question |
| Full-chain run (all five stages) | To set | Longest session |

- **Prime members** get a monthly credit bundle (site setting now 300 credits) that covers both Aurik AI and Aurik X.
- **Everyone else** buys credit packs (Polar checkout once the Aurik Prime organisation is approved; WhatsApp or email until then).
- **Schools, cooperatives and**** compan****ies:**** buy**** a ****shared ****credit pool ****with a group progress view; students get the free Student edition or low-price Student Prime**
- **Safeguards:** a daily cap per person and a clear balance shown before each shift starts.

## Process model and sources

The simulator uses a simplified teaching model built from published equations and plant operating ranges, labelled “teaching model, not plant design”. Every number below is sourced; the model is tested against published leach curves before release.

| Item | Value used | Source |
|---|---|---|
| Free NaCN in CIL | 200 to 500 ppm typical | [CIL plant guide](https://www.screentrommel.com/cil-gold-processing-plant-complete-guide/) |
| pH | 10.5 to 11 with lime | [CIL plant guide](https://www.screentrommel.com/cil-gold-processing-plant-complete-guide/) |
| Dissolved oxygen | 8 to 20 ppm (air or oxygen) | [CIL plant guide](https://www.screentrommel.com/cil-gold-processing-plant-complete-guide/) |
| Leach residence time | 24 hours | [Westgold Tuckabianna mill](https://millmatters.com/tuckabianna-mill-inside-westgold-s-1-4-mtpa-cil-processing-hub-at-cue-gold-operations/) |
| HCN gas risk | Loss to air starts below about pH 9.3 | [US patent on recausticizing leach solutions](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7691346) |
| Leach kinetics | First order in unleached gold | [Model of gold leaching in cyanide](https://es.scribd.com/document/302742563/15A-Mathematical-Model-of-the-Leaching-of-Gold-in-Cyanide-Solutions) |
| Carbon adsorption | dq/dt = k(K·C − q), k about 0.027 per hour | [Fleming and Nicol, CIP circuit design](https://core.ac.uk/download/77139732.pdf) |

Still to research and add: vat-leach percolation and cycle times, cyanide consumption by copper and sulphide minerals, elution and electrowinning yields, and sampling-error behaviour for the Exploration stage.

## Technology and architecture

Aurik X is a web app in its own repository (aurik-x), built and tested by Claude, then placed on the website with one Lovable change. It works in any browser on phone or desktop and can be installed like an app (PWA).

1. **Engine:** TypeScript process model running in a background thread (Web Worker), so the screen never freezes.
2. **Scenarios:** each shift is a JSON file (plant, starting values, fault timeline, goals, voice lines), so new shifts need no code.
3. **Screen:** phone-first 2D flowsheet, panels and charts, as in the prototype.
4. **Voice:** pre-made clips in Tekena’s voice stored with each scenario; live lines streamed through Aurik AI.
5. **Website link:** login, Prime status, credit wallet and saved results come from the website’s existing database (the same credit ledger as Aurik AI).
6. **3D (later):** three.js walk-around of the same plant, using the same engine and scenarios.

## Improvements and open decisions

These came out of the layout prototype. Tekena decides each one; Claude builds the answer in.

- [ ] **Prices:** replace sample cyanide, lime, power and gold prices with real or target figures.
- [ ] **First plant type:** agitated tank train with carbon (as prototyped) or vat leaching (Aurik’s own method).
- [ ] **Scenarios:** real problems seen on site (for example clay blinding a vat, a pump failing at night) to make faults feel true.
- [ ] **Equipment tags:** keep the prototype’s tags or use Aurik’s own.
- [ ] **Scoring:** weight of gold, cost, safety and speed; whether one safety mistake ends the shift.
- [ ] **Shift speed:** 12 plant hours in about 5 minutes, or faster or slower.
- [ ] **Look:** dark control-room style or the light website style.
- [ ] **Phone layout:** pin alarms at the top on phones; the flowsheet currently scrolls sideways.
- [ ] **3D:** 2D flowsheet first with a 3D Aurik Prime Farm walkaround later, or 3D sooner.
- [ ] **Sound:** alarm sounds and plant noise, besides the voice guide.
- [ ] **Languages:** add French and Swahili now or after launch.
- [ ] **Next stage after Processing:** Refining, Marketing, Exploration or Mining.
- [ ] **Credit prices:** credits per shift, per debrief and per full-chain run.

## Roadmap and next steps

_Roadmap diagram: Plan → Processing MVP → Go live → Refining → Marketing → Exploration → Mining → Full chain → 3D plant → Team seats._

Nothing is built until Tekena says go. After that, each stage ships on its own and adds new shifts for players; dates get set once the open decisions above are answered.

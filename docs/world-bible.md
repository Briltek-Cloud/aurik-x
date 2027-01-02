# Aurik world bible
The master guide to the game's world: what exists, where, and how it behaves. **Check every new feature or challenge against this first, and add it here before building.** The business side (what to build when, prices, who it's for) lives in PLAN.md. The live numbers live in `game/data/` and are listed in docs/game-catalog.md.

_Status markers: **Live** = in the game now · **Dev** = built, in the dev version, not live yet · **Planned** = agreed, not built yet._

## 0. Core expectations (above everything else)
1. **Beauty:** extremely beautiful, lively and professional; as 3D as possible.
2. **Speed:** never laggy. It is a web app used by people on very bad internet; if it is slow, people give up.
3. **Storage:** every image, video, animation and sound is compressed at high quality and kept as small as possible. The Pinterest approach: each image in several sizes so a device gets the smallest one that looks sharp on its screen; modern formats (WebP/AVIF images, Opus audio, compressed textures and meshes); a tiny blurred preview first, then the sharp version; load only what is on screen or needed for the shift, from a fast CDN.
4. **Accuracy:** every number traceable to a source; teaching values labelled "teaching model only".
5. **Fun:** learning must feel like a game, or people won't come back.
6. **Works on bad internet:** loads in small pieces; plays offline once a shift has loaded.
7. **Safety first:** never teaches an unsafe shortcut.
8. **Privacy and security:** player data stays safe; public pages show nicknames only.
9. **Easy to pick up:** a new player understands it within a minute, through the induction (section 0c).
10. **Mobile:** runs in phone browsers now; next an installable version (home screen, offline once loaded); later the same code wrapped for the app stores.
11. **Voice and video later:** while the design settles, guides and inductions are on-screen prompts with simple sounds. ElevenLabs voice and video illustrations are added once the design is approved, to save credits.

## 0a. Name and minerals
- **The simulator is called Aurik** (no X) everywhere players see it. The company stays Aurik Prime.
- **Select your mineral (Dev):** opening any module, the first step is choosing the mineral. Gold is the only one now; others show as coming soon. Every module is a **template**: everything mineral-specific (rock types, lab values, equipment, problems, prices) lives in a data file per mineral, so adding copper or lithium means adding data, not rebuilding.

## 0b. How every module is made
- **A hook:** every module has one key exciting thing.
- **Replayable:** never one-and-done (the procedural engine, section 0d).
- **Sources → topics → information → problems:** each module picks about **five top, active, current sources** (searched widely, still being updated) and keeps watching them. The sources set the topics; the topics give the information; the information gives the problems. A standard textbook may be used only as a topic checklist, taught in our own words and scenes, never copied. Sources per module live in `docs/sources/`.
- **Modern and advanced:** methods come from current industry practice; old methods only where still genuinely used.

## 0c. Induction (Dev: every shift in every module)
1. **Game induction:** where the controls are and how to play.
2. **Stage induction:** what this stage is, the equipment and the goal.
3. **Safety briefing:** the PPE and hazards for this stage, every time.
Returning players can skip the first two; the safety briefing always shows.

## 0d. Core engine: procedural generation (Dev in Exploration)
- Every part of a stage has its own list of things that can go wrong (in Exploration: the land, access, permits and community, weather, drilling, the lab, the geology).
- At the start of every shift the engine randomly picks and tweaks problems across all parts, so no two shifts are the same.
- **Always solvable and fair** for the chosen difficulty (the budget and time always allow a sensible plan to find the answer).
- **Shift code:** every shift has a code (for example `AUR-EXP-AU-O-7K3F2Q`); entering it replays exactly the same shift, so players can share and compete on it.
- **Difficulty tunes the generator:** how many problems, how severe, how hidden the clues are, time, money and help. Starter: one clear problem with hints. Expert: several stacked problems, subtle clues, no hints.
- **Feedback loop:** most player feedback becomes a tweak to the generator's data (add a problem, change how often it appears, adjust difficulty) with no rebuild; only controls and visuals need code changes.

## 0e0. Skills (Planned; first skill Dev in Exploration)
Skills live inside every stage (not a separate stage): focused, retryable tests where the player is given options, builds or designs something, and the simulation runs their choices to measure how well it works.
- **Skills:** equipment selection, equipment handling, plant design, mine design (more per stage as they are added).
- **Each skill** has its own score, badges and leaderboard (for example "top equipment selector in Exploration").
- **First skill (Dev):** Exploration equipment selection: choosing the right surveys and drilling method for the ground in each shift, scored in the shift report.

## 0e00. Hooks on every loading page (Dev)
Every stage and skill has one hook line. It is shown **in bold** on that stage's loading and induction page, every time.
- Exploration: **Find the hidden gold before the money runs out.**
- Processing: **Keep the gold flowing: recover every gram, safely.**
- Skills: **Try to beat your own design.** (each retry is scored against your own best)

## 0e01. Monetisation (Dev: paywall switch off)
Aurik is **free to use**. First we grow users; later a paywall locks chosen extras, never the whole game.
- **Phase 1, grow (now):** every stage and shift free with a free account. `flags.paywall` = false.
- **Phase 2, convert (when Tekena says):** turn `flags.paywall` on. The features in `flags.paidFeatures` then need a paid membership; everything else stays free.

| Feature | Free | Paid (when the paywall is on) |
|---|---|---|
| All stages at Starter and Operator | ✓ | ✓ |
| Induction, guided shift, personal best, share card | ✓ | ✓ |
| Expert difficulty | | ✓ |
| Night shifts and extra scenarios | | ✓ |
| Skill tests (equipment selection, design) and their badges | 1 try a day | unlimited |
| Shift codes: play a friend's code | ✓ | ✓ |
| Shift codes: create custom challenges for a team | | ✓ |
| Leaderboards: see them | ✓ | ✓ |
| Leaderboards: ranked entry, skill boards | | ✓ |
| Full shift report download (PDF) and history | | ✓ |
| Multiplayer plants (about 10 players) | | ✓ |
| Company / school plans (many seats, admin view) | | ✓ |
Prices and the switch date are Tekena's call. Paid features are chosen so free players still learn everything; members get depth, challenge and status.

## 0e. Leaderboards (Planned, website)
Today Aurik is single-player with personal bests, badges and mastery. Planned: each player's rank, and a public leaderboard chart on the homepage, plus one board per skill; per stage and difficulty; weekly and all-time; filter by country; nicknames only; scores checked by the server; shift codes for fair same-shift challenges.

## 0f. Multiplayer (Planned, after the Exploration MVP)
Shared shifts with about 10 players per plant: the server owns the state (one source of truth); a player who drops resyncs or has their role covered; roles such as blower, lime and supervisor; everyone loads the same shift from one code so only actions travel; runs on the website backend's cloud allowance.

## 0g. Versions
Everything new goes to the **dev version** first (its own address ending in /dev, opened by Tekena from the admin page). Players only see **production**. Nothing goes to production until Tekena asks in the chat; production can roll back to the last good release in one step.

## 1. The idea
Aurik teaches the mining value chain by doing, starting with gold. First it shows how the plant is set up and run (guided shift, Tekena's narration), then it backs that up with many challenges: something goes wrong, the player works out why and fixes it. Learning from the problem backwards is the heart of the game. **No storyline for now:** narration of the processing plus challenges.

## 2. The place
- **Site (Live):** a small carbon-in-leach gold plant in the Tanzanian savanna. Red laterite soil, acacia trees, dry grass, rocks, distant hills. The plant stays this size for now.
- **Layout (Live):** concrete bund with a front entrance; four leach tanks LT-101 to LT-104 in a row with a walkway and air header behind; blower AB-201 front left; lime silo and feeder LF-301 far left; carbon columns CC-401 right; gold room GR-501 front right; reagent drums; HDPE-lined tailings pond in front; ore stockpile front left. The walkable area is a 70 m circle.
- **Surroundings (Planned):** a nearby village, a river and wildlife, so environmental choices (spills, tailings, water use) have visible effects.

## 3. Time and weather
- **Time of day (Live):** each shift is 12 plant hours in about 2½ minutes, with the real light of the day: sunrise in the east around 06:00, noon, afternoon, sunset in the west around 18:00, night, dawn. Floodlights come on as it gets dark.
- **Shifts (Live):** Day shift (06:00–18:00) and Night shift (18:00–06:00). Night is a challenge: it unlocks after mastering the blower trip, and visibility is low.
- **Weather (Planned):** rain and the rainy season, used as challenges (leaks, run-off, flooding, the pond filling up).

## 4. People
- **The player (Live):** the operator. Players choose male (based on Tekena) or female (based on Ester) and give the operator a name. No character creator.
- **The coach (Live):** Tekena's voice and captions, narrating the process and reacting to faults. Tekena's voice only for now.
- **Background workers (Planned, only if light):** e.g. a lab technician or a truck driver walking the site. They don't give orders.

## 5. Equipment (every piece has a tag, a job and ways to fail)
| Tag | Equipment | Job in the process | Fails by (challenges) | Status |
|---|---|---|---|---|
| LT-101…104 | Leach tanks with agitators | Slurry + cyanide + oxygen dissolve the gold, tank by tank | Agitator stops; screen blocked | Live (agitator/screen faults planned) |
| AB-201 | Air blower | Oxygen for dissolution | Trips: oxygen falls | Live |
| LF-301 | Lime silo + feeder | Keeps pH above ~10 so cyanide stays in solution, not HCN gas | Blocks: pH falls, gas risk | Live |
| — | Cyanide dosing pump | Adds sodium cyanide | Stuck high (cost, detox load); fails (recovery drops) | Planned |
| CC-401 | Carbon columns / carbon in tanks | Carbon adsorbs dissolved gold | Carbon not advanced; carbon lost | Planned |
| GR-501 | Gold room | Where gold ends up | No weighing/value shown for now | Live (building only) |
| — | Tailings pond (HDPE liner) | Stores the waste slurry | Overflow in rain; leaks | Live (pond), faults planned |
| — | Ore stockpile | Feed to the plant | — | Live |
| — | Floodlights | Light at night | — | Live |

## 6. Rules of the world
- **Chemistry (Live, teaching model only):** dissolution speed depends on oxygen, free cyanide and pH; pH below ~9.5 means HCN gas risk; recovery is read at the last tank. Every number is labelled "teaching model only", and Claude checks them against published sources before they change; sources will be shown in the game.
- **Money (Live, simple):** reagent and power cost per shift. No gold value shown for now.
- **Safety (Live):** gas risk is tracked and costs points; a safe shift earns points.
- **Winning (Live):** score out of 100 (recovery, how fast each fault was fixed, safety), 1–3 stars, shift report, achievements, share card.
- **Progression (Live):** a challenge is mastered after 2 passes with 2+ stars; mastering unlocks the next challenges and the night shift. Scores are kept for ever, tagged with the game version.
- **Difficulty (Live):** Starter, Operator, Expert.

## 7. Challenges
The ten leach-plant launch challenges and their unlock order are in docs/challenges.md (2 live, 8 planned; the setup comes first). Planned extra challenges: night shift (live), rain and rainy season.

## 8. Look and sound
- **Look (Live):** realistic but light, warm savanna colours, gold (#E8B23A) and black interface, procedural models for now (real 3D models later).
- **Sound (Live):** calm generative music (pads, mbira, wind), plant hum and bubbling that follow the blower, two-tone alarm while a fault is active, Tekena's voice. Each can be switched off.

## 9. The five stages over time
Exploration → Mining → **Processing (live demo)** → Refining → Marketing. They share one operator; each new stage gets its own section here before it is built. **Build order: Exploration is the MVP**; Processing stays live as the demo.

## 9a. Exploration (Dev, the MVP)
**Hook:** a hidden deposit. You have a limited budget and limited days; decide where to look and where to drill; the payoff is whether you find the gold, and the reveal at the end shows the real orebody under the ground.
**Replayable:** the ground, the orebody and the problems are generated fresh every shift from the shift code.
**The journey (one shift):**
1. **Select mineral** (gold) and difficulty; induction (controls, stage, safety briefing).
2. **Licence and community:** apply for the exploration licence; meet the landowners and community; optional environmental baseline. Problems: licence delay, a landowner objection, a sacred or farmed area to avoid.
3. **From above:** buy survey layers: satellite image, public geology map, drone magnetics. Each costs money and shows a different, noisy clue on the 3D map.
4. **In the field:** walk the ground (rock types, veins, faults) and take soil and rock samples; results come back from the lab after a delay.
5. **Drilling:** choose the method (RC: cheaper and faster, chips; diamond core: dearer and slower, shows the rock and veins) and where to drill within budget. Problems: steep ground, rain days, a lost hole in broken ground, core loss.
6. **Lab and interpretation:** read the assays (soil in ppb, drill intervals in g/t) and the core; problems include a lab delay, a contaminated batch, a fault that shifts the vein, spotty (nuggety) grades.
7. **Report and clean-up:** mark where the deposit is, its grade band, and recommend: drill more, start a mining study, or walk away; then plug holes, restore pads and report back to the community.
8. **Result:** score out of 100 (interpretation, decision, budget, safety and environment, community), stars, the reveal of the real orebody, and the shift code to share.
**Sources:** docs/sources/exploration.md. **Teaching model only:** values are simplified for learning.

## 10. The app's welcome screen
**Live.** After signing in, players land on a welcome screen: "Welcome, <name>" ("Welcome back" after their first shift) and one card per simulator in the gold value chain: Exploration, Mining, Processing, Refining, Marketing and Full chain. Each card has an icon, a one-line description and Play or Coming soon. Processing (the leach plant) is playable; the others are placeholders for the simulators that will complete the chain. Cards come from `game/data/stages.json`. Choosing Processing opens a short setup (shift, operator, difficulty) with "How to play" folded away to keep text minimal.

**The app's own account menu (Live, v0.6.0):** a gold avatar (the player's initial) at the top right of the welcome, setup and report screens opens: name and plan (Professional / Student / Free, sent by the website), Profile & progress, Settings, Send feedback, Play the guided shift, My account on aurikprime.com, and Leave Aurik. Profile & progress shows shifts played, safe-shift streak, badges earned, best score per shift and difficulty, each challenge's mastery, and all badges (earned or locked). During a shift the in-game bar keeps Pause, Feedback and Settings.

## 11. Ground rules
Web-first and light (mid-range phones from the last ~4 years); always signed in; free accounts get the guided first shift as a trial (then a "Become a member" card), members get every shift, challenge and badge; landscape on phones; English only for now; offline play once a shift starts; nothing about real plant security or gold handling procedures is shown.

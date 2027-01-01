# Aurik X world bible
The master guide to the game's world: what exists, where, and how it behaves. **Check every new feature or challenge against this first, and add it here before building.** The business side (what to build when, prices, who it's for) lives in PLAN.md. The live numbers live in `game/data/` and are listed in docs/game-catalog.md.

_Status markers: **Live** = in the game now · **Planned** = agreed, not built yet._

## 1. The idea
Aurik X teaches the gold value chain by doing. First it shows how the plant is set up and run (guided shift, Tekena's narration), then it backs that up with many challenges: something goes wrong, the player works out why and fixes it. Learning from the problem backwards is the heart of the game. **No storyline for now:** narration of the processing plus challenges.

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
Exploration → Mining → **Processing (playable now)** → Refining → Marketing. They will share one world and one operator; each new stage gets its own section here before it is built.

## 10. The app's welcome screen
**Live.** After signing in, players land on a welcome screen: "Welcome, <name>" ("Welcome back" after their first shift) and one card per simulator in the gold value chain: Exploration, Mining, Processing, Refining, Marketing and Full chain. Each card has an icon, a one-line description and Play or Coming soon. Processing (the leach plant) is playable; the others are placeholders for the simulators that will complete the chain. Cards come from `game/data/stages.json`. Choosing Processing opens a short setup (shift, operator, difficulty) with "How to play" folded away to keep text minimal.

**The app's own account menu (Live, v0.6.0):** a gold avatar (the player's initial) at the top right of the welcome, setup and report screens opens: name and plan (Professional / Student / Free, sent by the website), Profile & progress, Settings, Send feedback, Play the guided shift, My account on aurikprime.com, and Leave Aurik X. Profile & progress shows shifts played, safe-shift streak, badges earned, best score per shift and difficulty, each challenge's mastery, and all badges (earned or locked). During a shift the in-game bar keeps Pause, Feedback and Settings.

## 11. Ground rules
Web-first and light (mid-range phones from the last ~4 years); always signed in; free accounts get the guided first shift as a trial (then a "Become a member" card), members get every shift, challenge and badge; landscape on phones; English only for now; offline play once a shift starts; nothing about real plant security or gold handling procedures is shown.

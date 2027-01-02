# Draft notes for the world bible (NOT approved yet)
Session: 2 Jan 2027, Tekena with Ester (industry user). Held for Tekena's review at the end of the session; nothing here is in the world bible until he approves it.

## Core expectations (to sit at the TOP of the world bible, above everything)
1. **Beauty:** extremely beautiful, lively, professional, as 3D as possible.
2. **Speed:** never laggy; it is a web app used by people on very bad internet. If it's slow, people give up.
3. **Storage:** always compress at high quality. Images, video, animation and audio (including ElevenLabs output) must be as small in kilobytes as possible while still looking and sounding sharp (aim for high resolution at a small file size). Suggested practice: modern formats (WebP/AVIF images, Opus audio, compressed GPU textures and meshes), the right size per device, load only what the shift needs.
   - **The Pinterest approach (use it):** every image stored in several sizes and the device gets the smallest one that looks sharp on its screen; modern formats (WebP/AVIF); a tiny blurred preview or the image's main colour shows instantly, then the sharp version fades in; images load only when they scroll into view; files served from a fast CDN near the user.
4. **Accuracy:** every number traceable to a source; teaching values labelled as teaching-only.
5. **Fun:** learning must feel like a game, or people won't come back.
6. **Works on bad internet:** loads in small pieces; plays offline once a shift has loaded.
7. **Safety first:** never teach an unsafe shortcut.
8. **Privacy and security:** player data stays safe; public pages show nicknames only.
9. **Easy to pick up:** a new player understands it in the first minute, through the induction (below).
10. **Mobile (future):** the web app already runs on phones; next step an installable version (add to home screen, works offline once loaded); later the same code wrapped for the Play Store and App Store.

## Product updates (pasted by Tekena)
1. Drop the X from the simulator branding everywhere: call it **Aurik**.
2. Entering a stage, the first prompt is **pick your mineral** (gold only for now). The simulator covers mining, not only gold.
3. Male and female character options (already live: male based on Tekena, female based on Ester; keep).
4. Controls are hard to find: an **induction at the start of every shift**.

## Build order
- **The MVP is the Exploration module.** Processing (the leach plant) stays live as the current demo.

## Mineral template (every module)
- Opening any module, the first step is **select your mineral**; only **gold** for now, others shown as coming soon.
- Build every module as a **template**: mineral-specific things (rock types, assay values, equipment choices, problems, prices) live in data files per mineral, so adding copper or lithium later means adding data, not rebuilding the module.

## Design rules for every module
- **A key exciting hook** in every module.
- **Replayable**, never one-and-done.
- **Sources → topics → information → problems:** each module picks about **5 top, active, current sources** (searched widely, still being updated), keeps watching them, and builds its topics from them; topics give the information; information gives the problems.
- A standard industry textbook per module is used only as a **topic checklist** (taught in our own words and scenes, never copied). Likely references: Exploration, *Introduction to Mineral Exploration* (Moon, Whateley, Evans); Mining, *SME Mining Engineering Handbook*; Processing, *Wills' Mineral Processing Technology* and *The Chemistry of Gold Extraction* (Marsden and House).
- **Modern and advanced:** methods come from current industry practice (drone surveys, AI targeting, today's drilling tech); old methods only where still genuinely used.

## Core engine: Procedural Generation (new world bible section)
- Every part of a stage (e.g. the land in exploration) has its own **list of things that can go wrong** (e.g. topography, location).
- At the start of every shift the engine **randomly picks and tweaks** problems across all parts of that stage, so no two shifts are the same.
- **Always solvable and fair** for the chosen difficulty.
- **Shift code:** every shift has a code so players can replay or share the exact same one.
- **Difficulty tunes the generator:** number of problems, severity, how hidden the clues are, time and help. Starter: one clear problem with hints. Expert: several stacked problems, subtle clues, no hints.
- **Feedback loop:** most player feedback becomes a tweak to the generator's data (add a problem, change how often it appears, adjust difficulty) with no rebuild; only controls and visuals need code changes.

## Induction (start of every module and every shift)
- **Game induction:** where the controls are and how to play (the fix for "hard to know where controls are").
- **Stage induction:** what this stage is, the equipment and the goal.
- **Safety briefing:** the PPE and hazards for this stage, every time.
- Short and skippable for returning players, but the safety briefing always shows.

## Leaderboards (to include in the build)
- Today Aurik is single-player with personal bests, badges and mastery; no competition yet.
- Add a **leaderboard for every player** (their rank) and a **public leaderboard chart on the homepage**.
- Suggested: per stage and difficulty; weekly and all-time; filter by country (worldwide brand); nicknames only; scores checked by the server so no cheating; shift codes allow fair "same shift" challenges.

## Multiplayer (to include in the build)
- Shared shifts, about **10 players per plant**.
- **One source of truth:** the server (or one host) owns the plant state; everyone else sees its updates, so two players can't change the same pump differently.
- **Weak connections:** a player who drops mid-shift resyncs on return, or their role is covered.
- **Roles:** e.g. one on the blower, one on lime, a supervisor, so players work together.
- **Shift codes:** everyone loads the same generated shift from one code, so only player actions travel.
- **Cost:** live updates run through the website backend's cloud allowance; about 10 players per plant is light.

## Exploration module (from Ester)
Ester wants it real and relatable: the whole pipeline, hands-on, as if on site.
- **Journey:** getting to the site; permits and licence; landowners and community.
- **From above first:** satellite images, geology maps, drone surveys, studying the soil and soil types before going deep.
- **Mapping on foot:** rock types, veins, faults.
- **Drilling:** choose the method (diamond core, RC / rotary percussion and others), run the drilling, get cores.
- **Samples and lab:** collect soil and rock samples, send to the lab, read the assays.
- **Interpretation (most important to Ester):** what the cores and results mean; drilling without interpreting has no value.
- **Safety and environment:** safe drilling, cleaning up the site.
- **Time and weather:** rain stops work; the budget clock runs.
- **Hook:** a hidden deposit, a limited budget, choose where to drill, the payoff is whether you find the gold.
- **Replayability:** the ground underneath is different every game.
- **Result:** report what you found, how big, and whether it is worth mining; then scored.

## Open questions for review
- Renaming to "Aurik": the company is "Aurik Prime", the repo, website pages (/aurik-x), the gold-bar X logo, the waitlist and today's social posts all say "Aurik X". Confirm the new name and whether the X logo stays.
- "Mining, not only gold": confirm the mineral list shown as coming soon.

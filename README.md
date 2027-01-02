# Aurik X

**The gold value chain simulator by Aurik Prime.** Practise running a gold operation — Exploration, Mining, Processing, Refining, Marketing — in a realistic 3D world in the browser, guided by Tekena's voice.

This repository is the **single source of truth for Aurik X**: the plan, decisions, research, media, prototypes and the game itself. Every Aurik X request or update goes to and through this repo.

## Play the current build
- Members: aurikprime.com/aurik-x/app (sign-in required; full screen)
- Game files are hosted at https://briltek-cloud.github.io/aurik-x/ (shows "Sign in to play" when opened directly)
- Old test copy (v0.1 slice, before the rebuild): https://claude.ai/artifact/9jzDmjv7hfJVhadS6m96NW

## What's in here
| Folder | Contents |
|---|---|
| `PLAN.md` | The full product plan: product, offer, voice guide, credits, model, roadmap |
| `docs/` | Decisions log, features, tech stack and performance budgets, competitors, research, voice script, deployment |
| `game/` | The 3D game (three.js, TypeScript, entity-component-system). Source in `game/src`, tunable data in `game/data`, tests in `game/tests` |
| `prototypes/` | Earlier prototypes: 2D control-room layout, 10 world styles, UI concepts |
| `media/` | Brand (Aurik X logo), concept art, renders and screenshots |

## Run the game locally
```bash
cd game
npm install
npm run build      # bundles src/main.js -> dist/
npm run serve      # http://localhost:8080
```
Open `?q=low|med|high` to force a quality level.

## Current status
**v0.4.0 · pilot (1 Jan 2027).** Playable inside aurikprime.com/aurik-x/app for signed-in Prime members and verified students.
- Leach plant day shift and night shift (night unlocks after mastering the blower trip), real time-of-day lighting.
- Guided first shift, male/female operator the player names, Starter/Operator/Expert, pause, fast-forward, plant sounds and alarms, Tekena's voice and calm music.
- Challenges that unlock with mastery, achievements, shift report and share card; results saved with their game version.
- In-game feedback and automatic crash reports; a daily review of every comment, and nothing ships without Tekena's approval.
- The world: docs/world-bible.md · how it works: docs/architecture.md · everything in the game: docs/game-catalog.md · decisions: docs/decisions.md · challenges: docs/challenges.md.

## Rules
- Everything for Aurik X lives here. No Aurik X work only in chats, artifacts or Lovable.
- Teaching model, not plant design: every number has a source (see PLAN.md › Process model and sources).
- No physical products, no invented data, no credentials in this repo.
- Keep Aurik separate from BrilSheet/Briltek business content (Polar items: `brand=aurik-prime`).

## Versions: dev and production
- **dev branch → /dev** (the development version; Tekena opens it from the website admin page). All new work goes here first.
- **main branch → site root** (production; what players see). Changes only when Tekena asks in the chat: `git checkout main && git merge --ff-only dev && git push`.
- **Rollback:** run the "Test and deploy" workflow by hand with a `release-N` tag to put an earlier production release back.

# Aurik X

**The gold value chain simulator by Aurik Prime.** Practise running a gold operation — Find, Mine, Process, Recover, Value — in a realistic 3D world in the browser, guided by Tekena's voice.

This repository is the **single source of truth for Aurik X**: the plan, decisions, research, media, prototypes and the game itself. Every Aurik X request or update goes to and through this repo.

## Play the current build
- Latest test build (vertical slice): https://claude.ai/artifact/9jzDmjv7hfJVhadS6m96NW
- Live game: https://briltek-cloud.github.io/aurik-x/ (GitHub Pages)
- On the website: aurikprime.com/simulator/app (full screen)

## What's in here
| Folder | Contents |
|---|---|
| `PLAN.md` | The full product plan: product, offer, voice guide, credits, model, roadmap |
| `docs/` | Decisions log, features, tech stack and performance budgets, competitors, research, voice script, deployment |
| `game/` | The 3D game (three.js). Source in `game/src`, static files in `game/public` |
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

## Current status (31 Dec 2026)
- ✅ Plan, offer and pricing approved (Student free, Professional $15/month)
- ✅ World chosen: Savanna Day (red Tanzanian earth, acacias)
- ✅ Vertical slice: one Process shift (blower trip, lime blockage), third-person operator, arrow controls, HUD, shift report, Tekena voice lines, calm generative music
- ⏭️ Next: real 3D models (props, operator), sound effects, website embed + credits, Process stage full release

## Rules
- Everything for Aurik X lives here. No Aurik X work only in chats, artifacts or Lovable.
- Teaching model, not plant design: every number has a source (see PLAN.md › Process model and sources).
- No physical products, no invented data, no credentials in this repo.
- Keep Aurik separate from BrilSheet/Briltek business content (Polar items: `brand=aurik-prime`).

# Aurik X architecture (built 1 Jan 2027, v0.2.0)

## Toolkit (all free)
| Need | Library |
|---|---|
| 3D engine | three.js r170 + addons (GLTFLoader, DRACOLoader, KTX2Loader, RGBELoader) |
| Language and build | TypeScript + Vite (fast dev server, instant reload) |
| Components (ECS) | Miniplex (entity–component–system) |
| Physics and walking | Simple circle/box colliders now (in `systems/movement.ts`); Rapier + three-mesh-bvh added when real 3D models, stairs or vehicles need them |
| Visual effects | pmndrs postprocessing |
| Device quality | `core/quality.ts` (memory, cores, touch) + live frame-rate drop; detect-gpu later if needed |
| Safe data | zod (checks every settings file, so a bad edit can't crash the game) |
| Live tuning | lil-gui (developer panel to tweak any property while playing) |
| Sound | WebAudio (music, effects) + Tekena voice files |
| Assets | gltf-transform (compress models and textures) |
| Tests | Vitest (logic) + Playwright (desktop and phone screenshots) |

## How the world is built: Entity–Component–System
- **Entities** are things: a tank, the blower, the operator, a tree.
- **Components** are plain property blocks snapped onto entities: `Transform`, `Model`, `Liquid {pH, cyanide, oxygen}`, `Aerated {airflow}`, `CanFail {chance, repairTime}`, `Interactable {label, action}`, `Gauge`, `Tag`, `VoiceCue`.
- **Systems** are behaviours that run every frame on matching components: Chemistry, Faults, Movement, Interaction, HUD, Audio, Scoring.
- A new behaviour = a new component + system. Existing ones keep working.

## Everything tunable lives in data
```
game/data/
  theme.json            colours, fonts, effects, lighting, fog
  prefabs/*.json        what each thing is made of (tank, blower, silo...)
  scenarios/*.json      a shift: plant layout, faults and timings, goals, voice cues
  difficulty/*.json     Starter / Operator / Expert = sets of property values
  flags.json            switch features on or off (hints, waypoint arrow, music...)
```
Players can toggle allowed settings (hints, arrow, music) in an in-game Settings menu.

## Events
Objects announce what happens (`blower.tripped`, `ph.low`, `shift.ended`). Sound, alarms, coach, HUD and scoring each listen on their own, so adding a reaction never touches the source.

## Safety net
- Every settings file is validated; invalid values fall back to defaults.
- GitHub Actions runs tests and phone/desktop screenshots before deploying. If anything fails, the live game is untouched.
- Version tags for every release, so any change can be rolled back in one step.

## Where things are
```
game/src/
  main.ts              boot: data → sign-in check → build world → run systems every frame
  core/                world (entities + components), events, config (settings checker), data loader, quality, game context
  sim/shift.ts         pure chemistry, faults and scoring (unit-tested, no graphics)
  render/              renderer, sky, lights, post effects; procedural textures and materials from theme.json
  prefabs/index.ts     one builder per equipment type (bund, leachTank, tankTrain, blower, limeSilo, carbonColumns, goldRoom, drums, tailingsPond, stockpile)
  entities/            terrain + vegetation, operator character
  systems/             input, movement, camera, plant (faults + chemistry + interaction), visuals, audio
  ui/                  hud, settings, feedback, sign-in gate, dev panel (?dev=1)
game/tests/            sim.test.ts (Vitest), smoke.mjs (Playwright, desktop + phone)
```
## How to change things
- Colour, light, fog, effects → `data/theme.json` (or tune live with `?dev=1`, then "copy values as JSON").
- Move or add equipment → `data/scenarios/leach-day-shift.json` › entities.
- New fault → add to › faults (which machine, when, alarm, button text, coach lines, score). No code needed.
- Chemistry numbers → › chemistry. Difficulty → `data/difficulty/*.json`. Features on/off → `data/flags.json`.
- New shift → copy the scenario file; open it with `?scenario=<file name>`.
- New kind of equipment → a builder in `prefabs/index.ts`. New behaviour → a component in `core/world.ts` + a system.

## Progress, challenges and admin changes
- `sim/progress.ts`: every shift result is kept with the game version and config version. A challenge is mastered after N passes with M stars (`data/progression.json`); faults list `requires` to unlock in order. Achievements come from `data/achievements.json`.
- `systems/tutorial.ts`: the guided first shift from `data/tutorial.json` (faults wait until it is done; replay from Settings).
- `ui/share.ts`: share card image (Web Share on phones, download elsewhere).
- Results and progress are saved on the phone and sent to the website (`aurikx-result`), queued if offline.
- Admin overrides: the website sends `config` in the session message. `applyOverrides` merges it on top of the repo data and checks it with the same schemas, so a bad admin value falls back to the repo value.

## Sign-in
The game runs only inside the signed-in page on aurikprime.com: the page sends `{type:'aurikx-session', member}` by postMessage after the game sends `aurikx-ready`. Feedback goes back to the page (`aurikx-feedback`), which saves it for the member. Crashes send one automatic report per session the same way (category bug, comment starts "[auto crash report]"). Localhost runs without sign-in for development and tests. Note: while the repo and GitHub Pages are public this is a front-door check; full protection comes with private hosting.

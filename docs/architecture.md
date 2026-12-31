# Aurik X architecture (proposed, awaiting owner "go")

## Toolkit (all free)
| Need | Library |
|---|---|
| 3D engine | three.js r170 + addons (GLTFLoader, DRACOLoader, KTX2Loader, RGBELoader) |
| Language and build | TypeScript + Vite (fast dev server, instant reload) |
| Components (ECS) | Miniplex (entity–component–system) |
| Physics and walking | Rapier (@dimforge/rapier3d-compat) + three-mesh-bvh |
| Visual effects | pmndrs postprocessing |
| Device quality | detect-gpu (picks low / medium / high) |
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

## Migration
The current slice (one file) is refactored into this structure with the same look and gameplay, then new features are added as components.

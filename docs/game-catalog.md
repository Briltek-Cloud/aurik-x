# Aurik X game catalog

_Generated from `game/data/` by `npm run catalog`. Do not edit by hand: change the data files instead._

## Layers

| Layer | What it is | Where it lives |
|---|---|---|
| Stage | Part of the gold value chain (Find, Mine, Process, Recover, Value) | PLAN.md (only Process is playable) |
| Scenario | One playable shift in a stage | `data/scenarios/*.json` |
| Challenge | A fault the player must diagnose and fix | scenario › faults |
| Equipment | Things in the world, built from prefabs | scenario › entities |
| Difficulty | Starter / Operator / Expert settings | `data/difficulty/*.json` |
| Look and features | Colours, effects, on/off switches | `data/theme.json`, `data/flags.json` |

## Difficulty levels

| Level | Shift length | Faults come | Oxygen drop | pH drop | Hints | Waypoint arrow |
|---|---|---|---|---|---|---|
| Starter | 180 s | ×1.2 time | ×0.8 | 0.04/s | yes | yes |
| Operator | 150 s | ×1 time | ×1 | 0.05/s | yes | yes |
| Expert | 120 s | ×0.8 time | ×1.3 | 0.08/s | no | no |

## Scenario: Leach plant · Day shift

File `data/scenarios/leach-day-shift.json` · id `leach-day-shift` · 12 plant hours per shift.

You are the operator of a small gold leach plant in the Tanzanian bush. Keep the gold dissolving for the whole shift.

### Challenges

| # | Challenge | Machine | Starts at | What breaks | Alarm | Fix | Score |
|---|---|---|---|---|---|---|---|
| 1 | blower | AB-201 | 22 s | output drops to 25% | Tripped | Restart blower | up to 20 pts (−0.5/s) |
| 2 | lime | LF-301 | 78 s | output drops to 0% | Blocked | Clear lime feeder | up to 15 pts (−0.5/s) |

### Goals

- Keep oxygen up in every tank
- Keep pH above 10
- Finish with recovery 88%+

### Equipment

| Prefab | Tag | Position (x, z) |
|---|---|---|
| bund | — | 0, 0 |
| leachTank | LT-101 | -15, 0 |
| leachTank | LT-102 | -5, 0 |
| leachTank | LT-103 | 5, 0 |
| leachTank | LT-104 | 15, 0 |
| tankTrain | — | 0, 0 |
| blower | AB-201 Air blower | -20, 15 |
| limeSilo | Lime feeder | -32, 2 |
| carbonColumns | Carbon columns | 30, -1.6 |
| goldRoom | Gold room | 31, 14 |
| drums | — | 25.4, 18.7 |
| tailingsPond | — | 4, 30 |
| stockpile | — | -36, 20 |

### Chemistry (teaching model)

| Setting | Value |
|---|---|
| o2Base | 2.2 |
| o2Gain | 6 |
| o2Rate | 0.35 |
| weakStage | 2 |
| weakPenalty | 2.2 |
| phTarget | 10.6 |
| phNoLime | 9 |
| phRecoverRate | 0.25 |
| cnNormal | 250 |
| cnLowPh | 200 |
| cnPhLimit | 9.6 |
| cnRate | 0.2 |
| o2Full | 7 |
| rate | 0.012 |
| xMax | 0.93 |
| phSlow | 9.4 |
| phSlowFactor | 0.55 |
| phMid | 10.2 |
| phMidFactor | 0.85 |
| hcnPh | 9.5 |
| feedGPerS | 0.65 |
| cost | {"base":0.9,"air":0.35,"lime":0.15} |

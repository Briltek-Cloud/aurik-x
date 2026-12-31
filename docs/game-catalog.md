# Aurik X game catalog

_Generated from `game/data/` by `npm run catalog`. Do not edit by hand: change the data files instead._

## Layers

| Layer | What it is | Where it lives |
|---|---|---|
| Stage | Part of the gold value chain (Exploration, Mining, Processing, Refining, Marketing) | `data/stages.json` (only Processing is playable) |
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

| # | Challenge | Machine | Starts at | What breaks | Alarm | Fix | Score | Unlocks after mastering |
|---|---|---|---|---|---|---|---|---|
| 1 | blower | AB-201 | 22 s | output drops to 25% | Tripped | Restart blower | up to 20 pts (−0.5/s) | open from the start |
| 2 | lime | LF-301 | 78 s | output drops to 0% | Blocked | Clear lime feeder | up to 15 pts (−0.5/s) | blower |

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

## Scenario: Leach plant · Night shift

File `data/scenarios/leach-night-shift.json` · id `leach-night-shift` · 12 plant hours per shift.

Night shift at the leach plant. It gets dark fast: use the floodlights, the tags and the gauges to keep the gold dissolving until dawn.

### Challenges

| # | Challenge | Machine | Starts at | What breaks | Alarm | Fix | Score | Unlocks after mastering |
|---|---|---|---|---|---|---|---|---|
| 1 | blower | AB-201 | 22 s | output drops to 25% | Tripped | Restart blower | up to 20 pts (−0.5/s) | open from the start |
| 2 | lime | LF-301 | 78 s | output drops to 0% | Blocked | Clear lime feeder | up to 15 pts (−0.5/s) | blower |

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

## Progression

A challenge is **mastered** after 2 passes with at least 2 stars. Mastering a challenge unlocks the ones that require it.

## Guided first shift

On for a player's first shift (can be replayed from Settings). Faults wait until the steps are done.

| Step | Guide text | Done when |
|---|---|---|
| 1 | Welcome to the leach plant. This first shift is guided. Faults will wait until you know your way around. | 7 s to read |
| 2 | Walk forward with the arrow pad (or W A S D on a keyboard). Head towards the tanks. | player walks 4 m |
| 3 | Look around with the turn buttons, or drag the screen. | camera turned |
| 4 | The gauges at the top are your plant: recovery, pH, oxygen in tank LT-103, cyanide, gold and safety. Orange means trouble. | 8 s to read |
| 5 | Walk to leach tank LT-103 (the third tank) and press the gold Inspect button. | inspects LT-103 |
| 6 | This panel shows the tank: oxygen, pH and how much gold has dissolved. Gold needs oxygen and cyanide, and pH above 10 keeps the cyanide safe. | 9 s to read |
| 7 | Air comes from blower AB-201, behind you on the left. If it trips, oxygen falls. Walk over to it now. | near AB-201 |

## Achievements

| Badge | How to earn it |
|---|---|
| First shift | Finish your first shift. |
| Top operator | Earn three stars on a shift. |
| Quick hands | Restart the blower within 20 seconds of the trip. |
| pH guardian | Clear the lime feeder within 20 seconds. |
| Safety first | Five shifts in a row with no gas risk. |
| Regular | Finish ten shifts. |
| Gold digger | Finish a shift with recovery of 90% or more. |
| Air master | Master the blower trip challenge. |

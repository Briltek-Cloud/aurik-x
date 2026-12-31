# Owner rules for building Aurik X (Tekena, 1 Jan 2027)
1. **Web-first and light.** three.js in the browser, no heavy engines, runs on everyday phones.
2. **Full capability.** Use the libraries the game needs (see architecture.md › Toolkit); add more when a feature needs one.
3. **Component architecture (game-industry standard).** Everything in the world is built from components with properties, so any feature, colour, behaviour or effect can be changed later **without breaking things or rebuilding from scratch**.
4. **Full control over the world.** Every tunable value lives in data (theme, prefabs, scenarios, difficulty), not buried in code.
5. **Feedback loop.** Players comment on Aurik X; comments go to the database; Claude studies them and ships safe improvements fast (target: about an hour for small changes), and records each change in the plan.
6. **Never break the game.** Every change passes automatic tests before it goes live; anything big waits for owner approval.

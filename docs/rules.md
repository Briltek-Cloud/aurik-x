# Owner rules for building Aurik X (Tekena, 1 Jan 2027)
1. **Web-first and light.** three.js in the browser, no heavy engines, runs on everyday phones.
2. **Full capability.** Use the libraries the game needs (see architecture.md › Toolkit); add more when a feature needs one.
3. **Component architecture (game-industry standard).** Everything in the world is built from components with properties, so any feature, colour, behaviour or effect can be changed later **without breaking things or rebuilding from scratch**.
4. **Full control over the world.** Every tunable value lives in data (theme, prefabs, scenarios, difficulty), not buried in code.
5. **Feedback loop.** Only signed-in players can play and comment. Claude validates every comment (is it a real bug or a real gap?) before proposing a fix, brings Tekena a daily list, and implements only what Tekena approves, then confirms. Every change is recorded in the plan.
6. **Never break the game.** Every change passes automatic tests before it goes live; anything big waits for owner approval.
7. **Always signed in.** No one plays Aurik X without signing in on aurikprime.com.
8. **Learn by fixing problems.** Show how it is set up, then challenge players with many real faults to diagnose and fix. Challenges are the core of the product.

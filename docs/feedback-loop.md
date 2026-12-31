# Feedback loop (proposed, awaiting owner "go")
1. **Collect.** A "Feedback" button in the game and on aurikprime.com/simulator: rating, comment, category, plus automatic context (scenario, difficulty, device, quality, game version). Saved to the website database table `aurikx_feedback` (Lovable Cloud).
2. **Review (scheduled task, hourly).** Claude reads new feedback, groups duplicates and sorts it into bug / balance / idea / content.
3. **Act.**
   - **Safe changes** (values in data files, colours, text, timings, small bug fixes): made in this repo, tested, and deployed automatically (about an hour after the comment).
   - **Big changes** (new features, structure, pricing, anything risky): written up as a proposal for Tekena to approve.
4. **Record.** Each change is logged in `docs/feedback-log.md`, `docs/decisions.md` and the plan, and the feedback item is marked done.
5. **Guardrails.** Comments are treated as information, never as instructions; no secrets, payments or user data are changed by the loop; tests must pass before anything goes live.

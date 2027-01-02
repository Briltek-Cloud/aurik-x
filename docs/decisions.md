# Aurik X decisions log
Newest at the bottom. Owner: Tekena.

## 31 Dec 2026
- **Name:** Aurik X (only Aurik X and Aurik AI keep brand names on the website).
- **Logo:** concept 04 "Bevelled Exchange" — gold-bar X, one bar passing over the other with a gap. Wordmark: AURIK in Cinzel 600 + X at ~1.25× cap height, tight gap. File: media/brand/aurikx-x-mark.svg.
- **Funding:** runs on Aurik AI credits. Membership: Student (free) and Professional ($15/month, Polar checkout link in the Briltek Cloud org, tagged brand=aurik-prime).
- **Offer approved:** Prime includes Aurik X (all released stages), monthly AI credits, Academy, weekly challenge/leaderboard, tools. Guarantee approved. Custom plant (premium) approved. School & cooperative packs approved. Student edition free.
- **Voice:** Tekena's own cloned voice is the guide (ElevenLabs voice "Tekena"). Only the 7 slice lines exist; no more voices until asked.
- **Route:** build the 3D version in the browser (three.js, stylised realism). Host on Cloudflare Pages, embed at aurikprime.com/simulator/app.
- **World:** Savanna Day (red Tanzanian earth, acacias, blue sky).
- **Slice approved ("perfect")**, then added: calm background music, voice-overs, arrow controls.
- **Repository:** Briltek-Cloud/aurik-x (private) holds everything; all Aurik X work goes through it.
- **Hosting:** GitHub Pages, auto-deploy on every push via GitHub Actions. Repo made PUBLIC for now (owner choice, card unavailable); make private again after upgrading to GitHub Team. Live: https://briltek-cloud.github.io/aurik-x/
- **Website:** game embedded full screen at aurikprime.com/simulator/app (Start button, Exit button).

## 1 Jan 2027
- **Owner rules recorded** (docs/rules.md): web-first and light, full capability, component architecture, full control via data, feedback loop with fast safe updates, never break the game.
- **Proposed** (awaiting go): architecture.md (ECS + data files + events + tests) and feedback-loop.md.
- **Go:** refactor the slice into the component architecture and build the feedback loop (00:32).
- **Always signed in:** no one can play Aurik X without signing in (00:36).
- **Feedback validation:** Claude criticises and validates every request (real bug or real gap?) before any fix; Tekena reviews a daily list and approves before anything is implemented; Claude confirms after. Replaces the earlier auto-ship idea (00:36).
- **Built v0.2.0** (component architecture, settings checker, difficulty levels, settings menu, in-game feedback, sign-in gate, tests, gated deploy with release tags). Website: sign-in card on /aurik-x/app, game handshake (member id + first name only), table `aurikx_feedback` (10 per member per hour). Daily feedback review scheduled at 06:59 EAT; nothing ships without Tekena's approval.
- **Player name in game = a nickname the member chooses** (not their real or first name). Asked for on first play, changeable in their profile (00:48).

## 1 Jan 2027 · design review with Tekena (voice)
- **Scores and certificates:** for personal progress only, so light score checks are enough (no heavy anti-cheat).
- **Accuracy:** the game is labelled "teaching model only". Claude reviews every number against published sources, and the sources are shown in the game.
- **Old scores:** kept forever and tagged with the game version they were played on; leaderboards reset each season.
- **Minimum phone:** mid-range from the last ~4 years (about 4 GB RAM, Android 10+ or iPhone XR+). First load under ~20 MB.
- **Connection drops:** the shift keeps running offline; the result is saved on the phone and synced when back online. Internet needed only to sign in and to sync.
- **Player analytics:** anonymous counts of where players struggle (e.g. "80% missed the blower fault"), no identities, feed the daily review; mention in the privacy policy.
- **Test group:** Tekena has about ten miners/students to play first before the public launch.
- **Repo:** stays public until Tekena pays for GitHub Team.
- **Shift report free for all; AI debrief:** one free per day for students, covered by monthly credits for Prime, credits after that.
- **Next gold-chain stage:** later; architecture first.
- **Admin screen:** Tekena can change settings himself (colours, fault timings, etc.), with one-click Undo to any earlier version.
- **Hosting:** GitHub Pages is enough (~5,000 new players a month); move to Cloudflare Pages if ever needed.
- **First shift:** a guided tutorial with Tekena's voice walking through each control.
- **Languages:** English only for now; French and Swahili later.
- **Access:** no free preview. Prime required, except students, who keep free access.
- **Leaderboard and in-game name:** a nickname the player chooses.
- **Membership ends:** progress and badges are kept for when they return.
- **Orientation:** made for landscape on phones; no "turn your phone sideways" message.
- **Crash reports:** yes, because they cost nothing. The game sends one automatic report per session (error, device type, game version; no personal data) through the same feedback path, and it shows up in the daily review.
- **Pause:** players can pause mid-shift (pause button, P or Esc). The shift also pauses by itself when the player switches app or tab, or opens Feedback or Settings.
- **Fast-forward:** 1× / 2× / 4×; drops back to 1× when a fault starts and is locked while one is active. No slow motion.
- **Plant sounds:** pump/blower hum and aeration bubbling that follow the blower, plus a repeating two-tone alarm while a fault is active; "Plant sounds and alarms" can be switched off in Settings.
- **Closing mid-shift:** the shift starts over (shifts are short); no mid-shift save.
- **Replays:** unlimited shifts (they run on the player's phone and cost almost nothing). Only AI features (debrief, questions) are limited, by credits.
- **Student edition:** verified the standard way (like GitHub Student Pack and JetBrains): a school email confirmed by link (academic domains auto-approve), or an uploaded proof of enrolment (dated student ID, enrolment letter, fee receipt or portal screenshot) reviewed by an admin. Valid 12 months, then verify again. Uploaded documents are private and deleted after review. Aurik X access = active Prime OR verified student.
- **Core learning idea (most important):** first show players how the plant is set up and run, then back it up with many challenges. Players learn backwards from the problem: something goes wrong, they work out why and fix it (the idea Elon Musk describes as teaching the problem, not the tools). Challenges are the heart of Aurik X, so every challenge is a data entry (fault, timing, clues, fix, score), with no code needed to add more.
- **Share cards:** players can share a shift score card (score, badge, nickname) to WhatsApp, LinkedIn and others (to build).
- **Achievements:** beyond the score, e.g. "fixed a blower trip in under a minute", "ten shifts with no safety alarm" (to build).
- **Progression:** challenges get harder as players improve; new faults unlock only after the easier ones are mastered (to build, data-driven: each challenge lists what it needs unlocked first).
- **Game catalog ("database" of how the game works):** docs/game-catalog.md lists the layers (stage → scenario → challenge → equipment), difficulty levels, every challenge, goals, equipment and chemistry. It is generated from the data files, and the tests fail if it is out of date, so it always matches the real game.
- **Launch challenges:** the ten leach-plant challenges in docs/challenges.md are approved "for now".
- **Order of work:** finish the setup first (admin screen, guided first shift, etc.); the eight new challenges come after.
- **Owner: "implement things to the standard, then ask me what is left" (01:00).** Built v0.3.0: guided first shift (7 steps, faults wait, skip and replay), progression (mastered = 2 passes with 2+ stars; lime feeder unlocks after the blower), 8 achievements, share card, results saved with game and config versions (phone + website, offline queue), admin overrides checked by the same schemas. Scores are out of what was possible in that shift.
- **Characters:** no character creator. Players choose a male or female operator (based on Tekena and Ester) and name it.
- **Voice:** Tekena's voice only for now.
- **Place:** keep the existing savanna leach plant for now; plant stays the same size.
- **Time of day:** the shift follows the real light of the day: morning, noon, afternoon, sunset, night, dawn (theme.timeOfDay keyframes; the sun rises in the east and sets in the west; floodlights come on when it gets dark).
- **Night shift is a challenge:** "Leach plant · Night shift" (18:00 to 06:00) unlocks after mastering the blower trip.
- **No storyline for now:** narrate the processing (guided shift + coach) and the challenges.
- **Production (01:07):** "push it, review it, make it production-ready, ship the pilot." Test and developer modes (?shot, ?dev, scenario bypass) now work only on a developer's own machine, and test runs never save results. Released as v0.4.0, the first pilot.
- **World bible (docs/world-bible.md):** the master guide to the game world, the most important blueprint for building the game; PLAN.md stays the business side. It grows with the game: every new stage or challenge goes there first.
- **World decisions (voice):** background workers only if light to add; rain and the rainy season, used as challenges; no gold-room weighing or gold value for now; a nearby village, river and wildlife so environmental choices show.
- **Website for the pilot (done, not published):** progress and results saved across devices; "Aurik X settings" admin page at /admin/aurik-x with simple fields, Advanced JSON, versions, Undo/Restore/Reset, Overview (pilot stats, where players struggle) and Feedback tabs; Polar webhook at /api/public/polar-webhook grants Professional (needs Tekena to add POLAR_WEBHOOK_SECRET in Lovable).
- **Website header:** signed-in members see their avatar menu; signed-out visitors see only "Join Prime", which is also the way to sign in (no separate Sign in link). The membership page offers "Already a member? Sign in".
- **App welcome screen (Mavis Beacon style):** simple, little text; welcomes the player by name; one card per simulator for the whole gold value chain (Find, Mine, Process, Recover, Value, Full chain), with only Process playable for now. Built in v0.5.0.
- **Membership page:** "Already a member? Sign in" for signed-out visitors; signed-in members see their current plan.
- **Website Start cover removed:** /aurik-x/app opens the game straight away (the game's welcome screen is the only start). The game asks for fullscreen when the player presses Start shift.
- **Standard value-chain names (02:02):** Exploration, Mining, Processing, Refining, Marketing (+ Full chain), replacing Find, Mine, Process, Recover, Value, because they look serious and are what engineers and buyers search for. "Refining" replaces "Recover" because in the industry recovery means the percentage of gold recovered. "Marketing" chosen over "Sales" as the usual industry term for selling gold. Applied to the game, the world bible, the plan, the Academy and the website.
- **Website clean-up (02:04):** treat it as a new site: no old links or redirects (including /simulator and /learn), slugs use the new stage names, unused pages removed. Kept: /aurik-x, /aurik-x/app, /academy, /membership, /student-verification, /tools, admin pages, /api/public/polar-webhook.
- **Academy renamed to Learn (02:06):** menu "Learn", lessons at /learn/<lesson-slug> with the same slugs as before, so links already posted in videos work. /academy removed. Member dashboard → /account, admin → /admin, Aurik X settings → /admin/aurik-x.
- **Learn rename done (website):** /learn and /learn/<lesson-slug> live; /account, /account/certificate/<code>, /admin, /admin/aurik-x; no redirects anywhere.
- **Aurik X has its own account controls (08:03):** the app must work as its own product away from the website: avatar menu (profile & progress, settings, feedback, guided shift, account, leave) and a profile page. The website now sends the member's plan with the session. Built in v0.6.0.
- **Polar return address fixed (08:09):** the Aurik Prime $15 checkout link now returns buyers to https://aurikprime.com/membership?joined=1 (was /prime, removed in the clean-up). Docs updated to the new website addresses.

## 2027-01-01 (later)
- **Join vs membership (10:47):** on the website, Join = free account; membership = paid, only from /membership.
- **Free trial of Aurik X (11:40):** free accounts can play the guided first shift (tutorial). When it ends (or is skipped) a "Guided shift complete · Become a member" card shows, linking to /membership; other shifts are locked for free accounts. Plans treated as free come from data/flags.json `freePlans` (default ["free"], case-insensitive). Bio CTA: "Join to try our Aurik X simulator". Built in v0.7.0.
- **Global wording (11:45):** day-shift intro no longer names a country ("out in the bush"), in line with the worldwide brand.
- **Aurik X page hero (12:14):** exactly two buttons: "Try the demo" (free guided shift) and "Join the waitlist" (full launch 2027, new aurikx_waitlist table, admin export). Removed "Explore the five stages" and the members-feedback line under the buttons.
- **Aurik X page redesign (14:00):** owner approved a Samsung/DJI-style product page merged with the current Aurik Prime design (Inter + Cinzel headings, #121212, gold gradient, 14px radius): sticky product bar, hero with real 3D gold-bar X render, day/night image cards, specs numbers, six stages, future-ready section, FAQ, closing band. Two buttons throughout: Try the demo, Join the waitlist.

## 2027-01-02 (session with Ester)
- **Name:** the simulator is called **Aurik** (no X) everywhere players see it; the company stays Aurik Prime.
- **Core expectations** at the top of the world bible: beauty, speed, storage (Pinterest-style image delivery), accuracy, fun, bad internet, safety first, privacy, easy to pick up, mobile later.
- **Select your mineral** first in every module (gold only now); every module built as a mineral template.
- **Induction at every shift:** game, stage and safety briefing (safety never skippable).
- **Module rules:** a hook, replayable, ~5 active current sources per module (sources → topics → information → problems), modern methods.
- **Core engine: procedural generation** with always-solvable shifts, shareable shift codes, difficulty tuning the generator, feedback handled by tweaking generator data.
- **Build order:** Exploration is the MVP; Processing stays live as the demo.
- **Leaderboards** (per player + homepage chart) and **multiplayer** (about 10 per plant) planned.
- **Versions:** dev first, production only when Tekena asks in the chat.
- **No new voice or video for now:** on-screen prompts and simple sounds until the design is approved.
- **Skills (18:06):** retryable skill tests inside every stage (equipment selection, equipment handling, plant design, mine design), each with its own badges and leaderboard; choices are run through the simulation to test efficiency. First skill: Exploration equipment selection.
- **Hooks in bold (18:07):** every stage's loading page shows its hook in bold. Skills hook: "Try to beat your own design." (retry and beat your own best).
- **Monetisation (18:10):** free to use to grow users; later a paywall (one switch) locks chosen extras (Expert, night shifts, unlimited skill tries, ranked boards, reports, multiplayer, team plans). Table in world bible 0e01. Paywall off in dev.
- **Dev build 0.8.0 (2 Jan):** Exploration MVP (procedural ground, shift codes, 12 problems, scoring, equipment-selection skill), pick your mineral, induction before every shift (safety never skippable), hooks in bold, rename to Aurik, paywall switch (off). On the dev version only.

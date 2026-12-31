# Deploying Aurik X
**Host: GitHub Pages** (owner decision, 31 Dec 2026). Repo made public for now (owner choice, card unavailable); switch to private + GitHub Team later.
1. Every push to `main` that touches `game/` runs `.github/workflows/pages.yml`: it builds the game (`game/` → `npm run build` → `game/dist`) and publishes it.
2. Address: `https://briltek-cloud.github.io/aurik-x/` (or a custom domain such as `x.aurikprime.com`, set in Settings → Pages).
3. Website: the Lovable project's `src/config/aurikx.ts` holds this address; it shows at aurikprime.com/simulator/app.
4. Later: login, Prime status and credits pass between the website and the game via postMessage.
Note: the played game is public to anyone with the link; the source in this repo stays private.

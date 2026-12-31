# Deploying Aurik X
1. Connect this repo to **Cloudflare Pages** — build command: `cd game && npm install && npm run build`; output: `game/dist`.
2. Custom domain: **x.aurikprime.com** (CNAME in the domain DNS).
3. Website: set the Aurik X embed URL in the Lovable project `src/config/aurikx.ts` → shows at aurikprime.com/simulator/app.
4. Login, Prime status and credits: the website passes the session to the game via postMessage; the game reports finished shifts back.

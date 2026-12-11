# Admin control room · 0.8.0

See [current release and controls guide](docs/ADMIN-CONTROL-RELEASE.md). Older reports below are historical.

# Response review release · 0.7.0

See [current release notes](docs/RESPONSE-REVIEW-RELEASE.md). Previous reports below are historical.

# Cabinet desk release · 0.6.0

See [current release notes](docs/CABINET-DESK-RELEASE.md). Previous release reports below are retained as history.

# Regional mutual aid release · 0.5.0

Open the HTML at the ZIP root for no-terminal practice. See [current release notes](docs/MUTUAL-AID-RELEASE.md). Earlier release notes below are retained as history.

# Scenario Studio release · 0.4.0

For no-terminal local practice, open `../Elan-Crisis-Command-Open-and-Play.html` from the complete ZIP. Map tiles require internet. See [release notes](docs/SCENARIO-STUDIO-RELEASE.md), [known issues](docs/KNOWN-ISSUES-0.4.md), and [the 1,000-item implementation ledger](docs/backlog/IMPLEMENTATION-STATUS.csv). Shared multiplayer still requires the backend described below.

# Screen audit update

See `docs/SCREEN-AUDIT.md` for tested flows, fixes and remaining verification limits. The full package includes the updated portable HTML at the ZIP root. Export your existing local save before switching to a new file location.

# Latest package: fixed street atlas and moving news headlines

For immediate local play, open the HTML file at the ZIP root. It contains the complete local bot edition and needs internet for street maps. No installation or browser-setting changes are needed.

The source below includes the same Canvas 2D map and animated news ticker. See `docs/ATLAS-RELEASE.md` for validation and limitations. For GitHub deployment, follow **Publish from GitHub** below.

# Open with the desktop launcher

See **DESKTOP-SETUP.txt**. Run `node scripts/install-desktop.mjs` once on Windows to create your shortcut. Subsequent launches run in the background and show browser controls. The existing terminal workflow remains available.

# Élan · Crisis Command

A standalone, multiplayer country-management game for Élan Summit. Use **Explore the interface** on the access screen to inspect a labelled, read-only sample without creating an account. Actual gameplay requires an event room.

The interface uses Élan’s original horse logo, a copper/ivory/ink palette, an interactive world map, national news channels and a cabinet control room.

**This project runs on your own Cloudflare account. It does not require ChatGPT, an OpenAI account, an AI model or an OpenAI API key.** Bots use deterministic game rules. GitHub stores the source; a GitHub Actions workflow deploys the frontend, API and database migrations to Cloudflare Workers on each push to `main`.

This is a playable development build, not the finished competition release. Read `docs/RELEASE_STATUS.md` before running a real event.

## Run on your own computer — no upload required

Install **Node.js 22.13 or later** once. Extract the ZIP first.

**Windows:** double-click `Start-Local.bat`.

**macOS/Linux:** open a terminal in the extracted folder and run `npm run local`.

The launcher installs dependencies, builds the interface, creates the local database, starts the backend and opens **http://127.0.0.1:8787**. It prints your local organiser key in the terminal. Select **Organiser**, paste that key, choose a country and create your cabinet password. You can also use **Explore the interface** without creating a room.

Keep the terminal open while playing; Ctrl+C stops the server. Restart with the same launcher to resume. Saves are kept under `.wrangler` in the extracted folder; do not delete that folder if you want to keep your games. Do not replace your existing `.dev.vars` when updating.

Internet is needed for the initial dependency installation. No GitHub account, Cloudflare account, deployment secrets or online database setup is required. Local gameplay uses a local Worker runtime and a local SQLite database. The launcher binds to your computer's loopback interface: other computers cannot join through their own localhost. Multi-computer play requires a separate network/HTTPS setup or deployment.

The launcher's backend/page check was tested in Linux; the Windows launcher is included but has not been executed on Windows here.

## Publish from GitHub

You need a GitHub repository and a Cloudflare account. The one-time setup below is necessary because a multiplayer game needs a running backend and a persistent database. GitHub Pages alone cannot run this backend.

1. Extract this ZIP. Upload the **contents** of `elan-crisis-command` to the root of a new GitHub repository. `package.json` must be at the repository root. Include `.github/workflows/deploy.yml`, all four `drizzle/*.sql` migrations, and `package-lock.json`. Do not upload the ZIP itself as your application.
2. In Cloudflare, create a **D1 database** named `elan-crisis-command`. Copy its database UUID. If your account has not used Workers before, set up its `workers.dev` subdomain in the Workers dashboard.
3. Create a Cloudflare API token with account permissions to edit Workers scripts and D1 databases, scoped to the account you will use. Find your Cloudflare Account ID in the dashboard. The official [GitHub Actions guide](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) explains authentication.
4. In GitHub → repository Settings → Secrets and variables → Actions, add these four repository secrets:

   | Secret | Value |
   |---|---|
   | `CLOUDFLARE_API_TOKEN` | Your scoped Cloudflare deployment token |
   | `CLOUDFLARE_ACCOUNT_ID` | The Cloudflare account ID |
   | `D1_DATABASE_ID` | The UUID of the database you created |
   | `ELAN_ORGANISER_KEY` | A private, unique key of at least 24 characters, chosen by you |

5. Open Actions → **Deploy Crisis Command** → Run workflow, or push another commit to `main`. The first push may have failed if the secrets were not set yet; rerun after setup.
6. Open the `workers.dev` address printed by the successful “Publish website and API” step. Wait for the entire workflow, including the organiser key step, to finish. You can connect your own custom domain in Cloudflare later.

After that initial setup, **each push to `main` tests, builds, migrates and deploys automatically**. Your D1 game state persists across deployments. Do not delete the D1 database when updating the website.

The placeholder database ID in `wrangler.jsonc` is for local development. The workflow validates your real ID and generates an ignored `wrangler.ci.json`; you do not need to edit source code or commit secrets. It deploys the same Worker name on later pushes.

## Start an event

1. Choose **Organiser** on the access screen.
2. Enter your organiser key, select your cabinet and create a cabinet password (at least 12 characters).
3. Create the room. The organiser also operates the selected country in this build.
4. Open the cabinet menu at the bottom of the sidebar → copy invitation link.
5. Each team opens that link, chooses **Join a cabinet**, selects an available country and creates its password. Unclaimed countries are bots.
6. Everyone must join **before the first settlement tick**. Keep the invitation private: possession of the link allows claiming an unassigned cabinet.
7. Use Organiser controls to step time manually, or run the five-minute clock while the organiser tab stays open.
8. To return, use **Return** with the room code, country and cabinet password. A new login revokes the previous device’s control session. Cookies last 12 hours.

There is one shared screen per cabinet. Password recovery, an independent organiser account and reserved country-specific invitations are future release work; keep the event credentials securely.

## Local development

Install Node.js 22.13 or later (Node 22 LTS recommended), then:

```sh
npm ci
```

Copy `.dev.vars.example` to `.dev.vars` and replace its placeholder organiser key. Never commit `.dev.vars`.

```sh
npm run build
npm run db:local
npm run preview
```

Open the local address Wrangler prints (normally `http://127.0.0.1:8787`). This serves the compiled frontend and real local Worker/D1 backend together. To edit the interface with hot reload, stop the preview command and run:

```sh
npm run dev
```

This starts both the backend on port 8787 and Vite with an `/api` proxy in one command. Production does not use Vite’s development server. Use HTTPS in production for camera and microphone access.

```sh
npm test
npm run build
npm run test:runtime
```

The optional runtime test needs the local database migrations and `.dev.vars` setup above. It creates a synthetic room only in your local D1 database.

## Real country statistics

The included snapshot contains **150 observations: 15 indicators × 10 countries**, retrieved from the World Bank WDI API on **9 December 2026**. Each observation retains its reporting year, units, indicator ID, source URL, retrieval date and available metadata. Exact JSON, CSV and the raw API responses are included.

GDP, GDP per capita, population, GDP growth, inflation, unemployment, electricity access, life expectancy, health and military expenditure, urban population, internet use, agriculture, imports and exports are available in the country view.

**Reporting years differ.** “Latest available” is not “measured today.” GDP is annual economic output, not government cash. Some series are estimates; unemployment is specifically an ILO modelled estimate. The interface clearly separates published baselines from the game’s fictional BU/RU resources and scores. The economic engine is not yet calibrated to actual national budgets or designed as a real-world economic forecast.

See `docs/DATA_SOURCES.md` for the full methodology and country table. A manual refresh script is included:

```sh
python scripts/research.py
npm test
npm run build
```

Review changes before committing. Refreshing data is deliberate, not a live mid-event update.

## Project structure

- `app/` — cabinet interface, access screen, statistics panels and styling.
- `lib/game/` — deterministic simulation and server command validation.
- `worker/` — standalone API routing, cabinet passwords and secure sessions.
- `drizzle/` — versioned Cloudflare D1 migrations.
- `data/` — published national baselines, CSV and raw source responses.
- `public/` — Élan logo, map geometry and downloadable country data.
- `tests/` — engine, API and authentication regression tests.
- `.github/workflows/deploy.yml` — push-to-deploy workflow.
- `docs/AUDITED_SPEC.md` — preserved wider product specification; not a claim all features are implemented.

## Hosting and media boundaries

The database and API must be hosted on Cloudflare Workers/D1 for this deployment configuration. Hosting usage is governed by your Cloudflare plan. No paid API or AI subscription is embedded in this code.

Written news, channel filters, a top headline banner, a camera preview and map-linked live addresses are implemented. Video uses direct WebRTC peer connections with a public Google STUN server. It has no TURN relay or media server; some networks will not connect, and it is unsuitable for large audiences without further media infrastructure. Recording and transcripts are not implemented.

## Attribution

Élan artwork comes from the supplied Élan website assets. The Élan name and branding remain with their owner. Country outlines derive from [datasets/geo-countries](https://github.com/datasets/geo-countries), based on Natural Earth (public domain); geographic outlines are illustrative. National statistics are attributed to World Bank WDI and its upstream providers. See source links and terms in `docs/DATA_SOURCES.md`.

## Local map exploration update

Click state areas or settlement labels to open local profiles. The region menu includes first-level snapshots for all ten playable countries. See [coverage, sources and validation](docs/LOCAL-EXPLORATION.md). This is geographic inspection; local crisis simulation and exhaustive village statistics are not implemented.

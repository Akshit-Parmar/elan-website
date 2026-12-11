# Crisis Command: one public website

The public game location is `https://elansummit.com/crisis-command/`. The public illustrative preview remains `/crisis-preview`; it contains no management forms and does not request staff lists. Management forms are mounted only in the admin portal.

## Deployment

Push the complete repository, including the root `wrangler.jsonc` and `worker/site.mjs`. Do not deploy the game as the website Worker. Existing separate builds remain:

| Worker | Root | Build | Deploy |
| --- | --- | --- | --- |
| elan-website | / | none (prebuilt dist included) | npx wrangler deploy |
| elan-crisis-command | game-server | npm ci && npm run build | npx wrangler d1 migrations apply DB --remote && npm run deploy |

The website service binding `GAME` forwards only `/crisis-command` and `/crisis-command/*` to the existing game Worker, preserving the requested host and path. Other requests go to website assets. No iframe or custom-domain change is needed. The game gateway normalizes its own prefix when reading assets; API requests and session exchange retain origin checks. The HttpOnly game cookie is restricted to `/crisis-command/`. Requests to the former workers.dev address redirect to the summit domain. Session, payment, seat and event checks remain enforced by the game server.

The existing D1 database and Supabase event/assignment records are reused. Do not recreate or reset them. Wait for both builds before testing. Refresh Admin → Crisis Command → Open full game. Confirm the summit domain, paused room, terrain map and authorised controls. Test participant access separately with legitimate assigned accounts; leave participant access closed until the event is ready.

## Verification in this package

- Production TypeScript and Vite build.
- Same-domain routing tests: game paths, static website routes and missing-binding failure.
- Session/cabinet permission tests, prefixed authentication, scoped cookies, protected assets and old-host redirect.
- Public preview isolation with anonymous and signed-in admin sessions.

Full production browser verification requires the user-managed push. External map tiles and device WebGL availability affect terrain rendering; the existing shaded-relief fallback is retained. No claim of a full multi-user competition rehearsal is made.

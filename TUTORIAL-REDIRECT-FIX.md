# Tutorial homepage redirect fix

The live /crisis-command/tutorial route returned HTTP 307 with Location: /.
The public tutorial handler requested /index.html from Workers Assets, whose canonical HTML handling redirects that asset URL to /. The corrected handler requests the canonical / asset internally while the browser stays at /crisis-command/tutorial.

Changed application file: game-server/worker/website.ts.

Validation: 25 access tests passed. A real local Wrangler/Workers Assets runtime verified GET and HEAD for /tutorial and /tutorial/ return HTML with status 200 and no Location header. Chromium loaded the built scripts, started public practice and completed an action. The live game API returned 401 without a session. The game build passed.

Upload the complete repository contents and push as usual. The elan-crisis-command Worker MUST finish a successful deployment containing this change; a website-only deployment cannot fix the game handler. No SQL migration, account change or Worker deletion is required. Production has not been modified by preparing this package.

After deployment, open https://elansummit.com/crisis-command/tutorial while signed out. The address should stay on that path and show the role selector.

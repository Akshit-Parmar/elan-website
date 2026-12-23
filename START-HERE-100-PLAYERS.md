# Élan: 100-player performance update

This is a full website and game source package. Extract it into your existing repository, replacing matching files, then commit and push. Preserve your local secrets and deployment settings. Do not replace the entire website with a single code file.

## What is already live

The Supabase game-access RPC and the existing access Edge Function have been updated. The new RPC verifies the signed-in user, verified email, active session, current event access and cabinet assignment in one database round trip. No Cloudflare dashboard access was used.

## What your push must deploy

Both the website and the `elan-crisis-command` game Worker must deploy. The game configuration now includes a SQLite Durable Object binding named `ROOMS`, class `RoomCoordinator`, migration `room-sqlite-v1`. Wrangler deploy creates this binding from the supplied configuration. If only the website build succeeds, the game update is NOT deployed.

Keep the existing Worker and D1 database. All public URLs remain under `elansummit.com/crisis-command`. Do not delete or recreate either resource.

Each existing room is imported once, including its state, command receipts, media signals and memberships. After import, the Durable Object is the authoritative room store. D1 remains the room registry and legacy import source. Do not roll back to an old D1-only Worker after new decisions have been made: it would read an obsolete state. Retain the new room binding in subsequent releases.

## What changed

- One persistent coordinator per room serializes decisions locally, avoiding multiple remote D1 requests for every queued decision.
- Decisions retain their existing role checks, balance checks, stale-edit protection and duplicate-request receipts.
- World clocks run through room alarms and the scheduled coordinator; repeated polling cannot double-settle a tick.
- The game uses the direct authenticated access RPC instead of an extra Edge Function hop.
- Unchanged game polls return 304 instead of retransmitting and redrawing the full state. Polls are staggered and continue to recheck permissions.
- Public map base geography loads without a private account lookup. Local country dossiers remain permission checked.
- Admin navigation no longer makes an extra Auth user lookup before rendering; server-side owner checks remain intact.
- CI includes the local 100-client load rehearsal.

## Evidence and remaining gate

Read `PERFORMANCE-UPDATE.md` and `performance-results/` for measured results. The previous live deployment FAILED the simultaneous-decision test. Successful local tests of this update are not a production capacity certificate.

After BOTH deployments succeed, the real authenticated 100-player test must be repeated against the new live Worker. The test must cover mixed decisions during polling, duplicate retries, exact persisted balances/versions, role and country isolation, and sustained response time. Do not open the real event on the assumption that a successful push alone proves capacity.

The isolated live rehearsal room was `40638608`, with 100 actual test Auth accounts and one scoped test manager. All 101 rehearsal permissions have now been expired. The real room `4F59D713`, its closed access setting and its assignments were not changed. No messages were sent to real participants. Test credentials are not included in this package.

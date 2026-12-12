> Superseded tutorial: read BRANCHING-TUTORIAL-AND-FINANCE.md for the new action-gated lessons. The notes below describe the earlier release.

# Cabinet experience and guided tutorial

Upload the complete package to your existing repository and push it yourself. Wait for both the website and game Workers to finish deploying. Keep both Workers. This update needs no new SQL, account credentials or map subscription. No live deployment or participant messaging was performed while preparing it.

## Where to begin

Open the game through your existing website account. First-time users receive a tutorial invitation. Use **Start guided tour** in the sidebar to replay it. The eight-step tour visits the relevant screens and explains the world clock, resources, construction, diplomacy, crises and news. Next, Back, Skip and Escape are supported. The tour submits no decisions; a running live world's clock continues independently.

**Practice & tutorial** contains a fresh, local sample exercise. Issue a flood warning, build protection, negotiate a fuel delivery, advance the practice clock and review the results. Reset practice whenever needed. Its worker keeps practice calculations separate from the live game and does not send its actions to the server. This is a single-browser learning exercise, not a shared multiplayer rehearsal room. Your practice state is discarded when you leave/unmount it.

## Other improvements

- **Your desk:** prioritises relevant crisis warnings, incoming proposals, construction delays, loans and resource shortages.
- **Spending previews:** projects, protective structures, aid and supply acceptance show resource changes before commitment. Cancel spends nothing. If the world changes, review refreshed figures before confirming. Estimates are not guarantees; the server validates the actual decision.
- **Session debrief:** review available historical changes, construction, cooperation and recorded crisis effects. Organisers can choose a cabinet; participants retain their own country scope. Download the report as JSON. Pause the world before conducting a final debrief.
- **Balance checks:** seven isolated engine scenarios compare early, late, distant, severe and overlapping flood protection. Run `npm run test:balance` inside game-server. Results are included in game-server/reports/balance-rehearsal.json.

## What the checks establish

Early nearby protection reduces the modelled flood loss and costs resources. Late or distant barriers provide no protection to the test incident. Severe floods still cause damage. Protection is capped, so a third overlapping barrier adds cost without benefit in this scenario; previews warn about nearby similar sites.

These checks do not establish overall game fairness or enjoyable pacing. Before using this with delegates, run a separate multiplayer test session with test accounts: give participants a warning, ask them to plan protection or negotiate aid, and observe whether they understand the deadline and can finish their decisions. Keep this separate from the live event room.

## History and privacy

New crisis settlements record actual modelled loss and avoided loss. Old events are not backfilled with invented figures. The debrief uses available snapshots and rolling decision receipts; it is not a permanent full audit and does not claim a decision caused every change in a national score. Foreign private crisis ledgers remain stripped from participant responses.

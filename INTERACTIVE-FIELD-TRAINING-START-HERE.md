# Interactive field training

This replaces the previous role tutorial worksheets. It is the full website package, including the cabinet decisions and press-office update.

## What players see

Open **Guided tour**, **Practice & tutorial**, or **Show me around**, then select **Enter practice command room**. Participants receive their assigned role. Organisers can choose among all five roles.

Mira, a fictional illustrated adviser, stays beside the game on desktop and in a separate scrollable guidance panel on phones. She gives one short instruction at a time. A spotlight points to the actual navigation button, form or control. **Point it out** brings the target back into view. **Why does this matter?** expands the explanation.

This is an isolated instance of the same Game component and its screens, not a separate collection of imitation forms. Command submissions go to a local practice Worker. Game API writes, signalling, camera and microphone access are disabled for the practice instance. The live event can continue independently.

## Actions and consequences

Opening the right section completes navigation assignments. Decision assignments require a successful permitted game command before the next assignment unlocks. Failed submissions keep the player at the current task. A short consequence panel appears before proceeding.

Science can explore evacuation or a temporary barrier using the real Crisis centre controls. The result reports actual resource changes and a nine-hour projection from the chosen branch. The projection uses the simulation rules without moving the current practice clock. It is a simplified scenario outcome, not a real-world flood forecast.

Finance practises tax confirmation, budget sliders, the choice to borrow or retain existing funds, and a cabinet contribution. Foreign Affairs messages Japan and proposes a fuel purchase. The practice counterpart accepts automatically; real event counterparts must decide themselves. The sample Head of State also supplies an approval after Science's contribution, explicitly identified as a simulated counterpart.

Media practises publishing, starting and ending a broadcast record, answering press questions, reviewing a private briefing and publishing a correction. The broadcast rehearsal uses no video or audio. Corrections retain original statements.

## Winning, exit and replay

The final debrief shows the shared national score and explains its weights: welfare 30%, prosperity 25%, readiness 25%, influence 20%. A final coordination question checks understanding. There is no minister leaderboard. Organisers determine the event finish and published event rules determine awards.

Exit is always available. Escape exits the tutorial, or closes an open in-game form first. Restart creates fresh sample state. Replay from Guided tour whenever needed. Leaving discards unfinished practice; it does not modify live game state.

## Install

Extract the ZIP into your repository and replace matching files. Commit and push as usual. Wait for both the website and game Worker deployments to succeed. Keep your existing Worker, database, bindings and secrets. No new SQL is required. Nothing has been deployed or changed in your live event by the assistant.

## Validation

195 automated engine, access, save, website and atlas tests passed. Browser checks exercise all five roles through the real controls, successful-action gates, consequence panels, final scoring, exit and replay. The Finance flow is exercised at phone width. Head of State spotlight placement is checked on desktop and phone. Tests reject live command submissions or camera access. Existing cabinet/press workflow checks and production builds are also run for this release.

A small existing broadcast timing issue was corrected: start and end now use one captured timestamp, so the four-minute duration cannot drift by a millisecond between two clock reads.

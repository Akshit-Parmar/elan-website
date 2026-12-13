# Tutorial responses and clearer guidance

## Install

This is the complete website source package. Extract it into the existing repository, replacing matching files, then commit and push as usual. Do not upload the ZIP itself as the website.

Both the website and the Crisis Command Worker must finish deploying. The website build copies the two new admin/session modules; the game build includes the recording endpoints and revised tutorial. Keep the existing GAME service binding, D1 DB binding, website origin and Supabase settings. Do not delete the game Worker. No new keys or separate Supabase SQL migration are required: the Worker creates its separate tutorial tables on first use.

## Read responses

Sign in with Akshit’s existing verified administrator account. Open **Admin → Event operations → Tutorial responses**. Choose a cabinet role if needed and select **Read responses** on an attempt.

You can read the exact submitted text, confirmed choices, the task instructions, submission times in IST and whether the attempt finished. Only Akshit’s verified account with a current admin role can retrieve these records. Other administrators cannot access them through the API.

A player signed into the website is associated with their verified account email. Public visitors remain anonymous. To associate a participant with their answers, have them sign into their existing website account before starting. Anonymous attempts cannot be attributed retrospectively.

The entry page explains saving before practice starts. Unsubmitted typing is not collected. Attempts are available for 90 days; expired records are deleted when the response service is next used. These are practice submissions, not a tamper-proof examination record. No live game decisions or messages are sent by practice.

Old answers that existed only in someone’s browser were not recorded centrally and cannot be recovered through this update.

## Action-led guidance and independent practice

Mira now gives one contextual instruction at a time. Opening a form changes the guidance to the current field. Moving to the next field changes the prompt. A labelled highlight marks the relevant control; examples are available only on request and never fill in an answer. After 20 seconds without interaction, a short contextual hint appears. “I’m stuck” offers further explanation.

Each of the five roles ends with a fresh independent task before the debrief. The sample world resets to 90 BU, 15 fuel and 12 materials, with a new five-hour flood warning. Players find the relevant screen and carry out a real sample action without highlights. They can request Mira’s help; the saved challenge record marks whether they did so. They also write a short explanation of their priority and accepted risk or cost. This is saved for Akshit’s review and is not automatically graded.

Science can choose a barrier or evacuation. Finance confirms a tax policy; Foreign Affairs arranges the required import; the Head of State submits a directive; Media publishes an evidence-based update. The debrief advances this new sample world and explains the shared cabinet score. This single-role exercise is not an individual leaderboard or exam.

Immediate result cards show treasury, fuel, food and materials before and after a successful action. Relevant forecast details remain available under “See what changed.” The adviser and active workspace remain separate so the instructions do not cover controls.

The private response viewer includes the independent action, its explanation, assistance status and the task briefing. Guided submissions remain available too. Existing older records are preserved.

## Saving failures

A visible status reports successful saving or a failure. If saving fails, leave the tutorial open and choose **Retry saving**. Pending submissions remain in that tab’s memory. Closing/restarting with unsaved submissions shows a warning; closing anyway may lose them. Retrying an already-saved submission does not duplicate it.

## Validation performed

- Website and game production builds, plus the complete website release-check suite.
- 41 targeted unit/security tests covering role actions, access gates, exact response storage, wrong-recipient access denial and retry idempotency.
- All five role walkthroughs in Chromium, including independent decisions, explanations and saved assistance status: actual controls, action gates, consequences, scoring, exit and replay; no live commands or camera access.
- Responsive entry, guidance and directive forms at seven viewport sizes from 320 px to 1920 px, including landscape.
- Admin viewer test: exact text, partial attempts, role filtering and safe display of HTML-like text.
- Local Cloudflare Workers Assets and D1: table creation, real response writes, retry, public tutorial routes and unauthorised read denial.

These checks ran locally. This package is not deployed by this chat. Physical devices and Safari were not tested for this update.

## After deployment

1. Sign into the website, open the public tutorial and submit a short practice directive.
2. Wait for “Submitted tutorial responses saved for Akshit’s review.”
3. Open your Tutorial responses admin section and confirm the exact text and your account email appear.
4. Check a signed-out preview attempt appears as anonymous.

If one deployment failed, inspect that Cloudflare deployment log before testing again. Do not remove access checks to make the viewer load.

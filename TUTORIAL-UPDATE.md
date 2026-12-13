# Site-wide prepared Mira help and guided tutorials

## Install

This is the complete website source package. Extract it into the existing repository, replacing matching files, then commit and push as usual. Do not upload the ZIP itself as the website.

Both the website and the Crisis Command Worker must finish deploying. The website build copies the two new admin/session modules; the game build includes the recording endpoints and revised tutorial. Keep the existing GAME service binding, D1 DB binding, website origin and Supabase settings. Do not delete the game Worker. No new keys or separate Supabase SQL migration are required: the Worker creates its separate tutorial tables on first use.

## Site-wide help

Ask Mira is now included on every generated website page, including the main website, sign-in page, applicant/participant pages, organiser workspace and admin portal. Crisis Command retains its existing prepared game help and tutorial integration, with no duplicate launcher.

Public topics explain accounts, password reset, OC applications, application status, organiser access, the next edition, public tutorials, live-game access, the archive and contact. Organiser and admin topics appear only when their corresponding workspace navigation is present. If that navigation disappears, the open help topic is removed. This visibility check is only for the help interface; existing server permissions remain the authority.

Show me activates only a fixed, known navigation button. It never clicks a save, publish, approve, payment, role-change or send control. Public topics use normal same-origin page links. Draft form values are not read or changed, and search text is neither recorded nor sent to an AI service. Users still need to save work before navigating away where applicable.

The site widget uses an isolated style scope and a keyboard-accessible dialog. Escape/Close returns to the launcher. It requires JavaScript and its assets to load; offline availability is not guaranteed. There is no AI provider or new credential setup.

Validation: all generated HTML pages (excluding the Google verification file) include the shared help module; public/organiser/admin topic visibility, removal after navigation changes, safe search-text display, navigation without changing a draft and five responsive viewport sizes were checked in Chromium. The full release checks also passed. No physical-device or Safari testing was performed.

## Ask Mira: prepared game help

Use **Ask Mira** inside the game or public role tutorial. Type a question such as “Where do I change taxes?”, “How do I evacuate?” or “How do we win?”. Select a matching prepared topic to read short steps, the responsible role, and any conditions. Browse all topics when unsure what to search for.

**Show me** opens the relevant game screen and highlights an available control. It never clicks an action, fills a form or submits a decision. In the tutorial it highlights only the screen already open; navigate using the lesson’s menu instructions so the exercise cannot be skipped. A missing conditional control is explained instead of treated as a successful highlight. Close help to carry out the action.

Twenty reviewed topics cover resources, taxes, budgets, loans, evacuation, construction, map search, directives, cabinet assessments/approval/implementation, diplomacy, trade, statements, broadcasts, press answers/corrections, time, scoring and role permissions. Other-role procedures explain who is responsible without granting access. Search text stays in the browser and is not stored. Asking for help during an independent tutorial task marks that task as assisted when its response is saved.

This is prepared local help only: no generative AI, API key, external chat service or per-question AI charge. Existing hosting costs remain unchanged by any AI service because none is used. Unknown questions show matching-topic suggestions or a clear no-match message.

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
- 44 targeted unit/security/search tests covering role actions, access gates, exact response storage, wrong-recipient access denial and retry idempotency.
- All five role walkthroughs in Chromium, including independent decisions, explanations and saved assistance status: actual controls, action gates, consequences, scoring, exit and replay; no live commands or camera access.
- Responsive entry, guidance and directive forms at seven viewport sizes from 320 px to 1920 px, including landscape.
- Admin viewer test: exact text, partial attempts, role filtering and safe display of HTML-like text.
- Local Cloudflare Workers Assets and D1: table creation, real response writes, retry, public tutorial routes and unauthorised read denial.

These checks ran locally. This package is not deployed by this chat. Physical devices and Safari were not tested for this update.

Prepared-help browser checks also cover seven viewport sizes, unknown questions, tutorial navigation restrictions and live navigation without action submissions.

## After deployment

1. Sign into the website, open the public tutorial and submit a short practice directive.
2. Wait for “Submitted tutorial responses saved for Akshit’s review.”
3. Open your Tutorial responses admin section and confirm the exact text and your account email appear.
4. Check a signed-out preview attempt appears as anonymous.

If one deployment failed, inspect that Cloudflare deployment log before testing again. Do not remove access checks to make the viewer load.

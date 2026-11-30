# Department recruitment and portal update — 30 November 2026

Upload this complete project to the existing GitHub repository using the usual workflow. Keep the existing Cloudflare Pages settings. The backend migration and API update have already been applied to the live Élan Supabase project; no SQL needs to be run for this release.

In Admin → OC applications, open **Open or close department applications**. Each department can be closed and reopened individually. All ten departments remain open until an admin chooses otherwise. Closed departments cannot receive new first- or second-choice applications. Existing applications and organiser access remain available. Selection and manual appointments are still possible.

The organiser error was traced to requests with no signed-in session. Protected clients now stop anonymous workspace requests and offer sign-in again. Returning to a mobile tab checks session availability. OC applications also load independently of general dashboard data. Director, Assistant Director, Social Media head and Finance head access were checked against the live database. Offline role tests cover department members, HR, unrelated accounts and revoked permissions.

The release checks include database and browser-DOM regression tests. A rendered browser/mobile inspection was not available in this environment.

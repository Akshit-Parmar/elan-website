# Email attribution privacy — 6 December 2026

The database fix and email worker are already live. No GitHub upload or SQL execution is needed to activate this fix. This full source ZIP retains the fix for future deployments.

Only Akshit’s verified administrator account receives change-actor attribution. Director, Assistant Director, HR, department heads, members and other accounts receive the update without the changer’s identity. A private owner binding is checked together with current admin access; a future additional admin is not automatically granted attribution access.

The restriction is applied when queuing notifications, claiming mail and rendering both immediate messages and daily summaries. Workspace notifications and leadership delivery-health summaries are also sanitized. Existing non-owner notification records, including failed/retryable messages, have been cleaned. Akshit’s own audit copies remain intact. Previously delivered emails cannot be recalled.

Verified with PostgreSQL integration tests and email-rendering tests, plus live checks for all currently assigned roles. No test emails were sent to applicants or organisers.

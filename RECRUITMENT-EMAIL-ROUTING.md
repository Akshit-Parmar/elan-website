# Recruitment email recipients — 6 December 2026

This fix is already live in Supabase. No website upload is required to activate it.

Cause: the workspace notification subscription incorrectly equated permission to review applications with subscription to emails about those applications. Newly selected Finance members received Finance application updates; HR members received updates across departments. Applicant-facing emails use a separate queue tied to each application.

Recruitment workspace emails (including internal interview reminders) now go only to Akshit’s verified administrator account. Applicants continue receiving their own application updates and interview emails. Department members, heads, HR and leadership keep their authorised access to the applications inside the portal, but receive no application-status broadcast emails. Other task, briefing and work notifications are unaffected.

Existing non-owner recruitment emails waiting to send or retry were cancelled. The send-time permission check also rejects a previously claimed non-owner recruitment message. Stored recruitment notifications are no longer returned to other recipients. Previously delivered emails cannot be recalled.

Audit: 129 applicant-email records were compared with their linked application. There were zero mismatches in recipient email, applicant name or application reference. Regression tests exercise mismatched applicant payloads, HR/member/leadership recipient denial, failed retries and in-flight notification permission checks. No test or correction emails were sent to real recipients.

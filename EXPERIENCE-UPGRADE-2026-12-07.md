# Élan website experience update — 7 December 2026

## Included
- Instagram remains mandatory. Both the form requirement and complete department guide coverage are tested.
- Global header now offers Register interest and Sign in; existing homepage hero remains unchanged. Ticket purchases remain closed.
- Ten-department guide describes responsibilities, useful skills, remote/on-site expectations and live recruitment availability. Failed availability requests show an explicit unknown state and retry.
- OC FAQ covers unpaid roles, remote work, certificates, department choice, interview booking, unavailable slots, password recovery and selection/onboarding.
- Universal sign-in provides a separate password reset form, participant account creation and clearly labelled portal links. Reset returns to the universal workspace page, where existing server-authorised role routing applies.
- Admin application review shows applicant name, address, application reference, message type, subject and full text preview. Saved email history also provides full previews. Preview refuses mismatched identities. Internal recruitment updates remain separate and go to Akshit only. The draft is indicative until the server validates and queues the saved change; the history displays the stored payload.
- Email preview and sender share the same content renderer. No email-sending implementation is bundled into the public preview.
- Obsolete calendar issues and uncertain interview invitations retire when an application leaves Interview. Original calendar issue notes and mail records are retained. This does not cancel a Google Calendar event, overwrite application decisions, or send email.

## Already applied to the existing Supabase project
The retire_obsolete_recruitment_alerts migration was applied and read back successfully. Two obsolete calendar alerts were marked inactive. One uncertain interview invitation for an application no longer in Interview was marked cancelled with superseded_delivery_unknown. Zero attention calendar alerts and zero uncertain application emails remained at verification. Client roles cannot execute the private trigger function. No messages were resent.

## Deployment
Upload the contents of Elan-GitHub-Deployment to the same GitHub repository using your existing deployment process. This package contains the full source and built dist directory. Frontend changes are not live until Cloudflare deploys this update.

Do not run supabase/fresh-project.sql on the existing database: it is for a new empty project only. No manual SQL is needed for this update on the existing project because the cleanup migration is already applied.

After deployment, check the header, OC department guide, FAQ, sign-in/reset form and one applicant's preview in admin. Do not change a real application merely to test email. Use the supplied offline tests instead.

## Verification
Passed: npm run check (build, local links, module dependencies, search metadata, unit tests, DOM workflows and PostgreSQL role/privacy/recruitment suites). The added admin DOM test also passed after the full suite. New tests cover mandatory Instagram, all department options, availability failure, reset routing, recipient mismatch refusal, selection email content, and obsolete-alert cleanup.

Added GitHub Actions checks on push and pull requests. npm run check:browser defines 48 layout checks across 12 pages at 320, 390, 768 and 1440 pixels, including mobile navigation and the reset form. Test discovery passed. Browser execution could not run here because the browser download endpoint returned HTTP 403. These checks must pass in GitHub Actions before treating mobile visual verification as complete. They exercise signed-out pages; authenticated role behaviour is covered by the offline DOM and PostgreSQL suites, not a production sign-in session.

Existing database advisor warnings remain (including password-leak protection disabled and policy performance suggestions). The post-change critical security, performance and health checks completed with no critical findings. This is not a claim that all possible website issues are eliminated.

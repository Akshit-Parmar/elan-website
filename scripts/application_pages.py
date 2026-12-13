from html import escape
ROUTES={
 'portal/school.html':('school','Your school delegation.','Review registrations you own, prepare cabinet drafts and follow up on missing information.'),
 'application-status.html':('applications','Your next step.','Follow your OC application, interview invitation and updates from the team.'),
 'portal/login.html':('login','Participant sign-in.','Sign in or create a participant account. OC applicants and organisers use their separate portals.'),
 'portal/set-password.html':('password','Set your password.','Choose a new password for your account.'),
 'portal/link-expired.html':('login','Recover account access.','Request a new confirmation or password recovery email.'),
 'portal/dashboard.html':('dashboard','Your Élan.','Registrations, updates and everything you need for the summit.'),
 'portal/ticket.html':('dashboard','Your registrations.','Your registration reference, participants and payment status.'),
 'portal/announcements.html':('dashboard','News from the team.','Your registrations and the latest published announcements.'),
 'portal/portal-schedule.html':('schedule','Your programme.','The published programme for your edition.'),
 'portal/participant-guide.html':('guide','Before you arrive.','Prepare for your Crisis Command experience.'),
 'portal/index.html':('dashboard','Your Élan.','Registrations, updates and everything you need for the summit.'),
 'portal/profile.html':('profile','Your profile.','Keep your contact details up to date.'),
 'portal/tickets.html':('dashboard','Your registrations.','View your delegates, payment status and admission details.'),
 'portal/schedule.html':('schedule','Your programme.','The published programme for your edition.'),
 'portal/flagship.html':('dashboard','Ready for the council.','Find your Crisis Command allocations in your registration below.'),
 'portal/report.html':('submissions','Reports & submissions.','Submit your reports and download your previous submissions.'),
 'portal/help-desk.html':('support','Help desk.','Send a question and follow the team’s reply here.'),
 'register.html':('register','Event registration.','Individual registration and school delegations for the next edition.'),
 'pay.html':('dashboard','Your registration.','Review payment and confirmation status in your account.'),
 'admin.html':('admin','Admin dashboard.','Manage website content, accounts and event operations.'),
}
def app_page(mode,title,description):
 if mode=='applications':
  return f'''<main id="main" class="app-shell wrap" data-app="applications"><header class="app-heading"><p class="section-label">ÉLAN 2027 / APPLICANT PORTAL</p><h1>Your application.</h1><p>Your profile, interview and next steps in one place.</p></header><nav class="app-nav"><a href="/join-oc-2027.html">Apply for the OC</a><button id="sign-out" hidden>Sign out</button></nav><p id="app-status" role="status" aria-live="polite"></p><div id="app-content"></div></main>'''
 return f'''<main id="main" class="app-shell wrap" data-app="{mode}"><header class="app-heading"><p class="section-label">ÉLAN / {'ADMIN WORKSPACE' if mode=='admin' else 'YOUR ACCOUNT'}</p><h1>{escape(title)}</h1><p>{escape(description)}</p></header><nav class="app-nav" aria-label="Account navigation"><a href="/portal/index.html">Overview</a><a href="/register.html">Register</a><a href="/portal/profile.html">Profile</a><a href="/portal/school.html">School delegation</a><a href="/portal/schedule.html">Programme</a><a href="/portal/report.html">Submissions</a><a href="/portal/help-desk.html">Help desk</a><a id="admin-link" href="/admin.html" hidden>Admin dashboard</a><button id="sign-out" hidden>Sign out</button></nav><p id="app-status" role="status" aria-live="polite">Loading your workspace…</p><div id="app-content"></div></main>'''

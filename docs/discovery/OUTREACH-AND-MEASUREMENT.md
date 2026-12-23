# Élan discovery rollout

Prepared 16 December 2026. Drafts only: no messages sent, listings submitted, or Search Console settings changed.

## Publish first

Push this complete website package using the existing deployment. No new database migration or game deployment is needed. Keep the existing game Worker and binding.

Check these new URLs after deployment:
- https://elansummit.com/crisis-command-vs-mun
- https://elansummit.com/prepare-for-crisis-command
- https://elansummit.com/five-person-cabinet

All three have canonical URLs, descriptive titles, social metadata, breadcrumbs and sitemap entries. They are linked from the Crisis Command navigation, event overview, next-edition page and public preview. Current pages and private access rules remain in place.

## School coordinator message

Subject: A cabinet simulation your students can try

Hello [Name],

I’m Akshit Parmar, founder of Élan Summit. We’re preparing our next edition around Crisis Command: students work in teams of five, representing a country through leadership, finance, diplomacy, science and public communication.

We’ve opened a public tutorial so students and teachers can explore the format before deciding whether it interests them. It uses sample decisions and doesn’t require a sign-in:
https://elansummit.com/crisis-preview

If it looks relevant to your students, would you be comfortable sharing it with your debate, MUN or student leadership group? Our school enquiry page is here:
https://elansummit.com/schools

Dates, venue, fees and eligibility are still being finalised. This is an invitation to explore the format, rather than a request to commit to attendance.

Thank you,
Akshit Parmar
Founder, Élan Summit

## MUN or debate society message

Hi [Name], I’m Akshit, founder of Élan Summit. We’re developing Crisis Command, a five-person cabinet simulation where students coordinate budgets, diplomacy and responses to evolving situations.

I thought it might interest your society because it uses some of the same research and negotiation skills as MUN, with a different format. We’ve explained the differences here:
https://elansummit.com/crisis-command-vs-mun

There’s also a public interactive tutorial with sample decisions. Would you be open to trying it and, if it feels useful, sharing it with your members? I’d also value feedback on what needs to be clearer for someone coming from MUN.

## A genuine first-edition mention

Use only with a school or organisation that actually participated. Confirm the recipient and relationship first.

Hello [Name], we’ve preserved the first Élan Summit’s photographs and event record here: https://elansummit.com/first-edition

If your school is publishing a recap of its students’ participation, you’re welcome to link to that record. Please use your own account of the experience; I’m happy to help verify event details or identify suitable photographs before publication.

Do not offer payment or a reciprocal link in return for favourable coverage. Do not invent attendance, endorsements, partnerships or testimonials.

## Short listing copy

Title: Élan Summit — Crisis Command

Description: Crisis Command is Élan Summit’s student cabinet simulation. Five teammates represent a country through the roles of Head of State, Finance Minister, Foreign Affairs Minister, Science and Policy Advisor, and Media and Public Relations Representative. Explore an interactive public tutorial with sample resources and decisions, without signing in. Next-edition dates, venue, fees and eligibility have not yet been announced. Visitors can express interest or enquire about school participation.

Primary URL: https://elansummit.com/next-edition
Preview URL: https://elansummit.com/crisis-preview
Contact: the.elan.summit@gmail.com
Classification: Student cabinet simulation / diplomacy and leadership. Do not classify it as a conventional UN committee conference.

## Listing channels to evaluate

| Channel | Evidence / fit | Next action |
|---|---|---|
| Existing participating schools | A relevant school can publish its own genuine account or share the preview | Identify the known coordinator, personalise the school draft and verify the relationship |
| MUN and debate societies | Relevant audience, but no affiliation is assumed | Start with societies you know; ask whether the format interests them |
| Unstop | Its organiser FAQ covers event listings and says non-institute organisations should use an official company-domain email: https://unstop.com/faq/organizers/General | Check category eligibility and account requirements before submitting; do not assume the current Gmail address qualifies |
| mymun | Public conference listings focus on Model UN: https://mymun.com/conferences/online | Confirm whether it accepts an independent cabinet simulation before spending time on a listing |

No claim is made that a directory has accepted Élan or that a listing is free. Do not fabricate a date, price or venue to satisfy a required field. If it requires confirmed arrangements, wait until those are decided. No accounts or paid services have been created.

## Measure discovery weekly

1. Record the actual deployment date in the tracker.
2. In Search Console, open Performance → Search results. Use Web search and compare the latest complete 28 days with the previous 28 days.
3. Add a Query custom regex exclusion for `(?i)(elan|élan)` to focus on non-brand searches. Inspect the actual query rows: some are unrelated or personal names.
4. Export the queries and pages. Look for MUN, simulation, diplomacy, student summit and leadership searches. Compare impressions, clicks, CTR and average position for the same date windows and filters.
5. Inspect each new URL in URL Inspection and request indexing when appropriate. The sitemap is https://elansummit.com/sitemap.xml. Google decides whether and when to index it.
6. Check actual interest and school submissions in the admin inbox separately. Existing optional visitor measurement reports aggregate consenting visits and successful forms on supported pages; it does not attribute an individual submission to a Google query. The new guides are measured in Search Console, not added to the database analytics allowlist in this release.
7. Review after 28 complete days, then again after 56. These are review dates, not promised ranking deadlines. Improve a guide if queries reveal an unanswered question. Do not create duplicate city or keyword pages.

A baseline report is included. For a later English Search Console ZIP, run:
`python scripts/search-discovery-report.py path/to/export.zip report.md`
Alternatively, send the export to ChatGPT for the comparison. The script runs locally without credentials or network access.

Query totals are incomplete because Search Console omits some searches. Average position is not a universal rank: results vary by time, location and device. Do not describe the whole site as position 5 from one query or screenshot.

Sources: https://support.google.com/webmasters/answer/7576553 and https://developers.google.com/search/docs/fundamentals/creating-helpful-content

## Completion boundaries

The website changes and outreach drafts are ready for your push and review. Publishing school messages, making third-party listings and accessing your Search Console account require the relevant recipients/accounts and your direction. No external outreach has been sent. No ranking position is guaranteed.

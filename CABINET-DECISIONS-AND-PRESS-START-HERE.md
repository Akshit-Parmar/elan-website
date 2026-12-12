# Cabinet decisions and press office

This is the complete website source package. Replace matching repository files with the contents of this ZIP, then commit and push as usual. Wait for both the website and Crisis Command Worker builds to succeed. Keep the existing Worker, database, bindings and secrets. No new SQL migration is needed. Existing saved games remain compatible. This package has not been deployed or applied to your live event.

## Shared decisions

Open **Cabinet decisions** in the game sidebar. The Head of State or Science and Policy Advisor proposes a major construction, evacuation, development project or supply purchase. Select the role that will carry it out.

1. Science records the evidence, options and risks.
2. Finance records affordability and trade-offs. The recorded treasury is a snapshot, not a reservation or guarantee of future affordability.
3. Foreign Affairs can add supply arrangements or support; this is optional.
4. The Head of State approves the plan and its public facts.
5. The assigned role reviews the actual resource commitment and carries it out.
6. The plan displays progress from its linked construction, evacuation, project or trade record.

Approval spends nothing. Execution checks current resources and normal game rules. A purchase proposal does not mean the other country has accepted or delivered it. Construction is not complete merely because it was approved. Failed commitments leave the plan uncommitted; duplicate execution requests cannot spend twice.

Revising or reopening a plan clears its reviews and approval. Routine controls remain available independently; this process does not require five approvals for every action. Organisers can act when a role is absent, and those interventions are recorded. Participants see their own cabinet's private plans; organiser account identities in the audit are not exposed to participants.

## Press office

Approval creates a simulated press question when the country's open-question limit allows. Media can request another simulated question, or an organiser can write one. These are game prompts, not messages to real journalists.

Media and the Head of State can prepare a briefing, optionally link approved public facts, answer a question and choose a due time. **Scheduled briefings remain private until someone clicks Publish reviewed briefing at or after that time.** They do not publish automatically. A linked plan that has since been revised or withdrawn blocks the old draft.

Published briefings are public to the game. Private drafts and unanswered questions stay within their cabinet. Corrections create a new public record and retain the original. Cancelling an unpublished draft does not erase a published statement. The writing checklist is guidance, not automatic truth checking or judging.

## Tutorials and scoring

Each of the five assigned-seat tutorials now includes its part in this workflow. Use Guided tour or Practice & tutorial to replay. Practice uses sample state and simulated counterparts, without submitting live decisions.

The existing shared national score remains unchanged. There is no minister leaderboard and no automatic trust or score reward for publishing lots of statements.

## Verification

194 automated engine, save, access, website and atlas checks passed. Browser checks covered all five tutorials and a Science → Finance → Head → Science → Media workflow, including approval without spending, execution, answering a question, corrections, role restrictions and mobile layout. Both production builds passed.

After uploading, verify a private test room with your actual accounts before using the changes in the event. Local checks do not confirm your Cloudflare deployment or its bindings.

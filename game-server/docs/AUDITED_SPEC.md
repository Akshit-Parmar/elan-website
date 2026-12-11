# Crisis Command
## Full rulebook and screen specification

Élan Summit — Audited design v1.1 — 9 December 2026

One cabinet. One country screen. One shared, evolving world.

This document consolidates the agreed features. Revision 1.1 corrects the pre-coding audit findings listed in section 31; sections 32–40 define implementation contracts and release gates. It defines a playable baseline, the participant rules, organiser procedures, screen behaviour and acceptance checks. It is a design specification, not a claim that the software already exists.

The agreed scope includes country governance, development trees, human and bot countries, diplomacy, trade, crises, live national news channels, a world news banner, custom directives, active press, shared projects and a final replay. None of these features is removed by the staged build plan.

All numerical costs, time intervals, formulas, caps and thresholds below are proposed playtest defaults. They become competition rules only after testing and publication. Real country names and geography may be used, but scenario statistics are fictionalised game values rather than claims about current countries.

How to use this document

- Participants: read Parts A and B, then the screen entries for cabinets.
- Organisers and judges: also read the operating rules, scoring and readiness gates.
- Designers and developers: use screen IDs, state rules and acceptance checks together; a screen is not complete merely because it looks correct.

The scoring baseline is citizen welfare 30%, prosperity 25%, crisis management 25% and international influence 20%. A separate leadership award recognises teamwork and reasoning without an undisclosed adjustment to the simulation winner.

Key boundary: the product is a governance simulation. Its fictional economy, policy effects and conflict outcomes are designed for an event; they are not forecasts or real-world policy advice.

[[PAGE]]
# Contents and document map

Part A — Participant rulebook

1. Purpose, access and cabinet responsibilities
2. Session structure, clock and action resolution
3. Country state, regions and information
4. Budgets, taxation, borrowing and services
5. Resources, production and logistics
6. Development, policies and action catalogue
7. Diplomacy, trade and treaties
8. Security, intelligence and international institutions
9. Crises, citizens and recovery
10. News, live addresses and public commitments
11. Custom directives and collaborative projects
12. Bot countries and fair competition

Part B — Scoring and event operations

13. Scoring formulas, calibration and worked example
14. Judging, moderation, appeals and technical incidents
15. Event flow, practice and equipment

Part C — Screen-by-screen specification

16. Global layout, interaction and access contract
17. Entry and briefings: S01–S04
18. World and domestic views: S05–S08
19. Economy and development: S09–S12
20. Logistics and diplomacy: S13–S16
21. Treaties, institutions and intelligence: S17–S20
22. Crisis response, directives and press: S21–S24
23. Live broadcasting and commitments: S25–S28
24. Records, results and replay: S29–S32
25. Organiser control room: A01–A05
26. Organiser review, press and judging: A06–A10

Part D — Delivery specification

27. Data, permissions and reliability
28. Worked scenario and acceptance tests
29. Implementation stages and unresolved settings
30. Coverage checklist and publication gate
31–40. Audit findings, exact rules, security and acceptance tests

Numbered sections and screen IDs remain stable between revisions. Use the Word navigation pane to jump between headings. The contents are a section index, not a page-number index.

[[PAGE]]
# 1. Purpose, access and responsibilities

The objective is to govern a country successfully across welfare, prosperity, crisis management and international influence. Wealth, military strength, speech quantity or treaty count alone cannot determine the winner.

Each cabinet shares one country account and one active control screen. Members discuss decisions together and choose a screen operator; this role can rotate. A replacement device requires an explicit control transfer, preventing two operators from submitting conflicting instructions. Other delegates may receive authorised read-only access to public news without gaining country controls.

Cabinet portfolios

- Head of State: coordinates strategy, confirms major decisions and represents the country in presidential addresses.
- Finance Minister: checks affordability, budgets, taxes, debt and recurring commitments.
- Foreign Affairs Minister: negotiates, monitors treaties and manages international relationships.
- Science and Policy Advisor: assesses projects, intelligence, preparedness and response options.
- Media and Public Relations Representative: monitors news, handles press requests and tracks statements and promises.

Each major decision records the proposing minister and cabinet approval. The shared account records these as cabinet declarations, not proof of separate authenticated signatures. Judges observe participation and may ask members to explain their reasoning.

Portfolio briefings can be downloaded or printed for offline discussion. Private briefings must stay with the cabinet. The main screen can remain on the map while members negotiate or prepare proposals elsewhere.

Conduct and authority

Only game actions and recorded agreements change simulation state. Verbal promises and speeches matter diplomatically but do not transfer resources or enact policy. Impersonating another cabinet, using another country's login, exploiting a known bug or harassing participants is prohibited.

Roleplay statements must remain within the fictional scenario. Organisers may remove abusive media without silently altering country statistics. Any competition sanction follows the published conduct process and is recorded separately from simulated consequences.

Teams may negotiate in person, privately in the game or through official meetings. Accepted terms must be registered before they become enforceable game agreements. No participant team is eliminated during normal play; struggling countries retain recovery options and meaningful decisions.

[[PAGE]]
# 2. Session, clock and action resolution

The world updates in ticks, proposed every five active minutes. Ticks are simulation periods, not literal days. The interface shows Round and Tick.

A round contains six ticks, or 30 active minutes. Total rounds depend on the event timetable. Meetings, breaks and technical pauses stop the shared clock. No resource consumption, project progress or simulation deadline advances while paused.

Messages, broadcasts and proposals are immediate. Economic effects resolve at tick boundaries. Server receipts show effective ticks; the server determines the cutoff.

Resolution order for every tick

1. Freeze eligible commands and advance expiry; validate authority and prerequisites.
2. Apply scheduled policies and scenario events; complete previously earned project work.
3. Collect revenue from the opening snapshot; settle debt and allocate operating funds.
4. Start eligible projects; allocate opening fuel and electricity, then produce resources.
5. Deliver due shipments; settle payment, then dispatch eligible new shipments.
6. Allocate domestic supplies, apply storage limits and earn funded project work.
7. Apply shortages, service changes, crisis consequences and bounded index changes.
8. Publish the committed state, news, scores and next briefings atomically.
9. Run bots from that published snapshot for the next tick.

Section 32 specifies cutoff, funding and completion details. No step reads a partially committed state.

Bots select their next actions from information available after the same update. They cannot react to hidden student submissions before resolution.

Action states are Draft, Submitted, Scheduled, In progress, Completed, Failed, Cancelled or Rejected. Rejection explains the reason. Costs are reserved when acceptance requires them; failed validation never charges money. Submission retries reuse the same action receipt and cannot charge twice.

Unstarted domestic projects may be cancelled and their reservations released. Started projects retain all upfront costs and materials; pause or cancellation never refunds those inputs. Binding trades require the agreed exit process, not unilateral deletion. Dispatched shipments cannot be recalled instantly. Sections 33–35 define release, default and loss rules.

Each country starts with two construction slots and one directive review slot. Messages cost no action points. Capacity upgrades must be published.

[[PAGE]]
# 3. Country state, regions and information

Each country starts with a scenario profile: population scale, treasury, tax base, debt, resource stocks, production, domestic demand, service levels, transport capacity, projects, relationships and vulnerabilities. Countries also have three to five playable regions with named infrastructure and local needs.

Core measures

- Treasury: total money held; Available treasury excludes reservations.
- Resource stocks: food, fuel, medicine and materials, measured in abstract resource units (RU).
- Electricity: capacity and demand per tick; it is not a stockpile unless an upgrade explicitly provides storage.
- Welfare, employment, trust, infrastructure reliability and research capability: indices from 0 to 100.
- Debt: principal, interest, repayment date and arrears.
- Relationships: reliability history, agreements, dependencies and public or private assessments.

Population remains a scenario scale during an ordinary event. Displacement and disrupted service access are modelled as population shares. Serious losses may appear in crisis reporting, but sensational casualty counts are not used as decorative feedback.

Information access

The cabinet sees its own full finances, reserves, regional needs and decision records. Other countries see public profiles, public statements, published statistics and visible events. Exact foreign reserves, private negotiations, confidential treaty terms and intelligence are hidden unless deliberately shared or revealed through a defined scenario mechanism.

Every report carries a source, timestamp, visibility and confidence label. Confirmed game events, government claims and intelligence estimates are visually distinct. Missing information is shown as Unknown; it is never silently displayed as zero.

The world map offers layers for diplomacy, trade, crises, development and essential supplies. Supply layers show exact domestic data and only permitted foreign estimates. Shipments on confidential routes are not revealed by public animations.

Regional decisions matter. Aid may be targeted to a flooded coastal region, while an inland region continues operating. National averages cannot hide a region with critical service failure: the briefing includes the worst affected region and its population share.

Before play, every country profile must specify its production and consumption numbers, regional distribution, starting commitments, development options and score targets. The worked scenario in section 28 illustrates the rules; it is not a completed country assignment.

[[PAGE]]
# 4. Budgets, taxes, debt and services

Money uses Budget Units (BU), an abstract game currency. No exchange rate to real money is implied. The budget screen separates one-time costs, recurring costs, committed money and projected balances over the next three ticks.

Tax policy has three initial settings: Low, Standard and High, with rates of 15%, 20% and 25% of the effective tax base per tick. Tax revenue equals base tax capacity × employment/100 × electricity fulfilment × selected rate. Scenario tax capacity is expressed in BU and calibrated to support normal service spending.

A tax change takes effect next tick and must remain for three ticks. Proposed effects: Low tax adds one trust point and one employment point per tick; High tax removes one trust point and one employment point per tick. Standard has no direct modifier. Other effects can offset these changes; all indices are bounded at 0–100. These are deliberately simplified playtest rules.

Budgets cover health, education, emergency readiness, infrastructure maintenance, security and administration. Each has a country-specific required operating amount. Funding ratio equals actual funding divided by the requirement, capped at 1 for maintaining services. Extra funding only produces benefits through defined programmes; pouring money into a completed service does not create unlimited score.

At settlement, reserved money is excluded. Due debt is paid first; remaining cash funds services and operations in the cabinet's declared priority order. Unfunded services degrade; unpaid debt becomes arrears. Loans require acceptance and a funded lender. Section 32 defines the allocation sequence; section 33 prevents debt and escrow double-counting.

Baseline emergency loans: up to three ticks of baseline revenue in total principal, 1% interest per tick, principal due after six ticks. The full terms and next payment appear before acceptance. Extension requires a new approved agreement. Any arrears block new borrowing; the outstanding-principal cap includes overdue principal. Interest is simple, not compounded. Section 33 fixes settlement and final-tick treatment.

Proposed service index update: service level moves by 4 × (funding ratio − 1) points each tick, plus any funded recovery programme effect, bounded at 0–100. Underfunding therefore degrades services; simply returning to full funding stabilises them rather than instantly undoing damage.

Public trust also reflects shortages and configured policy or crisis modifiers. Promises and news carry no automatic trust bonus; verified delivery affects its underlying measure once. Welfare does not equal popularity. Detailed policy and crisis modifiers must appear in the scenario catalogue and causal history.

[[PAGE]]
# 5. Resources, production and logistics

For each stored resource: closing stock = opening stock + production + delivered imports − dispatched exports − domestic consumption − project inputs − explicit losses. Stocks cannot fall below zero. Every change has a ledger entry and cause.

Production equals installed capacity × electricity fulfilment × current operating funding ratio × crisis modifier. All multipliers range from 0 to 1. Funding is settled before production. Electricity uses fuel reserved from opening stock, so new production and arrivals cannot power their own production. Section 32 specifies allocation and zero-demand handling.

Operational fulfilment equals resources allocated divided by operational demand, capped at 100%. Scoring and crisis triggers use fixed essential needs, so rationing cannot improve them by shrinking the denominator. Unmet demand becomes a shortage, not negative inventory. Cabinets can prioritise regions and essential institutions; the resulting distribution and welfare effects are visible. Food and medicine cannot be promised twice: reserved export quantities are excluded from available stock.

Resource agreements define quantity, price, dispatch tick, route, arrival tick and who bears route disruption risk. For a one-time trade or the first recurring shipment, default settlement reserves buyer payment and seller stock on acceptance. It pays the seller when delivery completes and refunds undelivered value when an officially confirmed shipment loss occurs. Delivered goods cannot be refunded. Only supported settlement templates may alter risk; reviewed custom terms must compile to validated effects. Section 35 defines partial loss, delay and non-delivery.

Recurring contracts reserve their first shipment on signing and validate each later shipment before dispatch. A country cannot reserve future production as if it already exists. A failed dispatch creates a visible missed obligation and permits a counteroffer, extension or treaty breach review.

Routes have fixed capacity, travel time, operating status and transport cost. Proposed baseline: neighbouring overland delivery takes one tick; ordinary sea delivery takes two; an alternative long route takes three. Actual scenario routes override these values visibly. Changing routes requires available capacity and buyer/seller agreement where contract terms change.

The world market offers finite stock and a maximum purchase per country per tick. The scenario provides an exact price rule, replenishment ledger and stock cap; absent a dynamic rule, the pilot uses fixed reference prices. At each tick, oversubscribed market stock is allocated proportionally across eligible orders, preventing a fastest-click advantage. Unfilled portions release reserved payment.

Pilot rationing allows 80% or 100% allocation of baseline food and fuel need; essentials scoring still uses the full need and shortages still apply. Stockpiling helps preparedness; finite storage and ledgered holding costs limit accumulation. Shortage forecasts assume current orders succeed and explicitly mark uncertain imports.

[[PAGE]]
# 6. Development and action catalogue

Development trees cover health, food and water, energy, transport, education and research, defensive resilience and diplomacy. Each node lists prerequisites, cost, duration, materials, operating costs, benefit and cancellation terms. Unlocks represent capabilities, not points awarded for clicking.

Initial playtest action catalogue

- Emergency relief: 10 BU plus 5 RU of the relevant supply; one tick; delivers only its reserved 5 RU to the selected region; it creates no extra goods and cannot exceed that region's unmet need. It does not directly award score.
- Recovery programme: 8 BU per tick for three ticks; restores two service-index points per tick when operating requirements are fully funded.
- Food reserve depot: 20 BU and 5 materials; two ticks; adds 20 RU storage; upkeep 1 BU per tick.
- Grid resilience: 40 BU and 10 materials; four ticks; reduces specified power-disruption severity by 25%; upkeep 2 BU per tick.
- Regional clinic: 30 BU and 8 materials; three ticks; adds 10 points to its region's health-service ceiling (maximum 100), requiring recovery funding to fill the new capacity; upkeep 2 BU plus 1 medicine per tick.
- Port repair: scenario-priced, normally 25 BU and 10 materials; two ticks; restores damaged route capacity; its preview shows the actual restoration.
- Emergency logistics: 25 BU and 5 materials; three ticks; reduces eligible relief delivery by one tick, minimum one; upkeep 1 BU per tick.
- Research programme: 20 BU, then 3 BU per tick for four ticks; unlocks one declared tier-two project; no random instant discovery.
- Diplomatic coordination office: 20 BU; two ticks; permits a third concurrent joint-project commitment; upkeep 1 BU per tick.

These prices describe a pilot economy, not fixed prices for every country. Country cost multipliers, if used, must be listed before play and applied consistently.

Construction reserves all upfront BU and materials at acceptance. At start both are consumed. A two-tick project starting at tick 4 earns work in ticks 4 and 5, completing at tick 6. Upkeep is due on completion; an unfunded asset stays installed but inactive. Missing construction funding pauses work. Section 34 defines slots, stacking and cancellation.

There are two construction slots and two joint-project commitments initially. Development is reversible only through defined pause, cancellation or decommission actions. The UI shows sunk costs. A project that becomes unaffordable cannot be secretly completed by the organiser.

[[PAGE]]
# 7. Diplomacy, trade and treaties

A diplomatic message is communication; a treaty is a registered commitment. Cabinets may negotiate privately, in person or through meetings. They select a treaty template or submit unusual terms for directive review.

Supported templates include trade, peace, non-aggression, aid, shared research, joint infrastructure and mutual defensive assistance. Each specifies parties, obligations, resources, start and end ticks, visibility, conditions, exit notice and breach consequences.

Treaty lifecycle

1. Draft: only the author can see unsubmitted terms.
2. Proposed: recipients receive a versioned offer with expiry.
3. Counteroffered: revised terms create a new version; previous approvals are cleared.
4. Accepted: final approval, feasibility checks and initial reservations commit in one transaction.
5. Active: begins at its stated tick; obligations follow the accepted schedule.
6. Completed, Expired, Terminated or Breached: closure records fulfilled and missed terms.

No party is committed by an outdated acceptance. If final validation fails, nobody is charged and all parties receive the reason. Default proposal expiry is two ticks; organisers can configure a different visible duration. A paused world pauses expiry.

Reliability is recomputed from cumulative substantive obligation values, never from treaty count; section 36 defines the formula. Splitting a delivery into many obligations cannot increase it. Default early exit requires one tick of notice, completion of dispatched shipments and any explicit exit fee. A peace treaty can restrict game conflict actions only within the terms supported by the scenario.

An external disaster that prevents performance is marked Disputed rather than automatically treated as deliberate betrayal. A dispute alone never suspends payment or erases a missed deadline. Section 35 defines the default force-majeure clause and evidence; revised terms require consent. Countries can appeal with the treaty and event receipts.

Public treaty existence and public clauses enter the newsroom. Confidential clauses appear only to parties and authorised organisers. A joint announcement or broadcast can follow acceptance but does not expose hidden clauses automatically.

Agreements may not transfer score, duplicate resources or impose actions on non-parties. Sanctions or institutional decisions use their own published rules. Secret promises outside the game carry no mechanical enforcement, although teams may discuss them as roleplay.

[[PAGE]]
# 8. Security, intelligence and institutions

Security is one part of governance and consumes resources that could support welfare or development. The baseline supports defensive readiness, infrastructure protection, diplomatic de-escalation, border policies and scenario-defined conflict incidents.

Security actions display cost, scope, duration and diplomatic effects. A heightened-readiness policy costs 5 BU and 2 fuel per tick in the pilot, reduces specified incident damage by 20%, and lasts at least two ticks. Protection is never universal: the applicable threat types appear in the preview.

Open-ended military conquest, detailed weapons systems and unrestricted covert attacks were not agreed as requirements. The baseline therefore resolves conflict through published scenario actions and reviewed directives. Any later warfare expansion needs its own tested rules; a peace-treaty button does not imply an entire conquest game already exists.

Intelligence reports show source type, timestamp and Low, Moderate or High confidence. Confidence describes the fictional report, not an exact probability. Cabinets can request verification, share selected reports with named partners or commission a defined investigation. Pilot verification costs 5 BU and returns after one tick, improving information only where the scenario provides evidence.

Information sharing creates an explicit copy with recipients and visibility. Public broadcasts do not automatically expose the cabinet's private briefing. Bots see the same class of public information and authorised intelligence as humans.

An international council provides structured cooperation. Each participating country has one vote. Ordinary resolutions require a majority of votes cast with two-thirds of members participating. Abstentions count toward quorum but not the voting majority. These are fictional event rules, not claims about any real institution.

Resolutions can recommend action or create funded projects. They cannot seize a country's resources without that country's accepted commitment. Binding sanctions are available only when the scenario defines eligible grounds, effects, duration and appeal procedure. The organiser confirms procedural validity; it does not choose the winner of a valid vote.

Emergency assistance comes from a finite council reserve funded at scenario start or by voluntary contributions. Awards use visible eligibility criteria and recorded decisions. Shared goals reward verified contributions and outcomes, preventing symbolic pledges from earning full influence credit.

[[PAGE]]
# 9. Crises, citizens and recovery

Crises arise from planned events, accumulating domestic problems or other countries' actions. Every crisis record specifies affected regions, onset, warning visibility, resource or capacity modifiers, escalation conditions, response options and recovery conditions.

The lifecycle is Warning, Active, Escalating, Stabilised, Recovering and Resolved. A crisis does not end because a president announces victory. Its measurable exit conditions must be met.

For a port cyclone, the scenario might reduce port capacity by 60%, damage one region's service access and delay shipments. Repairing the port restores transport; supplying the region addresses immediate welfare. One action does not automatically solve every consequence.

Regional reports are generated from actual conditions. A hospital warning appears only if its supply or power threshold is reached. Follow-up reports acknowledge improvement. Fictional citizen voices provide understandable context without fabricating unrelated state changes.

Proposed shortage effects per tick: food fulfilment below 80% reduces regional welfare by 3; below 50% reduces it by 6 instead. Electricity below 70% reduces infrastructure reliability by 2. Medicine below 80% during a health crisis reduces health service level by 3. The catalogue lists additional event-specific modifiers and avoids counting the same effect twice.

Protests may emerge after trust stays below 35 for three ticks. The pilot protest modifier is −10% regional production until trust is at least 40 for two ticks. It never stacks with itself. Negotiation or relief uses the normal directive or aid rules; no immediate erase button exists. An announcement alone does not remove a protest; relief, negotiation or policy changes must address its recorded cause. Citizen welfare, public approval and order are distinct measures.

Pacing rules: planned events should leave development and negotiation windows. Target no more than two major organiser-injected crises affecting the same country at once. Consequences of player decisions may still overlap, and the briefing must prioritise them clearly.

Recovery remains possible through aid, restructuring, service restoration and international projects. A struggling cabinet does not lose its interface or get removed from play. The organiser may offer a published recovery mechanism, but cannot grant invisible money to favoured teams.

Severity budgets and equivalent exposures are recorded for scoring. Surprise can affect timing and location; it must not justify arbitrary, untraceable outcomes. A country that prevents a threat earns preparedness credit even when the disaster never becomes severe.

[[PAGE]]
# 10. News, broadcasts and commitments

Every country has a national channel. Human cabinets can publish text statements and deliver live camera-and-microphone addresses. Bot countries initially publish written statements; their channel must identify them as automated countries.

To broadcast, enter a title, preview camera and microphone, choose devices, then press Go live. Browser permission is required. A camera never starts broadcasting simply because a speech is scheduled. A persistent indicator shows when transmission is active, with an obvious End broadcast control.

While live, a play marker appears over that country on the shared map. Any authorised delegate or cabinet can choose to watch. There is no forced video takeover, autoplay audio or penalty for ignoring a speech. Viewers can minimise the player and continue governing. Only one video plays audio per device at a time.

Proposed limits: four minutes per ordinary address, two-tick cooldown per participating country measured from the end tick; official press conferences can receive a scheduled longer slot. Several countries may broadcast simultaneously. A joint address requires each invited cabinet to accept and explicitly enable its own camera and microphone.

The top banner contains one selected major headline and a scrolling ticker. Sources are labelled Simulation report, National statement or Organiser newsroom. Clicking a headline opens its report, country or live player. Priority order is urgent verified crisis, major verified international event, scheduled live address, then routine updates; the newsroom can override with a logged reason.

Cabinets can attach structured promises to statements: target, deadline, responsible minister and linked action. Suggested promises extracted from speech, if introduced later, require cabinet confirmation. Unverified transcription cannot create a binding treaty or spend resources. Fulfilment is checked against recorded outcomes; disputed interpretations go to review.

Recordings are an event setting, with an explicit notice before broadcasting. If enabled, playback is available to authorised event users until the published retention deadline. The proposed retention is 30 real days from event closure; section 38 defines deletion and access. If disabled or recording fails, the archive contains the statement and broadcast metadata, not a nonexistent replay.

Organisers can stop abusive broadcasts, correct mislabelled headlines and publish corrections. Corrections preserve the original record for audit. Press questions are optional to answer; credibility consequences must follow documented evidence and rules, not personal disagreement.

[[PAGE]]
# 11. Custom directives and joint projects

Submit a cabinet directive when the standard action catalogue cannot express a legitimate idea. The form requires the objective, proposed steps, resources offered, affected countries or regions, timing, dependencies, risks, proposing minister and desired visibility.

The cabinet can have one directive awaiting review. The queue shows submission time and status: Submitted, Needs clarification, Costed proposal, Accepted by cabinet, Scheduled, In progress and Closed. A reviewer targets a response within one tick of active play; overdue reviews appear to the control lead and do not silently lose their place.

Review rubric

- Authority: can this cabinet perform the action, and have other affected parties consented where necessary?
- Feasibility: are resources, infrastructure and timing credible within the game?
- Consistency: how does it compare with published actions and prior rulings?
- Consequences: what bounded benefits, costs, risks and visibility follow?
- Fairness: does it bypass a limit, create resources or directly manufacture score?

The reviewer returns a concrete cost, duration, prerequisites, outcomes and explanation. The cabinet accepts that ruling before resources are committed. Material revisions require a new acceptance. Rejection includes a reason and, where feasible, an achievable alternative. A second reviewer handles disputed high-impact rulings.

Directives change world state through recorded actions; reviewers do not award free score. Score follows the same measured outcomes as standard actions. Confidential proposals receive private review, with only eligible public consequences entering news.

Joint projects identify a lead, partners, contribution schedule, milestones, ownership, benefit allocation, withdrawal terms and failure handling. They use the same project engine and capped effect templates as domestic projects; custom text cannot execute new code. Construction starts only when the initial funding threshold is met. Contributions are reserved once accepted and cannot be counted in two projects.

International goals can include restoring a shipping corridor, sustaining emergency supplies or coordinating disaster relief. Progress is measured from actual deliveries or completed work. Credit is proportional to verified contribution and bounded by the published goal target. Reciprocal token donations and circular shipments do not generate repeated credit.

If a partner withdraws, the project pauses or scales down according to its terms. Remaining partners may submit a revised plan. Joint announcements and broadcasts are available after agreement; publicity cannot substitute for a funded commitment.

[[PAGE]]
# 12. Bots and fair competition

Bots govern countries without participant cabinets. Each has the same state variables, costs, production limits, route constraints and permitted information as a human cabinet. No bot receives unlimited money, hidden student plans or instant construction.

Each bot has explicit priorities, such as maintaining food reserves, protecting fiscal stability, supporting trusted partners or developing energy capacity. Priorities vary by scenario profile rather than stereotypes about real populations.

At each tick, a bot first checks survival needs and due obligations, then evaluates offers, then chooses affordable development. A simple offer score weighs domestic need, price relative to the posted market, reliability, route feasibility and strategic relationship. Acceptance thresholds and tie-breaking rules are stored in the scenario configuration.

Bots evaluate offers at the next post-tick decision pass and record a response for the following tick; the UI displays that deadline. An offer expires no earlier than that response window. They can accept, reject with a brief reason or make a bounded counteroffer. They remember fulfilled and breached obligations. Bots cannot be persuaded to ignore cost and authority checks by a message written as a software instruction.

Free-form language can make statements readable, but all bot commitments must pass the same structured validator as human actions. If a language service fails, bots continue through their rule-based policy and template replies. Economic outcomes do not depend on unpredictable generated text.

Bots publish ordinary news and participate in council votes where assigned. They are labelled in country profiles and excluded from student award rankings, while their actions still affect the world. Organiser overrides are logged; a bot is not secretly operated as an unlimited resource source.

Fair competition protections

- Publish starting profiles, score targets and rules before competitive play.
- Reserve resources atomically to stop double spending across simultaneous agreements.
- Rate-limit repeated messages and duplicate proposals without charging arbitrary score penalties.
- Detect circular trading, duplicate aid claims and reciprocal token treaties.
- Keep a complete ledger of manual interventions, incident repairs and score adjustments.
- Give teams access to evidence behind their own outcomes and an appeal route.

The scenario should include several credible strategies. Playtesting must compare cooperative, defensive, development-focused and trade-focused cabinets. If one repetitive action dominates regardless of circumstances, rebalance the rule before release rather than relying on judges to compensate later.

[[PAGE]]
# 13. Scoring and worked example

The simulation score is S = 0.30W + 0.25P + 0.25C + 0.20I. Each pillar is bounded at 0–100. Measures are sampled after every completed tick; paused time adds no samples. Progress and sustained outcomes matter more than a final spending burst.

Welfare W: the time-average of 40% essential fulfilment, 30% health-service index, 20% regional welfare index and 10% infrastructure reliability. National measures use population weights. Essential fulfilment averages food, medicine and electricity access. Trust is displayed but is not a substitute for welfare.

Prosperity P: 40% average employment index, 30% fiscal sustainability and 30% productive-capacity target attainment. Fiscal sustainability equals 100 minus 50 × min(1, debt/(3 × baseline revenue per tick)) minus 50 × min(1, arrears/baseline revenue per tick). Denominators have a scenario minimum of 1 BU. Capacity attainment is measured against a country-specific, prepublished target and averaged over ticks.

Crisis management C: 40% preparedness, 40% impact limitation and 20% recovery. Preparedness averages reserve coverage (target two ticks of essentials) and readiness index. Impact limitation compares actual crisis loss with a pre-recorded no-response benchmark for that scenario exposure; prevention can earn full credit. Recovery uses the share of eligible recovery milestones met by their deadlines. If there is no eligible exposure or due recovery milestone, that component uses preparedness, never an automatic 100.

Influence I: 40% obligation fulfilment, 35% contribution target attainment and 25% completed cooperation milestones. The scenario prepublishes a minimum meaningful obligation volume and contribution target. With no eligible obligations, fulfilment is zero. Completion is value-weighted and scaled against both due value and a locked minimum volume. Section 36 defines eligible values and blocks recycling. Cooperation milestones require substantive delivery, not signature counts.

Country-specific targets provide comparable opportunities; stronger starts have higher maintenance and development expectations. Targets are locked before assignment. This is a proposed fairness mechanism that still requires matched playtests, not a guarantee of perfect balance.

Example: W=72, P=64, C=80 and I=60 yields 69.6 overall. If essential fulfilment remains below 50% for three consecutive ticks in regions containing at least 20% of the population, the final score cap is 59. The warning appears after the first such tick. Welfare breaks ties, then crisis management; an exact remaining tie is shared. No hidden judge override applies.

[[PAGE]]
# 13a. Scoring calculation definitions

All component outputs are percentages or indices on 0–100. Convert a fulfilment fraction of 0.8 to 80 before combining it with an index. Clip every component to 0–100 before weighting. Use full precision internally; display one decimal place and use full precision for ties.

Target attainment equals 100 × actual/target, capped at 100. All target denominators must be positive. Productive capacity is an index of installed, operational production assets, using weights fixed in the country profile. Its target recognises both the initial assets that must be maintained and achievable new development.

Reserve coverage is the average of unreserved, usable domestic food, medicine and fuel divided by two ticks of their baseline essential needs, each capped at 1, multiplied by 100. Exclude escrowed exports, in-transit goods and frozen or spoiled stock. Zero-need resources are omitted and remaining weights are renormalised; no eligible resources gives reserve coverage zero. Preparedness averages this coverage and the emergency-readiness service index.

For each eligible crisis, loss is the cumulative population-weighted shortfall in essential fulfilment during its measurement window. Impact limitation is 100 × (1 − actual loss/benchmark loss), clipped to 0–100. The benchmark must be positive, fixed before onset and calculated from the same starting exposure without response. Overlapping crises share attributed loss through fixed scenario weights; total attributed loss cannot exceed observed loss. Exposure-weighted results combine multiple crises. Self-created avoidable emergencies do not earn positive response credit; resulting welfare and fiscal losses still count.

Recovery is 100 × milestones met on time/milestones due, with equal weights unless the scenario publishes different weights. Preparedness supplies the fallback when no milestone is due. Final crisis management uses average preparedness plus the final audited impact and recovery components in the stated proportions.

Obligation fulfilment is 100 × fulfilled eligible value/max(due eligible value, minimum meaningful volume). With no due value it is zero. Late delivery cannot retroactively earn on-time fulfilment credit. Value converts resource obligations to BU using locked scenario reference prices, not a price invented by the trading parties. International contributions use the same reference prices. Cooperative milestones must be defined before work starts; each counts once.

Final influence uses the audited obligations, delivered contributions and completed milestones through the final tick. Welfare and prosperity use tick averages. The severe-welfare cap applies when the same region cohort, totalling at least 20% of fixed starting population, has essential fulfilment below 50% for three consecutive ticks; later recovery improves pillars but does not erase that historical condition. This strict pilot cap must be tested before adoption.

[[PAGE]]
# 14. Judging, appeals and incidents

The simulation determines Best Governed Country through the published formula. A separate leadership award uses an equally weighted rubric: quality of reasoning, shared participation, negotiation and accountability. Each criterion is scored 1–5 with written evidence: 1 means little demonstrated evidence, 3 means competent and consistent, 5 means strong evidence across several observed decisions.

Judges use decision records, observation, interviews and outcomes. Eloquence alone cannot replace reasoning or participation. At least two judges independently review shortlisted cabinets; differences of more than one point on a criterion require discussion and a recorded resolution. Press staff do not privately alter scores.

Appeals identify an action, treaty, event or score receipt and state the alleged error. Submit within two active ticks of its visible receipt (concealed incidents follow section 39), or within 15 real minutes of provisional results. Technical outages extend the relevant window. A reviewer not responsible for the original ruling decides the appeal and records the remedy.

Game errors may require a compensating ledger entry or restoration to a checkpoint. Organisers explain the affected scope. They must not silently rewrite results. Balance complaints alone do not justify changing published rules halfway through an event; urgent exploit containment is announced to all teams and applied consistently.

Individual connection loss: the server keeps existing country policies and commitments running. The device displays its last synced tick and disables new mutations until reconnected. Organisers may provide a replacement device and transfer control. Teams report the problem immediately; automatic undo of other countries' valid actions is not promised.

System-wide disruption: pause the world, stop deadlines, preserve submitted receipts and restore from a verified checkpoint. Communicate whether the current tick completed. Resume only after checking resources, treaties and clock consistency.

Video disruption: end or reconnect the stream without pausing the economy unless the event lead declares a wider incident. The marker must not remain falsely Live. Recording failure is disclosed; no archive playback is offered for missing footage.

Conduct sanctions are separate from ordinary simulated disadvantages. A warning, restriction or disqualification requires recorded evidence and the event's published process. Media moderation removes harmful material quickly, while score consequences receive review. All participants receive the same appeal route.

[[PAGE]]
# 15. Event flow and equipment

The final timetable is not yet fixed. A useful pilot is a 20-minute practice followed by four 30-minute competitive rounds and a 20-minute debrief. For the full Élan event, expand the rounds and discussion windows to fit the actual sessions; do not assume uninterrupted play across meals or overnight.

Sequence

- Orientation: explain objectives, visibility, score components and the difference between statements and actions.
- Practice: each cabinet submits a budget, accepts a small trade, responds to a warning and tests its broadcast.
- Reset: clear practice state, confirm official starting profiles and publish the rules version.
- Opening governance: teams set budgets, choose projects, negotiate and make optional opening addresses.
- Developing pressure: regional problems and trade dependencies become important.
- Major crisis: teams coordinate, make difficult allocations and communicate their response.
- Recovery: allow time to fulfil commitments and demonstrate sustained outcomes.
- Closing freeze: stop new actions at the announced tick; unresolved commitments follow the prepublished scoring window.
- Final addresses and debrief: show country records, replay turning points and release provisional results.

A project scheduled to complete after the final tick receives no completed-outcome credit. Its committed spending and debt remain visible. Stop allowing misleading last-second actions by displaying the remaining competitive horizon in every long-project preview.

Each cabinet needs a laptop or equivalent screen, power, a working camera, microphone and headphones. The venue needs tested connectivity, spare devices and a contingency connection. Broadcast capacity must be measured on the actual expected cabinet and viewer counts; a generic internet-speed claim is insufficient.

In a shared hall, headphones prevent several news streams playing aloud. Provide a quiet broadcast position or directional microphone arrangement so speeches do not overwhelm nearby cabinets. Camera framing should include only intended speakers. Projector mode shows public information, never a cabinet's private command screen.

Operating roles: simulation lead, technical operator, directive reviewers, newsroom/press staff and judges. Staffing quantities depend on cabinet count. During rehearsal, measure review waiting time and press coverage; add staff or adjust limits before the event if queues become unmanageable.

[[PAGE]]
# 16. Global screen contract

The primary layout targets a shared laptop display. The world map occupies the centre; national status and the clock remain visible; briefings sit in a collapsible side panel. The top headline and ticker persist across cabinet screens. Navigation groups are World, Country, Economy, Diplomacy, Intelligence, Media and Records.

Each screen entry below defines its purpose, displayed information, actions and special states. All inherit these requirements:

- Loading: show a clear loading state, never invented zero values.
- Empty: explain why there are no items and offer an appropriate next step.
- Error: preserve the draft, show the failure and permit a safe retry.
- Stale or offline: show last synced tick, preserve read access and disable new commitments.
- Insufficient resources: explain the shortfall and include reserved amounts.
- Confirmation: show one-time and recurring costs, affected parties, effective tick, duration, uncertainty and cancellation rules.
- Success: show a receipt linked to the action record. Never imply completion when the action is merely scheduled.
- Permissions: hide private data at the server, not only behind a collapsed interface panel.

Keyboard navigation, readable contrast, labelled icons and text alternatives are required. Colour alone does not communicate crisis severity or alliances. Motion can be reduced, and the ticker can be paused for reading without pausing the simulation. Critical warnings stay accessible in a non-scrolling list.

Map layers show only authorised information. Clicking a headline opens its evidence. Clicking a live marker opens the player; it does not take control of the viewer's microphone or camera. The interface permits one audible stream at a time.

Action forms support drafts, a preview and explicit confirmation. High-impact actions require the cabinet approval declaration and a short rationale. Back navigation preserves unsent drafts. Changing an accepted proposal's terms always creates a new version.

Screen IDs S01–S32 are participant-facing; A01–A10 are organiser-facing. The default device has one active cabinet session. Judge, press, spectator and administrator roles receive distinct permissions and navigation. A spectator can view public news but cannot inspect national reserves or initiate actions.

[[PAGE]]
# 17. Entry and briefings

## S01 — Event access and device check

Purpose: join the correct event and establish a reliable device. Show event name, rules version, connection status and assigned role. Actions: enter invitation credentials, test sound, request camera/microphone permission for preview, and continue. Camera preview is local until Go live. Wrong credentials reveal no country details. Existing active control requires an explicit transfer approved through the event procedure.

## S02 — Lobby and cabinet setup

Show assigned country, cabinet roster, portfolios, operator, readiness checklist and start status. Actions: assign member responsibilities, choose the operator, download the country briefing and mark ready. Only organisers assign or reassign countries. Practice and official modes are unmistakably labelled. Missing required checks remain visible; readiness does not start the shared world by itself.

## S03 — Tutorial and practice mission

Guide the team through map navigation, one budget edit, a trade, a policy preview, a crisis response and a test address. Clearly label practice money and practice broadcasts. Actions: repeat steps and review explanations. The organiser resets all practice state before competition, with a receipt showing that official profiles were loaded. Completing the tutorial awards no competitive points.

## S04 — President's and ministers' briefing

Show Act now, Decide soon and Monitor lists, with source, age, deadline and links to evidence. Include reserves, promises due, regional requests, treaty obligations and project risks. Switch between the full national briefing and each portfolio summary. Actions: assign a responsible minister, acknowledge, open the relevant action or download a private briefing. Acknowledgement never resolves the underlying problem. Resolved alerts remain in history.

Acceptance checks

- A finance briefing cannot be downloaded by another cabinet.
- Camera permission refusal does not block non-media gameplay.
- Resetting practice removes test treaties and news as well as money changes.
- An urgent alert survives navigation and remains visible until acknowledged or resolved.
- A transferred control session invalidates the old device's mutation rights without deleting its receipts.

[[PAGE]]
# 18. World and domestic views

## S05 — World command map

Show the shared map, persistent status bar, clock, headline, ticker, crisis markers and Live play icons. Layer controls select trade, diplomacy, crises, development or supplies. Actions: zoom, select a country, open a route, inspect a crisis, watch a broadcast or return to the national view. Cluster overlapping markers with a readable list. Confidential routes and projects are excluded from public layers.

## S06 — Foreign country profile

Show public statistics, human/bot label, public treaties, relationship history available to this cabinet, public projects and national channel. Actions: message, propose a deal, request a meeting, offer aid or watch news. Unknown foreign data is labelled Unknown or Estimated with a timestamp. Public statements cannot overwrite confirmed indicators. Spectators receive public-only versions of the profile.

## S07 — National overview

Show four pillar indicators, treasury, service health, reserves, public trust, employment and a short explanation of recent changes. Add links to budget pressure, obligations and the most affected region. Actions: inspect causes, open portfolio controls and compare previous ticks. Public trust appears separately from the welfare score. No single green national average should hide a critical regional warning.

## S08 — Regions and citizen reports

Show the domestic map, regional populations, infrastructure, fulfilment and reports from institutions or citizens. Actions: target aid, prioritise allocations, inspect a facility, fund a project or open a report's cause. Report cards have a timestamp and status: Active, Improving or Resolved. If there are no problems, show routine regional performance rather than generating invented complaints.

Acceptance checks

- A spectator cannot discover confidential shipments through map tooltips.
- Country selection does not discard an open unsent diplomatic draft.
- A live icon disappears promptly after a stream ends or fails.
- Switching layers preserves the selected country and zoom position.
- Every citizen report links to the actual condition that generated it.

[[PAGE]]
# 19. Economy and development

## S09 — Treasury and national budget

Show treasury total, available BU, local reservations and separate escrow; income; recurring costs; department requirements; debt; and a three-tick forecast. Actions: change allocations, reorder emergency spending priorities and preview a budget. Use sliders with matching numeric fields. The preview shows effective tick and expected service impact. Saving a draft is distinct from submitting it. A deficit warning never silently takes a loan.

## S10 — Taxes, debt and policy settings

Show current tax setting, remaining minimum duration, arrears, lender availability, borrowing limit and debt schedule. Actions: compare tax options, inspect loan terms, accept eligible credit or request restructuring. Loan confirmation states total principal, periodic interest, maturity and repayment obligations. Ineligible credit explains why. A disabled policy control shows its next permitted change tick.

## S11 — Resources and essential services

Show stock, reservations, demand, production, fulfilment, storage caps and predicted shortage dates. Electricity appears as capacity and demand, not stored inventory. Actions: prioritise regional allocations, buy supplies, propose imports or initiate rationing. Forecasts identify uncertain deliveries. Selecting a resource opens its transaction ledger and dependency explanation.

## S12 — Development tree and projects

Show branches, unlocked nodes, prerequisites, costs, duration, upkeep and construction slots. Active projects display milestones and delays. Actions: compare nodes, preview investment, start, pause, cancel or decommission where allowed. A locked node states the missing prerequisite. Cancellation states sunk cost and returned reservations; a paused project keeps its slot. Projects extending beyond the final tick show a prominent completion warning.

Acceptance checks

- Two simultaneous commitments cannot spend the same available treasury.
- Slider and typed values remain identical and accessible by keyboard.
- Project benefits begin only at their declared completion milestone.
- Cancelling a project returns unspent funds exactly once.
- A debt forecast includes obligations from accepted treaties and completed infrastructure upkeep.

[[PAGE]]
# 20. Logistics and diplomacy

## S13 — Trade market and routes

Show finite world-market offers, prices, capacity, proposed delivery times and route disruptions. Actions: place a bounded purchase order, compare routes or open a direct trade proposal. Orders display requested, filled and unfilled quantities. Oversubscription explains proportional allocation. A route becoming unavailable triggers a revised option rather than silently promising the original arrival time.

## S14 — Shipments and logistics detail

Show dispatched, pending, delayed, delivered and lost shipments; resource, payer, seller, route, ETA, escrow, remaining quantity, risk terms and exact grace deadline. Actions: inspect receipts, request rerouting or open a dispute. Rerouting previews new cost and timing and seeks required consent. Map animation follows the actual shipment state. The buyer cannot treat in-transit goods as available domestic stock.

## S15 — Diplomatic inbox and meetings

Show private country conversations, incoming offers, meeting requests and deadlines. Actions: message, attach an authorised report, request a time, counteroffer or open treaty drafting. Recipient selection is explicit before sending confidential information. Unread status does not reveal whether an opponent ignored a broadcast. Blocked or expired offers stay in history with reasons.

## S16 — Proposal builder and counteroffer

Show treaty type, parties, quantities, price, start/end ticks, route, publicity, exit and breach terms. Actions: save, validate, send or revise. A comparison view highlights changed terms against the previous version. Acceptance controls always display the version identifier. A withdrawn or superseded version cannot be signed. Unsupported clauses route to a custom directive rather than appearing enforceable.

Acceptance checks

- A counteroffer clears prior approvals and notifies all parties.
- A late acceptance cannot reactivate an expired proposal.
- Sending a private report requires a clear recipient and visibility confirmation.
- A failed final agreement validation commits neither party's resources.
- A shipment receipt distinguishes dispatch from arrival and payment release.

[[PAGE]]
# 21. Agreements and intelligence

## S17 — Treaty registry and obligations

Show active and closed treaties, exact accepted terms, upcoming deliveries, notice periods and disputes. Actions: fulfil manually where required, request amendment, give exit notice or appeal a breach. Public and confidential clauses are visibly separated. A signed PDF or printable record may be exported. It reflects the accepted version and is not a substitute for the live registry.

## S18 — International council

Show membership, quorum threshold, motion version, deadlines, votes and assistance-reserve balance. Actions: propose a resolution, debate, vote, abstain or request assistance. The interface previews whether the proposal is advisory, voluntary funding or a scenario-authorised binding measure. Results show vote counts and quorum. A passed resolution cannot debit an unconsenting country's treasury.

## S19 — Shared projects and international goals

Show project partners, committed contributions, milestones, benefits, withdrawal terms and verified progress. Actions: propose, join, fund, revise or publish a joint announcement. Unfunded pledges are shown separately from delivered contributions. Departing partners see the consequences before withdrawal. A revised contribution schedule requires fresh consent from affected parties.

## S20 — Intelligence and defensive readiness

Show classified reports, confidence, age, source type, verification options and readiness settings. Actions: request investigation, share a selected report, strengthen a specified protection or propose de-escalation. The report explains what is known and unknown. A low-confidence report cannot appear as confirmed news merely because it is forwarded. Security costs and applicable threat types are explicit.

Acceptance checks

- Confidential treaty clauses are absent from public exports.
- Council quorum and abstentions resolve exactly as the published rule states.
- Joint-project credit is based on verified work, not repeated pledges.
- Bots cannot access another cabinet's restricted intelligence.
- A policy protecting power infrastructure does not automatically protect every threat type.

[[PAGE]]
# 22. Crisis response and newsroom

## S21 — Crisis centre

Show active threats by urgency, affected population, severity, causes, response deadline and recovery conditions. Actions: compare responses, allocate aid, open diplomacy or submit a directive. The decision preview includes immediate and delayed effects and uncertain dependencies. Crisis progress follows evidence. Announcing resolution does not close the crisis. Closed incidents remain available for debrief.

## S22 — Custom directive submission and tracking

Show the structured form, attachments, one-review-slot limit, ruling expiry and queue status. Actions: submit, answer clarification, accept a costed ruling, revise or withdraw before scheduling. The returned ruling states cost, duration, benefit bounds and reasons. Only accepting that ruling creates a commitment. Overdue review shows escalation to the duty lead rather than an unexplained spinner.

## S23 — News centre and country channels

Show the featured headline, chronological news feed, source filters, live channels and archives. Actions: read, open evidence, watch, search or select a country channel. Text statements, verified reports and newsroom articles retain distinct source labels. Corrections link back to the original item. The ticker can be paused for reading; the game continues.

## S24 — Press desk and interview requests

Show incoming questions, requested response time, journalist identity, scheduled press conferences and previous responses. Actions: accept an interview, answer in writing, propose another time or decline. Declining is permitted and does not create an automatic hidden score penalty. Press staff see only authorised public data and information explicitly shared with them.

Acceptance checks

- A custom directive cannot take effect before the cabinet accepts its ruling.
- Press deadlines respect world pauses when expressed in ticks.
- A correction preserves the original news item in audit history.
- Reading a rumour does not mutate the game's confirmed state.
- Crisis alerts link to actionable choices and the conditions required for recovery.

[[PAGE]]
# 23. Broadcasting and public promises

## S25 — Broadcast studio

Show country identity, title, speech type, recording notice, device selectors, camera preview, microphone meter, real-time duration limit, media capacity, participant locks and tick cooldown. Actions: test, invite a joint speaker, attach a statement and Go live. Preview remains private. Denied permissions provide instructions and a text-statement alternative. A country with an existing live stream cannot accidentally open a second one.

## S26 — Live address and viewer player

The broadcaster sees transmission status, elapsed time and End broadcast. Viewers see country, title, Live label, mute/volume, minimise and close. Watching is optional; the map remains usable. Actions never open a viewer's camera. If connection drops, show Reconnecting briefly, then Ended when the stream is no longer live. No fabricated viewer count is shown.

## S27 — Joint address and press conference

Show invited countries, accepted speakers, local previews, speaking order and moderator controls. Each speaker independently chooses to enable camera and microphone. A host can request a handover or mute a feed in the session but cannot secretly activate another camera. Viewers may submit questions through the press procedure when enabled. A removed speaker retains normal country access.

## S28 — Statements and commitment tracker

Show drafts, published statements, linked recordings and promises with target, deadline, owner and evidence. Actions: publish, correct, confirm a suggested promise or link a policy action. Promise states are Open, At risk, Fulfilled, Missed or Disputed. Recording availability is explicit. A speech transcript cannot automatically become a treaty or a spending instruction.

Acceptance checks

- Live map markers appear only for actual active streams.
- Closing the viewer stops that stream's audio.
- Ending a joint address releases all participating camera/microphone streams.
- Recording failure does not present a broken file as a successful archive.
- A public promise links to the exact measure used to assess fulfilment.
- Country channels remain accessible when no one is live.

[[PAGE]]
# 24. Records, scoring and replay

## S29 — Cabinet decision record

Show actions by tick, proposing minister, rationale, approval declaration, resource receipt and result. Actions: filter, inspect causal effects, add a clearly dated reflection or export a private record. Reflections cannot rewrite the original decision. Judges receive authorised access. Public exports exclude private intelligence and confidential clauses unless expressly selected.

## S30 — National performance and standings

Show pillar values, component formulas, trends, target definitions and active cap warnings. Actions: inspect a score contribution, compare ticks and file an appeal. Overall standings appear only at scheduled release points. Private country indicators remain available continuously. Bots appear as world participants, not candidates for student awards.

## S31 — End-of-game replay and debrief

Show a timeline and map playback of major crises, treaties, projects, speeches and turning points. Actions: move between ticks, select an event, open evidence and compare initial/final country states. Public replay uses public records; private replay is restricted. A missing recording becomes a labelled text/metadata entry. Replay never exposes secret negotiations by default.

## S32 — Help, access and technical incident

Show concise rules, definitions, current connection state, last synced tick, device controls and a support request form. Actions: search rules, report a receipt-linked incident, reconnect or request control transfer. Support requests show status and assigned response. Offline drafts stay local and require revalidation before later submission. The page explains whether the world itself is paused.

Acceptance checks

- Score drill-down reproduces the published formula from saved samples.
- A late reflection is visibly distinct from the original rationale.
- A public replay cannot reveal hidden map layers from earlier ticks.
- Reconnection refreshes state before enabling spending controls.
- An appeal includes the relevant immutable receipt and is visible in the review queue.

[[PAGE]]
# 25. Organiser world controls

## A01 — Event setup and scenario validation

Configure countries, regions, routes, starting profiles, human/bot assignments, action catalogue, score targets and timing. Validate missing values, impossible obligations, negative inventories and unreachable project prerequisites. Save a versioned draft and lock the official scenario before start. Publishing a revised live rule requires a reason and participant notice.

## A02 — World clock and session control

Show current round/tick, next cutoff, connected cabinets and whether the latest tick committed successfully. Actions: start practice, reset, start official play, pause, resume and freeze results. Destructive reset requires explicit confirmation and a backup. A pause records the reason and broadcasts it to every cabinet.

## A03 — Country and bot inspector

Show authorised full state, resource ledger, private obligations, bot priorities and decision history. Actions: inspect causes, transfer a control session, make a justified correction or adjust a bot only through a logged override. The inspector distinguishes observation from mutation. Routine staff cannot casually edit treasury balances.

## A04 — Scenario and crisis editor

Create events with warnings, onset, affected regions, modifiers, escalation, recovery tests and scoring benchmarks. Preview impact before scheduling. Show existing crisis load per country. Actions: schedule, postpone or cancel an event before onset. Changing an active event requires an intervention receipt and clearly defined treatment of existing commitments.

## A05 — Newsroom publishing console

Show verified public event feed, drafted stories, source labels, headline priority and ticker queue. Actions: publish, feature, schedule, correct or retire a headline. Private data is not eligible for publication without explicit authorised release. Featured overrides require a reason. The console previews the exact public view before publication.

Acceptance checks

- Resetting practice cannot reset a running official event through one accidental click.
- A malformed scenario cannot start official play.
- Every manual state change identifies operator, reason, previous value and new value.
- News staff cannot read the entire private country inspector merely because they can publish headlines.

[[PAGE]]
# 26. Review, moderation and results

## A06 — Directive review desk

Show queue age, assigned reviewer, proposal, comparable rulings and impact preview. Actions: request clarification, return a costed proposal, reject with reasons or escalate. A second reviewer handles major disputed outcomes. The ruling does not execute until cabinet acceptance. Queue alerts identify missed response targets.

## A07 — Media moderation and press scheduler

Show live streams, titles, recording state, interview coverage and upcoming conferences. Actions: schedule press slots, stop a stream, moderate questions and record reasons. Moderation permissions do not grant arbitrary score editing. Retention settings and recording deletions have their own audit entries.

## A08 — Judge evidence and rubric

Show cabinet participation declarations, observed notes, decision rationales and authorised event history. Actions: score leadership criteria, attach evidence and compare independent reviews. The simulation score is displayed read-only. Judge access follows the assigned evidence scope; unpublished notes never enter public exports. Conflicts of interest and recusal can be recorded. Provisional marks remain private until publication.

## A09 — Appeals, incidents and recovery

Show affected receipts, severity, assigned reviewer, deadline, checkpoints and proposed remedy. Actions: investigate, record a decision, apply an approved compensating transaction or coordinate rollback. A rollback previews affected countries and later actions. The system notifies impacted teams and keeps the superseded audit history.

## A10 — Results, exports and archive

Show final tick, scenario version, pillar calculations, caps, ties, unresolved appeals and leadership award records. Actions: publish provisional results, resolve appeals, certify final results and export private/public packages. The public package removes confidential information. Recording retention and archive expiry are visible. Certification is blocked by unresolved outcome-changing incidents.

Acceptance checks

- A directive reviewer cannot approve their own disputed ruling without escalation.
- A newsroom moderator cannot modify scoring weights.
- Results can be recomputed from the stored scenario and event log.
- Every result correction produces a new version with a visible explanation.
- Exported archives honour the same access restrictions as the live interface.

[[PAGE]]
# 27. Data and reliability contract

The server is authoritative for resources, time, permissions, treaty acceptance and score. A browser animation or local timer never determines the result. Every mutation includes an identity, event ID, expected state/version and unique request ID.

Core records: Event, ScenarioVersion, Country, Region, Cabinet, RoleAssignment, StateSnapshot, ResourceLedgerEntry, Action, Project, Route, Shipment, ProposalVersion, Treaty, Obligation, Crisis, IntelligenceReport, NewsItem, Broadcast, Commitment, Directive, CouncilMotion, Contribution, ScoreSample, Appeal and Intervention.

Each record carries creation time, effective tick, visibility and origin. Accepted proposal versions and original decisions are immutable; amendments create linked records. Resource reservations, treaty activation and corresponding ledger writes commit together or not at all.

Tick calculation is reproducible from a locked scenario and action log. Random event elements use a recorded seed and bounded published distributions. The seed may remain private during play; it is retained for audit. Tick processing must safely retry without duplicate production, deliveries or score samples.

Permission model

- Cabinet: own private state, authorised shared information and public world data.
- Spectator: public world, news and broadcasts only.
- Press: public information, assigned questions and specifically shared responses.
- Judge: designated evidence and rubric tools, no economic mutation.
- Reviewer: assigned directives and required private context, no unrelated disclosure.
- Administrator: explicit operational permissions with intervention logs.

Media transport operates separately from simulation updates. Broadcast failure cannot corrupt economic state. An end signal or timeout clears the Live marker. Do not assume a particular vendor, hosting service or cost until concurrency, recording needs and venue capacity are known.

Save an event checkpoint after every successful tick and before administrative resets. Test restoration, not merely backup creation. Reconnection loads a current snapshot and missed receipts before enabling actions. Offline drafts are revalidated; they are never backdated across a cutoff.

Operational measures include tick completion time, connected cabinets, stale clients, media failures, review queue age and failed transactions. Alerts go to the technical operator. Access secrets never enter public exports or news records. The app must be load-tested with the expected number of cabinets, bots, spectators and simultaneous streams plus a documented margin.

[[PAGE]]
# 28. Worked playtest scenario

Illustrative country: a coastal importer with 100 BU treasury, food demand 10 RU per tick, 20 RU food stock and a damaged primary port. The fixture starts after tick 1 with 10 materials, a working alternative route and no other costs or production; it isolates food, treasury and repair timing.

At the end of tick 1, a cyclone has reduced port capacity by 60%, and 20 food RU remain after that tick's consumption. The cabinet receives a confirmed crisis report and regional hospital warning. The public map shows the cyclone; exact food stock stays private. A bot supplier offers 20 food RU at 1 BU each through a two-tick alternative route.

The cabinet accepts the trade and submits a port repair costing 25 BU plus 10 materials. Available treasury becomes 55 BU after reserving 20 for trade and 25 for repair. A second attempted 60-BU project fails validation without a charge. The cabinet starts a live address and attaches a promise to restore the port by tick 4.

At tick 2 the shipment dispatches and construction begins. Food falls from 20 to 10 after consumption. At tick 3 stock falls to zero after consumption; no shortage occurs yet. At tick 4 the shipment arrives before domestic consumption, leaving 10 RU after demand is met. The repair completes with no upkeep in this fixture, and the linked promise becomes Fulfilled if its stated restoration target is achieved. The seller receives the reserved payment once delivery is confirmed.

A journalist asks why the cabinet chose the longer route. The minister can explain the avoided shortage using the receipts. Another country proposes a joint resilience project; the cabinet counteroffers rather than automatically accepting. The replay later shows this decision chain and its costs.

Required tests before release

- Concurrent spending and duplicate retries never create money or duplicate resources.
- Counteroffers invalidate stale signatures; paused deadlines do not expire.
- A shortage, its citizen report and its score effect have consistent causes.
- Bots obey the same stock, cost and visibility checks as humans.
- Live video is optional to watch; camera activation is explicit; end/disconnect clears markers.
- A directive cannot execute before acceptance; a shared project cannot spend the same contribution twice.
- Offline reconnection restores the correct state without retroactive actions.
- Score caps, no-crisis cases, ties and country targets calculate as documented.
- Public exports, map layers and replay never expose confidential records.
- Checkpoint restore and full-room media tests succeed under realistic event conditions.

[[PAGE]]
# 29. Delivery stages and open settings

Stage 1 — Rules and simulation: implement the country state, clock, ledger, budgets, resources, development, one crisis, scoring and bot policy. Validate conservation, fairness and a complete recoverable session.

Stage 2 — Cabinet experience: build the shared map, briefings, regional reports, action previews, decision records, trade, counteroffers, treaties, routes and joint projects. Test with several human cabinets making simultaneous choices.

Stage 3 — Media and event operations: connect country channels, live markers, ticker, headline selection, joint broadcasts, press desk, custom directives, council, intelligence and organiser controls. Test the media failure path separately from gameplay.

Stage 4 — Full rehearsal: complete replay, exports, judging, appeals, accessibility and recovery tests. Run the actual event flow with realistic staffing and connectivity. Every accepted feature must pass its release check; staged development does not mean deleting it from the agreed scope.

Open settings to resolve before production

- Number of cabinets, cabinet size, playable countries, bot count and public viewers.
- Final event duration, active ticks, round structure and scheduled standings releases.
- Country-specific scenario profiles, action multipliers, targets and crisis exposures.
- Whether delegates use optional read-only news access on personal devices.
- Venue internet and audio arrangement, plus simultaneous broadcast capacity.
- Recording choice, audience access and retention period.
- Final directive-review staffing, major-action threshold and escalation ownership.
- Scope of conflict scenarios; baseline remains abstract defensive and diplomatic play.
- Final hosting/media architecture and budget after technical validation.

These are configuration and implementation decisions, not missing agreed features. Coding can begin against a small, complete fictional scenario. An official event remains blocked until section 40 gates pass; missing rule values must fail validation rather than acquire developer-invented defaults.

Release gates: the economy cannot create or lose resources without a ledger reason; all accepted agreements resolve consistently; score components are explainable; private information stays private; participants can recover from disconnection; staff can process directives at the promised rate; the venue can support media; and a complete rehearsal finishes without unresolved critical defects.

Do not add more feature categories until the accepted systems are playable together. New requests should identify what participant decision they improve and what complexity they introduce.

[[PAGE]]
# 30. Coverage and publication checklist

All discussed requirements have a home in the specification:

- Shared country screen, cabinet portfolios and one connected world: sections 1–3; S01–S08.
- Plague Inc.-inspired map, development and spending decisions: sections 5–6; S05 and S09–S14.
- Human and autonomous bot countries: section 12; S06 and A03.
- Budgets, regions, public opinion, economy and supply chains: sections 3–6 and 9; S07–S14.
- Private diplomacy, peace treaties, alliances, counteroffers and deadlines: sections 7–8; S15–S18.
- Intelligence, public/private knowledge and research: sections 6 and 8; S12 and S20.
- Crises, preparation, recovery and controlled pacing: sections 9 and 15; S04, S21 and A04.
- National news channels, camera speeches, optional map playback, major headline and ticker: section 10; S23–S28 and A05/A07.
- Active press, interviews, joint addresses and promises: sections 10–11; S24–S28.
- Custom directives with consistent review: section 11; S22 and A06.
- Citizen reports and visible map consequences: sections 3 and 9; S05/S08.
- Decision previews and meaningful minister work: sections 1 and 16; S04 and all action forms.
- Shared goals and international projects: sections 8 and 11; S18/S19.
- Balanced scoring, starting-position fairness and anti-exploit rules: sections 12–14; S30 and A08–A10.
- Final replay, decision records and debrief: sections 14–15; S29/S31.
- Organiser interventions, moderation, recovery and audit: sections 14 and 25–27.

Before issuing the participant rulebook, replace pilot settings with the tested configuration, attach each country's official profile and publish the action catalogue, score targets, event timetable and appeal contacts. Freeze the rules version before competition. Keep operationally secret event triggers in a separate organiser scenario file; publish their governing mechanics without revealing surprise timings.

This master document intentionally includes both public rules and design/operational material. A participant edition should omit private scenario triggers and administrator procedures while retaining every rule that affects participant choices or scoring.

Definition of ready: every required screen works through its success and failure paths, every resource consequence has an explanation, every cabinet can contribute through all portfolios, and the full event can be paused, restored and completed fairly.

[[PAGE]]
# 31. Audit findings and revision status

Revision 1.0 was a feature-complete design outline, but it was not a sufficiently precise contract for the simulation engine. This audit found genuine ambiguities and exploits. Revision 1.1 changes the relevant original passages and adds exact contracts below. These are proposed design decisions, not evidence that an implementation has passed testing.

Findings corrected in the specification

- Economy: production used funding determined later in the tick. Funding now precedes production; revenue uses opening values and power uses opening fuel.
- Commitments: acceptance and resource reservation could be separate. Final acceptance, reservations and obligations now commit atomically.
- Projects: cancellation, recurring funding, upkeep and slot occupation were ambiguous. Upfront inputs are consumed at start; paused work keeps its slot; unfunded assets become inactive.
- Scoring: avoiding all obligations earned 50 while small successful obligations could earn less. Zero obligations now earns zero; value-based formulas make splitting ineffective.
- Needs: rationing could reduce scoring denominators. Fixed essential needs govern welfare, shortage triggers and reserve coverage.
- Credit: circular aid, repeated promises, token treaties and split deliveries had only verbal prohibitions. Credit now requires finite verified demand and unique contribution attribution.
- Trade: partial loss, escrow, capacity allocation and force majeure lacked settlement rules. Sections 33 and 35 define conservation, deadlines and refunds.
- Time: bot replies, expiry, pauses and broadcast cooldowns were under-specified. Simulation time and media wall time now have separate contracts.
- Authority: shared accounts, stale sessions, attachments, exports and recording URLs needed explicit server checks. Section 38 defines these boundaries.
- Closure: post-event loans, unfinished projects, appeals and restores could alter results inconsistently. Sections 33 and 39 define liabilities, freeze and audit recovery.

Limits of this audit

No document review can prove that a multiplayer game has no loopholes. The revised contracts close the identified design gaps. Balance still requires adversarial playtests, and concurrency, security, media capacity and restoration must be tested against the actual implementation.

Sections 32–39 are normative implementation details. Original sections retain participant explanations. A new contradiction is a validation/review failure, not permission to pick whichever rule is convenient. Section 40 lists the remaining concrete release gates.

[[PAGE]]
# 32. Exact clock and economic settlement

Let k be the last committed tick. A command received before the server closes the next cutoff is eligible for k+1; later commands target k+2. A transaction that loses the cutoff race retries against the next epoch and returns its new effective tick. Never backdate it. A proposal expiring at tick e accepts signatures only before the cutoff for e. Tick deadlines are inclusive for deliveries due at that tick; expiry precedes new acceptance, not already accepted obligations.

Practice, Running, Paused, Closing and Closed are event states. Paused permits drafts, messages and media, but blocks economic acceptance, spending, voting changes and directive scheduling. On resume, remaining active time is preserved. Closing runs the final eligible tick, then blocks new economic commands. Every screen shows event state and effective tick.

Tick settlement details

- Apply scheduled policies/events in stored sequence; complete work earned in prior ticks. If an event blocks a completion prerequisite, keep work earned and wait. Publish deterministic precedence in the scenario.
- Revenue uses opening employment and opening electricity fulfilment with the newly effective tax rate. Tick zero must provide both. Loans accepted previously credit at this stage, before spending; no receipt spends an uncredited loan.
- Deduct due debt from unreserved cash. Allocate the remainder by the saved spending priority to service requirements, production operations, asset upkeep and construction work. Ties use stable item IDs. Partial service funding uses its ratio; indivisible operations require full funding or receive none. Unused allocation stays cash.
- Start eligible projects and consume their reserved upfront inputs. Allocate unreserved opening fuel to generation, then other fuel uses by published priority. Deliveries and production this tick cannot retrospectively supply generation. Electricity goes to configured priority groups, proportionally within each group.
- Produce with current paid operations, assigned power and crisis modifiers. Apply deliveries before dispatch, then domestic allocation; consume each RU only once. Earn a work unit at tick end only for an active, fully funded construction interval.

Instant onset damage uses protection active in the opening snapshot; ongoing modifiers use currently funded protection. New protection cannot undo earlier onset damage.

New assets require upkeep immediately on completion. Zero required funding gives a funding multiplier of 1. Zero operational power demand gives a production power multiplier of 1. Zero essential demand is omitted from welfare averages, not awarded 100. A population-bearing region with no essential needs fails validation. Tax lock beginning at tick t permits the next change at t+3.

[[PAGE]]
# 33. Ledgers, reservations and debt

BU and RU are integer hundredths. Reject negative, non-finite or over-limit input and excess decimal precision. Calculate ratios with exact decimals/rationals; carry fractional production and interest remainders by country/resource or loan until a whole hundredth accrues. Never round each split order upward. Display rounding never changes settlement or ranking.

Cash has distinct locations: country treasury, treaty escrow, project escrow, lender and system source/sink accounts. Available cash equals treasury less local reservations. Moving cash into escrow subtracts treasury; do not also retain a local reservation for it. Every debit has a matching credit, including explicit tax sources and operating-cost sinks. Escrow is not domestic cash, cannot pay debt and earns no reserve score.

Resource reservations identify owner, purpose, quantity and unique obligation. Reserved stock remains physically at its location until dispatch/consumption; it still occupies storage and can suffer scenario damage. In-transit stock has its own location. Damage to one location is apportioned across all its lots, including reserved lots; reservation shortfalls flag the affected commitments. Reservation is not disaster insurance.

Domestic drafts reserve nothing. Unstarted project reservations expire after two eligible start ticks unless started. Accepted trade reservations survive only until the contract's dispatch/grace deadline. Long-term obligations do not reserve nonexistent future goods. All releases, refunds and consumption are idempotent ledger events.

Debt rules

Loan acceptance reserves lender funds; disbursement and creation of borrower principal occur together at the effective tick. Pilot lender stock is finite and scenario-funded. Arrears block new borrowing. Atomically validate projected principal, including pending disbursements and this request, against three times locked baseline revenue. Baseline revenue never changes when taxes change. The earliest interest charge is the tick after disbursement; principal is due six ticks after disbursement.

Pay oldest interest arrears, current interest, overdue principal, then currently due principal; ties use loan ID. Outstanding principal includes overdue principal. Arrears mark overdue principal and unpaid interest; do not duplicate principal. Unpaid interest does not compound. Early repayment reduces future interest. For fiscal scoring, debt means outstanding principal plus unpaid accrued interest; the arrears term adds the published delinquency penalty, not extra ledger debt. Refinancing obeys the same cap, lender funding and accepted schedule.

[[PAGE]]
# 34. Projects, regional allocation and stacking

A project reserves a construction slot on acceptance. It moves Scheduled → In progress → Completed, or Paused/Cancelled/Failed. An accepted project must start within two eligible ticks or expire with a refund. Pause preserves work and keeps the slot. Cancellation after start loses all upfront BU/materials and earns no salvage or partial score. Decommission removes future benefits and upkeep, with no resale refund in the pilot.

For duration d, a project starting at t earns its first unit at the end of t. Completion is at the start of t+d after d funded units. Research follows this rule: 20 BU upfront, 3 BU in each of four work intervals. Its unlock appears only on completion. Recovery funding costs 8 BU per successful interval for up to three intervals, grants two points to one named service and does not reserve a construction slot; one active recovery programme per country/service.

Domestic projects occupy construction slots. Joint projects occupy one of each partner's joint commitments, and one construction slot of the lead; the lead cannot evade that slot through a directive. If a required partner leaves, the existing withdrawal rules apply. Refunds cannot exceed that partner's unspent escrow. Ownership and each benefit are allocated once, with partner shares summing to 100%.

One instance of an upgrade per eligible facility/tier unless the catalogue sets a higher cap. Emergency logistics reduces route duration once, minimum one tick, at dispatch; no retroactive acceleration. Independent protection effects multiply remaining damage: 25% and 20% protection leave 60% damage. The same effect ID never stacks with itself. All protection combined has a pilot maximum of 80%; capacity upgrades add capacity, not protection percentages.

Domestic allocation uses ordered priority groups chosen before cutoff. Within a group, distribute by unmet essential need; ties in hundredths use rotating country/region priority. Score need is fixed by starting population and scenario-defined exogenous changes, never by a cabinet's ration setting, renaming or displacement label. Population weights remain fixed for the event.

At end of allocation, stock above capacity is lost proportionally across lots, recorded as spoilage; reservations are not exempt. A depot cancelled before completion provides no storage. Pilot holding cost is 0.01 BU per stored RU per tick, billed next tick. Unpaid holding cost spoils 10% of remaining stored stock at that next tick's end; fractional loss carries forward.

[[PAGE]]
# 35. Trade, routes and treaty enforcement

An active treaty has immutable versioned obligations; amendments affect future obligations only with every affected party's acceptance. They cannot erase past default or completed delivery. Start cannot precede the next effective tick. End-of-treaty prevents new scheduled obligations; existing shipments and unpaid obligations survive. Exit notice is one tick; outstanding amounts and agreed fees remain due.

Each shipment records dispatch deadline, arrival deadline, quantity, route, fee, unit price, risk template and unique remaining balance. Before dispatch, buyer cash enters escrow and seller stock is reserved. At dispatch, goods move to transit and buyer's transport fee is consumed. Pilot risk is seller risk: verified delivery releases payment proportionally; confirmed loss refunds only the lost portion to buyer and destroys that cargo. No new money compensates seller. Buyer-risk terms release the lost portion to seller instead and require explicit preview acceptance. Arbitrary refund percentages are unsupported.

Default route delay grace is two ticks. A closed route freezes transit progress; open ticks advance remaining travel. After grace, an undelivered shipment closes as Lost, cargo is removed and risk settlement runs once. It cannot later arrive after refund. Rerouting requires consent on added fee and deadline; it preserves elapsed work only if the route template explicitly supports it. Unfunded or impossible rerouting leaves the original contract intact.

Default force majeure requires a recorded external event causing the missed performance. It extends the affected deadline by up to two ticks once per obligation. It does not create goods, refund delivered value or exempt self-caused shortages. Unresolved claims are marked Disputed while original terms remain; final results wait for adjudication. Confirmed exemptions remove only the excused portion from on-time credit denominators and never award positive delivery credit.

Shared route capacity is RU per dispatch tick. Competing eligible quantities are allocated proportionally by country, then by obligation within country; aggregate before rounding. Use largest remainder in hundredths and rotate tied country priority by tick. Split orders receive no extra cap or priority. Unshipped quantity stays reserved through grace, then refunds and becomes a missed obligation unless excused. Route transit damage and capacity are independent fields.

World-market purchases use the same delivery engine. Aggregate each country's demand, apply its cap, allocate finite stock proportionally, reserve only filled quantities and release the remainder. No public market order is an instant stock refill. Supplier replenishment must credit a declared source ledger; circular sale/purchase cannot create stock.

[[PAGE]]
# 36. Scoring and credit eligibility

For on-time obligation credit, let D be eligible due value, F be its on-time fulfilled value and M the locked positive minimum volume. Score O = 100F/max(D,M), with 0 ≤ F ≤ D. No obligations yields zero. Splitting or merging the same value leaves O unchanged. Reliability used by bots is clamp(50 + 50(F − B)/max(D,M), 0, 100), where B is confirmed unexcused default value. Pending disputes keep reliability provisional until adjudicated.

Commercial payment and delivery obligations count for reliability/fulfilment only when matched to a finite verified need, an approved project input or a scenario-authorised reserve target. Track a unique demand claim with remaining eligible value. Payment and delivery credit are each capped at the matched claim’s reference value; inflated prices add no credit. Repeated resale, circular transfers and duplicate use of the same delivery cannot consume that claim twice. Trade outside these needs is permitted but earns no influence credit. The payer and supplier have separate obligations; neither counts the same obligation twice.

Contribution credit is for non-commercial net support to approved international goals, not ordinary paid exports. Each goal has a locked value cap and each country a positive target. Refunds and returned aid reverse contribution credit. Every resource lot/fund contribution retains attribution through intermediate recipients and transformations; a recipient cannot re-donate the same credited input for new credit. If origin cannot be verified, hold credit pending review rather than presume it is eligible.

Cooperation milestone score is 100 × verified completed weight / locked positive target weight, capped at 100. Milestones belong to approved goals, not player-created treaty counts. A single input may support its goal milestone and its contribution component as published, but cannot be credited again in a second goal. Promises, viewers, broadcasts, messages and signatures generate no direct score or automatic trust.

Crisis impact uses fixed exogenous exposure weights, a positive precomputed no-response benchmark and explicit attribution windows. Never enlarge the benchmark using damage created by a cabinet. Each region's total attributed loss per tick is at most its observed loss; attribution weights sum to at most one. Prevention retains the original exposure opportunity and can earn full impact credit. Self-created incidents earn no impact/recovery credit. Missing positive benchmark or empty target is a scenario validation error, not an automatic 100.

Final welfare and prosperity average ticks 1…T equally. Crisis and influence follow section 13a. Evaluate the welfare cap using per-region consecutive counters, then sum populations whose counters reach three. Use exact final values for ties: score, welfare, crisis, then shared rank. No rounding-based tie-break advantage.

[[PAGE]]
# 37. Council, directives and bot decisions

Council membership is locked before play. Quorum is ceil(2N/3), counting Yes, No and Abstain. A motion passes only with quorum and Yes > No; all abstentions or a tied vote fail. Each country has one vote per motion version, replaceable until cutoff. Editing a motion clears votes and starts a new deadline. A country may sponsor one open motion at a time. The pilot voting window is two ticks; accepted funding commitments are separate transactions.

Pilot council aid is awarded against verified unmet essential need. At cutoff, allocate the finite available reserve proportionally to eligible shortfall valued at locked reference prices; subtract aid already committed to that need. Equal rounding remainders rotate by country. Council reserve cannot borrow, self-approve fabricated need or create resources. Transfers settle through the same aid/shipment rules.

A directive occupies its single review slot until rejected, withdrawn, accepted or expired, including Needs clarification. A costed ruling expires after two ticks. Clarification due from the cabinet expires after two ticks; reviewer delays escalate without automatically rejecting the cabinet. An accepted directive enters the normal action validator, consumes normal slots, observes spending limits and cannot change score formulas or another country's state without an authorised effect. Major rulings require two reviewers: proposed threshold is over 25% of baseline treasury, cross-country harm or any new effect template.

Custom effects must be assembled from a whitelisted catalogue: transfer, bounded index modifier, capacity modifier, project, published information or timed policy. No arbitrary scripts, direct score grants, unlimited funds or private visibility bypass. A new effect template requires design review and tests before it is available in competitive play. Rejection cannot silently become execution.

Bots use a deterministic policy version and recorded seed. Proposed pilot order: meet due obligations; acquire essentials up to two ticks of need; restore funded services; then choose the highest-priority affordable unlocked project. They keep two ticks of essential operations cash before discretionary exports/development. Offers must pass price bounds (0.8–1.2 of reference price), actual need, surplus and route checks. Bots never pay for unsolicited free-text promises.

Competing offers are processed by need urgency, price and rotating counterparty priority, not message count. Bots run after a committed tick and cannot see queued human actions. Reply deadlines must allow the next bot pass before expiry. Council bot votes follow published goal relevance and affordability; bot votes are included in the fixed quorum denominator.

[[PAGE]]
# 38. Access, media and information boundaries

Use a cabinet identity with an event-scoped control lease, not a password that everyone in the room must share. The active lease has a monotonically increasing generation. Every mutation verifies the current generation; transfer revokes the old one atomically. Operator names remain cabinet declarations. Staff have individual identities and least-privilege roles. A stale tab, old media token or guessed object ID must not regain control.

All queries, websocket subscriptions, media tokens, attachments and exports check event and role permissions on the server. Never send private fields and merely hide them in the UI. Randomised IDs do not replace access checks. Only a party authorised to disclose an item may publish it; confidential jointly owned clauses require all affected parties' consent. Private data is excluded from public score explanations and replay snapshots too.

Treat messages, speech text, directives, filenames and bot prompts as untrusted content. Render escaped text; sanitise permitted formatting; reject active HTML and executable uploads. Uploaded files require size/type limits, malware handling, authenticated download and safe filenames. Do not fetch arbitrary participant URLs from privileged servers. Enforce rate/size limits and quotas per cabinet and event; return a retry time rather than silently dropping a valid action.

Broadcast state is Preview, Starting, Live, Reconnecting, Ended or Failed. The server grants one publishing lease per participating country across solo and joint streams. Reserve all joint leases atomically. Capacity is a configured tested limit; excess requests queue fairly with visible wait time. Every participant in a joint stream consumes its own cooldown, preventing host switching to bypass limits.

Four-minute duration uses real time, including world pauses. A broadcast may continue during a pause; cooldown advances only with simulation ticks. A stream ending after committed tick k cannot start again before tick k+2 commits. Heartbeat timeout is 15 seconds; after that show Reconnecting and remove the Live marker. A further 15 seconds closes the lease. Retry retains the original duration limit; it never resets the speech clock.

Stopping, expiry or moderation revokes media publication server-side and releases capture in the client. Viewer access is event-scoped and short-lived; copied recording links require reauthorisation. Retention deletion removes playable media, transcripts and derived thumbnails from delivery storage, while retaining minimal audit metadata. Backup expiry and deletion jobs must match the published retention policy and be tested. Public replay never restores deleted footage.

[[PAGE]]
# 39. Atomicity, incidents and final closure

Command receipts bind event, actor, control generation, request ID and canonical payload hash. Reusing a request ID with the same payload returns the original outcome; with a different payload it rejects. A timeout is Unknown until the receipt endpoint resolves it, not permission to submit a new spending command. Compare-and-swap version checks reject stale drafts and return refreshed values for preview.

Final treaty acceptance locks all affected balances, reservations, project slots and version approvals in one transaction. Use a consistent lock order; a retry preserves the same request ID. A crash cannot leave only one country charged. The tick worker has one lease per event and a unique event/tick commit constraint. Retrying a committed tick returns its saved outcome without a second tax, interest or production credit.

For a large world, compute a new version privately, then atomically publish its committed pointer. Readers never see halfway through settlement. Publish notifications through a transactional outbox after commit. Consumers deduplicate by event ID. Media/news notification failure must not roll back an already committed economy; recovery resends the missing notifications.

At final tick T, settle every obligation due through T, run consequences and record scores. Future obligations remain liabilities and are labelled Outside competitive window; they earn no early fulfilment credit. Future projects earn no completion credit. Outstanding principal, accrued interest and existing arrears remain in fiscal scoring. No end-of-event cancellation refunds can alter T. Announced grace/extensions crossing T remain outside scoring unless the published scenario explicitly scheduled them within its measurement window.

Appeals can change outcomes only through an authorised correction and recomputation. Never edit the final score number directly. Maintain provisional and certified result versions. Deadline is two active ticks from the incident's visible receipt, or 15 real minutes from provisional results; concealed incidents use a recorded reviewer finding rather than an unverifiable self-declared discovery time. Outages toll the relevant deadline.

Prefer compensating transactions for local errors. A checkpoint restore creates a new event generation, invalidates stale commands/control leases and preserves the old branch read-only. Accepted commands after the checkpoint are replayed only when validated against the recovered branch; invalidated actions are reported to their owners. Restoring money cannot retract a speech or erase knowledge participants already acquired. If that information advantage materially compromises fairness, the event lead must announce a common restart or neutralisation procedure rather than claim an invisible rollback repaired it.

[[PAGE]]
# 40. Tests and gates before competitive release

Reference arithmetic checks validate formulas and examples only. They do not test a server, database, browser or media provider. Implement these integration cases:

Required adversarial cases

- Two accepts competing for the same 100 BU cannot both reserve 60 BU; concurrent treaty acceptance either commits all parties or none.
- Retry the same project, tick and shipment callback ten times: one debit, one work unit and one delivery. Altered payload under the same request ID rejects.
- Pause exactly at cutoff; submit from a stale tab; transfer control during acceptance; restore a checkpoint with old commands queued. No backdating or unauthorised mutation occurs.
- Cancel before start versus after start; pause repeatedly; underfund upkeep; attempt duplicate upgrades. Costs, slots, work and benefits obey section 34.
- Split 10 RU into 1,000 orders; compete for scarce routes; damage reserved stock; close a route; lose half a shipment; receive a duplicate loss callback. Conservation and country caps hold.
- Fulfil no obligations, a small obligation and the same obligation split many ways. No-obligation credit is zero; split and unsplit results match.
- Re-donate the same aid through three countries; refund a donation; deliver paid goods as alleged aid; promise an already completed action. No duplicate influence or trust bonus appears.
- Ration food from 10 to 8 RU: delivering 8 is 80% essential fulfilment, never 100%. Reserved export stock cannot improve preparedness.
- With five council members, three participants miss quorum; four abstentions do not pass; three Yes and one No pass. Motion edits invalidate old votes.
- Join two broadcasts, rotate joint hosts, lose heartbeat, pause the world, disable recording and reuse a copied media URL. Leases, cooldown, consent and access remain correct.
- Read another event's country, intelligence, document, recording or private replay as each role. Hidden fields must be absent, not cosmetically hidden.

Release gates and remaining work

Engine coding may start against one complete fictional fixture. Before competitive release, supply every country profile, production/need/price table, funding requirement, policy effect, upgrade prerequisite, route fee, loss rule, goal cap, crisis benchmark and bot policy constant. The scenario validator rejects missing values, invalid ranges, circular prerequisites, impossible deadlines and non-positive scoring denominators.

Test API contracts, migrations, authentication, quotas, media and recovery. Playtest different starting profiles and strategies, achievable targets and dominant actions. Confirm timing, staffing and recording settings. All accepted features remain in scope; coding readiness is not release certification.

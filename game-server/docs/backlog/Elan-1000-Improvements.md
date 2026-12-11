# ÉLAN Crisis Command — 1,000 improvements

Prepared 9 December 2026. A product and implementation catalogue, not a claim that 1,000 changes have been implemented or are all missing.

The current game already has maps, terrain, national profiles, some matched Indian city census statistics, cabinet sessions, bots, budgets, projects, basic diplomacy, a newsroom, ticker and broadcasts. These proposals extend, harden or test those features as well as introduce genuinely new systems. Individual implementation status must be checked against the code before estimating work.

## The goal

Make a cabinet feel that it governs a country: understand a situation, negotiate a choice, allocate scarce resources, see local consequences, explain decisions publicly, and learn from the result. More panels and statistics are useful only when they support that loop.

## Important boundaries

- Real-world facts, historical observations and simulated outcomes must remain distinct.
- This is not a real-time government database or a forecasting tool. Some requested information is unavailable, incompatible or non-public.
- Regional gameplay should begin with one complete scenario and a manageable asset network. Showing every road does not require simulating traffic on every road.
- Military and nuclear features stay at strategic public-information and diplomatic levels; no real targeting or weapons-operation workflows.
- Data licensing, infrastructure costs and specialist review are dependencies, not details to postpone.
- The six tracks are workstreams, not promises to build all items in order. The next-build shortlist is the recommended starting subset, not a delivery estimate.

## Recommended delivery sequence

1. **A reliable room:** independent organiser access, controlled cabinet assignment, reliable settlement, reconnect and restore. Gate: all expected cabinets finish a rehearsal without lost or duplicated actions.
2. **A dependable atlas:** correct geographic identities, responsive map selection, usable local profiles and documented coverage. Gate: a reviewed sample spanning urban, rural, coastal and ambiguous places resolves correctly; failures remain understandable.
3. **One complete regional crisis:** connect hazard, exposed population, infrastructure, logistics, budgets and recovery. Gate: spending and local consequences reconcile, and the same seeded replay reproduces the result.
4. **A credible shared world:** richer bots, negotiations, news and resilient broadcasts. Gate: human and bot countries follow the same rules and information boundaries.
5. **An event-ready release:** fair scoring, accessibility, security review, load testing and venue rehearsal. Gate: organisers can pause, recover, adjudicate and export the complete session.

Do not add hundreds of shallow features before the first three gates work.

## Next-build shortlist — 30 items

- **#0021** Resolve game ticks on the server even when the organiser closes their browser.
- **#0022** Recover interrupted tick settlement without applying production or costs twice.
- **#0061** Create a separate organiser identity that cannot also compete as a cabinet.
- **#0062** Reserve country invitations before delegates arrive instead of allowing public claims.
- **#0064** Show who currently holds the cabinet's active session.
- **#0081** Store reporting year separately from download date for every observation.
- **#0083** Distinguish observed counts, official estimates, modelled estimates and game values.
- **#0084** Show missing values as unavailable rather than silently replacing them with zero.
- **#0093** Block city GDP values inferred merely from national GDP per capita.
- **#0101** Assign stable internal identifiers to countries, regions, districts and settlements.
- **#0105** Disambiguate repeated village names using district and administrative hierarchy.
- **#0106** Use authoritative place codes where available instead of name-only matching.
- **#0109** Handle states split after a census through explicit historical crosswalks.
- **#0115** Preserve islands and enclaves when simplifying administrative polygons.
- **#0121** Make every rendered settlement label consistently selectable in both map renderers.
- **#0123** Keep the city panel synchronised when the user changes map rendering mode.
- **#0151** Reveal road hierarchy progressively instead of drawing every road at every scale.
- **#0152** Display railways, ports and airports as transport networks rather than isolated icons.
- **#0161** Put population, administrative identity and reference year above technical metadata.
- **#0171** Include official municipal area before calculating population density.
- **#0182** Import India's official village-level census records with their stable codes.
- **#0241** Introduce separate revenue categories instead of one universal tax slider.
- **#0243** Give tax administration a collection-efficiency constraint.
- **#0301** Make deliveries travel through defined transport links with finite capacity.
- **#0321** Separate installed generation capacity from electricity actually produced.
- **#0481** Attach each crisis to a defined location or affected polygon.
- **#0482** Separate hazard intensity, exposed population and vulnerability in impact calculations.
- **#0484** Show forecast uncertainty before an event rather than exact guaranteed damage.
- **#0861** Test complete room creation, cabinet assignment and first-tick flows end to end.
- **#0961** Rehearse the complete event using the same laptops and network planned for competition.

## Reference basis

The catalogue is primarily original product-design proposals grounded in the current repository's RELEASE_STATUS, AUDITED_SPEC and CITY-PROFILES-RELEASE documents. The following official references support specific design principles; they do not validate all 1,000 proposed mechanics or supply complete worldwide data.

- [World Bank metadata API](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886695-metadata-api-queries): retain definitions, methodology, source and periodicity with observations.
- [World Bank sources and methods](https://datatopics.worldbank.org/world-development-indicators/sources-and-methods.html): account for limits on comparability and coverage.
- [Census of India Population Finder 2011](https://censusindia.gov.in/census.website/data/population-finder): a potential official route for deeper town/village-level public aggregate data. This catalogue does not claim that this expansion is already imported.
- [WHO Health Emergency and Disaster Risk Management Framework](https://www.who.int/publications/i/item/9789241516181): consider preparedness, response, recovery and continuity of health services.
- [W3C WCAG 2.2](https://www.w3.org/TR/wcag/): accessibility requirements should shape interaction design, including controls for moving information.

## Full catalogue

### 01 · Product rules and meaningful realism

Track: Foundation

1. Give each cabinet a clear daily brief: situation, choices, deadlines and consequences.
2. Define what one simulation tick represents before calibrating any economic effect.
3. Separate published country facts from scenario starting resources throughout the interface.
4. Show why a decision matters before showing its advanced configuration.
5. Make every major policy exchange one benefit for a visible cost or risk.
6. Give small countries useful diplomatic and logistical roles beyond competing on GDP.
7. Preserve recovery options so one early mistake does not eliminate a cabinet.
8. Replace arbitrary upgrade points with explainable administrative, financial and physical constraints.
9. Publish which planned rulebook mechanics actually work in the current release.
10. Require a playable decision loop before adding another decorative dashboard.
11. Provide beginner, standard and advanced rule presets sharing one underlying model.
12. Choose one authoritative economic model instead of inconsistent screen-specific calculations.
13. Make public, cabinet-private and organiser-only information visually distinguishable.
14. Explain whether an outcome is deterministic, probabilistic or organiser-adjudicated.
15. Separate competitive results from educational learning and teamwork awards.
16. Use realistic geography without claiming that fictional crises describe current events.
17. Make preparation valuable even when a crisis never materialises.
18. Offer useful decisions during peaceful periods, not only emergency spending.
19. Publish a short list of simplifications so players understand the model's limits.
20. Define measurable release gates instead of calling a build complete because it looks polished.

### 02 · Reliability and failure recovery

Track: Foundation

21. Resolve game ticks on the server even when the organiser closes their browser.
22. Recover interrupted tick settlement without applying production or costs twice.
23. Show the exact last successfully synchronised game time on every cabinet screen.
24. Preserve unsent policy drafts through refreshes and temporary disconnections.
25. Distinguish action submission, server acceptance and final settlement in receipts.
26. Give failed actions a specific reason and a safe next step.
27. Test rapid repeated clicks against the existing idempotency protections.
28. Explain stale-state conflicts while retaining the player's original intended values.
29. Prevent delayed responses from replacing newer country or city selections.
30. Keep a usable interface when map, data or media providers fail independently.
31. Offer a resumable reconnect screen rather than resetting the player's workspace.
32. Detect corrupted local saves before overwriting the last usable copy.
33. Maintain a rotating set of recoverable local save checkpoints.
34. Validate save compatibility before importing files from older releases.
35. Display a readable recovery reference when an unexpected error occurs.
36. Capture diagnostic reports without including cabinet passwords or private messages.
37. Provide retry controls only where repeating the operation is actually safe.
38. Handle browser storage exhaustion without pretending the game was saved.
39. Restore the selected screen and map view after a recoverable application error.
40. Run a real backup-and-restore drill before declaring an event build ready.

### 03 · Opening, installation and distribution

Track: Foundation

41. Keep double-click local practice as a fully tested release target.
42. Offer a signed desktop launcher only after packaging and trust requirements are solved.
43. Bundle essential interface assets so the start screen needs no network connection.
44. Explain map internet requirements before a player starts an offline session.
45. Provide a visible version number and release date inside the game.
46. Show whether the player opened practice mode or a shared multiplayer room.
47. Give the ZIP one obvious START HERE document with mode-specific instructions.
48. Generate the portable file and server source from the same tested commit.
49. Include a checksum manifest so organisers can verify identical event copies.
50. Add a preflight screen checking storage, network, graphics and microphone availability.
51. Make microphone and camera checks optional until broadcasting is requested.
52. Offer an installation-free demonstration room with disposable progress.
53. Provide a local-network host package for venues with unreliable internet.
54. Explain which local-network features still need secure browser contexts.
55. Bundle a sample scenario that launches without accounts or configuration.
56. Check dependency versions during packaging and retain the exact lockfile.
57. Generate a software-license inventory for every distributed package.
58. Offer a clean reset that requires confirmation and preserves exported saves.
59. Make upgrades preserve compatible saved games and document incompatible changes.
60. Include a deployment health check proving the backend works after GitHub deployment.

### 04 · Cabinet sessions and shared rooms

Track: Foundation

61. Create a separate organiser identity that cannot also compete as a cabinet.
62. Reserve country invitations before delegates arrive instead of allowing public claims.
63. Support controlled cabinet-device handoff without losing pending decisions.
64. Show who currently holds the cabinet's active session.
65. Provide a documented password-recovery process managed by the organiser.
66. Make session expiry predictable and warn before a cabinet loses access.
67. Show country ownership and session status in the organiser room overview.
68. Allow a read-only spectator screen without exposing cabinet secrets.
69. Keep minister participation labels distinct from authenticated individual signatures.
70. Provide a shared cabinet scratchpad attached to the country's session.
71. Let cabinets record internal approval notes before submitting major decisions.
72. Require explicit confirmation when an action spends a large share of reserves.
73. Notify the previous device when its cabinet session has been transferred.
74. Offer a projector mode that never displays private cabinet information.
75. Provide a late-arrival briefing summarising changes since the cabinet last joined.
76. Handle a dropped cabinet through a published pause or caretaker policy.
77. Test concurrent submissions from every expected cabinet, not just two browsers.
78. Freeze room membership when a scored round starts unless organisers approve changes.
79. Keep practice credentials separate from competition credentials.
80. Provide a room-closing flow that exports results before ending access.

### 05 · Trustworthy statistics and provenance

Track: Foundation

81. Store reporting year separately from download date for every observation.
82. Attach geographic scope, units and methodology to every statistical field.
83. Distinguish observed counts, official estimates, modelled estimates and game values.
84. Show missing values as unavailable rather than silently replacing them with zero.
85. Retain original source files so imported figures can be audited.
86. Reject suspicious unit changes during data ingestion.
87. Record whether population refers to a city, municipality or metropolitan area.
88. Make conflicting source observations visible to data reviewers before publication.
89. Freeze the reference-data version for the duration of a competition.
90. Offer an explicit preview of data changes before updating an existing scenario.
91. Keep historical observations instead of overwriting them with the newest figure.
92. Use weighted aggregation where a rate cannot meaningfully be summed.
93. Block city GDP values inferred merely from national GDP per capita.
94. Explain rounding rules consistently across cards, exports and charts.
95. Track source revisions that change an already published observation.
96. Add data-quality flags for incomplete geographic or demographic coverage.
97. Keep attribution accessible without filling the main gameplay panel with technical notes.
98. Check dataset licenses before redistributing bulk geographic or statistical files.
99. Separate factual corrections from changes to simulation balance.
100. Provide a data-coverage matrix showing available indicators by country and geographic level.

### 06 · Geographic identity and boundary matching

Track: Foundation

101. Assign stable internal identifiers to countries, regions, districts and settlements.
102. Keep place names separate from identifiers so renaming does not break saves.
103. Maintain reviewed aliases for historic and locally used city names.
104. Support local-script search alongside English transliterations.
105. Disambiguate repeated village names using district and administrative hierarchy.
106. Use authoritative place codes where available instead of name-only matching.
107. Version administrative boundaries and their effective dates.
108. Represent municipality mergers without combining incompatible historical statistics.
109. Handle states split after a census through explicit historical crosswalks.
110. Distinguish urban agglomerations from municipal corporations in selection menus.
111. Keep census outgrowths and partial records separate unless an official aggregate exists.
112. Allow users to inspect which statistical boundary was matched to a map label.
113. Resolve coastal settlement ownership without assuming the selected cabinet owns it.
114. Handle international-date-line crossings in map bounds and polygon selection.
115. Preserve islands and enclaves when simplifying administrative polygons.
116. Show disputed boundaries neutrally with source-specific notes in the details panel.
117. Detect duplicate place records before they inflate a directory or total.
118. Store settlement reference points separately from administrative boundary polygons.
119. Validate that a place's parent region is geographically plausible.
120. Provide a reviewed correction workflow for incorrect place-to-record matches.

### 07 · Map selection and navigation

Track: Map and data

121. Make every rendered settlement label consistently selectable in both map renderers.
122. Provide a visible selected boundary rather than only a small point marker.
123. Keep the city panel synchronised when the user changes map rendering mode.
124. Add a back stack for previously inspected places without resetting map position.
125. Fit selected regions intelligently while retaining access to distant islands.
126. Offer a separate mainland focus when a region's outlying islands dominate its extent.
127. Make mouse-wheel zoom predictable and preserve keyboard zoom controls.
128. Provide a clear reset-bearing button after rotating the map.
129. Keep labels readable without revealing every administrative name at world zoom.
130. Let users choose whether clicking empty land selects its region or clears selection.
131. Add a searchable layer panel with explanations of each overlay.
132. Remember each cabinet's map preferences without changing other cabinets' settings.
133. Provide bookmarks for important cities, facilities and crisis locations.
134. Offer a compact scale and distance tool that states its units.
135. Allow side-by-side comparison of two locations without losing the original selection.
136. Show selection breadcrumbs from country down to the available local level.
137. Keep map controls clear of broadcast markers and crisis badges.
138. Offer a full-screen map that retains essential cabinet status and alerts.
139. Provide a keyboard-accessible place directory equivalent to clicking the map.
140. Test selection near tile edges, coasts and overlapping labels across zoom levels.

### 08 · Terrain, visual geography and map performance

Track: Map and data

141. Use measured elevation to shape terrain rather than decorative mountain symbols.
142. Display the terrain elevation source and resolution in optional map details.
143. Keep a reliable shaded-relief fallback when the browser cannot render 3D.
144. Offer terrain exaggeration controls while making the true-scale setting obvious.
145. Use hillshade lighting that does not obscure roads or settlement labels.
146. Add optional satellite imagery only with a licensed, sustainable provider.
147. Distinguish satellite acquisition dates from live-world imagery.
148. Add contours at appropriate zoom levels for understanding slope and valleys.
149. Show river flow direction where a defensible hydrological dataset supports it.
150. Differentiate permanent water, reservoirs and seasonal water bodies.
151. Reveal road hierarchy progressively instead of drawing every road at every scale.
152. Display railways, ports and airports as transport networks rather than isolated icons.
153. Use level-of-detail budgets to keep terrain smooth on ordinary school laptops.
154. Bound tile caches so long sessions do not consume unlimited memory.
155. Cancel obsolete map requests when users rapidly change locations.
156. Monitor map frame time and offer an automatic lower-detail mode.
157. Avoid reinitialising the renderer whenever a cabinet metric changes.
158. Make map-provider failure messages actionable without requesting browser-security changes.
159. Cache permitted map resources according to the provider's actual usage policy.
160. Benchmark a fixed map journey on low, medium and high capability devices.

### 09 · City profiles worth opening

Track: Map and data

161. Put population, administrative identity and reference year above technical metadata.
162. Show the matched census boundary name beside the headline population.
163. Add a city profile completeness indicator rather than implying all fields exist.
164. Provide population history only when comparable geographic definitions are available.
165. Display households and average household size from compatible observations.
166. Present children, working-age residents and older adults using sourced local age bands.
167. Show male and female counts with clear dataset definitions and coverage limits.
168. Calculate literacy using the correct eligible-age denominator.
169. Distinguish workforce participation from unemployment in city employment panels.
170. Add sector employment composition where local statistical sources support it.
171. Include official municipal area before calculating population density.
172. Show access to water, sanitation and electricity where local observations exist.
173. Add a transport-access summary based on mapped networks, not invented rankings.
174. Separate facility counts from their verified operational capacity.
175. Show the city's current simulated crisis exposure apart from historical census facts.
176. Offer comparison with another city using matching years and definitions.
177. Link the city to relevant cabinet decisions and ongoing local projects.
178. Include a brief explanation of the city's strategic role within the scenario.
179. Let users export a city briefing with its sources and dates attached.
180. Give unmatched cities a useful geographic brief and a precise data-coverage explanation.

### 10 · States, districts, towns and villages

Track: Map and data

181. Build a navigable administrative directory for every playable country's available levels.
182. Import India's official village-level census records with their stable codes.
183. Keep village records distinct from nearby towns with similar names.
184. Offer district profiles between state and settlement levels where the hierarchy exists.
185. Display region-level population totals only from compatible official aggregates.
186. Show rural versus urban population shares at the appropriate administrative level.
187. Provide a searchable list of settlements within the selected region.
188. Allow filtering that directory by population size and available indicators.
189. Show census-era and current administrative parents when they differ.
190. Add a village service-access panel where official aggregate data exists.
191. Distinguish mapped roads from verified all-weather road access.
192. Make district headquarters and administrative centres easy to locate.
193. Provide a region comparison view for service gaps and scenario vulnerabilities.
194. Show a selected region's ongoing projects and resource requests together.
195. Support regional delegation of response tasks within the game's authority model.
196. Avoid exposing identifiable household or citizen records in local profiles.
197. Allow local data corrections to be submitted for organiser review.
198. List uncovered villages explicitly rather than presenting incomplete directories as exhaustive.
199. Expand subnational coverage country by country with documented acceptance criteria.
200. Test rural place selection as thoroughly as major capital-city selection.

### 11 · Population and demographic change

Track: Simulation

201. Model births and deaths over an explicitly defined simulation time horizon.
202. Represent migration between regions without creating or deleting people accidentally.
203. Separate temporary displacement from permanent migration.
204. Use demographic cohorts that can age consistently between simulation periods.
205. Define generation birth-year ranges before displaying Gen Z or millennial totals.
206. Avoid projecting old census cohorts forward without mortality and migration assumptions.
207. Show dependency ratios with their chosen age definitions.
208. Model demand for schools from child cohorts rather than total population alone.
209. Model elder-care demand from older cohorts and service availability.
210. Represent labour-force eligibility separately from employment status.
211. Allow migration to respond gradually to jobs, housing and safety conditions.
212. Include return migration when recovery restores livelihoods.
213. Track household formation separately from simple population growth.
214. Model urbanisation as a capacity challenge rather than an automatic benefit.
215. Let regional population change alter local service demand over time.
216. Represent demographic uncertainty with scenario ranges instead of false precision.
217. Keep demographic assumptions identical for human and bot countries.
218. Provide an ageing-population scenario with fiscal and care trade-offs.
219. Provide a youth-employment scenario without equating youth with instability.
220. Explain which demographic changes could plausibly occur during the event's simulated duration.

### 12 · A coherent economic model

Track: Simulation

221. Separate economic output from money available to government.
222. Derive tax revenue from a defined tax base rather than nominal GDP alone.
223. Represent household consumption, investment, public spending and trade consistently.
224. Use sector production limits so spending cannot instantly create unlimited output.
225. Show inflation-adjusted growth separately from nominal growth.
226. Model productivity improvements with implementation delays.
227. Give damaged infrastructure measurable effects on relevant economic sectors.
228. Distinguish national income from cash held by the treasury.
229. Track recurring obligations separately from one-time policy costs.
230. Model confidence effects with bounded, documented relationships.
231. Include supply constraints when stimulus increases demand.
232. Prevent the same infrastructure gain being counted multiple times in output.
233. Provide a readable breakdown of why GDP changed this tick.
234. Allow economic recovery to lag behind physical reconstruction.
235. Represent informal economic activity only with clear assumptions.
236. Use scenario calibration ranges rather than claiming predictive economic accuracy.
237. Make economic sensitivity parameters configurable before an event begins.
238. Show the largest contributors to prosperity changes.
239. Test recession and recovery scenarios for runaway positive-feedback loops.
240. Publish a worked example connecting a cabinet decision to economic settlement.

### 13 · Taxation, budgets and public finance

Track: Simulation

241. Introduce separate revenue categories instead of one universal tax slider.
242. Show the estimated burden of tax changes on different household income groups.
243. Give tax administration a collection-efficiency constraint.
244. Model compliance improvements separately from raising tax rates.
245. Add spending commitments that continue beyond the current tick.
246. Distinguish appropriated funds from money actually disbursed.
247. Allow contingency reserves to cover unexpected crises.
248. Show the budget impact of subsidies before approval.
249. Let broad subsidies compete with targeted assistance for limited funds.
250. Track maintenance spending separately from new construction.
251. Warn when operating costs make a proposed project unaffordable later.
252. Include intergovernmental transfers in regional funding decisions.
253. Make emergency appropriations time-limited and auditable.
254. Show a budget variance report after every settlement.
255. Prevent double allocation of funds committed to trade or construction.
256. Add spending reviews that save money only after implementation costs.
257. Model delayed procurement rather than instant conversion of budgets into services.
258. Represent arrears explicitly when obligations cannot be paid.
259. Offer a medium-term budget projection with declared assumptions.
260. Show which services are affected when a cabinet reduces a budget line.

### 14 · Debt, currency and financial stability

Track: Expansion

261. Track debt principal, interest, maturity and currency separately.
262. Distinguish refinancing from paying down outstanding debt.
263. Expose the repayment calendar before a new loan is accepted.
264. Give borrowing costs scenario-defined risk factors rather than arbitrary penalties.
265. Model foreign-currency debt exposure when exchange rates change.
266. Separate currency depreciation from domestic inflation.
267. Represent reserves as a stock with explicit sources and uses.
268. Include debt restructuring negotiations as a recovery path.
269. Make default consequences graduated instead of instantly ending the game.
270. Add lender conditions that can be negotiated and monitored.
271. Offer fixed-rate and variable-rate instruments in advanced scenarios.
272. Show debt-service pressure relative to government revenue.
273. Represent contingent liabilities from guarantees and public enterprises.
274. Add a banking-stress scenario using aggregate institutions, not real account data.
275. Allow deposit-support policies with visible fiscal and confidence trade-offs.
276. Model liquidity shortages separately from long-term insolvency.
277. Represent remittance disruptions where relevant to the scenario.
278. Let exchange-rate regimes be chosen before advanced play begins.
279. Show uncertainty in financial projections rather than guaranteed future rates.
280. Test debt loops so repeated borrowing cannot generate risk-free infinite resources.

### 15 · International trade and resource markets

Track: Simulation

281. Price trade offers using scarcity and transport conditions within the scenario.
282. Distinguish export capacity from resources merely held in reserve.
283. Add import dependency indicators for essential goods.
284. Support partial fulfilment with agreed payment and refund rules.
285. Allow contracts to specify delivery windows rather than one arbitrary tick.
286. Represent quality or specification differences for selected resource categories.
287. Add transparent customs delays where the scenario requires them.
288. Make tariffs affect landed cost rather than instantly creating wealth.
289. Offer long-term supply contracts with volume commitments.
290. Track supplier concentration and the benefits of diversification.
291. Allow strategic stockpiling with storage and opportunity costs.
292. Include export restrictions with domestic and diplomatic consequences.
293. Represent trade disputes through a defined negotiation and adjudication process.
294. Show which industries depend on each imported input.
295. Publish market-wide shortages without revealing another cabinet's private orders.
296. Give sanctions exemptions explicit humanitarian scope in relevant scenarios.
297. Model substitution when one imported resource becomes unavailable.
298. Prevent circular trades from manufacturing artificial profit or score.
299. Record beneficial ownership of shared shipments within the game ledger.
300. Provide a trade balance report that reconciles with settled contracts.

### 16 · Freight, routes and logistics

Track: Simulation

301. Make deliveries travel through defined transport links with finite capacity.
302. Calculate arrival windows from scenario travel times rather than instant transfer.
303. Show alternative routes when a road, rail corridor or port is disrupted.
304. Represent port loading and unloading queues.
305. Give warehouses storage limits and handling capacity.
306. Distinguish refrigerated cargo from ordinary freight.
307. Account for spoilage during delayed food and medicine shipments.
308. Add fuel consumption to transport operations.
309. Let weather affect route reliability without guaranteeing a fixed delay.
310. Model border crossings as separate bottlenecks from road distance.
311. Reserve transport capacity when a shipment is confirmed.
312. Allow consolidated shipments to trade speed for efficiency.
313. Show cargo status as booked, loading, travelling, delayed and delivered.
314. Handle split shipments without duplicating cargo quantities.
315. Include insurance contracts with specified covered risks.
316. Allow humanitarian corridors with agreed access conditions.
317. Track last-mile delivery separately from arrival at a national port.
318. Provide route-impact previews for infrastructure repair decisions.
319. Make logistics upgrades benefit actual bottlenecks rather than every shipment equally.
320. Test interrupted delivery settlement so goods never disappear without a recorded cause.

### 17 · Electricity and energy security

Track: Simulation

321. Separate installed generation capacity from electricity actually produced.
322. Represent demand peaks rather than using only average consumption.
323. Model transmission constraints between regions.
324. Show the energy mix and dependence on imported fuels.
325. Add generator maintenance outages with advance scheduling.
326. Let renewable output vary with scenario weather assumptions.
327. Include storage charging losses and finite discharge capacity.
328. Distinguish fuel reserves from electricity reserves.
329. Make load shedding prioritise services through explicit cabinet decisions.
330. Show backup power duration for critical simulated facilities.
331. Represent electricity affordability separately from physical supply.
332. Add grid restoration sequencing after a major outage.
333. Let demand-efficiency programmes reduce consumption gradually.
334. Include connection delays when new generation is built.
335. Model fuel procurement and delivery before thermal production can increase.
336. Represent hydropower constraints during drought.
337. Offer regional electricity-sharing agreements with capacity limits.
338. Show emissions trade-offs for emergency energy choices.
339. Prevent counting the same stored energy as both reserve and current generation.
340. Provide an energy-balance diagram reconciling generation, imports, losses and demand.

### 18 · Water, sanitation and river systems

Track: Simulation

341. Track reservoir storage separately from daily water availability.
342. Represent competing household, agricultural and industrial water demands.
343. Model upstream withdrawals and downstream availability in shared basins.
344. Include seasonal inflows rather than constant water production.
345. Distinguish drinking-water treatment capacity from raw water volume.
346. Add leakage reduction as a gradual infrastructure investment.
347. Show regions dependent on groundwater with explicit scenario assumptions.
348. Model aquifer depletion over appropriate long simulation periods.
349. Include water-quality incidents without fabricating real contamination reports.
350. Let drought restrictions target uses with different social and economic costs.
351. Represent sanitation failures as service risks distinct from water shortages.
352. Add pumping-power dependencies during electrical outages.
353. Offer interregional water allocation negotiations.
354. Show desalination costs, energy demand and construction delay.
355. Track emergency potable-water distribution capacity.
356. Include wastewater treatment and reuse projects.
357. Let flood-control operations balance downstream protection and stored supply.
358. Make water-sharing treaties specify monitoring and drought exceptions.
359. Show estimated days of drinking-water cover during a shortage.
360. Test basin accounting so upstream and downstream models conserve available water.

### 19 · Agriculture and food systems

Track: Simulation

361. Use regional crop calendars rather than identical national production every tick.
362. Separate planted area, yield assumptions and harvested output.
363. Model irrigation access as a constraint on selected crops.
364. Include fertiliser availability without turning inputs into guaranteed yield bonuses.
365. Represent storage losses and cold-chain coverage.
366. Distinguish staple food availability from dietary diversity.
367. Allow emergency food imports to compete for freight capacity.
368. Track food reserves by shelf life and replenishment schedule.
369. Show household food affordability alongside national stock totals.
370. Model producer price changes separately from consumer retail prices.
371. Represent rural transport disruption during harvest periods.
372. Add crop-diversification choices with transition costs.
373. Include livestock feed demand where relevant to a scenario.
374. Make agricultural insurance cover specified hazards rather than every bad outcome.
375. Offer targeted food support with delivery-capacity limits.
376. Let drought preparedness improve resilience without eliminating weather risk.
377. Represent fisheries and coastal livelihoods in appropriate country scenarios.
378. Include food-safety recalls with traceable affected batches.
379. Show dependence on imported seed, feed or fertiliser as distinct exposures.
380. Keep agricultural projections labelled as simulation outputs, not farming advice.

### 20 · Health systems and public health

Track: Simulation

381. Separate hospitals, staffed beds and usable emergency capacity.
382. Model staff shortages independently from buildings and equipment.
383. Track essential medicine stocks and expiry dates.
384. Include cold-chain requirements for temperature-sensitive supplies.
385. Represent routine care disruption during major emergencies.
386. Show geographic access to care rather than only national bed totals.
387. Add ambulance and patient-transfer constraints at an aggregate level.
388. Model temporary field facilities with setup time and operating requirements.
389. Include oxygen, power and water dependencies for hospital operations.
390. Allow mutual aid for medical teams with deployment delays.
391. Represent surveillance quality as an uncertainty factor in outbreak reports.
392. Use fictional or historical outbreak scenarios with clearly stated parameters.
393. Model prevention and public communication alongside emergency treatment.
394. Include mental-health support during prolonged recovery.
395. Track maternal and child service continuity as aggregate outcomes.
396. Let supply procurement require both funding and delivery capacity.
397. Distinguish confirmed observations from estimated public-health burden.
398. Show vulnerable populations' access barriers without exposing personal health information.
399. Provide health-system recovery objectives after the immediate crisis ends.
400. Have domain reviewers check health scenarios before classroom competition use.

### 21 · Education, skills and employment

Track: Expansion

401. Track school places separately from enrolment and attendance.
402. Represent teacher availability as a constraint on education expansion.
403. Let disasters interrupt schooling with longer-term scenario consequences.
404. Add temporary learning facilities during displacement.
405. Show regional differences in school access where data supports them.
406. Model vocational training with completion delays and limited places.
407. Match training programmes to simulated labour demand.
408. Separate job vacancies from unemployed workers.
409. Represent skills mismatch instead of treating all workers as interchangeable.
410. Include childcare availability as a workforce participation constraint.
411. Model retraining costs during industrial transitions.
412. Add public-works employment with finite supervision capacity.
413. Show differences between short-term job creation and durable productivity gains.
414. Include university research partnerships with delayed benefits.
415. Allow cross-border qualification recognition agreements in advanced scenarios.
416. Represent worker mobility costs between regions.
417. Track labour-force exits separately from successful employment placement.
418. Include worker safety and service continuity in industrial policy choices.
419. Model apprenticeship programmes with employer participation requirements.
420. Provide an education-to-employment dashboard explaining the lag between investment and outcomes.

### 22 · Housing and urban development

Track: Expansion

421. Track housing supply separately from population and household counts.
422. Represent rent pressure when displacement increases local demand.
423. Model temporary shelters separately from permanent housing.
424. Include construction labour and materials as housing constraints.
425. Give zoning changes implementation time and public consultation requirements.
426. Show flood or heat exposure for proposed residential developments.
427. Represent access to jobs when placing new housing projects.
428. Add affordable-housing programmes with operating and maintenance obligations.
429. Model informal settlements through aggregate service needs without stereotyping residents.
430. Include building-condition surveys before assigning retrofit priorities.
431. Let urban density affect transport demand and service delivery costs.
432. Represent vacant housing separately from habitable emergency accommodation.
433. Add neighbourhood cooling and shade projects for heat resilience.
434. Include solid-waste collection capacity in urban services.
435. Model rent assistance separately from increasing housing supply.
436. Show displacement risks caused by major redevelopment projects.
437. Require relocation plans when a scenario project removes occupied housing.
438. Track temporary accommodation duration during reconstruction.
439. Offer urban planning overlays that combine transport, services and hazard exposure.
440. Measure housing outcomes through safety and access, not construction counts alone.

### 23 · Environment and long-term resilience

Track: Expansion

441. Track air-quality exposure using appropriate monitored or scenario datasets.
442. Separate greenhouse-gas emissions from local air pollution.
443. Model restoration projects with time-dependent benefits.
444. Include wetland protection as one flood-risk reduction option.
445. Represent forest condition separately from tree-planting announcements.
446. Account for ecosystem trade-offs in large infrastructure proposals.
447. Add waste sorting and recycling capacity with realistic collection constraints.
448. Track industrial waste-management obligations in development projects.
449. Include coastal erosion scenarios with uncertain long-term projections.
450. Show heat-island exposure in urban adaptation planning.
451. Let energy efficiency reduce both operating costs and emissions.
452. Represent environmental monitoring gaps as uncertainty rather than safe conditions.
453. Add environmental impact reviews for selected major projects.
454. Model adaptation maintenance so protection does not last forever without funding.
455. Include biodiversity objectives without reducing nature to a single unexplained score.
456. Allow regional environmental cooperation across shared ecosystems.
457. Show who bears the costs and benefits of environmental restrictions.
458. Model drought-tolerant landscaping and water conservation in cities.
459. Include climate scenarios as explicit assumptions, not predictions of the event year.
460. Provide a long-term resilience report alongside short-term economic results.

### 24 · Infrastructure projects and maintenance

Track: Simulation

461. Give projects planning, procurement, construction and commissioning stages.
462. Require operating staff and funds before completed facilities become useful.
463. Distinguish repair, upgrade and replacement decisions.
464. Model construction delays from missing materials or transport disruptions.
465. Show dependencies between projects before work begins.
466. Prevent competing projects from using the same crew simultaneously.
467. Add inspection milestones that detect problems before completion.
468. Let deferred maintenance increase failure risk gradually.
469. Include cost overruns with bounded, explainable scenario causes.
470. Offer phased commissioning for projects that can deliver partial benefits.
471. Track contractor performance inside the fictional scenario.
472. Allow cancellation with transparent sunk costs and remaining obligations.
473. Make relocation and land-access issues visible in project planning.
474. Compare expected lifecycle costs rather than only purchase prices.
475. Give bridges, roads and public facilities distinct maintenance cycles.
476. Show regional beneficiaries and excluded areas for each project.
477. Allow joint financing without duplicating ownership or benefits.
478. Include spare-parts availability in equipment repair times.
479. Provide a portfolio view of overloaded construction capacity.
480. Publish completion evidence and actual spending in the national record.

### 25 · A geographically grounded crisis engine

Track: Simulation

481. Attach each crisis to a defined location or affected polygon.
482. Separate hazard intensity, exposed population and vulnerability in impact calculations.
483. Use seeded scenario randomness so disputed outcomes can be reproduced.
484. Show forecast uncertainty before an event rather than exact guaranteed damage.
485. Make preparation modify vulnerability without changing the underlying hazard arbitrarily.
486. Represent cascading failures through explicit infrastructure dependencies.
487. Allow overlapping crises to compete for finite response capacity.
488. Distinguish incident onset, escalation, containment and recovery phases.
489. Make reporting delays depend on communications and monitoring capacity.
490. Provide consistent rules for what each cabinet knows at each stage.
491. Prevent the engine from targeting a losing country merely to increase drama.
492. Let organisers preview expected severity before releasing a custom crisis.
493. Cap compound impacts so one calculation error cannot destroy an entire economy.
494. Show which assets and services contribute to projected disruption.
495. Update exposure when populations move or facilities are repaired.
496. Treat unverified reports as information to investigate, not settled game facts.
497. Include non-emergency developments that alter future crisis likelihood.
498. Track near misses and the value of successful preparedness.
499. Explain post-event outcomes through a short causal timeline.
500. Validate crisis parameters against plausible scenario ranges before publication.

### 26 · Diverse environmental disaster scenarios

Track: Expansion

501. Create river-flood scenarios shaped by basin conditions and exposed settlements.
502. Create flash-flood scenarios with short warning and local access constraints.
503. Create coastal-storm scenarios combining wind, surge and transport disruption.
504. Create heatwave scenarios stressing health, electricity and outdoor work.
505. Create drought scenarios affecting water, agriculture and hydropower together.
506. Create earthquake scenarios using building vulnerability and emergency access.
507. Create landslide scenarios linked to terrain and exposed transport corridors.
508. Create wildfire scenarios focused on evacuation, smoke and service continuity.
509. Create severe-winter scenarios with heating and freight constraints.
510. Create volcanic-ash scenarios affecting aviation and nearby communities.
511. Create dust-storm scenarios affecting visibility and public health.
512. Create urban-drainage failure scenarios during intense rainfall.
513. Create reservoir-management dilemmas involving water storage and downstream risk.
514. Create multi-country storm scenarios requiring coordinated forecasts and aid.
515. Create compound heat-and-power-outage scenarios with vulnerable-service priorities.
516. Create crop-loss scenarios where food affordability worsens before stocks disappear.
517. Create isolated-community scenarios requiring alternative aid delivery methods.
518. Create port-disruption scenarios that propagate into essential imports.
519. Create false-alarm scenarios that test proportional action and public communication.
520. Provide scenario debriefs explaining preparedness options without claiming operational forecasting accuracy.

### 27 · Emergency response and coordination

Track: Simulation

521. Establish a cabinet incident board with priorities, owners and deadlines.
522. Separate response authorisation from actual resource deployment.
523. Show estimated mobilisation time for emergency teams.
524. Allocate rescue capacity through abstract regional missions rather than unrealistic instant fixes.
525. Represent evacuation transport capacity and shelter destinations.
526. Check whether shelter access is blocked by the same hazard.
527. Prioritise critical services through explicit, reviewable decisions.
528. Track resource requests from local authorities to the national cabinet.
529. Allow mutual-aid requests with acceptance and arrival states.
530. Provide situation reports at predictable intervals.
531. Distinguish an unmet request from an unacknowledged request.
532. Include accessibility needs in shelter and evacuation planning.
533. Represent communications outages in coordination delays.
534. Show logistics requirements before accepting donated supplies.
535. Track aid distribution to regions rather than only national receipt.
536. Allow response plans to be revised without deleting their history.
537. Add stand-down procedures when resources are no longer required.
538. Prevent multiple teams from accidentally assigning the same scarce asset.
539. Record reasons for emergency priorities for later evaluation.
540. Give responders realistic capacity limits without requiring delegates to micromanage individuals.

### 28 · Recovery and rebuilding

Track: Expansion

541. Keep recovery objectives active after breaking-news coverage ends.
542. Track displaced households until safe return or durable relocation.
543. Separate restoring essential services from complete reconstruction.
544. Represent debris clearance as a prerequisite for selected rebuilding work.
545. Include livelihood restoration alongside physical infrastructure repair.
546. Let reconstruction improve resilience rather than restore the same vulnerability automatically.
547. Show recovery funding commitments and actual disbursements separately.
548. Include community consultation in relocation scenarios.
549. Track school and clinic reopening as distinct recovery milestones.
550. Allow reconstruction priorities to differ between regions.
551. Model reconstruction inflation when materials and labour become scarce.
552. Include insurance settlement delays in private-sector recovery.
553. Show unresolved maintenance obligations after emergency repairs.
554. Represent fatigue and resource depletion during prolonged recovery.
555. Provide audit checks for recovery spending and procurement.
556. Let external aid decline over time according to declared commitments.
557. Measure recovery against pre-event service levels and improved resilience separately.
558. Offer a rebuilding-versus-relocation comparison for high-risk areas.
559. Include a handover from emergency command to normal government operations.
560. Produce a recovery lessons report that informs future preparedness investments.

### 29 · Government institutions and cabinet work

Track: Expansion

561. Model administrative capacity as a limit on simultaneous policy implementation.
562. Give ministries distinct responsibilities without forcing separate computers.
563. Provide an agenda builder for cabinet meetings.
564. Track policy proposals through review, approval, implementation and evaluation.
565. Represent national and regional authority boundaries explicitly.
566. Require consultation for selected major policies in advanced scenarios.
567. Add legislative approval requirements only where the chosen scenario defines them.
568. Include judicial review as a rules-based constraint rather than organiser improvisation.
569. Model civil-service continuity when political leadership changes.
570. Track regulatory implementation delays separately from announcement dates.
571. Let cabinets request technical assessments before committing funds.
572. Provide a register of delegated authority and its expiry.
573. Include public procurement transparency choices with practical trade-offs.
574. Represent anti-corruption controls through process quality, not national stereotypes.
575. Show administrative overload when too many reforms are launched together.
576. Allow policy pilots before nationwide rollout.
577. Track whether promised implementation milestones were actually met.
578. Provide sunset clauses for emergency powers and temporary policies.
579. Offer a structured cabinet handover brief between rounds.
580. Separate political approval, legal authority and financial affordability in action validation.

### 30 · Citizens, trust and public communication

Track: Expansion

581. Model public trust from explained experiences rather than random opinion swings.
582. Separate trust in government from satisfaction with one policy.
583. Represent different regional service experiences in public feedback.
584. Show household affordability pressures alongside aggregate economic growth.
585. Add citizen petitions with verifiable scenario demands.
586. Include public consultations whose outcomes inform but do not automatically dictate policy.
587. Let transparent corrections rebuild trust gradually after a mistaken announcement.
588. Distinguish peaceful dissent from emergency or security incidents.
589. Model protest causes through stated grievances, not demographic stereotypes.
590. Offer mediation and service-improvement responses to civic disputes.
591. Show unequal policy burdens across income groups where scenario data supports them.
592. Include communication accessibility for language and disability needs.
593. Let public promises become trackable commitments with deadlines.
594. Represent uncertainty honestly in cabinet briefings without automatic trust penalties.
595. Show feedback from local authorities separately from media commentary.
596. Allow cabinets to publish reasons for difficult budget choices.
597. Make misinformation response focus on evidence and corrections.
598. Avoid rewarding repression as a simple way to maximise stability.
599. Include trust recovery after successful service restoration.
600. Provide a public-confidence explanation panel listing the strongest recent drivers.

### 31 · Diplomacy that involves real negotiation

Track: Simulation

601. Give each bilateral relationship a history of concrete agreements and disputes.
602. Allow counteroffers that preserve the original proposal for comparison.
603. Support multi-issue negotiations involving trade, aid and cooperation.
604. Add confidential diplomatic notes with explicit recipients and access rules.
605. Provide scheduled bilateral meetings with agendas and outcome records.
606. Let countries request clarification without rejecting an entire offer.
607. Show what a proposal requires from each participant before acceptance.
608. Allow mediators to join a negotiation with the parties' consent.
609. Represent diplomatic credibility through fulfilled commitments rather than charisma scores.
610. Add time-limited offers whose expiry is visible to both sides.
611. Support neutral observers for sensitive agreements.
612. Allow joint statements without automatically creating binding treaties.
613. Represent diplomatic protests separately from sanctions or military action.
614. Provide a relationship timeline that explains recent improvements or deterioration.
615. Let small states form issue-specific coalitions.
616. Include humanitarian cooperation between countries with otherwise poor relations.
617. Add consular assistance scenarios using fictional aggregate cases.
618. Show negotiation opportunity costs when ministers are occupied with other tasks.
619. Allow diplomatic channels to remain open during a dispute.
620. Offer a post-negotiation checklist that converts promises into registered actions.

### 32 · Treaties, obligations and enforcement

Track: Simulation

621. Give treaties explicit parties, scope, duration and entry-into-force rules.
622. Distinguish signing a treaty from ratifying it when the scenario requires both.
623. Represent obligations as measurable actions with deadlines.
624. Support conditional clauses triggered by defined scenario events.
625. Add amendment procedures requiring the appropriate parties' agreement.
626. Specify withdrawal notice and consequences before a treaty is accepted.
627. Record reservations without silently changing the shared treaty text.
628. Define dispute-resolution steps within the agreement.
629. Show compliance evidence rather than a bare compliant/noncompliant badge.
630. Allow grace periods that are visible and agreed in advance.
631. Separate accidental nonperformance from deliberate refusal in adjudication.
632. Provide escrow arrangements for selected reciprocal obligations.
633. Prevent unilateral edits to agreements after counterparties approve them.
634. Support multilateral treaties with different obligations for different members.
635. Include emergency exceptions with narrow, reviewable conditions.
636. Version treaty documents and show exactly what changed.
637. Make overlapping treaty commitments detectable before acceptance.
638. Handle party withdrawal without deleting historical obligations or receipts.
639. Allow treaty renewal discussions before automatic expiry.
640. Export a treaty register suitable for judges to review after the event.

### 33 · International institutions and cooperation

Track: Expansion

641. Create councils with published mandates and limits on their authority.
642. Make voting thresholds visible before a resolution is submitted.
643. Distinguish binding decisions from advisory resolutions.
644. Support abstentions and quorum rules consistently.
645. Let countries propose amendments before a vote closes.
646. Show contribution obligations for shared funds.
647. Track whether pledged international assistance was actually delivered.
648. Represent development-finance institutions with scenario-specific lending rules.
649. Allow joint infrastructure projects with transparent benefit sharing.
650. Create pooled emergency reserves with withdrawal criteria.
651. Add regional organisations where the scenario has a clear purpose for them.
652. Support observer participation without granting voting rights.
653. Provide an agenda queue to prevent one cabinet monopolising council time.
654. Allow independent technical reports to inform international decisions.
655. Track collective-action problems when members benefit without contributing.
656. Offer burden-sharing negotiations for large humanitarian responses.
657. Provide a neutral secretariat view for facilitators.
658. Include monitoring missions with consent and defined reporting scope.
659. Allow institutions to publish progress dashboards for joint commitments.
660. Evaluate institutional effectiveness through completed outcomes rather than resolution counts.

### 34 · Security, defence and strategic restraint

Track: Expansion

661. Show sourced military expenditure with its year and accounting definition.
662. Separate active personnel, reserves and civilian support where reliable data exists.
663. Distinguish national nuclear possession from alliance protection or hosting arrangements.
664. Keep nuclear information at public strategic-status level, without operational targeting mechanics.
665. Model defence readiness as an abstract scenario capability with maintenance costs.
666. Represent security cooperation through training, logistics and confidence-building agreements.
667. Include civilian oversight requirements for major security decisions.
668. Add border-tension scenarios centred on diplomacy and de-escalation.
669. Represent peacekeeping contributions as resources unavailable for other tasks.
670. Include humanitarian consequences in abstract conflict outcomes.
671. Allow ceasefire monitoring with declared information limits.
672. Distinguish public-security capacity from military capability.
673. Use aggregate cyber-resilience scenarios without real exploitation instructions.
674. Model communications resilience and incident recovery rather than offensive hacking minigames.
675. Add verification uncertainty to security reports.
676. Require organiser review for exceptional escalation scenarios.
677. Give restraint and successful mediation measurable strategic value.
678. Prevent force expenditure from automatically improving domestic public trust.
679. Keep real military facilities and vulnerabilities out of target-selection systems.
680. Offer a security briefing that explains confidence levels and available diplomatic alternatives.

### 35 · Bot countries with believable behaviour

Track: Simulation

681. Give bots explicit national priorities chosen from scenario conditions.
682. Let bots plan several ticks ahead while using the same information limits as humans.
683. Make bot trade offers reflect actual available stock and commitments.
684. Give bots a memory of fulfilled and broken agreements.
685. Allow bots to explain refusals in concise, rule-based language.
686. Prevent bots from reading private human drafts or hidden organiser events.
687. Model different negotiating styles without relying on national stereotypes.
688. Let bots seek aid when their situation deteriorates.
689. Have bots maintain essential services before pursuing prestige projects.
690. Allow bots to propose coalition responses to shared crises.
691. Give bots bounded risk preferences declared by scenario settings.
692. Make bot difficulty alter planning quality rather than secretly granting resources.
693. Add a caretaker bot mode for temporarily disconnected human cabinets.
694. Require explicit organiser approval before a caretaker makes irreversible commitments.
695. Let bots revise plans when shipments fail or crises escalate.
696. Prevent bot-to-bot trades from crowding humans out of all scarce resources.
697. Test bots for repeated-action loops and treaty spam.
698. Record bot reasoning summaries for post-game fairness review.
699. Support deterministic bot replays using the same seed and state history.
700. Compare bot outcomes across many scenarios before using them in scored competition.

### 36 · Newsrooms, headlines and media credibility

Track: Immersion

701. Turn the existing ticker into a prioritised editorial queue with clear story categories.
702. Separate confirmed events, cabinet claims and unverified reports visually.
703. Let users adjust ticker speed without affecting other cabinets.
704. Keep a persistent pause setting instead of resuming motion unexpectedly.
705. Provide a static headline list for players who cannot comfortably follow moving text.
706. Make every headline open its underlying event or statement.
707. Attach publication time and scenario time to news entries.
708. Show corrections as linked updates rather than silently rewriting old stories.
709. Create country-channel pages with searchable archives and clear ownership.
710. Let organisers schedule press briefings without fabricating spontaneous reports.
711. Allow cabinets to publish embargoed statements with explicit release times.
712. Support follow-up questions from an authorised press role.
713. Display competing country responses side by side on major diplomatic stories.
714. Group repeated updates about one crisis into a developing story.
715. Prevent low-value announcements from displacing urgent warnings.
716. Show a country's promises alongside later implementation evidence.
717. Label generated scenario narration as game content rather than real journalism.
718. Offer editorial moderation tools with reasons and an audit trail.
719. Keep sensational presentation from changing the factual severity of a report.
720. Produce a daily world bulletin that summarises developments missed during negotiations.

### 37 · Presidential speeches and live broadcasts

Track: Immersion

721. Show a clear camera preview before a delegate goes live.
722. Require an explicit Start broadcast action after device permissions are granted.
723. Offer an audio-only address when the camera is unavailable.
724. Provide a connection-quality indicator before and during a speech.
725. Use appropriate relay and media infrastructure for real venue networks.
726. Show clickable live-country markers without covering critical map controls.
727. Let viewers open a compact player while continuing to inspect their country.
728. Add live captions with a visible accuracy caveat and correction workflow.
729. Support a written transcript supplied or approved by the speaking cabinet.
730. Display the speaker's declared role and country consistently.
731. Offer a speech queue when multiple countries request the main channel.
732. Keep simultaneous country channels available without forcing everyone to watch.
733. Provide a broadcast countdown and clear remaining-time display.
734. Handle device unplugging without freezing the rest of the game.
735. Let organisers end an abusive or technically broken broadcast with a recorded reason.
736. Keep recording optional with clear participant consent and retention rules.
737. Provide a non-video statement fallback that appears in the same news timeline.
738. Show replay availability separately from whether a speech is currently live.
739. Avoid automatic speaker playback at high volume when a marker is clicked.
740. Test broadcasts across school Wi-Fi, restrictive networks and mobile hotspots.

### 38 · A coherent and beautiful interface

Track: Immersion

741. Create one visual system for spacing, typography, colours and component states.
742. Use Élan's actual logo consistently at readable sizes across modes.
743. Give the world map visual priority without hiding urgent cabinet decisions.
744. Replace oversized empty panels with useful summaries or compact layouts.
745. Use progressive disclosure so advanced details do not overwhelm first-time delegates.
746. Make cards align consistently even when values have different lengths.
747. Distinguish actionable controls from decorative badges.
748. Give primary actions consistent placement across policy and crisis screens.
749. Use restrained animations that communicate state changes rather than decorate every element.
750. Show selected, hovered, disabled, loading and error states distinctly.
751. Keep numeric formatting consistent between Indian and international display preferences.
752. Prevent long city names or translations from breaking panel layouts.
753. Use meaningful icons with text labels or accessible explanations.
754. Make country flags supplementary rather than the only identifier.
755. Provide a compact command palette for common navigation and actions.
756. Keep high-priority alerts visible when users scroll long dossiers.
757. Show contextual next steps after completing a task.
758. Remove developer terminology from ordinary delegate workflows.
759. Use consistent empty-state explanations across every screen.
760. Review the complete interface as one experience rather than polishing isolated screenshots.

### 39 · Accessibility and inclusive participation

Track: Foundation

761. Provide keyboard access to every action available through pointer interaction.
762. Make focus indicators clearly visible against all themes.
763. Ensure dialogs trap focus appropriately and restore it when closed.
764. Offer a reduced-motion mode covering maps, ticker and transitions.
765. Meet appropriate contrast targets for text and meaningful controls.
766. Avoid using red and green alone to communicate outcomes.
767. Provide text alternatives for charts and geographic summaries.
768. Make screen-reader announcements concise when simulation state updates.
769. Prevent repeated tick announcements from overwhelming assistive technology.
770. Provide captions or transcripts for important audiovisual content.
771. Allow text enlargement without clipping controls or hiding decisions.
772. Make touch targets usable on smaller screens.
773. Support plain-language explanations of economic and governance terminology.
774. Offer translated interface strings without changing rule meanings.
775. Let organisers extend response windows as a published accessibility accommodation.
776. Provide printable briefings for participants who need an alternative reading format.
777. Avoid flashing effects in crisis alerts and breaking-news graphics.
778. Keep important information available without relying on sound.
779. Test with real keyboard-only and assistive-technology workflows.
780. Include accessibility failures in release-blocking criteria rather than optional polish.

### 40 · Organiser command and event control

Track: Event readiness

781. Give organisers a live health view of every cabinet connection.
782. Separate technical administration from judging and scenario-authoring permissions.
783. Provide a global pause that freezes all simulation deadlines consistently.
784. Show the consequences of resuming before the organiser confirms it.
785. Let organisers schedule round boundaries and official breaks.
786. Provide a controlled incident-injection form with validation and preview.
787. Require reasons for manual state adjustments.
788. Make manual adjustments visible in a tamper-evident event log.
789. Support a second authorised organiser for continuity during staff changes.
790. Show unresolved technical incidents and their assigned owner.
791. Allow targeted cabinet assistance without revealing other countries' private data.
792. Provide an emergency read-only mode while a serious issue is investigated.
793. Keep scenario editing separate from the active competition state.
794. Offer a room clone for testing a proposed intervention safely.
795. Show which cabinets have acknowledged critical organiser notices.
796. Provide an event timeline combining pauses, crises, adjudications and settlements.
797. Let organisers publish clarified rules without silently altering past outcomes.
798. Support documented rollbacks to agreed checkpoints when necessary.
799. Add a finalisation checklist before scores are locked.
800. Export an organiser handover pack for the next session or event day.

### 41 · Fair scoring and competition balance

Track: Event readiness

801. Normalise competitive goals so starting national wealth does not decide the winner.
802. Reward improvement relative to a published baseline where appropriate.
803. Separate welfare, prosperity, crisis management and international influence components.
804. Show score changes with the actions or outcomes that caused them.
805. Publish scoring weights before competition begins.
806. Prevent repeated announcements from generating influence points without substantive action.
807. Cap rewards for circular aid or treaty exchanges between cooperating cabinets.
808. Reward delivered assistance rather than pledges alone.
809. Make preventable harm count even when the economy grows.
810. Avoid scoring every demographic or geographic disadvantage as a cabinet failure.
811. Distinguish model-generated scores from human judging assessments.
812. Provide an appeal window with evidence and decision records.
813. Test whether one dominant strategy wins across very different scenarios.
814. Measure whether small and large countries have comparable strategic agency.
815. Include cooperation incentives without requiring every country to form one alliance.
816. Prevent intentional self-damage followed by aid claims from farming points.
817. Use hidden-event fairness checks without revealing upcoming crises to players.
818. Provide tie-break rules that do not depend on submission latency.
819. Show provisional results before final adjudication.
820. Publish a post-event balance review identifying rules that distorted play.

### 42 · Tutorials, briefings and learning

Track: Event readiness

821. Create a guided first session that teaches one complete decision cycle.
822. Teach the difference between public country facts and simulated cabinet resources.
823. Include an interactive explanation of action costs and recurring obligations.
824. Offer a practice negotiation with a bot before the event starts.
825. Let players rehearse a broadcast without publishing it to the room.
826. Provide a map tutorial covering zoom, terrain, place selection and regional layers.
827. Explain how historical city statistics differ from current scenario populations.
828. Add contextual glossary definitions beside unfamiliar indicators.
829. Offer minister-specific briefing cards for the shared-screen cabinet model.
830. Include a short exercise on reading uncertain forecasts.
831. Teach treaty acceptance through a safe, reversible practice agreement.
832. Show a worked example of a delayed shipment affecting domestic services.
833. Provide a crisis rehearsal that demonstrates preparation, response and recovery.
834. Let players revisit tutorials without resetting their current game.
835. Offer printable quick-reference sheets for common actions.
836. Give judges a separate explanation of model limitations and scoring rules.
837. Include a sample cabinet meeting agenda for first-time teams.
838. Provide debrief questions that require explaining trade-offs, not memorising scores.
839. Measure tutorial completion through demonstrated tasks rather than page views.
840. Update training material whenever the implemented rules change.

### 43 · Scenario authoring and content quality

Track: Expansion

841. Create a scenario editor that validates required starting data before launch.
842. Support reusable crisis templates with clearly named parameters.
843. Allow authors to define regional assets and service dependencies.
844. Provide a timeline editor for scheduled events and briefings.
845. Show a scenario dependency graph to reveal impossible prerequisites.
846. Allow historical, fictional and contemporary-inspired settings to be labelled distinctly.
847. Separate scenario narrative from the mechanics that actually change state.
848. Require source notes for factual claims included in scenario briefings.
849. Include content warnings where a scenario involves distressing subject matter.
850. Offer age-appropriate intensity settings for student events.
851. Validate that every cabinet has meaningful choices in the opening rounds.
852. Detect impossible objectives before a scenario is published.
853. Let authors preview the information visible to each participant role.
854. Support branching events driven by defined player decisions.
855. Provide a scenario sandbox that can fast-forward many ticks.
856. Track scenario versions separately from application versions.
857. Allow reusable country packs without embedding private event credentials.
858. Require a reviewer sign-off for scored competition scenarios.
859. Include an expected-duration estimate based on actual playtests.
860. Maintain a content checklist for realism, fairness, clarity and technical compatibility.

### 44 · Testing that reflects actual play

Track: Foundation

861. Test complete room creation, cabinet assignment and first-tick flows end to end.
862. Test every screen at common laptop resolutions before release.
863. Test keyboard-only completion of a full cabinet decision.
864. Test map clicks on cities, villages, coasts, islands and disputed-boundary areas.
865. Test quick-location selection against direct map selection for identical profiles.
866. Test city aliases and duplicate names against the underlying census records.
867. Test switching cities while a slow data request is still running.
868. Test all numerical inputs with zero, negative, huge and invalid values.
869. Test spending exactly the available balance and one unit beyond it.
870. Test simultaneous competing claims on the last available resource.
871. Test interrupted network requests before and after server acceptance.
872. Test loading saves from each supported previous version.
873. Test game pauses during deadlines, deliveries and construction completion.
874. Test broadcasts ending unexpectedly while viewers remain connected.
875. Test unavailable third-party services without breaking unrelated screens.
876. Test prolonged sessions for memory leaks and accumulating event listeners.
877. Test date, number and text rendering under supported language settings.
878. Test score calculations against independently worked examples.
879. Test the packaged ZIP after extraction rather than only the development folder.
880. Keep regression tests for every reproduced player-reported bug.

### 45 · Security, privacy and responsible data handling

Track: Foundation

881. Verify access control on the server for every cabinet command.
882. Protect organiser operations with a separate permission boundary.
883. Expire invitation tokens after use or a published deadline.
884. Store password hashes using an appropriate maintained implementation.
885. Keep secrets out of downloadable source, logs and browser bundles.
886. Validate message and statement content before rendering it as HTML.
887. Limit uploads by type and size and inspect them before publication.
888. Apply rate limits to expensive room, search and media operations.
889. Prevent cross-room identifiers from exposing another session's data.
890. Audit exports so private cabinet notes do not enter public reports.
891. Provide a retention policy for chat, broadcasts and participant information.
892. Allow authorised deletion of recordings without erasing the game audit trail.
893. Collect only the participant information needed to run the event.
894. Make consent for optional media uses separate from joining the game.
895. Use secure transport for shared-room credentials and media signalling.
896. Rotate compromised event credentials without rebuilding the application.
897. Document how organisers report and respond to a security incident.
898. Check third-party dependencies for known vulnerabilities before each release.
899. Test maliciously crafted save files without executing embedded content.
900. Commission an independent security review before hosting a large public competition.

### 46 · Performance and sustainable operation

Track: Foundation

901. Set measurable startup, interaction and tick-settlement performance budgets.
902. Load large reference datasets only when the relevant feature needs them.
903. Move expensive geographic calculations off the main interface thread where practical.
904. Index settlement searches instead of scanning huge directories on every keystroke.
905. Virtualise long city, treaty and event lists.
906. Avoid downloading unchanged national datasets on every screen visit.
907. Compress static geographic assets while preserving required geometry detail.
908. Separate media traffic from critical game-state synchronisation.
909. Prioritise command acknowledgements over nonessential background refreshes.
910. Batch low-priority updates so the interface does not rerender continuously.
911. Monitor server query latency during peak round transitions.
912. Use bounded background jobs for data imports and report generation.
913. Track database growth and archive old completed rooms appropriately.
914. Provide operating-cost estimates for expected player and viewer counts.
915. Set provider spending limits and alerts before an event starts.
916. Measure bandwidth consumption per cabinet on venue-grade networks.
917. Offer a low-bandwidth mode that reduces media and nonessential map detail.
918. Keep static assets cacheable without caching private cabinet responses publicly.
919. Load-test at more than the expected event size with realistic action patterns.
920. Define a degraded-service plan that preserves core gameplay during overload.

### 47 · Reports, replay and decision analysis

Track: Expansion

921. Build a replay that reconstructs public world changes tick by tick.
922. Allow cabinets to replay their own private decision history.
923. Keep organiser-only information hidden from participant replays until authorised.
924. Show counterfactual branches only as simulations with declared assumptions.
925. Compare forecast outcomes with realised scenario outcomes.
926. Create a country trajectory chart with annotated policy and crisis events.
927. Provide a budget reconciliation report for every round.
928. Show resource flows from production through storage, trade and consumption.
929. Generate a treaty-compliance summary with supporting receipts.
930. Produce a crisis timeline linking warnings, decisions, deployments and impacts.
931. Let judges bookmark moments for discussion during debriefs.
932. Export machine-readable event data alongside human-readable reports.
933. Include the exact rules and data versions in exported results.
934. Distinguish player decisions from automatic bot and organiser actions.
935. Provide a cabinet commitments report showing fulfilled and missed promises.
936. Show regional disparities that national averages conceal.
937. Compare outcomes across repeated practice runs using the same scenario seed.
938. Let teams annotate their replay with lessons and alternative choices.
939. Generate a concise end-of-game briefing suitable for a school audience.
940. Preserve enough audit evidence to explain a result without retaining unnecessary personal data.

### 48 · Sound, pacing and atmosphere

Track: Immersion

941. Create a restrained Élan audio identity for major transitions.
942. Offer separate volume controls for alerts, interface sounds and broadcasts.
943. Keep routine actions quiet so urgent alerts remain distinctive.
944. Provide visual equivalents for every meaningful sound cue.
945. Use different alert patterns for information, warning and confirmed emergency.
946. Avoid siren-like audio for ordinary headlines or low-priority updates.
947. Let users preview notification sounds before enabling them.
948. Add a calm pre-round lobby that clearly shows readiness.
949. Use a short, skippable round-opening briefing rather than a long cinematic.
950. Create a deliberate pause atmosphere during official negotiations or breaks.
951. Show a subtle transition when a crisis moves from response to recovery.
952. Use region-aware environmental visuals without inventing geographic landmarks.
953. Keep terrain lighting consistent so decorative effects do not mislead map interpretation.
954. Offer day and night presentation themes without implying live local conditions.
955. Give major diplomatic agreements an understated shared acknowledgement.
956. Use readable broadcast lower-thirds with country and speaker identity.
957. Provide a clean venue-projection layout with larger typography.
958. Offer an optional ambient soundtrack that never competes with speeches.
959. Respect reduced-motion and mute preferences across every screen.
960. Test the atmosphere in a real room where several cabinets can hear each other.

### 49 · Running the actual Élan event

Track: Event readiness

961. Rehearse the complete event using the same laptops and network planned for competition.
962. Assign a technical support owner who is not simultaneously judging cabinets.
963. Prepare printed contingency briefings for an extended connectivity outage.
964. Agree on a technical-incident policy before delegates start playing.
965. Define when a cabinet-specific problem pauses the whole room.
966. Provide a visible help-request channel that does not interrupt negotiations.
967. Keep spare charging, display and audio equipment available at the venue.
968. Confirm that projector views cannot reveal private cabinet information.
969. Schedule time for onboarding, practice, competitive rounds and debriefing separately.
970. Run an attendance and cabinet-readiness check before opening the first round.
971. Prepare replacement-device procedures using the tested session-handoff flow.
972. Tell participants which actions are binding in the game and which are roleplay only.
973. Give press and observers clear access and conduct boundaries.
974. Publish broadcast consent arrangements before cameras are used.
975. Have judges rehearse scoring and appeals on a sample completed game.
976. Maintain a support incident log during the event.
977. Reserve recovery time between rounds instead of scheduling every minute tightly.
978. Export a checkpoint before major session transitions.
979. Gather structured feedback from delegates, judges and technical staff separately.
980. Hold a post-event review that prioritises reproduced problems over anecdotal impressions.

### 50 · Delivery discipline and the next build

Track: Foundation

981. Turn the improvement catalogue into a ranked backlog rather than one enormous release.
982. Define one primary user outcome for each development milestone.
983. Write acceptance criteria before implementing a new gameplay mechanic.
984. Label backlog items as repair, enhancement, validation or expansion after code review.
985. Track feature dependencies so visual work does not precede required data foundations.
986. Deliver a small, complete regional-crisis scenario before expanding worldwide simulation.
987. Keep a release candidate stable during final event rehearsals.
988. Require a tested rollback path for production deployments.
989. Publish release notes describing actual behaviour changes and remaining limitations.
990. Maintain a known-issues list inside the downloadable package.
991. Include full source and the portable build in every requested complete ZIP.
992. Check that the ZIP contains required migrations, assets, licenses and deployment files.
993. Keep generated test data separate from real event saves.
994. Avoid promising exhaustive bug elimination based on a test count.
995. Measure whether new features improve delegate decisions during playtests.
996. Remove or redesign features that repeatedly confuse players despite polish.
997. Use independent domain reviewers for economic, geographic and emergency scenarios.
998. Keep new data integrations behind coverage checks until their matches are validated.
999. Make the next release demonstrably better at one complete task before adding more screens.
1000. Declare competition readiness only after technical, balance, accessibility and venue rehearsals pass.


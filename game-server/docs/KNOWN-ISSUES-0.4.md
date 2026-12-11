# Known limits — 0.4.0

- The 1,000-item catalogue remains a staged backlog; see its status ledger.
- Custom hazards are authored abstractions. Exposure is simulated and independent of published census counts. These are not real emergency reports or damage predictions.
- There is no polygon hazard footprint, actual road routing, facility network, individual responder tracking or regional aid delivery system yet.
- Country-boundary validation is generalised; some coastal and disputed points are rejected. Scenario Studio supports the ten playable countries, not every public map territory.
- Published scenarios are immutable. Only uncommitted custom forecasts can be withdrawn. There are at most 20 custom incidents per session, including withdrawn ones.
- Scenario drafts are not yet saved when navigating away or refreshing. Published incidents are persisted with the game.
- A tick is a game settlement, not a calibrated real-world time unit. The game can close at tick 24 while recovery remains incomplete.
- Bot prioritisation and the combined-loss cap need independent balance and domain review before competition use.
- Maps need internet; optional place search and online tiles can fail independently. The test browser lacks WebGL; 3D visual performance is not certified.
- Portable mode remains India practice against bots. Shared rooms and live video require the server edition; GitHub Pages alone cannot host its backend.
- Moving the HTML or changing browsers may change its storage origin. Export saves before moving. Local checkpoints do not replace external backups.
- Published data coverage remains incomplete globally. Historical Indian town records are not current estimates or guaranteed whole-city boundaries.

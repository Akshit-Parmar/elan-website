# Response review · v0.7.0

Regional responses now open an inline decision preview before dispatch. The preview shows current resource balances, costs, remaining balances, order and arrival ticks, road delays, selected repair priority and expected response effect. Back to responses closes the preview without an order. Confirm deployment runs the authoritative validation again, so stale funds, capacity or session status cannot bypass engine checks. Same-tick recall remains available.

Fixed an early-warning timing bug: eligibility now includes damaged-road delay, using the same delay helper as dispatch. A warning arriving at the start tick is valid because arrivals settle before impact; arrival after that tick is rejected without charging resources.

Validation: 106 automated tests plus four portable/intelligence checks passed. TypeScript and production build passed. The local Worker/D1 smoke test passed. Browser checked a fresh practice scenario: warning preview showed 160 BU available, 6 BU cost and 154 BU remaining, then confirmation created a tick-1 deployment. Shelter preview correctly used the new balance and listed food/fuel costs; Back to responses closed it. This release was not separately tested on native Windows or a mobile viewport, and is not an exhaustive all-screen audit.

The preview describes response effects, not a full forward simulation: subsequent damage, other deployments and recovery can alter outcomes. Existing data, internet-map, WebGL and multiplayer hosting limitations remain. The geographic bundle still triggers a build-size warning. No dependency changes. All previous source, assets and game features are included. The 1,000-item catalogue remains partially implemented.

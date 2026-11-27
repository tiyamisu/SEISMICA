# Testing and Validation

## Automated test commands

```bash
cd backend
npm test

cd ../frontend
npm test -- --watchAll=false
npm run build
```

## Backend coverage

`backend/test/services.test.js` exercises:

- Risk-grid generation, determinism, coverage totals, alternative route metrics, and region/grid-size validation.
- Remaining-cell replanning after visited cells and risk-anchor updates.
- Independent distance, hover, communication, and verification energy accounting.
- Priority score bands and explanation output.
- Route candidate completeness, Pareto availability, route input validation, and 2-Opt non-increase of open-path length.
- Fixed-seed simulated candidate coordinates/confidence and V-profile/overhead output.
- JSON mission persistence and valid/invalid lifecycle transitions.

`backend/test/api.integration.test.js` starts the Express application on an ephemeral local port with a temporary mission database and exercises coverage planning, route comparison, mission creation/assignment/progress, seeded candidate reports, priority updates, re-planning, verification, persistence, and invalid-region responses. It does not call the live USGS endpoints.

## Frontend checks

`frontend/src/components/ResearchWorkbench.test.js` checks the coverage module's region/planning control states, route-analysis request wiring and response rendering, and mission empty state. The production build checks React compilation and bundling. Map interactions and mobile layout are implemented with Leaflet and responsive CSS; the Jest test environment mocks Leaflet and does not perform visual/browser automation.

## Manual smoke-test flow

1. Start the backend and frontend using the README commands.
2. Open **EPICENTER ROUTING**, dispatch a route, and confirm the existing map, NN/2-Opt comparison, alerts, histogram, battery panel, and waveform still render.
3. Open **SEARCH COVERAGE**. Click **SELECT REGION ON MAP**, click two corners, adjust cell size/footprint/weights, and generate the plan. Compare both alternatives, then start/pause/restart the simulated sweep and observe visited cells.
4. Create a mission and open **MISSIONS**. Assign the simulated UAV, start the mission, advance search steps, generate candidates with a fixed seed, change a candidate priority, run V-shaped verification, and replan remaining coverage.
5. Open **ROUTE ANALYSIS** after dispatching at least two earthquake points. Adjust objective weights and energy assumptions and compare the generated alternatives and Pareto set.
6. Restart the backend and confirm mission records remain in `backend/data/missions.json`.

## Verification results for this change

Verified for this implementation: backend `npm test` passed 10/10 tests, frontend `CI=true npm test -- --watchAll=false` passed 3/3 tests, `npm run build` completed successfully, and `node --check` passed for `backend/server.js` and all backend service modules. The coverage and energy figures are scenario estimates; no real flight or detection accuracy is validated by these tests.

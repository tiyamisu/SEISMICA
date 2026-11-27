# SEISMICA Research Alignment

This document distinguishes each paper's research contribution from the engineering adaptation implemented in SEISMICA. The current project is a planning and simulation dashboard. It does not communicate with aircraft, detect real survivors, or reproduce the papers' experimental results.

## Implemented adaptations

| Paper | Research idea used | SEISMICA implementation | Difference and limits |
|---|---|---|---|
| Bostelmann-Arp, Steup & Mostaghim, “Free-Form Coverage Path Planning of Quadcopter Swarms for Search and Rescue Missions Using Multi-Objective Optimization,” IEEE CEC 2024, DOI 10.1109/CEC60901.2024.10611984 | Weight search effort using a spatial value/risk surface; balance coverage and path length; use multi-objective comparison | Rectangular user-selected region, risk-weighted grid, circular sensor-footprint greedy set cover, open-path 2-Opt refinement, lawnmower baseline, route metrics | The paper addresses free-form paths and swarm coverage in forest terrain. SEISMICA uses discrete grid-cell centers and one simulated UAV; it does not implement the paper's evolutionary encoding or forest model. |
| Aydin et al., “Heuristics Based Optimization for Multidepot Drone Location and Routing Problem to Detect Post-Earthquake Damages,” IEEE Transactions on Intelligent Transportation Systems, vol. 25, no. 1, 2024, pp. 850–858, DOI 10.1109/TITS.2022.3190698 | Post-earthquake grid importance, multi-depot logistics, uncertain inspection duration, ACO alternatives | Risk-weighted cells, location priorities, per-cell risk scores and route planning | Depot selection, multiple sorties, uncertain service-time distributions, building-damage detection, and ACO are not implemented. This paper was added as a traceable disaster-domain reference among the supplied literature. |
| Krishnan et al., “Energy-Efficient UAV-Assisted IoT Data Collection via TSP-Based Solution Space Reduction,” IEEE GLOBECOM 2023, DOI 10.1109/GLOBECOM54140.2023.10437381 | Energy-aware route comparison and explicit UAV/sensor energy accounting | Configurable Wh/km, hover Wh/min, communication Wh/hour, verification energy, battery feasibility and remaining reserve | Sensor communication-region boundary/intersection waypoint reduction is specific to IoT data collection and is not applied to earthquake coordinates. |
| Gu et al., “Jointly Optimize Throughput and Localization Accuracy: UAV Trajectory Design for Multiuser Integrated Communication and Sensing,” IEEE Internet of Things Journal, vol. 11, no. 24, 2024, pp. 39497–39511, DOI 10.1109/JIOT.2024.3444901 | Compare multiple objectives rather than treating distance as the only utility | Normalized weighted distance, energy, and priority-arrival-delay objective; candidate set and Pareto filter | No radio channel, throughput, localization CRB, hovering communications, or successive convex approximation is implemented. Energy correlates strongly with distance under the current constant-rate model. |
| Balanji & Yanmaz, “Priority-Based Dynamic Multi-UAV Positioning for Multi-Target Search and Connectivity,” IEEE WCNC 2024, DOI 10.1109/WCNC57260.2024.10570621 | Priority levels, dynamic task ordering and re-planning after target reports | Transparent mission/candidate urgency score, operator priority overrides, candidate ordering, and remaining-grid re-planning with report locations as risk anchors | The paper's priority is based on connectivity requirements, and it coordinates search and relay UAVs with a Steiner-tree approximation. SEISMICA's priority is a configurable urgency heuristic; no relay or radio-network planning is claimed. |
| Abdellatif et al., “PDSR: Efficient UAV Deployment for Swift and Accurate Post-Disaster Search and Rescue,” IEEE Internet of Things Magazine, vol. 8, no. 3, 2025, pp. 149–156, DOI 10.1109/IOTM.001.2400139 | Treat search and rescue as a mission with sensing, communications, and multi-modal evidence | Persistent mission record, target-report workflow, explicit simulated-data labels, and a mission status dashboard | No UAV swarm architecture, optical/radar fusion, victim detection model, or comms system is implemented. |
| Liu et al., “Internet of UAVs to Automate Search and Rescue Missions in Post-Disaster for Smart Cities,” IEEE Intelligent Vehicles Symposium 2024, pp. 614–619, DOI 10.1109/IV55156.2024.10588641 | Urban search missions, target reports, area coverage, route replanning | Area-oriented search missions and reports that can change the remaining coverage plan | No 3D city model, life-detection radar, photorealistic simulation, or Improved Multi-Verse Optimizer is implemented. |
| He, Qin & Wang, “V-Shaped Trajectory Planning of Search and Rescue UAV Based on Target Detection,” ICAICA 2024, pp. 24–28, DOI 10.1109/ICAICA63239.2024.10823057 | A lower-altitude inspection pass to confirm a candidate before rejoining the route | Animated four-point 3D-profile V maneuver and illustrative before/after confidence and time/energy overhead | The confidence update is a clearly labelled illustrative arithmetic rule, not the paper's detector, measured recognition gain, aircraft dynamics, or a validated flight path. |
| “Three-dimension UAV Path Planning Using Ant Colony Optimization, Genetic Algorithm and Particle Swarm Optimization,” IEEE ICUS 2025, DOI 10.1109/ICUS66297.2025.11294349 | Compare route alternatives and account for physical mission constraints | 2-Opt refinement is used for grid coverage; route alternatives expose distance/energy/priority trade-offs | MAGP and its ACO/GA/PSO sub-colonies, mountain elevation map, collision avoidance, and 3D flight feasibility are not implemented. |

## Mathematical models in this implementation

### Earthquake-anchored cell risk

For magnitude `M`, depth `z` km, epicenter-to-cell distance `d` km, and grid-cell size `s` km:

```text
magnitudeFactor = clamp((M - 2) / 6, 0.08, 1)
radialFactor    = exp(-d / max(8, 5s))
depthFactor     = clamp(1.15 - z / 100, 0.25, 1)
baseRisk        = clamp(magnitudeFactor × radialFactor × depthFactor, 0.02, 1)
```

For re-planning, each non-rejected simulated report contributes a local boost. The largest report influence at a cell is based on its confidence, priority score, and `exp(-distance / (2s))`; the boost is blended into the base risk. This is a scenario heuristic, not a seismological damage model. Population, soil, building vulnerability, and observed damage are not inputs.

### Coverage route

The planner discretizes the selected non-wrapping rectangle into at most 400 cells. A circular footprint (configured in cell units) defines which cells a stop covers. At each iteration it selects the cell maximizing:

```text
(sum of newly covered cell risk ^ riskWeight)
× (newly covered cell count ^ coverageWeight)
÷ (distance to candidate + 0.18 × cellSize) ^ distanceWeight
```

It repeats until every in-region cell is covered, then applies open-path 2-Opt to the selected stops when there are at most 180 stops. The comparison baseline is a complete alternating-direction lawnmower sweep. `Coverage` is the fraction of grid cells covered by the configured footprint, and risk-weighted coverage is the covered risk sum divided by total risk. The route is a planning geometry; no vehicle tracks its progress unless the user advances the mission simulation.

### Route alternatives and priorities

The epicenter analysis preserves the existing NN + 2-Opt baseline and generates priority-first and weighted-priority alternatives. It scores each using the user weights over normalized distance, energy, and a priority-weighted arrival-rank delay. Candidate routes visit the same points exactly once, so point coverage is 100% and repeat visits are zero for every candidate. These point-mode values are not substituted for area coverage.

Priority score is a normalized weighted average on a 0–100 scale over magnitude/8, affected-area risk, detection confidence, urgency, and `exp(-distanceKm/50)`. Default weights are 0.25, 0.25, 0.20, 0.20, and 0.10 respectively. Bands are Critical ≥80, High ≥60, Medium ≥35, and Low below 35. Operators can override mission and candidate bands; the UI identifies these overrides.

### Energy and time estimates

```text
distanceEnergyWh     = routeDistanceKm × configuredWhPerKm
hoverEnergyWh        = hoverMinutes × configuredHoverWhPerMinute
communicationEnergyWh= cruiseMinutes / 60 × configuredCommunicationWhPerHour
totalEnergyWh        = distanceEnergyWh + hoverEnergyWh
                       + communicationEnergyWh + verificationEnergyWh
```

Cruise time is distance divided by configured cruise speed. Coverage planning adds a configurable inspection duration per stop; mission progress adds estimated segment and hover energy as simulated stops are advanced. Verification has a separate illustrative energy/time overhead. The model omits acceleration, wind, payload, battery aging, reserve policy, climb power curves, and aircraft-specific performance. UI labels identify these as planning estimates, not telemetry.

## Mission state and simulated detection

Missions are stored in `backend/data/missions.json` using atomic temporary-file replacement. A mission starts in `planned`, then can be assigned, started, searched, paused for candidate detection/verification, resumed, and completed. Progress stores visited cell IDs so a replan can exclude already covered cells and start at the last simulated UAV position. The mission store is local to one application instance and is intended for a single-user demonstration, not concurrent multi-server deployment.

Candidate coordinates and confidence values are reproducible for a fixed numeric seed. Their detection timestamp is the actual simulation time and therefore changes between runs. The verification operation generates a V-shaped altitude profile and updates confidence with `after = before + 0.18 × (1 - before)`. This is only an illustrative UI behavior. No trained ML model or dataset is present.

## Files

- Backend services: `backend/services/coveragePlanner.js`, `routeAnalysis.js`, `energy.js`, `priority.js`, `missionStore.js`, `detectionSimulation.js`, and `geo.js`.
- Backend APIs: `backend/server.js`.
- Frontend module navigation and experience: `frontend/src/App.js` and `frontend/src/components/ResearchWorkbench.js`.
- REST client: `frontend/src/services/api.js`.
- Automated tests: `backend/test/` and `frontend/src/components/ResearchWorkbench.test.js`.
- Known assumptions and test procedures: `TESTING.md`.

# SEISMICA - Mini Project Weekly Report Content

> **Template alignment note:** This document follows the supplied 13-page *Mini Project Weekly Report (24AM5PWMPW)*: cover, weekly plan, and the Week 1-14 activity log. It is not a conventional chapter-based project thesis. Entries below are drafted from the current repository, supplied research PDFs, and the submitted screenshots. The PDFs do not document actual meeting dates or guide feedback; therefore the guide remarks and signature/date cells are intentionally reserved for the project guide and student team. Replace bracketed identity fields with verified academic details before submission.

---

## Page 1 - Cover Page

**VISVESVARAYA TECHNOLOGICAL UNIVERSITY**  
Jnana Sangama, Belagavi, Karnataka - 590 018

### Mini Project Weekly Report (24AM5PWMPW)

**Project Title:**  
**SEISMICA - Tactical Intelligence for Earthquake Reconnaissance and UAV-Based Search and Rescue Planning**

**In the Department of Machine Learning**  
(UG Program: B.E. in Artificial Intelligence and Machine Learning)

**Submitted by**

| Name | USN |
|---|---|
| Tiyasha Sarkar | [Enter verified USN] |
| [Student 2, if applicable] | [Enter USN] |
| [Student 3, if applicable] | [Enter USN] |

**V Semester**

**Under the Guidance of**  
[Guide name]  
[Designation]  
Department of Machine Learning, BMSCE, Bengaluru - 19

**B.M.S. College of Engineering**  
(An Autonomous Institute, Affiliated to VTU)  
P.O. Box No. 1908, Bull Temple Road, Bengaluru - 560 019  
**A.Y. 2026-2027**

---

## Page 2 - Weekly Plan Overview

The schedule below reproduces the sequence in the official template. The weeks are the template's planned activity periods; no actual completion dates were supplied, so dates are not inferred.

| S. No. | Week | Description |
|---:|---|---|
| 1 | Week 1-Week 3 | Literature survey and background work |
| 2 | Week 4 | Finalization of project title, objectives, and scope |
| 3 | Week 5-Week 6 | High-level design, low-level design, and modern tools identification; Review 1 as per mini-project calendar |
| 4 | Week 7-Week 12 | Implementation, testing, fine-tuning, experimental results, and discussion |
| 5 | Week 13-Week 14 | Final working model, report writing, and plagiarism check; Review 2 as per mini-project calendar |

---

## Page 3 - Week 1: Base Research and Relevant Papers Discussion

### Base Research Paper 1

**A. A. Abdellatif, A. Elmancy, A. Mohamed, A. Massoud, W. Lebda, and K. K. Naji, “PDSR: Efficient UAV Deployment for Swift and Accurate Post-Disaster Search and Rescue,” IEEE Internet of Things Magazine, vol. 8, no. 3, pp. 149-156, May 2025, doi: 10.1109/IOTM.001.2400139. [1]**

- **Research focus:** A multi-tier UAV swarm framework for post-disaster search and rescue, combining sensing, communications, and intelligence. It discusses multimodal sensing and machine-learning-based data fusion as parts of a broader system architecture.
- **Methodology/contribution:** The paper presents an architectural framework and identifies deployment and integration challenges. It motivates rapid, broad search coverage and combining heterogeneous sensing evidence; it is not a single route-planning algorithm or a benchmark study reproduced here.
- **Findings/results:** The article argues that a swarm with diverse sensing and communication capabilities can support more available and precise post-disaster sensing. No numerical performance result is claimed by SEISMICA from this paper.
- **Limitations relevant to this project:** The framework assumes UAV hardware, multiple sensor types, communications, and intelligence that are not present in this web application. Real survivor detection and sensor fusion require equipment, datasets, and validated models.
- **Solutions addressed in SEISMICA:** The project translates the mission-level idea into a persistent mission record, grid coverage planning, candidate-report workflow, simulated UAV assignment, and explicit simulation labels. It does **not** implement the paper's swarm, sensors, or machine-learning fusion.

### Base Research Paper 2

**Z. Ye, J. Jiang, H. Liu, X. Lu, H. Li, and Q. Li, “Three-Dimension UAV Path Planning Using Ant Colony Optimization, Genetic Algorithm and Particle Swarm Optimization,” in 2025 IEEE International Conference on Unmanned Systems (ICUS), doi: 10.1109/ICUS66297.2025.11294349. [2]**

- **Research focus:** Feasible and efficient UAV path planning in a three-dimensional disaster-relief environment.
- **Methodology/contribution:** The paper proposes MAGP, combining ant-colony, genetic-algorithm, and particle-swarm strategies with adaptive sub-colony proportions and phased fusion optimization. It evaluates the algorithm in a simulated 3-D mountainous environment against ACO, GA, and PSO baselines.
- **Findings/results:** The paper reports better path quality, search efficiency, and stability than its traditional algorithm comparators in its simulated setup. Those results are specific to the paper's 3-D environment and are not SEISMICA results.
- **Limitations relevant to this project:** Terrain elevation, collision avoidance, vehicle dynamics, and MAGP's population-based search are outside SEISMICA's 2-D map and grid model. A heuristic map route cannot establish flight safety.
- **Solutions addressed in SEISMICA:** The project provides deterministic grid-based coverage and a local 2-Opt improvement, with a lawnmower comparison. It does not claim to implement MAGP or 3-D obstacle avoidance.

**Project guide remarks:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 4 - Week 2: Relevant Research Papers 3 and 4

### Relevant Research Paper 3

**H. Liu, Y. P. Tsang, C. K. M. Lee, Y. Wang, and F.-Y. Wang, “Internet of UAVs to Automate Search and Rescue Missions in Post-Disaster for Smart Cities,” in 2024 IEEE Intelligent Vehicles Symposium (IV), pp. 614-619, 2024, doi: 10.1109/IV55156.2024.10588641. [3]**

- **Applied methodology:** Mathematical modeling of 3-D UAV SAR missions in urban disaster scenes, with life-detection radar and area coverage; an Improved Multi-Verse Optimizer (IMVO) is used for trajectory planning. The evaluation is a photorealistic urban simulation.
- **Findings/results:** The paper reports simulation paths and discusses search time and the number of survivors located. The supplied PDF abstract does not state a transferable numerical result; no number is attributed to SEISMICA.
- **Limitations relevant to this project:** The model depends on a 3-D urban scene, radar observations, and a survivor distribution. SEISMICA has none of these data or hardware inputs and uses a user-drawn rectangle on a map.
- **Solutions addressed in SEISMICA:** Search-area missions, risk grids, simulated candidate reports, and replanning demonstrate a software workflow analogue. The web application does not implement IMVO, radar sensing, or 3-D city reconstruction.

### Relevant Research Paper 4

**N. Aydin, O. Yilmaz, M. Deveci, and Z. Lv, “Heuristics Based Optimization for Multidepot Drone Location and Routing Problem to Detect Post-Earthquake Damages,” IEEE Transactions on Intelligent Transportation Systems, vol. 25, no. 1, pp. 850-858, Jan. 2024, doi: 10.1109/TITS.2022.3190698. [4]**

- **Applied methodology:** A grid-based, multi-depot location-and-routing formulation with time-varying importance for critical facilities, uncertain grid inspection times, and two ACO variants compared with an exact optimization method. The study includes sensitivity analysis over fleet/sortie settings and day/night importance.
- **Findings/results:** The authors report that exact optimization reaches optimal solutions only for small instances, while both ACO variants produce similar-quality solutions much faster and remain useful on larger instances. No numerical values from the paper are needed for the present project report.
- **Limitations relevant to this project:** Depot placement, multiple sorties, fleet assignment, building inventories, uncertain service-time distributions, and damage-detection observations are absent from the current application.
- **Solutions addressed in SEISMICA:** Earthquake-anchored risk weighting, route priorities, energy feasibility, and a single simulated UAV mission are implemented. The multi-depot formulation, ACO, and facility-level damage model are not.

**Project guide remarks:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 5 - Week 3: Relevant Research Papers 5, 6, and 7

### Relevant Research Paper 5

**H. M. Balanji and E. Yanmaz, “Priority-Based Dynamic Multi-UAV Positioning for Multi-Target Search and Connectivity,” in 2024 IEEE Wireless Communications and Networking Conference (WCNC), 2024, doi: 10.1109/WCNC57260.2024.10570621. [5]**

- **Methodology/contribution:** An event-driven multi-UAV method that assigns connectivity-based target priorities and dynamically positions separate search and relay UAV groups. Priority is related to network connectivity and relaying requirements.
- **Findings/results:** The paper reports up to 60% improvement in network formation and target connectivity over a benchmark planner that does not consider connectivity priorities. This is the paper's result, not a SEISMICA measurement.
- **Limitations/relevance:** The connectivity objective, relay fleet, radio links, and Steiner-tree approximation are not implemented in SEISMICA. Directly reusing the paper's priority score as earthquake severity would be incorrect.
- **SEISMICA adaptation:** An explicitly different urgency heuristic ranks missions, grid cells, and reports using magnitude, area risk, confidence, urgency, and proximity, and permits operator overrides and remaining-area re-planning. It does not model network connectivity.

### Relevant Research Paper 6

**S. Gu, C. Luo, Y. Luo, and X. Ma, “Jointly Optimize Throughput and Localization Accuracy: UAV Trajectory Design for Multiuser Integrated Communication and Sensing,” IEEE Internet of Things Journal, vol. 11, no. 24, pp. 39497-39511, Dec. 2024, doi: 10.1109/JIOT.2024.3444901. [6]**

- **Methodology/contribution:** The paper jointly models communication throughput and target-localization Cramér-Rao bound (CRB), discretizes a trajectory to accommodate communication and sensing periods, uses a traveling-salesperson initialization, and iteratively applies successive convex approximation. It considers communication-centric, sensing-centric, and trade-off cases.
- **Findings/results:** Numerical experiments report improved rate/CRB trade-offs under the paper's radio and localization model. Those models and experiments are not part of SEISMICA.
- **Limitations/relevance:** No communication channel, user association, throughput, CRB, or convex trajectory solver is implemented in the project.
- **SEISMICA adaptation:** Its route-analysis view exposes weighted distance, energy, and priority-arrival-delay trade-offs plus a Pareto filter. This is a software-level multi-objective adaptation, not reproduction of the paper's integrated communication-and-sensing formulation.

### Relevant Research Paper 7

**L. Bostelmann-Arp, C. Steup, and S. Mostaghim, “Free-Form Coverage Path Planning of Quadcopter Swarms for Search and Rescue Missions Using Multi-Objective Optimization,” in 2024 IEEE Congress on Evolutionary Computation (CEC), 2024, doi: 10.1109/CEC60901.2024.10611984. [7]**

- **Methodology/contribution:** A graph-based, multi-objective evolutionary approach for unconstrained-shape coverage paths in forestry search and rescue, balancing target-miss probability against path length using forest-density and target-location knowledge.
- **Findings/results:** The paper demonstrates the proposed approach in its forestry scenario. SEISMICA does not quote a numeric gain because it uses a different discrete map and does not reproduce the paper's experimental setup.
- **Limitations/relevance:** The evolutionary encoding, free-form paths, forest model, and quadcopter swarm are not implemented.
- **SEISMICA adaptation:** A user selects a rectangular region; the backend builds a risk-weighted cell grid, greedily selects stops by marginal sensor-footprint coverage, refines the open route with 2-Opt for small-enough routes, and compares against a lawnmower sweep. This is inspired by risk/coverage/travel balancing, but is a different algorithm.

**Project guide remarks:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 6 - Week 3 Continued: Relevant Research Paper 8 and Literature Synthesis

### Relevant Research Paper 8

**S. He, H. Qin, and K. Wang, “V-Shaped Trajectory Planning of Search and Rescue UAV Based on Target Detection,” in 2024 6th International Conference on Artificial Intelligence and Computer Applications (ICAICA), pp. 24-28, 2024, doi: 10.1109/ICAICA63239.2024.10823057. [8]**

- **Methodology/contribution:** Following a possible aerial detection, the UAV descends diagonally for a closer inspection and climbs diagonally back to its previous altitude, creating a V-shaped verification manoeuvre.
- **Findings/results:** The authors report simulation comparisons suggesting improved recognition accuracy and detection stability relative to straight flight. The provided project does not reproduce those experiments or use their detector.
- **Limitations/relevance:** A real recognition outcome requires a trained detector, sensor imagery, and a flight/observation model. None is available in SEISMICA.
- **SEISMICA adaptation:** The mission UI can generate a seeded simulated report, display a four-point altitude profile, and show a deliberately illustrative confidence update and time/energy overhead. It is labelled simulation, not actual target detection or validated accuracy improvement.

### State-of-the-art comparison and research gap

The nine supplied papers collectively cover grid importance and multi-depot routing [4], dynamic priority/connectivity [5], multi-objective trajectory design [6], risk-aware area coverage [7], target verification [8], UAV mission architecture and sensing [1], 3-D route planning [2], urban SAR modeling [3], and energy-aware TSP solution-space reduction [9]. Their methods assume different sensors, terrain, radio networks, fleets, and evaluation environments. The common software opportunity for SEISMICA is to connect event data to an explicit, explainable search plan and mission lifecycle, while stating where scenario estimates replace physical measurements.

**Project guide remarks - Week 3 literature synthesis:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

### Relevant Research Paper 9 (additional supplied paper)

**S. Krishnan, M. Nemati, S. W. Loke, J. Park, and J. Choi, “Energy-Efficient UAV-Assisted IoT Data Collection via TSP-Based Solution Space Reduction,” in GLOBECOM 2023 - 2023 IEEE Global Communications Conference, 2023, doi: 10.1109/GLOBECOM54140.2023.10437381. [9]**

- **Methodology/contribution:** For IoT data collection with non-zero communication radii, the paper proves optimal waypoints lie on sensor communication-region boundaries and uses this geometric property to reduce a TSP variant's solution space. The use case jointly considers UAV travel and sensor communication energy.
- **Findings/results:** The paper demonstrates its reduced-space algorithm in an IoT use case. Its optimality result is specific to its communication-range model and does not transfer automatically to earthquake epicenters or coverage grids.
- **Limitations/relevance:** SEISMICA does not represent sensor nodes, communication disks, data collection, or the paper's boundary-waypoint algorithm.
- **SEISMICA adaptation:** Configurable Wh/km, hover Wh/min, communication Wh/hour, verification overhead, battery reserve, and feasibility estimates make energy assumptions visible. This is an energy-accounting model inspired by the topic, not the paper's solution-space reduction method.

**Project guide remarks:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 7 - Week 3 Follow-Up and Week 4: Motivation, Problem Statement, Title, Objectives, and Scope

### Follow-up meeting on state-of-the-art comparison

**Motivation:** Earthquake-response decisions depend on timely situational awareness. Ground access can be obstructed and manual assessment is resource-intensive; a geographic event feed alone, however, does not tell responders which portions of a damaged region to search or how to track a response mission. A planning dashboard can bridge part of this information gap by joining earthquake locations, a user-defined search area, transparent route heuristics, and a stateful simulated mission workflow.

**Problem statement:** The baseline application visualizes recent earthquake events and calculates a short heuristic tour among selected epicenters. It does not, by that point-mode route alone, represent systematic area coverage, retain a mission lifecycle, show target-report verification, or compare alternative plans under explicit energy and priority assumptions. The project extends that existing platform with these planning and simulation functions while retaining the original route dashboard and distinguishing computational outputs from real aircraft observations.

**Project guide remarks - Week 3 follow-up:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

**Title options considered:**

1. SEISMICA - Earthquake Analysis and UAV Emergency Response Platform.
2. SEISMICA - Risk-Aware UAV Search Planning for Post-Earthquake Reconnaissance.
3. **SEISMICA - Tactical Intelligence for Earthquake Reconnaissance and UAV-Based Search and Rescue Planning (final title).**

### Objectives (maximum three)

1. Extend the live earthquake dashboard with a risk-weighted geographic coverage planner and compare its route with a lawnmower baseline.
2. Provide route, priority, and energy planning estimates that are configurable, explainable, and comparable while preserving the existing Nearest Neighbour (NN) plus 2-Opt baseline.
3. Implement a persisted mission workflow with reproducible simulated reports, a clearly labelled V-shaped verification simulation, and frontend visualizations that support inspection and re-planning.

### Scope

The project is a browser-based planning and demonstration platform. It ingests the public USGS GeoJSON feeds; filters and visualizes earthquake events; computes a capped epicenter route; allows a user to draw a rectangular geographic search region; builds a grid and risk proxy; estimates coverage, travel, time, and energy; compares heuristic alternatives; manages mission records in a local JSON file; and simulates progress and candidate-report verification. The system is limited to one locally hosted application instance and simulated UAV operations. It has no aircraft control, validated damage model, real sensor feed, survivor detection model, multi-UAV coordination, obstacle avoidance, calibrated battery telemetry, or validated field trial.

**Project guide remarks - Week 4 title/objectives/scope:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 8 - Week 4 Scope Continued; Week 5 High-Level Design; Week 6 Low-Level Design

### High-level design (Week 5)

The application is a React single-page interface connected to an Express REST API. The backend fetches and parses USGS event feeds for existing earthquake operations, solves the original epicenter tour, and hosts modular planning services for coverage, route alternatives, energy, priorities, simulated detections, and mission persistence. The frontend renders these outputs in React-Leaflet maps and Recharts charts; it does not independently reimplement those planning algorithms. The mission store is `backend/data/missions.json`, written by the backend using temporary-file replacement and rename.

```mermaid
flowchart LR
  U[Operator in React UI] -->|USGS-backed requests| API[Express REST API]
  U -->|Coverage, route and mission controls| API
  API --> USGS[USGS GeoJSON feeds]
  API --> TSP[NN + 2-Opt service]
  API --> CP[Coverage planner]
  API --> RA[Route alternatives and Pareto analysis]
  API --> EP[Energy and priority services]
  API --> DS[Seeded detection / V-profile simulation]
  API --> MS[(Local JSON mission store)]
  TSP --> U
  CP --> U
  RA --> U
  EP --> U
  DS --> U
  MS --> U
```

**Data flow:** The existing dashboard requests route, statistics, and histogram data from Express. Express fetches USGS summary GeoJSON (`all_day`, `all_week`, or `all_month`), normalizes event properties, and applies the selected magnitude/time window. The route endpoint sorts matching events by magnitude and caps the route at 40 points. Statistics refresh every 60 seconds in the frontend; the dispatched route has a separate 15-minute automatic refresh and manual refresh control. Historical events are returned as magnitude bins for the selected 7-day or 30-day histogram. The new modules submit region, earthquake, algorithm-weight, and scenario-energy inputs to the new REST endpoints. The backend returns plans and mission state; the frontend uses those responses for map layers, metrics, chart comparisons, status controls, and mission progress. The operator's simulated actions are persisted in the local mission JSON file.

**Project guide remarks - Week 5 high-level design:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

### Low-level design (Week 6)

**Core components and responsibilities**

| Component | Responsibility |
|---|---|
| `backend/server.js` | Express middleware, USGS feed requests, event normalization, original TSP endpoints, new planning/mission endpoints, validation/error responses, and health endpoint. |
| `backend/services/geo.js` | Geographic distance, clamping, and search-region validation. |
| `backend/services/coveragePlanner.js` | Grid generation, event-anchored risk proxy, footprint coverage, greedy stop selection, open-route 2-Opt, and lawnmower comparison. |
| `backend/services/routeAnalysis.js` | NN + 2-Opt baseline and priority-aware route alternatives, normalized objective, and Pareto-front selection. |
| `backend/services/energy.js` | Consistent Wh and time estimates under configurable scenario assumptions. |
| `backend/services/priority.js` | Weighted 0-100 urgency score, bands, factor explanation, and cell ranking. |
| `backend/services/missionStore.js` | Mission object creation, JSON persistence, and allowed state transitions. |
| `backend/services/detectionSimulation.js` | Seeded candidate-report simulation and illustrative V-profile verification result. |
| `frontend/src/App.js` | Original dashboard state, dispatch, theme, stats/history, plus navigation among the separate planning modules. |
| `frontend/src/components/ResearchWorkbench.js` | Region drawing, coverage metrics/maps, route comparison, missions, controls, candidate map markers, and V-profile animation. |
| `frontend/src/services/api.js` | Frontend HTTP client for existing and added endpoints. |

**Epicenter route mathematics:** Let φ and λ denote latitude and longitude in radians for two event points. With Earth radius (R=6371) km:

\[
a=\sin^2(\Delta\phi/2)+\cos(\phi_1)\cos(\phi_2)\sin^2(\Delta\lambda/2),\qquad
d=2R\operatorname{atan2}(\sqrt{a},\sqrt{1-a}).
\]

NN begins at the first event and repeatedly selects the nearest unvisited event; it is a greedy heuristic. The existing 2-Opt then examines pairs of tour edges ((a,b)) and ((c,d)), reversing the intermediate path segment if (d(a,c)+d(b,d)<d(a,b)+d(c,d)). The epicenter endpoint returns a closed loop to the first point. 2-Opt finds a local improvement and does not guarantee a globally optimal TSP tour.

**Multi-objective point-route score:** For candidate route (r), distance (D_r), estimated energy (E_r), and priority-arrival delay (P_r), the implementation computes the normalized weighted score

\[
J(r)=\frac{w_D(D_r/D_{max})+w_E(E_r/E_{max})+w_P(P_r/P_{max})}
{w_D+w_E+w_P}.
\]

Here each maximum is taken across the three generated candidate alternatives (with a floor of 1 to avoid zero division). Priority delay is the mean of `priorityScore × (arrivalRank - 1)` for visited points. Pareto membership is determined by dominance across the three metrics; area coverage is reported separately by the coverage planner.

**REST interface:** Existing endpoints retained: `GET /api/route?minMag=...&timeframe=...`, `GET /api/stats`, `GET /api/history`, and `GET /health`. Added endpoints: `POST /api/coverage/plan`; `POST /api/analysis/routes`; `POST /api/priority/score`; `GET/POST /api/missions`; `GET /api/missions/:id`; `PATCH /api/missions/:id/status`; `PATCH /api/missions/:id/priority`; `PATCH /api/missions/:id/progress`; `PATCH /api/missions/:id/candidates/:candidateId/priority`; `POST /api/missions/:id/candidates/simulate`; `POST /api/missions/:id/candidates/:candidateId/verify`; and `POST /api/missions/:id/replan`.

**Computational considerations:** For `n` epicenters, the pairwise distance matrix and NN selection each require `O(n^2)` work; the route API caps `n` at 40. Each 2-Opt pass checks `O(n^2)` edge-pair candidates and repeats until no improving reversal remains; coverage uses this refinement only through 180 stops. For `C <= 400` grid cells and footprint neighborhood size `F`, the coverage heuristic makes at most `C` greedy selections and evaluates candidate marginal neighborhoods, giving an upper bound on the order of `O(C^2 F)` for its scoring loop, plus open-path 2-Opt work. Priority scoring is constant work per item; ranking `C` cells is `O(C log C)`. Mission JSON updates read and rewrite the persisted collection, so their cost grows with total JSON size. These descriptions characterize the implementation, not the cited papers.

**Modern tools identification** is detailed on Page 9, matching the template's separate Week 6 activity.

**Project guide remarks - Week 6 low-level design and tools:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 9 - Week 6 Tools Continued; Weeks 7-9: Implementation, Testing, Results, and Discussion

### Modern Tools Identification (Week 6)

| Tool/library | Actual use in SEISMICA | Reason for use |
|---|---|---|
| Node.js and Express 5 | Backend runtime and REST APIs | Fits the existing JavaScript backend and supports modular service endpoints. |
| Axios | Backend HTTP client for USGS GeoJSON requests | Existing dependency with request timeout and response-error handling. |
| React 19 | Frontend single-page interface | Existing component-based interface and state management. |
| React-Leaflet 5 and Leaflet 1.9 | Geographic visualization, region selection, route/grid/candidate layers | Makes geographic map and interactive overlays available in the existing UI. |
| Recharts 3 | Earthquake histogram and route-comparison chart | Existing SVG-based charting dependency for metric comparisons. |
| Native Node.js modules (`fs`, `path`, `crypto`) | Atomic JSON persistence, path handling, and mission IDs | Lightweight local persistence without a new database service. |
| Node test runner and React Testing Library | Backend service/API tests and frontend interaction tests | Validate algorithms, API workflow, persistence, controls, and rendering without adding a test platform. |
| USGS GeoJSON feeds | Earthquake event source for the original platform | Public earthquake event source; availability requires an internet connection. |
| Stadia Maps/OpenMapTiles and OpenStreetMap tiles | Dark layer in Epicenter Routing and OSM layers in research modules | Contextual map baselayers; tile use requires network access and attribution. |

### Week 7 - Risk-weighted coverage implementation

The user draws a rectangular region by selecting two map points. The backend converts the region to a grid with cell size and longitude spacing adjusted approximately for latitude. A guard limits a plan to 400 cells. Earthquake magnitude, depth, and Haversine distance to the selected event generate a transparent risk proxy; simulated reports can provide local boosts during re-planning. A circular footprint measured in grid-cell units determines which neighboring cells are covered by a candidate stop. A greedy marginal-coverage score balances risk, newly covered cell count, and distance to the candidate. The route is refined by open-path 2-Opt when it contains at most 180 stops; a complete alternating-row lawnmower route is returned as a baseline.

**Coverage formulas and assumptions**

For event magnitude `M`, depth `z` km, cell distance `d` km, and cell size `s` km:

\[
R_{base}=\operatorname{clip}\left(\frac{M-2}{6},0.08,1\right)
\exp\left(-\frac{d}{\max(8,5s)}\right)
\operatorname{clip}\left(1.15-\frac{z}{100},0.25,1\right).
\]

This is a planning proxy, not a validated earthquake damage or human-impact model. The next stop maximizes the implementation's heuristic score:

\[
S(c)=\frac{\left(\sum_{i\in N_c^{new}}R_i\right)^{w_r}
\left|N_c^{new}\right|^{w_c}}
\left(d(c, UAV)+0.18s\right)^{w_d},
\]

where `N_c^new` denotes previously uncovered cells within the candidate stop's circular footprint. The sum of risk over covered cells divided by total grid risk is reported as risk-weighted coverage. Repeated cell-footprint hits divided by all such hits produce the stated footprint-overlap estimate. This metric is not a continuous sensor-swath or real flight-line overlap model.

**Screenshot placement:** Use *Screenshot 2026-11-27 165303.png* for the region-selection/grid view and *Screenshot 2026-11-27 165332.png* for the computed coverage comparison. Captions and qualifications are in the screenshot register on Page 12.

**Project guide remarks - Week 7 implementation:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

### Week 8 - Route alternatives and energy-aware calculations

The route-analysis service receives a common set of 2-40 points. It compares the current NN + 2-Opt method with a priority-first ordering and a weighted priority/distance ordering. Candidate cost includes closed-loop Haversine distance, estimated energy, and priority-weighted arrival-rank delay; the user weights are normalized when calculating the combined score. A dominance check identifies non-dominated candidates across distance, energy, and priority delay. All candidates visit all input points exactly once, so point coverage is 100% in this mode; it is not area coverage.

For distance `D` km, speed `v` km/h, Wh/km rate `e_d`, hover `t_h` minutes at rate `e_h` Wh/min, communication rate `e_c` Wh/h, and verification overhead `E_v`:

\[
T_{cruise}=60D/v,\qquad
E_{total}=D e_d+t_h e_h+(T_{cruise}/60)e_c+E_v,
\]

\[
E_{remaining}=\max(0,E_{capacity}-E_{total}),\qquad
feasible=(E_{total}\le E_{capacity}).
\]

These are configurable scenario estimates. They omit aircraft-specific power curves, weather, payload, acceleration, battery aging, and operational reserve policy. Under the current constant Wh/km model, energy and distance are correlated; a Pareto plot cannot imply independent physical energy optimization.

**Screenshot placement:** *Screenshot 2026-11-27 165545.png* shows weights and energy settings; *Screenshot 2026-11-27 165555.png* shows a distance/energy chart. Values shown are one UI state, not a controlled benchmark.

**Project guide remarks - Week 8 implementation follow-up:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

### Week 9 - Mission management implementation

A mission contains a generated UUID, associated earthquake, selected region, priority, status, simulated UAV assignment, planned route, coverage grid and metrics, visited cell IDs, progress, energy estimate, candidate reports, timestamps, and source/assumption labels. The JSON store uses write-to-temporary-file followed by rename to reduce partial-write risk. A transition table constrains status updates. The UI exposes mission selection, assignment, start, search-step simulation, candidate generation, verification, resume/completion, priority overrides, and re-planning. Re-planning starts from the last simulated position and removes already visited cells from the remaining route.

**Mission state flow:** `planned -> assigned -> in_progress -> searching -> candidate_detected -> target_verification -> searching -> completed`; cancellation is allowed from active states. Some transitions can return from verification to candidate/search states according to the explicit transition map. This is a software simulation and does not command a real UAV.

**Screenshot placement:** *Screenshot 2026-11-27 165616.png* shows the mission record and status/priority/energy cards; *Screenshot 2026-11-27 165625.png* shows the mission's coverage grid and route. These screenshots show a persisted demo state and do not establish general mission feasibility.

**Project guide remarks - Week 9 implementation follow-up:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 10 - Weeks 10-11: Implementation Follow-Up Meetings

### Week 10 - Priority, battery budgeting, and replanning

Priority is deliberately separate from USGS magnitude class. The backend forms a 0-100 weighted normalized score from earthquake magnitude scaled by 8, affected-area risk, candidate confidence, urgency, and proximity `exp(-d/50)`. Default factor weights are 0.25, 0.25, 0.20, 0.20, and 0.10. Configurable weights are clamped and normalized; bands are Critical at 80+, High at 60+, Medium at 35+, and Low below 35. An operator can override mission or candidate levels; explanation text distinguishes heuristic score factors and overrides. Pending tasks are sorted by score for mission listing and planning. This adapts the broad concept of dynamic task prioritization, not the papers' connectivity-based score.

Energy accounting separates distance energy, hover energy, communication energy, and verification overhead. The route and coverage forms expose energy-related scenario inputs and capacity; mission cards show remaining energy/feasibility. The model does not read real aircraft telemetry. The epicenter dashboard retains its existing battery/range simulation, whose calculations live in the frontend utility and use user-entered capacity, range, speed, and Wh/km inputs.

**Project guide remarks - Week 10 implementation follow-up:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

### Week 11 - Candidate reports and V-profile confirmation simulation

Candidate reports are generated inside the selected region using a deterministic seeded pseudo-random generator for coordinates and confidence. Each report has an identifier, location, confidence, priority, status, timestamp, and source label. The timestamp records the time of simulation and therefore varies across runs even with a fixed seed. The user can reprioritize reports and initiate verification. The backend returns a four-point approach/descent/inspection/climb geometry and an illustrative confidence update:

\[
C_{after}=\min(0.99, C_{before}+0.18(1-C_{before})).
\]

The rule and confirmation threshold are demonstration logic, not a trained model or evidence of improved recognition. Verification time and energy overhead are estimates; the frontend animates the returned profile and overlays the candidate and simulated path on the mission map.

**Screenshot placement:** The mission screenshots on Page 9 show the map location for the candidate workflow. For a final presentation or report, capture a separate verification state after choosing “RUN V-SHAPED VERIFY” if available; none of the supplied screenshots clearly shows the active V-shaped animation or a candidate's before/after result, so the current screenshots should not be captioned as proof of that animation.

**Project guide remarks - Week 11 implementation follow-up:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 11 - Week 12: Testing, Fine-Tuning, Experimental Results, and Discussion

### Testing completed

**Backend:** The automated Node.js test suite passed **10/10 tests**. It covers deterministic coverage planning, risk/grid metrics and region limits; remaining-area re-planning; energy components; priority bands; route candidates/Pareto behavior; 2-Opt cost non-increase; seeded candidate and verification outputs; JSON persistence and lifecycle transitions; and an HTTP integration path from coverage and route planning through mission progress, reports, re-planning, verification, and invalid-region handling.

**Frontend:** React Testing Library passed **3/3 tests** for coverage region/planning controls, route-analysis request wiring and result rendering, and the empty-mission state. The optimized production build completed successfully. Backend server and service files passed `node --check` syntax validation.

**Validation limits:** These checks establish software behavior under their test cases, not real-world route safety, flight feasibility, detection accuracy, or actual disaster response benefit. The test suite mocks Leaflet and does not contain visual browser automation or field hardware tests.

### Observed coverage-plan UI scenario (screenshot snapshot only)

The supplied *Screenshot 2026-11-27 165332.png* displays one user-configured scenario. It reports 100% grid coverage for both routes; 357 lawnmower stops and 1,555.63 km; and 41 risk-weighted stops and 562.79 km. The displayed energy estimates are 18,686.9 Wh and 6,757.8 Wh respectively; both are marked over the configured 500 Wh budget. The enhanced route shows 0 uncovered cells in that UI state. These numbers are transcribed from the screenshot and are **not** general performance results, repeated benchmark measurements, measured battery usage, or a validated efficiency claim. The application does not currently report an experimental confidence interval or field comparison.

### Observed epicenter-route UI snapshot

The supplied *Screenshot 2026-11-27 165055.png* shows a live-feed state with 40 route waypoints, an NN distance of 78,213 km and an optimized distance of 70,852 km. The screenshot's data window and fetched event set define that one snapshot; it must not be presented as a stable system-level improvement. The original route algorithm measures a closed tour over a capped set of geographic epicenters, not a physically executable aircraft flight plan.

### Discussion

The integrated application demonstrates how event visualization, grid coverage, route alternatives, mission state, energy assumptions, and simulated reports can be connected through a working frontend/backend. The tests support deterministic and inspectable software behavior. The screenshot state illustrates that an optimized route may still exceed its energy budget; feasibility is therefore surfaced rather than hidden. Further evaluation should use fixed, documented regions and seeds, repeated runs, baselines, and field-calibrated energy/sensor models before making claims about operational benefit.

**Project guide remarks:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 12 - Week 13: Final Working Model

### Final model summary

The final SEISMICA model retains the original **EPICENTER ROUTING** dashboard and adds the distinct **SEARCH COVERAGE**, **ROUTE ANALYSIS**, and **MISSIONS** modules. The interface presents earthquake statistics, event maps and the magnitude histogram alongside area plans, route alternatives, energy estimates, saved missions, and candidate-report simulations. A theme provider supports a persistent light/dark toggle; CSS includes responsive breakpoints at 1050 px and 640 px. Automated tests mock Leaflet and do not validate the mobile layout visually. Route and coverage services are callable through Express and integrated with the React interface; missions survive a backend restart through local JSON persistence.

**Final screenshots and suggested figure placement**

| Suggested figure | Supplied screenshot | What it visibly documents | Caption / qualification |
|---|---|---|---|
| Fig. 1 | `Screenshot 2026-11-27 165055.png` | Main Epicenter Routing dashboard, magnitude/time controls, live map, route pipeline, NN/2-Opt visualization. | “SEISMICA epicenter route dashboard during a live USGS feed snapshot.” State that event counts and route distances are time-specific. |
| Fig. 2 | `Screenshot 2026-11-27 165104.png` | Existing drone parameter controls (capacity, range, cruise speed, consumption) and route map. | “User-configurable parameters for the existing route/battery simulation.” Values are inputs in the shown state, not aircraft specifications. |
| Fig. 3 | `Screenshot 2026-11-27 165110.png` | Focused 2-Opt route and baseline comparison. | “Epicenter route comparison with the optimized tour selected.” Do not call the tour a flight-tested path. |
| Fig. 4 | `Screenshot 2026-11-27 165303.png` | Search Coverage module with event anchor, rectangle/grid, map region and planning controls. | “User-defined search rectangle and generated grid in Search Coverage.” The proxy is scenario risk, not assessed structural damage. |
| Fig. 5 | `Screenshot 2026-11-27 165332.png` | Coverage and risk-weighted coverage cards, baseline/enhanced distance/energy comparison, uncovered count and budget status. | “Coverage planner comparison for one configured scenario.” Include screenshot values only as illustrative state data and note both plans exceed the shown battery budget. |
| Fig. 6 | `Screenshot 2026-11-27 165504.png` | Coverage parameters and map grid before/while configuring a scenario. | “Search-region configuration and route overlay.” |
| Fig. 7 | `Screenshot 2026-11-27 165545.png` | Route-analysis weights, speed, battery, energy, hover, and communication controls. | “Configurable route-analysis objective and energy assumptions.” |
| Fig. 8 | `Screenshot 2026-11-27 165555.png` | Distance/energy comparison chart and selected point-mode analysis. | “Alternative route distance and energy estimates for one event set.” Note that these are model outputs and energy correlates with distance under constant Wh/km. |
| Fig. 9 | `Screenshot 2026-11-27 165616.png` | Mission list and details: status, priority, assignment, progress, ETA and energy. | “Mission dashboard in a saved planned-mission state.” Values are state-specific scenario estimates. |
| Fig. 10 | `Screenshot 2026-11-27 165625.png` | Search-area risk grid, route, and mission map. | “Grid and planned route associated with a simulated mission.” The supplied image does not itself show a real detection or aircraft. |

**Not evidenced by the supplied screenshots:** No supplied image clearly captures the candidate verification animation in progress. If the presentation needs to show that visual, capture it from the running app; do not substitute a mockup or assert that the current screenshots demonstrate it.

**Project guide remarks:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

---

## Page 13 - Week 14: Report Writing and Plagiarism Check

### Academic writing and integrity notes

This report distinguishes the papers' methods and findings from SEISMICA's own engineering adaptations. It does not claim to reproduce any IEEE experiment, implement a trained machine-learning detector, use a radar, control a physical aircraft, or demonstrate a real survivor identification. Any screenshot metric is identified as a scenario snapshot, and all estimates are labelled as planning estimates. Before submission, the project team should run its institution's required similarity check, verify all bibliographic details against the library/IEEE record, and confirm the exact cover-page identities and review dates.

### References (IEEE style; newest publication year first)

[1] A. A. Abdellatif, A. Elmancy, A. Mohamed, A. Massoud, W. Lebda, and K. K. Naji, “PDSR: Efficient UAV Deployment for Swift and Accurate Post-Disaster Search and Rescue,” *IEEE Internet of Things Magazine*, vol. 8, no. 3, pp. 149-156, May 2025, doi: 10.1109/IOTM.001.2400139.

[2] Z. Ye, J. Jiang, H. Liu, X. Lu, H. Li, and Q. Li, “Three-Dimension UAV Path Planning Using Ant Colony Optimization, Genetic Algorithm and Particle Swarm Optimization,” in *Proc. 2025 IEEE International Conference on Unmanned Systems (ICUS)*, 2025, doi: 10.1109/ICUS66297.2025.11294349.

[3] H. Liu, Y. P. Tsang, C. K. M. Lee, Y. Wang, and F.-Y. Wang, “Internet of UAVs to Automate Search and Rescue Missions in Post-Disaster for Smart Cities,” in *Proc. 2024 IEEE Intelligent Vehicles Symposium (IV)*, pp. 614-619, 2024, doi: 10.1109/IV55156.2024.10588641.

[4] N. Aydin, O. Yilmaz, M. Deveci, and Z. Lv, “Heuristics Based Optimization for Multidepot Drone Location and Routing Problem to Detect Post-Earthquake Damages,” *IEEE Transactions on Intelligent Transportation Systems*, vol. 25, no. 1, pp. 850-858, Jan. 2024, doi: 10.1109/TITS.2022.3190698.

[5] H. M. Balanji and E. Yanmaz, “Priority-Based Dynamic Multi-UAV Positioning for Multi-Target Search and Connectivity,” in *Proc. 2024 IEEE Wireless Communications and Networking Conference (WCNC)*, 2024, doi: 10.1109/WCNC57260.2024.10570621.

[6] S. Gu, C. Luo, Y. Luo, and X. Ma, “Jointly Optimize Throughput and Localization Accuracy: UAV Trajectory Design for Multiuser Integrated Communication and Sensing,” *IEEE Internet of Things Journal*, vol. 11, no. 24, pp. 39497-39511, Dec. 2024, doi: 10.1109/JIOT.2024.3444901.

[7] L. Bostelmann-Arp, C. Steup, and S. Mostaghim, “Free-Form Coverage Path Planning of Quadcopter Swarms for Search and Rescue Missions Using Multi-Objective Optimization,” in *Proc. 2024 IEEE Congress on Evolutionary Computation (CEC)*, 2024, doi: 10.1109/CEC60901.2024.10611984.

[8] S. He, H. Qin, and K. Wang, “V-Shaped Trajectory Planning of Search and Rescue UAV Based on Target Detection,” in *Proc. 2024 6th International Conference on Artificial Intelligence and Computer Applications (ICAICA)*, pp. 24-28, 2024, doi: 10.1109/ICAICA63239.2024.10823057.

[9] S. Krishnan, M. Nemati, S. W. Loke, J. Park, and J. Choi, “Energy-Efficient UAV-Assisted IoT Data Collection via TSP-Based Solution Space Reduction,” in *Proc. GLOBECOM 2023 - 2023 IEEE Global Communications Conference*, 2023, doi: 10.1109/GLOBECOM54140.2023.10437381.

**Project guide remarks:** [For guide use]  
**Project guide and student team signature with date:** [Reserved]

**Mini Project Coordinators (as printed in the supplied template):** Prof. Shridevi A. Desai; Prof. Spoorti Admani.  
**HOD, MEL:** [As per department confirmation]

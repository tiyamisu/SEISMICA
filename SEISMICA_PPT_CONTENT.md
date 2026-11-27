# SEISMICA - Review 1 Presentation Content

> **Template alignment:** This content follows the supplied 12-slide *MPW Review Phase 1 PPT Template* in its original order and preserves each slide title. Keep each slide concise in the final deck. Unknown student USNs, faculty name, section, and team number are not invented; confirm them before submission. The project is described from the repository and the supplied screenshots. All route, energy, and detection values are estimates or simulations unless explicitly identified as a screenshot snapshot.

---

## Slide 1 - Cover

**B.M.S. College of Engineering**  
(Autonomous Institute, Affiliated to VTU, Belagavi)  
**Department of Machine Learning**  
(UG Program: B.E. in Artificial Intelligence and Machine Learning)

**Course:** Mini Project Work  
**Course Code:** 24AM5PWMPW

### SEISMICA - Tactical Intelligence for Earthquake Reconnaissance and UAV-Based Search and Rescue Planning

**Review - 1**  
**Date:** 28-11-2026 *(as printed in the supplied template; verify with the project calendar)*

**Presented by:**

- Tiyasha Sarkar - USN: [enter verified USN]
- [Student 2 - USN, if applicable]
- [Student 3 - USN, if applicable]

**Faculty In-Charge:** Dr./Prof. [name to be confirmed]  
**Designation:** [Assistant Professor / Associate Professor / Professor]  
**Semester & Section:** V Semester, [section]  
**Team Number:** [confirm]

**Visual:** College logo if already in the supplied template.  
**Speaker note:** Introduce SEISMICA as an extension of an existing earthquake visualization and route-planning application into a research-inspired reconnaissance planning and mission simulation platform.

---

## Slide 2 - Agenda

- Introduction
- Problem Statement
- Literature Review - nine supplied peer-reviewed IEEE papers, newest to oldest
- Objectives and Scope of the Project
- High level Design
- Low Level Design
- Modern Tools Identification
- References

**Speaker note:** Follow this sequence, which matches the review template. Keep the literature discussion comparative: identify research ideas and limitations, then show the smaller, honest adaptation made in SEISMICA.

---

## Slide 3 - Introduction / Problem Statement

### Introduction

- Earthquake response needs early geographic situational awareness and prioritization.
- SEISMICA ingests earthquake event GeoJSON from the public USGS feeds and presents event statistics, filters, maps, a historical magnitude histogram, and a heuristic epicenter route.
- The enhanced application adds a distinct search-area coverage planner, route trade-off analysis, and persisted mission workflow.
- All UAV motion, battery, and candidate-target values are planning simulations; the application does not control aircraft or perform real survivor detection.

### Problem Statement

> An epicenter-to-epicenter tour visualizes earthquake locations but does not itself plan a systematic sweep of a selected affected area, track search tasks through a mission lifecycle, or make the assumptions behind route energy and target verification explicit.

**Visual:** Small left-to-right problem graphic: *USGS events -> choose search region -> plan coverage/route -> manage simulated mission*.  
**Speaker note:** Explain the boundary: SEISMICA is a software planning demonstrator for reconnaissance, not an operational dispatch or sensor-detection system.

---

## Slide 4 - Literature review

| AUTHOR / TITLE / YEAR | APPLIED METHODOLOGY / ALGORITHM USED | FINDINGS | RESULTS | LIMITATIONS |
|---|---|---|---|---|
| A. A. Abdellatif et al., “PDSR: Efficient UAV Deployment for Swift and Accurate Post-Disaster Search and Rescue,” 2025 [1] | Multi-tier UAV swarm framework; multi-modal sensing, communication, and machine-learning data fusion | Integrates UAV sensing and communications as a post-disaster response architecture | Article presents an architecture and discusses challenges; no result is reproduced in SEISMICA | Assumes sensor-equipped swarm and fusion capability; SEISMICA implements only a mission/report simulation |
| Z. Ye et al., “Three-Dimension UAV Path Planning Using ACO, GA and PSO,” 2025 [2] | MAGP combines ACO, genetic algorithm, and particle swarm optimization with adaptive and phased fusion strategies | Population-based hybrid method for 3-D disaster path planning | Paper reports better path quality, search efficiency, and stability than traditional ACO/GA/PSO in its simulated mountain scenario | SEISMICA has no terrain elevation, collision avoidance, flight dynamics, or MAGP implementation |
| H. Liu et al., “Internet of UAVs to Automate Search and Rescue Missions in Post-Disaster for Smart Cities,” 2024 [3] | 3-D SAR mission model; life-detection radar; Improved Multi-Verse Optimizer (IMVO) | Optimizes search path for coverage, time, and survivors found in a photorealistic urban simulation | Simulation demonstrates generated paths and discusses search time/survivor count | No radar, urban 3-D model, or IMVO exists in SEISMICA |
| N. Aydin et al., “Heuristics Based Optimization for Multidepot Drone Location and Routing Problem to Detect Post-Earthquake Damages,” 2024 [4] | Grid importance, candidate depots, uncertain service times, exact model, and two ACO variants | Incorporates critical facilities and changing grid importance in location-routing | ACO produced similar-quality results with much lower CPU time on the paper's instances; exact method optimal only at small scale | SEISMICA does not include depots, sorties, fleet assignment, facility inventory, uncertain durations, or ACO |

**Visual:** Retain the template's literature table. Use small, readable text; explain each paper verbally rather than adding full abstracts.  
**Speaker note:** These papers cover architectural, optimization, and simulation contributions. SEISMICA adapts selected concepts rather than claiming to reproduce them.

---

## Slide 5 - Literature review continued

| AUTHOR / TITLE / YEAR | APPLIED METHODOLOGY / ALGORITHM USED | FINDINGS | RESULTS | LIMITATIONS |
|---|---|---|---|---|
| H. M. Balanji and E. Yanmaz, “Priority-Based Dynamic Multi-UAV Positioning for Multi-Target Search and Connectivity,” 2024 [5] | Event-driven search/relay UAV positioning; connectivity-based priority | Couples search speed with maintaining target/search UAV network connectivity | Reports up to 60% improvement in network formation and connectivity over a planner without connectivity priorities | SEISMICA's priority is an adapted urgency heuristic; no relay UAV or radio connectivity model |
| S. Gu et al., “Jointly Optimize Throughput and Localization Accuracy: UAV Trajectory Design for Multiuser Integrated Communication and Sensing,” 2024 [6] | Throughput and CRB models; TSP initialization; successive convex approximation | Models communication/sensing trade-offs and dynamically updated trajectory planning | Numerical studies report rate/CRB trade-off benefits in the paper's radio model | SEISMICA has no radio channel, user association, CRB, or convex optimizer |
| L. Bostelmann-Arp et al., “Free-Form Coverage Path Planning of Quadcopter Swarms for Search and Rescue Missions Using Multi-Objective Optimization,” 2024 [7] | Graph-based multi-objective evolutionary path planning in forest terrain | Balances target miss probability and path length using forest/target priors | Demonstrated in the paper's forestry scenario; no transferable benchmark result is asserted here | SEISMICA uses rectangular cells, greedy footprint set cover, one simulated UAV, and 2-Opt; not the evolutionary swarm method |
| S. He, H. Qin, and K. Wang, “V-Shaped Trajectory Planning of Search and Rescue UAV Based on Target Detection,” 2024 [8] | Diagonal descent, close inspection, and climb/rejoin after candidate detection | Uses a closer observation pass to address uncertain aerial recognition | Paper reports simulation improvements in recognition accuracy/stability over straight flight | SEISMICA's V-profile and confidence change are illustrative only; there is no detector or validated flight model |
| S. Krishnan et al., “Energy-Efficient UAV-Assisted IoT Data Collection via TSP-Based Solution Space Reduction,” 2023 [9] | Communication-range-aware TSP variant; boundary-waypoint reduction; joint energy consideration | Proves optimal waypoints lie on sensor communication-range boundaries under its model | Demonstrates a low-complexity data-collection method in an IoT use case | SEISMICA has no sensor communication regions; its energy estimates do not implement the paper's geometric reduction |

**Visual:** Use the second literature table. Use citation numbers matching Slide 10.  
**Speaker note:** Research gap synthesis: research methods rely on real sensing, 3-D geography, communications, multiple UAVs, or application-specific models. The feasible project contribution is an integrated, inspectable planning simulation with explicit assumptions.

---

## Slide 6 - Objectives / Scope

### Objectives

1. Add a risk-weighted search-area coverage planner and compare it with a lawnmower baseline.
2. Compare epicenter route alternatives using explicit distance, priority, and scenario energy/time assumptions while retaining NN + 2-Opt.
3. Add locally persisted search missions with reproducible simulated reports, priority controls, and an illustrative V-profile verification workflow.

### Scope

- **Included:** Live USGS GeoJSON ingestion; event filtering/map/statistics/history; epicenter routing; grid-based area coverage; weighted route comparisons; priority scoring; mission persistence; seeded report and verification simulations; React maps/charts.
- **Boundaries:** Single locally hosted app; rectangular grid regions; at most 400 cells; up to 40 points in route analysis; one simulated UAV workflow; local JSON persistence.
- **Not included:** UAV hardware control, real telemetry, trained computer vision, radar, validated earthquake damage/population risk, multi-UAV swarm, 3-D obstacle avoidance, field trials.

**Visual:** Objectives on left, “Included / Not included” scope graphic on right.  
**Speaker note:** Explain that the scope is intentionally bounded by the repository's data and technology stack. The output supports planning discussion, not deployment decisions without field validation.

---

## Slide 7 - High Level Design

```mermaid
flowchart LR
  Operator[React operator interface] -->|REST/JSON| API[Express backend]
  API <--> USGS[USGS GeoJSON feeds]
  API --> TSP[Existing epicenter NN + 2-Opt]
  API --> Coverage[Risk-grid coverage service]
  API --> Routes[Priority-aware route analysis]
  API --> Energy[Energy and priority services]
  API --> Mission[Mission and verification services]
  Mission <--> Store[(missions.json)]
  TSP --> UI[Leaflet maps / Recharts / mission panels]
  Coverage --> UI
  Routes --> UI
  Energy --> UI
  Mission --> UI
```

**Main data flow**

1. React requests earthquake route/statistics/history; Express fetches and parses USGS feeds.
2. Operator configures a rectangle, route weights, or mission action in the relevant module.
3. React submits JSON to Express; modular services validate inputs and return algorithm outputs/estimates.
4. Mission changes are persisted in a local JSON store; responses update map overlays, charts, status, and metrics.

**Visual:** Use the flowchart as the slide's central architecture illustration; label the USGS source and local mission store distinctly.  
**Speaker note:** The frontend calls centralized API helpers; algorithm logic lives in backend services. Existing routes remain available alongside the added modules.

---

## Slide 8 - Low Level Design

### Main algorithms

- **Epicenter routing:** Haversine pairwise distances -> NN tour -> closed-tour 2-Opt. USGS route input is sorted by magnitude and capped at 40 waypoints.
- **Coverage planner:** Validate rectangle -> generate latitude-adjusted grid (max 400 cells) -> calculate magnitude/depth/distance risk proxy -> greedy circular-footprint marginal set cover -> open-route 2-Opt when route has at most 180 stops -> compare lawnmower sweep.
- **Route analysis:** Same points to NN + 2-Opt baseline, priority-first and weighted-priority alternatives -> normalized distance/energy/priority-arrival score -> Pareto dominance filter.
- **Priority:** Normalized weighted score over magnitude, area risk, confidence, urgency, and proximity -> Critical/High/Medium/Low bands; operator overrides remain explicit.
- **Mission:** Validate state transition -> update persisted mission/progress -> optionally simulate seeded report -> verify with four-point V-profile -> replan unvisited grid from last simulated position.
- **Scale:** NN and pairwise distances are `O(n^2)`, with at most 40 route points. Coverage is capped at 400 cells; the straightforward greedy scoring loop is quadratic in cell count times footprint neighborhood size, followed by bounded-size local 2-Opt refinement.

### Key models

\[
R_{cell}=clip((M-2)/6,0.08,1)\,e^{-d/\max(8,5s)}\,clip(1.15-z/100,0.25,1)
\]

\[
E_{Wh}=D e_d+t_h e_h+(T_{cruise}/60)e_c+E_{verify},\qquad T_{cruise}=60D/v
\]

Priority: weighted normalized mean of `M/8`, risk, confidence, urgency, and `exp(-d/50)`; default weights `0.25, 0.25, 0.20, 0.20, 0.10`. These are SEISMICA's explicit scenario formulas, not equations claimed as reproductions of the papers.

**Visual:** Compact 5-stage algorithm pipeline or pseudocode. Avoid putting all equations on the screen if the template's typography becomes too small.  
**Speaker note:** Emphasize the distinction between point-route coverage and area-grid coverage, and state that estimated energy is not telemetry.

---

## Slide 9 - Modern Tools Identification

| Tool | Purpose in the implemented project |
|---|---|
| Node.js 18+ / Express 5 | Backend runtime and REST endpoints |
| Axios | Timed USGS GeoJSON requests |
| React 19 | Frontend modules and dashboard state |
| React-Leaflet 5 / Leaflet 1.9 | Event, route, region, grid, and candidate maps |
| Recharts 3 | Magnitude histogram and route trade-off visualization |
| Node `fs`, `path`, `crypto` | Local mission JSON persistence, file paths, and UUIDs |
| Node test runner / React Testing Library | Service/API integration and component-interaction tests |
| USGS GeoJSON; Stadia Maps/OpenMapTiles and OpenStreetMap tiles | Event source and contextual map baselayers |

**Selection rationale:** Reuses the existing JavaScript stack and installed map/charting tools; lightweight file persistence avoids adding infrastructure. Internet access is required for USGS requests and map tiles.  
**Visual:** Use logos only where already available; otherwise a clean two-column tool/purpose table.  
**Speaker note:** The project does not include a machine-learning framework or trained model. Paper discussions of ML, radar, or radio sensing are not a claim about the implemented tool stack.

---

## Slide 10 - References

1. A. A. Abdellatif, A. Elmancy, A. Mohamed, A. Massoud, W. Lebda, and K. K. Naji, “PDSR: Efficient UAV Deployment for Swift and Accurate Post-Disaster Search and Rescue,” *IEEE Internet of Things Magazine*, vol. 8, no. 3, pp. 149-156, May 2025, doi: 10.1109/IOTM.001.2400139.
2. Z. Ye, J. Jiang, H. Liu, X. Lu, H. Li, and Q. Li, “Three-Dimension UAV Path Planning Using Ant Colony Optimization, Genetic Algorithm and Particle Swarm Optimization,” *2025 IEEE International Conference on Unmanned Systems (ICUS)*, 2025, doi: 10.1109/ICUS66297.2025.11294349.
3. H. Liu, Y. P. Tsang, C. K. M. Lee, Y. Wang, and F.-Y. Wang, “Internet of UAVs to Automate Search and Rescue Missions in Post-Disaster for Smart Cities,” *2024 IEEE Intelligent Vehicles Symposium (IV)*, pp. 614-619, 2024, doi: 10.1109/IV55156.2024.10588641.
4. N. Aydin, O. Yilmaz, M. Deveci, and Z. Lv, “Heuristics Based Optimization for Multidepot Drone Location and Routing Problem to Detect Post-Earthquake Damages,” *IEEE Transactions on Intelligent Transportation Systems*, vol. 25, no. 1, pp. 850-858, 2024, doi: 10.1109/TITS.2022.3190698.
5. H. M. Balanji and E. Yanmaz, “Priority-Based Dynamic Multi-UAV Positioning for Multi-Target Search and Connectivity,” *2024 IEEE WCNC*, 2024, doi: 10.1109/WCNC57260.2024.10570621.
6. S. Gu, C. Luo, Y. Luo, and X. Ma, “Jointly Optimize Throughput and Localization Accuracy: UAV Trajectory Design for Multiuser Integrated Communication and Sensing,” *IEEE Internet of Things Journal*, vol. 11, no. 24, pp. 39497-39511, 2024, doi: 10.1109/JIOT.2024.3444901.
7. L. Bostelmann-Arp, C. Steup, and S. Mostaghim, “Free-Form Coverage Path Planning of Quadcopter Swarms for Search and Rescue Missions Using Multi-Objective Optimization,” *2024 IEEE Congress on Evolutionary Computation (CEC)*, 2024, doi: 10.1109/CEC60901.2024.10611984.
8. S. He, H. Qin, and K. Wang, “V-Shaped Trajectory Planning of Search and Rescue UAV Based on Target Detection,” *2024 6th ICAICA*, pp. 24-28, 2024, doi: 10.1109/ICAICA63239.2024.10823057.
9. S. Krishnan, M. Nemati, S. W. Loke, J. Park, and J. Choi, “Energy-Efficient UAV-Assisted IoT Data Collection via TSP-Based Solution Space Reduction,” *GLOBECOM 2023 - IEEE Global Communications Conference*, 2023, doi: 10.1109/GLOBECOM54140.2023.10437381.

**Slide layout note:** The template offers ten reference slots. Nine are used; retain a readable font and shorten venue names as shown if needed.  
**Speaker note:** The complete author lists and full venue details are provided in the accompanying report content.

---

## Slide 11 - Suggestions / Questions

**Please share suggestions on:**

- Whether the proposed objectives and scope are feasible for the mini-project timeline.
- Whether the high-level and low-level design meet the expected review depth.
- Which search-coverage or route metrics should be prioritized in the next evaluation.
- What further validation is expected before claiming any operational benefit.

**Questions?**  
**Visual:** Keep the template's open discussion slide; no additional chart is needed.  
**Speaker note:** Invite feedback on methodology, bounded scope, evaluation, and academic presentation. Record actual feedback after the review; do not pre-fill guide remarks.

---

## Slide 12 - Thank you !

### Thank you!

**SEISMICA**  
Earthquake reconnaissance and UAV-based search planning

**Visual:** Preserve the template's closing slide. Optionally add a restrained crop of the Epicenter Routing screenshot or SEISMICA wordmark if the template allows.  
**Speaker note:** Close by restating the project's contribution as an integrated, transparent planning simulation built on the existing earthquake dashboard, with real-world sensing and flight validation reserved for future work.

---

## Screenshot placement guide (for slides)

| Screenshot | Recommended slide / use |
|---|---|
| `Screenshot 2026-11-27 165055.png` | Slide 3 or Slide 7: existing epicenter dashboard and overall interface. |
| `Screenshot 2026-11-27 165104.png` | Slide 3/8: legacy route and battery parameter controls. |
| `Screenshot 2026-11-27 165110.png` | Slide 8: visually distinguish NN baseline from selected 2-Opt tour. |
| `Screenshot 2026-11-27 165303.png` | Slide 7: coverage map and selected region/grid. |
| `Screenshot 2026-11-27 165332.png` | Slide 8: coverage and baseline comparison; annotate its 500 Wh over-budget state as illustrative. |
| `Screenshot 2026-11-27 165504.png` | Slide 6/7: coverage planning controls and map. |
| `Screenshot 2026-11-27 165545.png` | Slide 8: route analysis weights and energy assumptions. |
| `Screenshot 2026-11-27 165555.png` | Slide 8: distance/energy chart for one point-mode run. |
| `Screenshot 2026-11-27 165616.png` | Slide 7: mission status, priority, energy, and ETA cards. |
| `Screenshot 2026-11-27 165625.png` | Slide 7/8: mission search grid and planned route. |

**Visual evidence note:** These are screen captures of a particular interface state, not controlled experiments. No supplied image clearly shows the candidate target verification animation, so use a newly captured genuine application state if that visual is required.

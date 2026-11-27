'use strict';

const express = require('express');
const cors    = require('cors');
const axios   = require('axios');
const { buildCoveragePlan } = require('./services/coveragePlanner');
const { estimateEnergy } = require('./services/energy');
const { scorePriority } = require('./services/priority');
const { analyzeRoutes } = require('./services/routeAnalysis');
const { MissionStore } = require('./services/missionStore');
const { generateCandidates, verifyCandidate } = require('./services/detectionSimulation');

const app  = express();
const PORT = Number(process.env.PORT) || 5000;

// ─── USGS Feed URLs ───────────────────────────────────────────────────────────

const USGS_FEEDS = {
  '24h': 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
  '48h': 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson',
  '7d':  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson',
  '30d': 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson',
};

const TIMEFRAME_MS = {
  '24h': 24 * 60 * 60 * 1000,
  '48h': 48 * 60 * 60 * 1000,
  '7d':  7  * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

const MAX_ROUTE_POINTS = 40;
const AXIOS_OPTS = { timeout: 15_000, headers: { Accept: 'application/json' } };
const missions = new MissionStore();

const asyncRoute = (handler) => (req, res) => Promise.resolve().then(() => handler(req, res)).catch((err) => {
  const status = err.statusCode || 400;
  return res.status(status).json({ error: err.message || 'Invalid request.' });
});

// Existing JSON middleware above is retained; body size remains governed by Express defaults.

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors());
app.use(express.json());

// ═════════════════════════════════════════════════════════════════════════════
//  TSP SERVICE
// ═════════════════════════════════════════════════════════════════════════════

/** Great-circle distance (Haversine) — returns km */
function haversine(lat1, lon1, lat2, lon2) {
  const R   = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Build symmetric N×N distance matrix (Float64Array rows) */
function buildMatrix(points) {
  const n = points.length;
  const m = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = haversine(
        points[i].latitude, points[i].longitude,
        points[j].latitude, points[j].longitude,
      );
      m[i][j] = d;
      m[j][i] = d;
    }
  }
  return m;
}

/** Nearest-Neighbour greedy tour starting at index 0. Returns closed-loop. */
function nearestNeighbour(matrix) {
  const n       = matrix.length;
  const visited = new Uint8Array(n);
  const tour    = [0];
  visited[0]    = 1;
  for (let step = 1; step < n; step++) {
    const cur = tour[tour.length - 1];
    let best = -1, bestD = Infinity;
    for (let j = 0; j < n; j++) {
      if (!visited[j] && matrix[cur][j] < bestD) { bestD = matrix[cur][j]; best = j; }
    }
    tour.push(best);
    visited[best] = 1;
  }
  tour.push(0);
  return tour;
}

/** 2-Opt local search — mutates tour in-place, returns it. */
function twoOpt(tour, matrix) {
  const n = tour.length - 1;
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = tour[i - 1], b = tour[i], c = tour[j], d = tour[j + 1];
        if (matrix[a][c] + matrix[b][d] < matrix[a][b] + matrix[c][d] - 1e-10) {
          let lo = i, hi = j;
          while (lo < hi) { [tour[lo], tour[hi]] = [tour[hi], tour[lo]]; lo++; hi--; }
          improved = true;
        }
      }
    }
  }
  return tour;
}

/** Sum of all edges in a closed-loop tour */
function tourLength(tour, matrix) {
  let t = 0;
  for (let i = 0; i < tour.length - 1; i++) t += matrix[tour[i]][tour[i + 1]];
  return t;
}

/**
 * Full TSP pipeline.
 * Returns NN tour + timed 2-Opt tour with all metrics.
 */
function solveTSP(points) {
  const matrix = buildMatrix(points);

  // ── Nearest Neighbour ──────────────────────────────────────────────────────
  const t0NN  = process.hrtime.bigint();
  const nnTour = nearestNeighbour(matrix);
  const nnMs   = Number(process.hrtime.bigint() - t0NN) / 1e6;
  const nnDist = tourLength(nnTour, matrix);

  // ── 2-Opt ──────────────────────────────────────────────────────────────────
  const t0Opt  = process.hrtime.bigint();
  const optTour = twoOpt([...nnTour], matrix);
  const optMs   = Number(process.hrtime.bigint() - t0Opt) / 1e6;
  const optDist = tourLength(optTour, matrix);

  const efficiency = nnDist > 0
    ? parseFloat((((nnDist - optDist) / nnDist) * 100).toFixed(2))
    : 0;

  return {
    nnTour,
    nnDistance:         parseFloat(nnDist.toFixed(2)),
    nnExecutionMs:      parseFloat(nnMs.toFixed(3)),
    optimisedTour:      optTour,
    optimisedDistance:  parseFloat(optDist.toFixed(2)),
    twoOptExecutionMs:  parseFloat(optMs.toFixed(3)),
    efficiency,
  };
}

// ═════════════════════════════════════════════════════════════════════════════
//  HELPERS
// ═════════════════════════════════════════════════════════════════════════════

/** Parse raw USGS GeoJSON features into clean earthquake objects */
function parseFeatures(features, sinceMs = null) {
  const cutoff = sinceMs ? Date.now() - sinceMs : null;
  return features
    .map(({ id, properties: p, geometry: g }) => ({
      id,
      magnitude: p.mag,
      place:     p.place || 'Unknown location',
      time:      p.time,
      depth:     g.coordinates[2],
      longitude: g.coordinates[0],
      latitude:  g.coordinates[1],
    }))
    .filter(
      (q) =>
        q.magnitude != null && !isNaN(q.magnitude) &&
        typeof q.longitude === 'number' && typeof q.latitude === 'number' &&
        (cutoff === null || q.time >= cutoff),
    );
}

/** Resolve timeframe string to { url, sinceMs } */
function resolveTimeframe(tf = '24h') {
  const key = USGS_FEEDS[tf] ? tf : '24h';
  return {
    url:     USGS_FEEDS[key],
    sinceMs: TIMEFRAME_MS[key],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
//  ENDPOINTS
// ═════════════════════════════════════════════════════════════════════════════

// ── GET /api/stats ────────────────────────────────────────────────────────────
app.get('/api/stats', async (req, res) => {
  const { url, sinceMs } = resolveTimeframe(req.query.timeframe);
  try {
    const { data } = await axios.get(url, AXIOS_OPTS);
    const quakes   = parseFeatures(data.features, sinceMs);
    const mags     = quakes.map((q) => q.magnitude);
    const total    = quakes.length;

    return res.json({
      totalQuakes:  total,
      avgMagnitude: total ? parseFloat((mags.reduce((a, b) => a + b, 0) / total).toFixed(2)) : 0,
      maxMagnitude: total ? parseFloat(Math.max(...mags).toFixed(2)) : 0,
      minMagnitude: total ? parseFloat(Math.min(...mags).toFixed(2)) : 0,
      timestamp:    new Date().toISOString(),
      timeframe:    req.query.timeframe || '24h',
    });
  } catch (err) {
    console.error('[/api/stats]', err.message);
    return res.status(502).json({ error: 'Failed to fetch USGS stats.' });
  }
});

// ── GET /api/history ─────────────────────────────────────────────────────────
app.get('/api/history', async (req, res) => {
  const { url, sinceMs } = resolveTimeframe(req.query.timeframe || '7d');
  try {
    const { data } = await axios.get(url, AXIOS_OPTS);
    const quakes   = parseFeatures(data.features, sinceMs);

    const buckets = {};
    for (let i = 0; i <= 7; i++) buckets[`${i}-${i + 1}`] = 0;
    quakes.forEach(({ magnitude }) => {
      const floor = Math.min(Math.floor(magnitude), 7);
      buckets[`${floor}-${floor + 1}`] = (buckets[`${floor}-${floor + 1}`] || 0) + 1;
    });

    const bins  = Object.entries(buckets).map(([range, count]) => ({ range, count }));
    const times = quakes.map((q) => q.time).filter(Boolean);

    return res.json({
      bins,
      totalEvents: quakes.length,
      timeframe:   req.query.timeframe || '7d',
      dateRange: times.length
        ? { from: new Date(Math.min(...times)).toISOString(), to: new Date(Math.max(...times)).toISOString() }
        : null,
    });
  } catch (err) {
    console.error('[/api/history]', err.message);
    return res.status(502).json({ error: 'Failed to fetch USGS history.' });
  }
});

// ── GET /api/route ────────────────────────────────────────────────────────────
app.get('/api/route', async (req, res) => {
  const t0     = process.hrtime.bigint();
  const rawMag = req.query.minMag;
  const minMag = parseFloat(rawMag);

  if (!rawMag || isNaN(minMag)) {
    return res.status(400).json({ error: 'minMag must be a valid number.' });
  }

  const { url, sinceMs } = resolveTimeframe(req.query.timeframe);
  const execMs = () => parseFloat((Number(process.hrtime.bigint() - t0) / 1e6).toFixed(3));

  try {
    const { data }  = await axios.get(url, AXIOS_OPTS);
    const allQuakes = parseFeatures(data.features, sinceMs);

    const filtered = allQuakes
      .filter((q) => q.magnitude >= minMag)
      .sort((a, b) => b.magnitude - a.magnitude)
      .slice(0, MAX_ROUTE_POINTS);

    if (filtered.length === 0) {
      return res.json({
        route: [], nnRoute: [], totalDistanceKm: 0, nnDistanceKm: 0,
        optimisationEfficiency: 0, nnExecutionMs: 0, twoOptExecutionMs: 0,
        executionTimeMs: execMs(), timeframe: req.query.timeframe || '24h',
      });
    }

    if (filtered.length === 1) {
      return res.json({
        route: filtered, nnRoute: filtered, totalDistanceKm: 0, nnDistanceKm: 0,
        optimisationEfficiency: 0, nnExecutionMs: 0, twoOptExecutionMs: 0,
        executionTimeMs: execMs(), timeframe: req.query.timeframe || '24h',
      });
    }

    const {
      optimisedTour, optimisedDistance, nnTour, nnDistance,
      efficiency, nnExecutionMs, twoOptExecutionMs,
    } = solveTSP(filtered);

    return res.json({
      route:                  optimisedTour.slice(0, -1).map((idx) => filtered[idx]),
      nnRoute:                nnTour.slice(0, -1).map((idx) => filtered[idx]),
      totalDistanceKm:        optimisedDistance,
      nnDistanceKm:           nnDistance,
      optimisationEfficiency: efficiency,
      nnExecutionMs,
      twoOptExecutionMs,
      executionTimeMs:        execMs(),
      timeframe:              req.query.timeframe || '24h',
    });
  } catch (err) {
    console.error('[/api/route]', err.message);
    if (err.code === 'ECONNABORTED') return res.status(504).json({ error: 'USGS request timed out.' });
    if (err.response)               return res.status(502).json({ error: `USGS returned ${err.response.status}.` });
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// ── Research-inspired planning and simulated mission APIs ────────────────────
app.post('/api/coverage/plan', asyncRoute((req, res) => {
  const plan = buildCoveragePlan(req.body);
  return res.json({ ...plan, mode: 'simulated risk-weighted area coverage' });
}));

app.post('/api/analysis/routes', asyncRoute((req, res) => res.json(analyzeRoutes(req.body))));

app.post('/api/priority/score', asyncRoute((req, res) => {
  const { locations, earthquake, weights } = req.body || {};
  if (!Array.isArray(locations)) return res.status(400).json({ error: 'locations must be an array.' });
  return res.json({ ranked: locations.map((location) => ({ ...location, priority: scorePriority({ ...location, magnitude: earthquake?.magnitude ?? location.magnitude }, weights) })).sort((a, b) => b.priority.score - a.priority.score) });
}));

app.get('/api/missions', asyncRoute((_req, res) => res.json({ missions: missions.all().sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0)) })));

app.post('/api/missions', asyncRoute((req, res) => {
  const { earthquake, region, config = {}, priority } = req.body || {};
  const plan = buildCoveragePlan({ region, earthquake, config });
  const inspectMinutes = config.inspectMinutesPerStop == null ? 0.2 : Number(config.inspectMinutesPerStop) || 0;
  const energyEstimate = estimateEnergy({ distanceKm: plan.metrics.distanceKm, config: { capacityWh: config.capacityWh, speedKmh: config.speedKmh, whPerKm: config.whPerKm, hoverWhPerMinute: config.hoverWhPerMinute, communicationWhPerHour: config.communicationWhPerHour, hoverMinutes: plan.metrics.plannedStops * inspectMinutes } });
  const eventPriority = priority || scorePriority({ magnitude: earthquake?.magnitude, risk: plan.metrics.riskWeightedCoveragePercent / 100, urgency: 0.75, distanceKm: 0 });
  const mission = missions.create({ earthquake, region, planningConfig: config, priority: eventPriority, plannedRoute: plan.route, coverageGrid: { grid: plan.grid, cells: plan.cells }, totalCells: plan.metrics.totalCells, estimatedCompletionMinutes: plan.metrics.durationMinutes, energyEstimate, coverageMetrics: plan.metrics });
  return res.status(201).json({ mission, plan });
}));

app.get('/api/missions/:id', asyncRoute((req, res) => {
  const mission = missions.get(req.params.id);
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  return res.json({ mission });
}));

app.patch('/api/missions/:id/status', asyncRoute((req, res) => {
  const { status, assignedUav } = req.body || {};
  if (typeof status !== 'string') return res.status(400).json({ error: 'status is required.' });
  const mission = missions.transition(req.params.id, status, { assignedUav });
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  return res.json({ mission });
}));

app.patch('/api/missions/:id/priority', asyncRoute((req, res) => {
  const levels = { CRITICAL: 90, HIGH: 70, MEDIUM: 48, LOW: 20 };
  const level = String(req.body?.level || '').toUpperCase();
  if (!levels[level]) return res.status(400).json({ error: 'level must be CRITICAL, HIGH, MEDIUM, or LOW.' });
  const mission = missions.update(req.params.id, (current) => { current.priority = { score: levels[level], level, source: 'operator override', explanation: 'Operator-adjusted mission priority. It is independent of earthquake magnitude.' }; return current; });
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  return res.json({ mission });
}));

app.patch('/api/missions/:id/progress', asyncRoute((req, res) => {
  const mission = missions.update(req.params.id, (current) => {
    if (!['in_progress', 'searching', 'candidate_detected', 'target_verification'].includes(current.status)) throw new Error('Mission must be in progress before updating search progress.');
    const total = current.searchProgress.totalCells;
    const validIds = new Set((current.coverageGrid?.cells || []).map((cell) => cell.id));
    const visited = new Set(current.visitedCellIds || []);
    for (const id of Array.isArray(req.body?.visitedCellIds) ? req.body.visitedCellIds : []) if (validIds.has(id)) visited.add(id);
    const covered = Math.max(current.searchProgress.coveredCells, Math.min(total, visited.size));
    current.visitedCellIds = [...visited];
    const nextRouteIndex = Math.min(current.plannedRoute.length, Number(req.body?.routeIndex) || 0);
    const energyConfig = current.energyEstimate?.config || {};
    for (let i = current.searchProgress.routeIndex; i < nextRouteIndex; i++) {
      const stop = current.plannedRoute[i];
      const segmentKm = haversine(current.currentPosition || current.associatedEarthquake, stop);
      const inspectMinutes = current.planningConfig?.inspectMinutesPerStop == null ? 0.2 : Number(current.planningConfig.inspectMinutesPerStop) || 0;
      current.energyConsumedWh += segmentKm * (Number(energyConfig.whPerKm) || 0) + (Number(energyConfig.hoverWhPerMinute) || 0) * inspectMinutes;
      current.currentPosition = stop;
    }
    current.searchProgress = { coveredCells: covered, totalCells: total, percent: total ? Number((covered / total * 100).toFixed(1)) : 0, routeIndex: nextRouteIndex };
    const remainingRoute = current.plannedRoute.slice(nextRouteIndex);
    let remainingDistanceKm = 0; let remainingPosition = current.currentPosition || current.associatedEarthquake;
    for (const stop of remainingRoute) { remainingDistanceKm += haversine(remainingPosition, stop); remainingPosition = stop; }
    const inspectMinutes = current.planningConfig?.inspectMinutesPerStop == null ? 0.2 : Number(current.planningConfig.inspectMinutesPerStop) || 0;
    current.energyEstimate = estimateEnergy({ distanceKm: remainingDistanceKm, config: { ...(current.energyEstimate?.config || {}), hoverMinutes: remainingRoute.length * inspectMinutes } });
    const reserve = current.energyEstimate.capacityWh - current.energyConsumedWh - current.energyEstimate.totalEnergyWh;
    current.energyEstimate.remainingWh = Number(Math.max(0, reserve).toFixed(2));
    current.energyEstimate.remainingPercent = Number(Math.max(0, reserve / current.energyEstimate.capacityWh * 100).toFixed(1));
    current.energyEstimate.feasible = reserve >= 0;
    if (covered > 0 && current.status === 'in_progress') current.status = 'searching';
    if (covered >= total && total > 0) current.status = 'completed';
    return current;
  });
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  return res.json({ mission });
}));

app.post('/api/missions/:id/candidates/simulate', asyncRoute((req, res) => {
  const mission = missions.update(req.params.id, (current) => {
    const reports = generateCandidates(current.region, current.associatedEarthquake, req.body?.seed ?? 42, req.body?.count ?? 3);
    const byId = new Map(current.candidates.map((item) => [item.id, item]));
    for (const report of reports) if (!byId.has(report.id)) byId.set(report.id, report);
    current.candidates = [...byId.values()].sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0));
    const highestReport = current.candidates[0];
    if (highestReport && highestReport.priority.score > (current.priority?.score || 0)) current.priority = { ...highestReport.priority, source: 'highest simulated candidate report' };
    if (current.status === 'searching' || current.status === 'in_progress') current.status = 'candidate_detected';
    return current;
  });
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  return res.status(201).json({ mission, candidates: mission.candidates, source: 'reproducible simulation only; no real survivor detection' });
}));

app.post('/api/missions/:id/replan', asyncRoute((req, res) => {
  const mission = missions.update(req.params.id, (current) => {
    if (!['in_progress', 'searching', 'candidate_detected', 'target_verification'].includes(current.status)) throw new Error('Priority-based replanning is available once the mission is active.');
    const previousStop = current.currentPosition || current.plannedRoute[Math.max(0, current.searchProgress.routeIndex - 1)];
    const grid = current.coverageGrid?.grid || {};
    const energyConfig = current.energyEstimate?.config || {};
    const priorityTargets = current.candidates.filter((candidate) => candidate.status !== 'rejected').map((candidate) => ({ latitude: candidate.latitude, longitude: candidate.longitude, detectionConfidence: candidate.detectionConfidence, priority: candidate.priority }));
    const plan = buildCoveragePlan({ region: current.region, earthquake: { ...current.associatedEarthquake, priorityTargets }, config: { ...current.planningConfig, ...grid, ...energyConfig, distanceWeight: current.coverageMetrics?.objectiveWeights?.distance, riskWeight: current.coverageMetrics?.objectiveWeights?.risk, coverageWeight: current.coverageMetrics?.objectiveWeights?.coverage, coveredCellIds: current.visitedCellIds, startPosition: previousStop || current.associatedEarthquake } });
    current.plannedRoute = plan.route;
    current.coverageGrid = { grid: plan.grid, cells: plan.cells };
    current.coverageMetrics = plan.metrics;
    current.searchProgress.routeIndex = 0;
    current.searchProgress.totalCells = plan.metrics.totalCells;
    current.estimatedCompletionMinutes = plan.metrics.durationMinutes;
    if (plan.metrics.coveragePercent >= 100 && current.candidates.every((candidate) => candidate.status !== 'unverified')) current.status = 'completed';
    const remainingHover = plan.route.length * (current.planningConfig?.inspectMinutesPerStop == null ? 0.2 : Number(current.planningConfig.inspectMinutesPerStop) || 0);
    current.energyEstimate = estimateEnergy({ distanceKm: plan.metrics.distanceKm, config: { ...energyConfig, hoverMinutes: remainingHover } });
    current.energyEstimate.remainingWh = Number(Math.max(0, current.energyEstimate.capacityWh - current.energyConsumedWh - current.energyEstimate.totalEnergyWh).toFixed(2));
    current.energyEstimate.remainingPercent = Number((current.energyEstimate.remainingWh / current.energyEstimate.capacityWh * 100).toFixed(1));
    current.energyEstimate.feasible = current.energyEstimate.remainingWh >= 0;
    current.suggestedRoute = { generatedAt: new Date().toISOString(), rationale: 'Recomputed route to remaining grid cells from current position, with simulated candidate reports used as additional local risk anchors.', source: 'planning simulation' };
    return current;
  });
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  return res.json({ mission, rationale: mission.suggestedRoute });
}));

app.post('/api/missions/:id/candidates/:candidateId/verify', asyncRoute((req, res) => {
  const mission = missions.update(req.params.id, (current) => {
    const candidate = current.candidates.find((item) => item.id === req.params.candidateId);
    if (!candidate) throw Object.assign(new Error('Candidate not found.'), { statusCode: 404 });
    const verification = verifyCandidate(candidate, req.body || {});
    candidate.status = verification.status; candidate.verification = verification; candidate.verifiedAt = new Date().toISOString();
    current.energyEstimate = current.energyEstimate || {};
    current.energyConsumedWh = Number(((current.energyConsumedWh || 0) + verification.overhead.extraEnergyWh).toFixed(2));
    current.energyEstimate.remainingWh = Number(Math.max(0, (current.energyEstimate.capacityWh || 0) - (current.energyConsumedWh || 0) - (current.energyEstimate.totalEnergyWh || 0)).toFixed(2));
    current.energyEstimate.remainingPercent = current.energyEstimate.capacityWh ? Number((current.energyEstimate.remainingWh / current.energyEstimate.capacityWh * 100).toFixed(1)) : 0;
    current.energyEstimate.feasible = current.energyEstimate.remainingWh > 0 || (current.energyEstimate.totalEnergyWh + (current.energyConsumedWh || 0) <= (current.energyEstimate.capacityWh || 0));
    current.estimatedCompletionMinutes = Number((current.estimatedCompletionMinutes + verification.overhead.extraTimeMinutes).toFixed(2));
    if (current.status === 'candidate_detected') current.status = 'target_verification';
    return current;
  });
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  const candidate = mission.candidates.find((item) => item.id === req.params.candidateId);
  return res.json({ mission, candidate, verification: candidate.verification });
}));

app.patch('/api/missions/:id/candidates/:candidateId/priority', asyncRoute((req, res) => {
  const levels = { CRITICAL: 90, HIGH: 70, MEDIUM: 48, LOW: 20 };
  const level = String(req.body?.level || '').toUpperCase();
  if (!levels[level]) return res.status(400).json({ error: 'level must be CRITICAL, HIGH, MEDIUM, or LOW.' });
  const mission = missions.update(req.params.id, (current) => {
    const candidate = current.candidates.find((item) => item.id === req.params.candidateId);
    if (!candidate) throw Object.assign(new Error('Candidate not found.'), { statusCode: 404 });
    candidate.priority = { score: levels[level], level, source: 'operator override', explanation: 'Operator-adjusted candidate urgency; independent of earthquake magnitude.' };
    current.candidates.sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0));
    return current;
  });
  if (!mission) return res.status(404).json({ error: 'Mission not found.' });
  return res.json({ mission });
}));

// ── GET /health ───────────────────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', version: '3.0.0', timestamp: new Date().toISOString() }),
);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));

// ─── Boot ─────────────────────────────────────────────────────────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n[SEISMICA v3.0] ▸ http://localhost:${PORT}`);
    console.log('[Endpoints]');
    console.log('  GET /api/route?minMag=<n>&timeframe=<24h|48h|7d|30d>');
    console.log('  GET /api/stats?timeframe=<24h|48h|7d|30d>');
    console.log('  GET /api/history?timeframe=<7d|30d>');
    console.log('  POST /api/coverage/plan');
    console.log('  POST /api/analysis/routes');
    console.log('  GET/POST /api/missions');
    console.log('  GET /health\n');
  });
}

module.exports = { app, missions, solveTSP };

'use strict';
const { haversine, clamp } = require('./geo');
const { estimateEnergy } = require('./energy');
const { scorePriority } = require('./priority');

function nearest(points, start, priorityBias = 0) {
  const remaining = new Set(points.map((_, i) => i)); const route = []; let current = start;
  while (remaining.size) {
    let best = -1, bestScore = Infinity;
    for (const i of remaining) {
      const d = haversine(current, points[i]);
      const p = scorePriority({ magnitude: points[i].magnitude, risk: points[i].risk, urgency: points[i].urgency, confidence: points[i].confidence, distanceKm: 0 }).score / 100;
      const score = d / Math.max(0.08, 1 + priorityBias * p * 2);
      if (score < bestScore) { best = i; bestScore = score; }
    }
    route.push(points[best]); remaining.delete(best); current = points[best];
  }
  return route;
}

function twoOptPath(route, start, closed = true) {
  route = route.slice(); let changed = true; let passes = 0;
  while (changed && passes++ < 40) {
    changed = false;
    for (let i = 0; i < route.length - 1; i++) for (let j = i + 1; j < route.length; j++) {
      const a = i === 0 ? start : route[i - 1], b = route[i], c = route[j], d = route[j + 1] || (closed ? start : null);
      const oldCost = haversine(a, b) + (d ? haversine(c, d) : 0);
      const newCost = haversine(a, c) + (d ? haversine(b, d) : 0);
      if (newCost < oldCost - 1e-8) { route.splice(i, j - i + 1, ...route.slice(i, j + 1).reverse()); changed = true; }
    }
  }
  return route;
}

function summarize(name, route, start, config) {
  let distanceKm = 0, previous = start;
  const routeScored = route.map((point, i) => { distanceKm += haversine(previous, point); previous = point; const p = scorePriority({ magnitude: point.magnitude, risk: point.risk, urgency: point.urgency, confidence: point.confidence, distanceKm: 0 }).score; return { point, arrivalRank: i + 1, priorityScore: p }; });
  if (route.length) distanceKm += haversine(previous, start);
  const priorityDelay = routeScored.reduce((sum, row) => sum + row.priorityScore * (row.arrivalRank - 1), 0) / Math.max(1, route.length);
  const energy = estimateEnergy({ distanceKm, config });
  return { name, route, metrics: { distanceKm: Number(distanceKm.toFixed(2)), durationMinutes: energy.cruiseMinutes, energyWh: energy.totalEnergyWh, visitedPoints: route.length, pointCoveragePercent: route.length ? 100 : 0, repeatVisitPercent: 0, priorityDelayScore: Number(priorityDelay.toFixed(2)) }, energy };
}

function analyzeRoutes(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Request body must be an object.');
  const points = input.points;
  if (!Array.isArray(points) || points.length < 2 || points.length > 40 || points.some((p) => !Number.isFinite(p.latitude) || p.latitude < -90 || p.latitude > 90 || !Number.isFinite(p.longitude) || p.longitude < -180 || p.longitude > 180)) throw new Error('Provide 2–40 valid latitude/longitude points.');
  const start = input.start && Number.isFinite(input.start.latitude) && Number.isFinite(input.start.longitude) ? input.start : points[0];
  if (start.latitude < -90 || start.latitude > 90 || start.longitude < -180 || start.longitude > 180) throw new Error('Start coordinate is outside valid latitude/longitude bounds.');
  const config = input.energy || {};
  const weights = { distance: 0.5, energy: 0.25, priority: 0.25, ...(input.weights || {}) };
  for (const k of Object.keys(weights)) weights[k] = clamp(Number(weights[k]) || 0, 0, 1);
  const candidates = [
    summarize('NN + 2-Opt baseline', twoOptPath(nearest(points, start), start), start, config),
    summarize('Priority-first', nearest(points, start, 1), start, config),
    summarize('Weighted priority + distance', twoOptPath(nearest(points, start, weights.priority), start), start, config),
  ];
  const maxDistance = Math.max(...candidates.map((c) => c.metrics.distanceKm), 1);
  const maxEnergy = Math.max(...candidates.map((c) => c.metrics.energyWh), 1);
  const maxDelay = Math.max(...candidates.map((c) => c.metrics.priorityDelayScore), 1);
  const sumWeights = weights.distance + weights.energy + weights.priority || 1;
  for (const c of candidates) c.objectiveScore = Number(((weights.distance * c.metrics.distanceKm / maxDistance + weights.energy * c.metrics.energyWh / maxEnergy + weights.priority * c.metrics.priorityDelayScore / maxDelay) / sumWeights).toFixed(4));
  const selected = candidates.reduce((a, b) => b.objectiveScore < a.objectiveScore ? b : a);
  const pareto = candidates.filter((a) => !candidates.some((b) => b !== a && b.metrics.distanceKm <= a.metrics.distanceKm && b.metrics.energyWh <= a.metrics.energyWh && b.metrics.priorityDelayScore <= a.metrics.priorityDelayScore && (b.metrics.distanceKm < a.metrics.distanceKm || b.metrics.energyWh < a.metrics.energyWh || b.metrics.priorityDelayScore < a.metrics.priorityDelayScore))).map((c) => c.name);
  const baseline = candidates[0];
  const deltaPct = (base, value) => base > 0 ? Number(((base - value) / base * 100).toFixed(1)) : 0;
  return { candidates, selected: selected.name, weights, paretoFront: pareto, improvementsVsBaseline: { distanceSavedPercent: deltaPct(baseline.metrics.distanceKm, selected.metrics.distanceKm), energySavedPercent: deltaPct(baseline.metrics.energyWh, selected.metrics.energyWh), priorityDelayReducedPercent: deltaPct(baseline.metrics.priorityDelayScore, selected.metrics.priorityDelayScore) }, objective: 'Weighted normalized closed-loop distance + energy + priority-weighted arrival delay. In exact point-visit TSP mode all alternatives visit every point (100% point coverage) and repeat a stop zero times; area coverage and path-overlap metrics are reported by the separate coverage planner.', assumptions: 'Planning estimates use a constant cruise speed and Wh/km model. They are not aircraft telemetry. Route alternatives are heuristics, not globally optimal solutions.' };
}

module.exports = { analyzeRoutes, nearest, twoOptPath };

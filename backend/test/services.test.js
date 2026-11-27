'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildCoveragePlan, seededRandom } = require('../services/coveragePlanner');
const { estimateEnergy } = require('../services/energy');
const { scorePriority } = require('../services/priority');
const { analyzeRoutes, twoOptPath } = require('../services/routeAnalysis');
const { MissionStore } = require('../services/missionStore');
const { generateCandidates, verifyCandidate } = require('../services/detectionSimulation');

const region = { south: 34, west: -118, north: 34.08, east: -117.9 };
const quake = { latitude: 34.04, longitude: -117.95, magnitude: 6.2, depth: 8 };

test('coverage planner generates deterministic grid coverage and compares a lawnmower baseline', () => {
  const a = buildCoveragePlan({ region, earthquake: quake, config: { cellSizeKm: 3, footprintCells: 1 } });
  const b = buildCoveragePlan({ region, earthquake: quake, config: { cellSizeKm: 3, footprintCells: 1 } });
  assert.ok(a.cells.length > 0 && a.cells.length <= 400);
  assert.equal(a.metrics.coveragePercent, 100);
  assert.equal(a.metrics.uncoveredCells, 0);
  assert.deepEqual(a.route.map((x) => x.id), b.route.map((x) => x.id));
  assert.equal(a.alternatives.length, 2);
  assert.ok(a.route.length <= a.alternatives[0].stops);
  assert.ok(a.cells.every((cell) => cell.risk > 0 && cell.priority.level));
  assert.ok(a.metrics.distanceKm >= 0 && Number.isFinite(a.metrics.energyWh));
});

test('coverage planner rejects inverted, invalid and overly dense regions', () => {
  assert.throws(() => buildCoveragePlan({ region: { south: 35, west: -118, north: 34, east: -117 } }), /non-wrapping rectangle/);
  assert.throws(() => buildCoveragePlan({ region: { south: 0, west: 0, north: 1, east: 1 }, config: { cellSizeKm: .5 } }), /400 cells/);
});

test('coverage replan carries already visited cells and routes only the remaining cells', () => {
  const plan = buildCoveragePlan({ region, earthquake: quake, config: { cellSizeKm: 3, footprintCells: 0 } });
  const visited = plan.route[0].newlyCovered;
  const next = buildCoveragePlan({ region, earthquake: { ...quake, priorityTargets: [{ ...quake, detectionConfidence: .95, priority: { score: 95 } }] }, config: { cellSizeKm: 3, footprintCells: 0, coveredCellIds: visited, startPosition: plan.route[0] } });
  assert.ok(next.route.length < plan.route.length);
  assert.equal(next.metrics.coveragePercent, 100);
  assert.ok(next.route.every((stop) => !visited.includes(stop.id)));
});

test('energy model keeps distance, hover, communication and verification units separate', () => {
  const result = estimateEnergy({ distanceKm: 2, config: { capacityWh: 50, speedKmh: 12, whPerKm: 10, hoverWhPerMinute: .5, hoverMinutes: 10, communicationWhPerHour: 2 }, verification: { energyWh: 3 } });
  assert.equal(result.totalEnergyWh, 28.33);
  assert.equal(result.remainingWh, 21.67);
  assert.equal(result.feasible, true);
});

test('priority formula classifies critical reports and states its factors', () => {
  const p = scorePriority({ magnitude: 8, risk: 1, confidence: 1, urgency: 1, distanceKm: 0 });
  assert.equal(p.level, 'CRITICAL');
  assert.match(p.explanation, /Weighted score/);
});

test('route analysis preserves all points and reports Pareto alternatives and energy', () => {
  const points = [{ latitude: 0, longitude: 0, magnitude: 7 }, { latitude: 0, longitude: 1, magnitude: 3 }, { latitude: 1, longitude: 1, magnitude: 6 }, { latitude: 1, longitude: 0, magnitude: 4 }];
  const result = analyzeRoutes({ points, energy: { capacityWh: 200, speedKmh: 30, whPerKm: 4 } });
  assert.equal(result.candidates.length, 3);
  assert.ok(result.paretoFront.length >= 1);
  for (const candidate of result.candidates) {
    assert.equal(candidate.metrics.pointCoveragePercent, 100);
    assert.equal(candidate.metrics.repeatVisitPercent, 0);
    assert.deepEqual(new Set(candidate.route.map((p) => p.latitude + ',' + p.longitude)), new Set(points.map((p) => p.latitude + ',' + p.longitude)));
    assert.ok(Number.isFinite(candidate.energy.totalEnergyWh));
  }
  assert.throws(() => analyzeRoutes({ points: [{ latitude: 91, longitude: 0 }, { latitude: 0, longitude: 0 }] }), /valid latitude/);
});

test('2-opt path refinement never increases the open path cost', () => {
  const start = { latitude: 0, longitude: 0 };
  const route = [{ latitude: 0, longitude: 1 }, { latitude: 1, longitude: 0 }, { latitude: 1, longitude: 1 }];
  const d = (a, b) => Math.hypot(a.latitude - b.latitude, a.longitude - b.longitude);
  const cost = (r) => r.reduce((s, p, i) => s + d(i ? r[i - 1] : start, p), 0) + d(r[r.length - 1], start);
  assert.ok(cost(twoOptPath(route, start)) <= cost(route) + 1e-9);
});

test('seeded target candidates reproduce and verification returns a V profile with explicit simulation label', () => {
  assert.deepEqual(seededRandom(7)(), seededRandom(7)());
  const candidates = generateCandidates(region, quake, 7, 3);
  assert.deepEqual(candidates.map(({ detectedAt, ...c }) => c), generateCandidates(region, quake, 7, 3).map(({ detectedAt, ...c }) => c));
  assert.ok(candidates.every((c) => c.latitude >= region.south && c.latitude <= region.north && c.longitude >= region.west && c.longitude <= region.east));
  const verified = verifyCandidate(candidates[0]);
  assert.equal(verified.trajectory3d.length, 4);
  assert.ok(verified.overhead.extraEnergyWh > 0 && verified.overhead.extraTimeMinutes > 0);
  assert.match(verified.assumptions, /not a trained/);
});

test('mission store persists and enforces valid state transitions', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seismica-mission-'));
  try {
    const file = path.join(dir, 'missions.json'); const store = new MissionStore(file);
    const item = store.create({ earthquake: quake, region, plannedRoute: [{ latitude: 34, longitude: -118 }], totalCells: 4 });
    assert.equal(item.status, 'planned');
    store.transition(item.id, 'assigned', { assignedUav: 'UAV-SIM-01' });
    store.transition(item.id, 'in_progress');
    assert.throws(() => store.transition(item.id, 'completed'), /Invalid mission transition/);
    assert.equal(new MissionStore(file).get(item.id).assignedUav, 'UAV-SIM-01');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

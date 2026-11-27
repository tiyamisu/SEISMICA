'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('planning and mission REST APIs persist state and drive the simulation lifecycle', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seismica-api-'));
  process.env.SEISMICA_MISSIONS_FILE = path.join(dir, 'missions.json');
  const { app } = require('../server');
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { await new Promise((resolve, reject) => server.close((e) => e ? reject(e) : resolve())); fs.rmSync(dir, { recursive: true, force: true }); delete process.env.SEISMICA_MISSIONS_FILE; });
  const request = async (route, method = 'GET', body) => {
    const response = await fetch(`${base}${route}`, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); } catch (_) { throw new Error(`${method} ${route} returned non-JSON ${response.status}: ${raw.slice(0, 240)}`); }
    return { response, data };
  };
  const earthquake = { id: 'evt-1', place: 'Test region', magnitude: 6, latitude: 34.05, longitude: -117.95, depth: 9 };
  const region = { south: 34, west: -118, north: 34.08, east: -117.9 };
  const config = { cellSizeKm: 5, footprintCells: 1, capacityWh: 500, speedKmh: 36, whPerKm: 10 };

  const planned = await request('/api/coverage/plan', 'POST', { region, earthquake, config });
  assert.equal(planned.response.status, 200); assert.equal(planned.data.metrics.coveragePercent, 100);
  const alternatives = await request('/api/analysis/routes', 'POST', { points: [earthquake, { ...earthquake, id: 'evt-2', longitude: -117.8 }], weights: { distance: .5, energy: .2, priority: .3 }, energy: config });
  assert.equal(alternatives.response.status, 200); assert.equal(alternatives.data.candidates.length, 3);

  const created = await request('/api/missions', 'POST', { region, earthquake, config });
  assert.equal(created.response.status, 201);
  const id = created.data.mission.id;
  assert.equal(created.data.mission.status, 'planned');
  assert.ok(created.data.mission.coverageGrid.cells.length > 0);
  assert.equal((await request(`/api/missions/${id}/status`, 'PATCH', { status: 'assigned', assignedUav: 'UAV-TEST' })).data.mission.assignedUav, 'UAV-TEST');
  await request(`/api/missions/${id}/status`, 'PATCH', { status: 'in_progress' });
  await request(`/api/missions/${id}/progress`, 'PATCH', { visitedCellIds: created.data.mission.plannedRoute[0].newlyCovered, routeIndex: 1 });
  const candidates = await request(`/api/missions/${id}/candidates/simulate`, 'POST', { seed: 12, count: 2 });
  assert.equal(candidates.data.mission.status, 'candidate_detected');
  const candidateId = candidates.data.candidates[0].id;
  const priority = await request(`/api/missions/${id}/candidates/${candidateId}/priority`, 'PATCH', { level: 'CRITICAL' });
  assert.equal(priority.data.mission.candidates.find((c) => c.id === candidateId).priority.level, 'CRITICAL');
  const replanned = await request(`/api/missions/${id}/replan`, 'POST', {});
  assert.equal(replanned.response.status, 200); assert.ok(replanned.data.mission.suggestedRoute);
  const verified = await request(`/api/missions/${id}/candidates/${candidateId}/verify`, 'POST', {});
  assert.equal(verified.response.status, 200); assert.equal(verified.data.verification.trajectory3d.length, 4);
  assert.ok(verified.data.mission.energyEstimate.totalEnergyWh >= verified.data.mission.energyEstimate.distanceEnergyWh);
  const persisted = await request('/api/missions');
  assert.equal(persisted.data.missions[0].id, id);
  const bad = await request('/api/coverage/plan', 'POST', { region: { south: 10, west: 20, north: 9, east: 21 } });
  assert.equal(bad.response.status, 400);
});

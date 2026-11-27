'use strict';

const { haversine, clamp, validateRegion } = require('./geo');
const { scorePriority } = require('./priority');

function seededRandom(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; };
}

function buildCoveragePlan(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Request body must be an object.');
  const { region, earthquake = {}, config = {} } = input;
  validateRegion(region);
  const cellKm = clamp(Number(config.cellSizeKm) || 2, 0.5, 20);
  const footprintCells = clamp(Math.round(Number(config.footprintCells) || 1), 0, 2);
  const speedKmh = clamp(Number(config.speedKmh) || 36, 1, 150);
  const energyWhPerKm = clamp(Number(config.whPerKm) || 12, 0, 1000);
  const hoverWhPerMinute = clamp(Number(config.hoverWhPerMinute) || 0, 0, 1000);
  const communicationWhPerHour = clamp(Number(config.communicationWhPerHour) || 0, 0, 1000);
  const objectiveWeights = { distance: clamp(Number(config.distanceWeight) || 0.5, 0.05, 0.95), risk: clamp(Number(config.riskWeight) || 0.5, 0.05, 0.95), coverage: clamp(Number(config.coverageWeight) || 0.5, 0.05, 0.95) };
  const { south, west, north, east } = region;
  const midLat = (south + north) / 2;
  const stepLat = cellKm / 111.32;
  const stepLon = cellKm / (111.32 * Math.max(0.15, Math.cos(midLat * Math.PI / 180)));
  const rows = Math.max(1, Math.ceil((north - south) / stepLat));
  const cols = Math.max(1, Math.ceil((east - west) / stepLon));
  if (rows * cols > 400) throw new Error('Region creates too many cells; increase cell size or draw a smaller region (maximum 400 cells).');

  const mag = clamp(Number(earthquake.magnitude) || 4, 0, 10);
  const epicenter = Number.isFinite(earthquake.latitude) && Number.isFinite(earthquake.longitude)
    ? { latitude: earthquake.latitude, longitude: earthquake.longitude } : null;
  const depth = Math.max(0, Number(earthquake.depth) || 10);
  const priorityTargets = Array.isArray(earthquake.priorityTargets) ? earthquake.priorityTargets : [];
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const latitude = Math.min(north, south + (r + 0.5) * (north - south) / rows);
    const longitude = Math.min(east, west + (c + 0.5) * (east - west) / cols);
    const distanceKm = epicenter ? haversine({ latitude, longitude }, epicenter) : 0;
    // Transparent scenario proxy: magnitude scale × radial attenuation × shallow-event factor.
    const radial = epicenter ? Math.exp(-distanceKm / Math.max(8, cellKm * 5)) : 0.55;
    const magnitudeFactor = clamp((mag - 2) / 6, 0.08, 1);
    const depthFactor = clamp(1.15 - depth / 100, 0.25, 1);
    const baseRisk = clamp(magnitudeFactor * radial * depthFactor, 0.02, 1);
    const targetBoost = priorityTargets.reduce((best, target) => {
      if (!Number.isFinite(target.latitude) || !Number.isFinite(target.longitude)) return best;
      const proximity = Math.exp(-haversine({ latitude, longitude }, target) / Math.max(1, cellKm * 2));
      const levelScore = clamp(Number(target.priority?.score) || Number(target.detectionConfidence) * 100 || 50, 0, 100) / 100;
      return Math.max(best, proximity * levelScore * clamp(Number(target.detectionConfidence) || 0.6, 0, 1));
    }, 0);
    const risk = clamp(baseRisk + targetBoost * 0.5 * (1 - baseRisk), 0.02, 1);
    const priority = scorePriority({ magnitude: mag, risk, urgency: 0.55, distanceKm });
    cells.push({ id: `${r}-${c}`, row: r, col: c, latitude, longitude, risk: Number(risk.toFixed(4)), priority, status: 'pending', distanceFromEpicenterKm: Number(distanceKm.toFixed(2)) });
  }
  const byId = new Map(cells.map((cell, i) => [cell.id, i]));
  const validCellIds = new Set(cells.map((cell) => cell.id));
  const covered = new Set((Array.isArray(config.coveredCellIds) ? config.coveredCellIds : []).filter((id) => validCellIds.has(id)));
  const route = [];
  const suggestedStart = config.startPosition;
  const start = suggestedStart && Number.isFinite(suggestedStart.latitude) && Number.isFinite(suggestedStart.longitude) ? suggestedStart : epicenter || { latitude: (south + north) / 2, longitude: (west + east) / 2 };
  let current = start;
  while (covered.size < cells.length) {
    let best = null;
    for (const cell of cells) {
      if (covered.has(cell.id)) continue;
      const newlyCovered = [];
      for (let dr = -footprintCells; dr <= footprintCells; dr++) for (let dc = -footprintCells; dc <= footprintCells; dc++) {
        if (dr * dr + dc * dc > footprintCells * footprintCells + 0.5) continue;
        const idx = byId.get(`${cell.row + dr}-${cell.col + dc}`);
        if (idx != null && !covered.has(cells[idx].id)) newlyCovered.push(cells[idx]);
      }
      if (!newlyCovered.length) newlyCovered.push(cell);
      const gain = newlyCovered.reduce((sum, item) => sum + item.risk, 0);
      const distance = haversine(current, cell);
      const score = (gain ** objectiveWeights.risk) * (newlyCovered.length ** objectiveWeights.coverage) / ((distance + cellKm * 0.18) ** objectiveWeights.distance);
      if (!best || score > best.score || (score === best.score && cell.id < best.cell.id)) best = { cell, score, newlyCovered };
    }
    for (const cell of best.newlyCovered) covered.add(cell.id);
    route.push({ ...best.cell, newlyCovered: best.newlyCovered.map((cell) => cell.id) });
    current = best.cell;
  }
  // 2-opt refinement preserves the planned stops and lowers travel distance.
  let changed = true;
  while (changed && route.length > 3 && route.length <= 180) {
    changed = false;
    for (let i = 0; i < route.length - 1; i++) for (let j = i + 1; j < route.length; j++) {
      const a = i === 0 ? start : route[i - 1];
      const b = route[i], c = route[j], d = route[j + 1];
      const before = haversine(a, b) + (d ? haversine(c, d) : 0);
      const after = haversine(a, c) + (d ? haversine(b, d) : 0);
      if (after < before - 1e-9) {
        const part = route.slice(i, j + 1).reverse(); route.splice(i, part.length, ...part); changed = true;
      }
    }
  }
  let distanceKm = 0; let previous = start;
  for (const stop of route) { distanceKm += haversine(previous, stop); previous = stop; }
  const coveredIds = new Set(covered);
  const weightedCoverage = cells.reduce((s, c) => s + (coveredIds.has(c.id) ? c.risk : 0), 0) / cells.reduce((s, c) => s + c.risk, 0);
  const flightMinutes = distanceKm / speedKmh * 60;
  const inspectMinutesPerStop = config.inspectMinutesPerStop == null ? 0.2 : clamp(Number(config.inspectMinutesPerStop) || 0, 0, 10);
  const hoverMinutes = route.length * inspectMinutesPerStop;
  const energyWh = distanceKm * energyWhPerKm + hoverMinutes * hoverWhPerMinute + flightMinutes / 60 * communicationWhPerHour;
  const baselineRoute = [];
  for (let r = 0; r < rows; r++) { const row = cells.filter((cell) => cell.row === r).sort((a, b) => a.col - b.col); if (r % 2) row.reverse(); baselineRoute.push(...row); }
  let baselineDistance = 0; let baselineCurrent = start;
  for (const stop of baselineRoute) { baselineDistance += haversine(baselineCurrent, stop); baselineCurrent = stop; }
  const baselineCovered = new Set(baselineRoute.flatMap((cell) => { const ids=[]; for(let dr=-footprintCells;dr<=footprintCells;dr++)for(let dc=-footprintCells;dc<=footprintCells;dc++){if(dr*dr+dc*dc>footprintCells*footprintCells+0.5)continue;const idx=byId.get(`${cell.row+dr}-${cell.col+dc}`);if(idx!=null)ids.push(cells[idx].id);} return ids; }));
  const footprintOverlap = (stops) => {
    const hitCounts = new Map();
    for (const stop of stops) for (let dr = -footprintCells; dr <= footprintCells; dr++) for (let dc = -footprintCells; dc <= footprintCells; dc++) {
      if (dr * dr + dc * dc > footprintCells * footprintCells + 0.5) continue;
      const idx = byId.get(`${stop.row + dr}-${stop.col + dc}`);
      if (idx != null) hitCounts.set(cells[idx].id, (hitCounts.get(cells[idx].id) || 0) + 1);
    }
    const hits = [...hitCounts.values()].reduce((sum, n) => sum + n, 0);
    const unique = hitCounts.size;
    return hits ? Number(((hits - unique) / hits * 100).toFixed(1)) : 0;
  };
  const baselineOverlapPercent = footprintOverlap(baselineRoute);
  const overlapPercent = footprintOverlap(route);
  const alternatives = [
    { name: 'Lawnmower baseline', route: baselineRoute, distanceKm: Number(baselineDistance.toFixed(2)), stops: baselineRoute.length, coveragePercent: Number((baselineCovered.size / cells.length * 100).toFixed(1)), overlapPercent: baselineOverlapPercent, energyWh: Number((baselineDistance * energyWhPerKm + baselineRoute.length * inspectMinutesPerStop * hoverWhPerMinute + baselineDistance / speedKmh * communicationWhPerHour).toFixed(1)), feasible: baselineDistance * energyWhPerKm + baselineRoute.length * inspectMinutesPerStop * hoverWhPerMinute + baselineDistance / speedKmh * communicationWhPerHour <= Number(config.capacityWh || 500) },
    { name: 'Risk-weighted set cover + 2-Opt', route, distanceKm: Number(distanceKm.toFixed(2)), stops: route.length, coveragePercent: Number((coveredIds.size / cells.length * 100).toFixed(1)), overlapPercent, energyWh: Number(energyWh.toFixed(1)), feasible: energyWh <= Number(config.capacityWh || 500) },
  ];
  return { region, grid: { rows, cols, cellSizeKm: cellKm, footprintCells }, cells, route, alternatives, metrics: { totalCells: cells.length, plannedStops: route.length, coveragePercent: Number((coveredIds.size / cells.length * 100).toFixed(1)), riskWeightedCoveragePercent: Number((weightedCoverage * 100).toFixed(1)), coverageOverlapPercent: overlapPercent, uncoveredCells: cells.length - coveredIds.size, distanceKm: Number(distanceKm.toFixed(2)), durationMinutes: Number((flightMinutes + hoverMinutes).toFixed(1)), energyWh: Number(energyWh.toFixed(1)), feasible: energyWh <= Number(config.capacityWh || 500), objectiveWeights, assumptions: 'Risk proxy = magnitude factor × exponential distance attenuation × shallow-event factor. Coverage uses a circular cell footprint; overlap is repeated cell footprint hits divided by all footprint hits. Energy = distance×Wh/km + hover minutes×Wh/min + cruise hours×communication Wh/hour. Speed, inspection time and energy rates are scenario estimates, not aircraft telemetry.' } };
}

module.exports = { buildCoveragePlan, seededRandom };

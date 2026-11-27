'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_FILE = process.env.SEISMICA_MISSIONS_FILE || path.join(__dirname, '..', 'data', 'missions.json');
const TRANSITIONS = {
  created: ['planned', 'cancelled'], planned: ['assigned', 'cancelled'], assigned: ['in_progress', 'cancelled'],
  in_progress: ['searching', 'cancelled'], searching: ['candidate_detected', 'completed', 'cancelled'],
  candidate_detected: ['target_verification', 'searching', 'cancelled'], target_verification: ['searching', 'candidate_detected', 'completed', 'cancelled'],
  completed: [], cancelled: [],
};

class MissionStore {
  constructor(file = DEFAULT_FILE) { this.file = file; fs.mkdirSync(path.dirname(file), { recursive: true }); if (!fs.existsSync(file)) fs.writeFileSync(file, '[]\n'); }
  all() { try { return JSON.parse(fs.readFileSync(this.file, 'utf8')); } catch (_) { throw new Error('Mission store is unreadable or contains invalid JSON.'); } }
  save(items) { const temp = `${this.file}.${process.pid}.tmp`; fs.writeFileSync(temp, `${JSON.stringify(items, null, 2)}\n`); fs.renameSync(temp, this.file); return items; }
  create(data) {
    if (!data || !data.region || !data.earthquake || !data.plannedRoute) throw new Error('Mission requires an earthquake, region and planned route.');
    const now = new Date().toISOString();
    const item = { id: crypto.randomUUID(), createdAt: now, updatedAt: now, associatedEarthquake: data.earthquake, region: data.region, planningConfig: data.planningConfig || {}, priority: data.priority || { score: 50, level: 'MEDIUM' }, assignedUav: null, status: 'planned', plannedRoute: data.plannedRoute, coverageGrid: data.coverageGrid || null, coverageMetrics: data.coverageMetrics || null, visitedCellIds: [], currentPosition: data.earthquake, energyConsumedWh: 0, suggestedRoute: null, searchProgress: { coveredCells: 0, totalCells: data.totalCells || 0, percent: 0, routeIndex: 0 }, estimatedCompletionMinutes: data.estimatedCompletionMinutes || 0, candidates: [], energyEstimate: data.energyEstimate || null, source: 'simulated planning estimate' };
    const items = this.all(); items.unshift(item); this.save(items); return item;
  }
  get(id) { return this.all().find((item) => item.id === id) || null; }
  update(id, updater) { const items = this.all(); const index = items.findIndex((item) => item.id === id); if (index < 0) return null; items[index] = updater(items[index]); items[index].updatedAt = new Date().toISOString(); this.save(items); return items[index]; }
  transition(id, status, details = {}) {
    return this.update(id, (mission) => {
      if (!TRANSITIONS[mission.status]?.includes(status)) throw new Error(`Invalid mission transition: ${mission.status} → ${status}.`);
      mission.status = status;
      if (details.assignedUav) mission.assignedUav = String(details.assignedUav).slice(0, 80);
      if (details.searchProgress) mission.searchProgress = { ...mission.searchProgress, ...details.searchProgress };
      return mission;
    });
  }
}

module.exports = { MissionStore, TRANSITIONS };

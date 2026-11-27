const BASE = 'http://localhost:5000';

const get = async (path) => {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
};

export const api = {
  stats:   (timeframe = '24h') => get(`/api/stats?timeframe=${timeframe}`),
  history: (timeframe = '7d')  => get(`/api/history?timeframe=${timeframe}`),
  route:   (minMag, timeframe = '24h') =>
    get(`/api/route?minMag=${minMag}&timeframe=${timeframe}`),
  planCoverage: (payload) => post('/api/coverage/plan', payload),
  analyzeRoutes: (payload) => post('/api/analysis/routes', payload),
  createMission: (payload) => post('/api/missions', payload),
  missions: () => get('/api/missions'),
  missionStatus: (id, status, extra = {}) => patch(`/api/missions/${encodeURIComponent(id)}/status`, { status, ...extra }),
  missionPriority: (id, level) => patch(`/api/missions/${encodeURIComponent(id)}/priority`, { level }),
  candidatePriority: (id, candidateId, level) => patch(`/api/missions/${encodeURIComponent(id)}/candidates/${encodeURIComponent(candidateId)}/priority`, { level }),
  missionProgress: (id, visitedCellIds, routeIndex) => patch(`/api/missions/${encodeURIComponent(id)}/progress`, { visitedCellIds, routeIndex }),
  replanMission: (id) => post(`/api/missions/${encodeURIComponent(id)}/replan`, {}),
  simulateCandidates: (id, seed, count = 3) => post(`/api/missions/${encodeURIComponent(id)}/candidates/simulate`, { seed, count }),
  verifyCandidate: (id, candidateId, config = {}) => post(`/api/missions/${encodeURIComponent(id)}/candidates/${encodeURIComponent(candidateId)}/verify`, config),
  health:  () => get('/health'),
};

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) { const data = await res.json().catch(() => ({})); throw new Error(data.error || `HTTP ${res.status}`); }
  return res.json();
}

async function patch(path, body) {
  const res = await fetch(`${BASE}${path}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) { const data = await res.json().catch(() => ({})); throw new Error(data.error || `HTTP ${res.status}`); }
  return res.json();
}

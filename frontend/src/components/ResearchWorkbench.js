import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Rectangle, Polyline, CircleMarker, Tooltip, useMapEvents } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, Tooltip as ChartTooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '../services/api';
import 'leaflet/dist/leaflet.css';

const PANEL = { background: 'var(--bg-panel)', border: '1px solid var(--border)', borderRadius: 9, padding: 14, boxShadow: 'var(--glass-shadow)' };
const text = { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' };
const button = (active = false) => ({ background: active ? 'var(--accent)' : 'var(--bg-elevated)', color: active ? '#fff' : 'var(--text)', border: '1px solid var(--border)', borderRadius: 5, padding: '8px 11px', cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '.08em' });
const riskColor = (risk) => risk >= .65 ? '#ff4632' : risk >= .42 ? '#f0a64d' : risk >= .22 ? '#d4cf4e' : '#56b8a8';
const errText = (e) => e?.message || 'Request failed';

function RegionClick({ active, onPoint }) {
  useMapEvents({ click(event) { if (active) onPoint({ latitude: event.latlng.lat, longitude: event.latlng.lng }); } });
  return null;
}

function CoverageMap({ plan, region, earthquake, selecting, onPoint, firstCorner, progressCells, verification, candidates = [] }) {
  const center = region ? [(region.south + region.north) / 2, (region.west + region.east) / 2] : earthquake ? [earthquake.latitude, earthquake.longitude] : [20, 0];
  const gridBounds = (cell) => [[region.south + cell.row * (region.north - region.south) / plan.grid.rows, region.west + cell.col * (region.east - region.west) / plan.grid.cols], [region.south + (cell.row + 1) * (region.north - region.south) / plan.grid.rows, region.west + (cell.col + 1) * (region.east - region.west) / plan.grid.cols]];
  const done = new Set(progressCells || []);
  const route = plan?.route?.map((p) => [p.latitude, p.longitude]) || [];
  const mapKey = region ? `${region.south}-${region.west}-${region.north}-${region.east}` : earthquake ? `${earthquake.latitude}-${earthquake.longitude}` : 'global';
  return <MapContainer key={mapKey} center={center} zoom={region ? 8 : earthquake ? 7 : 2} style={{ width: '100%', height: '100%', minHeight: 400, borderRadius: 8 }} scrollWheelZoom>
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <RegionClick active={selecting} onPoint={onPoint} />
    {region && <Rectangle bounds={[[region.south, region.west], [region.north, region.east]]} pathOptions={{ color: '#54d7dc', weight: 2, fillOpacity: .03, dashArray: '6 5' }} />}
    {firstCorner && <CircleMarker center={[firstCorner.latitude, firstCorner.longitude]} radius={5} pathOptions={{ color: '#54d7dc', fillColor: '#54d7dc', fillOpacity: 1 }} />}
    {plan && plan.cells.map((cell) => <Rectangle key={cell.id} bounds={gridBounds(cell)} pathOptions={{ color: done.has(cell.id) ? '#56d39a' : riskColor(cell.risk), weight: .65, fillColor: done.has(cell.id) ? '#56d39a' : riskColor(cell.risk), fillOpacity: done.has(cell.id) ? .56 : .22 }}><Tooltip>{`Cell ${cell.id} · risk ${Math.round(cell.risk * 100)}% · ${done.has(cell.id) ? 'visited' : 'pending'}`}</Tooltip></Rectangle>)}
    {route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#51d5df', weight: 3, opacity: .88 }} />}
    {plan?.route?.map((p, i) => <CircleMarker key={p.id} center={[p.latitude, p.longitude]} radius={i === 0 ? 5 : 3} pathOptions={{ color: '#51d5df', fillColor: '#162d3a', fillOpacity: .9, weight: 1.5 }}><Tooltip>{`Sweep stop ${i + 1} · risk ${Math.round(p.risk * 100)}%`}</Tooltip></CircleMarker>)}
    {candidates.map((c) => <CircleMarker key={c.id} center={[c.latitude, c.longitude]} radius={8} pathOptions={{ color: c.status === 'confirmed' ? '#55dc8b' : c.status === 'rejected' ? '#858b91' : '#ffcf54', fillColor: c.status === 'confirmed' ? '#55dc8b' : c.status === 'rejected' ? '#858b91' : '#ffcf54', fillOpacity: .9, weight: 2 }}><Tooltip>{`SIMULATED ${c.status} candidate · confidence ${c.detectionConfidence}`}</Tooltip></CircleMarker>)}
    {verification?.trajectory3d && <Polyline positions={verification.trajectory3d.map((p) => [p.latitude, p.longitude])} pathOptions={{ color: '#ce76ff', weight: 5, dashArray: '7 5' }} />}
    {verification?.trajectory3d?.map((p, i) => <CircleMarker key={`${p.phase}-${i}`} center={[p.latitude, p.longitude]} radius={i === 1 || i === 2 ? 5 : 3} pathOptions={{ color: '#ce76ff', fillColor: '#ce76ff', fillOpacity: 1 }}><Tooltip>{`${p.phase} · ${p.altitudeM} m (simulated)`}</Tooltip></CircleMarker>)}
    {verification?.animatedPosition && <CircleMarker center={[verification.animatedPosition.latitude, verification.animatedPosition.longitude]} radius={9} pathOptions={{ color: '#fff', fillColor: '#ce76ff', fillOpacity: 1, weight: 3 }} />}
  </MapContainer>;
}

function Field({ label, value, onChange, min, max, step = 1, suffix = '' }) {
  return <label style={{ display: 'grid', gap: 5, ...text }}><span>{label} · {Number(value).toFixed(step < 1 ? 2 : 0)}{suffix}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}

function CoveragePlanner({ quakes }) {
  const [eventIndex, setEventIndex] = useState(0);
  const event = quakes[eventIndex] || null;
  const [first, setFirst] = useState(null); const [region, setRegion] = useState(null); const [selecting, setSelecting] = useState(false);
  const [plan, setPlan] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0); const [running, setRunning] = useState(false); const [created, setCreated] = useState('');
  const [config, setConfig] = useState({ cellSizeKm: 3, footprintCells: 1, speedKmh: 36, whPerKm: 12, hoverWhPerMinute: 0.15, communicationWhPerHour: .2, capacityWh: 500, inspectMinutesPerStop: .2, distanceWeight: .5, riskWeight: .5, coverageWeight: .5 });
  const update = (key) => (value) => setConfig((v) => ({ ...v, [key]: value }));
  const progressIds = useMemo(() => plan?.route?.slice(0, progress).flatMap((p) => p.newlyCovered) || [], [plan, progress]);
  useEffect(() => { if (!running || !plan) return undefined; const timer = setInterval(() => setProgress((old) => { if (old + 1 >= plan.route.length) { clearInterval(timer); setRunning(false); return plan.route.length; } return old + 1; }), 180); return () => clearInterval(timer); }, [running, plan]);
  const onPoint = (point) => {
    if (!first) { setFirst(point); setRegion(null); setPlan(null); }
    else { setRegion({ south: Math.min(first.latitude, point.latitude), west: Math.min(first.longitude, point.longitude), north: Math.max(first.latitude, point.latitude), east: Math.max(first.longitude, point.longitude) }); setFirst(null); setSelecting(false); setPlan(null); setProgress(0); }
  };
  const chooseEvent = (index) => { setEventIndex(index); const q = quakes[index]; setRegion(null); setPlan(null); if (q) { setFirst(null); } };
  const handlePlan = async () => { setBusy(true); setError(''); try { const data = await api.planCoverage({ region, earthquake: event ? { latitude: event.latitude, longitude: event.longitude, magnitude: event.magnitude, depth: event.depth } : {}, config }); setPlan(data); setProgress(0); setCreated(''); } catch (e) { setError(errText(e)); } finally { setBusy(false); } };
  const createMission = async () => { setBusy(true); setError(''); try { const data = await api.createMission({ earthquake: event || { place: 'User-defined search area', magnitude: 0, latitude: (region.south + region.north) / 2, longitude: (region.west + region.east) / 2 }, region, config }); setCreated(data.mission.id); } catch (e) { setError(errText(e)); } finally { setBusy(false); } };
  return <div className="research-layout">
    <section style={PANEL}>
      <div className="rw-title">RISK-WEIGHTED AREA COVERAGE <span className="sim-tag">PLANNING SIMULATION</span></div>
      <p style={text}>Choose an earthquake as the risk anchor, then click two map points to define a rectangular search region.</p>
      <label style={{ ...text, display: 'grid', gap: 6, marginBottom: 12 }}>RISK ANCHOR
        <select value={eventIndex} onChange={(e) => chooseEvent(Number(e.target.value))} style={{ ...button(), color: 'var(--text)', background: 'var(--bg-elevated)' }}><option value={0}>No dispatched events</option>{quakes.map((q, i) => <option value={i} key={q.id || i}>M{Number(q.magnitude).toFixed(1)} · {q.place}</option>)}</select>
      </label>
      <button style={button(selecting)} onClick={() => { setSelecting((v) => !v); setFirst(null); setRegion(null); setPlan(null); }}>{selecting ? 'CLICK FIRST CORNER…' : 'SELECT REGION ON MAP'}</button>
      {first && <div style={{ ...text, marginTop: 8 }}>First corner selected. Click the opposite corner.</div>}
      <div className="rw-control-grid">
        <Field label="CELL SIZE" value={config.cellSizeKm} onChange={update('cellSizeKm')} min={1} max={12} suffix=" km" />
        <Field label="SENSOR FOOTPRINT" value={config.footprintCells} onChange={update('footprintCells')} min={0} max={2} />
        <Field label="DISTANCE WEIGHT" value={config.distanceWeight} onChange={update('distanceWeight')} min={.05} max={.95} step={.05} />
        <Field label="RISK WEIGHT" value={config.riskWeight} onChange={update('riskWeight')} min={.05} max={.95} step={.05} />
        <Field label="COVERAGE WEIGHT" value={config.coverageWeight} onChange={update('coverageWeight')} min={.05} max={.95} step={.05} />
        <Field label="CRUISE SPEED" value={config.speedKmh} onChange={update('speedKmh')} min={10} max={80} suffix=" km/h" />
        <Field label="ENERGY RATE" value={config.whPerKm} onChange={update('whPerKm')} min={2} max={30} suffix=" Wh/km" />
        <Field label="BATTERY BUDGET" value={config.capacityWh} onChange={update('capacityWh')} min={100} max={2000} suffix=" Wh" />
        <Field label="COMM OVERHEAD" value={config.communicationWhPerHour} onChange={update('communicationWhPerHour')} min={0} max={5} step={.1} suffix=" Wh/h" />
        <Field label="HOVER ENERGY RATE" value={config.hoverWhPerMinute} onChange={update('hoverWhPerMinute')} min={0} max={2} step={.05} suffix=" Wh/min" />
        <Field label="INSPECT TIME / STOP" value={config.inspectMinutesPerStop} onChange={update('inspectMinutesPerStop')} min={0} max={2} step={.1} suffix=" min" />
      </div>
      <button className="btn-tactical" disabled={!region || busy} onClick={handlePlan}>{busy ? 'COMPUTING PLAN…' : 'GENERATE COVERAGE PLAN'}</button>
      {error && <div className="rw-error">{error}</div>}
      {region && <div style={{ ...text, marginTop: 10 }}>Region {region.south.toFixed(3)}°, {region.west.toFixed(3)}° → {region.north.toFixed(3)}°, {region.east.toFixed(3)}°</div>}
    </section>
    <section className="rw-map" style={PANEL}><CoverageMap plan={plan} region={region} earthquake={event} selecting={selecting} onPoint={onPoint} firstCorner={first} progressCells={progressIds} /></section>
    <section style={{ ...PANEL, gridColumn: '1 / -1' }}>
      <div className="rw-title">PLAN COMPARISON <span className="sim-tag">SCENARIO ESTIMATES · NOT UAV TELEMETRY</span></div>
      {!plan ? <p style={text}>Define a region and generate a plan to compare a full lawnmower sweep with risk-weighted set-cover routing.</p> : <>
        <div className="rw-metrics">{[['COVERAGE', `${plan.metrics.coveragePercent}%`], ['RISK-WEIGHTED', `${plan.metrics.riskWeightedCoveragePercent}%`], ['DISTANCE', `${plan.metrics.distanceKm} km`], ['ETA', `${plan.metrics.durationMinutes} min`], ['ENERGY', `${plan.metrics.energyWh} Wh · ${plan.metrics.feasible ? 'within budget' : 'over budget'}`], ['UNCOVERED', `${plan.metrics.uncoveredCells} cells`]].map(([k, v]) => <div className="rw-metric" key={k}><span>{k}</span><b>{v}</b></div>)}</div>
        <div className="rw-table">{plan.alternatives.map((a) => <div key={a.name} className="rw-alt"><b>{a.name}</b><span>{a.stops} stops</span><span>{a.distanceKm} km</span><span>{a.energyWh} Wh</span><span>{a.coveragePercent}% covered</span><span>{a.feasible ? 'within budget' : 'over budget'}</span></div>)}</div>
        <div className="rw-actions"><button style={button()} onClick={() => { setProgress(0); setRunning((v) => !v); }}>{running ? 'PAUSE SIMULATED SWEEP' : progress ? 'RESTART SIMULATED SWEEP' : 'START SIMULATED SWEEP'}</button><button className="btn-tactical" disabled={busy} onClick={createMission}>{busy ? 'SAVING…' : 'CREATE MISSION'}</button>{created && <span style={text}>Mission saved · {created.slice(0, 8)}</span>}</div>
        <p style={{ ...text, marginBottom: 0 }}>{plan.metrics.assumptions} Planned coverage is a grid-footprint simulation; no image or survivor detection occurs.</p>
      </>}
      <div className="rw-legend"><span><i style={{ background: '#ff4632' }} /> high risk / pending</span><span><i style={{ background: '#f0a64d' }} /> medium</span><span><i style={{ background: '#56b8a8' }} /> lower risk</span><span><i style={{ background: '#56d39a' }} /> visited</span></div>
    </section>
  </div>;
}

function RouteAnalysis({ quakes }) {
  const [points, setPoints] = useState(quakes || []); const [data, setData] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [weights, setWeights] = useState({ distance: .5, energy: .25, priority: .25 });
  const [energy, setEnergy] = useState({ capacityWh: 500, speedKmh: 36, whPerKm: 12, hoverWhPerMinute: .1, communicationWhPerHour: .2 });
  useEffect(() => { if (quakes?.length) setPoints(quakes); }, [quakes]);
  const compute = async () => { setBusy(true); setError(''); try { const response = await api.analyzeRoutes({ points, weights, energy }); setData(response); } catch (e) { setError(errText(e)); } finally { setBusy(false); } };
  const chart = data?.candidates.map((c) => ({ name: c.name, distance: c.metrics.distanceKm, energy: c.metrics.energyWh, priority: c.metrics.priorityDelayScore, pareto: data.paretoFront.includes(c.name) })) || [];
  const mapPoints = data?.candidates.find((c) => c.name === data.selected)?.route || points;
  return <div className="rw-single">
    <section style={PANEL}><div className="rw-title">MULTI-OBJECTIVE ROUTE ANALYSIS <span className="sim-tag">POINT VISIT MODE</span></div><p style={text}>Compare the existing NN + 2-Opt baseline with priority-aware route orderings on the same dispatched earthquake set.</p><div className="rw-config-row"><label style={text}>MIN MAGNITUDE<input type="number" min="0" max="9" step=".1" value={4.5} readOnly /></label><span style={text}>Current points: {points.length} · Coverage means points visited. Area coverage is reported by the separate planner.</span></div>
      <div className="rw-control-grid">{Object.entries(weights).map(([key, val]) => <Field key={key} label={`${key.toUpperCase()} WEIGHT`} value={val} onChange={(v) => setWeights((w) => ({ ...w, [key]: v }))} min={0} max={1} step={.05} />)}<Field label="BATTERY CAPACITY" value={energy.capacityWh} onChange={(v) => setEnergy((e) => ({ ...e, capacityWh: v }))} min={100} max={2000} suffix=" Wh" /><Field label="CRUISE SPEED" value={energy.speedKmh} onChange={(v) => setEnergy((e) => ({ ...e, speedKmh: v }))} min={10} max={100} suffix=" km/h" /><Field label="ENERGY RATE" value={energy.whPerKm} onChange={(v) => setEnergy((e) => ({ ...e, whPerKm: v }))} min={2} max={30} suffix=" Wh/km" /><Field label="HOVER ENERGY" value={energy.hoverWhPerMinute} onChange={(v) => setEnergy((e) => ({ ...e, hoverWhPerMinute: v }))} min={0} max={2} step={.05} suffix=" Wh/min" /><Field label="COMM ENERGY" value={energy.communicationWhPerHour} onChange={(v) => setEnergy((e) => ({ ...e, communicationWhPerHour: v }))} min={0} max={5} step={.1} suffix=" Wh/h" /></div>
      <button className="btn-tactical" disabled={busy || points.length < 2} onClick={compute}>{busy ? 'COMPARING…' : 'COMPARE ROUTE ALTERNATIVES'}</button>{points.length < 2 && <span style={{ ...text, marginLeft: 10 }}>Dispatch a TSP mission first to load at least two waypoints.</span>}{error && <div className="rw-error">{error}</div>}
    </section>
    {data && <><section style={PANEL}><div className="rw-title">ENHANCED VS BASELINE · CLOSED-LOOP ROUTES</div><div className="rw-metrics">{[['DISTANCE CHANGE', `${data.improvementsVsBaseline.distanceSavedPercent}%`], ['ENERGY CHANGE', `${data.improvementsVsBaseline.energySavedPercent}%`], ['PRIORITY DELAY REDUCED', `${data.improvementsVsBaseline.priorityDelayReducedPercent}%`], ['AREA COVERAGE', 'not modeled in point mode']].map(([k, v]) => <div className="rw-metric" key={k}><span>{k}</span><b>{v}</b></div>)}</div><p style={text}>Positive values indicate a reduction versus the same-input NN + 2-Opt baseline; negative values indicate a trade-off cost.</p></section><section style={PANEL}><div className="rw-title">DISTANCE / ENERGY TRADE-OFF</div><div style={{ width: '100%', height: 240 }}><ResponsiveContainer><BarChart data={chart}><XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} /><YAxis yAxisId="distance" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} /><YAxis yAxisId="energy" orientation="right" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} /><ChartTooltip /><Bar yAxisId="distance" dataKey="distance" name="Distance km">{chart.map((entry) => <Cell key={entry.name} fill={entry.pareto ? '#51d5df' : '#65707a'} />)}</Bar><Bar yAxisId="energy" dataKey="energy" name="Energy Wh" fill="#ce76ff" /></BarChart></ResponsiveContainer></div><p style={text}>Cyan marks the estimated Pareto set across distance, energy and priority delay. Energy is distance-dependent under this model, so those two objectives are correlated.</p></section>
      <section style={{ ...PANEL, height: 360 }}><div className="rw-title">SELECTED ROUTE · {data.selected}</div><MapContainer center={mapPoints.length ? [mapPoints[0].latitude, mapPoints[0].longitude] : [20, 0]} zoom={mapPoints.length ? 4 : 2} style={{ width: '100%', height: 300, borderRadius: 8 }}><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><Polyline positions={mapPoints.map((p) => [p.latitude, p.longitude])} pathOptions={{ color: '#51d5df', weight: 3 }} />{mapPoints.map((p, i) => <CircleMarker key={p.id || i} center={[p.latitude, p.longitude]} radius={5} pathOptions={{ color: '#51d5df', fillColor: '#ffcf54', fillOpacity: 1 }}><Tooltip>{`Priority stop ${i + 1} · M${Number(p.magnitude).toFixed(1)}`}</Tooltip></CircleMarker>)}</MapContainer></section>
      <section style={PANEL}><div className="rw-title">ROUTE CANDIDATES · SELECTED: {data.selected}</div><div className="rw-table">{data.candidates.map((c) => <div className="rw-alt" key={c.name}><b>{c.name}{c.name === data.selected ? ' · CHOSEN' : ''}</b><span>{c.metrics.distanceKm} km</span><span>{c.metrics.durationMinutes} min</span><span>{c.metrics.energyWh} Wh</span><span>{c.metrics.pointCoveragePercent}% points</span><span>delay {c.metrics.priorityDelayScore}</span><span>score {c.objectiveScore}</span></div>)}</div><p style={text}>{data.objective} {data.assumptions}</p></section></>}
  </div>;
}

function MissionCenter() {
  const [missions, setMissions] = useState([]); const [selectedId, setSelectedId] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [seed, setSeed] = useState(42);
  const [animationRoute, setAnimationRoute] = useState([]); const [animatedPosition, setAnimatedPosition] = useState(null);
  const [verificationConfig, setVerificationConfig] = useState({ cruiseAltitudeM: 60, inspectionAltitudeM: 20, verticalEnergyWh: 2.5, inspectionMinutes: .5 });
  const selected = missions.find((m) => m.id === selectedId) || missions[0];
  const refresh = async () => { try { const data = await api.missions(); setMissions(data.missions || []); if (!selectedId && data.missions?.[0]) setSelectedId(data.missions[0].id); } catch (e) { setError(errText(e)); } };
  useEffect(() => { refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const action = async (fn) => { setBusy(true); setError(''); try { await fn(); await refresh(); } catch (e) { setError(errText(e)); } finally { setBusy(false); } };
  const patchStatus = (status, assignedUav) => action(() => api.missionStatus(selected.id, status, assignedUav ? { assignedUav } : {}));
  const simulateStep = () => { const nextIndex = Math.min(selected.plannedRoute.length, selected.searchProgress.routeIndex + 1); const nextStop = selected.plannedRoute[nextIndex - 1]; const visited = [...new Set([...(selected.visitedCellIds || []), ...(nextStop?.newlyCovered || [])])]; return action(() => api.missionProgress(selected.id, visited, nextIndex)); };
  const simulateCandidates = () => action(() => api.simulateCandidates(selected.id, seed, 3));
  const verifyAnimated = (candidateId) => action(async () => { const result = await api.verifyCandidate(selected.id, candidateId, verificationConfig); setAnimationRoute(result.verification?.trajectory3d || []); return result; });
  const replan = () => action(() => api.replanMission(selected.id));
  const setCandidatePriority = (candidateId, level) => action(() => api.candidatePriority(selected.id, candidateId, level));
  const setMissionPriority = (level) => action(() => api.missionPriority(selected.id, level));
  const latestVerification = selected?.candidates?.slice().reverse().find((c) => c.verification)?.verification;
  useEffect(() => {
    if (animationRoute.length < 2) return undefined;
    let tick = 0; const stepsPerLeg = 10; const max = (animationRoute.length - 1) * stepsPerLeg;
    const timer = setInterval(() => {
      const leg = Math.min(animationRoute.length - 2, Math.floor(tick / stepsPerLeg)); const t = Math.min(1, (tick % stepsPerLeg) / stepsPerLeg);
      const a = animationRoute[leg], b = animationRoute[leg + 1];
      setAnimatedPosition({ latitude: a.latitude + (b.latitude - a.latitude) * t, longitude: a.longitude + (b.longitude - a.longitude) * t });
      tick += 1; if (tick > max) { clearInterval(timer); setAnimatedPosition(animationRoute[animationRoute.length - 1]); }
    }, 100);
    return () => clearInterval(timer);
  }, [animationRoute]);
  return <div className="rw-single">
    <section style={PANEL}><div className="rw-title">MISSION MANAGEMENT <span className="sim-tag">LOCAL JSON PERSISTENCE · SIMULATED WORKFLOW</span></div>{error && <div className="rw-error">{error}</div>}
      {!missions.length ? <div style={text}>No missions saved. Create one in Risk-Weighted Area Coverage.</div> : <><div className="rw-mission-list">{missions.map((m) => <button key={m.id} style={button(m.id === selected?.id)} onClick={() => setSelectedId(m.id)}><b>{m.associatedEarthquake?.place || 'Search area'}</b><span>{m.status.replaceAll('_', ' ').toUpperCase()}</span><small>{m.priority.level} · {m.searchProgress.percent}%</small></button>)}</div>
        {selected && <div className="rw-detail"><div><b>{selected.associatedEarthquake?.place}</b><span style={text}> · M{Number(selected.associatedEarthquake?.magnitude || 0).toFixed(1)} · Mission {selected.id.slice(0, 8)}</span></div><div className="rw-metrics">{[['STATUS', selected.status.replaceAll('_', ' ').toUpperCase()], ['PRIORITY', `${selected.priority.level} · ${selected.priority.score}`], ['ASSIGNED UAV', selected.assignedUav || 'Unassigned'], ['SEARCH COVERED', `${selected.searchProgress.percent}%`], ['ETA', `${selected.estimatedCompletionMinutes} min`], ['ENERGY USED', `${Number(selected.energyConsumedWh || 0).toFixed(1)} Wh`], ['ENERGY LEFT', `${selected.energyEstimate?.remainingWh ?? '—'} Wh · ${selected.energyEstimate?.feasible ? 'feasible' : 'over budget'}`]].map(([k, v]) => <div className="rw-metric" key={k}><span>{k}</span><b>{v}</b></div>)}</div>
          <div className="rw-priority"><span style={text}>OPERATOR MISSION PRIORITY</span><select value={selected.priority.level} disabled={busy} onChange={(e) => setMissionPriority(e.target.value)}>{['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => <option key={p}>{p}</option>)}</select></div>
          <div className="rw-control-grid"><Field label="CRUISE ALTITUDE" value={verificationConfig.cruiseAltitudeM} onChange={(v) => setVerificationConfig((c) => ({ ...c, cruiseAltitudeM: v }))} min={30} max={120} suffix=" m" /><Field label="INSPECTION ALTITUDE" value={verificationConfig.inspectionAltitudeM} onChange={(v) => setVerificationConfig((c) => ({ ...c, inspectionAltitudeM: v }))} min={5} max={40} suffix=" m" /><Field label="ENERGY / CLIMB" value={verificationConfig.verticalEnergyWh} onChange={(v) => setVerificationConfig((c) => ({ ...c, verticalEnergyWh: v }))} min={0} max={10} step={.25} suffix=" Wh" /><Field label="INSPECTION DWELL" value={verificationConfig.inspectionMinutes} onChange={(v) => setVerificationConfig((c) => ({ ...c, inspectionMinutes: v }))} min={.1} max={2} step={.1} suffix=" min" /></div>
          <div className="rw-actions">{selected.status === 'planned' && <button style={button()} disabled={busy} onClick={() => patchStatus('assigned', 'UAV-SIM-01')}>ASSIGN UAV-SIM-01</button>}{selected.status === 'assigned' && <button style={button()} disabled={busy} onClick={() => patchStatus('in_progress')}>START MISSION</button>}{['in_progress', 'searching'].includes(selected.status) && <button style={button()} disabled={busy || !selected.plannedRoute.length} onClick={simulateStep}>SIMULATE SEARCH STEP</button>}{['searching', 'in_progress'].includes(selected.status) && <><input aria-label="Simulation seed" type="number" value={seed} onChange={(e) => setSeed(Number(e.target.value))} style={{ maxWidth: 100 }} /><button style={button()} disabled={busy} onClick={simulateCandidates}>GENERATE SIMULATED CANDIDATES</button></>}{['searching', 'candidate_detected', 'target_verification'].includes(selected.status) && selected.candidates.length > 0 && <button style={button()} disabled={busy} onClick={replan}>REPLAN REMAINING SEARCH</button>}{selected.status === 'candidate_detected' && <button style={button()} disabled={busy} onClick={() => patchStatus('target_verification')}>ENTER VERIFICATION</button>}{selected.status === 'target_verification' && <button style={button()} disabled={busy} onClick={() => patchStatus('searching')}>RESUME SEARCH</button>}{['searching', 'target_verification'].includes(selected.status) && selected.searchProgress.percent >= 100 && selected.candidates.every((c) => c.status !== 'unverified') && <button style={button()} disabled={busy} onClick={() => patchStatus('completed')}>COMPLETE MISSION</button>}</div>
          {selected.candidates?.length > 0 && <div className="rw-candidates"><h3>Candidate reports <small>SIMULATION ONLY</small></h3>{selected.candidates.map((c) => <div className="rw-candidate" key={c.id}><span><b>{c.status.toUpperCase()}</b> · {c.priority.level} ({c.priority.score}) · confidence {c.detectionConfidence}<br />{c.latitude.toFixed(4)}°, {c.longitude.toFixed(4)}°</span><select aria-label={`Priority for candidate ${c.id}`} value={c.priority.level} disabled={busy} onChange={(e) => setCandidatePriority(c.id, e.target.value)}>{['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => <option key={p}>{p}</option>)}</select>{c.status === 'unverified' && <button style={button()} disabled={busy} onClick={() => verifyAnimated(c.id)}>RUN V-SHAPED VERIFY</button>}{c.verification && <span style={text}>Illustrative confidence {c.verification.confidenceBefore} → {c.verification.confidenceAfter}; +{c.verification.overhead.extraEnergyWh} Wh, +{c.verification.overhead.extraTimeMinutes} min</span>}</div>)}</div>}
          {selected.coverageGrid && <section style={{ ...PANEL, margin: '14px 0', height: 390 }}><div className="rw-title">SEARCH AREA · RISK GRID &amp; CANDIDATES {selected.suggestedRoute ? '· REPLANNED' : ''}</div><CoverageMap plan={{ grid: selected.coverageGrid.grid, cells: selected.coverageGrid.cells, route: selected.plannedRoute }} region={selected.region} earthquake={selected.associatedEarthquake} progressCells={selected.visitedCellIds} candidates={selected.candidates} verification={latestVerification ? { ...latestVerification, animatedPosition } : null} /></section>}
          {latestVerification && <div style={{ ...text, marginTop: 12 }}>Last confirmation pass: {latestVerification.status.toUpperCase()} · illustrative confidence {latestVerification.confidenceBefore} → {latestVerification.confidenceAfter}. {latestVerification.assumptions}</div>}
          <div className="rw-timeline">{['created', 'planned', 'assigned', 'in_progress', 'searching', 'candidate_detected', 'target_verification', 'completed'].map((s) => <span className={selected.status === s ? 'current' : ''} key={s}>{s.replaceAll('_', ' ')}</span>)}</div>
          <details><summary>Mission plan, region, and energy assumptions</summary><pre>{JSON.stringify({ region: selected.region, routeStops: selected.plannedRoute.length, coverage: selected.coverageMetrics, energy: selected.energyEstimate, source: selected.source }, null, 2)}</pre></details>
        </div>}</>}
    </section>
  </div>;
}

export default function ResearchWorkbench({ page, quakes = [] }) {
  if (page === 'coverage') return <CoveragePlanner quakes={quakes} />;
  if (page === 'analysis') return <RouteAnalysis quakes={quakes} />;
  return <MissionCenter />;
}

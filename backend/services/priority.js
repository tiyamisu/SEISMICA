'use strict';
const { clamp, haversine } = require('./geo');

function scorePriority(input = {}, weights = {}) {
  const w = { magnitude: 0.25, risk: 0.25, confidence: 0.2, urgency: 0.2, proximity: 0.1, ...weights };
  const magnitude = clamp((Number(input.magnitude) || 0) / 8, 0, 1);
  const risk = clamp(Number(input.risk) || 0, 0, 1);
  const confidence = clamp(Number(input.confidence) || 0, 0, 1);
  const urgency = clamp(input.urgency == null ? 0.5 : Number(input.urgency) || 0, 0, 1);
  const distanceKm = Math.max(0, Number(input.distanceKm) || 0);
  const proximity = Math.exp(-distanceKm / 50);
  const rawWeights = Object.fromEntries(['magnitude', 'risk', 'confidence', 'urgency', 'proximity'].map((key) => [key, clamp(Number(w[key]) || 0, 0, 1)]));
  const totalWeight = Object.values(rawWeights).reduce((a, b) => a + b, 0) || 1;
  const score = 100 * (magnitude * rawWeights.magnitude + risk * rawWeights.risk + confidence * rawWeights.confidence + urgency * rawWeights.urgency + proximity * rawWeights.proximity) / totalWeight;
  const level = score >= 80 ? 'CRITICAL' : score >= 60 ? 'HIGH' : score >= 35 ? 'MEDIUM' : 'LOW';
  return { score: Number(score.toFixed(1)), level, factors: { magnitude: Number(magnitude.toFixed(2)), affectedAreaRisk: Number(risk.toFixed(2)), detectionConfidence: Number(confidence.toFixed(2)), urgency: Number(urgency.toFixed(2)), proximity: Number(proximity.toFixed(2)) }, explanation: `Weighted score: magnitude ${(magnitude * 100).toFixed(0)}%, area risk ${(risk * 100).toFixed(0)}%, confidence ${(confidence * 100).toFixed(0)}%, urgency ${(urgency * 100).toFixed(0)}%, and distance proximity ${(proximity * 100).toFixed(0)}%. This is SEISMICA's configurable urgency heuristic; it is distinct from earthquake magnitude classification and the paper's connectivity priority.` };
}

function rankCells(cells, earthquake, weights) {
  const epicenter = earthquake && Number.isFinite(earthquake.latitude) ? earthquake : null;
  return cells.map((cell) => ({ ...cell, priority: scorePriority({ magnitude: earthquake?.magnitude, risk: cell.risk, urgency: cell.urgency ?? 0.5, distanceKm: epicenter ? haversine(cell, epicenter) : 0 }, weights) })).sort((a, b) => b.priority.score - a.priority.score);
}
module.exports = { scorePriority, rankCells };

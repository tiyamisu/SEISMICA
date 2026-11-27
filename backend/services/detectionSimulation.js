'use strict';
const { seededRandom } = require('./coveragePlanner');
const { scorePriority } = require('./priority');

function generateCandidates(region, earthquake = {}, seed = 42, count = 3) {
  const random = seededRandom(seed);
  return Array.from({ length: Math.max(1, Math.min(12, Number(count) || 3)) }, (_, index) => {
    const confidence = Number((0.35 + random() * 0.5).toFixed(2));
    const candidate = { id: `candidate-${seed}-${index + 1}`, latitude: region.south + random() * (region.north - region.south), longitude: region.west + random() * (region.east - region.west), detectionConfidence: confidence, priority: null, status: 'unverified', detectedAt: new Date().toISOString(), source: 'reproducible simulation; not a sensor observation' };
    candidate.priority = scorePriority({ magnitude: earthquake.magnitude, risk: confidence, confidence, urgency: 0.75, distanceKm: 0 });
    return candidate;
  });
}

function verifyCandidate(candidate, config = {}) {
  if (!candidate || candidate.status !== 'unverified') throw new Error('Only unverified candidates can be verified.');
  const before = Number(candidate.detectionConfidence) || 0;
  // Illustrative confidence update only; deliberately not presented as a trained detector result.
  const after = Math.min(0.99, before + (1 - before) * 0.18);
  const altitudeM = Math.max(10, Number(config.cruiseAltitudeM) || 60);
  const inspectionAltitudeM = Math.max(5, Number(config.inspectionAltitudeM) || 20);
  const verticalEnergyWh = Math.max(0, Number(config.verticalEnergyWh) || 2.5);
  const hoverMinutes = Math.max(0, Number(config.inspectionMinutes) || 0.5);
  return { candidateId: candidate.id, status: after >= (Number(config.confirmationThreshold) || 0.72) ? 'confirmed' : 'rejected', confidenceBefore: Number(before.toFixed(2)), confidenceAfter: Number(after.toFixed(2)), trajectory3d: [{ latitude: candidate.latitude - 0.0005, longitude: candidate.longitude - 0.0005, altitudeM, phase: 'approach' }, { latitude: candidate.latitude, longitude: candidate.longitude, altitudeM: inspectionAltitudeM, phase: 'descent' }, { latitude: candidate.latitude, longitude: candidate.longitude, altitudeM: inspectionAltitudeM, phase: 'inspection' }, { latitude: candidate.latitude + 0.0005, longitude: candidate.longitude + 0.0005, altitudeM, phase: 'climb / rejoin' }], overhead: { extraEnergyWh: Number((verticalEnergyWh * 2).toFixed(2)), extraTimeMinutes: Number((hoverMinutes + Math.abs(altitudeM - inspectionAltitudeM) / 4 / 60).toFixed(2)), verticalEnergyWhPerClimb: verticalEnergyWh, inspectionMinutes: hoverMinutes }, assumptions: 'Illustrative confidence adjustment and geometric V-profile only; not a trained vision/radar detector, aircraft dynamics model, or validated accuracy gain.' };
}

module.exports = { generateCandidates, verifyCandidate };

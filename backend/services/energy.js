'use strict';
const { clamp } = require('./geo');

function estimateEnergy({ distanceKm = 0, config = {}, verification = null } = {}) {
  const capacityWh = clamp(Number(config.capacityWh) || 100, 1, 100000);
  const speedKmh = clamp(Number(config.speedKmh) || 36, 1, 200);
  const whPerKm = clamp(Number(config.whPerKm) || 12, 0, 2000);
  const hoverWhPerMinute = clamp(Number(config.hoverWhPerMinute) || 0, 0, 1000);
  const communicationWhPerHour = clamp(Number(config.communicationWhPerHour) || 0, 0, 1000);
  const distanceEnergyWh = Math.max(0, distanceKm) * whPerKm;
  const cruiseMinutes = Math.max(0, distanceKm) / speedKmh * 60;
  const hoverMinutes = Math.max(0, Number(config.hoverMinutes) || 0);
  const verificationEnergyWh = Math.max(0, Number(verification?.energyWh) || 0);
  const hoverEnergyWh = hoverMinutes * hoverWhPerMinute;
  const communicationEnergyWh = (cruiseMinutes / 60) * communicationWhPerHour;
  const totalWh = distanceEnergyWh + hoverEnergyWh + communicationEnergyWh + verificationEnergyWh;
  return { distanceKm: Number(Math.max(0, distanceKm).toFixed(2)), cruiseMinutes: Number(cruiseMinutes.toFixed(1)), hoverMinutes, distanceEnergyWh: Number(distanceEnergyWh.toFixed(2)), hoverEnergyWh: Number(hoverEnergyWh.toFixed(2)), communicationEnergyWh: Number(communicationEnergyWh.toFixed(2)), verificationEnergyWh, totalEnergyWh: Number(totalWh.toFixed(2)), remainingWh: Number(Math.max(0, capacityWh - totalWh).toFixed(2)), remainingPercent: Number(Math.max(0, (capacityWh - totalWh) / capacityWh * 100).toFixed(1)), capacityWh, feasible: totalWh <= capacityWh, config: { capacityWh, speedKmh, whPerKm, hoverWhPerMinute, communicationWhPerHour }, assumptions: 'Planning estimate only: Wh = distance×Wh/km + hover minutes×hover Wh/min + cruise hours×communication Wh/hour + verification overhead.' };
}

module.exports = { estimateEnergy };

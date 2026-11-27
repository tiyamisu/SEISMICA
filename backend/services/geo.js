'use strict';

const haversine = (a, b) => {
  const rad = (n) => n * Math.PI / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

function validateRegion(region) {
  const { south, west, north, east } = region || {};
  if (![south, west, north, east].every(Number.isFinite) || south < -90 || north > 90 || west < -180 || east > 180 || south >= north || west >= east) {
    throw new Error('Region must be a non-wrapping rectangle with valid south, west, north and east bounds.');
  }
}

module.exports = { haversine, clamp, validateRegion };

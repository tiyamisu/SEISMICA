import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ResearchWorkbench from './ResearchWorkbench';
import { api } from '../services/api';

jest.mock('../services/api', () => ({ api: {
  missions: jest.fn(), analyzeRoutes: jest.fn(), planCoverage: jest.fn(), createMission: jest.fn(),
  missionStatus: jest.fn(), missionPriority: jest.fn(), candidatePriority: jest.fn(),
  missionProgress: jest.fn(), simulateCandidates: jest.fn(), verifyCandidate: jest.fn(), replanMission: jest.fn(),
} }));

jest.mock('react-leaflet', () => {
  const ReactLib = require('react');
  return {
    MapContainer: ({ children }) => ReactLib.createElement('div', { 'data-testid': 'map' }, children),
    TileLayer: () => null, Rectangle: () => null, Polyline: () => null, CircleMarker: () => null, Tooltip: () => null,
    useMapEvents: () => null,
  };
});

jest.mock('recharts', () => {
  const ReactLib = require('react');
  const group = (name) => ({ children }) => ReactLib.createElement('div', { 'data-chart-part': name }, children);
  return { BarChart: group('bar-chart'), Bar: group('bar'), XAxis: () => null, YAxis: () => null, Tooltip: () => null, Cell: () => null, ResponsiveContainer: group('responsive') };
});

test('coverage module exposes region-selection and planning controls', () => {
  render(<ResearchWorkbench page="coverage" quakes={[]} />);
  expect(screen.getByText(/Risk-weighted area coverage/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Select region on map/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Generate coverage plan/i })).toBeDisabled();
  expect(screen.getByText(/No dispatched events/i)).toBeInTheDocument();
});

test('route analysis submits the same supplied waypoint set and renders its trade-off response', async () => {
  const points = [{ id: 'a', latitude: 34, longitude: -118, magnitude: 6 }, { id: 'b', latitude: 35, longitude: -117, magnitude: 4 }];
  api.analyzeRoutes.mockResolvedValue({
    candidates: [{ name: 'NN + 2-Opt baseline', metrics: { distanceKm: 100, energyWh: 20, priorityDelayScore: 50, durationMinutes: 20, pointCoveragePercent: 100 }, objectiveScore: .5 }],
    selected: 'NN + 2-Opt baseline', paretoFront: ['NN + 2-Opt baseline'], weights: { distance: .5, energy: .25, priority: .25 },
    improvementsVsBaseline: { distanceSavedPercent: 0, energySavedPercent: 0, priorityDelayReducedPercent: 0 },
    objective: 'weighted objective', assumptions: 'scenario estimates',
  });
  render(<ResearchWorkbench page="analysis" quakes={points} />);
  fireEvent.click(screen.getByRole('button', { name: /Compare route alternatives/i }));
  await waitFor(() => expect(api.analyzeRoutes).toHaveBeenCalled());
  expect(api.analyzeRoutes.mock.calls[0][0].points).toEqual(points);
  expect(await screen.findByText(/Distance \/ energy trade-off/i)).toBeInTheDocument();
  expect(screen.getByText(/Selected route/i)).toBeInTheDocument();
});

test('mission module reports the empty state when no saved missions exist', async () => {
  api.missions.mockResolvedValue({ missions: [] });
  render(<ResearchWorkbench page="missions" />);
  expect(await screen.findByText(/No missions saved/i)).toBeInTheDocument();
  expect(screen.getByText(/Local JSON persistence/i)).toBeInTheDocument();
});

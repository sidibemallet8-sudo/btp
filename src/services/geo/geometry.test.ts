import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPolygonFromVertices,
  computeParcelMetrics,
  validateParcelVertices,
} from './geometry.ts';
import { FastApiClient } from '../api/FastApiClient.ts';
import { LngLatTuple, LandParcel } from '../../types/niya.ts';

test('validateParcelVertices rejects fewer than 3 points', () => {
  const res = validateParcelVertices([
    [-8.002, 12.639],
    [-8.001, 12.639],
  ]);
  assert.equal(res.valid, false);
  assert.match(res.reason || '', /au moins 3 points/i);
});

test('validateParcelVertices rejects self-intersecting bow-tie polygon', () => {
  const bowTie: LngLatTuple[] = [
    [-8.002, 12.64],
    [-8.001, 12.639],
    [-8.002, 12.639],
    [-8.001, 12.64],
  ];
  const res = validateParcelVertices(bowTie);
  assert.equal(res.valid, false);
  assert.match(res.reason || '', /auto-intersection/i);
});

test('validateParcelVertices accepts valid polygon near Bamako and Turf computes realistic m2, ha, perimeter', () => {
  // ~100m x ~100m square near Bamako (~12.64 N, -8.00 W)
  const square: LngLatTuple[] = [
    [-8.001, 12.64],
    [-8.00008, 12.64],
    [-8.00008, 12.6391],
    [-8.001, 12.6391],
  ];
  const validation = validateParcelVertices(square);
  assert.equal(validation.valid, true);
  assert.ok(validation.polygon);
  assert.equal(validation.polygon.type, 'Polygon');
  assert.equal(validation.polygon.coordinates[0].length, 5);

  const metrics = computeParcelMetrics(square);
  assert.ok(metrics);
  assert.ok(metrics.areaSqm > 9000 && metrics.areaSqm < 11000, `Unexpected area ${metrics.areaSqm}`);
  assert.ok(Math.abs(metrics.areaHectares - metrics.areaSqm / 10000) < 1e-9);
  assert.ok(metrics.perimeterMeters > 380 && metrics.perimeterMeters < 420);
});

test('FastApiClient.toPostGisParcelDto produces SRID 4326 GeoJSON payload', () => {
  const vertices: LngLatTuple[] = [
    [-8.002, 12.64],
    [-8.001, 12.64],
    [-8.001, 12.639],
  ];
  const geometry = buildPolygonFromVertices(vertices)!;
  const parcel: LandParcel = {
    id: 'parcel-1',
    projectId: 'proj-1',
    name: 'Parcelle Test',
    coordinateSystem: 'EPSG:4326 (WGS 84)',
    precisionStatus: 'estimation-cartographique',
    vertices,
    geometry,
    areaSqm: 6000,
    areaHectares: 0.6,
    perimeterMeters: 340,
    centroid: [-8.0013, 12.6396],
    notes: 'Test PostGIS',
    createdAt: '2026-12-09T00:00:00.000Z',
    updatedAt: '2026-12-09T00:00:00.000Z',
  };

  const client = new FastApiClient('https://api.example.com');
  const dto = client.toPostGisParcelDto(parcel);
  assert.equal(dto.srid, 4326);
  assert.equal(dto.geom_geojson.type, 'Polygon');
  assert.equal(dto.precision_status, 'estimation-cartographique');
});

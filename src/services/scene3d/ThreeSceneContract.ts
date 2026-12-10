/**
 * Contrat d'interface préparatoire pour Three.js / React Three Fiber (module NIYA 3D).
 * Permet d'intégrer ultérieurement un moteur de rendu WebGL sans coupler la logique projet.
 */

export interface Vector3Metric {
  x: number;
  y: number;
  z: number;
}

export interface BuildingVolumeSpec {
  projectId: string;
  footprintAreaSqm: number;
  levelsCount: number;
  floorToFloorHeightMeters: number;
  originCoordinates: Vector3Metric;
}

export interface ThreeSceneContract {
  readonly engineTarget: 'three.js / react-three-fiber';
  readonly unitSystem: 'meters';
  buildEnvelopeScene?(spec: BuildingVolumeSpec): void;
  dispose?(): void;
}

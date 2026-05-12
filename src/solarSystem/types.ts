import * as THREE from "three";

export type BodyCategory = "star" | "planet" | "dwarf" | "comet";

export type SurfaceKind =
  | "rocky"
  | "earth"
  | "mars"
  | "gas"
  | "saturn"
  | "ice"
  | "star"
  | "dwarf"
  | "comet";

export type MotionMode = "cinematic" | "realistic";

export type BodyInfo = {
  type: string;
  diameter: string;
  mass: string;
  distSun: string;
  day: string;
  year: string;
  temp: string;
  moons: number;
  fact: string;
  highlights: string[];
};

export type MoonData = {
  id: string;
  name: string;
  symbol: string;
  radius: number;
  orbit: number;
  speed: number;
  color: string;
  fact: string;
};

export type ArtifactData = {
  id: string;
  name: string;
  orbit: number;
  speed: number;
  color: string;
  role: string;
};

export type CelestialBody = {
  id: string;
  name: string;
  symbol: string;
  tagline: string;
  category: BodyCategory;
  type: SurfaceKind;
  radius: number;
  orbit: number;
  speed: number;
  orbitalPeriodDays: number;
  rotSpeed: number;
  tilt: number;
  color: string;
  emissive: string;
  info: BodyInfo;
  color2?: string;
  rings?: boolean;
  ringInner?: number;
  ringOuter?: number;
  orbitEccentricity?: number;
  orbitRotation?: number;
  tailColor?: string;
  moons?: MoonData[];
  artifacts?: ArtifactData[];
};

export type OrbitSnapshot = {
  color: string;
  orbit: number;
  x: number;
  z: number;
};

export type MoonObject = {
  angle: number;
  data: MoonData;
  label: THREE.Sprite;
  orbitLine: THREE.Line;
  orbitMaterial: THREE.LineBasicMaterial;
  pivot: THREE.Group;
};

export type ArtifactObject = {
  angle: number;
  data: ArtifactData;
  label: THREE.Sprite;
  pivot: THREE.Group;
};

export type TrackedBodyObject = {
  angle: number;
  artifactObjects: ArtifactObject[];
  body: CelestialBody;
  cloudLayer?: THREE.Mesh;
  label: THREE.Sprite;
  material: THREE.MeshPhongMaterial;
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhongMaterial>;
  moonObjects: MoonObject[];
  nightLayer?: THREE.Mesh;
  orbitGroup: THREE.Group;
  orbitLine: THREE.Line;
  orbitMaterial: THREE.LineBasicMaterial;
  tail?: THREE.Sprite;
  tiltGroup: THREE.Group;
};

import * as THREE from "three";

import { BODY_MAP, OVERVIEW_ID } from "./data";
import type { CelestialBody } from "./types";

function getCanvasContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("2D canvas context is not available.");
  }
  return context;
}

// Keeps a number inside a fixed min/max range.
export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

// Returns a body for a given id, skipping the overview state.
export function getBodyById(id: string | null) {
  if (!id || id === OVERVIEW_ID) return null;
  return BODY_MAP[id] ?? null;
}

// Converts an orbital angle into a 3D position, including eccentricity and orbital rotation.
export function getOrbitPosition(body: CelestialBody, angle: number) {
  if (body.orbit === 0) {
    return new THREE.Vector3(0, 0, 0);
  }
  const e = body.orbitEccentricity ?? 0;
  const a = body.orbit;
  const b = a * Math.sqrt(Math.max(0.01, 1 - e * e));
  let x = a * (Math.cos(angle) - e);
  let z = b * Math.sin(angle);

  if (body.orbitRotation) {
    const cos = Math.cos(body.orbitRotation);
    const sin = Math.sin(body.orbitRotation);
    const rx = x * cos - z * sin;
    const rz = x * sin + z * cos;
    x = rx;
    z = rz;
  }

  return new THREE.Vector3(x, 0, z);
}

// Paints a procedural texture for a body based on its surface type.
export function makeTexture(body: CelestialBody) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = getCanvasContext(canvas);

  if (body.type === "gas" || body.type === "saturn") {
    const bands =
      body.id === "jupiter"
        ? ["#c88b3a", "#e8a855", "#b07030", "#d4a060", "#8a5018", "#e0b878"]
        : ["#e8d898", "#d4c07a", "#f0e4a8", "#c8b060", "#dfc587", "#b8a050"];
    for (let i = 0; i < bands.length * 5; i += 1) {
      const y = (i / (bands.length * 5)) * size;
      const h = size / (bands.length * 5) + Math.random() * 8;
      ctx.fillStyle = bands[i % bands.length];
      ctx.fillRect(0, y, size, h);
    }
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 28; i += 1) {
      const y = Math.random() * size;
      const gradient = ctx.createLinearGradient(0, y - 8, 0, y + 8);
      gradient.addColorStop(0, "rgba(255,255,255,0)");
      gradient.addColorStop(0.5, i % 2 === 0 ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.14)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(size / 2, y, size / 2 + 30, 6 + Math.random() * 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (body.id === "jupiter") {
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#a03020";
      ctx.beginPath();
      ctx.ellipse(180, 290, 44, 24, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d66044";
      ctx.beginPath();
      ctx.ellipse(182, 289, 26, 14, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (body.type === "ice") {
    const gradient = ctx.createLinearGradient(0, 0, 0, size);
    gradient.addColorStop(0, "#a7f0f0");
    gradient.addColorStop(0.5, body.color);
    gradient.addColorStop(1, "#214c74");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 12; i += 1) {
      const y = (i / 12) * size;
      ctx.fillStyle = "rgba(220,255,255,0.35)";
      ctx.fillRect(0, y, size, size / 28);
    }
  } else if (body.type === "earth") {
    const ocean = ctx.createRadialGradient(200, 200, 40, 256, 256, 290);
    ocean.addColorStop(0, "#3f8fe0");
    ocean.addColorStop(1, "#123c67");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = body.color2 ?? "#2d8a40";
    const shapes = [
      [90, 105, 110, 82],
      [210, 152, 105, 92],
      [356, 92, 84, 130],
      [105, 296, 72, 92],
      [314, 308, 82, 82],
      [398, 362, 54, 60],
      [153, 392, 58, 48],
    ];
    shapes.forEach(([x, y, w, h]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, Math.random() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(236,245,255,0.9)";
    ctx.fillRect(0, 0, size, 54);
    ctx.fillRect(0, 460, size, 58);
  } else if (body.type === "mars") {
    ctx.fillStyle = "#b83a0a";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#a03008";
    for (let i = 0; i < 45; i += 1) {
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, 6 + Math.random() * 25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(245,235,240,0.72)";
    ctx.fillRect(0, 0, size, 48);
    ctx.strokeStyle = "#6a1a00";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(70, 250);
    ctx.bezierCurveTo(200, 235, 330, 255, 440, 245);
    ctx.stroke();
  } else if (body.type === "dwarf") {
    const gradient = ctx.createRadialGradient(170, 170, 50, 260, 260, 280);
    gradient.addColorStop(0, body.color2 ?? "#f4ecdd");
    gradient.addColorStop(0.5, body.color);
    gradient.addColorStop(1, "#554339");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 22; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.35)" : "rgba(48,28,20,0.3)";
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * size,
        Math.random() * size,
        20 + Math.random() * 60,
        12 + Math.random() * 30,
        Math.random(),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  } else if (body.type === "comet") {
    const gradient = ctx.createRadialGradient(220, 200, 30, 256, 256, 280);
    gradient.addColorStop(0, "#b9d2dc");
    gradient.addColorStop(0.4, "#70838d");
    gradient.addColorStop(1, "#384046");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 70; i += 1) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(240,250,255,0.18)" : "rgba(0,0,0,0.14)";
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, 2 + Math.random() * 13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = body.color;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 300; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 2 + Math.random() * 14;
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (body.type === "earth") {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 12; i += 1) {
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * size,
        Math.random() * size,
        55 + Math.random() * 90,
        12 + Math.random() * 18,
        Math.random() * Math.PI,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Builds the glowing surface texture used by the Sun mesh.
export function makeSunTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = getCanvasContext(canvas);
  const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  gradient.addColorStop(0, "#ffffc8");
  gradient.addColorStop(0.28, "#ffdd66");
  gradient.addColorStop(0.7, "#ff9900");
  gradient.addColorStop(1, "#ff4400");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 0.38;
  for (let i = 0; i < 80; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 60 + Math.random() * 150;
    ctx.fillStyle = Math.random() > 0.5 ? "#ffff88" : "#ff8800";
    ctx.beginPath();
    ctx.arc(256 + Math.cos(angle) * radius, 256 + Math.sin(angle) * radius, 4 + Math.random() * 18, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Draws a simple horizontal texture used for planetary ring meshes.
export function makeRingTexture(body: CelestialBody) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const ctx = getCanvasContext(canvas);
  const gradient = ctx.createLinearGradient(0, 0, 512, 0);
  if (body.id === "saturn") {
    gradient.addColorStop(0, "rgba(180,160,80,0)");
    gradient.addColorStop(0.1, "rgba(210,190,110,0.7)");
    gradient.addColorStop(0.25, "rgba(230,210,140,0.9)");
    gradient.addColorStop(0.38, "rgba(190,170,90,0.6)");
    gradient.addColorStop(0.45, "rgba(100,90,40,0.2)");
    gradient.addColorStop(0.52, "rgba(190,170,90,0.6)");
    gradient.addColorStop(0.7, "rgba(220,200,120,0.85)");
    gradient.addColorStop(0.85, "rgba(180,160,80,0.5)");
    gradient.addColorStop(1, "rgba(160,140,60,0)");
  } else {
    gradient.addColorStop(0, "rgba(120,200,200,0)");
    gradient.addColorStop(0.2, "rgba(140,220,220,0.48)");
    gradient.addColorStop(0.5, "rgba(100,180,180,0.38)");
    gradient.addColorStop(0.8, "rgba(130,210,210,0.3)");
    gradient.addColorStop(1, "rgba(100,180,180,0)");
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Creates a soft cloud texture layered over Earth.
export function makeCloudTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = getCanvasContext(canvas);
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * size,
      Math.random() * size,
      40 + Math.random() * 120,
      12 + Math.random() * 30,
      Math.random() * Math.PI,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Creates the emissive city-light texture layered on Earth's night side.
export function makeNightLightsTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = getCanvasContext(canvas);
  ctx.clearRect(0, 0, size, size);
  ctx.shadowColor = "#ffbe66";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "rgba(255,190,102,0.8)";
  const clusters = [
    [145, 135, 110, 85],
    [238, 160, 115, 80],
    [365, 108, 74, 120],
    [114, 312, 70, 92],
    [320, 320, 80, 80],
  ];
  clusters.forEach(([x, y, w, h]) => {
    for (let i = 0; i < 70; i += 1) {
      ctx.beginPath();
      ctx.arc(x + (Math.random() - 0.5) * w, y + (Math.random() - 0.5) * h, 1 + Math.random() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Generates a cratered moon-like texture from a base color.
export function makeMoonTexture(color: string) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = getCanvasContext(canvas);
  const gradient = ctx.createRadialGradient(90, 80, 10, 128, 128, 140);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.45, color);
  gradient.addColorStop(1, "#4b535e");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 40; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.16)";
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, 4 + Math.random() * 16, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Creates a sprite label that floats above planets, moons, and artifacts.
export function makeLabelSprite(text: string, color: string, width = 240, height = 64) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = getCanvasContext(canvas);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgba(1, 8, 22, 0.68)";
  ctx.strokeStyle = `${color}66`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(8, 8, width - 16, height - 16, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f6fbff";
  ctx.font = "600 24px Space Mono, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text.toUpperCase(), width / 2, height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(width / 34, height / 34, 1);
  return sprite;
}

// Creates an additive sprite used as a comet tail.
export function makeCometTailSprite(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = getCanvasContext(canvas);
  const gradient = ctx.createLinearGradient(64, 0, 64, 512);
  gradient.addColorStop(0, `${color}00`);
  gradient.addColorStop(0.15, `${color}22`);
  gradient.addColorStop(0.5, `${color}bb`);
  gradient.addColorStop(1, `${color}00`);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(64, 10);
  ctx.bezierCurveTo(118, 160, 112, 310, 64, 500);
  ctx.bezierCurveTo(18, 310, 12, 160, 64, 10);
  ctx.closePath();
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Sprite(material);
}

// Populates a belt with instanced rocks between two orbital radii.
export function createBeltGroup(
  count: number,
  innerRadius: number,
  outerRadius: number,
  colors: string[],
  verticalSpread: number,
  minScale: number,
  maxScale: number,
) {
  const group = new THREE.Group();
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  const material = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    flatShading: true,
    transparent: true,
    opacity: 0.88,
  });
  const instanced = new THREE.InstancedMesh(geometry, material, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
    const wobble = (Math.random() - 0.5) * verticalSpread;
    const scale = minScale + Math.random() * (maxScale - minScale);
    dummy.position.set(Math.cos(angle) * radius, wobble, Math.sin(angle) * radius);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
    color.set(colors[i % colors.length]);
    color.offsetHSL((Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.08);
    instanced.setColorAt(i, color);
  }

  instanced.instanceMatrix.needsUpdate = true;
  if (instanced.instanceColor) {
    instanced.instanceColor.needsUpdate = true;
  }

  group.add(instanced);
  return group;
}

// Builds a small stylized station mesh used for orbiting artifacts.
export function createStationMesh(color: string) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.14, 0.3),
    new THREE.MeshPhongMaterial({ color: 0xe6eef8, emissive: new THREE.Color(color), emissiveIntensity: 0.2 }),
  );
  const panelMaterial = new THREE.MeshPhongMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 0.35 });
  const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.16), panelMaterial);
  const rightPanel = leftPanel.clone();
  leftPanel.position.x = -0.32;
  rightPanel.position.x = 0.32;
  group.add(body, leftPanel, rightPanel);
  return group;
}

// Formats elapsed simulation days into a compact mission time label.
export function formatMissionTime(dayCount: number) {
  const years = Math.floor(dayCount / 365.25);
  const days = Math.floor(dayCount % 365.25);
  if (years <= 0) return `${days} simulated days`;
  return `${years}y ${days}d simulated`;
}

// Marks quiz answers as correct, incorrect, or idle for UI styling.
export function getQuestionResultClass(option: string, answer: string, selected: string | null) {
  if (!selected) return "idle";
  if (option === answer) return "correct";
  if (option === selected) return "incorrect";
  return "idle";
}

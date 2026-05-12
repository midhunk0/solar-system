import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

import { SolarSystemHud } from "./components/solar-system/SolarSystemHud";
import {
  EXTRA_BODIES,
  FOCUS_SEQUENCE,
  MISSION_DAY_SCALE,
  OVERVIEW_ID,
  PLANETS,
  REALISTIC_DAY_SCALE,
  SUN,
} from "./solarSystem/data";
import {
  clamp,
  createBeltGroup,
  createStationMesh,
  getBodyById,
  getOrbitPosition,
  makeCloudTexture,
  makeCometTailSprite,
  makeLabelSprite,
  makeMoonTexture,
  makeNightLightsTexture,
  makeRingTexture,
  makeSunTexture,
  makeTexture,
} from "./solarSystem/utils";
import type {
  ArtifactObject,
  MoonObject,
  MotionMode,
  OrbitSnapshot,
  TrackedBodyObject,
} from "./solarSystem/types";

export default function SolarSystem() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simDayRef = useRef(0);
  const selectedIdRef = useRef<string | null>(null);
  const sceneStateRef = useRef({
    motionMode: "cinematic" as MotionMode,
    showLabels: false,
    simulationSpeed: 1,
    targetId: OVERVIEW_ID,
  });

  const [activeId, setActiveId] = useState(OVERVIEW_ID);
  const [compareIds, setCompareIds] = useState<[string, string]>(["earth", "mars"]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [motionMode, setMotionMode] = useState<MotionMode>("cinematic");
  const [orbitSnapshot, setOrbitSnapshot] = useState<Record<string, OrbitSnapshot>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [simDay, setSimDay] = useState(0);
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const showLabels = false;

  const selectedBody = getBodyById(selectedId);

  const navigateTo = (id: string) => {
    sceneStateRef.current.targetId = id;
    setActiveId(id);
    setSelectedId(null);
  };

  useEffect(() => {
    sceneStateRef.current.motionMode = motionMode;
  }, [motionMode]);

  useEffect(() => {
    sceneStateRef.current.simulationSpeed = simulationSpeed;
  }, [simulationSpeed]);

  useEffect(() => {
    sceneStateRef.current.showLabels = showLabels;
  }, [showLabels]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    sceneStateRef.current.targetId = activeId;
  }, [activeId]);

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Mono:wght@400;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    const timeout = window.setTimeout(() => setLoaded(true), 500);

    return () => {
      clearTimeout(timeout);
      try {
        document.head.removeChild(link);
      } catch {
        // noop
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sceneCanvas = canvas;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, canvas: sceneCanvas });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x020611);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020611, 0.00055);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 8000);
    camera.position.set(0, 72, 150);

    scene.add(new THREE.AmbientLight(0x17253a, 0.7));
    const sunLight = new THREE.PointLight(0xfff4db, 4.6, 1400, 1.15);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x37517a, 0.28);
    fillLight.position.set(-1, 0.7, -0.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x6da6ff, 0.12);
    rimLight.position.set(0.4, 0.5, 1);
    scene.add(rimLight);

    const starGeometry = new THREE.BufferGeometry();
    const starCount = 12000;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const r = 650 + Math.random() * 3200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starField = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: 0xffffff,
        opacity: 0.85,
        size: 0.9,
        sizeAttenuation: true,
        transparent: true,
      }),
    );
    scene.add(starField);

    const brightStarGeometry = new THREE.BufferGeometry();
    const brightPositions = new Float32Array(320 * 3);
    for (let i = 0; i < 320; i += 1) {
      const r = 500 + Math.random() * 1700;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      brightPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      brightPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      brightPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    brightStarGeometry.setAttribute("position", new THREE.BufferAttribute(brightPositions, 3));
    const brightStars = new THREE.Points(
      brightStarGeometry,
      new THREE.PointsMaterial({
        color: 0xaaccff,
        opacity: 0.75,
        size: 2.2,
        sizeAttenuation: true,
        transparent: true,
      }),
    );
    scene.add(brightStars);

    const asteroidBelt = createBeltGroup(
      0,
      33,
      41,
      ["#6c6258", "#90806b", "#b7a285", "#d9c5a9"],
      1.8,
      0.08,
      0.26,
    );
    scene.add(asteroidBelt);

    const kuiperBelt = createBeltGroup(0, 112, 145, ["#839ab2", "#b8cee6", "#6b7f96"], 5.5, 0.12, 0.34);
    scene.add(kuiperBelt);

    const sunGroup = new THREE.Group();
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(SUN.radius, 64, 32),
      new THREE.MeshBasicMaterial({ map: makeSunTexture() }),
    );
    sunMesh.userData.bodyId = SUN.id;
    const sunGlow = new THREE.Mesh(
      new THREE.SphereGeometry(5.9, 32, 16),
      new THREE.MeshBasicMaterial({
        color: 0xff8c1a,
        opacity: 0.13,
        side: THREE.BackSide,
        transparent: true,
      }),
    );
    const sunLabel = makeLabelSprite(SUN.name, SUN.color, 240, 60);
    sunLabel.position.set(0, SUN.radius + 4.2, 0);
    sunGroup.add(sunMesh, sunGlow, sunLabel);
    scene.add(sunGroup);

    const raycastTargets: THREE.Object3D[] = [sunMesh];
    const trackedBodies: TrackedBodyObject[] = [];
    const trackedById: Record<string, TrackedBodyObject> = {};

    [...PLANETS, ...EXTRA_BODIES].forEach((body, index) => {
      const orbitPoints: THREE.Vector3[] = [];
      for (let step = 0; step <= 220; step += 1) {
        const angle = (step / 220) * Math.PI * 2;
        orbitPoints.push(getOrbitPosition(body, angle));
      }

      const orbitMaterial = new THREE.LineBasicMaterial({
        color: body.category === "comet" ? 0x5d819c : 0x30445e,
        opacity: body.category === "comet" ? 0.3 : 0.24,
        transparent: true,
      });
      const orbitLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(orbitPoints), orbitMaterial);
      scene.add(orbitLine);

      const orbitGroup = new THREE.Group();
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = body.tilt;

      const material = new THREE.MeshPhongMaterial({
        map: makeTexture(body),
        emissive: new THREE.Color(body.emissive),
        emissiveIntensity:
          body.category === "comet" ? 0.06 : body.type === "gas" || body.type === "saturn" ? 0.11 : 0.05,
        shininess: body.type === "gas" || body.type === "saturn" ? 34 : 12,
        specular: new THREE.Color(body.type === "ice" ? "#305060" : "#111111"),
      });

      const mesh = new THREE.Mesh(new THREE.SphereGeometry(body.radius, 80, 40), material);
      mesh.userData.bodyId = body.id;
      tiltGroup.add(mesh);

      let cloudLayer: THREE.Mesh | undefined;
      let nightLayer: THREE.Mesh | undefined;
      let tail: THREE.Sprite | undefined;

      if (body.type === "earth") {
        cloudLayer = new THREE.Mesh(
          new THREE.SphereGeometry(body.radius * 1.05, 32, 16),
          new THREE.MeshPhongMaterial({
            map: makeCloudTexture(),
            opacity: 0.2,
            side: THREE.DoubleSide,
            transparent: true,
          }),
        );
        nightLayer = new THREE.Mesh(
          new THREE.SphereGeometry(body.radius * 1.015, 32, 16),
          new THREE.MeshBasicMaterial({
            blending: THREE.AdditiveBlending,
            map: makeNightLightsTexture(),
            opacity: 0.18,
            transparent: true,
          }),
        );
        tiltGroup.add(cloudLayer, nightLayer);
      }

      if (body.rings) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(body.ringInner ?? 2.2, body.ringOuter ?? 3.5, 160),
          new THREE.MeshBasicMaterial({
            map: makeRingTexture(body),
            opacity: body.id === "saturn" ? 0.88 : 0.48,
            side: THREE.DoubleSide,
            transparent: true,
          }),
        );
        ring.rotation.x = -Math.PI / 2;
        tiltGroup.add(ring);
      }

      if (body.category === "comet" && body.tailColor) {
        tail = makeCometTailSprite(body.tailColor);
        tail.scale.set(2.3, 8.2, 1);
        orbitGroup.add(tail);
      }

      orbitGroup.add(tiltGroup);
      scene.add(orbitGroup);

      const label = makeLabelSprite(body.name, body.color);
      label.position.set(0, body.radius + (body.category === "comet" ? 3.6 : 2.6), 0);
      orbitGroup.add(label);

      const moonObjects: MoonObject[] = [];
      body.moons?.forEach((moon, moonIndex) => {
        const moonOrbitPoints: THREE.Vector3[] = [];
        for (let step = 0; step <= 120; step += 1) {
          const angle = (step / 120) * Math.PI * 2;
          moonOrbitPoints.push(new THREE.Vector3(Math.cos(angle) * moon.orbit, 0, Math.sin(angle) * moon.orbit));
        }
        const moonOrbitMaterial = new THREE.LineBasicMaterial({
          color: 0x496277,
          opacity: 0.22,
          transparent: true,
        });
        const moonOrbitLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(moonOrbitPoints),
          moonOrbitMaterial,
        );
        orbitGroup.add(moonOrbitLine);

        const pivot = new THREE.Group();
        const moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(moon.radius, 26, 18),
          new THREE.MeshPhongMaterial({
            map: makeMoonTexture(moon.color),
            emissive: new THREE.Color("#101824"),
            emissiveIntensity: 0.03,
            shininess: 10,
          }),
        );
        moonMesh.position.x = moon.orbit;
        pivot.add(moonMesh);

        const moonLabel = makeLabelSprite(moon.name, moon.color, 190, 50);
        moonLabel.position.set(moon.orbit, moon.radius + 1.3, 0);
        orbitGroup.add(moonLabel);

        const startAngle = (moonIndex / Math.max(1, body.moons?.length ?? 1)) * Math.PI * 2;
        pivot.rotation.y = startAngle;
        orbitGroup.add(pivot);
        moonObjects.push({
          angle: startAngle,
          data: moon,
          label: moonLabel,
          orbitLine: moonOrbitLine,
          orbitMaterial: moonOrbitMaterial,
          pivot,
        });
      });

      const artifactObjects: ArtifactObject[] = [];
      body.artifacts?.forEach((artifact, artifactIndex) => {
        const pivot = new THREE.Group();
        const station = createStationMesh(artifact.color);
        station.position.x = artifact.orbit;
        pivot.add(station);
        const artifactLabel = makeLabelSprite(artifact.name, artifact.color, 180, 48);
        artifactLabel.position.set(artifact.orbit, 1.4, 0);
        orbitGroup.add(artifactLabel);
        const startAngle = (artifactIndex / Math.max(1, body.artifacts?.length ?? 1)) * Math.PI * 2;
        pivot.rotation.y = startAngle;
        orbitGroup.add(pivot);
        artifactObjects.push({
          angle: startAngle,
          data: artifact,
          label: artifactLabel,
          pivot,
        });
      });

      const startAngle = (index / (PLANETS.length + EXTRA_BODIES.length)) * Math.PI * 2;
      orbitGroup.position.copy(getOrbitPosition(body, startAngle));

      trackedById[body.id] = {
        angle: startAngle,
        artifactObjects,
        body,
        cloudLayer,
        label,
        material,
        mesh,
        moonObjects,
        nightLayer,
        orbitGroup,
        orbitLine,
        orbitMaterial,
        tail,
        tiltGroup,
      };
      trackedBodies.push(trackedById[body.id]);
      raycastTargets.push(mesh);
    });

    const state = sceneStateRef.current;
    state.targetId = OVERVIEW_ID;
    const targetLook = new THREE.Vector3(0, 0, 0);
    const cameraLook = new THREE.Vector3(0, 0, 0);
    const targetPos = new THREE.Vector3(0, 72, 150);
    const clock = new THREE.Clock();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let hoveredBodyId: string | null = null;
    let lastHudUpdate = 0;

    function updatePointer(clientX: number, clientY: number) {
      const rect = sceneCanvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    function animate() {
      const frameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const settings = sceneStateRef.current;
      const motionMultiplier = settings.simulationSpeed;
      const realisticScalar = REALISTIC_DAY_SCALE;

      const sunPulse = 1 + 0.025 * Math.sin(elapsed * 1.4);
      sunGroup.scale.setScalar(sunPulse);
      sunMesh.rotation.y += delta * 0.16;
      sunMesh.rotation.x = Math.sin(elapsed * 0.2) * 0.05;
      sunLight.intensity = 4.5 + Math.sin(elapsed * 1.5) * 0.3;
      fillLight.intensity = 0.25 + Math.cos(elapsed * 0.7) * 0.05;
      sunGlow.scale.setScalar(1.02 + Math.sin(elapsed * 1.2) * 0.03);

      starField.rotation.y += delta * 0.003;
      brightStars.rotation.y -= delta * 0.002;
      asteroidBelt.rotation.y += delta * 0.02 * motionMultiplier;
      kuiperBelt.rotation.y -= delta * 0.008 * motionMultiplier;

      if (motionMultiplier > 0) {
        simDayRef.current +=
          delta * MISSION_DAY_SCALE * motionMultiplier * (settings.motionMode === "realistic" ? 1.35 : 1);
      }

      trackedBodies.forEach((tracked) => {
        const { body } = tracked;
        const baseOrbitSpeed =
          settings.motionMode === "realistic"
            ? ((Math.PI * 2) / body.orbitalPeriodDays) * realisticScalar
            : body.speed;

        if (motionMultiplier > 0) {
          tracked.angle += baseOrbitSpeed * delta * motionMultiplier;
        }

        const orbitPosition = getOrbitPosition(body, tracked.angle);
        tracked.orbitGroup.position.copy(orbitPosition);

        tracked.mesh.rotation.y += body.rotSpeed * (motionMultiplier > 0 ? 1 : 0.2);
        tracked.mesh.rotation.x = Math.sin(elapsed * 0.2 + tracked.angle) * 0.02;

        if (tracked.cloudLayer) {
          tracked.cloudLayer.rotation.y += delta * 0.0024 * (motionMultiplier > 0 ? motionMultiplier : 0.5);
        }

        if (tracked.nightLayer) {
          tracked.nightLayer.rotation.y += delta * 0.0008;
        }

        const isActive = settings.targetId === body.id;
        const isSelected = selectedIdRef.current === body.id;
        tracked.orbitMaterial.opacity = isActive ? 0.8 : body.category === "comet" ? 0.28 : 0.2;
        tracked.orbitMaterial.color.set(isActive ? 0x7fb2ff : body.category === "comet" ? 0x5d819c : 0x30445e);
        tracked.material.emissiveIntensity =
          isActive
            ? 0.1
            : body.category === "comet"
              ? 0.06
              : tracked.material.emissiveIntensity > 0.08
                ? 0.08
                : tracked.material.emissiveIntensity;

        const labelMaterial = tracked.label.material as THREE.SpriteMaterial;
        labelMaterial.opacity = settings.showLabels
          ? isActive || settings.targetId === OVERVIEW_ID
            ? 0.95
            : 0.48
          : 0;
        tracked.label.visible = settings.showLabels;

        tracked.moonObjects.forEach((moonObject) => {
          if (motionMultiplier > 0) {
            moonObject.angle += moonObject.data.speed * delta * (0.55 + motionMultiplier * 0.4);
          }
          moonObject.pivot.rotation.y = moonObject.angle;
          const moonLabelMaterial = moonObject.label.material as THREE.SpriteMaterial;
          moonObject.label.visible = settings.showLabels && (isActive || isSelected);
          moonLabelMaterial.opacity = settings.showLabels && (isActive || isSelected) ? 0.85 : 0;
          moonObject.orbitMaterial.opacity = isActive || isSelected ? 0.22 : 0.08;
        });

        tracked.artifactObjects.forEach((artifactObject) => {
          if (motionMultiplier > 0) {
            artifactObject.angle += artifactObject.data.speed * delta * 0.38;
          }
          artifactObject.pivot.rotation.y = artifactObject.angle;
          const artifactLabelMaterial = artifactObject.label.material as THREE.SpriteMaterial;
          artifactObject.label.visible = settings.showLabels && (isActive || isSelected);
          artifactLabelMaterial.opacity = settings.showLabels && (isActive || isSelected) ? 0.8 : 0;
        });

        if (tracked.tail) {
          const directionFromSun = orbitPosition.clone().normalize();
          const distance = orbitPosition.length();
          const tailDistance = body.radius * 4.2;
          tracked.tail.position.copy(directionFromSun.multiplyScalar(tailDistance));
          const tailMaterial = tracked.tail.material as THREE.SpriteMaterial;
          const tailLength = clamp(12 - distance / 15, 4.5, 12);
          tracked.tail.scale.set(2.2, tailLength, 1);
          tailMaterial.opacity = clamp(1.05 - distance / 130, 0.18, 0.72);
        }
      });

      const focusTarget = settings.targetId;
      if (focusTarget === OVERVIEW_ID) {
        targetPos.set(0, 72, 150);
        targetLook.set(0, 0, 0);
      } else if (focusTarget === SUN.id) {
        const dist = SUN.radius * 4.7 + 14;
        targetPos.set(dist * 0.85, SUN.radius * 2.9 + 10, dist * 0.55);
        targetLook.set(0, 0, 0);
      } else {
        const tracked = trackedById[focusTarget];
        if (tracked) {
          const bodyPosition = tracked.orbitGroup.position;
          const dir = new THREE.Vector3(bodyPosition.x, 0, bodyPosition.z);
          if (dir.lengthSq() < 0.001) {
            dir.set(1, 0, 0);
          } else {
            dir.normalize();
          }
          const dist = tracked.body.radius * 4.8 + (tracked.body.category === "comet" ? 12 : 10);
          targetPos.set(
            bodyPosition.x + dir.x * dist,
            tracked.body.radius * 2.9 + 5,
            bodyPosition.z + dir.z * dist,
          );
          targetLook.copy(bodyPosition);
        }
      }

      camera.position.lerp(targetPos, 0.028);
      cameraLook.lerp(targetLook, 0.042);
      camera.lookAt(cameraLook);

      if (elapsed - lastHudUpdate > 0.14) {
        lastHudUpdate = elapsed;
        const snapshot: Record<string, OrbitSnapshot> = {
          [SUN.id]: { color: SUN.color, orbit: 0, x: 0, z: 0 },
        };
        trackedBodies.forEach((tracked) => {
          snapshot[tracked.body.id] = {
            color: tracked.body.color,
            orbit: tracked.body.orbit,
            x: tracked.orbitGroup.position.x,
            z: tracked.orbitGroup.position.z,
          };
        });
        setOrbitSnapshot(snapshot);
        setSimDay(simDayRef.current);
      }

      renderer.render(scene, camera);

      (animate as typeof animate & { frameId?: number }).frameId = frameId;
    }

    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const direction = event.deltaY > 0 ? 1 : -1;
      const currentIndex = FOCUS_SEQUENCE.indexOf(sceneStateRef.current.targetId);
      const safeIndex = currentIndex === -1 ? 0 : currentIndex;
      const nextIndex = clamp(safeIndex + direction, 0, FOCUS_SEQUENCE.length - 1);
      const nextId = FOCUS_SEQUENCE[nextIndex];
      if (nextId !== sceneStateRef.current.targetId) {
        sceneStateRef.current.targetId = nextId;
        setActiveId(nextId);
        setSelectedId(null);
      }
    }

    function onMouseMove(event: MouseEvent) {
      updatePointer(event.clientX, event.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastTargets);
      if (hits.length > 0) {
        const bodyId = String(hits[0].object.userData.bodyId);
        if (hoveredBodyId !== bodyId) {
          hoveredBodyId = bodyId;
          setHoveredId(bodyId);
          sceneCanvas.style.cursor = "pointer";
        }
      } else if (hoveredBodyId) {
        hoveredBodyId = null;
        setHoveredId(null);
        sceneCanvas.style.cursor = "crosshair";
      }
    }

    function onClick(event: MouseEvent) {
      updatePointer(event.clientX, event.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastTargets);
      if (hits.length > 0) {
        const bodyId = String(hits[0].object.userData.bodyId);
        sceneStateRef.current.targetId = bodyId;
        setActiveId(bodyId);
        setSelectedId(bodyId);
      }
    }

    let touchY = 0;

    function onTouchStart(event: TouchEvent) {
      touchY = event.touches[0].clientY;
    }

    function onTouchEnd(event: TouchEvent) {
      const deltaY = touchY - event.changedTouches[0].clientY;
      if (Math.abs(deltaY) > 45) {
        const direction = deltaY > 0 ? 1 : -1;
        const currentIndex = FOCUS_SEQUENCE.indexOf(sceneStateRef.current.targetId);
        const safeIndex = currentIndex === -1 ? 0 : currentIndex;
        const nextIndex = clamp(safeIndex + direction, 0, FOCUS_SEQUENCE.length - 1);
        const nextId = FOCUS_SEQUENCE[nextIndex];
        if (nextId !== sceneStateRef.current.targetId) {
          sceneStateRef.current.targetId = nextId;
          setActiveId(nextId);
          setSelectedId(null);
        }
      }
    }

    function onResize() {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    }

    sceneCanvas.addEventListener("wheel", onWheel, { passive: false });
    sceneCanvas.addEventListener("mousemove", onMouseMove);
    sceneCanvas.addEventListener("click", onClick);
    sceneCanvas.addEventListener("touchstart", onTouchStart);
    sceneCanvas.addEventListener("touchend", onTouchEnd);
    window.addEventListener("resize", onResize);

    animate();

    return () => {
      const activeAnimate = animate as typeof animate & { frameId?: number };
      if (activeAnimate.frameId) {
        cancelAnimationFrame(activeAnimate.frameId);
      }
      sceneCanvas.removeEventListener("wheel", onWheel);
      sceneCanvas.removeEventListener("mousemove", onMouseMove);
      sceneCanvas.removeEventListener("click", onClick);
      sceneCanvas.removeEventListener("touchstart", onTouchStart);
      sceneCanvas.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        position: "relative",
        background:
          "radial-gradient(circle at top, rgba(24,48,80,0.34), transparent 35%), linear-gradient(180deg, #050c18 0%, #020611 100%)",
      }}
    >
      <canvas ref={canvasRef} style={{ cursor: "crosshair", display: "block" }} />

      <SolarSystemHud
        activeBody={getBodyById(activeId)}
        activeId={activeId}
        compareIds={compareIds}
        compareOpen={compareOpen}
        hoveredId={hoveredId}
        loaded={loaded}
        motionMode={motionMode}
        orbitSnapshot={orbitSnapshot}
        selectedBody={selectedBody}
        simDay={simDay}
        simulationSpeed={simulationSpeed}
        onCompareChange={(slot, bodyId) => {
          setCompareIds((current) => {
            const next: [string, string] = [...current] as [string, string];
            next[slot] = bodyId;
            return next;
          });
        }}
        onNavigateTo={navigateTo}
        onSetMotionMode={(mode) => {
          setMotionMode(mode);
        }}
        onSetSimulationSpeed={(speed) => {
          setSimulationSpeed(speed);
        }}
        onToggleCompare={() => {
          setCompareOpen((current) => !current);
        }}
      />

      <style>{`
        :root {
          --hud-bg: rgba(4, 12, 28, 0.58);
          --hud-border: rgba(126, 170, 255, 0.18);
          --hud-text: rgba(220, 236, 255, 0.82);
          --hud-soft: rgba(183, 213, 255, 0.62);
        }
        * { box-sizing: border-box; }
        @keyframes bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(5px); }
        }
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(116, 151, 214, 0.34);
          border-radius: 999px;
        }
      `}</style>
    </div>
  );
}

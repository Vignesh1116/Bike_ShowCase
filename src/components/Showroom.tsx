'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BIKES,
  FINISHES,
  LIGHTING_LOOKS,
  type BikeId,
  type FinishId,
  type LightingId,
  getBikeById,
  getFinishById,
} from '@/data/bikes';
import { addToCart, hasInCart, openCart, subscribeCart } from '@/lib/cart';
import { registerOpenBikeHandler } from '@/lib/openBike';
import { lockScroll, scrollToTarget, unlockScroll } from '@/lib/scroll';
import { Button } from './Button';
import { Headline, Odometer } from './MovingText';
import './Showroom.css';

interface LookPreset {
  wallLow: THREE.Color;
  wallMid: THREE.Color;
  wallHigh: THREE.Color;
  spotPos: THREE.Vector2;
  spotColor: THREE.Color;
  spotRadius: number;
  floorPool: THREE.Color;
  fog: THREE.Color;
  numeralTop: THREE.Color;
  numeralBottom: THREE.Color;
  numeralGlow: number;
  keyTint: THREE.Color;
  keyIntensity: number;
  beamOpacity: number;
  slatContrast: number;
  railIntensity: number;
}

const LOOK_PRESETS: Record<LightingId, LookPreset> = {
  studio: {
    wallLow: new THREE.Color('#282524'),
    wallMid: new THREE.Color('#4a4745'),
    wallHigh: new THREE.Color('#2b2a2c'),
    spotPos: new THREE.Vector2(0.5, 0.56),
    spotColor: new THREE.Color('#d8d4ce'),
    spotRadius: 0.42,
    floorPool: new THREE.Color('#383432'),
    fog: new THREE.Color('#191716'),
    numeralTop: new THREE.Color('#ff7b1c'),
    numeralBottom: new THREE.Color('#b83e00'),
    numeralGlow: 0.12,
    keyTint: new THREE.Color('#ffffff'),
    keyIntensity: 1.05,
    beamOpacity: 0.0,
    slatContrast: 0.18,
    railIntensity: 0.95,
  },
  sunset: {
    wallLow: new THREE.Color('#241219'),
    wallMid: new THREE.Color('#8a3816'),
    wallHigh: new THREE.Color('#23132b'),
    spotPos: new THREE.Vector2(0.76, 0.36),
    spotColor: new THREE.Color('#ff8c2e'),
    spotRadius: 0.36,
    floorPool: new THREE.Color('#6b2d14'),
    fog: new THREE.Color('#1c0e14'),
    numeralTop: new THREE.Color('#ffb347'),
    numeralBottom: new THREE.Color('#7a2200'),
    numeralGlow: 0.25,
    keyTint: new THREE.Color('#ffd3a1'),
    keyIntensity: 1.15,
    beamOpacity: 0.18,
    slatContrast: 0.28,
    railIntensity: 0.1,
  },
  night: {
    wallLow: new THREE.Color('#070b14'),
    wallMid: new THREE.Color('#111c33'),
    wallHigh: new THREE.Color('#05080f'),
    spotPos: new THREE.Vector2(0.5, 0.48),
    spotColor: new THREE.Color('#275599'),
    spotRadius: 0.38,
    floorPool: new THREE.Color('#102344'),
    fog: new THREE.Color('#05070c'),
    numeralTop: new THREE.Color('#ff6e14'),
    numeralBottom: new THREE.Color('#ff3d00'),
    numeralGlow: 0.95,
    keyTint: new THREE.Color('#a4c8ff'),
    keyIntensity: 0.72,
    beamOpacity: 0.55,
    slatContrast: 0.22,
    railIntensity: 0.45,
  },
};

const LINEUP_LOOK: LookPreset = {
  wallLow: new THREE.Color('#1e0d04'),
  wallMid: new THREE.Color('#5a2207'),
  wallHigh: new THREE.Color('#120905'),
  spotPos: new THREE.Vector2(0.5, 0.52),
  spotColor: new THREE.Color('#ff6a0d'),
  spotRadius: 0.48,
  floorPool: new THREE.Color('#3d1706'),
  fog: new THREE.Color('#0b0b0c'),
  numeralTop: new THREE.Color('#ff7b1c'),
  numeralBottom: new THREE.Color('#b83e00'),
  numeralGlow: 0.1,
  keyTint: new THREE.Color('#ffe8d6'),
  keyIntensity: 1.0,
  beamOpacity: 0.12,
  slatContrast: 0.26,
  railIntensity: 0.8,
};

function makeNumeralTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Subtle 3D extrusion layers
  const fontSize = text.length >= 4 ? 390 : text.length === 3 ? 430 : 440;
  ctx.font = `900 ${fontSize}px Saira, Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let d = 18; d >= 1; d--) {
    ctx.fillStyle = d > 12 ? '#6e2300' : d > 6 ? '#a83600' : '#d64b00';
    ctx.fillText(text, c.width / 2 - d * 1.1, c.height / 2 + d * 0.45);
  }

  const grad = ctx.createLinearGradient(0, 60, 0, 460);
  grad.addColorStop(0, '#ff852e');
  grad.addColorStop(0.55, '#ff5e00');
  grad.addColorStop(1, '#c93c00');
  ctx.fillStyle = grad;
  ctx.fillText(text, c.width / 2, c.height / 2);

  // Crisp top highlight bevel
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 220, 185, 0.35)';
  ctx.strokeText(text, c.width / 2, c.height / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BIKE_VERT = /* glsl */ `
  varying vec2 vUv;
  uniform float uHover;
  uniform float uBlur;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += uHover * 0.14;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const BIKE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uTargetColor;
  uniform float uPaintAmount;
  uniform float uBrightness;
  uniform float uOpacity;
  uniform vec3 uKeyTint;
  uniform float uKeyIntensity;
  uniform float uHeadlight;
  uniform float uMirror;
  uniform vec2 uHeadlightPos;
  varying vec2 vUv;

  vec3 repaintOrange(vec3 col, vec3 target, float amount) {
    if (amount < 0.005) return col;
    float mx = max(col.r, max(col.g, col.b));
    float mn = min(col.r, min(col.g, col.b));
    float sat = mx > 0.001 ? (mx - mn) / mx : 0.0;

    // Detect orange hues & warm panels
    float isOrange = 0.0;
    if (col.r > col.g && col.g >= col.b * 0.85 && col.r > 0.18) {
      float hueFactor = smoothstep(0.08, 0.25, (col.r - col.b) / max(mx, 0.001));
      float satFactor = smoothstep(0.28, 0.58, sat);
      float greenCap = 1.0 - smoothstep(0.62, 0.86, col.g / max(col.r, 0.001));
      isOrange = hueFactor * satFactor * greenCap;
    }

    float shade = pow(max(mx, 0.02), 1.15);
    vec3 painted = target * shade * 1.15;
    float highlight = smoothstep(0.75, 0.98, mn);
    painted = mix(painted, col, highlight * 0.7);
    return mix(col, painted, isOrange * amount);
  }

  void main() {
    vec2 uv = vUv;
    if (uMirror > 0.5) {
      uv.y = 1.0 - uv.y;
      float ripple = sin(uv.y * 44.0) * (1.0 - uv.y) * 0.008;
      uv.x += ripple;
    }
    vec4 tex = texture2D(uMap, uv);
    if (tex.a < 0.04) discard;

    vec3 col = repaintOrange(tex.rgb, uTargetColor, uPaintAmount);
    col *= uKeyTint * uKeyIntensity * uBrightness;

    // Subtle rim light along edges
    float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float alphaTop = texture2D(uMap, uv + vec2(0.0, 0.014)).a;
    float rim = clamp(tex.a - alphaTop, 0.0, 1.0) * 0.4;
    col += uKeyTint * rim * 0.35;

    // Headlight glow flare
    if (uMirror < 0.5 && uHeadlight > 0.01) {
      vec2 hUv = vec2(uHeadlightPos.x, 1.0 - uHeadlightPos.y);
      float d = length(uv - hUv);
      float glow = exp(-d * 18.0) * uHeadlight * 1.4;
      col += vec3(1.0, 0.94, 0.84) * glow;
    }

    float outA = tex.a * uOpacity;
    if (uMirror > 0.5) {
      outA *= smoothstep(0.1, 0.95, vUv.y) * 0.32;
    }

    gl_FragColor = vec4(col, outA);
  }
`;

const WALL_FRAG = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uMid;
  uniform vec3 uHigh;
  uniform vec2 uSpotPos;
  uniform vec3 uSpotColor;
  uniform float uSpotRadius;
  uniform float uSlatContrast;
  varying vec2 vUv;

  void main() {
    vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.5, vUv.y));
    col = mix(col, uHigh, smoothstep(0.5, 1.0, vUv.y));

    float d = distance(vUv, uSpotPos);
    float spot = exp(-(d * d) / max(0.02, uSpotRadius * uSpotRadius));
    col += uSpotColor * spot * 0.55;

    // Vertical acoustic slats
    float slat = sin(vUv.x * 3.14159 * 64.0) * 0.5 + 0.5;
    float slatShade = mix(1.0 - uSlatContrast, 1.0 + uSlatContrast * 0.65, smoothstep(0.15, 0.85, slat));
    col *= slatShade;

    // Edge vignette
    float vig = 1.0 - smoothstep(0.45, 0.95, abs(vUv.x - 0.5) * 1.65);
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const FLOOR_FRAG = /* glsl */ `
  uniform vec3 uPool;
  uniform vec3 uSpotColor;
  uniform float uBeam;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5, 0.52);
    float dist = length(p * vec2(1.0, 1.55));
    float pool = exp(-dist * dist * 5.0);
    vec3 col = mix(vec3(0.035, 0.035, 0.038), uPool, pool * 0.85);
    col += uSpotColor * exp(-dist * dist * 9.0) * 0.22;

    // Subtle concrete texture grain
    float n = fract(sin(dot(vUv * 420.0, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) * 0.015;

    // Night headlight ground spill
    if (uBeam > 0.01) {
      float beamDist = length((vUv - vec2(0.66, 0.44)) * vec2(1.2, 2.4));
      col += vec3(1.0, 0.9, 0.72) * exp(-beamDist * beamDist * 14.0) * uBeam * 0.5;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SHARED_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

interface BikeSlotLayout {
  x: number;
  z: number;
  scale: number;
}

const DESKTOP_SLOTS: BikeSlotLayout[] = [
  { x: -4.15, z: -0.25, scale: 1.0 },
  { x: -2.08, z: -0.58, scale: 0.98 },
  { x: 0.0, z: 0.08, scale: 1.05 },
  { x: 2.08, z: -0.58, scale: 0.98 },
  { x: 4.15, z: -0.25, scale: 1.02 },
];

export function Showroom() {
  const trackRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedBikeId, setSelectedBikeId] = useState<BikeId | null>(null);
  const [finishId, setFinishId] = useState<FinishId>('factory-orange');
  const [lightingId, setLightingId] = useState<LightingId>('studio');
  const [hoveredBikeId, setHoveredBikeId] = useState<BikeId | null>(null);
  const [labelsVisible, setLabelsVisible] = useState(false);
  const [labelPositions, setLabelPositions] = useState<
    Record<string, { left: number; top: number }>
  >({});
  const [cartVersion, setCartVersion] = useState(0);

  // Refs synced for the three.js loop
  const stateRef = useRef({
    selectedBikeId: null as BikeId | null,
    hoveredBikeId: null as BikeId | null,
    finishId: 'factory-orange' as FinishId,
    lightingId: 'studio' as LightingId,
    focus: 0,
    focusTarget: 0,
    dragX: 0,
    dragTargetX: 0,
    pointerX: 0,
    pointerY: 0,
    arrived: false,
    arrivalStart: 0,
  });

  useEffect(() => {
    return subscribeCart(() => setCartVersion((v) => v + 1));
  }, []);

  useEffect(() => {
    stateRef.current.selectedBikeId = selectedBikeId;
    stateRef.current.focusTarget = selectedBikeId ? 1 : 0;
  }, [selectedBikeId]);

  useEffect(() => {
    stateRef.current.hoveredBikeId = hoveredBikeId;
  }, [hoveredBikeId]);

  useEffect(() => {
    stateRef.current.finishId = finishId;
  }, [finishId]);

  useEffect(() => {
    stateRef.current.lightingId = lightingId;
  }, [lightingId]);

  const openBike = useCallback((bikeId: BikeId, nextFinish?: FinishId, instant = false) => {
    const bike = getBikeById(bikeId);
    setSelectedBikeId(bikeId);
    setFinishId(nextFinish || bike.defaultFinish);
    setLightingId('studio');
    stateRef.current.arrived = true;
    stateRef.current.arrivalStart = performance.now() - 5000;
    stateRef.current.dragTargetX = 0;
    if (instant) {
      stateRef.current.focus = 1;
      stateRef.current.focusTarget = 1;
    }
    lockScroll();
  }, []);

  const closeConfigurator = useCallback(() => {
    setSelectedBikeId(null);
    stateRef.current.focusTarget = 0;
    stateRef.current.dragTargetX = 0;
    unlockScroll();
  }, []);

  // Listen for global openBike requests (from Header, Gallery, Doors, Reels, Cart)
  useEffect(() => {
    return registerOpenBikeHandler(({ bikeId, finishId: fId, instant }) => {
      const el = document.getElementById('bikes');
      if (el) {
        window.setTimeout(() => {
          window.scrollTo({ top: el.offsetTop, behavior: 'auto' });
          openBike(bikeId, fId, instant);
        }, 280);
      }
    });
  }, [openBike]);

  // Escape closes configurator
  useEffect(() => {
    if (!selectedBikeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfigurator();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedBikeId, closeConfigurator]);

  // Initialize three.js showroom
  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (!canvas || !track) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b0b0c');
    const fog = new THREE.Fog('#0b0b0c', 10, 26);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 60);
    camera.position.set(0, 1.85, 8.6);

    // Back slat wall
    const wallUniforms = {
      uLow: { value: LINEUP_LOOK.wallLow.clone() },
      uMid: { value: LINEUP_LOOK.wallMid.clone() },
      uHigh: { value: LINEUP_LOOK.wallHigh.clone() },
      uSpotPos: { value: LINEUP_LOOK.spotPos.clone() },
      uSpotColor: { value: LINEUP_LOOK.spotColor.clone() },
      uSpotRadius: { value: LINEUP_LOOK.spotRadius },
      uSlatContrast: { value: LINEUP_LOOK.slatContrast },
    };
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 9),
      new THREE.ShaderMaterial({
        vertexShader: SHARED_VERT,
        fragmentShader: WALL_FRAG,
        uniforms: wallUniforms,
      })
    );
    wall.position.set(0, 3.8, -3.2);
    scene.add(wall);

    // Glossy concrete floor
    const floorUniforms = {
      uPool: { value: LINEUP_LOOK.floorPool.clone() },
      uSpotColor: { value: LINEUP_LOOK.spotColor.clone() },
      uBeam: { value: 0 },
    };
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 18),
      new THREE.ShaderMaterial({
        vertexShader: SHARED_VERT,
        fragmentShader: FLOOR_FRAG,
        uniforms: floorUniforms,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 1.5);
    scene.add(floor);

    // Ceiling light rails
    const railMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const rails: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const rail = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 5.2), railMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(-4.5 + i * 3.0, 4.95, 0.2);
      scene.add(rail);
      rails.push(rail);
    }

    // 260 dust points
    const dustCount = 260;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 1] = Math.random() * 5;
      dustPos[i * 3 + 2] = -2.5 + Math.random() * 9;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffd2b0,
      size: 0.032,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Giant 3D numeral behind chosen bike in configurator
    const numeralCache: Record<string, THREE.CanvasTexture> = {};
    const numeralMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const numeralMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), numeralMat);
    numeralMesh.position.set(-1.15, 1.45, -1.85);
    scene.add(numeralMesh);

    const numeralGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff5a00,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const numeralGlow = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.0), numeralGlowMat);
    numeralGlow.position.set(-1.15, 1.5, -2.0);
    scene.add(numeralGlow);

    // Painted parking slots + bike planes + reflections
    const loader = new THREE.TextureLoader();
    const bikeGroups: {
      id: BikeId;
      slot: BikeSlotLayout;
      group: THREE.Group;
      bikeMat: THREE.ShaderMaterial;
      mirrorMat: THREE.ShaderMaterial;
      slotLine: THREE.LineLoop;
      currentPaint: THREE.Color;
      currentPaintAmt: number;
    }[] = [];

    BIKES.forEach((bike, i) => {
      const slot = DESKTOP_SLOTS[i];
      const group = new THREE.Group();
      group.position.set(slot.x, 0, slot.z);

      const tex = loader.load(bike.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;

      const finishOpt = getFinishById(bike.defaultFinish);
      const uniforms = {
        uMap: { value: tex },
        uTargetColor: { value: new THREE.Color(...finishOpt.rgb) },
        uPaintAmount: { value: 0 },
        uBrightness: { value: 1 },
        uOpacity: { value: 1 },
        uKeyTint: { value: new THREE.Color('#ffffff') },
        uKeyIntensity: { value: 1 },
        uHeadlight: { value: 0 },
        uMirror: { value: 0 },
        uHeadlightPos: { value: new THREE.Vector2(bike.headlight.x, bike.headlight.y) },
        uHover: { value: 0 },
        uBlur: { value: 0 },
      };

      const bikeMat = new THREE.ShaderMaterial({
        vertexShader: BIKE_VERT,
        fragmentShader: BIKE_FRAG,
        uniforms,
        transparent: true,
        depthWrite: true,
      });

      const w = 2.65 * slot.scale;
      const h = (w * 7) / 10;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 24, 16), bikeMat);
      plane.position.y = h * 0.445;
      group.add(plane);

      const mirrorUniforms = THREE.UniformsUtils.clone(uniforms);
      mirrorUniforms.uMap.value = tex;
      mirrorUniforms.uMirror.value = 1;
      const mirrorMat = new THREE.ShaderMaterial({
        vertexShader: BIKE_VERT,
        fragmentShader: BIKE_FRAG,
        uniforms: mirrorUniforms,
        transparent: true,
        depthWrite: false,
      });
      const mirror = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mirrorMat);
      mirror.position.y = -h * 0.415;
      mirror.position.z = -0.02;
      group.add(mirror);

      // Painted parking slot box on floor
      const slotPts = [
        new THREE.Vector3(-1.05, 0.01, -0.45),
        new THREE.Vector3(1.05, 0.01, -0.45),
        new THREE.Vector3(1.05, 0.01, 0.45),
        new THREE.Vector3(-1.05, 0.01, 0.45),
      ];
      const slotLine = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(slotPts),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
      );
      slotLine.position.set(slot.x, 0, slot.z);
      scene.add(slotLine);

      scene.add(group);
      bikeGroups.push({
        id: bike.id,
        slot,
        group,
        bikeMat,
        mirrorMat,
        slotLine,
        currentPaint: new THREE.Color(...finishOpt.rgb),
        currentPaintAmt: 0,
      });
    });

    // Trigger ride-in when section comes near view
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !stateRef.current.arrived) {
          stateRef.current.arrived = true;
          stateRef.current.arrivalStart = performance.now();
          window.setTimeout(() => setLabelsVisible(true), 1700);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(track);

    let inView = true;
    const viewObs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: '10% 0px' }
    );
    viewObs.observe(track);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // Drag to orbit in configurator
    let dragging = false;
    let startX = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.selectedBikeId) return;
      dragging = true;
      startX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      stateRef.current.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (dragging && stateRef.current.selectedBikeId) {
        const dx = (e.clientX - startX) / window.innerWidth;
        startX = e.clientX;
        stateRef.current.dragTargetX = Math.max(
          -1.6,
          Math.min(1.6, stateRef.current.dragTargetX + dx * 3.2)
        );
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    let lastTime = performance.now();
    let labelTick = 0;

    const projVec = new THREE.Vector3();
    let lastNumeralId: string | null = null;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!inView && !stateRef.current.selectedBikeId) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const st = stateRef.current;
      const easeF = 1 - Math.exp(-5.0 * dt);

      st.focus += (st.focusTarget - st.focus) * (1 - Math.exp(-4.2 * dt));
      st.dragX += (st.dragTargetX - st.dragX) * (1 - Math.exp(-6.5 * dt));

      const look = st.focus > 0.25 ? LOOK_PRESETS[st.lightingId] : LINEUP_LOOK;

      // Blend room lighting smoothly
      wallUniforms.uLow.value.lerp(look.wallLow, easeF);
      wallUniforms.uMid.value.lerp(look.wallMid, easeF);
      wallUniforms.uHigh.value.lerp(look.wallHigh, easeF);
      wallUniforms.uSpotPos.value.lerp(look.spotPos, easeF);
      wallUniforms.uSpotColor.value.lerp(look.spotColor, easeF);
      wallUniforms.uSpotRadius.value += (look.spotRadius - wallUniforms.uSpotRadius.value) * easeF;
      wallUniforms.uSlatContrast.value += (look.slatContrast - wallUniforms.uSlatContrast.value) * easeF;
      floorUniforms.uPool.value.lerp(look.floorPool, easeF);
      floorUniforms.uSpotColor.value.lerp(look.spotColor, easeF);
      floorUniforms.uBeam.value += (look.beamOpacity * st.focus - floorUniforms.uBeam.value) * easeF;
      fog.color.lerp(look.fog, easeF);
      (scene.background as THREE.Color).lerp(look.fog, easeF);

      railMat.color.setScalar(look.railIntensity);

      // Gentle dust float
      dust.rotation.y += dt * 0.015;
      dust.position.y = Math.sin(now * 0.0003) * 0.08;

      // Camera blend: lineup vs configurator
      const isNarrow = camera.aspect < 1.05;
      const lineupZ = isNarrow ? 11.8 : 8.6;
      const lineupY = isNarrow ? 2.6 : 1.78;
      const cfgX = isNarrow ? 0 : 0.72;
      const cfgY = isNarrow ? 1.55 : 1.28;
      const cfgZ = isNarrow ? 5.6 : 4.25;

      const camX =
        THREE.MathUtils.lerp(0, cfgX, st.focus) +
        st.pointerX * 0.22 * (1 - st.focus * 0.5) -
        st.dragX * 0.75 * st.focus;
      const camY = THREE.MathUtils.lerp(lineupY, cfgY, st.focus) - st.pointerY * 0.08;
      const camZ = THREE.MathUtils.lerp(lineupZ, cfgZ, st.focus);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        THREE.MathUtils.lerp(0, isNarrow ? 0 : 0.65, st.focus) + st.dragX * 0.1 * st.focus,
        THREE.MathUtils.lerp(1.05, 0.92, st.focus),
        0
      );

      // Giant numeral behind selected bike
      if (st.selectedBikeId && st.selectedBikeId !== lastNumeralId) {
        lastNumeralId = st.selectedBikeId;
        const b = getBikeById(st.selectedBikeId);
        if (!numeralCache[b.numeral]) {
          numeralCache[b.numeral] = makeNumeralTexture(b.numeral);
        }
        numeralMat.map = numeralCache[b.numeral];
        numeralMat.needsUpdate = true;
      }
      numeralMat.opacity = st.focus * 0.94;
      numeralMesh.position.y = THREE.MathUtils.lerp(-1.2, 1.52, st.focus);
      numeralMesh.position.x = isNarrow ? 0 : -0.15;
      numeralGlowMat.opacity = st.focus * look.numeralGlow * 0.35;
      numeralGlow.position.x = numeralMesh.position.x;

      // Update each bike
      const elapsedSec = st.arrived ? (now - st.arrivalStart) / 1000 : -1;
      const selectedFinish = getFinishById(st.finishId);
      const selectedBikeObj = st.selectedBikeId ? getBikeById(st.selectedBikeId) : null;

      bikeGroups.forEach((bg, idx) => {
        const isSelected = st.selectedBikeId === bg.id;
        const isHovered = st.hoveredBikeId === bg.id && st.focus < 0.3;
        const someoneHovered = st.hoveredBikeId !== null && st.focus < 0.3;

        // Ride-in arrival animation
        const stopTime = 0.85 + idx * 0.22;
        let rideOffset = 0;
        let pitch = 0;
        let ridingLight = 0;
        if (!st.arrived) {
          rideOffset = -12;
        } else if (elapsedSec < stopTime) {
          const left = stopTime - elapsedSec;
          const braking = 0.85;
          rideOffset = -(left < braking ? 10 * left * left / (2 * braking) : 10 * (left - braking / 2));
          pitch = left < braking ? -0.055 : 0;
          ridingLight = 0.9;
        } else {
          const since = elapsedSec - stopTime;
          if (since < 1.1) {
            pitch = -0.03 * Math.exp(-5 * since) * Math.cos(10 * since);
          }
        }

        // Lineup vs configurator position
        const cfgTargetX = isSelected ? (isNarrow ? 0 : -0.12) : bg.slot.x * 2.2;
        const cfgTargetZ = isSelected ? 0.55 : bg.slot.z - 0.6;
        const hoverZ = isHovered ? 0.35 : 0;

        bg.group.position.x = THREE.MathUtils.lerp(bg.slot.x + rideOffset, cfgTargetX, st.focus);
        bg.group.position.z = THREE.MathUtils.lerp(bg.slot.z + hoverZ, cfgTargetZ, st.focus);
        bg.group.rotation.z = pitch;
        bg.group.rotation.y = isSelected ? st.dragX * 0.22 * st.focus : 0;

        const targetScale = isSelected ? 1.18 : 1.0;
        const curScale = THREE.MathUtils.lerp(1, targetScale, st.focus);
        bg.group.scale.setScalar(curScale);

        const targetOpacity = st.focus > 0.05 ? (isSelected ? 1 : Math.max(0, 1 - st.focus * 1.9)) : 1;
        const targetBrightness = isHovered
          ? 1.14
          : someoneHovered
            ? 0.45
            : 1.0;

        // Paint shader
        const targetAmt =
          isSelected && selectedBikeObj && st.finishId !== selectedBikeObj.defaultFinish
            ? 1.0
            : 0.0;
        bg.currentPaintAmt += (targetAmt - bg.currentPaintAmt) * (1 - Math.exp(-6 * dt));
        if (isSelected) {
          bg.currentPaint.lerp(new THREE.Color(...selectedFinish.rgb), 1 - Math.exp(-6 * dt));
        }

        const hlTarget =
          isSelected && st.lightingId === 'night'
            ? 1.0
            : isHovered
              ? 0.85
              : ridingLight;

        [bg.bikeMat, bg.mirrorMat].forEach((m) => {
          m.uniforms.uTargetColor.value.copy(bg.currentPaint);
          m.uniforms.uPaintAmount.value = bg.currentPaintAmt;
          m.uniforms.uOpacity.value = targetOpacity;
          m.uniforms.uBrightness.value +=
            (targetBrightness - m.uniforms.uBrightness.value) * (1 - Math.exp(-7 * dt));
          m.uniforms.uKeyTint.value.lerp(look.keyTint, easeF);
          m.uniforms.uKeyIntensity.value +=
            (look.keyIntensity - m.uniforms.uKeyIntensity.value) * easeF;
          m.uniforms.uHeadlight.value +=
            (hlTarget - m.uniforms.uHeadlight.value) * (1 - Math.exp(-7 * dt));
        });

        const slotMat = bg.slotLine.material as THREE.LineBasicMaterial;
        slotMat.opacity = (1 - st.focus) * (isHovered ? 0.85 : 0.28);
      });

      renderer.render(scene, camera);

      // Update label overlay button positions at low cadence when in lineup mode
      if (st.focus < 0.25 && st.arrived && ++labelTick % 2 === 0) {
        const next: Record<string, { left: number; top: number }> = {};
        const rect = canvas.getBoundingClientRect();
        bikeGroups.forEach((bg) => {
          projVec.set(bg.group.position.x, 0.0, bg.group.position.z + 0.35);
          projVec.project(camera);
          const lx = (projVec.x * 0.5 + 0.5) * rect.width;
          const ly = (-projVec.y * 0.5 + 0.5) * rect.height;
          next[bg.id] = { left: lx, top: ly + 10 };
        });
        setLabelPositions(next);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      viewObs.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
    };
  }, []);

  const selectedBike = selectedBikeId ? getBikeById(selectedBikeId) : null;
  const activeFinish = getFinishById(finishId);
  const inCart = selectedBike ? hasInCart(selectedBike.id, finishId) : false;
  void cartVersion;

  return (
    <section id="bikes" ref={trackRef} className="showroom-track" aria-label="Choose your KTM">
      <div className="showroom-pin">
        <canvas
          ref={canvasRef}
          className={`showroom-canvas ${selectedBike ? 'is-cfg' : ''}`}
        />

        <div className={`showroom-head ${selectedBike ? 'is-hidden' : ''}`}>
          <Headline text="Choose your KTM" className="showroom-head__title" />
          <p className="showroom-head__sub">Select a bike to configure it.</p>
        </div>

        <div
          className={`showroom-labels ${!labelsVisible || selectedBike ? 'is-hidden' : ''}`}
        >
          {BIKES.map((bike) => {
            const pos = labelPositions[bike.id];
            const isDim = hoveredBikeId !== null && hoveredBikeId !== bike.id;
            const isHot = hoveredBikeId === bike.id;
            return (
              <button
                key={bike.id}
                type="button"
                className={`showroom-bike-btn ${isDim ? 'is-dim' : ''} ${isHot ? 'is-hot' : ''}`}
                style={{
                  left: pos ? `${pos.left}px` : '50%',
                  top: pos ? `${pos.top}px` : '75%',
                }}
                onMouseEnter={() => setHoveredBikeId(bike.id)}
                onMouseLeave={() => setHoveredBikeId(null)}
                onFocus={() => setHoveredBikeId(bike.id)}
                onBlur={() => setHoveredBikeId(null)}
                onClick={() => openBike(bike.id)}
              >
                <span className="showroom-bike-btn__name">{bike.name}</span>
                <span className="showroom-bike-btn__price">{bike.priceFormatted}</span>
                <span className="showroom-bike-btn__bar" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className={`cfg-drag-badge ${selectedBike ? 'is-open' : ''}`}>
          Drag the bike to look around it.
        </div>

        <aside
          className={`cfg-panel ${selectedBike ? 'is-open' : ''}`}
          aria-label="Bike configurator"
          aria-hidden={!selectedBike}
        >
          {selectedBike && (
            <>
              <div>
                <button type="button" className="cfg-back" onClick={closeConfigurator}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M12.5 8H3.5M3.5 8L7.5 4M3.5 8L7.5 12"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Back to all bikes
                </button>

                <h3 className="cfg-title">{selectedBike.name}</h3>
                <div className="cfg-price">
                  <Odometer value={selectedBike.priceFormatted} />
                </div>

                <div className="cfg-block">
                  <div className="cfg-label">
                    <span>Finish</span>
                    <span className="cfg-label__val">{activeFinish.name}</span>
                  </div>
                  <div className="cfg-swatches" role="radiogroup" aria-label="Finish color">
                    {FINISHES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={finishId === f.id}
                        aria-label={f.name}
                        className={`cfg-swatch ${finishId === f.id ? 'is-active' : ''}`}
                        style={{ backgroundColor: f.swatch }}
                        onClick={() => setFinishId(f.id)}
                      />
                    ))}
                  </div>
                </div>

                <div className="cfg-block">
                  <div className="cfg-label">
                    <span>Lighting</span>
                  </div>
                  <div className="cfg-lights" role="radiogroup" aria-label="Showroom lighting">
                    {LIGHTING_LOOKS.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        role="radio"
                        aria-checked={lightingId === l.id}
                        className={`cfg-light-btn ${lightingId === l.id ? 'is-active' : ''}`}
                        onClick={() => setLightingId(l.id)}
                      >
                        {l.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cfg-specs">
                  {selectedBike.specs.map((spec) => (
                    <div key={spec.label} className="cfg-spec-row">
                      <span>{spec.label}</span>
                      <span>{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cfg-footer">
                <Button
                  label={inCart ? 'View cart' : 'Add to cart'}
                  variant="orange"
                  className="cfg-cta"
                  onClick={() => {
                    if (inCart) {
                      openCart();
                    } else {
                      addToCart(selectedBike.id, finishId);
                    }
                  }}
                />
                <span className="cfg-hint">Drag the bike to look around it.</span>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}

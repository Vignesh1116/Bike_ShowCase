'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BIKES,
  GALLERY_PHOTOS,
  GALLERY_ROOMS,
  TRUST_PROMISES,
} from '@/data/bikes';
import { requestOpenBike } from '@/lib/openBike';
import { scrollToTarget } from '@/lib/scroll';
import { Odometer } from './MovingText';
import './RidersGallery.css';

interface PathSample {
  s: number;
  x: number;
  z: number;
  heading: number;
  rx: number;
  rz: number;
}

function buildCentreLine(): PathSample[] {
  const samples: PathSample[] = [];
  const step = 0.25;
  let x = 0;
  let z = 0;
  let heading = 0;
  const startS = -6;
  const endS = 68;

  for (let s = startS; s <= endS; s += step) {
    if (s < 56) {
      heading = 0.58 * Math.sin((2 * Math.PI * s) / 48);
    } else {
      heading *= 0.88;
    }
    x += Math.sin(heading) * step;
    z -= Math.cos(heading) * step;
    const rx = Math.cos(heading);
    const rz = Math.sin(heading);
    samples.push({ s, x, z, heading, rx, rz });
  }
  return samples;
}

function samplePath(samples: PathSample[], s: number): PathSample {
  const clamped = Math.max(samples[0].s, Math.min(samples[samples.length - 1].s, s));
  const f = (clamped - samples[0].s) / 0.25;
  const idx = Math.floor(f);
  const next = Math.min(samples.length - 1, idx + 1);
  const t = f - idx;
  const a = samples[idx];
  const b = samples[next];
  return {
    s: clamped,
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    heading: a.heading + (b.heading - a.heading) * t,
    rx: a.rx + (b.rx - a.rx) * t,
    rz: a.rz + (b.rz - a.rz) * t,
  };
}

function makeTextPlate(lines: string[], bg: string, fg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.font = '900 112px Saira, Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const startY = c.height / 2 - ((lines.length - 1) * 116) / 2;
  lines.forEach((line, i) => {
    const y = startY + i * 116;
    ctx.fillStyle = accent;
    ctx.fillText(line.toUpperCase(), c.width / 2 + 10, y + 6);
    ctx.fillStyle = fg;
    ctx.fillText(line.toUpperCase(), c.width / 2, y);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWallMuralTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Base warm white
  ctx.fillStyle = '#f5f2ed';
  ctx.fillRect(0, 0, c.width, c.height);

  // Dirt room (0 - 520): layered orange mountains
  ctx.fillStyle = 'rgba(255, 102, 0, 0.24)';
  ctx.beginPath();
  ctx.moveTo(0, 256);
  for (let x = 0; x <= 560; x += 40) {
    ctx.lineTo(x, 125 + Math.sin(x * 0.025) * 45 + Math.cos(x * 0.06) * 20);
  }
  ctx.lineTo(560, 256);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 102, 0, 0.48)';
  ctx.beginPath();
  ctx.moveTo(0, 256);
  for (let x = 0; x <= 560; x += 32) {
    ctx.lineTo(x, 175 + Math.sin(x * 0.04 + 1) * 32);
  }
  ctx.lineTo(560, 256);
  ctx.closePath();
  ctx.fill();

  // Track room (520 - 1100): sweeping racing stripes
  ctx.save();
  ctx.beginPath();
  ctx.rect(540, 0, 560, 256);
  ctx.clip();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ff6600' : '#151517';
    ctx.beginPath();
    ctx.moveTo(560 + i * 95, 256);
    ctx.lineTo(660 + i * 95, 0);
    ctx.lineTo(705 + i * 95, 0);
    ctx.lineTo(605 + i * 95, 256);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Street room (1100 - 1600): sunset skyline
  ctx.fillStyle = '#1b1b22';
  for (let x = 1120; x < 1600; x += 46) {
    const bh = 60 + ((x * 37) % 130);
    ctx.fillRect(x, 256 - bh, 38, bh);
    ctx.fillStyle = 'rgba(255, 150, 40, 0.65)';
    for (let wy = 256 - bh + 12; wy < 240; wy += 18) {
      ctx.fillRect(x + 8, wy, 7, 8);
      ctx.fillRect(x + 22, wy, 7, 8);
    }
    ctx.fillStyle = '#1b1b22';
  }

  // Trust room (1600 - 2048): solid KTM orange
  ctx.fillStyle = '#ff6600';
  ctx.fillRect(1600, 0, 448, 256);

  // Subtle floor orange trim stripe along entire wall
  ctx.fillStyle = '#ff6600';
  ctx.fillRect(0, 240, 2048, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function RidersGallery() {
  const trackRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeRoom, setActiveRoom] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f4f1ec');
    scene.fog = new THREE.Fog('#f4f1ec', 18, 48);

    const camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.1, 80);

    const samples = buildCentreLine();
    const wallHalfW = 4.2;
    const wallH = 3.9;
    const muralTex = makeWallMuralTexture();

    // Build smooth ribbon walls, road, and ceiling strip
    const makeWallRibbon = (side: number) => {
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      samples.forEach((p, i) => {
        const wx = p.x + p.rx * side * wallHalfW;
        const wz = p.z + p.rz * side * wallHalfW;
        const u = i / (samples.length - 1);
        positions.push(wx, 0, wz, wx, wallH, wz);
        uvs.push(u, 0, u, 1);
        if (i < samples.length - 1) {
          const base = i * 2;
          if (side > 0) {
            indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
          } else {
            indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
          }
        }
      });

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ map: muralTex, side: THREE.DoubleSide })
      );
    };

    scene.add(makeWallRibbon(-1));
    scene.add(makeWallRibbon(1));

    // Winding road surface + floor
    const makeFlatRibbon = (halfW: number, y: number, color: string) => {
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      samples.forEach((p, i) => {
        const lx = p.x - p.rx * halfW;
        const lz = p.z - p.rz * halfW;
        const rx = p.x + p.rx * halfW;
        const rz = p.z + p.rz * halfW;
        const v = i / (samples.length - 1);
        positions.push(lx, y, lz, rx, y, rz);
        uvs.push(0, v, 1, v);
        if (i < samples.length - 1) {
          const b = i * 2;
          indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    };

    // White glossy corridor floor
    scene.add(makeFlatRibbon(wallHalfW, 0, '#e9e5de'));
    // Dark asphalt road down middle
    const roadTexCanvas = document.createElement('canvas');
    roadTexCanvas.width = 256;
    roadTexCanvas.height = 512;
    const rctx = roadTexCanvas.getContext('2d')!;
    rctx.fillStyle = '#1b1c1f';
    rctx.fillRect(0, 0, 256, 512);
    rctx.fillStyle = '#f7f5f2';
    rctx.fillRect(10, 0, 5, 512);
    rctx.fillRect(241, 0, 5, 512);
    rctx.fillStyle = '#ffffff';
    for (let y = 0; y < 512; y += 128) {
      rctx.fillRect(123, y + 18, 10, 68);
    }
    const roadTex = new THREE.CanvasTexture(roadTexCanvas);
    roadTex.wrapS = THREE.ClampToEdgeWrapping;
    roadTex.wrapT = THREE.RepeatWrapping;
    roadTex.repeat.set(1, 22);
    roadTex.colorSpace = THREE.SRGBColorSpace;
    const roadMesh = makeFlatRibbon(1.65, 0.015, '#ffffff');
    (roadMesh.material as THREE.MeshBasicMaterial).map = roadTex;
    scene.add(roadMesh);

    // Ceiling & glowing LED strip
    scene.add(makeFlatRibbon(wallHalfW, wallH, '#f7f5f2'));
    scene.add(makeFlatRibbon(0.28, wallH - 0.04, '#ffffff'));

    // "RIDDEN BY PASSION" 3D-extruded lettering on first bend right wall
    const heroSignTex = makeTextPlate(['RIDDEN BY', 'PASSION'], 'transparent', '#111112', '#ff6600');
    const heroSign = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 3.0),
      new THREE.MeshBasicMaterial({ map: heroSignTex, transparent: true })
    );
    const signAnchor = samplePath(samples, 5.5);
    heroSign.position.set(
      signAnchor.x + signAnchor.rx * 3.85,
      2.05,
      signAnchor.z + signAnchor.rz * 3.85
    );
    heroSign.lookAt(signAnchor.x, 1.9, signAnchor.z + 2.5);
    scene.add(heroSign);

    // End wall: solid KTM orange with POWERED BY TRUST
    const endSample = samples[samples.length - 1];
    const endWall = new THREE.Mesh(
      new THREE.PlaneGeometry(9.2, 4.2),
      new THREE.MeshBasicMaterial({ color: '#ff6600' })
    );
    endWall.position.set(endSample.x, 2.0, endSample.z);
    endWall.rotation.y = -endSample.heading;
    scene.add(endWall);

    const endSignTex = makeTextPlate(['POWERED BY', 'TRUST'], 'transparent', '#f7f5f2', '#151517');
    const endSign = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 2.9),
      new THREE.MeshBasicMaterial({ map: endSignTex, transparent: true })
    );
    endSign.position.set(endSample.x, 2.15, endSample.z + 0.12);
    endSign.rotation.y = -endSample.heading;
    scene.add(endSign);

    // Framed action photos along walls
    const loader = new THREE.TextureLoader();
    GALLERY_PHOTOS.forEach((ph) => {
      const p = samplePath(samples, ph.s);
      const tex = loader.load(ph.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      const frame = new THREE.Group();
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, 2.0),
        new THREE.MeshBasicMaterial({ color: '#111112' })
      );
      const photo = new THREE.Mesh(
        new THREE.PlaneGeometry(2.58, 1.78),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      photo.position.z = 0.02;
      frame.add(board, photo);
      frame.position.set(p.x + p.rx * (ph.side * 0.96), 1.9, p.z + p.rz * (ph.side * 0.96));
      frame.lookAt(p.x, 1.85, p.z);
      scene.add(frame);
    });

    // Five bikes on plinths turning toward visitor
    const plinthBikes: THREE.Mesh[] = [];
    const bikeS = [2.5, 13.5, 25.5, 38.5, 50.5];
    const bikeSides = [-2.55, 2.55, -2.45, 2.5, -2.4];

    BIKES.forEach((bike, i) => {
      const p = samplePath(samples, bikeS[i]);
      const side = bikeSides[i];
      const holder = new THREE.Group();
      holder.position.set(p.x + p.rx * side, 0, p.z + p.rz * side);

      // White round plinth + orange light ring
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.25, 0.28, 32),
        new THREE.MeshBasicMaterial({ color: '#f7f5f2' })
      );
      plinth.position.y = 0.14;
      holder.add(plinth);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.04, 8, 36),
        new THREE.MeshBasicMaterial({ color: '#ff6600' })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.28;
      holder.add(ring);

      const tex = loader.load(bike.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      const bikePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 1.68),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true })
      );
      bikePlane.position.y = 1.0;
      holder.add(bikePlane);
      plinthBikes.push(bikePlane);

      scene.add(holder);
    });

    // Resize handling
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let inView = false;
    const viewObs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: '15% 0px' }
    );
    viewObs.observe(track);

    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const max = Math.max(1, rect.height - window.innerHeight);
      scrollProgressRef.current = Math.max(0, Math.min(1, -rect.top / max));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let walkedS = -3.5;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const p = scrollProgressRef.current;
      const walkRatio = Math.min(1, p / 0.9);
      const targetS = -3.5 + walkRatio * 62.5;
      walkedS += (targetS - walkedS) * (1 - Math.exp(-5.5 * dt));

      const camSample = samplePath(samples, walkedS);
      const lookSample = samplePath(samples, walkedS + 7.5);

      camera.position.set(camSample.x, 1.68, camSample.z);
      camera.lookAt(lookSample.x, 1.62, lookSample.z);

      // Slowly turn plinth bikes toward camera
      plinthBikes.forEach((bp) => {
        bp.lookAt(camera.position.x, bp.getWorldPosition(new THREE.Vector3()).y, camera.position.z);
      });

      // Update active room indicator
      let roomIdx = 0;
      for (let i = 0; i < GALLERY_ROOMS.length; i++) {
        if (p >= GALLERY_ROOMS[i].progress - 0.12) roomIdx = i;
      }
      setActiveRoom(roomIdx);
      setAtEnd(p > 0.82);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      viewObs.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    };
  }, []);

  const jumpToRoom = (progress: number) => {
    const track = trackRef.current;
    if (!track) return;
    const max = Math.max(0, track.offsetHeight - window.innerHeight);
    scrollToTarget(track.offsetTop + max * progress, 1.8);
  };

  return (
    <section id="riders" ref={trackRef} className="gallery-track" aria-label="Riders Gallery">
      <div className="gallery-pin">
        <canvas ref={canvasRef} className="gallery-canvas" />

        {/* Screen-reader accessible wall text */}
        <div className="sr-only">
          <h2>Ridden by Passion — Riders Gallery</h2>
          {GALLERY_ROOMS.map((r) => (
            <p key={r.id}>
              {r.label}: {r.subtitle}
            </p>
          ))}
          {GALLERY_PHOTOS.map((ph) => (
            <p key={ph.caption}>{ph.caption}</p>
          ))}
          {TRUST_PROMISES.map((tp) => (
            <p key={tp}>{tp}</p>
          ))}
        </div>

        <div className="gallery-bike-chips" aria-label="Quick configure bikes from gallery">
          {BIKES.map((bike) => (
            <button
              key={bike.id}
              type="button"
              className="gallery-bike-chip"
              onClick={() => requestOpenBike(bike.id)}
            >
              <span>{bike.shortName} · Configure</span>
            </button>
          ))}
        </div>

        <div className={`gallery-trust-card ${atEnd ? 'is-open' : ''}`}>
          <p>
            From your first test ride to years of after-sales service, Bikeville stands behind
            every KTM we sell, with a dealership network you can rely on.
          </p>
          <div className="gallery-trust-card__rating">
            <Odometer value="4.8" />★ <span>customer rating</span>
          </div>
        </div>

        <div className="gallery-plates" role="tablist" aria-label="Gallery rooms">
          {GALLERY_ROOMS.map((room, i) => (
            <button
              key={room.id}
              type="button"
              role="tab"
              aria-selected={activeRoom === i}
              className={`gallery-plate ${activeRoom === i ? 'is-active' : ''}`}
              onClick={() => jumpToRoom(room.progress)}
            >
              <span>{room.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

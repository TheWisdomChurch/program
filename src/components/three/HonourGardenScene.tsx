'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { wpcAudioEngine } from '@/lib/audioEngine';
import type { CampTrack, CampZoneId } from '@/types/wpc27';

const CAMERA_PRESETS: Record<CampZoneId, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [0, 22, 34], target: [0, 2, 0] },
  stage: { pos: [0, 7, 6], target: [0, 5.5, -13] },
  board: { pos: [14, 11, 2], target: [0, 8, -14] },
  gate: { pos: [0, 7, 25], target: [0, 3.5, 14] },
  stands: { pos: [-19, 13, 12], target: [0, 3, -2] },
  market: { pos: [21, 9, 15], target: [12, 2, 10] },
  roads: { pos: [-22, 17, 26], target: [0, 0, 14] },
};

const HOTSPOTS: Array<{
  zone: CampZoneId;
  label: string;
  hint?: string;
  position: [number, number, number];
}> = [
  { zone: 'stage', label: 'Ministers', hint: 'Click to explore →', position: [0, 8.2, -12.5] },
  { zone: 'board', label: 'Programme', position: [8.5, 9.2, -12.5] },
  { zone: 'gate', label: 'Registration', position: [0, 5.2, 14.5] },
  { zone: 'stands', label: 'Moments', position: [-14, 7.2, -1] },
  { zone: 'market', label: 'Vendors', position: [14.5, 4.2, 10.5] },
  { zone: 'roads', label: 'Directions', position: [-12, 3.2, 17] },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function CameraRig({
  activeZone,
  flyInProgress,
  cinemaTour,
}: {
  activeZone: CampZoneId;
  flyInProgress: boolean;
  cinemaTour: boolean;
}) {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(0, 2, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 22, 34));
  const desiredTarget = useRef(new THREE.Vector3(0, 2, 0));
  const flyInStartRef = useRef<number | null>(null);

  useFrame((state, delta) => {
    // When user is in interactive free-orbit mode (overview + Cinema Tour paused), let OrbitControls drive the camera
    if (!flyInProgress && !cinemaTour && activeZone === 'overview') {
      return;
    }

    const t = state.clock.getElapsedTime();
    const metrics = wpcAudioEngine.getAudioMetrics(t);
    const preset = CAMERA_PRESETS[activeZone];
    const perspCam = camera as THREE.PerspectiveCamera;
    let desiredFov = 46;

    if (flyInProgress) {
      if (flyInStartRef.current === null) flyInStartRef.current = t;
      const elapsed = t - flyInStartRef.current;
      const p = Math.min(1, elapsed / 8.0);
      const ease = smoothstep(0, 1, p);

      // Dramatic 3-beat unveiling fly-in:
      // Cosmic descent -> low sweep through Honour Garden Gate -> heroic crane up to the blazing Stage
      const angle = (1 - ease) * Math.PI * 0.42;
      const radius = 38 - ease * 24;
      const y = 26 * (1 - ease) + 6.8 * ease + Math.sin(p * Math.PI) * 3.5;
      desiredPos.current.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius + 4);
      desiredTarget.current.set(0, 3.2 + ease * 2.4, -4 - ease * 8.5);
      desiredFov = 52 - ease * 8;
    } else {
      flyInStartRef.current = null;

      if (cinemaTour && activeZone === 'overview') {
        // Film-grade 6-act continuous commercial camera reel (8s per act)
        const cycle = (t / 8) % 6;
        const act = Math.floor(cycle);
        const u = smoothstep(0, 1, cycle - act);
        const bassLift = metrics.bass * 1.15;

        if (act === 0) {
          // Act 1: Hero Gate Approach — gliding through the Honour Garden arch toward the stage
          desiredPos.current.set(Math.sin(u * Math.PI) * 5, 6.2 + u * 2.2 + bassLift * 0.5, 25 - u * 11);
          desiredTarget.current.set(0, 5.0, -12);
          desiredFov = 44;
        } else if (act === 1) {
          // Act 2: Intimate Worship Stage Crane — sweeping low across the LED wall & volumetric beams
          const sweepX = -10 + u * 20;
          desiredPos.current.set(sweepX, 5.6 + Math.sin(u * Math.PI) * 3.2 + bassLift * 0.5, 5.5 - Math.sin(u * Math.PI) * 2.5);
          desiredTarget.current.set(0, 5.8, -12.5);
          desiredFov = 42;
        } else if (act === 2) {
          // Act 3: 360° Spectrum Ring Orbit — gliding past the glowing 32-band audio pillars
          const angle = -Math.PI * 0.35 + u * Math.PI * 0.95;
          desiredPos.current.set(Math.sin(angle) * 24, 9.5 + Math.cos(u * Math.PI) * 2.5 + bassLift, Math.cos(angle) * 24);
          desiredTarget.current.set(0, 3.2, -1);
          desiredFov = 48;
        } else if (act === 3) {
          // Act 4: Glory Halo Ascent — rising vertically to frame the floating golden & cyan rings
          const angle = Math.PI * 0.6 + u * Math.PI * 0.45;
          desiredPos.current.set(Math.sin(angle) * 19, 12 + u * 11 + bassLift, Math.cos(angle) * 19);
          desiredTarget.current.set(0, 10 - u * 4, -2);
          desiredFov = 50;
        } else if (act === 4) {
          // Act 5: High-Altitude Stadium Aerial — breathtaking bird's-eye reveal
          const angle = Math.PI * 1.05 + u * Math.PI * 0.55;
          desiredPos.current.set(Math.sin(angle) * 29, 25 - u * 4, Math.cos(angle) * 29);
          desiredTarget.current.set(0, 2, -1);
          desiredFov = 52;
        } else {
          // Act 6: Golden Horizon Pullback — dramatic commercial outro framing the entire arena
          const angle = -Math.PI * 0.4 + u * Math.PI * 0.4;
          desiredPos.current.set(Math.sin(angle) * 33, 18 + Math.sin(u * Math.PI) * 3 + bassLift, Math.cos(angle) * 33);
          desiredTarget.current.set(0, 3.5, -2);
          desiredFov = 46;
        }
      } else {
        const pointerX = state.pointer.x * (activeZone === 'overview' ? 4.2 : 1.4);
        const pointerY = state.pointer.y * (activeZone === 'overview' ? 2.0 : 0.7);
        const swayX = (activeZone === 'overview' ? Math.sin(t * 0.22) * 1.8 : Math.sin(t * 0.35) * 0.35) + pointerX;
        const swayY =
          (activeZone === 'overview' ? Math.cos(t * 0.18) * 0.6 : Math.cos(t * 0.3) * 0.18) +
          pointerY +
          metrics.bass * 0.45;
        desiredPos.current.set(preset.pos[0] + swayX, Math.max(3, preset.pos[1] + swayY), preset.pos[2]);
        desiredTarget.current.set(...preset.target);
        desiredFov = activeZone === 'stage' ? 42 : 46;
      }
    }

    const damp = 1 - Math.exp(-delta * (cinemaTour && activeZone === 'overview' ? 1.65 : 3.2));
    camera.position.lerp(desiredPos.current, damp);
    targetVec.current.lerp(desiredTarget.current, damp);
    camera.lookAt(targetVec.current);

    if (perspCam.isPerspectiveCamera && Math.abs(perspCam.fov - desiredFov) > 0.05) {
      perspCam.fov += (desiredFov - perspCam.fov) * (1 - Math.exp(-delta * 2.2));
      perspCam.updateProjectionMatrix();
    }
  });

  return null;
}

/**
 * 32-Band Circular 3D Audio Spectrum Ring around the Honour Garden Arena
 */
function AudioSpectrumRing() {
  const groupRef = useRef<THREE.Group>(null);
  const count = 32;
  const radius = 15.15;

  const pillars = useMemo(() => {
    const palette = ['#38bdf8', '#3b82f6', '#818cf8', '#f59e0b', '#f97316', '#ef4444'];
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        rotY: -angle,
        color: palette[Math.floor((i / count) * palette.length) % palette.length],
      };
    });
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const metrics = wpcAudioEngine.getAudioMetrics(t);

    groupRef.current.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      const bin = metrics.bins[i] ?? 0.08;
      const targetHeight = 0.35 + bin * 5.2 + metrics.beat * 0.45;
      mesh.scale.y += (targetHeight - mesh.scale.y) * 0.28;
      mesh.position.y = mesh.scale.y * 0.5;

      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.75 + bin * 2.8 + metrics.beat * 0.8;
    });
  });

  return (
    <group ref={groupRef}>
      {pillars.map((p, i) => (
        <mesh key={i} position={[p.x, 0.2, p.z]} rotation={[0, p.rotY, 0]}>
          <boxGeometry args={[0.32, 1, 0.32]} />
          <meshStandardMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={1.0}
            roughness={0.2}
            metalness={0.6}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Beat-Triggered Expanding Holographic Shockwave Rings across the Arena Floor
 */
function BeatShockwaves() {
  const ringsRef = useRef<THREE.Group>(null);
  const waveStates = useRef([
    { active: false, progress: 0 },
    { active: false, progress: 0 },
    { active: false, progress: 0 },
  ]);
  const lastTriggerRef = useRef(0);

  useFrame((state, delta) => {
    if (!ringsRef.current) return;
    const t = state.clock.getElapsedTime();
    const metrics = wpcAudioEngine.getAudioMetrics(t);

    if (metrics.beat > 0.52 && t - lastTriggerRef.current > 0.42) {
      const idleWave = waveStates.current.find((w) => !w.active);
      if (idleWave) {
        idleWave.active = true;
        idleWave.progress = 0;
        lastTriggerRef.current = t;
      }
    }

    ringsRef.current.children.forEach((child, idx) => {
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const wave = waveStates.current[idx];

      if (wave.active) {
        wave.progress += delta * 0.85;
        if (wave.progress >= 1) {
          wave.active = false;
          wave.progress = 0;
          mesh.visible = false;
        } else {
          mesh.visible = true;
          const scale = 1 + wave.progress * 11.5;
          mesh.scale.set(scale, scale, 1);
          mat.opacity = (1 - wave.progress) * 0.65;
        }
      } else {
        mesh.visible = false;
      }
    });
  });

  return (
    <group ref={ringsRef} position={[0, 0.08, -2]} rotation={[-Math.PI / 2, 0, 0]}>
      {['#38bdf8', '#fbbf24', '#f97316'].map((color, i) => (
        <mesh key={i} visible={false}>
          <ringGeometry args={[1.6, 1.95, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Floating Holographic Crown / Glory Halo suspended above the Arena
 */
function GloryHalo() {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const metrics = wpcAudioEngine.getAudioMetrics(t);

    if (groupRef.current) {
      groupRef.current.position.y = 14.5 + Math.sin(t * 0.9) * 0.6 + metrics.bass * 0.9;
      const s = 1 + metrics.energy * 0.14;
      groupRef.current.scale.set(s, s, s);
    }
    if (outerRef.current) {
      outerRef.current.rotation.z += delta * (0.18 + metrics.mid * 0.6);
      outerRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.16;
    }
    if (innerRef.current) {
      innerRef.current.rotation.z -= delta * (0.28 + metrics.high * 0.8);
      innerRef.current.rotation.y = Math.cos(t * 0.6) * 0.22;
    }
  });

  return (
    <group ref={groupRef} position={[0, 14.5, -2]}>
      <mesh ref={outerRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.2, 0.08, 16, 96]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2.2} roughness={0.15} metalness={0.8} />
      </mesh>
      <mesh ref={innerRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.4, 0.06, 16, 72]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} roughness={0.15} metalness={0.8} />
      </mesh>
    </group>
  );
}

function createSoftGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createArenaFloorTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep luxury radial stadium floor
  const bg = ctx.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#0f2b75');
  bg.addColorStop(0.55, '#071742');
  bg.addColorStop(1, '#030a21');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Architectural concentric rings
  const ringRadii = [190, 290, 385, 465];
  ringRadii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(512, 512, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 2 ? 'rgba(251, 191, 36, 0.42)' : 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = idx === 2 ? 3.5 : 2;
    ctx.stroke();
  });

  // Subtle radial architectural ticks
  ctx.save();
  ctx.translate(512, 512);
  for (let i = 0; i < 36; i++) {
    ctx.rotate((Math.PI * 2) / 36);
    ctx.beginPath();
    ctx.moveTo(395, 0);
    ctx.lineTo(418, 0);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(251, 191, 36, 0.5)' : 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.stroke();
  }
  ctx.restore();

  // Center Theme Seal — Monumental Typography visible from all orbital & aerial shots
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '700 26px sans-serif';
  ctx.fillText("WISDOM POWER CONFERENCE '27", 512, 405);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(432, 434, 160, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 18px sans-serif';
  ctx.fillText('THEME', 512, 451);

  const textGrad = ctx.createLinearGradient(0, 480, 0, 585);
  textGrad.addColorStop(0, '#ffffff');
  textGrad.addColorStop(0.55, '#fef3c7');
  textGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = textGrad;
  ctx.font = '900 72px sans-serif';
  ctx.fillText('THE ALMIGHTY', 512, 518);
  ctx.fillText('GOD', 512, 588);

  ctx.fillStyle = 'rgba(186, 230, 253, 0.8)';
  ctx.font = '700 22px sans-serif';
  ctx.fillText('25–28 MARCH 2027 · HONOUR GARDEN', 512, 650);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 480 Audio-Reactive Ember & Glory Sparks rising through the Arena (soft bokeh sprites)
 */
function EmberParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const glowTex = useMemo(() => createSoftGlowTexture(), []);
  const count = 480;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38bdf8'), // electric cyan
      new THREE.Color('#3b82f6'), // royal blue
      new THREE.Color('#f97316'), // fiery ember
      new THREE.Color('#fbbf24'), // gold
      new THREE.Color('#ef4444'), // crimson
    ];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 * 11;
      const radius = 4 + ((i * 19) % 30);
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = ((i * 7) % 22) + 0.5;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    const metrics = wpcAudioEngine.getAudioMetrics(t);

    pointsRef.current.rotation.y += delta * (0.04 + metrics.mid * 0.14);
    const speed = 0.7 + metrics.high * 2.8 + metrics.beat * 1.4;

    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + delta * speed;
      if (y > 22) y = 0.5;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;

    if (matRef.current) {
      matRef.current.size = 0.24 + metrics.high * 0.22 + metrics.beat * 0.12;
      matRef.current.opacity = 0.72 + metrics.energy * 0.28;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        map={glowTex || undefined}
        size={0.52}
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function createJumbotronTexture(trackTitle: string, trackArtist: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#020926');
  grad.addColorStop(0.5, '#0a2a9c');
  grad.addColorStop(1, '#58120c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle horizontal scanlines for high-end LED wall realism
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let y = 0; y < 512; y += 8) {
    ctx.fillRect(0, y, 1024, 2);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '700 24px sans-serif';
  ctx.fillText("THE WISDOM CHURCH · WISDOM POWER CONFERENCE '27", 512, 74);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(422, 100, 180, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px sans-serif';
  ctx.fillText('THEME', 512, 127);

  const titleGrad = ctx.createLinearGradient(0, 165, 0, 280);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.55, '#fef3c7');
  titleGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = titleGrad;
  ctx.font = '900 84px sans-serif';
  ctx.fillText('THE ALMIGHTY GOD', 512, 238);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 28px sans-serif';
  ctx.fillText('25–28 MARCH 2027 · HONOUR GARDEN, ALASIA', 512, 326);

  // Live Now Playing Banner on the 3D LED Jumbotron
  ctx.fillStyle = 'rgba(2, 6, 20, 0.65)';
  ctx.fillRect(160, 382, 704, 72);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(160, 382, 704, 72);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('NOW PLAYING IN THE ARENA', 512, 410);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px sans-serif';
  ctx.fillText(`${trackTitle.toUpperCase()}  ·  ${trackArtist.toUpperCase()}`, 512, 440);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function HotspotProjector({
  hotspotRefs,
}: {
  hotspotRefs: React.RefObject<(HTMLButtonElement | null)[]>;
}) {
  const { camera, size } = useThree();
  const projVec = useRef(new THREE.Vector3());

  useFrame(() => {
    const els = hotspotRefs.current;
    if (!els) return;

    HOTSPOTS.forEach((spot, idx) => {
      const el = els[idx];
      if (!el) return;

      projVec.current.set(spot.position[0], spot.position[1], spot.position[2]);
      projVec.current.project(camera);

      const inFront = projVec.current.z > -1 && projVec.current.z < 1;
      if (!inFront) {
        el.style.visibility = 'hidden';
        return;
      }

      const x = (projVec.current.x * 0.5 + 0.5) * size.width;
      const y = (-projVec.current.y * 0.5 + 0.5) * size.height;
      el.style.visibility = 'visible';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    });
  });

  return null;
}

function HonourGardenArena({
  currentTrack,
}: {
  currentTrack?: CampTrack;
}) {
  const beamRef = useRef<THREE.Group>(null);
  const stageLightRef = useRef<THREE.PointLight>(null);
  const energyBarMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const trackTitle = currentTrack?.title ?? 'Absolutely You';
  const trackArtist = currentTrack?.artist ?? 'Wisdom Worship';
  const jumbotronTex = useMemo(() => createJumbotronTexture(trackTitle, trackArtist), [trackTitle, trackArtist]);
  const floorTex = useMemo(() => createArenaFloorTexture(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const metrics = wpcAudioEngine.getAudioMetrics(t);

    if (beamRef.current) {
      beamRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const speed = 0.55 + metrics.mid * 0.9;
        mesh.rotation.z = Math.sin(t * speed + idx * 1.15) * (0.24 + metrics.bass * 0.18);
        mesh.scale.x = 1 + metrics.bass * 0.45;
        mesh.scale.z = 1 + metrics.bass * 0.45;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.08 + metrics.energy * 0.18 + metrics.beat * 0.08;
      });
    }

    if (stageLightRef.current) {
      stageLightRef.current.intensity = 6 + metrics.bass * 14 + metrics.beat * 6;
    }

    if (energyBarMatRef.current) {
      energyBarMatRef.current.emissiveIntensity = 1.6 + metrics.bass * 3.2 + metrics.beat * 1.5;
    }

    if (floorMatRef.current) {
      floorMatRef.current.emissiveIntensity = 0.28 + metrics.bass * 0.65;
    }
  });

  return (
    <group>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <circleGeometry args={[68, 64]} />
        <meshStandardMaterial color="#030817" roughness={0.92} metalness={0.15} />
      </mesh>

      {/* Glowing Audio-Reactive Arena Floor with Illuminated Theme Seal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[14.5, 64]} />
        <meshStandardMaterial
          ref={floorMatRef}
          map={floorTex || undefined}
          color="#ffffff"
          roughness={0.38}
          metalness={0.35}
          emissive="#1e3a8a"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Outer Ring Accent */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[14.4, 14.9, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
      </mesh>

      {/* Audio-Reactive 3D Spectrum Ring & Shockwaves */}
      <AudioSpectrumRing />
      <BeatShockwaves />
      <GloryHalo />

      {/* Tiered Amphitheatre Stands (3 concentric arcs) */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 1.1 + tier * 1.4, 0]} rotation={[0, Math.PI * 0.12, 0]}>
          <cylinderGeometry args={[16.2 + tier * 2.2, 15.4 + tier * 2.2, 1.1, 48, 1, true, 0, Math.PI * 1.76]} />
          <meshStandardMaterial
            color={tier === 0 ? '#0b1c47' : tier === 1 ? '#091638' : '#06102b'}
            roughness={0.7}
            metalness={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Main Stage Platform */}
      <group position={[0, 0, -12.5]}>
        <pointLight ref={stageLightRef} position={[0, 9.5, 2]} intensity={8} distance={38} color="#38bdf8" />

        <mesh position={[0, 1, 0]}>
          <boxGeometry args={[16, 2, 6]} />
          <meshStandardMaterial color="#0c1e4a" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Stage LED Screen Backdrop */}
        <mesh position={[0, 5.2, -2.2]}>
          <boxGeometry args={[13.5, 6.2, 0.45]} />
          <meshStandardMaterial
            map={jumbotronTex || undefined}
            emissive="#1d4ed8"
            emissiveIntensity={0.5}
            roughness={0.18}
          />
        </mesh>

        {/* Audio-Reactive Crimson Energy Bar above Screen */}
        <mesh position={[0, 8.5, -2.1]}>
          <boxGeometry args={[13.8, 0.35, 0.5]} />
          <meshStandardMaterial
            ref={energyBarMatRef}
            color="#dc2626"
            emissive="#ef4444"
            emissiveIntensity={2.2}
          />
        </mesh>

        {/* 7 Sweeping Audio-Reactive Volumetric Concert Light Beams */}
        <group ref={beamRef} position={[0, 2, -1]}>
          {[-6.5, -4.4, -2.2, 0, 2.2, 4.4, 6.5].map((x, idx) => (
            <mesh key={x} position={[x, 8, 0]}>
              <coneGeometry args={[2.1, 16.5, 24, 1, true]} />
              <meshBasicMaterial
                color={idx === 3 ? '#fbbf24' : idx % 2 === 0 ? '#38bdf8' : '#f97316'}
                transparent
                opacity={0.12}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Entrance Gate Arch (Registration Zone) */}
      <group position={[0, 0, 14.5]}>
        <mesh position={[-3.4, 2.6, 0]}>
          <boxGeometry args={[0.7, 5.2, 0.9]} />
          <meshStandardMaterial color="#0f255c" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[3.4, 2.6, 0]}>
          <boxGeometry args={[0.7, 5.2, 0.9]} />
          <meshStandardMaterial color="#0f255c" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 5.2, 0]}>
          <boxGeometry args={[7.8, 0.85, 1.1]} />
          <meshStandardMaterial color="#dc2626" emissive="#f97316" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Vendor Market Pavilions */}
      {[
        [13.5, 1.1, 8.5],
        [16.2, 1.1, 11.2],
        [12.5, 1.1, 12.2],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh>
            <boxGeometry args={[2.6, 2.2, 2.6]} />
            <meshStandardMaterial color="#10234f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <coneGeometry args={[2.1, 1.2, 4]} />
            <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}

      {/* Access Road / Lekki-Epe Pathway Lights */}
      {[-14, -10, -6, 6, 10, 14].map((x) => (
        <mesh key={x} position={[x, 0.35, 18.5]}>
          <sphereGeometry args={[0.25, 12, 12]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      ))}
    </group>
  );
}

export function HonourGardenScene({
  activeZone,
  onSelectZone,
  flyInProgress,
  showHotspots,
  currentTrack,
  cinemaTour = true,
}: {
  activeZone: CampZoneId;
  onSelectZone: (zone: CampZoneId) => void;
  flyInProgress: boolean;
  showHotspots: boolean;
  currentTrack?: CampTrack;
  cinemaTour?: boolean;
}) {
  const hotspotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div className="fixed inset-0 z-0 w-full h-full bg-[#020614]">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 22, 34], fov: 46, near: 0.5, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#020614']} />
        <fog attach="fog" args={['#020614', 30, 82]} />

        <ambientLight intensity={0.55} color="#60a5fa" />
        <directionalLight position={[12, 24, 14]} intensity={1.35} color="#bae6fd" />
        <pointLight position={[0, 6, 14]} intensity={3.5} distance={22} color="#f97316" />

        <Stars radius={90} depth={45} count={2600} factor={3.4} saturation={0.45} fade speed={0.9} />
        <EmberParticles />
        <HonourGardenArena currentTrack={currentTrack} />
        <HotspotProjector hotspotRefs={hotspotRefs} />
        <CameraRig activeZone={activeZone} flyInProgress={flyInProgress} cinemaTour={cinemaTour} />
        {!flyInProgress && !cinemaTour && activeZone === 'overview' && (
          <OrbitControls
            enableDamping
            dampingFactor={0.06}
            maxPolarAngle={Math.PI * 0.46}
            minPolarAngle={0.18}
            minDistance={12}
            maxDistance={48}
            enablePan={false}
          />
        )}
      </Canvas>

      {/* 3D-Projected Interactive Hotspots (native DOM overlay — zero nested React roots) */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {HOTSPOTS.map((spot, idx) => {
          const isActive = activeZone === spot.zone;
          return (
            <button
              key={spot.zone}
              ref={(el) => {
                hotspotRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => showHotspots && onSelectZone(spot.zone)}
              tabIndex={showHotspots ? 0 : -1}
              aria-hidden={!showHotspots}
              style={{ visibility: 'hidden' }}
              className={`group fixed top-0 left-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-opacity duration-500 whitespace-nowrap shadow-xl will-change-transform ${
                showHotspots
                  ? 'opacity-100 pointer-events-auto cursor-pointer'
                  : 'opacity-0 pointer-events-none'
              } ${
                isActive
                  ? 'bg-linear-to-r from-red-600 to-amber-500 text-white ring-2 ring-amber-300/60'
                  : 'wpc-glass text-white/95 hover:border-blue-400/60'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isActive ? 'bg-white animate-ping' : 'bg-amber-400 group-hover:bg-cyan-300'
                }`}
              />
              <span>{spot.label}</span>
              {spot.hint && activeZone === 'overview' && (
                <span className="hidden sm:inline text-[10px] text-amber-300/90 font-medium">
                  {spot.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

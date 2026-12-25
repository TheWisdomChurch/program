'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Stars } from '@react-three/drei';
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

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const metrics = wpcAudioEngine.getAudioMetrics(t);
    const preset = CAMERA_PRESETS[activeZone];

    if (flyInProgress) {
      desiredPos.current.set(
        Math.sin(t * 0.35) * 24,
        16 + Math.cos(t * 0.25) * 4,
        28 + Math.cos(t * 0.3) * 6
      );
      desiredTarget.current.set(0, 3, -2);
    } else if (cinemaTour && activeZone === 'overview') {
      // Choreographed 4-act commercial camera reel synchronized with music energy
      const act = Math.floor((t / 9) % 4);
      const localT = (t % 9) / 9;
      const bassLift = metrics.bass * 1.1;

      if (act === 0) {
        // Act 1: Grand Stadium Orbit
        const angle = localT * Math.PI * 0.7 - Math.PI * 0.35;
        desiredPos.current.set(Math.sin(angle) * 31, 17 + Math.sin(t * 0.5) * 2 + bassLift, Math.cos(angle) * 31);
        desiredTarget.current.set(0, 3.5, -2);
      } else if (act === 1) {
        // Act 2: Dramatic Low-Angle Stage Crane
        desiredPos.current.set(Math.sin(localT * Math.PI) * 11 - 5.5, 5.2 + localT * 3.5 + bassLift * 0.6, 8 - localT * 5);
        desiredTarget.current.set(0, 5.4, -12.5);
      } else if (act === 2) {
        // Act 3: High Aerial Glory Reveal
        const angle = Math.PI * 0.25 + localT * Math.PI * 0.6;
        desiredPos.current.set(Math.sin(angle) * 24, 24 + Math.cos(t * 0.4) * 2, Math.cos(angle) * 24);
        desiredTarget.current.set(0, 2, -2);
      } else {
        // Act 4: Honour Garden Gate Sweep
        desiredPos.current.set(Math.cos(localT * Math.PI) * 14, 9 + bassLift, 26 - localT * 6);
        desiredTarget.current.set(0, 4.5, -6);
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
    }

    const damp = 1 - Math.exp(-delta * (cinemaTour && activeZone === 'overview' ? 1.8 : 3.2));
    camera.position.lerp(desiredPos.current, damp);
    targetVec.current.lerp(desiredTarget.current, damp);
    camera.lookAt(targetVec.current);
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

/**
 * 480 Audio-Reactive Ember & Glory Sparks rising through the Arena
 */
function EmberParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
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
      <pointsMaterial ref={matRef} size={0.28} vertexColors transparent opacity={0.85} sizeAttenuation />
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
  ctx.fillStyle = '#bae6fd';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('THE WISDOM CHURCH PRESENTS', 512, 82);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px sans-serif';
  ctx.fillText("WISDOM POWER '27", 512, 182);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(252, 212, 520, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px sans-serif';
  ctx.fillText('THEME: THE ALMIGHTY GOD', 512, 251);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 30px sans-serif';
  ctx.fillText('25–28 MARCH 2027 · HONOUR GARDEN, ALASIA', 512, 336);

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

function HonourGardenArena({
  activeZone,
  onSelectZone,
  showHotspots,
  currentTrack,
}: {
  activeZone: CampZoneId;
  onSelectZone: (zone: CampZoneId) => void;
  showHotspots: boolean;
  currentTrack?: CampTrack;
}) {
  const beamRef = useRef<THREE.Group>(null);
  const stageLightRef = useRef<THREE.PointLight>(null);
  const energyBarMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const trackTitle = currentTrack?.title ?? 'Absolutely You';
  const trackArtist = currentTrack?.artist ?? 'Wisdom Worship';
  const jumbotronTex = useMemo(() => createJumbotronTexture(trackTitle, trackArtist), [trackTitle, trackArtist]);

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

      {/* Glowing Audio-Reactive Arena Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[14.5, 64]} />
        <meshStandardMaterial
          ref={floorMatRef}
          color="#081a4a"
          roughness={0.45}
          metalness={0.45}
          emissive="#0a256e"
          emissiveIntensity={0.35}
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

      {/* Interactive 3D Hotspots */}
      {showHotspots &&
        HOTSPOTS.map((spot) => {
          const isActive = activeZone === spot.zone;
          return (
            <Html
              key={spot.zone}
              position={spot.position}
              center
              distanceFactor={26}
              zIndexRange={[20, 0]}
            >
              <button
                type="button"
                onClick={() => onSelectZone(spot.zone)}
                className={`group flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer whitespace-nowrap shadow-xl ${
                  isActive
                    ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white scale-110 ring-2 ring-amber-300/60'
                    : 'wpc-glass text-white/95 hover:scale-105 hover:border-blue-400/60'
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
            </Html>
          );
        })}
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
        <HonourGardenArena
          activeZone={activeZone}
          onSelectZone={onSelectZone}
          showHotspots={showHotspots}
          currentTrack={currentTrack}
        />
        <CameraRig activeZone={activeZone} flyInProgress={flyInProgress} cinemaTour={cinemaTour} />
      </Canvas>
    </div>
  );
}

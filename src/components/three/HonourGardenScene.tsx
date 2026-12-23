'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { CampZoneId } from '@/types/wpc27';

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
}: {
  activeZone: CampZoneId;
  flyInProgress: boolean;
}) {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(0, 2, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 22, 34));
  const desiredTarget = useRef(new THREE.Vector3(0, 2, 0));

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const preset = CAMERA_PRESETS[activeZone];

    if (flyInProgress) {
      desiredPos.current.set(Math.sin(t * 0.35) * 24, 16 + Math.cos(t * 0.25) * 4, 28 + Math.cos(t * 0.3) * 6);
      desiredTarget.current.set(0, 3, -2);
    } else {
      const pointerX = state.pointer.x * (activeZone === 'overview' ? 4.2 : 1.4);
      const pointerY = state.pointer.y * (activeZone === 'overview' ? 2.0 : 0.7);
      const swayX = (activeZone === 'overview' ? Math.sin(t * 0.22) * 1.8 : Math.sin(t * 0.35) * 0.35) + pointerX;
      const swayY = (activeZone === 'overview' ? Math.cos(t * 0.18) * 0.6 : Math.cos(t * 0.3) * 0.18) + pointerY;
      desiredPos.current.set(preset.pos[0] + swayX, Math.max(3, preset.pos[1] + swayY), preset.pos[2]);
      desiredTarget.current.set(...preset.target);
    }

    const damp = 1 - Math.exp(-delta * 3.2);
    camera.position.lerp(desiredPos.current, damp);
    targetVec.current.lerp(desiredTarget.current, damp);
    camera.lookAt(targetVec.current);
  });

  return null;
}

function EmberParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 260;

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
      const angle = (i / count) * Math.PI * 2 * 7;
      const radius = 5 + ((i * 19) % 28);
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = ((i * 7) % 18) + 0.5;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.04;
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + delta * 0.7;
      if (y > 19) y = 0.5;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.28} vertexColors transparent opacity={0.85} sizeAttenuation />
    </points>
  );
}

function createJumbotronTexture(): THREE.CanvasTexture | null {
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

  ctx.textAlign = 'center';
  ctx.fillStyle = '#bae6fd';
  ctx.font = '700 26px sans-serif';
  ctx.fillText('THE WISDOM CHURCH PRESENTS', 512, 96);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px sans-serif';
  ctx.fillText("WISDOM POWER '27", 512, 200);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(262, 232, 500, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px sans-serif';
  ctx.fillText('THEME: THE ALMIGHTY GOD', 512, 274);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 34px sans-serif';
  ctx.fillText('25–28 MARCH 2027 · HONOUR GARDEN, ALASIA', 512, 385);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function HonourGardenArena({
  activeZone,
  onSelectZone,
  showHotspots,
}: {
  activeZone: CampZoneId;
  onSelectZone: (zone: CampZoneId) => void;
  showHotspots: boolean;
}) {
  const beamRef = useRef<THREE.Group>(null);
  const jumbotronTex = useMemo(() => createJumbotronTexture(), []);

  useFrame((state) => {
    if (!beamRef.current) return;
    const t = state.clock.getElapsedTime();
    beamRef.current.children.forEach((child, idx) => {
      child.rotation.z = Math.sin(t * 0.6 + idx * 1.4) * 0.22;
    });
  });

  return (
    <group>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <circleGeometry args={[65, 64]} />
        <meshStandardMaterial color="#030817" roughness={0.92} metalness={0.15} />
      </mesh>

      {/* Glowing Arena Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[14.5, 64]} />
        <meshStandardMaterial color="#081a4a" roughness={0.55} metalness={0.35} emissive="#0a256e" emissiveIntensity={0.35} />
      </mesh>

      {/* Outer Ring Accent */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[14.4, 14.9, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
      </mesh>

      {/* Tiered Amphitheatre Stands (3 concentric arcs) */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 1.1 + tier * 1.4, 0]} rotation={[0, Math.PI * 0.12, 0]}>
          <cylinderGeometry args={[16 + tier * 2.2, 15.2 + tier * 2.2, 1.1, 48, 1, true, 0, Math.PI * 1.76]} />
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
            emissiveIntensity={0.45}
            roughness={0.2}
          />
        </mesh>

        {/* Crimson Energy Bar above Screen */}
        <mesh position={[0, 8.5, -2.1]}>
          <boxGeometry args={[13.8, 0.35, 0.5]} />
          <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={2.2} />
        </mesh>

        {/* Stage Volumetric Light Beams */}
        <group ref={beamRef} position={[0, 2, -1]}>
          {[-5, -2.5, 0, 2.5, 5].map((x, idx) => (
            <mesh key={x} position={[x, 7.5, 0]}>
              <coneGeometry args={[2.2, 15, 24, 1, true]} />
              <meshBasicMaterial
                color={idx === 2 ? '#f97316' : '#38bdf8'}
                transparent
                opacity={0.11}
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
          <meshStandardMaterial color="#dc2626" emissive="#f97316" emissiveIntensity={1.3} />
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
}: {
  activeZone: CampZoneId;
  onSelectZone: (zone: CampZoneId) => void;
  flyInProgress: boolean;
  showHotspots: boolean;
}) {
  return (
    <div className="fixed inset-0 z-0 w-full h-full bg-[#020614]">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 22, 34], fov: 46, near: 0.5, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#020614']} />
        <fog attach="fog" args={['#020614', 28, 78]} />

        <ambientLight intensity={0.55} color="#60a5fa" />
        <directionalLight position={[12, 24, 14]} intensity={1.3} color="#bae6fd" />
        <pointLight position={[0, 10, -11]} intensity={6} distance={32} color="#3b82f6" />
        <pointLight position={[0, 6, 14]} intensity={3.5} distance={20} color="#f97316" />

        <Stars radius={90} depth={45} count={2200} factor={3.2} saturation={0.4} fade speed={0.8} />
        <EmberParticles />
        <HonourGardenArena
          activeZone={activeZone}
          onSelectZone={onSelectZone}
          showHotspots={showHotspots}
        />
        <CameraRig activeZone={activeZone} flyInProgress={flyInProgress} />
      </Canvas>
    </div>
  );
}

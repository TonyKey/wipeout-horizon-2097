import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { AlertTriangle, Flame, RotateCcw, Shield, X, Zap } from 'lucide-react';
import * as THREE from 'three';
import { SHIPS, ShipSpec, TEAM_LIVERIES, TeamLivery } from '../data/gameData';
import { ShipPreviewMesh } from './ShipPreviewMesh';
import { raveAudio } from '../audio/raveAudioEngine';

interface SpaceTunnelGameProps {
  selectedShip: ShipSpec;
  selectedLivery: TeamLivery;
  onClose: () => void;
}

interface TelemetryState {
  progress: number; // 0..100
  speed: number;
  shield: number;
  position: number;
  inHellspace: boolean;
  outOfBounds: boolean;
  finished: boolean;
  elapsed: number;
  peakSpeed: number;
}

interface InputState {
  left: boolean;
  right: boolean;
  boost: boolean;
}

const TRACK_DURATION_SEC = 78; // ~1m 18s full run

function tunnelOffsetAtZ(z: number, time: number): number {
  return Math.sin(z * 0.045 + time * 0.6) * 2.2 + Math.cos(z * 0.022) * 1.1;
}

const GameWorld: React.FC<{
  selectedShip: ShipSpec;
  selectedLivery: TeamLivery;
  inputRef: React.MutableRefObject<InputState>;
  skipHellRef: React.MutableRefObject<boolean>;
  restartTick: number;
  onTelemetry: (t: TelemetryState) => void;
}> = ({
  selectedShip,
  selectedLivery,
  inputRef,
  skipHellRef,
  restartTick,
  onTelemetry,
}) => {
  const playerGroupRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const gothicRef = useRef<THREE.Group>(null);
  const escapePortalRef = useRef<THREE.Group>(null);
  const rivalsRef = useRef<THREE.Group>(null);

  const simRef = useRef({
    progress: 0,
    playerX: 0,
    playerVx: 0,
    shield: 100,
    speed: 840,
    peakSpeed: 840,
    elapsed: 0,
    distance: 0,
    breachTriggered: false,
    finished: false,
    lastEmit: 0,
  });

  useEffect(() => {
    simRef.current = {
      progress: 0,
      playerX: 0,
      playerVx: 0,
      shield: 100,
      speed: 840,
      peakSpeed: 840,
      elapsed: 0,
      distance: 0,
      breachTriggered: false,
      finished: false,
      lastEmit: 0,
    };
  }, [restartTick]);

  const ringIndices = useMemo(() => Array.from({ length: 28 }, (_, i) => i), []);
  const gothicIndices = useMemo(() => Array.from({ length: 10 }, (_, i) => i), []);
  const rivals = useMemo(
    () => [
      { ship: SHIPS[1], livery: TEAM_LIVERIES[1], baseZ: -16, lane: -1.4, phase: 0.4 },
      { ship: SHIPS[2], livery: TEAM_LIVERIES[2], baseZ: -28, lane: 1.5, phase: 1.7 },
      { ship: SHIPS[0], livery: TEAM_LIVERIES[3], baseZ: -42, lane: -0.6, phase: 2.9 },
      { ship: SHIPS[1], livery: TEAM_LIVERIES[0], baseZ: -56, lane: 1.1, phase: 4.1 },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const sim = simRef.current;

    if (skipHellRef.current) {
      skipHellRef.current = false;
      sim.progress = Math.max(sim.progress, 71.5);
    }

    if (sim.finished) return;

    sim.elapsed += delta;
    const boostActive = inputRef.current.boost;
    const targetSpeed = boostActive ? 1240 : 910;
    sim.speed = THREE.MathUtils.lerp(sim.speed, targetSpeed, delta * 3.5);
    sim.peakSpeed = Math.max(sim.peakSpeed, Math.round(sim.speed));

    const progressRate = (100 / TRACK_DURATION_SEC) * (boostActive ? 1.25 : 1.0);
    sim.progress = Math.min(100, sim.progress + progressRate * delta);
    sim.distance += (sim.speed / 28) * delta;

    const inHell = sim.progress >= 72;
    if (inHell && !sim.breachTriggered) {
      sim.breachTriggered = true;
      raveAudio.playDimensionBreach();
      if (raveAudio.getState().isPlaying) {
        raveAudio.playTrack(2); // Auto-shift into Track 03: GRAVITY FOLD BREACH
      }
    }

    // Player steering
    const steerInput =
      (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
    sim.playerVx = THREE.MathUtils.lerp(sim.playerVx, steerInput * 7.5, delta * 8);
    sim.playerX = THREE.MathUtils.clamp(sim.playerX + sim.playerVx * delta, -6.5, 6.5);

    const streamCenter = tunnelOffsetAtZ(0, sim.distance * 0.05);
    const distFromCenter = Math.abs(sim.playerX - streamCenter);
    const outOfBounds = distFromCenter > 2.85;

    if (outOfBounds) {
      sim.shield = Math.max(12, sim.shield - delta * 14);
    } else {
      sim.shield = Math.min(100, sim.shield + delta * 1.5);
    }

    // Update Player Craft
    if (playerGroupRef.current) {
      playerGroupRef.current.position.x = sim.playerX;
      playerGroupRef.current.position.y =
        -0.45 + Math.sin(state.clock.elapsedTime * 5) * 0.05;
      playerGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        playerGroupRef.current.rotation.z,
        -sim.playerVx * 0.065,
        delta * 10
      );
    }

    // Update Projected Tunnel Rings
    if (ringsRef.current) {
      ringsRef.current.children.forEach((child, idx) => {
        const spacing = 4.2;
        const totalLen = ringIndices.length * spacing;
        const z = -((idx * spacing - (sim.distance % spacing) + totalLen) % totalLen) + 6;
        const cx = tunnelOffsetAtZ(z, sim.distance * 0.05);
        child.position.set(cx, 0.2, z);
        if (inHell) {
          child.rotation.z = Math.sin(idx + sim.elapsed * 3) * 0.45;
          child.scale.setScalar(1.15 + Math.sin(idx * 2 + sim.elapsed * 6) * 0.12);
        } else {
          child.rotation.z = idx * 0.08 + sim.elapsed * 0.2;
          child.scale.setScalar(1.0);
        }
      });
    }

    // Update Gothic Cathedral Arches & Gravity Rings in Hellspace
    if (gothicRef.current) {
      gothicRef.current.visible = inHell;
      if (inHell) {
        gothicRef.current.children.forEach((arch, idx) => {
          const spacing = 11;
          const totalLen = gothicIndices.length * spacing;
          const z = -((idx * spacing - (sim.distance * 1.15 % spacing) + totalLen) % totalLen) + 8;
          arch.position.set(tunnelOffsetAtZ(z, sim.distance * 0.05) * 0.5, -0.5, z);
          arch.rotation.z = Math.sin(idx + sim.elapsed * 1.5) * 0.12;
        });
      }
    }

    // Update Rival AI Racers (and trigger fire/spin in Hellspace!)
    if (rivalsRef.current) {
      rivalsRef.current.children.forEach((rivalGroup, idx) => {
        const r = rivals[idx];
        if (!r) return;
        const z = r.baseZ + Math.sin(sim.elapsed * 0.9 + r.phase) * 6;
        const cx = tunnelOffsetAtZ(z, sim.distance * 0.05);
        rivalGroup.position.x =
          cx + r.lane + Math.sin(sim.elapsed * 1.4 + r.phase) * 0.8;
        rivalGroup.position.y =
          -0.2 + Math.cos(sim.elapsed * 2.2 + r.phase) * 0.35;
        rivalGroup.position.z = z;

        if (inHell) {
          rivalGroup.rotation.z += delta * (idx % 2 === 0 ? 2.4 : -2.1);
          rivalGroup.rotation.x = Math.sin(sim.elapsed * 5 + idx) * 0.25;
        } else {
          rivalGroup.rotation.z = Math.sin(sim.elapsed * 1.4 + r.phase) * -0.25;
          rivalGroup.rotation.x = 0;
        }

        // Toggle fire plume child visibility
        const flameObj = rivalGroup.getObjectByName('HellFirePlume');
        if (flameObj) {
          flameObj.visible = inHell;
          if (inHell) {
            flameObj.scale.setScalar(0.9 + Math.sin(sim.elapsed * 22 + idx) * 0.28);
          }
        }
      });
    }

    // Phase Escape Window at 92%..100%
    if (escapePortalRef.current) {
      escapePortalRef.current.visible = sim.progress >= 88;
      if (sim.progress >= 88) {
        const t = (sim.progress - 88) / 12;
        escapePortalRef.current.position.z = THREE.MathUtils.lerp(-90, -2, t);
        escapePortalRef.current.rotation.z += delta * 2.5;
      }
    }

    if (sim.progress >= 100) {
      sim.finished = true;
    }

    // Throttle React HUD updates (~15Hz)
    if (sim.elapsed - sim.lastEmit > 0.065 || sim.finished) {
      sim.lastEmit = sim.elapsed;
      const aheadCount = rivals.filter(
        (r) => r.baseZ + Math.sin(sim.elapsed * 0.9 + r.phase) * 6 < -4
      ).length;
      onTelemetry({
        progress: sim.progress,
        speed: Math.round(sim.speed),
        shield: Math.round(sim.shield),
        position: Math.min(5, 1 + aheadCount),
        inHellspace: inHell,
        outOfBounds,
        finished: sim.finished,
        elapsed: sim.elapsed,
        peakSpeed: sim.peakSpeed,
      });
    }
  });

  const inHell = simRef.current.progress >= 72;

  return (
    <>
      <color attach="background" args={[inHell ? '#160303' : '#03060d']} />
      <fog attach="fog" args={[inHell ? '#2b0604' : '#03060d', 18, 95]} />
      <ambientLight intensity={inHell ? 0.65 : 0.75} />
      <directionalLight
        position={[4, 8, 6]}
        intensity={2.4}
        color={inHell ? '#ff5500' : '#ffffff'}
      />
      <directionalLight
        position={[-6, 3, -10]}
        intensity={1.8}
        color={inHell ? '#ff0022' : '#00f0ff'}
      />

      <Stars radius={60} depth={40} count={1800} factor={3} saturation={0} fade />

      {/* Alpha Centauri Twin Suns in Distance */}
      <group position={[4, 6, -90]}>
        <mesh>
          <sphereGeometry args={[2.4, 24, 24]} />
          <meshBasicMaterial color={inHell ? '#ff3300' : '#fff7d6'} />
        </mesh>
        <mesh position={[-4.5, -1.5, -4]}>
          <sphereGeometry args={[1.4, 20, 20]} />
          <meshBasicMaterial color={inHell ? '#c8001a' : '#ffaa44'} />
        </mesh>
      </group>

      {/* Projected Wireframe Energy Tunnel Rings */}
      <group ref={ringsRef}>
        {ringIndices.map((idx) => (
          <group key={idx}>
            <mesh rotation={[0, 0, 0]}>
              <torusGeometry args={[4.4, 0.06, 6, 8]} />
              <meshBasicMaterial
                color={
                  inHell
                    ? idx % 2 === 0
                      ? '#ff3300'
                      : '#ff9900'
                    : idx % 3 === 0
                    ? '#e8ff00'
                    : '#00f0ff'
                }
                wireframe={inHell}
              />
            </mesh>
            {/* Glowing Track Speed Chevron Strip on Floor */}
            <mesh position={[0, -2.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[4.8, 1.4]} />
              <meshBasicMaterial
                color={
                  inHell
                    ? '#ff2200'
                    : idx % 2 === 0
                    ? '#00f0ff'
                    : '#e8ff00'
                }
                transparent
                opacity={0.22}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Event Horizon Gothic Cathedral Arches & Gravity Rings (Hellspace Breakout) */}
      <group ref={gothicRef} visible={false}>
        {gothicIndices.map((idx) => (
          <group key={idx}>
            <mesh position={[-6.2, 1.5, 0]}>
              <boxGeometry args={[1.1, 12, 1.1]} />
              <meshStandardMaterial color="#1f1412" metalness={0.85} roughness={0.45} />
            </mesh>
            <mesh position={[6.2, 1.5, 0]}>
              <boxGeometry args={[1.1, 12, 1.1]} />
              <meshStandardMaterial color="#1f1412" metalness={0.85} roughness={0.45} />
            </mesh>
            <mesh position={[0, 6.8, 0]} rotation={[0, 0, Math.PI / 4]}>
              <torusGeometry args={[6.4, 0.28, 6, 4]} />
              <meshStandardMaterial
                color="#331814"
                emissive="#ff3b00"
                emissiveIntensity={0.8}
                metalness={0.9}
                roughness={0.4}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Phase Escape Window Portal */}
      <group ref={escapePortalRef} visible={false} position={[0, 0.2, -90]}>
        <mesh>
          <torusGeometry args={[4.2, 0.35, 16, 48]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh>
          <circleGeometry args={[3.9, 32]} />
          <meshBasicMaterial color="#ffe899" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Rival AI Racers (Catching Fire in Hellspace!) */}
      <group ref={rivalsRef}>
        {rivals.map((r, idx) => (
          <group key={idx}>
            <Suspense fallback={null}>
              <ShipPreviewMesh
                modelUrl={r.ship.modelUrl}
                livery={r.livery}
                ringSpeed={inHell ? 8 : 2.5}
                hover={false}
                scale={0.62}
              />
            </Suspense>
            {/* Hellspace Burning Plume */}
            <group name="HellFirePlume" visible={false} position={[0, 0.2, 0.8]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.75, 3.2, 12]} />
                <meshBasicMaterial color="#ff4500" transparent opacity={0.78} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.25, 0.3]}>
                <coneGeometry args={[0.45, 2.2, 10]} />
                <meshBasicMaterial color="#ffcc00" transparent opacity={0.85} />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* Player Ship */}
      <group ref={playerGroupRef} position={[0, -0.45, 0]}>
        <Suspense fallback={null}>
          <ShipPreviewMesh
            modelUrl={selectedShip.modelUrl}
            livery={selectedLivery}
            ringSpeed={inputRef.current.boost ? 9 : 3.5}
            hover={false}
            scale={0.66}
          />
        </Suspense>
      </group>
    </>
  );
};

export const SpaceTunnelGame: React.FC<SpaceTunnelGameProps> = ({
  selectedShip,
  selectedLivery,
  onClose,
}) => {
  const inputRef = useRef<InputState>({ left: false, right: false, boost: false });
  const skipHellRef = useRef(false);
  const [restartTick, setRestartTick] = useState(0);
  const [telemetry, setTelemetry] = useState<TelemetryState>({
    progress: 0,
    speed: 840,
    shield: 100,
    position: 3,
    inHellspace: false,
    outOfBounds: false,
    finished: false,
    elapsed: 0,
    peakSpeed: 840,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = true;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (!inputRef.current.boost) raveAudio.playBoostPad();
        inputRef.current.boost = true;
      }
      if (e.key === 'Escape') onClose();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        inputRef.current.boost = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onClose]);

  const handleRestart = () => {
    setRestartTick((t) => t + 1);
    setTelemetry({
      progress: 0,
      speed: 840,
      shield: 100,
      position: 3,
      inHellspace: false,
      outOfBounds: false,
      finished: false,
      elapsed: 0,
      peakSpeed: 840,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black text-white">
      <Canvas camera={{ position: [0, 1.35, 5.4], fov: 62 }} dpr={[1, 2]}>
        <GameWorld
          selectedShip={selectedShip}
          selectedLivery={selectedLivery}
          inputRef={inputRef}
          skipHellRef={skipHellRef}
          restartTick={restartTick}
          onTelemetry={setTelemetry}
        />
      </Canvas>

      {/* CRT Visor Scanlines */}
      <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-35" />

      {/* Top Race HUD */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-3">
        <div className="border border-white/25 bg-black/75 px-4 py-2 font-mono text-xs backdrop-blur-md">
          <div className="text-[10px] tracking-widest text-white/60">
            {selectedShip.name} // {selectedLivery.name.split(' // ')[0]}
          </div>
          <div className="mt-0.5 flex items-center gap-4 tabular-nums">
            <span className="font-display text-lg font-black text-[#E8FF00]">
              POS {telemetry.position}/5
            </span>
            <span className="text-[#00F0FF]">
              DIST {Math.round(telemetry.progress)}%
            </span>
          </div>
        </div>

        {/* Hellspace Status Banner */}
        <div
          className={`border px-4 py-2 font-mono text-xs backdrop-blur-md ${
            telemetry.inHellspace
              ? 'border-[#FF6B00] bg-[#C8001A]/40 text-[#FF6B00]'
              : 'border-[#00F0FF]/50 bg-black/75 text-[#00F0FF]'
          }`}
        >
          {telemetry.inHellspace ? (
            <span className="flex items-center gap-2 font-bold">
              <Flame className="h-4 w-4 animate-pulse" />
              HELLSPACE BREACH — THREAD PHASE WINDOW!
            </span>
          ) : (
            <span>PROJECTED SPACE STREAM // HOLD INSIDE TUNNEL</span>
          )}
        </div>

        {/* Interactive HUD Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          {!telemetry.inHellspace && !telemetry.finished && (
            <button
              type="button"
              onClick={() => {
                skipHellRef.current = true;
              }}
              className="flex items-center gap-1.5 border border-[#FF6B00] bg-[#C8001A]/35 px-3 py-2 font-mono text-[11px] font-bold text-[#FF6B00] hover:bg-[#FF6B00] hover:text-black"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>SKIP TO HELLSPACE BREACH</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 border border-white/30 bg-black/80 px-3 py-2 font-mono text-xs text-white hover:border-white"
          >
            <X className="h-4 w-4" />
            <span>EXIT</span>
          </button>
        </div>
      </div>

      {/* Out of Bounds Warning */}
      {telemetry.outOfBounds && !telemetry.finished && (
        <div className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 border-2 border-[#FF2A2A] bg-[#FF2A2A]/25 px-5 py-2 font-display text-sm font-black tracking-widest text-[#FF2A2A]">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 animate-ping" />
            OUTSIDE STREAM BOUNDARY — RETURN TO COURSE
          </span>
        </div>
      )}

      {/* Bottom Speed & Shield Telemetry + Touch Controls */}
      <div className="pointer-events-none absolute bottom-5 left-4 right-4 flex items-end justify-between gap-4">
        <div className="border border-white/25 bg-black/80 p-3 font-mono backdrop-blur-md">
          <div className="text-[10px] text-white/60">VELOCITY</div>
          <div className="font-display text-2xl font-black tabular-nums text-[#E8FF00]">
            {telemetry.speed} <span className="text-xs">KM/H</span>
          </div>
          <div className="mt-1 text-[10px] text-white/60">
            STEER: A / D or ← / → · BOOST: SPACE
          </div>
        </div>

        {/* On-Screen Touch Buttons for Mobile / Mouse */}
        <div className="pointer-events-auto flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onPointerDown={() => (inputRef.current.left = true)}
            onPointerUp={() => (inputRef.current.left = false)}
            onPointerLeave={() => (inputRef.current.left = false)}
            className="border border-white/30 bg-black/80 px-4 py-3 font-mono text-sm font-bold"
          >
            ←
          </button>
          <button
            type="button"
            onPointerDown={() => (inputRef.current.boost = true)}
            onPointerUp={() => (inputRef.current.boost = false)}
            onPointerLeave={() => (inputRef.current.boost = false)}
            className="border border-[#E8FF00] bg-[#E8FF00]/20 px-4 py-3 font-mono text-xs font-bold text-[#E8FF00]"
          >
            <Zap className="h-4 w-4" />
          </button>
          <button
            type="button"
            onPointerDown={() => (inputRef.current.right = true)}
            onPointerUp={() => (inputRef.current.right = false)}
            onPointerLeave={() => (inputRef.current.right = false)}
            className="border border-white/30 bg-black/80 px-4 py-3 font-mono text-sm font-bold"
          >
            →
          </button>
        </div>

        <div className="w-48 border border-white/25 bg-black/80 p-3 font-mono backdrop-blur-md">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 text-[#00F0FF]">
              <Shield className="h-3 w-3" /> SHIELD
            </span>
            <span className="tabular-nums font-bold">{telemetry.shield}%</span>
          </div>
          <div className="mt-1.5 h-2.5 w-full bg-white/10">
            <div
              className="h-full transition-all"
              style={{
                width: `${telemetry.shield}%`,
                backgroundColor: telemetry.shield < 35 ? '#FF2A2A' : '#00F0FF',
              }}
            />
          </div>
        </div>
      </div>

      {/* Finish Debrief Modal */}
      {telemetry.finished && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="w-full max-w-md border-2 border-[#E8FF00] bg-[#0A0D12] p-6">
            <div className="font-mono text-xs tracking-widest text-[#00F0FF]">
              PHASE ESCAPE WINDOW CLEARED
            </div>
            <h2 className="mt-1 font-display text-2xl font-black text-white">
              ALPHA CENTAURI ARRIVAL
            </h2>
            <p className="mt-2 font-sans text-xs text-white/75">
              Survived the Gravity-Fold Breach and re-entered Realspace with{' '}
              <span className="font-bold text-[#E8FF00]">{selectedShip.name}</span>.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 border-y border-white/15 py-4 font-mono text-xs">
              <div>
                <div className="text-[10px] text-white/50">FINAL POSITION</div>
                <div className="text-lg font-bold text-[#E8FF00]">
                  P{telemetry.position} / 5
                </div>
              </div>
              <div>
                <div className="text-[10px] text-white/50">RUN TIME</div>
                <div className="text-lg font-bold text-white">
                  {telemetry.elapsed.toFixed(1)}s
                </div>
              </div>
              <div>
                <div className="text-[10px] text-white/50">PEAK VELOCITY</div>
                <div className="text-lg font-bold text-[#00F0FF]">
                  {telemetry.peakSpeed} KM/H
                </div>
              </div>
              <div>
                <div className="text-[10px] text-white/50">SHIELD INTEGRITY</div>
                <div className="text-lg font-bold text-white">{telemetry.shield}%</div>
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="flex flex-1 items-center justify-center gap-2 bg-[#E8FF00] py-3 font-display text-xs font-black text-black"
              >
                <RotateCcw className="h-4 w-4" />
                <span>RACE AGAIN</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-white/30 py-3 font-mono text-xs font-bold text-white hover:border-white"
              >
                RETURN TO HANGAR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

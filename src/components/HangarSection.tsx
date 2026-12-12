import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Stars } from '@react-three/drei';
import {
  Crosshair,
  FileCode2,
  Play,
  RotateCw,
  Shield,
  User,
  X,
} from 'lucide-react';
import {
  DimensionMode,
  SHIPS,
  ShipSpec,
  TEAM_LIVERIES,
  TeamLivery,
} from '../data/gameData';
import { ShipPreviewMesh } from './ShipPreviewMesh';
import { TeamBrandSheet } from './TeamBrandSheet';

interface HangarSectionProps {
  dimension: DimensionMode;
  selectedShip: ShipSpec;
  onSelectShip: (ship: ShipSpec) => void;
  selectedLivery: TeamLivery;
  onSelectLivery: (livery: TeamLivery) => void;
  onLaunchGame: () => void;
}

const TeamEmblem: React.FC<{ id: string; color: string }> = ({ id, color }) => {
  if (id === 'ag-sys') {
    return (
      <svg viewBox="0 0 32 32" className="h-6 w-6">
        <polygon points="4,26 16,4 28,26 21,26 16,15 11,26" fill={color} />
      </svg>
    );
  }
  if (id === 'qirex') {
    return (
      <svg viewBox="0 0 32 32" className="h-6 w-6">
        <rect x="4" y="4" width="24" height="24" fill="none" stroke={color} strokeWidth="3" />
        <polygon points="10,10 22,10 16,23" fill={color} />
      </svg>
    );
  }
  if (id === 'feisar') {
    return (
      <svg viewBox="0 0 32 32" className="h-6 w-6">
        <path d="M4 16 L16 5 L28 16 L16 27 Z" fill="none" stroke={color} strokeWidth="3" />
        <circle cx="16" cy="16" r="4.5" fill={color} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-6 w-6">
      <circle cx="16" cy="16" r="11" fill="none" stroke={color} strokeWidth="2.5" />
      <circle cx="16" cy="16" r="5" fill={color} />
      <line x1="2" y1="16" x2="30" y2="16" stroke={color} strokeWidth="2" />
    </svg>
  );
};

export const HangarSection: React.FC<HangarSectionProps> = ({
  dimension,
  selectedShip,
  onSelectShip,
  selectedLivery,
  onSelectLivery,
  onLaunchGame,
}) => {
  const [brandOpen, setBrandOpen] = useState(false);
  const brandDialogRef = useRef<HTMLDialogElement | null>(null);
  const isHell = dimension === 'hellspace';

  useEffect(() => {
    const dialog = brandDialogRef.current;
    if (!dialog) return;
    if (brandOpen && !dialog.open) {
      dialog.showModal();
    } else if (!brandOpen && dialog.open) {
      dialog.close();
    }
  }, [brandOpen]);

  const statEntries = [
    { label: 'TOP SPEED', val: selectedShip.stats.speed },
    { label: 'THRUST', val: selectedShip.stats.thrust },
    { label: 'HANDLING', val: selectedShip.stats.handling },
    { label: 'SHIELD', val: selectedShip.stats.shield },
    { label: 'RIFT STABILITY', val: selectedShip.stats.riftStability },
  ];

  return (
    <section
      id="hangar"
      className="swiss-grid relative border-b border-white/15 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs tracking-[0.25em] text-[var(--secondary)]">
              01 // F7200 FLEET &amp; LIVERY CONFIGURATOR
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase text-white sm:text-4xl">
              THE HANGAR — CRAFT &amp; TEAMS
            </h2>
          </div>

          {/* Craft Selector Tabs */}
          <div className="flex flex-wrap gap-2">
            {SHIPS.map((ship, idx) => {
              const active = ship.id === selectedShip.id;
              return (
                <button
                  key={ship.id}
                  type="button"
                  onClick={() => onSelectShip(ship)}
                  className={`border px-4 py-2 font-display text-xs font-bold tracking-widest transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-black'
                      : 'border-white/20 bg-black/60 text-white/75 hover:border-white/50 hover:text-white'
                  }`}
                >
                  0{idx + 1} // {ship.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 3D Viewport + Telemetry Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Live 3D Three.js Turntable */}
          <div className="relative overflow-hidden border border-white/20 bg-[#07090D] lg:col-span-7">
            <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 border border-white/20 bg-black/75 px-3 py-1 font-mono text-[11px] text-[var(--secondary)]">
              <Crosshair className="h-3.5 w-3.5" />
              <span>3D GLB LIVE VIEWPORT // DRAG TO ORBIT</span>
            </div>
            <div className="pointer-events-none absolute top-4 right-4 z-10 hidden items-center gap-1.5 border border-white/20 bg-black/75 px-3 py-1 font-mono text-[11px] text-white/75 sm:flex">
              <RotateCw className="h-3 w-3 animate-spin" />
              <span>GRAVITY RING: {isHell ? 'OVERDRIVE' : 'NOMINAL'}</span>
            </div>

            <div className="h-[380px] w-full sm:h-[480px]">
              <Canvas camera={{ position: [4.2, 2.3, 4.4], fov: 40 }} dpr={[1, 2]}>
                <color attach="background" args={[isHell ? '#0c0404' : '#07090d']} />
                <fog attach="fog" args={[isHell ? '#160404' : '#07090d', 8, 22]} />
                <ambientLight intensity={0.65} />
                <directionalLight
                  position={[5, 6, 5]}
                  intensity={2.4}
                  color={isHell ? '#ff9966' : '#ffffff'}
                />
                <directionalLight
                  position={[-5, 3, -4]}
                  intensity={1.5}
                  color={isHell ? '#c8001a' : '#00f0ff'}
                />
                <pointLight
                  position={[0, -1, -4]}
                  intensity={2.2}
                  color={selectedLivery.thrusterGlow}
                />
                <Stars
                  radius={20}
                  depth={25}
                  count={900}
                  factor={2.5}
                  saturation={0}
                  fade
                />
                <Suspense fallback={null}>
                  <ShipPreviewMesh
                    modelUrl={selectedShip.modelUrl}
                    livery={selectedLivery}
                    ringSpeed={isHell ? 6.5 : 1.8}
                    scale={1.05}
                    rotation={[0, -0.5, 0]}
                  />
                  <ContactShadows
                    position={[0, -0.7, 0]}
                    opacity={0.55}
                    scale={8}
                    blur={2.4}
                    far={4}
                  />
                </Suspense>
                <gridHelper
                  args={[
                    14,
                    14,
                    isHell ? '#c8001a' : '#00f0ff',
                    isHell ? '#2a0909' : '#131d2b',
                  ]}
                  position={[0, -0.71, 0]}
                />
                <OrbitControls
                  enablePan={false}
                  minDistance={3.2}
                  maxDistance={9}
                  autoRotate
                  autoRotateSpeed={0.8}
                />
              </Canvas>
            </div>

            {/* Bottom Concept & Brand Identity Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-black/80 px-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src={selectedShip.conceptUrl}
                  alt={selectedShip.name}
                  className="h-12 w-20 border border-white/20 object-cover"
                />
                <div>
                  <div className="font-mono text-[10px] tracking-widest text-[var(--muted)]">
                    CHASSIS DESIGNATION
                  </div>
                  <div className="font-display text-sm font-bold text-white">
                    {selectedShip.name} — {selectedShip.classification}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBrandOpen(true)}
                className="flex items-center gap-1.5 border border-white/25 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-black"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>INSPECT TEAM BRAND SHEET</span>
              </button>
            </div>
          </div>

          {/* Right 5 Cols: Team Liveries, Pilot Portrait Dossier & Telemetry */}
          <div className="flex flex-col justify-between gap-5 border border-white/20 bg-[var(--surface-elevated)] p-5 lg:col-span-5">
            {/* Team Livery Selector */}
            <div>
              <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] tracking-widest text-[var(--secondary)]">
                <span>SELECT TEAM LIVERY &amp; EMBLEM</span>
                <span>{selectedLivery.code} // ACTIVE</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {TEAM_LIVERIES.map((team) => {
                  const isActive = team.id === selectedLivery.id;
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => onSelectLivery(team)}
                      className={`flex items-center gap-2.5 border p-2.5 text-left transition ${
                        isActive
                          ? 'border-[var(--accent)] bg-white/10'
                          : 'border-white/15 bg-black/40 hover:border-white/40'
                      }`}
                    >
                      <TeamEmblem id={team.id} color={team.badgeColor} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-mono text-[11px] font-bold text-white">
                          {team.name.split(' // ')[0]}
                        </div>
                        <div className="mt-1 flex items-center gap-1">
                          <span
                            className="h-2.5 w-4 border border-white/25"
                            style={{ backgroundColor: team.hullPrimary }}
                          />
                          <span
                            className="h-2.5 w-4 border border-white/25"
                            style={{ backgroundColor: team.hullAccent }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: team.thrusterGlow }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pilot Dossier with Hi-Res Portrait */}
            <div className="border border-white/15 bg-black/45 p-4">
              <div className="flex gap-3.5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden border border-white/25 bg-[#0A0D12]">
                  {selectedShip.pilotImageUrl ? (
                    <img
                      src={selectedShip.pilotImageUrl}
                      alt={selectedShip.pilotName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-white/5 to-black text-center">
                      <User className="h-7 w-7 text-[var(--accent)]" />
                      <span className="mt-1 font-mono text-[8px] tracking-widest text-white/60">
                        {selectedShip.callsign}
                      </span>
                    </div>
                  )}
                  <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-35" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate font-mono text-xs font-bold text-[var(--accent)]">
                      PILOT // {selectedShip.pilotName}
                    </div>
                    <span className="shrink-0 border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-white/80">
                      {selectedShip.callsign}
                    </span>
                  </div>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-white/75">
                    {selectedShip.pilotBio}
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-white/10 pt-2 font-mono text-[11px] text-[var(--muted)]">
                {selectedShip.notes}
              </p>
            </div>

            {/* Telemetry Bars */}
            <div className="space-y-2.5">
              {statEntries.map((stat) => (
                <div key={stat.label}>
                  <div className="mb-1 flex justify-between font-mono text-[11px] tabular-nums">
                    <span className="text-white/75">{stat.label}</span>
                    <span className="font-bold text-[var(--accent)]">{stat.val}</span>
                  </div>
                  <div className="h-2 w-full bg-black/70">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${stat.val}%`,
                        backgroundColor:
                          stat.label === 'RIFT STABILITY'
                            ? 'var(--secondary)'
                            : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Launch With This Craft */}
            <button
              type="button"
              onClick={onLaunchGame}
              className="flex w-full items-center justify-center gap-2 bg-[var(--accent)] py-3.5 font-display text-xs font-black tracking-widest text-black transition hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>PILOT {selectedShip.name} IN SPACE TUNNEL</span>
              <Shield className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Team Brand Identity & Concept Inspection Modal */}
      <dialog
        ref={brandDialogRef}
        onClose={() => setBrandOpen(false)}
        className="w-full max-w-4xl border-2 border-[var(--accent)] bg-[#0A0D12] p-6 text-white backdrop:bg-black/85"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="font-mono text-xs tracking-widest text-[var(--accent)]">
            DESIGNERS REPUBLIC ARCHIVE // CONSTRUCTOR BRANDING &amp; CONCEPT
          </div>
          <button
            type="button"
            onClick={() => setBrandOpen(false)}
            className="border border-white/25 p-1.5 text-white/70 hover:text-white"
            aria-label="Close brand sheet modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div className="border border-white/20 bg-black p-2">
              <img
                src={selectedLivery.brandPosterUrl}
                alt={`${selectedLivery.name} Identity Poster`}
                className="aspect-video w-full object-cover"
              />
            </div>
            <TeamBrandSheet livery={selectedLivery} />
          </div>
          <div className="flex flex-col justify-between border border-white/20 bg-black p-4">
            <img
              src={selectedShip.conceptUrl}
              alt={selectedShip.name}
              className="aspect-video w-full object-cover"
            />
            <div className="mt-4 font-mono text-xs">
              <div className="text-[10px] tracking-widest text-white/50">
                HI-RES CONCEPT RENDER // {selectedShip.name}
              </div>
              <p className="mt-1 text-white/80">{selectedShip.notes}</p>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
};

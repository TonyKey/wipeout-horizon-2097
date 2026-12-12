import React, { useState } from 'react';
import { Radio, Tv, AlertTriangle } from 'lucide-react';
import { DimensionMode } from '../data/gameData';

interface BroadcastSectionProps {
  dimension: DimensionMode;
}

const CHANNELS = [
  {
    id: 'ch1',
    code: 'CH-01 // REALSPACE FEED',
    title: 'ALPHA CENTAURI STREAM — SECTOR 02 CAPTURE',
    stamp: 'REC ● 00:42:18:09 // 924 KM/H',
    image: '/concepts/environments/realspace-tunnel.png',
    caption:
      'Projected quantum energy corridor suspended between Sol Relay and Oort Gate. Stay inside the wireframe containment grid to avoid hull shear.',
  },
  {
    id: 'ch2',
    code: 'CH-02 // BLACK-BOX BREACH',
    title: 'GRAVITY-FOLD COLLAPSE — EVENT HORIZON RIFT',
    stamp: 'ERR ● SIGNAL CORRUPTED // HULL FIRE',
    image: '/concepts/environments/hellspace-breakout.png',
    caption:
      'Recovered black-box telemetry from Flight 09. Tunnel walls shatter into oxidized Gothic architecture; rival craft burn while homing on the Phase Escape Window.',
  },
  {
    id: 'ch3',
    code: 'CH-03 // ARCHIVE KEY ART',
    title: 'PSYGNOSIS × tDR 1997 LAUNCH CAMPAIGN',
    stamp: 'ARCHIVE // MASTER PRINT ′97',
    image: '/concepts/keyart-logo-horizon97.png',
    caption:
      'Original promotional print frame pairing neo-Tokyo/European anti-gravity silhouettes with the nine-ring Gravity Drive portal.',
  },
];

export const BroadcastSection: React.FC<BroadcastSectionProps> = ({ dimension }) => {
  const [activeIdx, setActiveIdx] = useState(dimension === 'hellspace' ? 1 : 0);
  const active = CHANNELS[activeIdx];

  return (
    <section
      id="broadcast"
      className="relative border-b border-white/15 bg-[var(--surface-elevated)] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs tracking-[0.25em] text-[var(--secondary)]">
              03 // BLACK-BOX TELEMETRY ARCHIVE
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase text-white sm:text-4xl">
              GAMEPLAY &amp; BROADCAST FEED
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {CHANNELS.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveIdx(i)}
                className={`border px-3 py-1.5 font-mono text-xs tracking-wider transition ${
                  activeIdx === i
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-black font-bold'
                    : 'border-white/20 bg-black/50 text-white/70 hover:border-white/50 hover:text-white'
                }`}
              >
                {ch.code}
              </button>
            ))}
          </div>
        </div>

        {/* CRT Visor Frame */}
        <div className="relative overflow-hidden border-2 border-white/20 bg-black">
          <div className="relative aspect-video w-full overflow-hidden">
            <img
              src={active.image}
              alt={active.title}
              className="h-full w-full object-cover transition-all duration-500"
            />
            <div className="crt-scanlines absolute inset-0 opacity-45" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/50" />

            {/* Top HUD Stamp */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-xs">
              <span className="flex items-center gap-2 border border-white/20 bg-black/75 px-3 py-1 text-[var(--accent)]">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                {active.stamp}
              </span>
              <span className="hidden items-center gap-1.5 border border-white/20 bg-black/75 px-3 py-1 text-white/75 sm:flex">
                <Tv className="h-3.5 w-3.5" />
                PSYG-V1 OPTIC // 60FPS STREAM
              </span>
            </div>

            {/* Bottom Caption */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-col justify-between gap-3 border-t border-white/15 bg-black/80 p-4 backdrop-blur-sm sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-sm font-bold tracking-wider text-white sm:text-base">
                  {active.title}
                </h3>
                <p className="mt-1 max-w-2xl font-sans text-xs text-white/75 sm:text-sm">
                  {active.caption}
                </p>
              </div>
              {active.id === 'ch2' && (
                <div className="flex shrink-0 items-center gap-2 border border-[#FF6B00]/50 bg-[#C8001A]/20 px-3 py-2 font-mono text-[11px] text-[#FF6B00]">
                  <AlertTriangle className="h-4 w-4" />
                  <span>PHASE ESCAPE REQUIRED</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

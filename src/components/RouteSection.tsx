import React, { useState } from 'react';
import { AlertOctagon, Compass, Play, Sparkles } from 'lucide-react';
import {
  DimensionMode,
  ShipSpec,
  STAR_ROUTE,
  TeamLivery,
} from '../data/gameData';

interface RouteSectionProps {
  dimension: DimensionMode;
  selectedShip: ShipSpec;
  selectedLivery: TeamLivery;
  onLaunchGame: () => void;
}

export const RouteSection: React.FC<RouteSectionProps> = ({
  dimension,
  selectedShip,
  selectedLivery,
  onLaunchGame,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState(STAR_ROUTE[2].id);
  const activeNode =
    STAR_ROUTE.find((n) => n.id === selectedNodeId) || STAR_ROUTE[0];
  const isBreachNode = activeNode.riftProbability >= 90 || dimension === 'hellspace';

  return (
    <section
      id="route"
      className="relative border-b border-white/15 bg-[var(--surface)] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs tracking-[0.25em] text-[var(--secondary)]">
              02 // ALPHA CENTAURI NAVIGATION &amp; PLAYABLE SLICE
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase text-white sm:text-4xl">
              SPACE-TUNNEL &amp; HELLSPACE BREAKOUT
            </h2>
          </div>

          <button
            type="button"
            onClick={onLaunchGame}
            className="flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-display text-xs font-black tracking-widest text-black transition hover:brightness-110"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>ENTER PROJECTED STREAM (PLAYABLE)</span>
          </button>
        </div>

        {/* 4-Node Interactive Star Route */}
        <div className="grid gap-4 md:grid-cols-4">
          {STAR_ROUTE.map((node) => {
            const active = node.id === activeNode.id;
            const highRisk = node.riftProbability >= 90;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`flex flex-col justify-between border p-4 text-left transition ${
                  active
                    ? highRisk
                      ? 'border-[#FF6B00] bg-[#C8001A]/20'
                      : 'border-[var(--accent)] bg-white/10'
                    : 'border-white/15 bg-[var(--surface-elevated)] hover:border-white/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[var(--muted)]">{node.index}</span>
                    <span
                      className={
                        highRisk ? 'font-bold text-[#FF6B00]' : 'text-[var(--secondary)]'
                      }
                    >
                      RIFT {node.riftProbability}%
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold tracking-wider text-white">
                    {node.name}
                  </h3>
                  <div className="mt-1 font-mono text-[10px] text-[var(--muted)]">
                    {node.sector}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px]">
                  <span className="text-white/70">WINDOW: {node.phaseWindowSec}</span>
                  <span className={highRisk ? 'text-[#FF6B00]' : 'text-[var(--accent)]'}>
                    {node.status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Node Details + Tunnel vs Breakout Visual Comparison */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between border border-white/20 bg-[var(--surface-elevated)] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
                {isBreachNode ? (
                  <AlertOctagon className="h-4 w-4 text-[#FF6B00]" />
                ) : (
                  <Compass className="h-4 w-4" />
                )}
                <span>WAYPOINT TELEMETRY // {activeNode.name}</span>
              </div>
              <p className="mt-3 font-sans text-sm leading-relaxed text-white/80">
                {activeNode.description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 font-mono text-xs">
                <div>
                  <div className="text-[10px] text-[var(--muted)]">LOCKED CRAFT</div>
                  <div className="mt-0.5 font-bold text-white">{selectedShip.name}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--muted)]">TEAM LIVERY</div>
                  <div className="mt-0.5 font-bold text-[var(--accent)]">
                    {selectedLivery.name.split(' // ')[0]}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--muted)]">CONTROLS</div>
                  <div className="mt-0.5 text-white/80">A / D or ← / → + SPACE</div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--muted)]">SEGMENT LENGTH</div>
                  <div className="mt-0.5 text-white/80">~75s + BREACH FINALE</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLaunchGame}
              className="mt-6 flex w-full items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)]/15 py-3.5 font-display text-xs font-bold tracking-widest text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-black"
            >
              <Sparkles className="h-4 w-4" />
              <span>START REALSPACE → HELLSPACE RUN</span>
            </button>
          </div>

          {/* Dual Concept Preview Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="group relative overflow-hidden border border-[#00F0FF]/40 bg-black">
              <img
                src="/concepts/environments/realspace-tunnel.png"
                alt="Realspace Projected Tunnel"
                className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <div className="font-mono text-[10px] tracking-widest text-[#00F0FF]">
                  PHASE 01 // 0% → 72%
                </div>
                <div className="font-display text-sm font-bold text-white">
                  HOLD LINE INSIDE QUANTUM STREAM
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden border border-[#FF6B00]/50 bg-black">
              <img
                src="/concepts/environments/hellspace-breakout.png"
                alt="Hellspace Breakout Climax"
                className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <div className="font-mono text-[10px] tracking-widest text-[#FF6B00]">
                  CLIMAX // 72% → 100%
                </div>
                <div className="font-display text-sm font-bold text-white">
                  HELLSPACE BREAKOUT &amp; BURNING RIVALS
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

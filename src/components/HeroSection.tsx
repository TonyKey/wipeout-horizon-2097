import React from 'react';
import { ChevronDown, Flame, Play, Sparkles } from 'lucide-react';
import { DimensionMode } from '../data/gameData';

interface HeroSectionProps {
  dimension: DimensionMode;
  onToggleDimension: () => void;
  onLaunchGame: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  dimension,
  onToggleDimension,
  onLaunchGame,
}) => {
  const isHell = dimension === 'hellspace';

  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-end overflow-hidden border-b border-white/15 pt-16"
    >
      {/* Hero Key Art Backdrop */}
      <img
        src={
          isHell
            ? '/concepts/environments/hellspace-breakout.png'
            : '/concepts/keyart-logo-horizon97.png'
        }
        alt="wipEout HORIZON 97 Key Art"
        className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
          isHell ? 'scale-105 brightness-90 contrast-125 saturate-150' : 'brightness-90'
        }`}
      />

      {/* Atmospheric Vignette & CRT Grid Overlay */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          isHell
            ? 'bg-gradient-to-t from-[#090404] via-[#1a0505]/55 to-black/40'
            : 'bg-gradient-to-t from-[#0A0D12] via-[#0A0D12]/45 to-black/35'
        }`}
      />
      <div className="crt-scanlines absolute inset-0 opacity-40" />

      {/* Top Corner Telemetry Stamps */}
      <div className="pointer-events-none absolute top-20 left-6 right-6 z-10 flex items-start justify-between font-mono text-[11px] tracking-widest">
        <div className="border border-white/20 bg-black/65 px-3 py-1.5 backdrop-blur-sm">
          <span className="text-[var(--accent)]">SYS.1997</span> // PSYGNOSIS × EVENT HORIZON
        </div>
        <div className="hidden border border-white/20 bg-black/65 px-3 py-1.5 backdrop-blur-sm sm:block">
          {isHell ? (
            <span className="font-gothic text-[#FF6B00]">
              LIBERATE TUTEMET EX INFERIS
            </span>
          ) : (
            <span className="text-[#00F0FF]">FOLD CORRIDOR: 4.37 LY TO ALPHA CENTAURI</span>
          )}
        </div>
      </div>

      {/* Bottom Editorial Launch Panel */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-32 sm:px-6 lg:pb-20">
        <div className="max-w-3xl border-l-4 border-[var(--accent)] bg-black/75 p-6 backdrop-blur-md sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.2em]">
            <span className="bg-[var(--accent)] px-2 py-0.5 font-bold text-black">
              CARTRIDGE EDITION ′97
            </span>
            <span className="border border-white/25 px-2 py-0.5 text-white/80">
              PSYG-V1 OPTIC HARDWARE READY
            </span>
          </div>

          <h1 className="hell-glitch-target font-display text-3xl font-black uppercase tracking-tight text-white sm:text-5xl lg:text-6xl">
            wipE′out″{' '}
            <span className="text-[var(--accent)]">HORIZON ′97</span>
          </h1>

          <p className="mt-4 max-w-2xl font-sans text-sm leading-relaxed text-white/80 sm:text-base">
            F7200 Anti-Gravity Deep-Space League. Choose your asymmetric interceptor,
            hold your line inside the projected quantum tunnel to Alpha Centauri—and
            survive when the Gravity Drive tears open into{' '}
            <span className="font-semibold text-[var(--accent)]">
              Hellspace
            </span>
            .
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onLaunchGame}
              className="flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-display text-xs font-black tracking-widest text-black transition hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>LAUNCH SPACE-TUNNEL SLICE</span>
            </button>

            <a
              href="#broadcast"
              className="flex items-center gap-2 border border-white/30 bg-white/5 px-5 py-3 font-mono text-xs font-bold tracking-widest text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Play className="h-4 w-4" />
              <span>WATCH LAUNCH TRAILER</span>
            </a>

            <a
              href="#hangar"
              className="flex items-center gap-2 border border-white/30 bg-white/5 px-5 py-3 font-mono text-xs font-bold tracking-widest text-white transition hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
            >
              <Sparkles className="h-4 w-4" />
              <span>CUSTOMIZE CRAFT & TEAM</span>
            </a>

            <button
              type="button"
              onClick={onToggleDimension}
              className={`flex items-center gap-2 border px-4 py-3 font-mono text-xs font-bold tracking-widest transition ${
                isHell
                  ? 'border-[#FF6B00] bg-[#C8001A]/30 text-[#FF6B00]'
                  : 'border-white/20 bg-black/60 text-white/80 hover:border-[#FF6B00] hover:text-[#FF6B00]'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>{isHell ? 'RETURN TO REALSPACE' : 'PREVIEW HELLSPACE'}</span>
            </button>
          </div>
        </div>

        <a
          href="#hangar"
          className="mt-8 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-white/60 transition hover:text-[var(--accent)]"
        >
          <ChevronDown className="h-4 w-4 animate-bounce" />
          <span>SCROLL TO 01 // FLEET HANGAR</span>
        </a>
      </div>
    </section>
  );
};

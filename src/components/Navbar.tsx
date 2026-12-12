import React from 'react';
import { Flame, Play, ShieldAlert, Zap } from 'lucide-react';
import { DimensionMode } from '../data/gameData';

interface NavbarProps {
  dimension: DimensionMode;
  onToggleDimension: () => void;
  onLaunchGame: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  dimension,
  onToggleDimension,
  onLaunchGame,
}) => {
  const isHell = dimension === 'hellspace';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/15 bg-[#0A0D12]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
        {/* tDR-Style Brand Mark */}
        <a href="#hero" className="group flex items-center gap-3">
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-black tracking-widest text-white sm:text-base">
              wipE′out″{' '}
              <span
                className={
                  isHell ? 'text-[#FF6B00]' : 'text-[#E8FF00]'
                }
              >
                HORIZON ′97
              </span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--muted)]">
              F7200 // ALPHA CENTAURI LEAGUE
            </span>
          </div>
        </a>

        {/* Navigation Links */}
        <nav className="hidden items-center gap-6 font-mono text-xs tracking-wider md:flex">
          <a href="#hangar" className="text-[var(--muted)] transition hover:text-white">
            01.HANGAR
          </a>
          <a href="#route" className="text-[var(--muted)] transition hover:text-white">
            02.ROUTE
          </a>
          <a href="#broadcast" className="text-[var(--muted)] transition hover:text-white">
            03.BROADCAST
          </a>
          <a href="#hardware" className="text-[var(--muted)] transition hover:text-white">
            04.PSYG-V1
          </a>
        </nav>

        {/* Dimension Toggle + Launch Game */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleDimension}
            className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider transition ${
              isHell
                ? 'border-[#FF6B00] bg-[#C8001A]/30 text-[#FF6B00] shadow-[0_0_16px_rgba(255,107,0,0.45)]'
                : 'border-[#00F0FF]/50 bg-[#00F0FF]/10 text-[#00F0FF] hover:border-[#E8FF00] hover:text-[#E8FF00]'
            }`}
            title="Toggle Realspace vs Hellspace"
          >
            {isHell ? (
              <>
                <Flame className="h-3.5 w-3.5 animate-pulse" />
                <span className="hidden sm:inline">HELLSPACE BREACH</span>
                <span className="sm:hidden">HELL</span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ENGAGE GRAVITY DRIVE</span>
                <span className="sm:hidden">DRIVE</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onLaunchGame}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 font-display text-[11px] font-bold tracking-wider text-black transition ${
              isHell
                ? 'bg-[#FF6B00] hover:bg-[#ff8533]'
                : 'bg-[#E8FF00] hover:bg-[#f2ff4d]'
            }`}
          >
            <Play className="h-3 w-3 fill-current" />
            <span>PLAY RUN</span>
            <Zap className="hidden h-3 w-3 sm:inline" />
          </button>
        </div>
      </div>
    </header>
  );
};

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Pause,
  Play,
  Radio,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DimensionMode } from '../data/gameData';

interface BroadcastSectionProps {
  dimension: DimensionMode;
}

interface BroadcastChannel {
  id: string;
  code: string;
  title: string;
  stamp: string;
  videoUrl?: string;
  imageUrl?: string;
  caption: string;
}

const CHANNELS: BroadcastChannel[] = [
  {
    id: 'ch0',
    code: 'CH-00 // LAUNCH TRAILER ′97',
    title: 'wipE′out″ HORIZON ′97 — OFFICIAL CINEMATIC LAUNCH REEL',
    stamp: 'MASTER REEL ● 24FPS // BLENDER 3D × CONCEPT ART',
    videoUrl: '/media/horizon97-trailer.mp4',
    caption:
      'Official 1997-era cinematic trailer cutting from the Sol Relay quantum stream into the Event Horizon Gravity-Fold breach and PSYG-V1 OPTIC cartridge reveal.',
  },
  {
    id: 'ch1',
    code: 'CH-01 // REALSPACE 3D FEED',
    title: 'AEGIS-01 BLENDER 3D ORBITAL TUNNEL FLYBY',
    stamp: 'REC ● EEVEE 3D PASS // 1280×720',
    videoUrl: '/media/realspace-feed.mp4',
    caption:
      'Clean 3D orbital flyby of the asymmetric AEGIS-01 interceptor threading the glowing cyan/acid-yellow wireframe containment stream.',
  },
  {
    id: 'ch2',
    code: 'CH-02 // HELLSPACE 3D BREACH',
    title: 'VULCAN-IX — EVENT HORIZON RIFT CAPTURE',
    stamp: 'ERR ● SIGNAL CORRUPTED // GRAVITY DRIVE ACTIVE',
    videoUrl: '/media/hellspace-breach.mp4',
    caption:
      'Recovered 3D black-box footage of VULCAN-IX punching past dark Gothic cathedral arches and rotating molten Gravity-Drive rings.',
  },
  {
    id: 'ch3',
    code: 'CH-03 // CONCEPT ARCHIVE',
    title: 'PSYGNOSIS × tDR 1997 KEY ART ARCHIVE',
    stamp: 'ARCHIVE // MASTER PRINT ′97',
    imageUrl: '/concepts/keyart-logo-horizon97.png',
    caption:
      'Original promotional print frame pairing 90s Designers Republic typography with the nine-ring Event Horizon portal.',
  },
];

export const BroadcastSection: React.FC<BroadcastSectionProps> = ({ dimension }) => {
  const [activeIdx, setActiveIdx] = useState(dimension === 'hellspace' ? 2 : 0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const active = CHANNELS[activeIdx];

  const handleSelectChannel = (idx: number) => {
    setActiveIdx(idx);
    setPaused(false);
  };

  const togglePlayPause = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <section
      id="broadcast"
      className="relative border-b border-white/15 bg-[var(--surface-elevated)] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs tracking-[0.25em] text-[var(--secondary)]">
              03 // CINEMATIC LAUNCH TRAILER &amp; 3D BROADCAST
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
                onClick={() => handleSelectChannel(i)}
                className={`border px-3 py-1.5 font-mono text-xs tracking-wider transition ${
                  activeIdx === i
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-black'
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
            {active.videoUrl ? (
              <video
                ref={videoRef}
                key={active.videoUrl}
                src={active.videoUrl}
                autoPlay
                loop
                muted={muted}
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={active.imageUrl}
                alt={active.title}
                className="h-full w-full object-cover transition-all duration-500"
              />
            )}
            <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-35" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/50" />

            {/* Top HUD Stamp & Video Controls */}
            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="flex items-center gap-2 border border-white/20 bg-black/75 px-3 py-1 text-[var(--accent)]">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                {active.stamp}
              </span>

              <div className="flex items-center gap-2">
                {active.videoUrl && (
                  <>
                    <button
                      type="button"
                      onClick={togglePlayPause}
                      className="flex items-center gap-1.5 border border-white/25 bg-black/80 px-3 py-1 text-white hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {paused ? (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>PLAY</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>PAUSE</span>
                        </>
                      )}
                    </button>
                    {active.id === 'ch0' && (
                      <button
                        type="button"
                        onClick={toggleMute}
                        className={`flex items-center gap-1.5 border px-3 py-1 transition ${
                          muted
                            ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-black'
                            : 'border-white/25 bg-black/80 text-white hover:border-white'
                        }`}
                      >
                        {muted ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5" />
                            <span>UNMUTE TRAILER</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>AUDIO ON</span>
                          </>
                        )}
                      </button>
                    )}
                  </>
                )}
                <span className="hidden items-center gap-1.5 border border-white/20 bg-black/75 px-3 py-1 text-white/75 sm:flex">
                  <Tv className="h-3.5 w-3.5" />
                  PSYG-V1 OPTIC
                </span>
              </div>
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
                  <span>HELLSPACE BREACH</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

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
  compareImages?: { before: string; after: string };
  caption: string;
}

const CHANNELS: BroadcastChannel[] = [
  {
    id: 'ch0',
    code: 'CH-00 // CINEMA LAUNCH TRAILER',
    title: 'wipE′out″ HORIZON ′97 — MASTER LAUNCH REEL',
    stamp: 'MASTER REEL ● OMNI 1.2 1080P × LYRIA 3.5 RAVE/DOOM',
    videoUrl: '/media/horizon97-trailer.mp4',
    caption:
      'Master trailer opening on the orbital hangar launch, flashing tDR constructor posters, diving through the Wormhole Gate as Lyria 3.5 shifts from 90s rave into crushing Doom Metal, and snapping the PSYG-V1 cartridge.',
  },
  {
    id: 'ch1',
    code: 'CH-01 // AI WORMHOLE BREACH (1080P)',
    title: 'AEGIS-01 THROUGH EVENT HORIZON GATE → HELLSCAPE',
    stamp: 'GEMINI OMNI 1.2 FLASH // 1920×1080 @ 24FPS',
    videoUrl: '/media/ai-wormhole-breach.mp4',
    caption:
      '1080p keyframe-interpolated sequence transitioning continuously from the cyan space tunnel into the spinning wormhole and out onto the molten Gothic viaduct with burning rival craft.',
  },
  {
    id: 'ch2',
    code: 'CH-02 // AI ORBITAL HANGAR (1080P)',
    title: 'F7200 LAUNCH BAY — FLEET READY FOR IGNITION',
    stamp: 'GEMINI OMNI 1.2 FLASH // 1920×1080 @ 24FPS',
    videoUrl: '/media/ai-hangar-launch.mp4',
    caption:
      '1080p IMAX crane pass gliding through drifting cryogenic mist past AEGIS-01, VULCAN-IX, and AURORA-S on wet steel deck plates.',
  },
  {
    id: 'ch3',
    code: 'CH-03 // BLENDER 3D BREACH PASS',
    title: 'BLENDER EEVEE 3D — WORMHOLE CORRIDOR PASS',
    stamp: 'BLENDER 5.2.2 EEVEE // 120 FRAMES',
    videoUrl: '/media/wormhole-breach-3d.mp4',
    caption:
      'Raw 3D camera pass rendered in Blender 5.2.2 LTS tracking our exported AEGIS-01 mesh straight through the counter-rotating Gravity-Fold rings.',
  },
  {
    id: 'ch4',
    code: 'CH-04 // WORMHOLE KEYFRAME PAIR',
    title: 'NANO BANANA 3 — MATCHED ENTRY & HELLSCAPE FRAMES',
    stamp: '2K PRODUCTION STILLS // OMNI 1.2 SOURCE PAIR',
    compareImages: {
      before: '/concepts/cinematic/wormhole-gate-start.png',
      after: '/concepts/cinematic/wormhole-hellscape-end.png',
    },
    caption:
      'Exact camera-matched 2K keyframes feeding CH-01: Realspace Wormhole Gate approach on the left → Doom-laden Gothic Hellscape course on the right.',
  },
];

export const BroadcastSection: React.FC<BroadcastSectionProps> = ({ dimension }) => {
  const [activeIdx, setActiveIdx] = useState(dimension === 'hellspace' ? 1 : 0);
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
              03 // CINEMA LAUNCH TRAILER &amp; 1080P BROADCAST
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
                className={`border px-3 py-1.5 font-mono text-[11px] tracking-wider transition ${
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
            ) : active.compareImages ? (
              <div className="grid h-full w-full grid-cols-1 sm:grid-cols-2">
                <div className="relative h-full overflow-hidden border-b border-white/20 sm:border-b-0 sm:border-r">
                  <img
                    src={active.compareImages.before}
                    alt="Wormhole Gate Entry Keyframe"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-14 left-4 bg-black/80 px-2.5 py-1 font-mono text-[10px] text-[#00F0FF]">
                    FRAME 01 // WORMHOLE ENTRY
                  </span>
                </div>
                <div className="relative h-full overflow-hidden">
                  <img
                    src={active.compareImages.after}
                    alt="Hellscape Course Breakout Keyframe"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-14 right-4 bg-black/80 px-2.5 py-1 font-mono text-[10px] text-[#FF6B00]">
                    FRAME 02 // HELLSCAPE COURSE
                  </span>
                </div>
              </div>
            ) : (
              <img
                src={active.imageUrl}
                alt={active.title}
                className="h-full w-full object-cover transition-all duration-500"
              />
            )}

            <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-30" />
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
              {(active.id === 'ch1' || active.id === 'ch3') && (
                <div className="flex shrink-0 items-center gap-2 border border-[#FF6B00]/50 bg-[#C8001A]/20 px-3 py-2 font-mono text-[11px] text-[#FF6B00]">
                  <AlertTriangle className="h-4 w-4" />
                  <span>WORMHOLE BREACH</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

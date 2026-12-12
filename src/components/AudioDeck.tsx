import React, { useEffect, useRef, useState } from 'react';
import { Disc3, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { AUDIO_TRACKS } from '../data/gameData';
import { raveAudio } from '../audio/raveAudioEngine';

export const AudioDeck: React.FC = () => {
  const [state, setState] = useState(raveAudio.getState());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return raveAudio.subscribe(() => setState(raveAudio.getState()));
  }, []);

  useEffect(() => {
    let raf = 0;
    const buf = new Uint8Array(new ArrayBuffer(32));

    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const active = raveAudio.getAnalyserData(buf);
          const bars = 16;
          const w = canvas.width / bars;
          for (let i = 0; i < bars; i++) {
            const val = active ? buf[i] / 255 : 0.12;
            const h = Math.max(3, val * canvas.height);
            ctx.fillStyle = state.isPlaying ? '#E8FF00' : 'rgba(255,255,255,0.25)';
            ctx.fillRect(i * w + 1, canvas.height - h, w - 2, h);
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [state.isPlaying]);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/15 bg-[#090C11]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        {/* Track Info */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => raveAudio.togglePlay()}
            className="flex h-9 w-9 items-center justify-center border border-[var(--accent)] bg-[var(--accent)] text-black transition hover:brightness-110"
            aria-label={state.isPlaying ? 'Pause Soundtrack' : 'Play Soundtrack'}
          >
            {state.isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
          </button>

          <div className="flex items-center gap-2">
            <Disc3
              className={`h-4 w-4 text-[var(--secondary)] ${
                state.isPlaying ? 'animate-spin' : ''
              }`}
            />
            <div>
              <div className="font-mono text-xs font-bold tracking-wider text-white">
                TRK.{state.track.index} // {state.track.title}
              </div>
              <div className="font-mono text-[10px] text-[var(--muted)]">
                {state.track.bpm} BPM · {state.track.style}
              </div>
            </div>
          </div>
        </div>

        {/* 4-Track Quick Switcher */}
        <div className="hidden items-center gap-1.5 lg:flex">
          {AUDIO_TRACKS.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => raveAudio.playTrack(idx)}
              className={`border px-2.5 py-1 font-mono text-[10px] tracking-wider transition ${
                state.trackIndex === idx && state.isPlaying
                  ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]'
                  : 'border-white/15 bg-white/5 text-white/60 hover:border-white/40 hover:text-white'
              }`}
            >
              {t.index}·{t.title.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Controls + Visualizer */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => raveAudio.playTrack(state.trackIndex - 1)}
              className="border border-white/15 p-1.5 text-white/70 hover:border-white/40 hover:text-white"
              aria-label="Previous track"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => raveAudio.playTrack(state.trackIndex + 1)}
              className="border border-white/15 p-1.5 text-white/70 hover:border-white/40 hover:text-white"
              aria-label="Next track"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <canvas
            ref={canvasRef}
            width={112}
            height={24}
            className="hidden border border-white/10 bg-black/50 sm:block"
          />

          <div className="hidden items-center gap-1.5 sm:flex">
            <Volume2 className="h-3.5 w-3.5 text-[var(--muted)]" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={state.volume}
              onChange={(e) => raveAudio.setVolume(parseFloat(e.target.value))}
              className="h-1 w-16 accent-[#E8FF00]"
              aria-label="Volume"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

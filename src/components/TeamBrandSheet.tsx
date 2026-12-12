import React from 'react';
import { TeamLivery } from '../data/gameData';

interface TeamBrandSheetProps {
  livery: TeamLivery;
}

export const TeamBrandSheet: React.FC<TeamBrandSheetProps> = ({ livery }) => {
  const isEvent = livery.id === 'event-00';

  return (
    <div
      className="relative overflow-hidden border border-white/25 p-6 font-mono text-white"
      style={{
        backgroundColor: isEvent ? '#120707' : '#0B0E14',
      }}
    >
      {/* Top Swiss Grid Header */}
      <div className="flex items-start justify-between border-b border-white/20 pb-4">
        <div>
          <div className="text-[10px] tracking-[0.28em] text-white/60">
            F7200 CONSTRUCTOR IDENTITY // tDR ARCHIVE ′97
          </div>
          <h3 className="mt-1 font-display text-2xl font-black tracking-wider">
            {livery.name}
          </h3>
          <p className="mt-1 text-xs text-white/75">{livery.tagline}</p>
        </div>

        <div
          className="flex h-14 w-14 items-center justify-center border-2 font-display text-2xl font-black"
          style={{
            borderColor: livery.hullAccent,
            color: livery.hullAccent,
          }}
        >
          {livery.code}
        </div>
      </div>

      {/* Main Crest + Barcode + Technical Typography */}
      <div className="my-6 grid items-center gap-6 sm:grid-cols-12">
        <div
          className="flex aspect-video items-center justify-center border border-white/15 p-6 sm:col-span-5"
          style={{ backgroundColor: livery.hullPrimary }}
        >
          {livery.id === 'ag-sys' && (
            <svg viewBox="0 0 120 80" className="h-24 w-36">
              <polygon points="10,72 52,8 70,8 42,72" fill={livery.hullAccent} />
              <polygon points="56,72 78,24 110,72 86,72 76,50 66,72" fill="#0B0E14" />
              <rect x="10" y="6" width="98" height="4" fill={livery.thrusterGlow} />
            </svg>
          )}
          {livery.id === 'qirex' && (
            <svg viewBox="0 0 120 80" className="h-24 w-36">
              <rect
                x="14"
                y="10"
                width="92"
                height="60"
                fill="none"
                stroke={livery.hullAccent}
                strokeWidth="6"
              />
              <polygon points="34,24 86,24 60,58" fill={livery.hullAccent} />
              <line x1="14" y1="70" x2="106" y2="10" stroke="#0B0E14" strokeWidth="4" />
            </svg>
          )}
          {livery.id === 'feisar' && (
            <svg viewBox="0 0 120 80" className="h-24 w-36">
              <polygon
                points="60,6 112,40 60,74 8,40"
                fill="none"
                stroke={livery.hullAccent}
                strokeWidth="5"
              />
              <circle cx="60" cy="40" r="14" fill={livery.hullAccent} />
              <rect x="18" y="37" width="84" height="6" fill="#0B0E14" />
            </svg>
          )}
          {livery.id === 'event-00' && (
            <svg viewBox="0 0 120 80" className="h-24 w-36">
              <circle
                cx="60"
                cy="40"
                r="28"
                fill="none"
                stroke={livery.hullAccent}
                strokeWidth="4"
              />
              <circle
                cx="60"
                cy="40"
                r="17"
                fill="none"
                stroke={livery.thrusterGlow}
                strokeWidth="2.5"
              />
              <circle cx="60" cy="40" r="8" fill={livery.hullAccent} />
              <line x1="10" y1="40" x2="110" y2="40" stroke={livery.hullAccent} strokeWidth="2.5" />
              <line x1="60" y1="4" x2="60" y2="76" stroke={livery.hullAccent} strokeWidth="2.5" />
            </svg>
          )}
        </div>

        <div className="space-y-3 sm:col-span-7">
          <div className="border-l-2 pl-3" style={{ borderColor: livery.hullAccent }}>
            <div className="text-[10px] tracking-widest text-white/50">
              ORIGIN // DIVISION
            </div>
            <div className="text-xs font-bold text-white">{livery.origin}</div>
          </div>

          <div className="border-l-2 pl-3" style={{ borderColor: livery.thrusterGlow }}>
            <div className="text-[10px] tracking-widest text-white/50">
              CONSTRUCTOR DOCTRINE
            </div>
            <div className="text-xs text-white/85">{livery.motto}</div>
          </div>

          <div className="flex items-center justify-between border border-white/15 bg-black/50 px-3 py-2 text-[11px]">
            <span>{livery.typographyStamp}</span>
            {/* Micro Barcode Graphic */}
            <div className="flex h-5 items-stretch gap-[2px]">
              {[2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1].map((w, i) => (
                <span
                  key={i}
                  className="bg-white/80"
                  style={{ width: `${w}px` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Swatches Footer */}
      <div className="grid grid-cols-3 gap-3 border-t border-white/20 pt-4 text-[10px]">
        <div className="flex items-center gap-2 border border-white/15 p-2">
          <span
            className="h-5 w-5 border border-white/25"
            style={{ backgroundColor: livery.hullPrimary }}
          />
          <div>
            <div className="text-white/50">PRIMARY</div>
            <div className="font-bold">{livery.hullPrimary}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 border border-white/15 p-2">
          <span
            className="h-5 w-5 border border-white/25"
            style={{ backgroundColor: livery.hullAccent }}
          />
          <div>
            <div className="text-white/50">ACCENT</div>
            <div className="font-bold">{livery.hullAccent}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 border border-white/15 p-2">
          <span
            className="h-5 w-5 border border-white/25"
            style={{ backgroundColor: livery.thrusterGlow }}
          />
          <div>
            <div className="text-white/50">PLASMA</div>
            <div className="font-bold">{livery.thrusterGlow}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

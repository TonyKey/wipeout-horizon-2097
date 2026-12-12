# `wipE′out″ HORIZON ′97` — WipEout Horizon 2097

> **Live Site:** https://wipeout-horizon-2097.vercel.app  
> **Repository:** https://github.com/TonyKey/wipeout-horizon-2097

An interactive portfolio launch showcase for a fictional 1997 PlayStation × **The Designers Republic** × **Event Horizon** deep-space anti-gravity racing game and physical VR cartridge edition—combining **Blender 3D**, **Three.js / React Three Fiber**, **Nano Banana 3** (2K concept & branding art), **Gemini Omni 1.2 Flash** (1080p AI video), and **Lyria 3.5** (90s UK big-beat rave × oppressive doom-laden heavy metal).

---

## Key Features

- **Dual-State Realspace ↔ Hellspace Architecture:** Toggle `ENGAGE GRAVITY DRIVE` in the top navigation bar to live-mutate CSS variables, CRT glitch overlays, lighting, and audio between corporate F7200 Realspace and Event Horizon Hellspace.
- **01 // Interactive 3D Hangar & Team Livery Configurator:** Orbit custom Blender-exported `.glb` spacecraft (`AEGIS-01`, `VULCAN-IX`, `AURORA-S`) with animated spinning `GravityRing` assemblies, swap 4 constructor liveries (`AG-SYSTEMS`, `QIREX`, `FEISAR`, `EVENT-00`) in real time, inspect 2K Nano Banana 3 pilot portraits (`Kenji Sato`, `Elena Volkov`, `Marcus Vance`), and open full Designers Republic constructor identity sheets.
- **02 // Alpha Centauri Star-Route & Playable Space-Tunnel Game:** Full-screen Three.js racing vertical slice (~78s). Hold your line inside the projected cyan/acid-yellow wireframe energy tunnel against rival racers, then trigger the **Hellspace Breakout** finale—erupting into crimson Gothic cathedral arches, burning rival craft, and a glowing Phase Escape Window.
- **03 // 1080p AI & Blender Broadcast Feed:** CRT visor monitor featuring the 22.6s **Cinema Launch Trailer**, **1080p Gemini Omni 1.2 Flash** Wormhole Breach & Orbital Hangar crane shots, raw **Blender 5.2.2 EEVEE** 3D passes, and matched 2K keyframes.
- **04 // `PSYG-V1 OPTIC` + `HORIZON ′97` Cartridge Hardware Edition:** Interactive 3D VR visor product viewer where clicking **`SNAP CARTRIDGE INTO VISOR`** slides the smoked-polycarbonate 10-pin ROM cartridge flush into the temple dock with audio SFX and status LED feedback.
- **Persistent 90s Rave × Doom-Metal Audio Deck:** Streams full-length **Lyria 3.5** tracks (`FUNKY RAVE DRIVE` & `DOOM METAL BREACH`) plus 3 procedural/mastered DSP synth tracks with a live Web Audio spectrum visualizer.

---

## Tech Stack

- **Frontend & 3D:** Vite 6, React 18, TypeScript, Tailwind CSS, Three.js (`@react-three/fiber`, `@react-three/drei`)
- **3D & Video Pipeline:** Blender 5.2.2 LTS (procedural hard-surface `.blend` → `.glb` + EEVEE camera passes), FFmpeg
- **Generative AI Stack:** Google Gemini API (`gemini-nano-banana-3`, `gemini-omni-1.2-flash`, `lyria-3.5`)
- **Hosting:** GitHub → Vercel automatic production deployment on `main`

---

## Local Development

```sh
npm install
npm run dev
```

Build for production:

```sh
npm run build
```

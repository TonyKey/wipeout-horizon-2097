# Session 1 Handoff & Continuation Guide — `wipE′out″ HORIZON ′97`

> **Date:** 2026-12-12  
> **Live Production URL:** https://wipeout-horizon-2097.vercel.app  
> **GitHub Repo:** https://github.com/TonyKey/wipeout-horizon-2097  
> **Vercel Project:** `wipeout-horizon-2097` (`prj_bSB1Jlvx4NVDl1IdfizfxaTIiRC7`, team `team_8SvoVH4pD7aSkDeOa1V1kxjN`) — auto-deploys on every push to `main`.

---

## 1. Current Asset & Code Inventory

### Documentation & Scripts
- `docs/BRAND_BIBLE.md` — Dual-state visual tokens, team/pilot lore, hardware specs, Space-Tunnel gameplay loop, soundtrack spec.
- `scripts/render_blender_shots.py` — Headless Blender EEVEE renderer for `aegis-flyby.mp4`, `vulcan-hellspace.mp4`, and `visor-cartridge-snap.mp4`.
- `scripts/render_wormhole_breach.py` — Headless Blender EEVEE renderer for `wormhole-breach-3d.mp4` (Realspace → Wormhole Gate → Hellscape corridor).
- `scripts/generate_soundtrack.py` — NumPy DSP synthesizer producing the 5 fallback/bonus `.wav` → `.mp3` tracks.

### 2K / HD Concept & Branding Images (`assets/concepts/` mirrored in `public/concepts/`)
- `keyart-logo-horizon97.png` — Main 1997 key art & tDR typography.
- **Ships:** `ships/aegis-01.png`, `ships/vulcan-ix.png`, `ships/aurora-s.png`
- **Pilots:** `pilots/kenji-sato.png`, `pilots/elena-volkov.png` (2K), `pilots/marcus-vance.png` (2K)
- **tDR Constructor Branding Posters:** `branding/brand-agsys.png` (2K), `branding/brand-qirex.png` (2K), `branding/brand-feisar.png` (2K)
- **Hardware & Environments:** `hardware/vr-visor-cartridge.png`, `environments/realspace-tunnel.png`, `environments/hellspace-breakout.png`
- **Cinematic Animation Keyframes & Hangar:** `cinematic/wormhole-gate-start.png`, `cinematic/wormhole-hellscape-end.png` (2K matched pair), `cinematic/fleet-hangar-hero.png` (2K)

### Blender 3D Models (`assets/blender-exports/` → `public/models/`)
- `aegis-01.blend` / `aegis-01.glb`
- `vulcan-ix.blend` / `vulcan-ix.glb`
- `aurora-s.blend` / `aurora-s.glb`
- `psyg-v1-optic.blend` / `psyg-v1-optic.glb`

### Video & Audio (`public/media/`, `public/audio/`, `assets/blender-exports/video-passes/`)
- **Cinema Trailer (`CH-00`):** `public/media/horizon97-trailer.mp4` (22.6s, 1280×720, Lyria 3.5 Funky Rave → Doom Metal transition synced to Wormhole Breach)
- **1080p Gemini Omni 1.2 Flash AI Videos:** `public/media/ai-wormhole-breach.mp4` (`CH-01`, 10s), `public/media/ai-hangar-launch.mp4` (`CH-02`, 10s)
- **Blender 3D Passes:** `wormhole-breach-3d.mp4` (`CH-03`), `realspace-feed.mp4` (`aegis-flyby.mp4`), `hellspace-breach.mp4` (`vulcan-hellspace.mp4`), `visor-cartridge-snap.mp4`
- **Lyria 3.5 Full Studio Tracks:** `public/audio/lyria-realspace-rave.mp3` (~179s), `public/audio/lyria-hellspace-doom.mp3` (~173s)
- **Custom Synth Tracks:** `public/audio/01-boot-sequence-97.mp3`, `02-alpha-centauri-drive.mp3`, `03-gravity-fold-breach.mp3`, `04-liberate-ex-inferis.mp3`, `05-wormhole-doom-breach.mp3`

---

## 2. Tooling & Environment Notes for Next Session

- **`gemini-api` CLI:** Installed at `/Users/anthonykey/.local/bin/gemini-api` (v0.7.0), authenticated via macOS Keychain (`AQ******yw`), with Pay-as-you-go billing funded.
  - *Prompt Tip:* Avoid naming specific real-world bands (e.g., "The Prodigy") or profanity in `lyria-3.5` prompts—describe the genre/instruments directly to avoid `prohibited_content` validation blocks.
- **Blender 5.2.2 LTS & Blender MCP:**
  - In live Blender MCP sessions, **never** call `bpy.ops.wm.read_factory_settings()` (it unloads the MCP addon and closes the socket). Clear objects via `bpy.data.*.remove()`.
  - Headless rendering works cleanly via `/Applications/Blender.app/Contents/MacOS/Blender --background --python ...` using `BLENDER_EEVEE` (~25–50s per 72–120 frame 720p sequence on Apple Silicon Metal).
- **Mobbin & Vercel MCPs:** Both plugins are installed and connected (`mobbin_mobbin`, `vercel-plugin_vercel`).

---

## 3. Recommended Session 2 Roadmap

1. **Upgrade 3D Hangar & Game Assets:**
   - Either run high-detail hard-surface/UV/texture passes in Blender or update the Blender MCP addon (`uvx mcp-for-blender install-addon`) and test image-to-3D (`generate_3d`) directly from our 2K ship/hardware renders for ultra-intricate Three.js `.glb` models.
2. **Additional 1080p AI Hero Videos (`gemini-omni-1.2-flash`):**
   - Animate `vr-visor-cartridge.png` into a tactile 1080p hardware commercial shot (`PSYG-V1 OPTIC` cartridge snapping in under studio softboxes).
   - Animate `VULCAN-IX` and `AURORA-S` race/cockpit shots with pilot reaction cuts (`kenji-sato.png`, `elena-volkov.png`, `marcus-vance.png`).
   - Optionally inspect/restyle Blender 3D passes via OpenArt or Higgsfield (`assets/blender-exports/video-passes/`).
3. **Deepen the Playable Space-Tunnel & Hellspace Game (`src/components/SpaceTunnelGame.tsx`):**
   - Add interactive glowing speed-pad chevrons on the tunnel floor, rival ship proximity sparks/overtake callouts, post-processing bloom & chromatic aberration (`@react-three/postprocessing`), and an interactive **Phase Escape Window** steering target at the end of Hellspace.
4. **Performance & Bundle Polish:**
   - Code-split Three.js / React Three Fiber chunks via `vite.config.ts` (`manualChunks`) to trim the initial JS bundle below 500 kB.
   - Add a `public/media/` preloader/poster image on `<video>` tags for instant first-frame display on mobile connections.
   - Optionally attach a custom portfolio domain in Vercel.

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, useGLTF } from '@react-three/drei';
import { Box, CheckCircle2, Cpu, Disc, X } from 'lucide-react';
import * as THREE from 'three';
import { DimensionMode } from '../data/gameData';
import { raveAudio } from '../audio/raveAudioEngine';

interface HardwareSectionProps {
  dimension: DimensionMode;
}

const HeadsetModel: React.FC<{ inserted: boolean; isHell: boolean }> = ({
  inserted,
  isHell,
}) => {
  const gltf = useGLTF('/models/psyg-v1-optic.glb');
  const cartridgeRef = useRef<THREE.Object3D | null>(null);
  const ledMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const clonedScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    cartridgeRef.current = clonedScene.getObjectByName('CartridgeAssembly') || null;
    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          const clonedMat = mesh.material.clone() as THREE.MeshStandardMaterial;
          mesh.material = clonedMat;
          if (clonedMat.name.startsWith('Mat_StatusLED')) {
            ledMatRef.current = clonedMat;
          }
        }
      }
    });
  }, [clonedScene]);

  useFrame((_, delta) => {
    if (cartridgeRef.current) {
      // Exported X position is ~1.36 (ejected); dock flush position is ~1.04
      const targetX = inserted ? 1.04 : 1.44;
      cartridgeRef.current.position.x = THREE.MathUtils.lerp(
        cartridgeRef.current.position.x,
        targetX,
        Math.min(1, delta * 7)
      );
    }
    if (ledMatRef.current) {
      const col = inserted
        ? isHell
          ? '#FF3B00'
          : '#E8FF00'
        : '#00F0FF';
      ledMatRef.current.color.set(col);
      ledMatRef.current.emissive.set(col);
      ledMatRef.current.emissiveIntensity = inserted ? 8 : 2.5;
    }
  });

  return (
    <group rotation={[0.18, -0.55, 0]} scale={1.15}>
      <primitive object={clonedScene} />
    </group>
  );
};

useGLTF.preload('/models/psyg-v1-optic.glb');

export const HardwareSection: React.FC<HardwareSectionProps> = ({ dimension }) => {
  const [inserted, setInserted] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [reserved, setReserved] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const isHell = dimension === 'hellspace';

  const handleToggleCartridge = () => {
    raveAudio.playCartridgeSnap();
    setInserted((prev) => !prev);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (reserveOpen && !dialog.open) {
      dialog.showModal();
    } else if (!reserveOpen && dialog.open) {
      dialog.close();
    }
  }, [reserveOpen]);

  return (
    <section
      id="hardware"
      className="swiss-grid relative pb-28 pt-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs tracking-[0.25em] text-[var(--secondary)]">
              04 // PHYSICAL COLLECTOR HARDWARE EDITION
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase text-white sm:text-4xl">
              PSYG-V1 OPTIC + HORIZON ′97 CARTRIDGE
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggleCartridge}
            className={`flex items-center gap-2 border px-5 py-3 font-display text-xs font-black tracking-widest transition ${
              inserted
                ? 'border-[var(--accent)] bg-[var(--accent)] text-black'
                : 'border-[var(--secondary)] bg-[var(--secondary)]/15 text-[var(--secondary)] hover:bg-[var(--secondary)] hover:text-black'
            }`}
          >
            <Disc className="h-4 w-4" />
            <span>
              {inserted ? 'EJECT HORIZON ′97 CARTRIDGE' : 'SNAP CARTRIDGE INTO VISOR'}
            </span>
          </button>
        </div>

        {/* Hardware 3D Stage + Specs */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive 3D Hardware Canvas */}
          <div className="relative overflow-hidden border border-white/20 bg-[#080A0E] lg:col-span-7">
            <div className="pointer-events-none absolute top-4 left-4 z-10 border border-white/20 bg-black/75 px-3 py-1 font-mono text-[11px] text-[var(--accent)]">
              STATUS: {inserted ? 'CARTRIDGE MOUNTED // BOOT READY' : 'DOCK OPEN // AWAITING ROM'}
            </div>

            <div className="h-[360px] w-full sm:h-[440px]">
              <Canvas camera={{ position: [2.8, 1.4, 3.1], fov: 38 }} dpr={[1, 2]}>
                <color attach="background" args={['#080a0e']} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[4, 5, 4]} intensity={2.6} color="#fffcf5" />
                <directionalLight
                  position={[-4, 2, -3]}
                  intensity={1.5}
                  color={isHell ? '#ff4400' : '#00f0ff'}
                />
                <Suspense fallback={null}>
                  <HeadsetModel inserted={inserted} isHell={isHell} />
                  <ContactShadows
                    position={[0, -0.75, 0]}
                    opacity={0.5}
                    scale={6}
                    blur={2.2}
                    far={3}
                  />
                </Suspense>
                <OrbitControls enablePan={false} minDistance={2.2} maxDistance={6.5} />
              </Canvas>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 bg-black/80 px-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src="/concepts/hardware/vr-visor-cartridge.png"
                  alt="PSYG-V1 Optic Concept"
                  className="h-12 w-20 border border-white/20 object-cover"
                />
                <div className="font-mono text-xs text-white/80">
                  SMOKED POLYCARBONATE ROM · 10-PIN GOLD EDGE · TITANIUM HINGES
                </div>
              </div>
            </div>
          </div>

          {/* Right: Structured Hardware Specs (Mobbin Daylight/Rivian Grid Style) */}
          <div className="flex flex-col justify-between gap-6 border border-white/20 bg-[var(--surface-elevated)] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <div className="font-mono text-[10px] tracking-widest text-[var(--muted)]">
                    LIMITED BATCH // 1997—2097
                  </div>
                  <div className="font-display text-2xl font-black text-white">
                    $397 USD
                  </div>
                </div>
                <span className="bg-[var(--accent)] px-2.5 py-1 font-mono text-[11px] font-bold text-black">
                  EDITION 001
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="border border-white/10 bg-black/40 p-3">
                  <div className="text-[10px] text-[var(--muted)]">OPTICS</div>
                  <div className="mt-1 font-bold text-white">Dual Micro-OLED 120Hz</div>
                </div>
                <div className="border border-white/10 bg-black/40 p-3">
                  <div className="text-[10px] text-[var(--muted)]">MEDIA SLOT</div>
                  <div className="mt-1 font-bold text-white">HORIZON ′97 Cartridge</div>
                </div>
                <div className="border border-white/10 bg-black/40 p-3">
                  <div className="text-[10px] text-[var(--muted)]">CHASSIS</div>
                  <div className="mt-1 font-bold text-white">Matte Poly + Titanium</div>
                </div>
                <div className="border border-white/10 bg-black/40 p-3">
                  <div className="text-[10px] text-[var(--muted)]">AUDIO DAC</div>
                  <div className="mt-1 font-bold text-white">90s Acid Spatial Amp</div>
                </div>
              </div>

              <ul className="mt-5 space-y-2 border-t border-white/15 pt-4 font-sans text-xs text-white/75">
                <li className="flex items-center gap-2">
                  <Cpu className="h-3.5 w-3.5 text-[var(--secondary)]" />
                  Includes PSYG-V1 OPTIC Visor + Smoked ROM Cartridge
                </li>
                <li className="flex items-center gap-2">
                  <Box className="h-3.5 w-3.5 text-[var(--secondary)]" />
                  Printed 1997 tDR Fold-Out Star Chart &amp; Technical Manual
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setReserveOpen(true)}
              className="w-full bg-[var(--accent)] py-3.5 font-display text-xs font-black tracking-widest text-black transition hover:brightness-110"
            >
              RESERVE EDITION 001 HARDWARE →
            </button>
          </div>
        </div>
      </div>

      {/* Native Accessible <dialog> Reservation Modal */}
      <dialog
        ref={dialogRef}
        onClose={() => setReserveOpen(false)}
        className="w-full max-w-md border-2 border-[var(--accent)] bg-[#0C1017] p-6 text-white backdrop:bg-black/80"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="font-mono text-[10px] tracking-widest text-[var(--accent)]">
              COLLECTOR ALLOCATION // 001
            </div>
            <h3 className="mt-1 font-display text-xl font-black">
              PSYG-V1 OPTIC RESERVATION
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setReserveOpen(false)}
            className="border border-white/20 p-1 text-white/70 hover:text-white"
            aria-label="Close reservation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {reserved ? (
          <div className="mt-6 border border-[var(--accent)] bg-[var(--accent)]/10 p-4 font-mono text-xs">
            <div className="flex items-center gap-2 font-bold text-[var(--accent)]">
              <CheckCircle2 className="h-4 w-4" />
              <span>SERIAL #097-ALPHA RESERVED</span>
            </div>
            <p className="mt-2 text-white/80">
              Fictional portfolio artifact queued! Your PSYG-V1 OPTIC headset and
              HORIZON ′97 cartridge specs are locked in.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              raveAudio.playCartridgeSnap();
              setReserved(true);
            }}
            className="mt-5 space-y-4"
          >
            <p className="font-sans text-xs text-white/75">
              Reserve the fictional 1997 collector hardware drop (PSYG-V1 OPTIC
              Glasses + Smoked HORIZON ′97 Cartridge).
            </p>
            <div>
              <label className="block font-mono text-[10px] tracking-widest text-[var(--muted)]">
                PILOT CALLSIGN / EMAIL
              </label>
              <input
                type="text"
                required
                placeholder="K-ZERO // pilot@centauri.97"
                className="mt-1 w-full border border-white/25 bg-black px-3 py-2 font-mono text-xs text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[var(--accent)] py-3 font-display text-xs font-black tracking-widest text-black"
            >
              CONFIRM RESERVATION
            </button>
          </form>
        )}
      </dialog>
    </section>
  );
};

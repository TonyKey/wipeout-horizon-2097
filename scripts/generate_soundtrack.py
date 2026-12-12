import math
import os
import wave
import numpy as np

OUT_DIR = "/tmp/h97_audio"
os.makedirs(OUT_DIR, exist_ok=True)
SR = 44100


def write_wav(path, left, right):
    # Soft-clip mastering limiter (-0.5 dB headroom)
    peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-6)
    norm = 0.92 / peak if peak > 0.92 else 1.0
    l_s = np.tanh(left * norm * 1.15)
    r_s = np.tanh(right * norm * 1.15)
    stereo = np.stack([l_s, r_s], axis=1)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def synth_kick(n_samples, punch=1.0, deep=False):
    t = np.arange(n_samples) / SR
    base = 34.0 if deep else 44.0
    freq = base + (145.0 if deep else 135.0) * np.exp(-t * (22.0 if deep else 28.0))
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * (7.5 if deep else 11.5))
    body = np.sin(phase) * env
    click = np.exp(-t * 95.0) * 0.45 * punch
    return np.tanh((body + click) * (1.6 + punch)) * 0.92


def synth_snare(n_samples, rng, heavy=1.0):
    t = np.arange(n_samples) / SR
    noise = rng.standard_normal(n_samples)
    tone = np.sin(2.0 * np.pi * (185.0 + 80.0 * np.exp(-t * 35.0)) * t) * np.exp(-t * 18.0)
    snappy = noise * np.exp(-t * 15.0) * 0.85
    return np.tanh((tone * 0.7 + snappy) * (1.2 + 0.5 * heavy)) * 0.72


def synth_hat(n_samples, rng, open_hat=False):
    t = np.arange(n_samples) / SR
    noise = rng.standard_normal(n_samples)
    hp = np.diff(noise, prepend=0.0)
    decay = 9.0 if open_hat else 42.0
    return hp * np.exp(-t * decay) * (0.28 if open_hat else 0.18)


def synth_acid_note(n_samples, freq, cutoff_peak=2600.0, res=0.45):
    t = np.arange(n_samples) / SR
    phase = (freq * t) % 1.0
    saw = 2.0 * phase - 1.0
    sweep = 160.0 + cutoff_peak * np.exp(-t * 12.0)
    harm = np.sin(2.0 * np.pi * np.minimum(sweep, 9000.0) * t) * res * np.exp(-t * 10.0)
    env = np.exp(-t * 8.5)
    return np.tanh((saw * 0.65 + harm * 0.55) * 1.9) * env * 0.52


def synth_metal_powerchord(n_samples, root_freq, crunch=2.6, decay=5.2):
    t = np.arange(n_samples) / SR
    f1 = root_freq
    f2 = root_freq * 1.498  # Perfect fifth
    f3 = root_freq * 2.0    # Octave
    f_sub = root_freq * 0.5 # Sub-octave doom weight
    raw = (
        0.42 * (2.0 * ((f1 * t) % 1.0) - 1.0)
        + 0.32 * (2.0 * ((f2 * t) % 1.0) - 1.0)
        + 0.22 * (2.0 * ((f3 * 1.003 * t) % 1.0) - 1.0)
        + 0.30 * np.sin(2.0 * np.pi * f_sub * t)
    )
    env = np.minimum(1.0, t / 0.01) * np.exp(-t * decay)
    distorted = np.tanh(raw * crunch)
    return distorted * env * 0.62


def synth_doom_guitar(n_samples, root_freq):
    # Massive oppressive drop-C doom/sludge wall of fuzz + sub-octave rumble
    t = np.arange(n_samples) / SR
    detune = 1.006
    g = (
        0.45 * (2.0 * ((root_freq * t) % 1.0) - 1.0)
        + 0.40 * (2.0 * ((root_freq * detune * t) % 1.0) - 1.0)
        + 0.35 * (2.0 * ((root_freq * 1.498 * t) % 1.0) - 1.0)
        + 0.25 * (2.0 * ((root_freq * 1.498 / detune * t) % 1.0) - 1.0)
        + 0.40 * np.sin(2.0 * np.pi * (root_freq * 0.5) * t)
    )
    # Slow heavy doom sustain + slight low-mid cabinet resonance
    env = np.minimum(1.0, t / 0.015) * np.exp(-t * 1.8)
    fuzz = np.tanh(g * 4.2)
    return fuzz * env * 0.66


def synth_wormhole_drop(n_samples):
    t = np.arange(n_samples) / SR
    freq = 240.0 * np.exp(-t * 1.9) + 28.0
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase)
    grit = np.tanh((2.0 * ((freq * t) % 1.0) - 1.0) * 2.5) * 0.35
    env = np.sin(np.pi * np.arange(n_samples) / n_samples)
    return (sub * 0.8 + grit) * env * 0.85


def synth_siren(n_samples):
    t = np.arange(n_samples) / SR
    f = 520.0 + 260.0 * np.sin(2.0 * np.pi * 1.25 * t)
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.arange(n_samples) / n_samples)
    return np.tanh(np.sin(phase) * 1.8) * env * 0.22


def synth_organ_chord(n_samples, freqs):
    t = np.arange(n_samples) / SR
    sig = np.zeros(n_samples)
    for f in freqs:
        sig += (
            0.45 * np.sin(2 * np.pi * f * t)
            + 0.25 * np.sin(4 * np.pi * f * t)
            + 0.12 * np.sin(6 * np.pi * f * t)
        )
    env = np.minimum(1.0, t / 0.05) * np.exp(-t * 1.3)
    return np.tanh(sig * 0.9) * env * 0.32


def place(buf, start, clip):
    end = min(len(buf), start + len(clip))
    if end > start:
        buf[start:end] += clip[: end - start]


def build_track(filename, bpm, bars, mode):
    rng = np.random.default_rng(seed=42 + hash(mode) % 1000)
    step_sec = 60.0 / bpm / 4.0
    total_steps = bars * 16
    total_samples = int(total_steps * step_sec * SR)
    L = np.zeros(total_samples, dtype=np.float64)
    R = np.zeros(total_samples, dtype=np.float64)

    kick_len = int(0.24 * SR)
    snare_len = int(0.20 * SR)
    hat_len = int(0.08 * SR)
    acid_len = int(step_sec * 1.4 * SR)
    chord_len = int(step_sec * 3.2 * SR)

    acid_scale = [55.0, 55.0, 65.41, 55.0, 73.42, 82.41, 61.74, 55.0]
    metal_roots = [55.0, 55.0, 65.41, 61.74]

    for s in range(total_steps):
        pos = int(s * step_sec * SR)
        s16 = s % 16
        bar = (s // 16) % 4

        if mode == "hell":
            k_on = s16 in (0, 3, 4, 7, 8, 11, 12, 14, 15)
        elif mode == "drive":
            k_on = s16 in (0, 6, 10, 14)
        else:
            k_on = s16 in (0, 6, 10)
        if k_on:
            k = synth_kick(kick_len, 1.3 if mode == "hell" else 1.0)
            place(L, pos, k)
            place(R, pos, k)

        if s16 in (4, 12) or (mode != "hell" and s16 in (7, 9, 15)) or (mode == "hell" and s16 == 15):
            amp = 1.0 if s16 in (4, 12) else 0.45
            sn = synth_snare(snare_len, rng, amp) * amp
            place(L, pos, sn * 0.95)
            place(R, pos, sn * 1.05)

        if s16 % 2 == 0 or (mode == "drive" and s16 % 4 == 3):
            h = synth_hat(hat_len, rng, open_hat=(s16 == 14))
            pan = 0.85 if s16 % 4 == 0 else 1.15
            place(L, pos, h * pan)
            place(R, pos, h * (2.0 - pan))

        if mode in ("boot", "drive", "organ"):
            accent = s16 in (0, 6, 10, 13)
            if s16 % 2 == 0 or accent:
                freq = acid_scale[(s + bar * 3) % len(acid_scale)]
                if mode == "drive" and bar == 3 and s16 >= 12:
                    freq *= 2.0
                a = synth_acid_note(acid_len, freq, 3200.0 if accent else 1100.0)
                place(L, pos, a * 1.05)
                place(R, pos, a * 0.95)

        if mode in ("drive", "hell") and s16 in (0, 3, 6, 10, 12):
            root = metal_roots[bar]
            crunch = 3.4 if mode == "hell" else 2.6
            gL = synth_metal_powerchord(chord_len, root, crunch)
            gR = synth_metal_powerchord(chord_len, root * 1.0025, crunch)
            place(L, pos, gL * 0.85 + gR * 0.25)
            place(R, pos, gR * 0.85 + gL * 0.25)

        if mode == "hell" and s16 == 0 and bar % 2 == 0:
            sir = synth_siren(int(step_sec * 16 * SR))
            place(L, pos, sir * 0.9)
            place(R, pos, sir * 1.1)

        if mode == "organ" and s16 == 0:
            chord = [110.0, 130.81, 164.81, 220.0] if bar % 2 == 0 else [98.0, 116.54, 146.83, 196.0]
            org = synth_organ_chord(int(step_sec * 15 * SR), chord)
            place(L, pos, org)
            place(R, pos, org)

    out_wav = os.path.join(OUT_DIR, filename)
    write_wav(out_wav, L, R)
    print(f"Synthesized {out_wav} ({total_samples / SR:.1f}s @ {bpm} BPM)")


def build_wormhole_doom_breach():
    """
    Track 05: "Funky Shit" 90s Big-Beat Rave (0-10.5s) -> Wormhole Drop (10.5-12.0s)
              -> Oppressive Doom-Laden Heavy Metal Overdrive (12.0-32.0s)
    """
    bpm = 146
    step_sec = 60.0 / bpm / 4.0  # ~0.1027s per 16th; 1 bar = ~1.644s
    bars = 20  # ~32.9s total; bar 7 starts right at ~11.5s!
    total_steps = bars * 16
    total_samples = int(total_steps * step_sec * SR)
    rng = np.random.default_rng(seed=9707)

    L = np.zeros(total_samples, dtype=np.float64)
    R = np.zeros(total_samples, dtype=np.float64)

    kick_len = int(0.32 * SR)
    snare_len = int(0.24 * SR)
    hat_len = int(0.08 * SR)
    acid_len = int(step_sec * 1.5 * SR)
    doom_len = int(step_sec * 8.0 * SR)

    funky_acid = [55.0, 55.0, 73.42, 65.41, 55.0, 82.41, 61.74, 55.0]
    # Drop-C Doom Phrygian progression (C1=32.7Hz, Db1=34.65Hz, Eb1=38.89Hz, Bb0=29.14Hz)
    doom_roots = [36.71, 38.89, 36.71, 34.65]  # D1 -> Eb1 -> D1 -> Db1 (ultra ominous!)

    for s in range(total_steps):
        pos = int(s * step_sec * SR)
        bar_abs = s // 16
        s16 = s % 16

        # Phase 1: Bars 0..5 (~0-9.9s) — Prodigy "Funky Shit" 90s Rave Groove
        if bar_abs <= 5:
            if s16 in (0, 3, 6, 10):
                k = synth_kick(kick_len, 1.15)
                place(L, pos, k)
                place(R, pos, k)
            if s16 in (4, 12, 15):
                amp = 1.0 if s16 in (4, 12) else 0.5
                sn = synth_snare(snare_len, rng, amp) * amp
                place(L, pos, sn * 0.92)
                place(R, pos, sn * 1.08)
            if s16 % 2 == 0:
                h = synth_hat(hat_len, rng, open_hat=(s16 == 14))
                place(L, pos, h)
                place(R, pos, h)
            if s16 in (0, 2, 6, 8, 11, 14):
                freq = funky_acid[(s + bar_abs) % len(funky_acid)]
                a = synth_acid_note(acid_len, freq, 3400.0 if s16 in (0, 11) else 1400.0, 0.6)
                place(L, pos, a * 1.08)
                place(R, pos, a * 0.92)

        # Phase 2: Bar 6 (~9.9-11.5s) — Slipping Through the Wormhole Gate
        elif bar_abs == 6:
            if s16 == 0:
                drop = synth_wormhole_drop(int(step_sec * 16 * SR))
                place(L, pos, drop)
                place(R, pos, drop)
                # Cathedral bell dissonant impact
                bell = synth_organ_chord(int(step_sec * 14 * SR), [73.42, 77.78, 110.0])
                place(L, pos, bell * 1.2)
                place(R, pos, bell * 1.2)

        # Phase 3: Bars 7..19 (~11.5-32.9s) — Doom-Laden Heavy Metal Hellscape Course
        else:
            b_rel = (bar_abs - 7) % 4
            # Crushing half-time heavy stomp drums (boom... CRACK... boom-boom CRACK!)
            if s16 in (0, 6, 10, 14):
                k = synth_kick(kick_len, 1.5, deep=True)
                place(L, pos, k)
                place(R, pos, k)
            if s16 == 8:
                sn = synth_snare(snare_len, rng, 1.5)
                place(L, pos, sn * 1.1)
                place(R, pos, sn * 1.1)
            if s16 % 4 == 0:
                h = synth_hat(hat_len, rng, open_hat=(s16 == 12))
                place(L, pos, h * 0.8)
                place(R, pos, h * 0.8)

            # Massive Oppressive Drop-D / Doom Metal Riff (held sustained chords!)
            if s16 in (0, 6, 12):
                root = doom_roots[b_rel]
                if s16 == 12 and b_rel == 3:
                    root = 32.70  # C1 crushing drop!
                dL = synth_doom_guitar(doom_len, root)
                dR = synth_doom_guitar(doom_len, root * 1.003)
                place(L, pos, dL * 0.9 + dR * 0.25)
                place(R, pos, dR * 0.9 + dL * 0.25)

            # Oppressive Event Horizon Low Organ & Air-Raid Dread
            if s16 == 0 and b_rel % 2 == 0:
                drone = synth_organ_chord(int(step_sec * 30 * SR), [36.71, 55.0, 77.78])
                place(L, pos, drone * 0.75)
                place(R, pos, drone * 0.75)
            if s16 == 0 and b_rel == 2:
                sir = synth_siren(int(step_sec * 16 * SR))
                place(L, pos, sir * 0.65)
                place(R, pos, sir * 0.85)

    out_wav = os.path.join(OUT_DIR, "05-wormhole-doom-breach.wav")
    write_wav(out_wav, L, R)
    print(f"Synthesized {out_wav} ({total_samples / SR:.1f}s @ {bpm} BPM)")


if __name__ == "__main__":
    build_track("01-boot-sequence-97.wav", bpm=142, bars=16, mode="boot")
    build_track("02-alpha-centauri-drive.wav", bpm=156, bars=20, mode="drive")
    build_track("03-gravity-fold-breach.wav", bpm=164, bars=20, mode="hell")
    build_track("04-liberate-ex-inferis.wav", bpm=138, bars=16, mode="organ")
    build_wormhole_doom_breach()

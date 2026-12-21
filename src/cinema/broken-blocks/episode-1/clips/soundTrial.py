# The Age of Broken Blocks, episode 1: candidates for one story sound heard IN the mix (ANNOTATED_COMMON §10.5; clip 4,
# round 01 fix). For a window of <dir>/mix.wav around a cue: the story stem's sound there is taken out (the stem scaled
# by its least-squares fit to the mix over the window), and each candidate take is laid in with its first loud 10 ms
# (over -24 dB under its peak) on the cue, at the peak the story stem had there. The windows follow one another with
# 0.5 s of silence, into <dir>/trial-<name>.wav; it prints the spans to hand soundListen.mjs:
#   python3.10 S/clips/soundTrial.py "<EP>/sound/clipNN" <name> <cue s> <from s> <to s> <take.wav>[@offset] ...
#   node S/clips/soundListen.mjs "<EP>/sound/clipNN" --wav=trial-<name>.wav --spans=<printed> --tag=trial-<name>
# `@offset` starts the take there (seconds) instead of at its first loud sample. No browser, nothing sent.
import sys, os, wave
import numpy as np
def read(f):
    w = wave.open(f); sr = w.getframerate(); ch = w.getnchannels(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768; w.close()
    x = x.reshape(-1, ch); return (np.repeat(x, 2, 1) if ch == 1 else x), sr
D, name, cue, a, b = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
mix, sr = read(os.path.join(D, 'mix.wav')); story, _ = read(os.path.join(D, 'stems', 'story.wav'))
i0, i1 = int(a * sr), int(b * sr); m, s = mix[i0:i1], story[i0:i1]
k = float((m * s).sum() / max((s * s).sum(), 1e-12)); bed = m - k * s; peak = np.abs(k * s).max()
out, spans, t = [], [], 0.0
for spec in sys.argv[6:]:
    f, _, off = spec.partition('@'); x, xsr = read(f)
    if xsr != sr: x = np.stack([np.interp(np.arange(0, len(x), xsr / sr), np.arange(len(x)), x[:, c]) for c in range(2)], 1)
    if off: start = int(float(off) * sr)
    else:
        w = np.abs(x).max(1); n = len(w) // (sr // 100); e = w[:n * (sr // 100)].reshape(n, -1).max(1)
        start = int(np.argmax(20 * np.log10(np.maximum(e, 1e-9)) > 20 * np.log10(e.max()) - 24)) * (sr // 100)
    seg = bed.copy(); p = int((cue - a) * sr); y = x[start:start + len(seg) - p]; y = y * (peak / max(np.abs(y).max(), 1e-9))
    seg[p:p + len(y)] += y; out += [seg, np.zeros((sr // 2, 2))]; spans.append(f'{t:.2f}-{t + (b - a):.2f}'); t += (b - a) + .5
    print(f'{t - (b - a) - .5:6.2f}-{t - .5:6.2f}  {os.path.basename(spec)}  (fit {k:.2f}, the cue at +{cue - a:.2f})')
y = np.clip(np.concatenate(out), -1, 1); w = wave.open(os.path.join(D, f'trial-{name}.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((y * 32767).astype('<i2').tobytes()); w.close(); print('--spans=' + ','.join(spans))

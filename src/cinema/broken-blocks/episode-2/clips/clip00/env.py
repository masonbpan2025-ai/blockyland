# Prints a stem's loudness in 0.1 s windows as one digit each (0 = silent .. 9 = loud), to find where words fall:
#   python3.10 src/cinema/broken-blocks/episode-2/clips/clip00/env.py <wav> <from> <to>
import sys, wave, numpy as np
f, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
w = wave.open(f); sr = w.getframerate(); ch = w.getnchannels()
w.setpos(int(a * sr)); x = np.frombuffer(w.readframes(int((b - a) * sr)), dtype=np.int16).astype(float).reshape(-1, ch).mean(1) / 32768
n = int(sr * .1); out = ''
for i in range(0, len(x) - n + 1, n):
    db = 20 * np.log10(np.sqrt((x[i:i+n] ** 2).mean()) + 1e-9); out += str(max(0, min(9, int((db + 60) / 6))))
print(f'{a:.1f}: ' + ' '.join(out[i:i+10] for i in range(0, len(out), 10)))

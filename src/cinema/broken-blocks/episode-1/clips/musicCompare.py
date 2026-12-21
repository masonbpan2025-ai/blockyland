# The Age of Broken Blocks, episode 1: the music trial's mixes side by side (2026-12-03, EP/sound/clip01/MUSIC-TRIAL.md).
# For the orchestra (clip 1's own mix, EP/sound/clip01) and each music model's (music-trial/sound/<name>): the mix's
# loudness and peak, the music under each line and in the gaps, the music stem's own shape (loudness range, peak to
# loudness, brightness, how busy), the end of the clip and the seam (from soundMeasure.py's measurements.json), and
# what check-film-sound reads (the sweeps epicSound reports, from the mix's own report).
#   python3.10 musicCompare.py   -> music-trial/compare.json, compare.md
import json, os, subprocess, wave
import numpy as np
from scipy.signal import stft

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
D = os.path.join(ROOT, 'outputs', 'broken-blocks', 'episode 1 - Ashes of the Oath', 'sound', 'clip01')
T = os.path.join(D, 'music-trial')
SR = 48000
RUNS = {'epicsound': D, 'lyria-clip': os.path.join(T, 'sound', 'lyria-clip'), 'lyria-pro': os.path.join(T, 'sound', 'lyria-pro'), 'seed-audio': os.path.join(T, 'sound', 'seed-audio')}
GAPS = {'card': (13.3, 15.35), 'realms': (19.24, 21.75)}

def rd(p):
    with wave.open(p) as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64).reshape(-1, w.getnchannels()) / 32768
    return x

def ebur(p):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines()
    g = lambda k: float([l for l in out if l.strip().startswith(k)][-1].split()[1])
    return {'I': g('I:'), 'LRA': g('LRA:'), 'peak': g('Peak:')}

def db(v): return round(float(20 * np.log10(max(v, 1e-9))), 1)
def rms(x, a, b): s = x[int(a * SR):int(b * SR)]; return np.sqrt(np.mean(s ** 2)) if len(s) else 0

res = {}
for name, d in RUNS.items():
    m = json.load(open(os.path.join(d, 'measurements.json'), encoding='utf8'))
    rep = json.load(open(os.path.join(d, 'mix-report.json'), encoding='utf8'))
    mus = rd(os.path.join(d, 'stems', 'music.wav')); mono = mus.mean(axis=1)
    e = ebur(os.path.join(d, 'stems', 'music.wav'))
    f, t, Z = stft(mono, SR, nperseg=4096, noverlap=3072); P = np.abs(Z) ** 2
    act = P.sum(axis=0) > (P.sum(axis=0).max() * 1e-4)
    cen = float((f[:, None] * P[:, act]).sum() / P[:, act].sum())
    S = np.log1p(1000 * np.sqrt(P)); flux = np.maximum(0, np.diff(S, axis=1)).sum(axis=0); thr = flux.mean() + 2 * flux.std()
    on = int(((flux[1:-1] > thr) & (flux[1:-1] > flux[:-2]) & (flux[1:-1] > flux[2:])).sum())
    last = np.nonzero(np.abs(mono) > 10 ** (-60 / 20))[0]
    under = {l['id']: l['musicDB'] for l in m['lines']}
    over = {l['id']: l['voiceOverMusicDB'] for l in m['lines']}
    res[name] = {
        'mix': {'LUFS': m['loudness']['integratedLUFS'], 'truePeak': m['loudness']['truePeakDBTP'], 'LRA': m['loudness']['LRA']},
        'musicStem': {'LUFS': e['I'], 'LRA': e['LRA'], 'truePeak': e['peak'], 'peakToLoudness': round(e['peak'] - e['I'], 1),
                      'centroidHz': round(cen), 'onsetsPerSecond': round(on / 26.9, 2), 'lastSoundOver60dB': round(float(last[-1] / SR), 2) if len(last) else None},
        'musicUnderLines': under, 'voiceOverMusic': over,
        'musicInGaps': {k: db(rms(mono, a, b)) for k, (a, b) in GAPS.items()},
        'musicAtRaise': db(np.abs(mono[int(26.3 * SR):int(26.6 * SR)]).max()),
        'endOfClip': m['endOfClip']['music'], 'seam': {k: m['seam'][k] for k in ['joinedSamples', 'jumpAtSeam', 'jump99_9pctAround', 'dipDB']},
        'sweeps': len(rep.get('sweeps', [])), 'length': m['length']['samples'],
    }
json.dump(res, open(os.path.join(T, 'compare.json'), 'w'), indent=1)
rows = ['| | ' + ' | '.join(RUNS) + ' |', '| --- |' + ' --- |' * len(RUNS)]
def row(label, fn): rows.append(f'| {label} | ' + ' | '.join(str(fn(res[n])) for n in RUNS) + ' |')
row('the mix: integrated loudness (LUFS)', lambda r: r['mix']['LUFS'])
row('the mix: true peak (dBTP)', lambda r: r['mix']['truePeak'])
row('the mix: loudness range (LU)', lambda r: r['mix']['LRA'])
row('the mix: length (samples)', lambda r: f"{r['length']:,}")
row('check-film-sound (sweeps reported)', lambda r: 'clean' if r['sweeps'] == 0 else f"{r['sweeps']} sweeps")
row('music stem: loudness (LUFS)', lambda r: r['musicStem']['LUFS'])
row('music stem: loudness range (LU)', lambda r: r['musicStem']['LRA'])
row('music stem: peak over loudness (dB)', lambda r: r['musicStem']['peakToLoudness'])
row('music stem: brightness (spectral centroid, Hz)', lambda r: r['musicStem']['centroidHz'])
row('music stem: onsets a second (how busy)', lambda r: r['musicStem']['onsetsPerSecond'])
for l in ['n-open', 'n-five', 'n-five-qin']:
    row(f'music under `{l}` (dBFS) / voice over it (dB)', lambda r, l=l: f"{r['musicUnderLines'][l]} / {r['voiceOverMusic'][l]}")
row('music in the card gap 13.3-15.35 (dBFS RMS)', lambda r: r['musicInGaps']['card'])
row('music in the realms gap 19.24-21.75 (dBFS RMS)', lambda r: r['musicInGaps']['realms'])
row('music at the raise 26.3-26.6 (peak, dBFS)', lambda r: r['musicAtRaise'])
row('music: last sound over -60 dBFS (s)', lambda r: r['musicStem']['lastSoundOver60dB'])
row('music in the clip\'s last 100 ms (dBFS)', lambda r: r['endOfClip']['last100msDB'])
row('seam: joined samples = the sum; jump vs the 99.9th percentile; dip (dB)', lambda r: f"{r['seam']['joinedSamples']:,}; {r['seam']['jumpAtSeam']} vs {r['seam']['jump99_9pctAround']}; {r['seam']['dipDB']}")
open(os.path.join(T, 'compare.md'), 'w', encoding='utf8').write('\n'.join(rows) + '\n')
print('\n'.join(rows))

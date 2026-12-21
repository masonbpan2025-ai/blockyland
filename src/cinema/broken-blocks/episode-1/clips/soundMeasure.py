# The Age of Broken Blocks, episode 1: a clip's soundtrack measured from the rendered track (no browser; after
# clips/soundExport.mjs). ANNOTATED_COMMON.md §10, "Sound".
#   python3.10 src/cinema/broken-blocks/episode-1/clips/soundMeasure.py "<EP>/sound/clip01" [--next=<later clip's mix.wav>]
#        [--bundle=<the clip's theater folder>]
#   python3.10 .../soundMeasure.py --compare <a.wav> <b.wav>     (two tracks sample by sample; exit 1 if they differ)
# clips/soundJob.sh runs it (step `measure`), with --next and --bundle when those exist.
# Reads <dir>/mix.wav, <dir>/stems/{voice,story,amb,music}.wav and <dir>/mix-report.json; writes <dir>/measurements.json,
# <dir>/measurements.md (the tables) and <dir>/sound-picture.png (spectrogram, waveforms by stem, shots, lines, cues).
#  - length: the track against the picture's frames, to the sample (the joining rule);
#  - loudness: integrated (EBU R128, ffmpeg ebur128) and true peak; each shot's level; the voice over the beds under
#    each line (the voice stem against the ambience and the music, on the line's voiced 20 ms windows);
#  - the meaningful sounds (guideline 13): where the voice and story stems really sound (20 ms windows over -45 dBFS,
#    pauses under 0.25 s merged), each named by the cues it holds, and every gap between them: none over 3 s;
#  - the seams: the track's last 100 ms stem by stem (a story sound or the music must have died), and the track joined
#    end to start with a later clip (--next) or with itself: no click (the jump in samples at the seam against the
#    track's own), no gap (the level in 20 ms windows over the seam), no overlap (the joined length is the sum);
#  - each story sound (a meaningful cue that is not a line): where it really starts against its cue (10 ms windows), its
#    loudest 10 ms, the beds in the 300 ms before it and how far it stands over them, the voice at its peak;
#  - with --bundle: the bundle's soundtrack.mp3 against mix.wav (decoded with ffmpeg): its lag by cross-correlation,
#    its length, and whether it is this mix at all (the correlation; a bundle built from an older mix is low).
import json, sys, os, re, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def read(f):
    w = wave.open(f); sr = w.getframerate(); ch = w.getnchannels(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768; w.close()
    return x.reshape(-1, ch), sr
if len(sys.argv) > 3 and sys.argv[1] == '--compare':  # two tracks sample by sample (an earlier clip's export against its own)
    (a, _), (b, _) = read(sys.argv[2]), read(sys.argv[3])
    same = a.shape == b.shape; d = float(np.abs(a - b).max()) if same else None
    res = {'a': sys.argv[2], 'b': sys.argv[3], 'samplesA': len(a), 'samplesB': len(b), 'sameLength': same,
           'maxDiff': d, 'identical': bool(same and d <= 2 / 32768)}
    print(json.dumps(res)); sys.exit(0 if res['identical'] else 1)
if len(sys.argv) > 2 and sys.argv[1] == '--onsets':  # where a take sounds (10 ms windows): the runs over -24 dB under its
    # peak, joined across gaps under 60 ms, each with its start, its loudest 10 ms and its end; to slice a take's events
    # (two strikes, a cheer's start) by measurement (clip 4)
    for f in sys.argv[2:]:
        x, sr = read(f); m = np.abs(x).max(1); n = len(m) // (sr // 100); w = m[:n * (sr // 100)].reshape(n, -1).max(1)
        db = 20 * np.log10(np.maximum(w, 1e-9)); top = db.max(); on = db > top - 24; runs = []; i = 0
        while i < n:
            if on[i]:
                j = i
                while j < n and (on[j] or (j + 6 < n and on[j:j + 6].any())): j += 1
                k = i + int(np.argmax(db[i:j])); runs.append(f'{i / 100:.2f}-{j / 100:.2f} (peak {k / 100:.2f}, {db[k]:.1f} dBFS)'); i = j
            else: i += 1
        print(f'{os.path.basename(f)}: {len(x) / sr:.3f} s, peak {top:.1f} dBFS: ' + '; '.join(runs))
    sys.exit(0)
D = sys.argv[1]
NEXT = next((a[7:] for a in sys.argv[2:] if a.startswith('--next=')), None)
BUNDLE = next((a[9:] for a in sys.argv[2:] if a.startswith('--bundle=')), None)
rep = json.load(open(os.path.join(D, 'mix-report.json'), encoding='utf8'))
mix, SR = read(os.path.join(D, 'mix.wav'))
stems = {k: read(os.path.join(D, 'stems', k + '.wav'))[0] for k in ['voice', 'story', 'amb', 'music']}
pic = rep['picture']; shots = pic['shots']; fps = pic['fps']; END = len(mix) / SR
frames_expected = round(sum(1 for _ in [0]) and round(pic['end'] * fps))
db = lambda v: 20 * np.log10(max(v, 1e-12))
rms = lambda x: float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0
W = int(.02 * SR)
def win_rms(x):  # 20 ms windows, mono
    m = x.mean(axis=1) if x.ndim == 2 else x
    n = len(m) // W; return np.sqrt(np.mean(np.square(m[:n * W].reshape(n, W)), axis=1))
out = {'made': rep['made'], 'seconds': END}

# ---- length (the joining rule)
want = round(round(pic['end'] * fps) / fps * SR)
out['length'] = {'samples': len(mix), 'pictureFrames': round(pic['end'] * fps), 'fps': fps, 'samplesForPicture': want, 'exact': len(mix) == want}

# ---- loudness
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', os.path.join(D, 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
summ = r[r.rfind('Summary:'):]
I = float(re.search(r'I:\s+(-?[\d.]+) LUFS', summ).group(1)); LRA = float(re.search(r'LRA:\s+(-?[\d.]+) LU', summ).group(1))
TP = float(re.search(r'True peak:\s+Peak:\s+(-?[\d.]+|-inf) dBFS', summ, re.S).group(1))
out['loudness'] = {'integratedLUFS': I, 'LRA': LRA, 'truePeakDBTP': TP, 'samplePeakDBFS': round(db(np.abs(mix).max()), 2), 'samplesAtFullScale': int((np.abs(mix) >= 32767 / 32768).sum())}
mixw = win_rms(mix); bedsw = win_rms(stems['amb'] + stems['music'])
cuts = [s['at'] for s in shots] + [END]
out['shots'] = []
for i, s in enumerate(shots):
    a, b = int(cuts[i] / .02), int(cuts[i + 1] / .02)
    out['shots'].append({'shot': s['id'], 'from': round(cuts[i], 3), 'to': round(cuts[i + 1], 3), 'mixDB': round(db(np.sqrt(np.mean(mixw[a:b] ** 2))), 1), 'bedsDB': round(db(np.sqrt(np.mean(bedsw[a:b] ** 2))), 1)})

# ---- the voice over the beds under each line
vw = win_rms(stems['voice']); aw = win_rms(stems['amb']); mw = win_rms(stems['music']); sw = win_rms(stems['story'])
lines = [c for c in rep['cues'] if c['kind'] == 'VOICE' and c.get('id') and not c.get('recipe')]
out['lines'] = []
for c in lines:
    a, b = int(c['from'] / .02), int(c['to'] / .02); v = vw[a:b]; on = v > v.max() * 10 ** (-30 / 20)
    sel = lambda w: np.sqrt(np.mean(w[a:b][on] ** 2))
    out['lines'].append({'id': c['id'], 'from': c['from'], 'to': c['to'], 'voiceDB': round(db(sel(vw)), 1), 'ambDB': round(db(sel(aw)), 1), 'musicDB': round(db(sel(mw)), 1),
        'voiceOverAmbDB': round(db(sel(vw)) - db(sel(aw)), 1), 'voiceOverMusicDB': round(db(sel(vw)) - db(sel(mw)), 1), 'voiceOverBedsDB': round(db(sel(vw)) - db(np.sqrt(sel(aw) ** 2 + sel(mw) ** 2)), 1)})
# the story sounds against the voice they fall under (the narrator must stay clear)
out['storyUnderVoice'] = []
for c in rep['cues']:
    if not c.get('meaningful') or not c.get('recipe'): continue
    a, b = int(c['from'] / .02), max(int(c['from'] / .02) + 1, int(c['to'] / .02))
    s_ = sw[a:b]; v_ = vw[a:b]
    out['storyUnderVoice'].append({'cue': c.get('what') or c.get('recipe'), 'from': c['from'], 'to': c['to'], 'storyPeakWindowDB': round(db(s_.max()), 1), 'voiceSameWindowsDB': round(db(np.sqrt(np.mean(v_ ** 2))), 1)})

# ---- each story sound against the beds it must stand over, and where it really starts (10 ms windows)
W10 = int(.01 * SR)
def win10(x):
    m = x.mean(axis=1) if x.ndim == 2 else x
    n = len(m) // W10; return np.sqrt(np.mean(np.square(m[:n * W10].reshape(n, W10)), axis=1))
s10 = win10(stems['story']); v10 = win10(stems['voice']); b10 = win10(stems['amb'] + stems['music'])
out['storySounds'] = []
for c in rep['cues']:
    if not c.get('meaningful') or c['kind'] == 'VOICE' or not c.get('recipe'): continue
    a = max(0, int((c['from'] - .05) / .01)); b = min(len(s10), max(a + 1, int(min(c['to'], c['from'] + 1.5) / .01) + 1))
    seg = s10[a:b]
    if not len(seg): continue
    pk = int(np.argmax(seg)); onset = a + int(np.argmax(seg > seg[pk] * 10 ** (-12 / 20)))
    bed = b10[max(0, int((c['from'] - .3) / .01)): max(1, int(c['from'] / .01))]
    bedDB = db(np.sqrt(np.mean(bed ** 2))) if len(bed) else -120.0
    out['storySounds'].append({'cue': c.get('id') or c['recipe'], 'what': c.get('what', ''), 'at': c['from'],
        'onset': round(onset * .01, 3), 'onsetLateMs': round((onset * .01 - c['from']) * 1000),
        'peakAt': round((a + pk) * .01, 3), 'peak10msDB': round(db(seg[pk]), 1), 'voiceAtPeakDB': round(db(v10[a + pk]), 1),
        'bedsBeforeDB': round(bedDB, 1), 'overBedsDB': round(db(seg[pk]) - bedDB, 1)})

# ---- meaningful sounds, from the rendered stems
mean = np.sqrt(vw ** 2 + sw ** 2); on = mean > 10 ** (-45 / 20)
spans = []; k = 0; n = len(on)
while k < n:
    if on[k]:
        j = k
        while j < n and on[j]: j += 1
        if spans and (k - spans[-1][1]) * .02 < .25: spans[-1][1] = j
        else: spans.append([k, j])
        k = j
    else: k += 1
spans = [(a * .02, b * .02) for a, b in spans]
def names(a, b):
    return [c.get('id') if c['kind'] == 'VOICE' and not c.get('recipe') else (c.get('what') or c.get('recipe')) for c in rep['cues'] if c.get('meaningful') and c['from'] < b and c['to'] > a]
table = []; prev = 0.0
for a, b in spans:
    table.append({'gap': True, 'from': round(prev, 2), 'to': round(a, 2), 'seconds': round(a - prev, 2)}) if a - prev > .001 else None
    table.append({'gap': False, 'from': round(a, 2), 'to': round(b, 2), 'seconds': round(b - a, 2), 'what': names(a, b)}); prev = b
table.append({'gap': True, 'from': round(prev, 2), 'to': round(END, 3), 'seconds': round(END - prev, 2), 'end': True})
# pauses inside a line (a pause over 3 s inside a recording is a gap too)
out['meaningful'] = table
gaps = [t for t in table if t['gap']]
# the same by the recordings and cues as scheduled (a recording's whole length, its quiet breath included)
cs = sorted([(c['from'], c['to']) for c in rep['cues'] if c.get('meaningful') and not c.get('missing')]); merged = []
for a, b in cs:
    if merged and a <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], b)
    else: merged.append([a, b])
byRec = [round(merged[0][0], 3)] + [round(merged[i + 1][0] - merged[i][1], 3) for i in range(len(merged) - 1)] + [round(END - merged[-1][1], 3)]
out['gapsByRecordings'] = {'spans': [[round(a, 3), round(b, 3)] for a, b in merged], 'gaps': byRec, 'silentStart': byRec[0], 'silentEnd': byRec[-1], 'longest': max(byRec)}
out['gaps'] = {'longest': max(t['seconds'] for t in gaps), 'over3s': [t for t in gaps if t['seconds'] > 3], 'silentStart': gaps[0]['seconds'] if table[0]['gap'] else 0, 'silentEnd': gaps[-1]['seconds']}

# ---- the seam
tail = int(.1 * SR)
out['endOfClip'] = {k: {'last100msDB': round(db(rms(v[-tail:])), 1), 'peakWindowDB': round(db(win_rms(v).max()), 1)} for k, v in stems.items()}
NOOPEN = os.path.join(D, 'stems', 'noopen.wav')
nxt = read(NEXT)[0] if NEXT else read(NOOPEN)[0] if os.path.exists(NOOPEN) else mix
joined = np.concatenate([mix, nxt]); seam = len(mix)
d = np.abs(np.diff(joined.mean(axis=1)))
around = d[seam - int(.005 * SR): seam + int(.005 * SR)].max()
ref = np.percentile(np.concatenate([d[seam - SR: seam - int(.05 * SR)], d[seam + int(.05 * SR): seam + SR]]), 99.9)
jw = win_rms(joined); s0 = seam // W
out['seam'] = {'with': os.path.basename(NEXT) if NEXT else 'the clip itself, its end into its start without the opening fade (stems/noopen.wav: the start a clip has in the middle of the movie; no later clip has a soundtrack yet)' if os.path.exists(NOOPEN) else 'the clip itself, end into start',
    'joinedSamples': len(joined), 'sumOfParts': len(mix) + len(nxt), 'noOverlapNoGap': len(joined) == len(mix) + len(nxt),
    'jumpAtSeam': round(float(around), 5), 'jump99_9pctAround': round(float(ref), 5), 'click': bool(around > 2 * ref),
    'levelsOverSeamDB': [round(db(v), 1) for v in jw[s0 - 5: s0 + 5]], 'beforeDB': round(db(np.sqrt(np.mean(jw[s0 - 15: s0 - 5] ** 2))), 1), 'afterDB': round(db(np.sqrt(np.mean(jw[s0 + 5: s0 + 15] ** 2))), 1)}
out['seam']['dipDB'] = round(min(out['seam']['levelsOverSeamDB']) - min(out['seam']['beforeDB'], out['seam']['afterDB']), 1)
# ---- the bundle's soundtrack against this mix
if BUNDLE:
    mp3f = os.path.join(BUNDLE, 'soundtrack.mp3')
    if os.path.exists(mp3f):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
        dec = np.frombuffer(raw, '<i2').astype(np.float64) / 32768; mono = mix.mean(axis=1)
        nn = 1 << int(np.ceil(np.log2(len(mono) + len(dec))))
        xc = np.fft.irfft(np.fft.rfft(dec, nn) * np.conj(np.fft.rfft(mono, nn)), nn); lag = int(np.argmax(xc))
        corr = float(xc[lag] / (np.linalg.norm(dec) * np.linalg.norm(mono) + 1e-12)); lag = lag - nn if lag > nn // 2 else lag
        out['sync'] = {'bundle': BUNDLE, 'mp3Samples': len(dec), 'mixSamples': len(mono), 'lagSamples': lag, 'lagMs': round(lag / SR * 1000, 2),
                       'correlation': round(corr, 3), 'thisMix': corr > .9, 'aligned': abs(lag) <= SR // 1000,
                       'mp3Newer': os.path.getmtime(mp3f) >= os.path.getmtime(os.path.join(D, 'mix.wav'))}
    else: out['sync'] = {'bundle': BUNDLE, 'missing': 'soundtrack.mp3'}
json.dump(out, open(os.path.join(D, 'measurements.json'), 'w', encoding='utf8'), indent=1)

# ---- the tables, as markdown
L = [f"Measured {out['made']} from `mix.wav` and its stems ({END:.4f} s, {len(mix)} samples at {SR} Hz).", '',
     f"- **Length:** {len(mix)} samples; the picture's {out['length']['pictureFrames']} frames at {fps} fps are {want}: {'exact' if out['length']['exact'] else 'NOT EXACT'}.",
     f"- **Loudness:** integrated {I} LUFS, loudness range {LRA} LU, true peak {TP} dBTP, sample peak {out['loudness']['samplePeakDBFS']} dBFS, {out['loudness']['samplesAtFullScale']} samples at full scale.", '',
     '| Meaningful sound or gap | From | To | Seconds | What |', '| --- | --- | --- | --- | --- |']
for t in table:
    L.append(f"| {'gap' + (' (silent end)' if t.get('end') else ' (silent start)' if t['from'] == 0 else '') if t['gap'] else 'sound'} | {t['from']:.2f} | {t['to']:.2f} | {t['seconds']:.2f} | {'' if t['gap'] else ', '.join(map(str, t['what']))} |")
L += ['', f"By the recordings as scheduled (each line's whole recording, its quiet breath included): spans {out['gapsByRecordings']['spans']}; gaps {out['gapsByRecordings']['gaps']} s; silent start {out['gapsByRecordings']['silentStart']} s, silent end {out['gapsByRecordings']['silentEnd']} s, longest {out['gapsByRecordings']['longest']} s."]
L += ['', '| Line | Voice dBFS | Ambience | Music | Voice over ambience | over music | over both |', '| --- | --- | --- | --- | --- | --- | --- |']
for l in out['lines']:
    L.append(f"| `{l['id']}` {l['from']:.2f}-{l['to']:.2f} | {l['voiceDB']} | {l['ambDB']} | {l['musicDB']} | {l['voiceOverAmbDB']} dB | {l['voiceOverMusicDB']} dB | {l['voiceOverBedsDB']} dB |")
L += ['', '| Shot | From | To | Mix dBFS (RMS) | Beds dBFS |', '| --- | --- | --- | --- | --- |']
for s in out['shots']: L.append(f"| {s['shot']} | {s['from']:.2f} | {s['to']:.2f} | {s['mixDB']} | {s['bedsDB']} |")
L += ['', '| Stem | Last 100 ms dBFS | Its loudest 20 ms dBFS |', '| --- | --- | --- |']
for k, v in out['endOfClip'].items(): L.append(f"| {k} | {v['last100msDB']} | {v['peakWindowDB']} |")
sm = out['seam']
L += ['', f"- **Seam** (joined with {sm['with']}): {sm['joinedSamples']} samples = {sm['sumOfParts']} (no gap, no overlap: {sm['noOverlapNoGap']}); the largest sample jump within 5 ms of the seam {sm['jumpAtSeam']} against {sm['jump99_9pctAround']} (99.9th percentile of the second around it): click {sm['click']}; 20 ms levels over the seam {sm['levelsOverSeamDB']} dBFS, {sm['beforeDB']} before and {sm['afterDB']} after (dip {sm['dipDB']} dB)."]
L += ['', '| Story sound | Cue at | Starts | Late (ms) | Loudest 10 ms dBFS | Beds before dBFS | Over the beds | Voice at its peak |', '| --- | --- | --- | --- | --- | --- | --- | --- |']
for t in out['storySounds']:
    L.append(f"| `{t['cue']}` {t['what'][:60]} | {t['at']:.2f} | {t['onset']:.2f} | {t['onsetLateMs']} | {t['peak10msDB']} | {t['bedsBeforeDB']} | {t['overBedsDB']} dB | {t['voiceAtPeakDB'] if t['voiceAtPeakDB'] > -100 else 'silent'} |")
if 'sync' in out:
    y = out['sync']
    L += ['', f"- **Sync** (the bundle's soundtrack.mp3): missing" if y.get('missing') else
          f"- **Sync** (the bundle's soundtrack.mp3 against mix.wav): lag {y['lagSamples']} samples ({y['lagMs']} ms): {'aligned' if y['aligned'] else 'NOT ALIGNED'}; correlation {y['correlation']}: {'this mix' if y['thisMix'] else 'NOT THIS MIX (build again)'}; {y['mp3Samples']} samples against {y['mixSamples']}."]
open(os.path.join(D, 'measurements.md'), 'w', encoding='utf8').write('\n'.join(L) + '\n')

# ---- the picture of the sound
PX = 1800; H_SPEC = 420; H_W = 70; TOP = 60; LEFT = 70
names_ = ['mix', 'voice', 'story', 'amb', 'music']; cols = {'mix': (230, 230, 230), 'voice': (255, 214, 102), 'story': (255, 120, 90), 'amb': (110, 200, 140), 'music': (130, 160, 255)}
Hh = TOP + H_SPEC + 20 + len(names_) * (H_W + 6) + 120
img = Image.new('RGB', (LEFT + PX + 20, Hh), (14, 16, 20)); g = ImageDraw.Draw(img)
try: font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 13); fontS = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 11)
except Exception: font = fontS = ImageFont.load_default()
X = lambda t: LEFT + int(t / END * PX)
# spectrogram (log frequency 40 Hz-16 kHz), from the mix in mono
m = mix.mean(axis=1); N = 4096; hop = max(1, len(m) // PX); win = np.hanning(N); fr = np.fft.rfftfreq(N, 1 / SR)
cols_ = []
for i in range(PX):
    seg = m[i * hop: i * hop + N]
    if len(seg) < N: seg = np.pad(seg, (0, N - len(seg)))
    cols_.append(20 * np.log10(np.abs(np.fft.rfft(seg * win)) + 1e-9))
S_ = np.array(cols_).T
fy = np.geomspace(40, 16000, H_SPEC)[::-1]; idx = np.searchsorted(fr, fy)
S_ = S_[np.clip(idx, 0, len(fr) - 1)]
top = S_.max(); v = np.clip((S_ - (top - 90)) / 90, 0, 1)
stops = np.array([[0, 0, 4], [40, 11, 84], [120, 28, 109], [187, 55, 84], [237, 105, 37], [251, 180, 26], [252, 255, 164]], float)
pos = v * (len(stops) - 1); lo = np.floor(pos).astype(int).clip(0, len(stops) - 2); fpos = (pos - lo)[..., None]
rgb = (stops[lo] * (1 - fpos) + stops[lo + 1] * fpos).astype(np.uint8)
img.paste(Image.fromarray(rgb, 'RGB'), (LEFT, TOP))
for f in [50, 100, 200, 500, 1000, 2000, 5000, 10000]:
    y = TOP + int(np.argmin(np.abs(fy - f))); g.line([(LEFT - 6, y), (LEFT, y)], fill=(200, 200, 200)); g.text((6, y - 7), f'{f if f < 1000 else str(f // 1000) + "k"} Hz', fill=(200, 200, 200), font=fontS)
# waveforms by stem
y0 = TOP + H_SPEC + 20
for k, nm in enumerate(names_):
    x = (mix if nm == 'mix' else stems[nm]).mean(axis=1); yc = y0 + k * (H_W + 6) + H_W // 2
    pk = float(np.abs(x).max()) or 1e-9; x = x / pk  # each row scaled to its own peak (written beside it)
    g.text((6, yc - 14), nm, fill=cols[nm], font=font); g.text((6, yc + 2), f'{db(pk):.0f} dBFS', fill=cols[nm], font=fontS)
    for i in range(PX):
        seg = x[i * hop: (i + 1) * hop]
        if len(seg): a, b = seg.min(), seg.max(); g.line([(LEFT + i, yc - int(b * H_W / 2)), (LEFT + i, yc - int(a * H_W / 2))], fill=cols[nm])
yb = y0 + len(names_) * (H_W + 6)
# shots, lines, cues, gaps, seconds
for i, s in enumerate(shots):
    x = X(s['at']); g.line([(x, TOP - 4), (x, yb)], fill=(255, 255, 255) if i else (120, 120, 120), width=1)
    g.text((x + 3, TOP - 30 + (i % 2) * 13), s['id'], fill=(235, 235, 235), font=fontS)
for t in range(0, int(END) + 1):
    g.line([(X(t), yb), (X(t), yb + 5)], fill=(180, 180, 180)); g.text((X(t) - 4, yb + 6), str(t), fill=(180, 180, 180), font=fontS)
ly = yb + 24
for l in out['lines']:
    g.rectangle([X(l['from']), ly, X(l['to']), ly + 14], fill=(120, 95, 30)); g.text((X(l['from']) + 3, ly + 1), l['id'], fill=(255, 235, 170), font=fontS)
for c in rep['cues']:
    if c.get('meaningful') and c.get('recipe'):
        lab = (c.get('what') or c['recipe'])[:60]; tw = g.textlength(lab, font=fontS); x0 = X(c['from']) + 2
        if x0 + tw > LEFT + PX: x0 = X(c['from']) - 2 - tw
        g.line([(X(c['from']), TOP), (X(c['from']), yb)], fill=(255, 90, 70)); g.text((x0, ly + 18 + 12 * (c['recipe'] == 'crowd') + 24 * (c['recipe'] == 'crossbowRaise')), lab, fill=(255, 140, 120), font=fontS)
for t in table:
    if t['gap']: g.rectangle([X(t['from']), ly + 62, X(t['to']), ly + 72], fill=(70, 70, 140)); g.text((X(t['from']) + 2, ly + 74), f"gap {t['seconds']:.2f} s", fill=(160, 160, 230), font=fontS)
CLIP_NO = int(m.group(1)) if (m := re.search(r'clip(\d+)', rep.get('page', ''))) else 1  # the page names its clip
g.text((LEFT, 6), f"Clip {CLIP_NO} soundtrack: spectrogram of the mix (log frequency), waveforms by stem (each row to its own peak); white lines = cuts, red = story sounds, gold bars = lines, blue = gaps without a meaningful sound. {I} LUFS, true peak {TP} dBTP", fill=(240, 240, 240), font=font)
img.save(os.path.join(D, 'sound-picture.png'))
print('\n'.join(L))
print('wrote', os.path.join(D, 'sound-picture.png'))

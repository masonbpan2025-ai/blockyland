# The Age of Broken Blocks, episode 1: the music trial's pieces, read and fitted to clip 1's picture (2026-12-03,
# EP/sound/clip01/MUSIC-TRIAL.md). A music model will not hit 13.3 s or 26.38 s by itself, so its piece is edited,
# never stretched: cut where the music changes, on a beat, with an equal-power crossfade inside the music, and ended on
# the raise with a short fade. Then it is levelled so that clip 1's music stem (the piece at levels.music, ducked
# under the lines, coming up with the opening) has the orchestra's loudness: only the music differs.
#
#   python3.10 musicFit.py analyse <raw.mp3> [...]            -> music-trial/analysis/<id>.json and .png
#   python3.10 musicFit.py fit <name> [...]                    -> public/cinema-broken-g4/music/clip01-<name>.wav
#        (the cuts: clips/musicFits.json; the clip's lines and the orchestra's stem: EP/sound/clip01)
import json, os, subprocess, sys, tempfile
import numpy as np
from scipy.signal import stft, butter, sosfilt, find_peaks

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
EP = os.path.join(ROOT, 'outputs', 'broken-blocks', 'episode 1 - Ashes of the Oath')
D = os.path.join(EP, 'sound', 'clip01')
TRIAL = os.path.join(D, 'music-trial')
PUB = os.path.join(ROOT, 'public', 'cinema-broken-g4', 'music')
SR = 48000
N = 1385600  # clip 1: 866 frames at 30 fps
OPEN = 1.0  # clip 1's MIX.open (story.fadeIn)

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, 2).astype(np.float64)

def write_wav(path, x):
    import wave
    y = np.clip(np.round(x * 32767), -32768, 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())

def lufs(x):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: p = f.name
    write_wav(p, x)
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    os.unlink(p)
    I = [l for l in out.splitlines() if l.strip().startswith('I:')][-1]
    P = [l for l in out.splitlines() if l.strip().startswith('Peak:')][-1]
    return float(I.split()[1]), float(P.split()[1])

def db(x): return 20 * np.log10(np.maximum(x, 1e-9))

def onsets(x):
    """The onset envelope (spectral flux of the log spectrum, 10.7 ms a step) and a low band's (drums: 40-200 Hz)."""
    m = x.mean(axis=1)
    f, t, Z = stft(m, SR, nperseg=2048, noverlap=2048 - 512)
    S = np.log1p(1000 * np.abs(Z))
    flux = np.maximum(0, np.diff(S, axis=1))
    full = flux.sum(axis=0); low = flux[(f >= 40) & (f <= 200)].sum(axis=0)
    tt = t[1:]
    return tt, full / (full.max() + 1e-9), low / (low.max() + 1e-9)

def tempo(tt, env, lo=50, hi=160):
    hop = tt[1] - tt[0]; e = env - env.mean()
    ac = np.correlate(e, e, 'full')[len(e) - 1:]
    lags = np.arange(len(ac)) * hop; bpm = 60 / np.maximum(lags, 1e-9)
    ok = (bpm >= lo) & (bpm <= hi)
    i = np.argmax(np.where(ok, ac, -np.inf)); period = lags[i]
    # the phase: the beat grid that collects the most onset strength
    best = (0, -1)
    for ph in np.arange(0, period, hop):
        idx = np.round((np.arange(ph, tt[-1], period) - tt[0]) / hop).astype(int); idx = idx[(idx >= 0) & (idx < len(env))]
        s = env[idx].sum()
        if s > best[1]: best = (ph, s)
    beats = np.arange(best[0], tt[-1], period)
    return 60 / period, beats

def analyse(path):
    x = load(path); name = os.path.splitext(os.path.basename(path))[0]
    tt, full, low = onsets(x)
    bpm, beats = tempo(tt, full)
    hop = int(.25 * SR); rms = [float(db(np.sqrt(np.mean(x[i:i + hop] ** 2)))) for i in range(0, len(x), hop)]
    pk, _ = find_peaks(full, height=.25, distance=int(.15 / (tt[1] - tt[0])))
    lp, _ = find_peaks(low, height=.3, distance=int(.15 / (tt[1] - tt[0])))
    L, P = lufs(x)
    # the last sound: the last 50 ms window within 40 dB of the loudest
    w = int(.05 * SR); e = np.array([np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, len(x) - w, w)]); thr = e.max() * 10 ** (-40 / 20)
    last = (np.nonzero(e > thr)[0][-1] + 1) * w / SR
    sub = x.mean(axis=1); lowE = sosfilt(butter(4, 60, 'lp', fs=SR, output='sos'), sub)
    res = {'id': name, 'seconds': round(len(x) / SR, 3), 'lufs': L, 'peak': P, 'bpm': round(float(bpm), 1), 'beats': [round(float(b), 3) for b in beats],
           'onsets': [round(float(tt[i]), 3) for i in pk], 'lowHits': [round(float(tt[i]), 3) for i in lp], 'rms250ms': [round(r, 1) for r in rms],
           'lastSoundEnds': round(float(last), 2), 'under60HzShareDB': round(float(db(np.sqrt(np.mean(lowE ** 2))) - db(np.sqrt(np.mean(sub ** 2)))), 1)}
    os.makedirs(os.path.join(TRIAL, 'analysis'), exist_ok=True)
    json.dump(res, open(os.path.join(TRIAL, 'analysis', name + '.json'), 'w'), indent=1)
    picture(x, res, os.path.join(TRIAL, 'analysis', name + '.png'), title=f"{name}: {res['seconds']} s, {res['bpm']} BPM by onsets, {L} LUFS")
    return res

def picture(x, res, out, title='', marks=()):
    from PIL import Image, ImageDraw
    W, Hs, He = 1600, 300, 140
    m = x.mean(axis=1); f, t, Z = stft(m, SR, nperseg=4096, noverlap=4096 - 1024)
    S = db(np.abs(Z) + 1e-9); keep = f <= 6000; S = S[keep]; f = f[keep]
    # log-frequency rows
    rows = np.geomspace(40, 6000, Hs); ri = np.searchsorted(f, rows).clip(0, len(f) - 1)
    cols = np.linspace(0, S.shape[1] - 1, W).astype(int); A = S[ri][:, cols][::-1]
    A = np.clip((A - (A.max() - 70)) / 70, 0, 1)
    img = Image.new('RGB', (W, Hs + He + 40), (12, 12, 16)); d = ImageDraw.Draw(img)
    rgb = (np.stack([A ** .7, A ** 1.5, A ** 3], -1) * 255).astype(np.uint8)
    img.paste(Image.fromarray(rgb), (0, 20))
    dur = len(x) / SR; X = lambda s: int(s / dur * (W - 1))
    env = np.array([np.sqrt(np.mean(x[i:i + 480] ** 2)) for i in range(0, len(x), 480)])
    ed = np.clip((db(env) + 60) / 60, 0, 1); y0 = 20 + Hs + He
    for i in range(len(ed) - 1): d.line([(X(i * .01), y0 - ed[i] * He), (X((i + 1) * .01), y0 - ed[i + 1] * He)], fill=(120, 200, 255))
    for b in res.get('beats', []): d.line([(X(b), 20 + Hs), (X(b), 20 + Hs + 8)], fill=(90, 90, 90))
    for o in res.get('lowHits', []): d.line([(X(o), 20 + Hs), (X(o), y0)], fill=(255, 120, 60))
    for s in range(0, int(dur) + 1): d.line([(X(s), 20 + Hs + He), (X(s), 20 + Hs + He + 6)], fill=(200, 200, 200)); d.text((X(s) + 2, 20 + Hs + He + 8), str(s), fill=(200, 200, 200))
    for (s, lab, col) in marks: d.line([(X(s), 20), (X(s), y0)], fill=col); d.text((X(s) + 2, 22), lab, fill=col)
    d.text((4, 4), title, fill=(230, 230, 230))
    img.save(out)

def lines_env():
    """clip 1's music stem gain, as the mix sets it (sound.js mixClip): the opening ramp (`open`, linear), levels.music
    and levels.master,
    and the duck under each story line (setTargetAtTime to duck.music from 0.12 s before the line, time constant .06;
    back to 1 from .05 s after it, .3). Only the lines duck the beds, not the story sounds."""
    r = json.load(open(os.path.join(D, 'mix-report.json'), encoding='utf8'))
    L = r['levels']['music']; duck = r['duck']['music']; t = np.arange(N) / SR
    events = []
    for c in r['cues']:
        if c.get('kind') == 'VOICE' and 'recipe' not in c: events += [(max(0, c['from'] - .12), 10 ** (duck / 20), .06), (c['to'] + .05, 1.0, .3)]
    events.sort()
    v = np.ones(N)
    for k, (te, target, tc) in enumerate(events):
        i1 = min(N, int(round(te * SR))); nxt = min(N, int(round(events[k + 1][0] * SR))) if k + 1 < len(events) else N
        start = v[i1 - 1] if i1 > 0 else 1.0
        v[i1:nxt] = target + (start - target) * np.exp(-((np.arange(i1, nxt) - i1) / SR) / tc)
    op = OPEN
    openr = np.clip(t / op, 0, 1) if op else np.ones(N)
    return v * openr * 10 ** ((L + r['levels'].get('master', 0)) / 20), r  # the stems are exported through the master

def fit(name):
    F = json.load(open(os.path.join(HERE, 'musicFits.json'), encoding='utf8'))[name]
    x = load(os.path.join(TRIAL, 'raw', F['take'] + '.mp3'))
    segs = F['segments']; xf = F.get('xfade', .25); out = np.zeros((N, 2))
    t = np.arange(N) / SR
    # each segment: from its picture time `at` to the next one's, the take from `from`; equal-power crossfades
    weights = []
    for i, s in enumerate(segs):
        a = s['at']; b = segs[i + 1]['at'] if i + 1 < len(segs) else N / SR
        w = np.zeros(N)
        lo = a - xf / 2 if i else -1; hi = b + xf / 2 if i + 1 < len(segs) else N / SR + 1
        inside = (t >= lo) & (t < hi); w[inside] = 1
        if i:  # fade in
            r = (t >= a - xf / 2) & (t < a + xf / 2); w[r] = np.sin((t[r] - (a - xf / 2)) / xf * np.pi / 2)
        if i + 1 < len(segs):
            r = (t >= b - xf / 2) & (t < b + xf / 2); w[r] = np.cos((t[r] - (b - xf / 2)) / xf * np.pi / 2)
        src = np.round((t - a + s['from']) * SR).astype(int); ok = inside & (src >= 0) & (src < len(x))
        out[ok] += x[src[ok]] * w[ok, None]
        weights.append(w)
    e0, e1 = F['endFade']
    fade = np.ones(N); r = (t >= e0) & (t < e1); fade[r] = np.cos((t[r] - e0) / (e1 - e0) * np.pi / 2) ** 2; fade[t >= e1] = 0
    out *= fade[:, None]
    # the level: the stem as the mix makes it, at the orchestra's loudness
    g, rep = lines_env()
    target, _ = lufs(load(os.path.join(D, 'stems', 'music.wav')))
    L0, _ = lufs(out * g[:, None])
    gain = target - L0; out *= 10 ** (gain / 20)
    peak = float(np.abs(out).max()); head = 0.0
    if peak > 10 ** (-1 / 20): head = db(peak) + 1; out /= 10 ** (head / 20)
    os.makedirs(PUB, exist_ok=True)
    pth = os.path.join(PUB, f'clip01-{name}.wav'); write_wav(pth, out)
    Ls, Ps = lufs(out * g[:, None] * 10 ** (head / 20))
    res = {'name': name, 'take': F['take'], 'segments': segs, 'xfade': xf, 'endFade': [e0, e1], 'file': pth, 'samples': N,
           'gainAppliedDB': round(float(gain), 2), 'cueGainDB': round(float(head), 2), 'stemLUFS': Ls, 'orchestraStemLUFS': target, 'note': F.get('note', '')}
    os.makedirs(os.path.join(TRIAL, 'fits'), exist_ok=True)
    json.dump(res, open(os.path.join(TRIAL, 'fits', name + '.json'), 'w'), indent=1)
    marks = [(13.3, 'card', (255, 220, 80)), (15.35, '', (255, 220, 80)), (19.24, 'realms gap', (255, 220, 80)), (21.667, 'Qin', (255, 80, 80)), (25.3, 'pluck/drum', (255, 160, 80)), (26.38, 'raise', (255, 80, 80)), (26.9, 'end', (180, 180, 180))]
    marks += [(s['at'], f"cut {s['from']}", (80, 255, 120)) for s in segs[1:]]
    picture(out, {'beats': []}, os.path.join(TRIAL, 'fits', name + '.png'), title=f"{name}: fitted from {F['take']}; stem {Ls} LUFS (orchestra {target})", marks=marks)
    print(json.dumps(res))
    return res

if __name__ == '__main__':
    cmd, *rest = sys.argv[1:]
    if cmd == 'analyse':
        for p in rest:
            r = analyse(p); print(json.dumps({k: r[k] for k in ['id', 'seconds', 'lufs', 'peak', 'bpm', 'lastSoundEnds', 'under60HzShareDB']}), 'lowHits', r['lowHits'][:40])
    elif cmd == 'fit':
        for n in rest: fit(n)

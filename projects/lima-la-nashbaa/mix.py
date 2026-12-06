# Reel sound: no music. Recorded CC0 ambiences and foley (Meta Open Sound / Oculus Audio Pack) + a few procedural layers.
# The voice-over is placed untouched at 1.2 s. Ambience and foley are ducked under the voice.
import numpy as np, subprocess, sys, glob, os
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
DUR = 120.1
N = int(SR * DUR)
LIB = '/home/claude/facebookincubator/meta-open-sound/corpora/oculus-audio-pack/ogg'
HERE = os.path.dirname(os.path.abspath(__file__))
VO_AT = 1.2
# scene starts in the cut (from the rendered frame counts)
S = [0, 7.0, 22.458, 31.375, 42.292, 57.542, 71.375, 82.333, 96.25, 109.667]

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
_cache = {}
def snd(name, i=1):
    fs = sorted(glob.glob(f'{LIB}/{name}*.ogg'))
    f = fs[(i - 1) % len(fs)]
    if f not in _cache: _cache[f] = load(f)
    return _cache[f]
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)

amb = np.zeros((N, 2)); fx = np.zeros((N, 2))
def put(bus, x, at, db=0., pan=0., fi=0., fo=0., dur=None, lp=None, hp=None, off=0.):
    x = x[int(off * SR):]
    if dur is not None:
        n = int(dur * SR)
        if len(x) < n: x = np.tile(x, (n // len(x) + 1, 1))
        x = x[:n]
    x = x.copy()
    if lp: x = filt(x, 'low', lp)
    if hp: x = filt(x, 'high', hp)
    n = len(x); e = np.ones(n)
    if fi: k = min(n, int(fi * SR)); e[:k] = np.linspace(0, 1, k) ** 2
    if fo: k = min(n, int(fo * SR)); e[-k:] *= np.linspace(1, 0, k) ** 2
    x *= e[:, None] * 10 ** (db / 20)
    if pan: x[:, 0] *= np.sqrt((1 - pan) / 2) * 1.414; x[:, 1] *= np.sqrt((1 + pan) / 2) * 1.414
    i0 = int(at * SR); i1 = min(N, i0 + n)
    if i1 > i0: bus[i0:i1] += x[:i1 - i0]
rng = np.random.default_rng(7)
def noise(d): return rng.standard_normal((int(d * SR), 2))
def tick(at, db):
    n = int(.04 * SR); k = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 3100 * k) * .6 + np.sin(2 * np.pi * 5200 * k) * .4) * np.exp(-k / .006) + .3 * rng.standard_normal(n) * np.exp(-k / .003)
    put(fx, np.stack([x, x], 1), at, db, .5)
def steps(times, name, db, pan=0., lp=None):
    for j, t in enumerate(times): put(fx, snd(name, j % 5 + 1), t, db + rng.uniform(-2, 1), pan, lp=lp)
def shimmer(at, db, d=1.2, pan=0.):
    x = filt(noise(d), 'band', [5000, 11000]) * np.exp(-np.linspace(0, 4, int(d * SR)))[:, None]
    x *= np.linspace(0, 1, len(x))[:, None] ** .3
    put(fx, x, at, db, pan, fi=.15)
def swell(at, d, db, lo=200, hi=3000):
    x = filt(noise(d), 'band', [lo, hi]) * (np.linspace(0, 1, int(d * SR)) ** 2)[:, None]
    put(fx, x, at, db, fo=.05)
def walk_times(t0, t1, phase_of_t, step=np.pi):
    ts = np.arange(t0, t1, 1 / 240); ph = np.array([phase_of_t(t) for t in ts])
    k = np.floor((ph - np.pi / 2) / step); idx = np.where(np.diff(k) != 0)[0]
    return list(ts[idx + 1])
seg = lambda t, a, b: min(1, max(0, (t - a) / (b - a)))

# ---------------- Scene 01 — the apartment at sunset ----------------
put(amb, filt(noise(2.2), 'band', [300, 3000]), 0, -50, fo=1.0)                                  # paper room tone before colour
put(amb, snd('AMBUrbn_CityEuroDaytime'), 1.0, -30, fi=1.5, fo=.6, dur=4.8, lp=1800, off=5)        # distant city, through glass
put(amb, snd('AMBUrbn_CityEuroDaytime'), 5.0, -27, fi=1.0, fo=.3, dur=2.3, off=9)                 # out through the window: the street, open
put(amb, snd('WINDVege_LightWindTreesBirds'), .4, -36, .2, fi=1.5, fo=.4, dur=6.6, hp=300, lp=4000, off=3)   # breeze at the window
for c in [2.2, 3.0, 3.9]: put(fx, snd('CLOTHMvmt_ClothingMovement', int(c)), c + .1, -30, -.6 if c != 3.0 else .6)   # curtains
for s in range(2, 7): tick(s, -32 + (s - 2) * -1.5)                                               # the clock on the wall
put(fx, snd('SWSH_Swoosh', 2), 5.15, -24, .3, lp=4000)                                            # past him, out through the glass
swell(5.6, 1.3, -32, 300, 5000)                                                                     # the fall down to the street
# ---------------- Scene 02 — the garage, the newer car, the chase ----------------
a = S[1]
put(fx, snd('DOORMetl_GarageDoorOpen'), a - .25, -18, .3, fo=.6, dur=1.9, off=1.0)
for tb in (.45, .75):
    k = np.arange(int(.09 * SR)) / SR; ch = np.sin(2 * np.pi * (2600 + 900 * (k / .09)) * k) * np.exp(-k / .03)
    put(fx, np.stack([ch, ch], 1), a + tb, -30, -.2)                                                   # the car answers its owner
put(amb, snd('AMBUrbn_CityEuroDaytime'), a, -28, fi=.6, fo=1.6, dur=14.0, off=20)
car = snd('VEHCar_CarEngineHigh')                                                                 # the newer car passes left → right
for k in range(24):
    u = k / 23; t = a + 1.25 + 3.05 * u; g = -34 + 18 * np.exp(-((u - .5) / .25) ** 2)
    put(fx, car, t, g, -1 + 2 * u, fi=.05, fo=.05, dur=.15, off=.5 + k * .12)
put(fx, snd('SWSH_Swoosh', 3), a + 2.2, -24, .6)
for i, (tw, coin) in enumerate([(4.25, False), (5.75, False), (7.4, True)]):
    shimmer(a + tw + .4, -30, pan=-.3)
    if coin: put(fx, snd('OBJCoin_CoinDrop'), a + tw + .5, -24, -.3)
x0 = 2190
def ph2(t):
    u = seg(t, 9.0, 12.9); x = 2215 - 965 * u * u * (3 - 2 * u); return (2215 - x) / 300 * 7
steps([a + t for t in walk_times(9.0, 12.9, ph2)], 'FEETHmn_ShoeConcreteWalk', -22, .1)
put(amb, filt(noise(2), 'band', [200, 2500]), a + 13.4, -52, fi=.8, fo=.8)                        # "why are we never full?": almost silence
# ---------------- Scene 03 — the road, the things fading, the graves ----------------
a = S[2]
put(amb, snd('WINDVege_LightWindTreesBirds'), a, -30, fi=1.5, fo=.5, dur=8.9, off=20)
def ph3(t):
    u = seg(t, .9, 6.2); y = 4300 + (2380 - 4300) * u * u * (3 - 2 * u); return (4300 - y) / 90
steps([a + t for t in walk_times(.9, 6.2, ph3)], 'FEETHmn_ShoeDirtWalk', -24)
for i, ty in enumerate([3820, 3600, 3200, 3000, 2700, 2560]):
    t = a + 1.0 + i * .85; put(fx, snd('WHSH_WhooshSmall', i + 1), t, -32, (-1) ** i * .5, lp=2500)
put(fx, snd('WHSH_WhooshMedium', 2), a + 8.3, -20, .5)                                            # the trunk passes the lens
# ---------------- Scene 04 — the race ----------------
a = S[3]
put(amb, snd('AMBUrbn_CityAmerican'), a, -31, fi=.4, fo=1.5, dur=10.9, off=10)
crowd = [a + rng.uniform(0, 10.6) for _ in range(140)]
for j, t in enumerate(sorted(crowd)):
    k = seg(t - a, 8.1, 9.8); put(fx, snd('FEETHmn_ShoeConcreteWalk', j % 5 + 1), t, -24 - 12 * k + rng.uniform(-4, 0), rng.uniform(-.8, .8), lp=6000 - 4500 * k)
def ph4(t):
    u = seg(t, 0, 8.5); return 2200 * (2 * u - u * u) / 620 * 6.4
steps([a + t for t in walk_times(0, 8.4, ph4)], 'FEETHmn_ShoeConcreteWalk', -18)
put(amb, filt(noise(2.6), 'low', 120), a + 8.2, -34, fi=.6, fo=1.2)                               # pressure drops away as he stops
put(amb, filt(noise(2.0), 'band', [150, 1500]), a + 10.6, -38, fi=1.4, fo=.1)                      # in the silence: the desert air through the gap
# ---------------- Scene 05 — the two valleys of gold ----------------
a = S[4]
desert = filt(noise(15.3), 'band', [150, 1800]) * (0.6 + 0.4 * np.sin(np.linspace(0, 9, int(15.3 * SR))))[:, None]
put(amb, desert, a, -36, fi=1.2, fo=1.2)
for k in range(10): shimmer(a + .6 + k * .8 + rng.uniform(0, .4), -40, .5, rng.uniform(-.7, .7))  # glints of gold
shimmer(a + 6.8, -30, 1.6, .5)                                                                    # the second valley appears
def ph5(t): g = seg(t, 7.21, 8.95); return g * g * (3 - 2 * g) * 11
steps([a + t for t in walk_times(7.21, 8.95, ph5)], 'FEETHmn_ShoeDirtWalk', -24)
put(fx, filt(noise(1.6), 'band', [2500, 9000]) * np.linspace(0, 1, int(1.6 * SR))[:, None] ** 2, a + 6.6, -34, .5, fo=.3)   # the second valley fills: a sliding hiss of gold
gust = filt(noise(3.5), 'band', [300, 5000]) * np.sin(np.linspace(0, np.pi, int(3.5 * SR)))[:, None]  # "إلا التراب": dust on the wind
put(fx, gust, a + 8.6, -32, -.2)
n = int(8.6 * SR); tt = np.linspace(0, 8.6, n)
env = .45 + .25 * np.sin(tt * .9) + .18 * np.sin(tt * 2.3 + 1) + .12 * np.sin(tt * 4.1 + 2)          # slow natural gusts, never a flat roar
storm = filt(noise(8.6), 'band', [180, 1600]) * filt(env[:, None] * np.ones((1, 2)), 'low', 3)
put(amb, storm, a + 8.6, -33, fi=1.6, fo=1.8)                                                      # the wind carries over the cut and fades as the room appears
# ---------------- Scene 06 — the dust clears; the desk, the phone, the feed ----------------
a = S[5]
put(amb, snd('AMBHome_RoomTone', 1), a, -30, fi=1.2, fo=.5, dur=13.85, off=4)
put(amb, snd('AMBForst_ForestBirds', 1), a + 1.0, -42, .5, fi=1.5, fo=1)
put(fx, snd('UIClick_KeyboardTyping'), a + 1.2, -27, .2, fi=.5, fo=.4, dur=5.3, off=2)
put(fx, snd('UIAlert_Notification', 2), a + 6.5, -27, .3)                                          # the phone lights up on the desk
put(fx, snd('CLOTHMvmt_ClothingMovement', 2), a + 7.1, -30)
put(fx, snd('CLOTHMvmt_ClothingMovement', 1), a + 7.9, -31)
swell(a + 8.9, 1.0, -34, 600, 5000)                                                                # into the screen
for k, t0 in enumerate([10.6, 11.75]): put(fx, snd('WHSH_WhooshSmall', k + 2), a + t0, -36, .2, lp=3000)   # the thumb scrolls
for t0 in [10.2, 11.5, 12.65]: put(fx, snd('UIClick_CasualPopsConfirm'), a + t0, -34, .2, lp=4000)     # a heart given to each
# ---------------- Scene 07 — the morning in bed, the scroll, the street ----------------
a = S[6]
put(amb, snd('AMBHome_RoomTone', 2), a, -32, fi=.6, fo=.8, dur=10.95)
put(amb, snd('AMBForst_ForestBirds', 3), a + 1.2, -38, .6, fi=1.5, fo=.5)
for t0 in [2.4, 3.6, 4.8, 6.0, 7.2, 8.4, 9.6]: put(fx, filt(noise(.03), 'high', 2000) * np.exp(-np.arange(int(.03 * SR)) / SR / .006)[:, None], a + t0, -38, -.2)   # thumb on glass
put(amb, snd('AMBUrbn_CityEuroDaytime'), a + 5.8, -32, .5, fi=2.0, fo=.3, dur=5.1, lp=3000, off=40)  # the street, as we go to the window
for k in range(10): put(fx, filt(noise(.02), 'high', 3000) * np.exp(-np.arange(int(.02 * SR)) / SR / .004)[:, None], a + 6.2 + k * .42, -44, .5)   # the freewheel ticking of his bicycle
eng = snd('VEHCar_CarEngineSlow')[:int(3.2 * SR)]
eng = filt(eng, 'band', [60, 2200]) * np.sin(np.linspace(0, np.pi, len(eng)))[:, None] ** 2
put(fx, eng, a + 7.0, -26, .3, lp=2200)                                                             # the old motorcycle goes by
swell(a + 10.0, .95, -34, 500, 6000)
# ---------------- Scene 08 — the villa and the old house ----------------
a = S[7]
put(amb, snd('AMBUrbn_CityEuroDaytime'), a, -32, fi=.8, fo=1.0, dur=13.9, lp=4000, off=55)
put(amb, snd('WINDVege_LightWindTreesBirds'), a, -38, fi=1, fo=1, dur=13.9, off=40)
def ph8(t): g = seg(t, 3.75, 6.6); return g * g * (3 - 2 * g) * 13
steps([a + t for t in walk_times(3.75, 6.6, ph8)], 'FEETHmn_ShoeConcreteWalk', -22, -.2)        # he crosses to the old house
for k in range(16): put(fx, snd('FEETHmn_ShoeConcreteWalk', k % 5 + 1), a + 6.4 + k * .3, -30 + 4 * np.sin(k / 15 * np.pi), -.7 + k * .09)   # the two men walk past
talk = filt(snd('CRWDConv_Restaurant')[int(20 * SR):int(25.5 * SR)], 'band', [180, 2600])
put(fx, talk * np.linspace(-1, 1, len(talk))[:, None] ** 0 , a + 6.8, -33, 0, fi=1.2, fo=1.4)       # their low talk as they pass (no clear words)
for k in range(8): put(fx, snd('FEETHmn_ShoeConcreteWalk', (k + 2) % 5 + 1), a + 1.0 + k * .55, -34, .6)   # a passer-by going the other way
for k in range(6): put(fx, snd('CLOTHMvmt_ClothingMovement', k % 2 + 1), a + 3 + k * .9, -40, .3)      # the cloth on the bicycle seat
put(fx, snd('VEGELeaf_MovementThroughBushes', 1), a + 11.6, -28, fi=1.2, fo=.8, dur=2.6)
# ---------------- Scene 09 — under the tree, to the end (one continuous scene now) ----------------
a = S[8]
put(amb, snd('WINDVege_LightWindTreesBirds'), a, -26, fi=1.0, fo=3.0, dur=23.8, off=5)
put(amb, snd('WINDVege_WindTreesBirdsFlies'), a + 12.0, -34, -.3, fi=2.5, fo=3.0, dur=11.8)        # more life as the camera draws nearer
put(fx, snd('VEGELeaf_MovementThroughBushes', 2), a, -28, fo=1.2, dur=2.0)
for k, tv in enumerate([7.68, 8.58, 9.48]): put(fx, snd('PAPRHndl_BookPageTurns'), a + tv, -30, (-1) ** k * .4, dur=.6, fo=.3, off=k * 1.1)
for k in range(10):                                                                                 # wings of the low flock as it crosses
    put(fx, filt(noise(.08), 'band', [300, 2500]) * np.exp(-np.arange(int(.08 * SR)) / SR / .03)[:, None], a + 15.3 + k * .28, -36 + 3 * np.sin(k / 9 * np.pi), .6 - k * .13)
put(fx, snd('VEGELeaf_MovementThroughBushes', 1), a + 17.5, -32, .2, fi=.8, fo=1.0, dur=2.4)
# ---------------- extra life, added in the last review ----------------
def bell(at, db, pan=0.):
    n = int(1.4 * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 2350 * tt) + .55 * np.sin(2 * np.pi * 3720 * tt) + .3 * np.sin(2 * np.pi * 5110 * tt)) * np.exp(-tt / .35)
    x = np.stack([x, x], 1) * .3
    put(fx, x, at, db, pan); put(fx, x, at + .22, db - 2, pan)
put(amb, snd('AMBForst_ForestBirds', 1), S[0] + .5, -40, .4, fi=1.5, fo=1.0, dur=6.5)              # 1: swallows at sunset beyond the glass
put(fx, filt(snd('ANMLDog_DogBark', 1), 'low', 2500), S[1] + 6.2, -38, -.6)                        # 2: a dog somewhere down the street
put(amb, snd('WINDVege_LightWindTreesBirds'), S[1] + 2.0, -40, .3, fi=1.5, fo=2.0, dur=11.0, off=60)
put(amb, snd('AMBForst_Forest', 1), S[2] + .2, -40, 0, fi=1.2, fo=1.0, dur=8.6)                    # 3: open country along the road
put(amb, snd('WINDVege_LightWindTreesBirds'), S[5] + 1.5, -42, .5, fi=1.5, fo=1.0, dur=7.0, off=30) # 6: the tree outside the study window
put(amb, snd('WINDVege_WindTreesBirdsFlies'), S[7] + 9.0, -36, .3, fi=2.0, fo=.3, dur=4.9, off=10)  # 8: the great tree, as we rise into it
bell(S[7] + 8.7, -30, .4)                                                                           # 8: his bicycle bell as he greets our man
put(fx, filt(snd('ANMLDog_DogBark', 2), 'low', 2200), S[7] + 2.4, -40, .7)
# ---------------- voice, ducking, master ----------------
vo = load(f'{HERE}/../voice.mp3'); vbus = np.zeros((N, 2)); put(vbus, vo, VO_AT)
env = np.abs(vbus).mean(1); k = int(.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); env = env / (env.max() + 1e-9)
duck = 10 ** (-6 * np.clip(env * 4, 0, 1) / 20)
mix = vbus + 2.0 * (amb * duck[:, None]) + 2.0 * fx * (0.6 + 0.4 * duck[:, None])   # effects lowered ~4 dB under the voice
mix = filt(mix, 'high', 35)
mix[int((S[9] + 9.4) * SR):] *= 0                                                                  # the last second is silent
peak = np.abs(mix).max(); mix = mix / peak * .89
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
print('ok', peak)

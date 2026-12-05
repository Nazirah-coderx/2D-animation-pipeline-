"""Voice shoot-out: the same passage in many narrator voices, plus a hiss/harshness score.
Writes cutout/audio/voicetest/<name>.mp3 and report.md. Lower 'harsh' is cleaner."""
import subprocess, sys, json
from pathlib import Path
import numpy as np, soundfile as sf

TEXT = ("Forty-seven samurai spend two years pretending to be worthless. "
        "Japan, seventeen oh one. A court official mocks Lord Asano. He snaps, and draws a dagger inside the shogun's palace. "
        "The shogun orders Asano to die that day.")
OUT = Path("cutout/audio/voicetest"); OUT.mkdir(parents=True, exist_ok=True)
rows = []

def score(x, sr):
    x = x.astype(np.float32)
    if x.ndim > 1: x = x.mean(1)
    n = int(sr * .032); hop = n // 2
    win = np.hanning(n); hf, tot = [], []
    for i in range(0, len(x) - n, hop):
        sp = np.abs(np.fft.rfft(x[i:i+n] * win)) ** 2
        f = np.fft.rfftfreq(n, 1 / sr)
        t = sp.sum()
        if t < 1e-6 * n: continue
        hf.append(sp[(f > 6000) & (f < 10000)].sum() / t); tot.append(t)
    hf = np.array(hf); tot = np.array(tot)
    voiced = tot > np.percentile(tot, 40)
    return float(np.percentile(hf[voiced], 95)), float(hf[voiced].mean())

def save(name, wav, sr):
    p = OUT / f"{name}.wav"; sf.write(p, wav, sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-b:a", "96k", str(OUT / f"{name}.mp3")], check=True)
    p.unlink()
    s95, mean = score(wav, sr); rows.append((name, round(len(wav) / sr, 1), round(s95, 4), round(mean, 4)))

try:
    from kokoro import KPipeline
    for v in "am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck bm_daniel bm_fable bm_george bm_lewis".split():
        try:
            pipe = KPipeline(lang_code="b" if v.startswith("b") else "a")
            wav = np.concatenate([r.audio.numpy() for r in pipe(TEXT, voice=v, speed=1.0)])
            save("kokoro_" + v, wav, 24000)
        except Exception as e: print("kokoro", v, e)
except Exception as e: print("kokoro missing", e)

for m in ["en_US-john-medium", "en_US-kusal-medium", "en_US-hfc_male-medium", "en_US-danny-low", "en_US-bryce-medium", "en_GB-alan-low", "en_GB-southern_english_male-medium", "en_GB-northern_english_male-medium"]:
    try:
        subprocess.run([sys.executable, "-m", "piper.download_voices", m], check=True, cwd="/tmp")
        subprocess.run([sys.executable, "-m", "piper", "-m", m, "-f", f"/tmp/{m}.wav"], input=TEXT.encode(), check=True, cwd="/tmp")
        wav, sr = sf.read(f"/tmp/{m}.wav"); save("piper_" + m, wav, sr)
    except Exception as e: print("piper", m, e)

# other open models, each guarded: a failure only skips that model
try:
    import torch, torchaudio
    from chatterbox.tts import ChatterboxTTS
    m = ChatterboxTTS.from_pretrained(device="cpu")
    w = m.generate(TEXT, exaggeration=.4, cfg_weight=.5)
    save("chatterbox_default", w.squeeze(0).numpy(), m.sr)
except Exception as e: print("chatterbox", e)
try:
    from styletts2 import tts as st
    m = st.StyleTTS2()
    save("styletts2_default", np.asarray(m.inference(TEXT, diffusion_steps=5, embedding_scale=1)), 24000)
except Exception as e: print("styletts2", e)

rows.sort(key=lambda r: r[2])
(OUT / "report.md").write_text("| voice | sec | harsh p95 | harsh mean |\n|---|---|---|---|\n" + "\n".join(f"| {a} | {b} | {c} | {d} |" for a, b, c, d in rows) + "\n")
print((OUT / "report.md").read_text())

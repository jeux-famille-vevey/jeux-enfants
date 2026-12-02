"""Enregistre les phrases allemandes de « Die Uhrzeit » (voix Piper « thorsten », CC0)."""
import os, subprocess, tempfile, wave, sys
from piper import PiperVoice, SynthesisConfig
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(os.path.dirname(ICI), "uhrzeit", "sons")
VOIX = PiperVoice.load(os.path.join(os.environ.get("VOIX_DIR", "/tmp/claude-0/tts"), "vits-piper-de_DE-thorsten-medium/de_DE-thorsten-medium.onnx"))
N = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"]
def heure(h): return N[h % 12 or 12] if h % 12 else "zwölf"
def phrase(h, m):
    s = h % 12 + 1
    if m == 0: return ("ein" if h == 1 else heure(h)) + " Uhr"
    return {5: "fünf nach " + heure(h), 10: "zehn nach " + heure(h), 15: "Viertel nach " + heure(h), 20: "zwanzig nach " + heure(h),
            25: "fünf vor halb " + heure(s), 30: "halb " + heure(s), 35: "fünf nach halb " + heure(s), 40: "zwanzig vor " + heure(s),
            45: "Viertel vor " + heure(s), 50: "zehn vor " + heure(s), 55: "fünf vor " + heure(s)}[m]
TEXTES = {}
for h in range(1, 13):
    for m in range(0, 60, 5): TEXTES["h%dm%02d" % (h, m)] = "Es ist " + phrase(h, m) + "."
TEXTES.update({"wie-spaet": "Wie spät ist es?", "wie-viel-uhr": "Wie viel Uhr ist es?", "uhr": "Uhr", "nach": "nach", "vor": "vor", "viertel": "Viertel", "halb": "halb",
  "d0700": "Es ist sieben Uhr.", "d1430": "Es ist vierzehn Uhr dreißig.", "d1815": "Es ist achtzehn Uhr fünfzehn.", "d2045": "Es ist zwanzig Uhr fünfundvierzig.",
  "d1200": "Es ist zwölf Uhr.", "d0910": "Es ist neun Uhr zehn.", "d1605": "Es ist sechzehn Uhr fünf.", "d2150": "Es ist einundzwanzig Uhr fünfzig.",
  "bravo": "Super! Richtig!", "nochmal": "Noch einmal!"})
for i, n in enumerate(N[1:], 1): TEXTES["n%d" % i] = n
if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    for k, t in TEXTES.items():
        dst = os.path.join(SORTIE, k + ".mp3")
        if os.path.exists(dst) and "--tout" not in sys.argv: continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            with wave.open(tmp.name, "wb") as w: VOIX.synthesize_wav(t, w, syn_config=SynthesisConfig(length_scale=1.12))
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.08", "-ac", "1", "-codec:a", "libmp3lame", "-q:a", "6", dst], check=True)
    print(len(TEXTES), "phrases")

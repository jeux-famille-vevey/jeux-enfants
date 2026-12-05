import sys, json, subprocess, numpy as np, sherpa_onnx, os
M = "/tmp/claude-0/asr/sherpa-onnx-whisper-small/"
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M + "small-encoder.int8.onnx", decoder=M + "small-decoder.int8.onnx", tokens=M + "small-tokens.txt", language="fr", task="transcribe", num_threads=4)
def lire(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
out = {}
for f in sys.argv[1:]:
    s = rec.create_stream(); a = lire(f); a = np.concatenate([np.zeros(8000, np.float32), a, np.zeros(8000, np.float32)]); s.accept_waveform(16000, a); rec.decode_stream(s); out[os.path.basename(f)] = s.result.text.strip()
print(json.dumps(out, ensure_ascii=False, indent=0))

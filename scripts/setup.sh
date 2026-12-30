#!/usr/bin/env bash
# One-time setup for macOS (Homebrew) or Linux (apt). Run from the Alfazo folder:  bash scripts/setup.sh
# Re-running is safe. Optional parts that fail are skipped with a message; the app still works without them.
set -e
cd "$(dirname "$0")/.."
say() { printf "\n\033[1m%s\033[0m\n" "$*"; }
if [[ "$OSTYPE" == darwin* ]]; then
  command -v brew >/dev/null || { echo "Install Homebrew first: https://brew.sh"; exit 1; }
  say "Installing ffmpeg, Python and text-shaping libraries (Homebrew)"
  for f in ffmpeg python@3.12 fribidi harfbuzz fontconfig; do      # leave what is already on this Mac as it is
    brew list --versions "$f" >/dev/null 2>&1 || brew install "$f"
  done
  PY=python3.12
else
  say "Installing ffmpeg and Python (apt)"
  sudo apt-get update && sudo apt-get install -y ffmpeg python3 python3-venv fontconfig libfribidi0 libraqm0
  PY=python3
fi
# Captions: ffmpeg with libass draws them; without libass (Homebrew's ffmpeg since 2026) Alfazo draws them itself.
if ffmpeg -hide_banner -filters 2>/dev/null | grep -q " ass "; then
  echo "ffmpeg has libass: captions use libass."
elif [ -x /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg ] && /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg -hide_banner -filters 2>/dev/null | grep -q " ass "; then
  echo "Using Homebrew ffmpeg-full (has libass)."
else
  echo "Your ffmpeg has no libass. That's fine: Alfazo draws captions with its own renderer (same styles)."
fi
say "Python environment"
[ -d .venv ] || $PY -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install -r requirements.txt
python -c "from PIL import features; import sys; print('Text shaping (Raqm) for Indian scripts:', 'OK' if features.check('raqm') else 'MISSING'); sys.exit(0)"
if [[ "$OSTYPE" == darwin* && "$(uname -m)" == "arm64" ]]; then
  say "Apple-Silicon speech engine (MLX Whisper, runs on the Mac GPU)"
  pip install mlx-whisper || echo "MLX Whisper skipped (Whisper on CPU will be used)."
fi
say "Indian-language models support (IndicWhisper / IndicConformer need PyTorch + Transformers, ~1 GB)"
pip install torch torchaudio transformers "onnxruntime>=1.18" || echo "Skipped: IndicWhisper/IndicConformer unavailable, Whisper will be used."
say "WhisperX (tighter word timing)"
pip install whisperx || echo "Skipped: WhisperX did not install; Whisper word timing will be used."
pip install -r requirements.txt >/dev/null   # keep our pinned versions if WhisperX changed any
say "Face-detection models"
mkdir -p models
curl -fL -o models/blaze_face_short_range.tflite \
  https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite || true
curl -fL -o models/face_detection_yunet_2023mar.onnx \
  https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx || true
say "Speech models (about 16 GB to download, 11 GB kept)"
python scripts/get_models.py
echo "$PWD/out" > "$HOME/.alfazo_out"
touch .venv/ready
say "Setup done. Start Alfazo with ./start.sh or by opening Alfazo.app"

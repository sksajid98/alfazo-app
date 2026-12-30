#!/usr/bin/env bash
# One command to run Alfazo on macOS or Linux:  ./start.sh   (first run installs everything)
cd "$(dirname "$0")"
# .venv/ready is written at the end of a complete install, so an install that stopped half way is finished here.
if [ ! -f .venv/ready ]; then
  if [ -x .venv/bin/python ] && .venv/bin/python -c "import cv2, faster_whisper, mediapipe, librosa, PIL, sklearn, indic_transliteration" 2>/dev/null; then
    touch .venv/ready
  else
    echo "Installing (10-20 minutes, mostly downloads)..."
    bash scripts/setup.sh || exit 1
  fi
fi
source .venv/bin/activate
# Use Homebrew's ffmpeg-full when it works (it has libass); otherwise Alfazo picks ffmpeg itself and draws captions on its own.
for f in /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg /usr/local/opt/ffmpeg-full/bin/ffmpeg; do
  if [ -x "$f" ] && "$f" -hide_banner -version >/dev/null 2>&1; then export ALFAZO_FFMPEG="$f"; break; fi
done
echo "$PWD/out" > "$HOME/.alfazo_out"
python run.py update --auto
exec python server.py "$@"

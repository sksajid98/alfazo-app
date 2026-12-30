"""Download every speech model Alfazo uses, so the first video does not have to wait. Safe to run again: finished ones are skipped."""
import os, platform, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from clipper import asr

LANGS = {"hi": "Hindi", "bn": "Bengali", "ta": "Tamil", "te": "Telugu", "kn": "Kannada"}
failed = []


def step(name, fn):
    print(f"\n{name}", flush=True)
    try:
        fn()
        print("  ready", flush=True)
    except Exception as e:
        failed.append(name)
        print(f"  not finished: {str(e)[:200]}", flush=True)


def snapshot(repo):
    from huggingface_hub import snapshot_download
    return lambda: snapshot_download(repo)


step("Whisper large-v3 (3 GB)", snapshot("Systran/faster-whisper-large-v3"))
if platform.system() == "Darwin" and platform.machine() == "arm64":
    step("Whisper for Apple chips (3 GB)", snapshot("mlx-community/whisper-large-v3-mlx"))
for code, name in LANGS.items():
    step(f"{name} (IndicWhisper)", lambda: asr._indicwhisper_dir(code))
if failed:
    print("\nThese were not finished: " + ", ".join(failed) + ".\nAlfazo works; it gets them when you first use that language, or run:  .venv/bin/python scripts/get_models.py")
sys.exit(0)

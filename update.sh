#!/usr/bin/env bash
# Update Alfazo from GitHub.   ./update.sh = look for a new version    ./update.sh --apply = install it
cd "$(dirname "$0")" || exit 1
[ -d .venv ] || { echo "Alfazo is not installed yet. Run ./start.sh first."; exit 1; }
exec .venv/bin/python run.py update "$@"

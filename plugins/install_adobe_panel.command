#!/usr/bin/env bash
# Installs the Alfazo panel for Premiere Pro and After Effects (macOS). The panel is unsigned, so this turns on Adobe's
# setting that allows unsigned panels (PlayerDebugMode, CEP 9-12). Undo: defaults delete com.adobe.CSXS.<n> PlayerDebugMode
cd "$(dirname "$0")/.." && exec .venv/bin/python run.py panel

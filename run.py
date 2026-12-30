"""Starts one of Alfazo's tools: python run.py update|selfcheck|panel [options]   (works for source and compiled copies)"""
import importlib, sys

if __name__ == "__main__":
    name = sys.argv.pop(1)
    sys.exit(importlib.import_module("clipper." + name).main())

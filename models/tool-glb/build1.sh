#!/bin/zsh
# 建一件模型：build1.sh <腳本名（不含 .py）> <模型名> <輸出.glb>；中間檔放 _work/3d-parts-2026-12
set -e -o pipefail
cd "${0:A:h}"
export TOOLGLB_OUT=${TOOLGLB_OUT:-/Volumes/Work/_work/3d-parts-2026-12/parts}
~/text-to-cad/.venv/bin/python $1.py 2>&1 | grep -v "^$" | tail -12
nice -n 10 /opt/homebrew/bin/blender -b -P assemble_glb.py -- $TOOLGLB_OUT/$2 $3 2>&1 | grep -E "TRIS|GLB|rror" 

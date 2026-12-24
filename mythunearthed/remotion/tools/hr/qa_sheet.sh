#!/bin/bash
# usage: qa_sheet.sh COMP PREFIX FRAMES -> stills every 0.5 s (15 frames) -> contact sheets of 24 in $OUTDIR (default tmp/qa)
set -eu; cd /home/user/zenit/remotion; export TMPDIR=$PWD/tmp; C=$1; P=$2; N=$3; O=${OUTDIR:-tmp/qa}; mkdir -p $O; touch $O/.mark
L=$(seq 0 15 $((N-1)) | paste -sd,); COMP=$C node scripts/stills.mjs $P $L 0.3 >/dev/null 2>&1
d=$(dirname $(find . -name "${P}0.jpg" -newer $O/.mark -not -path "./node_modules/*" | head -1)); i=0
for chunk in $(seq 0 15 $((N-1)) | paste -d' ' - - - - - - - - - - - - - - - - - - - - - - - - | tr ' ' ','); do
  python3 tools/hr/sheet.py $O/${P}_$i.jpg 8 $(echo $chunk | tr ',' '\n' | grep . | sed "s#^#$d/$P#;s#\$#.jpg#") >/dev/null; i=$((i+1)); done; ls $O/${P}_*.jpg

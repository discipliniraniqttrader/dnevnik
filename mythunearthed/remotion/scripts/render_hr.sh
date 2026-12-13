#!/bin/bash
# usage: render_hr.sh COMP NAME FRAMES  -> chunks (resumable) + mix + final mp4 in topics/NAME/out + QA. Rerun to resume.
set -u; cd /home/user/zenit/remotion; export TMPDIR=/home/user/zenit/remotion/tmp; mkdir -p tmp out
COMP=$1; NAME=$2; N=$3
rk(){ python3 -c "import sys;n=int(sys.argv[1]);k=12;s=n//k+1;print(' '.join(f'{i}-{min(i+s-1,n-1)}' for i in range(0,n,s)))" $1; }
[ -f data/${NAME}_mix.wav ] || python3 audio_src/hr_mix.py $NAME
COMP=$COMP CHUNKDIR=out/chunks_$NAME ./scripts/render_par_hq.sh "$(rk $N)"
./scripts/finish_series.sh $NAME $NAME && bash tools/hr/qa.sh $NAME
echo "${NAME}_DONE $(date)" >> out/chain2.log

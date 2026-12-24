#!/bin/bash
# usage: novoice.sh SLUG COMP -> silent voice track from the placeholder words -> music/SFX mix -> full render -> topics/SLUG/out/SLUG_novoice.mp4
# (a later voice_in.sh run overwrites the voice wav and rebuilds the mix)
set -eu; cd /home/user/zenit/remotion; S=$1; C=$2
D=$(python3 -c "import json;print(json.load(open('data/${S}_words.json'))['duration'])")
N=$(python3 -c "import math;print(math.ceil($D*30))")
ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=mono -t $D data/${S}_voice.wav
rm -f data/${S}_mix.wav; python3 audio_src/hr_mix.py $S
rm -rf out/chunks_$S; ./scripts/render_hr.sh $C $S $N
cp /home/user/zenit/topics/$S/out/${S}_full.mp4 /home/user/zenit/topics/$S/out/${S}_novoice.mp4
echo "NOVOICE_DONE $S /home/user/zenit/topics/$S/out/${S}_novoice.mp4"

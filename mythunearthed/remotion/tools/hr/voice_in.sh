#!/bin/bash
# usage: voice_in.sh SLUG COMP -> real voice (voices_b12/hr3/SLUG.mp3) -> aligned words -> cuts -> score mix -> render (2 chunk jobs, concurrency=1 each) -> QA
set -eu; cd /home/user/zenit/remotion; S=$1; C=$2; MP3=/home/user/zenit/voices_b12/hr3/$S.mp3
[ -f "$MP3" ] || { echo "no voice yet: $MP3"; exit 1; }
cp "$MP3" /home/user/zenit/topics/$S/$S.mp3
ffmpeg -v error -y -i "$MP3" -ac 1 -ar 48000 data/${S}_voice.wav
python3 tools/hr/psalign.py "$MP3" /home/user/zenit/topics/$S/script.json data/${S}_words.json
npx tsx tools/hr/cuts.ts > tools/hr/work/cuts.json
rm -f data/${S}_mix.wav; python3 audio_src/hr_mix.py $S
N=$(python3 -c "import json,math;print(math.ceil(json.load(open('data/${S}_words.json'))['duration']*30))")
rm -rf out/chunks_$S; ./scripts/render_hr.sh $C $S $N

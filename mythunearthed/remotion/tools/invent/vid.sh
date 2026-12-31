#!/bin/bash
# vid.sh DIR SLUG OUT.mp4 [chunk starts to redo] : silent render of an "invent" clip (DIR under src/videos/invent, data/SLUG_words.json; SCALE=0.5 for a draft) in 100-frame chunks, 3 at a time, joined
D=$1; G=$2; O=$3; shift 3; S=/tmp/claude-0/s/673309961611/scratchpad/invent/vid_$D; cd /home/user/dnevnik/mythunearthed/remotion; mkdir -p $S/parts; K=100; export SCALE; N=$(python3 -c "import json,math;print(math.ceil(json.load(open('data/$G""_words.json'))['duration']*30))")
npx remotion bundle src/videos/invent/$D/entry.tsx --out-dir $S/vbundle > $S/vb.log 2>&1 || exit 1
[ $# -eq 0 ] && { rm -f $S/parts/*; set -- $(seq 0 $K $((N-1))); }
printf '%s\n' "$@" | xargs -P3 -I{} sh -c 'a={}; b=$((a+'$K'-1)); [ $b -ge '$N' ] && b=$(('$N'-1)); npx remotion render '$S'/vbundle GateShort '$S'/parts/$(printf %04d $a).mp4 --frames=$a-$b --scale=${SCALE:-1} --gl=swangle --browser-executable=/usr/bin/google-chrome --concurrency=1 --codec=h264 --crf=16 --image-format=jpeg --jpeg-quality=95 --muted --timeout=120000 --log=error; echo done $a'
ls $S/parts/*.mp4 | sed "s/^/file '/;s/$/'/" > $S/parts/l.txt; ffmpeg -v error -y -f concat -safe 0 -i $S/parts/l.txt -c copy $O; ffprobe -v error -show_entries stream=nb_frames,width,height -of csv $O

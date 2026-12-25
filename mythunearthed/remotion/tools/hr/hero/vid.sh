#!/bin/bash
# vid.sh SCALE OUT [EVERY]: whole cut in 3 parallel workers over 9 chunks, joined
S=/tmp/claude-0/s/673309961611/scratchpad/hero; cd /home/user/zenit/remotion; rm -rf $S/parts; mkdir -p $S/parts; N=${3:-966}; K=$(( (N+11)/12 ))
seq 0 $K $((N-1)) | xargs -P3 -I{} sh -c 'a={}; b=$((a+'$K'-1)); [ $b -ge '$N' ] && b=$(('$N'-1)); npx remotion render '$S'/bundle LeanToHero '$S'/parts/$(printf %04d $a).mp4 --frames=$a-$b --gl=swangle --browser-executable=/usr/bin/google-chrome --scale='$1' --concurrency=1 --codec=h264 --crf=15 --image-format=jpeg --jpeg-quality=95 --muted --timeout=120000 --log=error'
ls $S/parts/*.mp4 | sed "s/^/file '/;s/$/'/" > $S/parts/l.txt; ffmpeg -v error -y -f concat -safe 0 -i $S/parts/l.txt -c copy $2; ffprobe -v error -show_entries stream=nb_frames,width,height -of csv $2

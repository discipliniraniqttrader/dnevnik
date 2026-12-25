#!/bin/bash
# patch.sh OUT start... : re-render only the given 77-frame chunks, then rejoin
S=/tmp/claude-0/s/673309961611/scratchpad/hero; cd /home/user/zenit/remotion; O=$1; shift; mkdir -p $S/np; rm -f $S/np/*
printf '%s\n' "$@" | xargs -P3 -I{} sh -c 'a={}; b=$((a+76)); [ $b -ge 916 ] && b=915; npx remotion render '$S'/bundle LeanToHero '$S'/np/$(printf %04d $a).mp4 --frames=$a-$b --gl=swangle --browser-executable=/usr/bin/google-chrome --concurrency=1 --codec=h264 --crf=15 --image-format=jpeg --jpeg-quality=95 --muted --timeout=120000 --log=error'
cp $S/np/*.mp4 $S/parts/; ls $S/parts/*.mp4 | sed "s/^/file '/;s/$/'/" > $S/parts/l.txt; ffmpeg -v error -y -f concat -safe 0 -i $S/parts/l.txt -c copy $O; ffprobe -v error -show_entries stream=nb_frames,width,height -of csv $O; ls $S/np

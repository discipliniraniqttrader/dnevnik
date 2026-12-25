#!/bin/bash
# vid.sh SCALE OUT: whole cut in 3 parallel parts, joined
S=/tmp/claude-0/s/673309961611/scratchpad/hero; cd /home/user/zenit/remotion; rm -rf $S/parts; mkdir -p $S/parts
for r in 0-108 109-217 218-326; do npx remotion render $S/bundle LeanToHero $S/parts/$(printf %03d ${r%-*}).mp4 --frames=$r --gl=swangle --browser-executable=/usr/bin/google-chrome --scale=$1 --concurrency=1 --codec=h264 --crf=15 --image-format=jpeg --jpeg-quality=95 --muted --timeout=120000 --log=error & done; wait
ls $S/parts/*.mp4 | sed "s/^/file '/;s/$/'/" > $S/parts/l.txt; ffmpeg -v error -y -f concat -safe 0 -i $S/parts/l.txt -c copy $2; ffprobe -v error -show_entries stream=nb_frames,width,height -of csv $2

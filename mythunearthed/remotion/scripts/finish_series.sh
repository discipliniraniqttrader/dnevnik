#!/bin/bash
# usage: finish_series.sh NAME SLUG  -- concat out/chunks_NAME, mux data/NAME_mix.wav, full quality (no 9 MB step), contact sheet
set -e; NAME=$1; SLUG=$2; [ -n "$NAME" ] && [ -n "$SLUG" ] || { echo "usage: $0 NAME SLUG"; exit 1; }
cd /home/user/zenit/remotion
OUT=/home/user/zenit/topics/$SLUG/out; mkdir -p $OUT
ls out/chunks_$NAME/c*.mp4 | sort | sed "s#^#file '/home/user/zenit/remotion/#;s#\$#'#" > out/chunks_$NAME/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/chunks_$NAME/list.txt -c copy out/video_silent_$NAME.mp4
ffmpeg -v error -y -i out/video_silent_$NAME.mp4 -i data/${NAME}_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest $OUT/${NAME}_full.mp4
ffmpeg -v error -y -i $OUT/${NAME}_full.mp4 -vf "fps=1/2.5,scale=270:-2,tile=7x2" -frames:v 1 -q:v 4 $OUT/sheet.jpg
ls -la $OUT

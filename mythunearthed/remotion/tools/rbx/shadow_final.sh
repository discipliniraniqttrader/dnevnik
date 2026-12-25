#!/bin/bash
# shadow_final.sh : silent.mp4 + mix.wav -> master (full quality) and a lighter upload copy
S=/tmp/claude-0/s/673309961611/scratchpad/shadow; O=/home/user/zenit/topics/rbx_night_shadow/out/upload; set -e
ffmpeg -v error -y -i $S/silent.mp4 -i $S/mix.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart $S/master.mp4
ffmpeg -v error -y -i $S/master.mp4 -c:v libx264 -preset medium -crf 20 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a copy -movflags +faststart $O/rbx_night_shadow.mp4
ls -l $S/master.mp4 $O/rbx_night_shadow.mp4

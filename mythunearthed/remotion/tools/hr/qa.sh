#!/bin/bash
# usage: qa.sh <slug>
f=/home/user/zenit/topics/$1/out/$1_full.mp4
ls -la $f /home/user/zenit/topics/$1/out/sheet.jpg
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height,r_frame_rate -show_entries format=duration -of compact $f
ffmpeg -hide_banner -nostats -i $f -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|True peak|Peak:)" | tail -3
ffmpeg -hide_banner -nostats -i $f -vf "freezedetect=n=0.001:d=1.0,blackdetect=d=0.3:pix_th=0.06" -an -f null - 2>&1 | grep -E "freeze_start|freeze_duration|black_start" | head
echo QA_DONE

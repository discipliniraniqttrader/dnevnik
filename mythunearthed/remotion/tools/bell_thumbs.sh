#!/bin/bash
# bell_thumbs.sh : clean full-size frames for the thumbnails of hr_bell_rock and rbx_silent_bell (both bundles must be fresh), then bell_thumbs.py
S=/tmp/claude-0/s/673309961611/scratchpad; cd /home/user/zenit/remotion
r(){ d=$1; c=$2; shift 2; rm -rf $S/$d/tq; npx remotion render $S/$d/bundle $c $S/$d/tq --sequence --image-format=png --frames=0-$(($#-1)) --props="{\"clean\":true,\"pick\":[$(IFS=,; echo "$*")]}" --concurrency=1 --gl=swangle --browser-executable=/usr/bin/google-chrome --timeout=120000 --log=error; }
r hbell BellShort 6 1552 & r sbell SilentShort 262 30 488 & wait; python3 tools/bell_thumbs.py

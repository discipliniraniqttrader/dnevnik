#!/bin/bash
# burn_thumb.sh f1 f2 ... : caption-free full-size frames for the thumbnail and the cover
S=/tmp/claude-0/s/673309961611/scratchpad/burn; cd /home/user/zenit/remotion; rm -rf $S/tq
npx remotion render $S/bundle BurnShort $S/tq --sequence --image-format=png --frames=0-$(($#-1)) --props="{\"clean\":true,\"pick\":[$(IFS=,; echo "$*")]}" --concurrency=1 --gl=swangle --browser-executable=/usr/bin/google-chrome --timeout=120000 --log=error; ls $S/tq

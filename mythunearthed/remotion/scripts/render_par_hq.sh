#!/bin/bash
# usage: COMP=Id CHUNKDIR=out/chunks_x render_par_hq.sh "0-299 300-599 ..."  (rebuilt 13.12.2026)
# Renders frame ranges as chunks c00000.mp4 ... (zero-padded so they sort), 2 at a time; skips ranges logged "done <r>" in progress.txt.
set -u; cd /home/user/zenit/remotion
: "${COMP:?set COMP}"; : "${CHUNKDIR:?set CHUNKDIR}"; mkdir -p "$CHUNKDIR"; P="$CHUNKDIR/progress.txt"; touch "$P"
BROWSER=${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
one() {
  local r=$1 a=${1%-*}; local o=$(printf "%s/c%05d.mp4" "$CHUNKDIR" "$a")
  grep -qx "done $r" "$P" && { echo "skip $r"; return; }
  for try in 1 2; do
    npx remotion render src/index.ts "$COMP" "$o" --frames="$r" --gl=swangle --concurrency=1 --codec=h264 --crf=16 \
      --image-format=jpeg --jpeg-quality=92 --browser-executable="$BROWSER" --log=error && { echo "done $r" >> "$P"; echo "ok $r"; return; }
    echo "retry $r"
  done
  echo "FAILED $r"
}
for r in $1; do
  while [ "$(jobs -rp | wc -l)" -ge 2 ]; do wait -n; done
  one "$r" &
done
wait
grep -c '^done' "$P"

#!/bin/bash
# resumable History Reloaded chain: gatehouse -> siege_mine -> colosseum -> tomb_robbers (skips finished chunks/videos); rerun after a reboot
cd /home/user/zenit/remotion
export TMPDIR=/home/user/zenit/remotion/tmp
rk(){ python3 -c "import sys;n=int(sys.argv[1]);k=8;s=n//k+1;print(' '.join(f'{i}-{min(i+s-1,n-1)}' for i in range(0,n,s)))" $1; }
job(){ comp=$1; name=$2; n=$3
  [ -f /home/user/zenit/topics/$name/out/${name}_full.mp4 ] && return
  COMP=$comp CHUNKDIR=out/chunks_$name ./scripts/render_par_hq.sh "$(rk $n)" > out/${name}_render.log 2>&1
  ./scripts/finish_series.sh $name $name > out/${name}_finish.log 2>&1
  echo "${name}_DONE $(date)" >> out/chain2.log; }
job HistoryGatehouseShort hr_gatehouse 1091
job HistorySiegeMineShort hr_siege_mine 1178
job HistoryColosseumShort hr_colosseum_lifts 1135
job HistoryTombRobbersShort hr_tomb_robbers 1444
job HistoryColosseumShort hr_colosseum_lifts 1135
job HistorySecretMessageShort hr_secret_message 1530
job HistoryHypocaustShort hr_hypocaust 1212
job HistoryHannibalShort hr_hannibal_rock 1221
job HistoryYakhchalShort hr_yakhchal 1169

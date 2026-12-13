#!/bin/bash
# writes data/<name>_cues.json (shot cuts in s + T frames) for the three HR episodes
cd /home/user/zenit/remotion && SP=/home/user/zenit/remotion/tools/hr/work
node_modules/.bin/esbuild $SP/v3/cuts.ts --bundle --platform=node --outfile=$SP/v3/cuts.js --log-level=error --loader:.json=json && node $SP/v3/cuts.js > $SP/v3/cuts.json && python3 - <<'PY'
import json
d=json.load(open('/home/user/zenit/remotion/tools/hr/work/cuts.json'))
for k,v in d.items():
    json.dump(v, open(f'/home/user/zenit/remotion/data/{k}_cues.json','w'))
    print(k, 'cuts', len(v['cuts']), 'gaps>2.2 in first 14s', [(a,b) for a,b in zip(v['cuts'],v['cuts'][1:]) if b-a>2.2 and a<14])
PY

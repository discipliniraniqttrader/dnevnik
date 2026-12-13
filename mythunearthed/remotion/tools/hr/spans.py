import json,sys
d=json.load(open(sys.argv[1])); W=d["words"]; n=max(w["sent"] for w in W)
for i in range(n+1):
    ws=[w for w in W if w["sent"]==i]; print(i, ws[0]["s"], ws[-1]["e"], " ".join(w["w"] for w in ws))

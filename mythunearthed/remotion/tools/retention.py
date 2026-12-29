"""retention.py              : table of all saved curves (start, middle, tail, biggest drops)
retention.py slug="curve name" ... : loss per spoken line. Curves live in data/analytics."""
import csv,sys,collections
import os,json,re
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
B=R+'/data/analytics/'
C=collections.OrderedDict()
def rd(f): return list(csv.reader(open(B+f,encoding='utf-8-sig')))[1:]
for f in ('hr_retention_curves.csv','hr_new4_retention.csv'):
    for r in rd(f):
        if len(r)>3 and r[3]: C.setdefault(r[1][:34],[]).append((float(r[2]),float(r[3])))
for f,n in (('hr_crane_retention.csv','CRANE (early)'),('retention_hr_lean_to.csv','lean_to'),('retention_rbx_night_shadow.csv','RBX night_shadow'),('retention_hr_qanat_2026-12-29.csv','HR qanat'),('retention_rbx_echo_2026-12-29.csv','RBX echo')):
    C[n]=[(float(r[0]),float(r[1])) for r in rd(f)]
def at(c,t):
    p=c[0]
    for q in c:
        if q[0]>=t:
            if q[0]==p[0]: return q[1]
            return p[1]+(q[1]-p[1])*(t-p[0])/(q[0]-p[0])
        p=q
    return c[-1][1]
if len(sys.argv)<2:
    print(f"{'clip':36}{'len':>5}{'0s':>5}{'3s':>5}{'5s':>5}{'8s':>5}{'50%':>5}{'-6s':>5}{'end':>5} | mid pts/10s | tail loss | biggest 2s drops after 5s")
    for n,c in C.items():
        L=c[-1][0]; g=lambda t:at(c,t)
        mid=(g(8)-g(L-6))/(L-14)*10
        dr=sorted(((g(t)-g(t+2),t) for t in [x*.5 for x in range(10,int(2*(L-2))+1)]),reverse=True)
        pk=[]
        for d,t in dr:
            if all(abs(t-u)>=3 for _,u in pk): pk.append((d,t))
            if len(pk)==4: break
        print(f"{n:36}{L:5.0f}"+''.join(f"{g(t):5.0f}" for t in (0,3,5,8,L/2,L-6,L))+f" | {mid:5.1f} | {g(L-6)-g(L):5.0f} | "+', '.join(f"{t:.0f}s −{d:.0f}" for d,t in pk))
for slug,key in [x.split('=') for x in sys.argv[1:]]:
    k=[n for n in C if key in n][0]; c=C[k]
    try: d=json.load(open(R+'/remotion/data/'+slug+'_words.json'))
    except Exception as e: print(slug,e); continue
    W=d if isinstance(d,list) else d.get('words',d.get('segments'))
    print('\n##',slug,k)
    s=None;txt=[]
    for w in W:
        t=w.get('word',w.get('text',w.get('w',''))).strip(); st=w.get('start',w.get('s',w.get('t0')))
        en=w.get('end',w.get('e',w.get('t1')))
        if st is not None and st>1000: st/=1000;en/=1000
        if s is None: s=st
        txt.append(t)
        if re.search(r'[.?!]"?$',t):
            print(f"{s:5.1f}-{en:5.1f}  {at(c,s):4.0f}->{at(c,en):4.0f}  {at(c,en)-at(c,s):+4.0f}  {' '.join(txt)}"); s=None;txt=[]

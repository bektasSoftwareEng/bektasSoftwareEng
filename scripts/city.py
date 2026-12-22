"""Draws the last year of GitHub contributions as a small city: one lot per day, taller where more happened.
Runs in GitHub Actions with only the standard library.  python scripts/city.py [counts.json]"""
import base64, datetime as dt, json, math, os, sys, urllib.request
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
def fetch():
    q='query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}'
    r=urllib.request.Request('https://api.github.com/graphql',json.dumps({'query':q,'variables':{'l':os.environ['LOGIN']}}).encode(),{'Authorization':'bearer '+os.environ['GITHUB_TOKEN'],'User-Agent':'commit-city'})
    d=json.load(urllib.request.urlopen(r,timeout=30))
    if d.get('errors'): sys.exit(str(d['errors']))
    return [[x['date'],x['contributionCount']] for w in d['data']['user']['contributionsCollection']['contributionCalendar']['weeks'] for x in w['contributionDays']]
TH={'day':dict(sky=['#6db6d8','#c9e6e6','#ffeccb'],ground='#b9c98a',gs='#8ea763',lot='#d7dfb6',ink='#12303f',sun='#fff7dc',road='#8b949b',win='#ffffff',wo=.55,ramp=['#5aa9c9','#3f86c6','#7a5ad0','#d0487a','#e2582f'],cl='#fff',co=.8),
    'night':dict(sky=['#0b1638','#3a3f7d','#d9775f'],ground='#26284f',gs='#171936',lot='#343768',ink='#fff3e0',sun='#ffd9b0',road='#12142c',win='#ffd884',wo=.95,ramp=['#3f6fa8','#4a63c0','#7b56c8','#b9508f','#e0634a'],cl='#a9a0d6',co=.22)}
def mul(c,k): return '#'+''.join(f'{max(0,min(255,int(int(c[i:i+2],16)*k))):02x}' for i in (1,3,5))
def draw(days,name,sprite):
    T=TH[name];W,H=1200,430;A=(20.3,-1.5);B=(9.4,10.2);ox,oy=22,300
    first=dt.date.fromisoformat(days[0][0]);off=(first.weekday()+1)%7;mx=max(1,max(c for _,c in days))
    P=lambda w,d,z=0:(ox+w*A[0]+d*B[0],oy+w*A[1]+d*B[1]-z)
    poly=lambda ps,f,e='':f'<path fill="{f}"{e} d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in ps)+'Z"/>'
    n=(len(days)+off+6)//7;o=[]
    o.append(poly([P(-.6,-.6),P(n+.5,-.6),P(n+.5,7.5),P(-.6,7.5)],T['ground']))
    o.append(poly([P(-.6,7.5),P(n+.5,7.5),P(n+.5,7.5,-16),P(-.6,7.5,-16)],T['gs']));o.append(poly([P(-.6,-.6),P(-.6,7.5),P(-.6,7.5,-16),P(-.6,-.6,-16)],mul(T['gs'],.85)))
    cells=[]
    for i,(d,c) in enumerate(days):
        w,r=divmod(i+off,7);cells.append((r,-w,w,d,c))
    for r,_,w,d,c in sorted(cells):
        a,b=.13,.87;q=lambda u,v,z=0:P(w+u,r+v,z)
        if not c: o.append(poly([q(a,a),q(b,a),q(b,b),q(a,b)],T['lot']));continue
        k=math.sqrt(c/mx);h=12+128*k;col=T['ramp'][min(4,int(k*4.99))]
        s=[poly([q(a,b),q(b,b),q(b,b,h),q(a,b,h)],col),poly([q(a,a),q(a,b),q(a,b,h),q(a,a,h)],mul(col,.68)),poly([q(a,a,h),q(b,a,h),q(b,b,h),q(a,b,h)],mul(col,1.28))]
        wins=[]
        for z in range(6,int(h)-6,9):
            for u in (.24,.56):
                if (w*7+r*3+z+int(u*10))%5==0: continue
                wins.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in [q(u,b,z),q(u+.2,b,z),q(u+.2,b,z+4.6),q(u,b,z+4.6)])+'Z')
        s.append(f'<path fill="{T["win"]}" opacity="{T["wo"]}" d="{"".join(wins)}"/>')
        if k>.8: x,y=q(.5,.5,h);s.append(f'<path d="M{x:.1f} {y:.1f}v-16" stroke="{mul(col,.6)}" stroke-width="2"/><circle class="bk" cx="{x:.1f}" cy="{y-17:.1f}" r="2.600" fill="#ff4030"/>')
        o.append(f'<g><title>{d}: {c}</title>{"".join(s)}</g>')
    last=None
    for i,(d,_) in enumerate(days):
        m=d[5:7]
        if m!=last and (last is not None or int(d[8:])<8):
            w=(i+off)//7
            if w<n-1: x,y=P(w,7.5,-37);o.append(f'<text x="{x:.0f}" y="{y:.0f}" font-size="19" fill="{T["ink"]}" opacity=".8">{dt.date.fromisoformat(d).strftime("%b")}</text>')
        last=m
    tot=sum(c for _,c in days);best=max(days,key=lambda x:x[1]);bd=dt.date.fromisoformat(best[0])
    stars=''.join(f'<circle cx="{(i*397)%1200}" cy="{(i*i*31)%170}" r="{1+i%3*.4}" fill="#fff" opacity="{.3+i%5*.13:.2f}"/>' for i in range(90)) if name=='night' else ''
    cloud=lambda x,y,s:f'<path transform="translate({x} {y}) scale({s})" fill="{T["cl"]}" opacity="{T["co"]}" d="M0 0C-26 0-26-26-2-27 2-50 40-54 50-34 66-50 96-40 94-20 118-22 122 0 102 0Z"/>'
    lab=f'{tot} contributions in the last year. Busiest day: {best[1]} on {bd.day} {bd.strftime("%B %Y")}.'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{lab}" font-family="'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif" font-weight="600"><title>{lab}</title><style>.bk{{animation:b 1.4s steps(1) infinite}}@keyframes b{{0%{{opacity:1}}30%{{opacity:.1}}}}.h{{animation:h 26s linear -5s infinite}}@keyframes h{{0%{{transform:translate(-190px,44px)}}50%{{transform:translate(480px,4px)}}100%{{transform:translate(1230px,-26px)}}}}.v{{animation:v 3.6s ease-in-out infinite}}@keyframes v{{50%{{transform:translateY(8px)}}}}.c{{animation:c 60s linear infinite alternate}}@keyframes c{{to{{transform:translateX(-90px)}}}}@media(prefers-reduced-motion:reduce){{.bk,.v,.c{{animation:none}}.h{{animation:none;transform:translate(560px,0)}}}}</style><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="{T['sky'][0]}"/><stop offset=".55" stop-color="{T['sky'][1]}"/><stop offset="1" stop-color="{T['sky'][2]}"/></linearGradient><clipPath id="f"><rect width="{W}" height="{H}" rx="18"/></clipPath></defs><g clip-path="url(#f)"><rect width="{W}" height="{H}" fill="url(#s)"/>{stars}<circle cx="1080" cy="86" r="38" fill="{T['sun']}"/><g class="c">{cloud(760,120,.8)}{cloud(330,190,.55)}</g>{"".join(o)}<g class="h"><g class="v"><image x="0" y="22" width="190" height="{190*sprite[1]/sprite[0]:.0f}" href="data:image/webp;base64,{sprite[2]}"/></g></g><g text-anchor="end" fill="{T['ink']}"><text x="1164" y="392" font-size="31" font-weight="700">{tot} contributions</text><text x="1164" y="416" font-size="18" opacity=".85">Busiest day: {best[1]} on {bd.day} {bd.strftime("%B")}</text></g></g></svg>'''
if __name__=='__main__':
    days=json.load(open(sys.argv[1])) if len(sys.argv)>1 else fetch()
    raw=open(os.path.join(ROOT,'heli-sprite.webp'),'rb').read()
    size=(1+int.from_bytes(raw[24:27],'little'),1+int.from_bytes(raw[27:30],'little'),base64.b64encode(raw).decode())
    for n in TH: open(os.path.join(ROOT,f'city-{n}.svg'),'w',encoding='utf-8').write(draw(days,n,size))
    print(sum(c for _,c in days),'contributions drawn')

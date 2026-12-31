import json, asyncio
from playwright.async_api import async_playwright
T = json.load(open('tagpos.json'))
GOLD, INK, CREAM, GINK = '#E8B23A', '#121211', '#F5F1E6', '#8A6410'
BASE = """*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;font-family:Inter,'Segoe UI',Arial,sans-serif;color:#F5F1E6}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}.a{position:absolute}
.serif{font-family:Georgia,'Times New Roman',serif}.g{color:#E8B23A}.mut{color:#C9C3B4}.warn{color:#F08A3C}.ok{color:#5BD08A}
.card{background:#121211e0;border:1px solid #3A372F;border-radius:16px}.btn{display:inline-block;background:#E8B23A;color:#121211;font-weight:700;border-radius:12px;padding:10px 16px;font-size:14px}
.btn.o{background:transparent;color:#F5F1E6;border:1px solid #4A463C}.chip{display:inline-block;border-radius:999px;padding:6px 12px;font-size:13px;background:#121211d9;border:1px solid #3A372F}
.tag{position:absolute;transform:translate(-50%,-100%);font-size:12px;white-space:nowrap;border-radius:8px;padding:5px 8px;background:#121211e6;border:1px solid #E8B23A}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#5BD08A;margin-right:6px}.dot.w{background:#F08A3C}
.label{position:absolute;left:24px;bottom:18px;font:600 13px Inter;letter-spacing:2px;color:#E8B23A;background:#121211cc;padding:6px 10px;border-radius:8px}"""

def tags(key, only=None, style='tag', extra=''):
    out = ''
    for t in T[key]:
        if only and not any(o in t['t'] for o in only):
            continue
        out += f'<div class="{style}{" al" if t["al"] else ""}" style="left:{t["x"]:.0f}px;top:{t["y"]:.0f}px;{extra}"><span class="dot{" w" if t["al"] else ""}"></span>{t["t"]}</div>'
    return out

def kpi(lbl, val, cls='g', sub=''):
    return f'<div class="card" style="padding:10px 14px;min-width:120px"><div class="mut" style="font-size:12px">{lbl}</div><div class="{cls}" style="font-size:22px;font-weight:700">{val}</div>{f"<div class=mut style=font-size:11px>{sub}</div>" if sub else ""}</div>'

KP = kpi('Recovery', '86.2%') + kpi('pH', '10.6') + kpi('Dissolved O₂', '4.1 mg/L', 'warn') + kpi('Free NaCN', '240 ppm') + kpi('Safety', 'Clear', 'ok')
COACH = '“Oxygen is dropping in tank 3. Check the air blower before the gold stops dissolving.”'

def dial(lbl, val, pct, col=GOLD):
    import math
    a = pct * 270 - 135
    r = 34
    x = 40 + r * math.cos(math.radians(a - 90)); y = 40 + r * math.sin(math.radians(a - 90))
    large = 1 if pct * 270 > 180 else 0
    sx = 40 + r * math.cos(math.radians(-225)); sy = 40 + r * math.sin(math.radians(-225))
    return f'''<div style="text-align:center;width:92px"><svg width="80" height="80" viewBox="0 0 80 80"><path d="M{sx:.1f} {sy:.1f} A{r} {r} 0 1 1 {40+r*math.cos(math.radians(45)):.1f} {40+r*math.sin(math.radians(45)):.1f}" fill="none" stroke="#3A372F" stroke-width="7" stroke-linecap="round"/>
<path d="M{sx:.1f} {sy:.1f} A{r} {r} 0 {large} 1 {x:.1f} {y:.1f}" fill="none" stroke="{col}" stroke-width="7" stroke-linecap="round"/><text x="40" y="46" text-anchor="middle" fill="#F5F1E6" font-size="15" font-weight="700" font-family="Inter,Arial">{val}</text></svg><div class="mut" style="font-size:11px;margin-top:-4px">{lbl}</div></div>'''

V = {}
# 1 Control room classic
V[1] = ('Control Room', 'night-wide', 1440, 900, f'''
<div class="a" style="top:0;left:0;right:0;height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;background:linear-gradient(#0d0d0cdd,#0d0d0c00)"><div class="serif g" style="font-size:26px;font-weight:700">Aurik X <span class="mut" style="font:14px Inter">Process · Night shift · Operator</span></div><div><span class="chip">Shift 03:42 / 12:00</span> <span class="chip">1× · 4×</span> <span class="chip">2D view</span></div></div>
<div class="a" style="top:76px;left:24px;display:flex;gap:10px">{KP}</div>
<div class="a card" style="right:24px;top:76px;width:300px;padding:16px"><div class="serif" style="font-size:18px;font-weight:700">LT-103 · Leach tank 3</div><div class="mut" style="font-size:13px;margin-bottom:8px">Agitated · 6 h residence</div>
<div style="display:flex;justify-content:space-between;border-top:1px solid #2A2924;padding:7px 0;font-size:14px"><span>Dissolved O₂</span><b class="warn">4.1 mg/L</b></div><div style="display:flex;justify-content:space-between;border-top:1px solid #2A2924;padding:7px 0;font-size:14px"><span>Gold dissolved</span><span>71%</span></div>
<div style="margin-top:10px;display:flex;gap:8px"><span class="btn">Raise air</span><span class="btn o">Isolate</span></div></div>
<div class="a" style="left:24px;bottom:24px;max-width:520px;background:#2A2310e6;border:1px solid {GINK};border-radius:14px;padding:12px 16px;font-size:15px"><b class="g">Coach (Tekena):</b> {COACH}</div>
{tags('night-wide')}''')
# 2 Minimal cinematic
V[2] = ('Cinematic Minimal', 'night-wide', 1440, 900, f'''
<div class="a" style="top:22px;left:50%;transform:translateX(-50%);display:flex;gap:18px;align-items:center;background:#121211b3;border-radius:999px;padding:10px 22px;font-size:14px"><span class="serif g" style="font-size:18px;font-weight:700">Aurik X</span><span class="mut">|</span><span>Goal: hold recovery above 90%</span><span class="mut">|</span><span>03:42</span></div>
{tags('night-wide', only=['LT-103','You'])}
<div class="a" style="bottom:28px;left:50%;transform:translateX(-50%);display:flex;gap:28px;align-items:center;background:#121211b3;border-radius:20px;padding:12px 26px;font-size:14px">
<span>Recovery <b class="g">86%</b></span><span>pH <b class="g">10.6</b></span><span>O₂ <b class="warn">4.1</b></span><span>NaCN <b class="g">240</b></span><span class="ok">● Safe</span></div>
<div class="a" style="bottom:100px;left:50%;transform:translateX(-50%);font-size:16px;text-shadow:0 2px 8px #000;text-align:center;max-width:700px">{COACH}</div>''')
# 3 Game HUD with dials + minimap + objectives
mini = '<svg width="200" height="140" viewBox="0 0 200 140"><rect x="4" y="4" width="192" height="132" rx="14" fill="#121211" stroke="#3A372F"/><rect x="30" y="40" width="140" height="50" rx="6" fill="none" stroke="#8C8676" stroke-dasharray="4 3"/>' + ''.join(f'<circle cx="{50+i*33}" cy="65" r="12" fill="{"#F08A3C" if i==2 else "#C9C3B4"}"/>' for i in range(4)) + '<rect x="20" y="96" width="16" height="12" fill="#2f6f96"/><circle cx="90" cy="112" r="5" fill="#E8B23A"/><text x="16" y="24" fill="#E8B23A" font-size="11" font-family="Arial" font-weight="700">PLANT MAP</text></svg>'
V[3] = ('Game HUD', 'night-wide', 1440, 900, f'''
<div class="a card" style="top:22px;left:22px;width:300px;padding:14px 16px"><div class="g" style="font-size:12px;font-weight:700;letter-spacing:2px">OBJECTIVES</div>
<div style="font-size:14px;margin-top:8px">✓ Start the leach train</div><div style="font-size:14px;margin-top:6px" class="warn">● Restore oxygen in LT-103</div><div style="font-size:14px;margin-top:6px" class="mut">○ Finish the shift above 90%</div></div>
<div class="a" style="top:22px;right:22px">{mini}</div>
<div class="a" style="top:22px;left:50%;transform:translateX(-50%);text-align:center"><div class="serif g" style="font-size:22px;font-weight:700">Aurik X</div><div style="font-size:28px;font-weight:700">03:42</div></div>
<div class="a card" style="left:22px;bottom:22px;display:flex;gap:4px;padding:10px 12px">{dial('Recovery','86%',0.86)}{dial('pH','10.6',0.75)}{dial('Oxygen','4.1',0.35,'#F08A3C')}{dial('Cyanide','240',0.6)}</div>
<div class="a" style="right:22px;bottom:22px;display:flex;gap:10px"><span class="btn" style="padding:16px 22px;font-size:16px">Raise air</span><span class="btn o" style="padding:16px 22px;font-size:16px">Inspect</span></div>
<div class="a card" style="left:50%;bottom:30px;transform:translateX(-50%);padding:10px 16px;font-size:14px;max-width:420px"><b class="g">Tekena:</b> {COACH}</div>
{tags('night-wide', only=['LT-103','AB-201','You'])}''')
# 4 Side rail + drawer
icons = ''.join(f'<div style="width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;{"background:#E8B23A;color:#121211" if i==0 else "color:#C9C3B4"};font-size:12px;font-weight:700">{t}</div>' for i, t in enumerate(['Plant', 'KPIs', 'Goals', 'Alarms', 'Coach', 'Report']))
V[4] = ('Side Rail', 'night-left', 1440, 900, f'''
<div class="a" style="top:0;left:0;bottom:0;width:72px;background:#121211f0;border-right:1px solid #2A2924;display:flex;flex-direction:column;align-items:center;gap:10px;padding-top:18px"><div class="serif g" style="font-weight:700;font-size:18px;margin-bottom:10px">AX</div>{icons}</div>
<div class="a" style="top:0;left:72px;bottom:0;width:300px;background:#121211e6;border-right:1px solid #2A2924;padding:20px">
<div class="serif" style="font-size:20px;font-weight:700">Plant status</div><div class="mut" style="font-size:13px;margin-bottom:14px">Process · Night shift · 03:42</div>
{''.join(f'<div style="display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid #2A2924;font-size:15px"><span>{a}</span><b class="{c}">{b}</b></div>' for a,b,c in [('Recovery','86.2%','g'),('pH','10.6','g'),('Dissolved O₂','4.1 mg/L','warn'),('Free NaCN','240 ppm','g'),('Gold recovered','61 g','g'),('Safety','Clear','ok')])}
<div style="margin-top:14px;background:#2A2310;border:1px solid {GINK};border-radius:12px;padding:12px;font-size:14px"><b class="g">Coach:</b> {COACH}</div></div>
<div class="a card" style="right:22px;top:22px;width:280px;padding:16px"><div class="serif" style="font-size:17px;font-weight:700">LT-103</div><div class="mut" style="font-size:13px">Low oxygen · act now</div><div style="margin-top:12px;display:flex;gap:8px"><span class="btn">Raise air</span><span class="btn o">Details</span></div></div>
{tags('night-left', only=['LT-103','AB-201','Carbon'])}''')
# 5 Light daylight theme
lk = lambda l, v, c='#8A6410': f'<div style="background:#FFFFFFee;border:1px solid #E5DFCF;border-radius:14px;padding:10px 14px;min-width:120px;color:#121211"><div style="font-size:12px;color:#6B675E">{l}</div><div style="font-size:22px;font-weight:700;color:{c}">{v}</div></div>'
V[5] = ('Daylight Light Theme', 'day-wide', 1440, 900, f'''
<div class="a" style="top:16px;left:16px;right:16px;height:60px;background:#F9F7ECf2;border-radius:16px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;color:#121211;box-shadow:0 8px 24px #0002"><div class="serif" style="font-size:24px;font-weight:700;color:#121211">Aurik <span style="color:#C8901C">X</span> <span style="font:14px Inter;color:#6B675E">Day shift · Starter</span></div><div style="display:flex;gap:8px"><span style="background:#121211;color:#fff;border-radius:10px;padding:8px 14px;font-size:14px">03:42</span><span style="border:1px solid #D8D1BE;border-radius:10px;padding:8px 14px;font-size:14px">Pause</span></div></div>
<div class="a" style="top:92px;left:16px;display:flex;gap:10px">{lk('Recovery','86.2%')}{lk('pH','10.6')}{lk('Dissolved O₂','4.1 mg/L','#C2410C')}{lk('Free NaCN','240 ppm')}{lk('Safety','Clear','#15803D')}</div>
<div class="a" style="right:16px;top:92px;width:300px;background:#FFFFFFf2;border-radius:16px;padding:16px;color:#121211;box-shadow:0 8px 24px #0002"><div class="serif" style="font-size:18px;font-weight:700">LT-103 · Leach tank 3</div><div style="font-size:13px;color:#6B675E;margin-bottom:10px">Oxygen is low</div><div style="display:flex;gap:8px"><span class="btn">Raise air</span><span class="btn o" style="color:#121211;border-color:#D8D1BE">Isolate</span></div></div>
<div class="a" style="left:16px;bottom:16px;max-width:520px;background:#FFFFFFf2;border-left:0;border-radius:14px;padding:12px 16px;font-size:15px;color:#121211;box-shadow:0 8px 24px #0002"><b style="color:#8A6410">Coach (Tekena):</b> {COACH}</div>
{tags('day-wide', only=['LT-103','AB-201','You','Tailings'], extra='background:#FFFFFFee;color:#121211;border-color:#C8901C')}''')
# 6 Phone portrait bottom sheet
V[6] = ('Phone Bottom Sheet', 'night-portrait', 390, 844, f'''
<div class="a" style="top:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center"><span class="serif g" style="font-size:20px;font-weight:700">Aurik X</span><span class="chip">03:42</span></div>
<div class="a" style="top:54px;left:12px;right:0;display:flex;gap:8px;overflow:hidden"><span class="chip">Rec <b class="g">86%</b></span><span class="chip">pH <b class="g">10.6</b></span><span class="chip">O₂ <b class="warn">4.1</b></span><span class="chip">CN <b class="g">240</b></span></div>
{tags('night-portrait', only=['LT-103','You'])}
<div class="a" style="left:0;right:0;bottom:0;background:#121211f5;border-radius:22px 22px 0 0;padding:10px 18px 22px;border-top:1px solid #3A372F">
<div style="width:40px;height:5px;border-radius:3px;background:#4A463C;margin:0 auto 12px"></div>
<div style="display:flex;justify-content:space-between;align-items:baseline"><span class="serif" style="font-size:18px;font-weight:700">LT-103 · Tank 3</span><span class="warn" style="font-size:13px">● Low O₂</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0"><div class="card" style="padding:10px"><div class="mut" style="font-size:11px">Dissolved O₂</div><b class="warn" style="font-size:18px">4.1 mg/L</b></div><div class="card" style="padding:10px"><div class="mut" style="font-size:11px">Gold dissolved</div><b class="g" style="font-size:18px">71%</b></div></div>
<div style="background:#2A2310;border-radius:12px;padding:10px 12px;font-size:13px;margin-bottom:12px"><b class="g">Tekena:</b> Check the air blower.</div>
<div style="display:flex;gap:8px"><span class="btn" style="flex:1;text-align:center;padding:14px">Raise air</span><span class="btn o" style="flex:1;text-align:center;padding:14px">Isolate</span></div></div>''')
# 7 Diegetic AR billboards
def bill(t, rows, al=False):
    k = [x for x in T['night-close'] if t in x['t']][0]
    body = ''.join(f'<div style="display:flex;justify-content:space-between;gap:16px;font-size:12px;margin-top:4px"><span class="mut">{a}</span><b class="{c}">{b}</b></div><div style="height:4px;background:#3A372F;border-radius:2px;margin-top:3px"><div style="width:{w}%;height:4px;border-radius:2px;background:{"#F08A3C" if c=="warn" else GOLD}"></div></div>' for a, b, c, w in rows)
    return f'<div class="a" style="left:{k["x"]:.0f}px;top:{k["y"]-6:.0f}px;transform:translate(-50%,-100%);width:170px;background:#121211cc;border:1px solid {"#F08A3C" if al else GOLD};border-radius:12px;padding:10px 12px;backdrop-filter:blur(4px)"><div style="font-size:13px;font-weight:700">{t}</div>{body}<div style="position:absolute;left:50%;bottom:-10px;width:1px;height:10px;background:{GOLD}"></div></div>'
V[7] = ('AR Billboards', 'night-close', 1440, 900, f'''
<div class="a" style="top:20px;left:24px" ><span class="serif g" style="font-size:24px;font-weight:700">Aurik X</span> <span class="mut">· AR view</span></div><div class="a" style="top:22px;right:24px"><span class="chip">03:42</span> <span class="chip">Hide labels</span></div>
{bill('LT-101',[('O₂','7.8','g',80),('Gold','52%','g',52)])}{bill('LT-102',[('O₂','7.1','g',72),('Gold','63%','g',63)])}{bill('LT-103',[('O₂','4.1','warn',35),('Gold','71%','g',71)],True)}{bill('LT-104',[('O₂','7.4','g',75),('Gold','82%','g',82)])}
<div class="a" style="left:50%;bottom:28px;transform:translateX(-50%);background:#2A2310e6;border:1px solid {GINK};border-radius:14px;padding:12px 18px;font-size:15px;max-width:640px"><b class="g">Tekena:</b> {COACH}</div>''')
# 8 Mission card + event timeline
V[8] = ('Mission Timeline', 'night-wide', 1440, 900, f'''
<div class="a card" style="top:22px;left:50%;transform:translateX(-50%);width:560px;padding:16px 22px;text-align:center"><div class="g" style="font-size:12px;letter-spacing:3px;font-weight:700">MISSION · NIGHT SHIFT</div><div class="serif" style="font-size:24px;font-weight:700;margin-top:4px">Keep the gold dissolving until dawn</div><div class="mut" style="font-size:14px;margin-top:4px">Recovery 90%+ · No safety incidents · Under budget</div></div>
<div class="a" style="right:22px;top:22px;display:flex;flex-direction:column;gap:8px">{kpi('Recovery','86.2%')}{kpi('Oxygen','4.1','warn')}{kpi('Cost','$412','g','budget $600')}</div>
{tags('night-wide', only=['LT-103','AB-201'])}
<div class="a card" style="left:22px;right:22px;bottom:22px;padding:14px 20px"><div style="display:flex;justify-content:space-between;font-size:12px" class="mut"><span>00:00</span><span>03:00</span><span>06:00</span><span>09:00</span><span>12:00</span></div>
<div style="position:relative;height:10px;background:#2A2924;border-radius:5px;margin:8px 0 12px"><div style="width:31%;height:10px;background:{GOLD};border-radius:5px"></div>
<div style="position:absolute;left:12%;top:-5px;width:20px;height:20px;border-radius:50%;background:#5BD08A;border:3px solid #121211"></div><div style="position:absolute;left:30%;top:-5px;width:20px;height:20px;border-radius:50%;background:#F08A3C;border:3px solid #121211"></div><div style="position:absolute;left:62%;top:-5px;width:20px;height:20px;border-radius:50%;background:#3A372F;border:3px solid #121211"></div></div>
<div style="display:flex;gap:28px;font-size:13px"><span><span class="dot"></span>01:30 Lime feeder fixed</span><span><span class="dot w"></span>03:42 Blower trip, LT-103 low O₂</span><span class="mut">● 07:30 Grade spike expected</span></div></div>''')
# 9 Split 3D + 2D flowsheet
flow = '<svg width="520" height="380" viewBox="0 0 520 380"><g font-family="Arial" font-size="12">' + ''.join(f'<rect x="{30+i*120}" y="160" width="90" height="70" rx="10" fill="#1F1E1A" stroke="{"#F08A3C" if i==2 else "#3A372F"}" stroke-width="{3 if i==2 else 1.5}"/><text x="{40+i*120}" y="182" fill="#F5F1E6" font-weight="700">LT-10{i+1}</text><text x="{40+i*120}" y="200" fill="#C9C3B4">O₂ {["7.8","7.1","4.1","7.4"][i]}</text>' + (f'<line x1="{120+i*120}" y1="195" x2="{150+i*120}" y2="195" stroke="#8C8676" stroke-width="2" stroke-dasharray="5 4"/>' if i < 3 else '') for i in range(4)) + '<rect x="30" y="60" width="100" height="50" rx="10" fill="#1F1E1A" stroke="#3A372F"/><text x="42" y="90" fill="#F5F1E6">LF-101 Lime</text><rect x="200" y="50" width="120" height="50" rx="10" fill="#1F1E1A" stroke="#F08A3C" stroke-width="2"/><text x="212" y="80" fill="#F5F1E6">AB-201 Blower</text><path d="M260 100 V140 H75 V160 M260 140 H315" stroke="#6aa7d6" stroke-dasharray="4 3" fill="none"/><rect x="20" y="140" width="480" height="110" rx="10" fill="none" stroke="#8A6410" stroke-dasharray="6 5"/><text x="28" y="270" fill="#C9C3B4">Bund</text></g></svg>'
V[9] = ('Split 3D + Flowsheet', 'night-split', 1440, 900, f'''
<style>.bg{{right:576px;width:864px}}</style>
<div class="a" style="top:0;right:0;bottom:0;width:576px;background:#121211;border-left:1px solid #2A2924;padding:22px">
<div style="display:flex;justify-content:space-between"><span class="serif g" style="font-size:22px;font-weight:700">Aurik X</span><span class="chip">03:42 / 12:00</span></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0">{kpi('Recovery','86.2%')}{kpi('O₂','4.1','warn')}{kpi('pH','10.6')}</div>
<div class="card" style="padding:6px">{flow}</div>
<div style="margin-top:12px;background:#2A2310;border:1px solid {GINK};border-radius:12px;padding:12px;font-size:14px"><b class="g">Tekena:</b> {COACH}</div></div>
<div class="a chip" style="left:20px;top:20px">3D plant · synced with flowsheet</div>''')
# 10 Coach first (Starter)
V[10] = ('Coach-First Starter', 'night-wide', 1440, 900, f'''
<div class="a" style="top:20px;left:24px;display:flex;gap:10px;align-items:center"><span class="serif g" style="font-size:24px;font-weight:700">Aurik X</span><span class="chip">Starter</span><span class="chip">Step 2 of 5</span></div>
<div class="a" style="top:22px;right:24px;width:260px"><div style="height:8px;background:#2A2924;border-radius:4px"><div style="width:40%;height:8px;background:{GOLD};border-radius:4px"></div></div><div class="mut" style="font-size:12px;margin-top:6px;text-align:right">Lesson progress 40%</div></div>
{tags('night-wide', only=['AB-201'], extra='border-width:2px;font-size:14px;padding:8px 12px;box-shadow:0 0 0 6px #E8B23A33')}
<div class="a" style="left:24px;bottom:24px;display:flex;gap:16px;align-items:flex-end">
<div style="width:96px;height:96px;border-radius:50%;background:#2A2310;border:3px solid {GOLD};display:flex;align-items:center;justify-content:center"><span class="serif g" style="font-size:34px;font-weight:700">T</span></div>
<div class="card" style="padding:16px 20px;max-width:560px;border-color:{GINK}"><div class="g" style="font-weight:700;font-size:14px">Tekena · your coach</div><div style="font-size:18px;margin-top:6px;line-height:1.4">Tank 3 is short of oxygen. Gold needs oxygen to dissolve. Tap the <b class="g">air blower</b> and raise the air.</div>
<div style="display:flex;gap:3px;align-items:end;height:18px;margin-top:10px">{''.join(f'<span style="width:4px;height:{h}px;background:{GOLD};border-radius:2px"></span>' for h in [6,12,18,10,14,8,16,6,12,9,15,7,11])}</div></div></div>
<div class="a" style="right:24px;bottom:24px;display:flex;flex-direction:column;gap:10px;width:260px"><span class="btn" style="text-align:center;padding:16px;font-size:17px">Raise air</span><span class="btn o" style="text-align:center;padding:14px">Why does this matter?</span><span class="btn o" style="text-align:center;padding:14px">Repeat</span></div>''')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n, (name, bg, w, h, body) in V.items():
            html = f'<!doctype html><html><head><meta charset="utf-8"><style>{BASE}</style></head><body><div class="bg" style="background-image:url(bg-{bg}.png)"></div>{body}</body></html>'
            open(f'ui{n:02d}.html', 'w').write(html)
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
            await pg.goto(f'http://localhost:8765/ui{n:02d}.html')
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'/home/claude/samples/aurikx-3d-ui-{n:02d}.png')
            await pg.close()
        await b.close()
asyncio.run(main())
print('done')

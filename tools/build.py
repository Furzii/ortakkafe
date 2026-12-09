#!/usr/bin/env python3
"""Lale Kahvesi (src/lale-kahvesi-base.html) -> Lale Kahvesi Online (www/index.html).

Orijinal oyunu değiştirmeden alır; online katmanını, lobi ekranını ve 3 yeni dükkânı ekler.
Her yama metni birebir aranır; bulunamazsa betik hata verip durur.
Kullanım:  python3 tools/build.py
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
T = ROOT / 'tools'
src = (ROOT / 'src' / 'lale-kahvesi-base.html').read_text()

scripts = list(re.finditer(r'<script>(.*?)</script>', src, re.S))
g = scripts[-1]
js = g.group(1)
assert js.strip().startswith('{') and js.strip().endswith('}'), 'oyun betiği { } bloğu değil'


def rep(old, new, count=1):
    global js
    n = js.count(old)
    if n != count:
        sys.exit(f'YAMA BULUNAMADI ({n}/{count}): {old[:90]!r}')
    js = js.replace(old, new)


# ---------------------------------------------------------------- kimlik, kayıt
rep("const esc=s=>", (T / 'top.js').read_text() + "\nconst esc=s=>")
rep("const GKEY='lalekahvesi-v4';", "const GKEY='lkonline-'+ONL.shop;")
rep("try{const g=JSON.parse(localStorage.getItem(GKEY)||'null');if(g&&g.c)G=Object.assign(G,g)}catch(e){}",
    "if(HOST){try{const g=JSON.parse(localStorage.getItem(GKEY)||'null');if(g&&g.c)G=Object.assign(G,g)}catch(e){}}G.cur=ONL.shop;")
rep("const store=()=>{if(leaving)return;", "const store=()=>{if(leaving||!HOST)return;")
# yeni dükkânlar şehir listesine (haritada görünmezler; online'da harita kapalı)
rep("const THEMES=[",
    "CITIES.push(...[\n"
    " {id:'doner',n:'Dönerci',r:'Mahalle',la:39,lo:30,perk:'Döner ocağı, ayran, lahmacun ve künefe. Öğlen kalabalığı bitmez.',w:{doner:3},online:1},\n"
    " {id:'lokanta',n:'Esnaf Lokantası',r:'Çarşı',la:39,lo:31,perk:'Çorba, pilav, kuru fasulye. Esnaf öğle arasında akın eder.',w:{corba:2,pilav:2},online:1},\n"
    " {id:'pastane',n:'Pastane',r:'Cadde',la:39,lo:32,perk:'Pasta, profiterol, poğaça ve çay. Tatlı sevenlerin uğrak yeri.',w:{pasta:2,cay:2},online:1}\n"
    "].map((c,k)=>({...c,i:CITIES.length+k})));\nconst THEMES=[")
rep("\n}[CITY.id];",
    ",\n doner:{wall:'#8a2a1a',fa:'#f2dcc0',fb:'#e6c9a4',ground:'#c98a5a',pat:'geo',pc:'#e8b04a',table:'#7a4a2a',chair:'#c8682e',sign:'#a02a14',out:'city',room:'#b98a5a'},\n"
    " lokanta:{wall:'#4a6a3a',fa:'#f4ecd8',fb:'#e4d8bc',ground:'#cdb98a',pat:'stripe',pc:'#ffffff',table:'#f4f4f4',chair:'#4a6a3a',sign:'#2e5a2a',out:'plain',room:'#c8b890'},\n"
    " pastane:{wall:'#c45a7a',fa:'#fbeff2',fb:'#f2dde4',ground:'#e8c8b0',pat:'wave',pc:'#ffffff88',table:'#ffffff',chair:'#e8a0b8',sign:'#a03a5a',out:'plain',room:'#e8c8d0'}\n}[CITY.id];")
rep("/* ---------- yerleşim: kafe", (T / 'newshops.js').read_text() + "\n/* ---------- yerleşim: kafe")
rep("prods:['cay','kahve','simit','limonata','baklava','lokum'],main:'cay'",
    "prods:['cay','kahve','simit','limonata','baklava','lokum'].map(MAPT),main:MAPT('cay')")
rep("const STN=SDEF.map(", "if(NS)SDEF.forEach(s=>{s.type=MAPT(s.type);if(NS.sn[s.id])s.name=NS.sn[s.id]});\nconst STN=SDEF.map(")
rep("]).map(z=>({...z,paid:0}));", "]).map(z=>({...z,paid:0,l:NX(z.l)}));")
rep("const mission=()=>MS[S.mi]",
    "MS.forEach(m=>{m.t=NX(m.t);if(m.k==='branch'){m.t='100 müşteriye servis yap';m.k='serve';m.n=100;delete m.at}});\nconst mission=()=>MS[S.mi]")
rep("const pickOrder=pr=>{const w=CITY.w||{}", "const pickOrder=pr=>{const w=CITY.w||{}")  # (kontrol)

# ---------------------------------------------------------------- çizim: yeni ürünler ve makineler
rep("  else if(t==='koli'){",
    "  else if(t==='doner'){ell(sx,sy-2,7,2.4,'#fff');poly([[sx-6,sy-4],[sx+5,sy-11],[sx+7,sy-8],[sx-3,sy-2]],'#f2d9a0','#c8a060');line(sx+3,sy-9,sx+6,sy-11,'#8a4a20',2.5)}\n"
    "  else if(t==='ayran'){ctx.fillStyle='#fff';ctx.fillRect(sx-4,sy-11,8,10);ctx.strokeStyle='#c8d8e0';ctx.lineWidth=1.2;ctx.strokeRect(sx-4,sy-11,8,10);ell(sx,sy-11,4,1.4,'#eef4f6')}\n"
    "  else if(t==='lahmacun'){ell(sx,sy-3,8,3.2,'#d9a062');ell(sx,sy-3.5,6.5,2.4,'#c0502a');ell(sx-2,sy-4,1.2,.8,'#5aa84a');ell(sx+2,sy-3,1.2,.8,'#5aa84a')}\n"
    "  else if(t==='salgam'){ctx.fillStyle='#8a1a3a';ctx.fillRect(sx-3.5,sy-12,7,11);ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.strokeRect(sx-3.5,sy-12,7,11)}\n"
    "  else if(t==='kunefe'){ell(sx,sy-2,7.5,2.6,'#fff');ell(sx,sy-5,6,3,'#e8902a');ell(sx,sy-6,4,1.6,'#f5c060');ell(sx,sy-6,1.5,1,'#5aa84a')}\n"
    "  else if(t==='sutlac'){ctx.fillStyle='#f4f0e6';ctx.fillRect(sx-5,sy-8,10,7);ctx.strokeStyle='#ccc';ctx.lineWidth=1;ctx.strokeRect(sx-5,sy-8,10,7);ell(sx,sy-8,5,1.8,'#c8843a')}\n"
    "  else if(t==='corba'){ell(sx,sy-2,7,2.4,'#fff');ell(sx,sy-5,6,3,'#e0a030');ell(sx,sy-5.5,4,1.6,'#f0c050');ell(sx+1.5,sy-6,.9,.6,'#c0392b')}\n"
    "  else if(t==='pilav'){ell(sx,sy-2,7,2.4,'#fff');ell(sx,sy-5,5.5,4,'#f8f4e8');ell(sx-1,sy-6.5,2,1.2,'#ffffff')}\n"
    "  else if(t==='fasulye'){ell(sx,sy-2,7,2.4,'#fff');ell(sx,sy-5,6,3,'#b8402a');for(let i=0;i<4;i++)ell(sx-3+i*2,sy-5-(i%2),1.3,.9,'#f4e8d0')}\n"
    "  else if(t==='karniyarik'){ell(sx,sy-2,7.5,2.6,'#fff');ell(sx,sy-5,6.5,3,'#4a2a5a');ell(sx,sy-6,4,1.6,'#c0402a')}\n"
    "  else if(t==='komposto'){ctx.fillStyle='#e88a5a99';ctx.fillRect(sx-4,sy-11,8,10);ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.strokeRect(sx-4,sy-11,8,10);ell(sx,sy-6,1.8,1.8,'#d85a3a')}\n"
    "  else if(t==='sutlukahve'){ctx.fillStyle='#fff';ctx.fillRect(sx-5,sy-9,10,7);ctx.strokeStyle='#8a5a3a';ctx.lineWidth=1.5;ctx.strokeRect(sx-5,sy-9,10,7);ell(sx,sy-9,5,1.6,'#c8945a');ctx.beginPath();ctx.arc(sx+6,sy-6,2.2,-1.4,1.4);ctx.stroke()}\n"
    "  else if(t==='pogaca'){ell(sx,sy-4,6,4,'#e8b060');ell(sx-1,sy-6,2.5,1.2,'#f6d08a');ell(sx+1,sy-7,.8,.6,'#2a1608')}\n"
    "  else if(t==='profiterol'){ell(sx,sy-2,7,2.4,'#fff');ell(sx-2.5,sy-5,3,2.6,'#e8c48a');ell(sx+2.5,sy-5,3,2.6,'#e8c48a');ell(sx,sy-7,5.5,2.2,'#5a2a14')}\n"
    "  else if(t==='pasta'){ell(sx,sy-2,7.5,2.6,'#fff');poly([[sx-6,sy-4],[sx+6,sy-4],[sx+6,sy-9],[sx-6,sy-9]],'#fbe0e8','#e8a0b8');ell(sx,sy-9,6,1.6,'#fff0f4');ell(sx,sy-11,1.6,1.6,'#e2483a')}\n"
    "  else if(t==='ekler'){ell(sx,sy-2,7,2.4,'#fff');ctx.fillStyle='#e8c48a';ctx.fillRect(sx-6,sy-7,12,4);ctx.fillStyle='#5a2a14';ctx.fillRect(sx-6,sy-8.5,12,2)}\n"
    "  else if(t==='koli'){")
# makine görünümü: yeni ürünler mevcut makine çizimlerini kullanır, döner ocağı kendine özgü
ds = js.index('function drawStation(s){')
de = js.index('function drawCounter(){')
body = js[ds:de]
body = body.replace("const k=s.type,lvl=S.lv[s.id],out=S.inv[k]<=0;let tp;",
                    "const k=s.type,lvl=S.lv[s.id],out=S.inv[k]<=0;let tp;const kv=(NS&&NS.st[k])||k;\n"
                    "  if(kv==='doner'){box(s.x-.5,s.y-.5,1,1,.6,'#8a5128');box(s.x-.45,s.y-.5,.9,.1,1.25,'#c0392b',.6);box(s.x-.05,s.y-.05,.1,.1,1.55,'#9aa6ae',.6);for(let i=0;i<5;i++){const w=.52-i*.07;box(s.x-w/2,s.y-w/2,w,w,.2,i%2?'#a0582a':'#8a4a20',.7+i*.2)}tp=P(s.x+.4,s.y+.3,.6)}else ", 1)
n = body.count("if(k==='") + body.count("else if(k==='")
body = re.sub(r"(if\()k===('(?:cay|kahve|simit|boyoz|yumurta|gevrek|oralet|tost|limonata|baklava)')", r"\1kv===\2", body)
assert body.count("kv==='") >= 11, 'drawStation yaması'
js = js[:ds] + body + js[de:]
rep("TYPES.forEach((t,i)=>{if(!shelf[t])return;const p=P(COUNTER.x+.35+i*.56",
    "TYPES.forEach(t=>{const i=Math.max(0,LY.prods.indexOf(t));if(!shelf[t])return;const p=P(COUNTER.x+.35+i*.56")

# ---------------------------------------------------------------- kimlikler (ağ üzerinden eşleştirmek için)
rep("const c={x:EXIT.x+(Math.random()-.5),y:EXIT.y,st:'q'", "const c={id:++CID,x:EXIT.x+(Math.random()-.5),y:EXIT.y,st:'q'")
rep("const c={x:ex.x+(Math.random()-.5)*.4,", "const c={id:++CID,x:ex.x+(Math.random()-.5)*.4,")
rep("couriers.push({t,x:EXIT.x", "couriers.push({id:++CID,t,x:EXIT.x")

# ---------------------------------------------------------------- birden fazla oyuncu
rep("function attended(px,py,r,role,sx,sy){return dist(player.x,player.y,px,py)<r||",
    "function attended(px,py,r,role,sx,sy){return dist(player.x,player.y,px,py)<r||Object.values(mates).some(m=>dist(m.x,m.y,px,py)<r)||")
rep("&&!player.stack.includes(t);", "&&!player.stack.includes(t)&&!Object.values(mates).some(m=>m.stack.includes(t));")
rep("function beep(f,d=.1,type='triangle',v=.08,slide){const a=ac;if(!a||G.mute)return;",
    "function beep(f,d=.1,type='triangle',v=.08,slide){const a=ac;if(!a||G.mute||QUIET)return;")
rep("const buzz=ms=>{if(G.noVib)return;", "const buzz=ms=>{if(G.noVib||QUIET)return;")
rep("let bannerT;function banner(t,ms=1800){", "let bannerT;function banner(t,ms=1800){if(HOST)fxB.push([t,ms]);")
rep("function float(x,y,t,c='#9eff7a'){floats.push({x,y,t,c,life:1})}",
    "function float(x,y,t,c='#9eff7a'){floats.push({x,y,t,c,life:1});if(HOST)fxF.push([Math.round(x*100)/100,Math.round(y*100)/100,t,c])}")

# oyuncu güncellemesi: hareket + etkileşim ayrıldı; etkileşimi kurucu herkes için çalıştırır
ps = js.index('function playerUpdate(dt){')
pe = js.index('function unlock(z){')
old = js[ps:pe]
mv_end = old.index('  player.tk-=dt;const st=player.stack;')
mats_start = old.index('  for(const m of MATS){')
movement = old[:mv_end]
inter = old[mv_end:mats_start]
mats = old[mats_start:]
inter = inter.replace('player.', 'o.').replace('dwDrop(player)', 'dwDrop(o)').replace('if(!d){', 'if(still){')
assert 'player' not in inter, 'etkileşim kodunda player kaldı'
inter = inter.replace("else if(warnT<=0){toast(", "else if(warnT<=0&&o===player){toast(")
# servis tezgâhı: yanından yürürken ürünleri kapmasın, yalnızca yanında DURUNCA bırakılsın
_bar_old = "if(BAR&&!acted&&st.length&&!isTrash(st)&&dist(o.x,o.y,BAR.x+BAR.w/2,BAR.y+BAR.d/2)<1.5)"
assert inter.count(_bar_old) == 1, 'servis tezgâhı yaması'
inter = inter.replace(_bar_old, "if(BAR&&still&&!acted&&st.length&&!isTrash(st)&&dist(o.x,o.y,BAR.x+BAR.w/2,BAR.y+BAR.d/2)<1.3)")
mats = mats.replace("else if(m.id==='para')paraSac();", "else if(m.id==='para'){if(HOST)paraSac();else sendCmd({k:'para'})}")
mats = mats.replace("else if(m.id.startsWith('c_'))openCas(m.id.slice(2));", "else if(m.id.startsWith('c_')){if(HOST)openCas(m.id.slice(2));else toast('Kumarhaneyi oda kurucusu oynayabilir',2200)}")
assert "sendCmd({k:'para'})" in mats and 'Kumarhaneyi' in mats, 'MATS yaması'
new = movement + "  if(HOST)interact(player,dt,!d);\n" + mats + "function interact(o,dt,still){\n" + inter + "}\n"
js = js[:ps] + new + js[pe:]

rep("text('Fazlayı buraya bırak',lp[0],lp[1]+13,10,'#ffe17a')", "text('Bırakmak için yanında dur',lp[0],lp[1]+13,10,'#ffe17a')")

# döngü
rep("function update(dt){\n  if(paused||document.hidden)return;", "function update(dt){\n  if(!HOST){clientUpdate(dt);return}\n  if(paused)return;")
rep("playerUpdate(dt);staff.forEach(s=>staffUpdate(s,dt));",
    "playerUpdate(dt);for(const id in mates){const o=mates[id];lerpO(o,Math.min(1,dt*12));QUIET=true;interact(o,dt,o.still);QUIET=false}staff.forEach(s=>staffUpdate(s,dt));")
rep("for(const o of [player,...staff,...customers,...couriers])if(o.mvT>0)o.mvT-=dt;",
    "for(const o of [player,...Object.values(mates),...staff,...customers,...couriers])if(o.mvT>0)o.mvT-=dt;")
rep("saveT+=dt;if(saveT>4){saveT=0;store()}", "saveT+=dt;if(saveT>4){saveT=0;store()}\n  netTick(dt);")

# çizim: diğer oyuncular
rep("L.push([player.x+player.y,()=>person(player,TR?'#f08a3a':'#b8361a',",
    "for(const o of matesList())L.push([o.x+o.y,()=>drawMate(o)]);L.push([player.x+player.y,()=>person(player,TR?'#f08a3a':PCOL[player.ci||0],")

# ---------------------------------------------------------------- arayüz komutları -> kurucuya
rep("}else if(kind==='kupon'){h=kuponHTML()",
    "}else if(kind==='kupon'){if(!HOST){officeOpen=null;toast('Kuponu oda kurucusu oynayabilir',2200);return}h=kuponHTML()")
rep("  const c=+b.dataset.c;if(S.money<c)return;\n  if(b.dataset.up){",
    "  if(b.dataset.up||b.dataset.hire||b.dataset.sup||b.dataset.dec){const k=b.dataset.up?'up':b.dataset.hire?'hire':b.dataset.sup?'sup':'dec',c0=+b.dataset.c;if(S.money<c0)return;\n"
    "    if(!HOST){sendCmd({k,v:b.dataset[k],c:c0});beep(990,.12);buzz(15);b.disabled=true;toast(k==='hire'?'Eleman alındı':'Satın alındı');setTimeout(()=>{if(officeOpen)openOffice(officeOpen)},500);return}\n"
    "    cardBuy(k,b.dataset[k],c0);openOffice(officeOpen);return}\n"
    "  const c=+b.dataset.c;if(S.money<c)return;\n  if(b.dataset.up){")
rep("if(b.id==='nmSave'){", "if(b.id==='nmSave'){if(!HOST){toast('Kafenin adını oda kurucusu değiştirebilir',2200);return}")
rep("if(b.id==='reset'){", "if(b.id==='reset'){if(!HOST){toast('Kayıt oda kurucusunun telefonunda',2200);return}")
rep("else if(b.id==='pcBuy'){const tot=TYPES.reduce((a,t)=>a+(cart[t]||0)*PR[t].pack.c,0);if(tot>S.money)return;",
    "else if(b.id==='pcBuy'){const tot=TYPES.reduce((a,t)=>a+(cart[t]||0)*PR[t].pack.c,0);if(tot>S.money)return;"
    "if(!HOST){sendCmd({k:'buy',cart:{...cart}});for(const t of TYPES)cart[t]=0;beep(990,.12);toast('Sipariş verildi, kurye yolda');renderPC();return}")
rep("else if(b.id==='adPack'){", "else if(b.id==='adPack'){if(!HOST){toast('Reklamlı paket oda kurucusunda',2000);return}")
rep("else if(b.id==='autoBuy'){if(S.money<300)return;", "else if(b.id==='autoBuy'){if(S.money<300)return;if(!HOST){sendCmd({k:'auto'});beep(990,.12);return}")
rep("$('#sumCard').addEventListener('click',e=>{if(e.target.closest('[data-nd]'))newDay();if(e.target.closest('[data-ad2]')&&!S.ds.dbl)",
    "$('#sumCard').addEventListener('click',e=>{if(e.target.closest('[data-nd]')){if(HOST)newDay();else{sendCmd({k:'newday'});beep(880,.1)}}if(e.target.closest('[data-ad2]')&&!S.ds.dbl&&HOST)")

# ---------------------------------------------------------------- online katmanı + fonksiyon sarmalayıcı
body_js = js.strip()
body_js = 'window.__startGame=function(ONL){' + body_js[1:-1] + '\n' + (T / 'online.js').read_text() + '\n};\n'
out = src[:g.start(1)] + '\n' + body_js + src[g.end(1):]

# ---------------------------------------------------------------- başlık, lobi
out = out.replace('<title>Lale Kahvesi</title>', '<title>Lale Kahvesi Online</title>', 1)
out = out.replace('<meta name="apple-mobile-web-app-title" content="Lale Kahvesi">',
                  '<meta name="apple-mobile-web-app-title" content="Lale Online">', 1)
lobby = (T / 'lobby.html').read_text()
i = out.index('<script>', out.index('<canvas id="cv">'))
i = out.rfind('<script>')
out = out[:i] + lobby + '\n' + out[i:]
out = out.replace('</body>', '<script>window.__lobbyReady&&window.__lobbyReady()</script>\n</body>', 1) if '</body>' in out else out + '<script>window.__lobbyReady&&window.__lobbyReady()</script>\n'

(ROOT / 'www' / 'index.html').write_text(out)
print('www/index.html yazıldı:', len(out), 'bayt')

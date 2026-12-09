/* ==================== ONLINE KATMANI ====================
   Kurucu (host): oyunu tam olarak çalıştırır, diğer oyuncuların karakterlerini "mates" olarak taşır
   ve saniyede ~7 kez durumu yayınlar.
   Oyuncu (client): kendi karakterini kendi cihazında yürütür (gecikmesiz), konumunu kurucuya yollar,
   gelen durumu çizer. Para harcayan her işlem (eleman, geliştirme, sipariş) kurucuya komut olarak gider. */
const R2=v=>Math.round(v*100)/100;
function sendCmd(c){if(HOST)return runCmd(c,player);NET.send({t:'cmd',id:ME.id,c})}
function matesList(){return HOST?Object.values(mates):remote}
function drawMate(o){
  person(o,PCOL[o.ci%4],'#f2c9a0','#2a1a10',{apron:'#fff6e6',fes:true,stack:o.stack,leg:'#2a1a10'});
  const p=P(o.x,o.y,2.35);text(o.name,p[0],p[1],12,'#fff');
}
/* ---- kurucu: komutlar ---- */
function cardBuy(k,v,c){
  if(S.money<c)return false;
  if(k==='up'){if(S.up[v]>=5)return false;S.up[v]++;S.money-=c;ev('upg')}
  else if(k==='hire'){S.staff[v]=(S.staff[v]||0)+1;S.money-=c;syncStaff();ev('hire');toast('Yeni eleman işe başladı')}
  else if(k==='sup'){if(S.sup[v]>=5)return false;S.sup[v]++;S.money-=c}
  else if(k==='dec'){S.decor=S.decor||[];if(hasD(v))return false;S.decor.push(v);S.money-=c;buildSolids();banner(DECOR.find(o=>o.id===v).n+' yerleşti!')}
  else return false;
  beep(990,.12);buzz(15);store();netDirty=true;return true;
}
function runCmd(c,o){
  if(!c||typeof c!=='object')return;
  if(c.k==='up'||c.k==='hire'||c.k==='sup'||c.k==='dec'){if(cardBuy(c.k,String(c.v),+c.c)&&o!==player)banner(o.name+': '+({up:'kendini geliştirdi',hire:'yeni eleman aldı',sup:'elemanları geliştirdi',dec:'dekorasyon aldı'})[c.k]);if(officeOpen==='mudur'||officeOpen==='ik')openOffice(officeOpen)}
  else if(c.k==='buy'){let n=0;for(const t of TYPES){const q=Math.max(0,Math.min(20,(c.cart||{})[t]|0));for(let i=0;i<q;i++)if(products().includes(t)&&order(t))n++}if(n){ev('order');banner(o.name+' '+n+' paket sipariş verdi');store()}if(pcOpen)renderPC()}
  else if(c.k==='auto'){if(!S.auto&&S.money>=300){S.money-=300;S.auto=1;store()}}
  else if(c.k==='newday'){if(closed)newDay()}
  else if(c.k==='para'){if(PV&&has('sahne'))paraSac()}
  netDirty=true;
}
function addMate(m){
  const used=new Set(Object.values(mates).map(x=>x.ci));let ci=1;while(used.has(ci))ci++;
  const o=mates[m.id]={id:m.id,name:String(m.name||'Oyuncu').slice(0,14),ci,x:LY.start[0]+.5*ci,y:LY.start[1]+.3,face:1,back:false,walk:0,mvT:0,stack:[],tk:0,still:true,seen:performance.now()};
  banner(o.name+' kafeye katıldı!',2200);beep(880,.1);setTimeout(()=>beep(1320,.15),100);netDirty=true;return o;
}
function dropMate(id){const o=mates[id];if(!o)return;delete mates[id];banner(o.name+' ayrıldı',2000);netDirty=true}
/* ---- kurucu: anlık görüntü ---- */
const custS=c=>[c.id,R2(c.x),R2(c.y),c.st,c.body,c.skin,c.hair,c.leg,c.face||1,c.back?1:0,R2(c.mad||0),c.order.type,c.order.left,c.at?1:0,c.tb?c.tb.i:-1,c.seat==null?-1:c.seat,c.cas?1:0,R2(c.jump||0),R2(c.rage||0),R2(c.thrT||0),c.dk==null?-1:c.dk,c.mvT>0?1:0];
const occS=g=>g.members?{ph:g.phase,or:g.orders,gm:g.game,dl:g.del,kd:R2(g.kd||0),ko:g.kons||0,rd:g.round||0,m:g.members.map(c=>c.id)}:{cu:g.id};
function snap(){
  const mt={};for(const k in MT)if(k!=='fans'&&k!=='brkQ')mt[k]=MT[k];
  const pl=[{id:ME.id,n:ME.name,ci:0,x:R2(player.x),y:R2(player.y),f:player.face||1,b:player.back?1:0,m:player.mvT>0?1:0,s:player.stack.slice()}];
  for(const o of Object.values(mates))pl.push({id:o.id,n:o.name,ci:o.ci,x:R2(o.x),y:R2(o.y),f:o.face||1,b:o.back?1:0,m:o.mvT>0?1:0,s:o.stack.slice()});
  const m={t:'snap',shop:ONL.shop,S,money:G.money,sh:shelf,ws:wshelf,dw:dw.n,pi:{},stn:STN.map(s=>[s.stock,R2(s.t)]),zp:ZD.map(z=>z.paid|0),pp:padPaid,
    tb:TB.map(t=>[t.dirty,t.occ?occS(t.occ):0]),cu:customers.map(custS),q:queue.map(c=>c.id),
    sf:staff.map(s=>[R2(s.x),R2(s.y),s.role,s.stack.slice(),s.face||1,s.back?1:0,s.mvT>0?1:0,s.dn||0]),
    co:couriers.map(o=>[o.id,R2(o.x),R2(o.y),o.st,o.face||1]),ca:cars.map(c=>({y:R2(c.y),st:c.st,col:c.col,order:c.order,at:c.at})),
    pl,fb:fxB.splice(0),ff:fxF.splice(0),cl:closed?1:0,ss:summaryShown?1:0,MT:mt,pv:[R2(pvDance),R2(pvBoost)],bills,fly:flying,deb:debris};
  for(const k in piles)m.pi[k]=piles[k].v;
  return m;
}
let snapAcc=0;
function netTick(dt){
  const now=performance.now();
  for(const id in mates)if(now-mates[id].seen>10000)dropMate(id);
  snapAcc+=dt;
  if(Object.keys(mates).length&&(snapAcc>=.2||(netDirty&&snapAcc>=.06))){snapAcc=0;netDirty=false;NET.send(snap())}
  window.__roomCount=1+Object.keys(mates).length;
}
/* ---- oyuncu (client): gelen görüntüyü uygula ---- */
const byId=new Map(),coById=new Map();let lastSnapAt=performance.now(),solKey='',myStackLen=0,hostLost=false;
function setT(o,x,y){if(o.x==null){o.x=x;o.y=y}o.tx=x;o.ty=y}
function applySnap(m){
  lastSnapAt=performance.now();if(hostLost){hostLost=false;$('#netLost').hidden=true}
  const hint=S.hint;for(const k in m.S)S[k]=m.S[k];G.money=m.money;if(hint)S.hint=hint;
  Object.assign(shelf,m.sh);Object.assign(wshelf,m.ws);dw.n=m.dw;
  for(const k in m.pi)if(piles[k])piles[k].v=m.pi[k];
  m.stn.forEach((v,i)=>{if(STN[i]){STN[i].stock=v[0];STN[i].t=v[1]}});
  m.zp.forEach((v,i)=>{if(ZD[i])ZD[i].paid=v});
  for(const k in m.pp)padPaid[k]=m.pp[k];
  const key=S.un.join()+'|'+(S.decor||[]).join()+'|'+(S.brk||[]).join()+'|'+(S.staff?JSON.stringify(S.staff):'');
  if(key!==solKey){solKey=key;buildSolids()}
  const seen=new Set(),list=[];
  for(const a of m.cu){const id=a[0];seen.add(id);let c=byId.get(id);if(!c){c={id,walk:0,order:{}};byId.set(id,c)}
    setT(c,a[1],a[2]);c.st=a[3];c.body=a[4];c.skin=a[5];c.hair=a[6];c.leg=a[7];c.face=a[8];c.back=!!a[9];c.mad=a[10];c.order={type:a[11],left:a[12],n:a[12]};c.at=!!a[13];
    c.tb=a[14]>=0?TB[a[14]]:null;c.seat=a[15]<0?null:a[15];c.cas=!!a[16];c.jump=a[17];c.rage=a[18];c.thrT=a[19];c.dk=a[20]<0?null:a[20];if(a[21])c.mvT=.12;list.push(c)}
  for(const id of [...byId.keys()])if(!seen.has(id))byId.delete(id);
  customers=list;queue=m.q.map(id=>byId.get(id)).filter(Boolean);
  m.tb.forEach((v,i)=>{const t=TB[i];if(!t)return;t.dirty=v[0];const o=v[1];
    if(!o)t.occ=null;else if(o.cu!=null)t.occ=byId.get(o.cu)||{};
    else t.occ={phase:o.ph,orders:o.or,game:o.gm,del:o.dl,kd:o.kd,kons:o.ko,round:o.rd,members:o.m.map(id=>byId.get(id)).filter(Boolean)}});
  while(staff.length>m.sf.length)staff.pop();
  m.sf.forEach((a,i)=>{let s=staff[i];if(!s||s.role!==a[2]){s=staff[i]={role:a[2],walk:0,stack:[],path:[]}}setT(s,a[0],a[1]);s.stack=a[3];s.face=a[4];s.back=!!a[5];if(a[6])s.mvT=.12;s.dn=a[7]});
  const cs=new Set();couriers=m.co.map(a=>{cs.add(a[0]);let o=coById.get(a[0]);if(!o){o={id:a[0],walk:0,path:[]};coById.set(a[0],o)}setT(o,a[1],a[2]);o.st=a[3];o.face=a[4];return o});
  for(const id of [...coById.keys()])if(!cs.has(id))coById.delete(id);
  cars=m.ca.map((c,i)=>{const old=cars[i];if(old&&old.col===c.col&&Math.abs(old.y-c.y)<3){old.ty=c.y;old.st=c.st;old.order=c.order;old.at=c.at;return old}return {...c,ty:c.y}});
  const rs=[];
  for(const p of m.pl){
    if(p.id===ME.id){player.ci=p.ci;player.stack=p.s;
      if(p.s.length>myStackLen)beep(600+p.s.length*40,.05);else if(p.s.length<myStackLen)beep(500,.04);myStackLen=p.s.length;continue}
    let o=remote.find(r=>r.id===p.id);if(!o)o={id:p.id,walk:0,path:[]};
    setT(o,p.x,p.y);o.name=p.n;o.ci=p.ci;o.face=p.f;o.back=!!p.b;if(p.m)o.mvT=.12;o.stack=p.s;rs.push(o)}
  remote=rs;window.__roomCount=m.pl.length;
  for(const f of m.ff)floats.push({x:f[0],y:f[1],t:f[2],c:f[3],life:1});
  if(m.ff.some(f=>String(f[2]).startsWith('+')))beep(1200,.06,'sine',.05,1600);
  for(const b of m.fb){banner(b[0],b[1]);beep(880,.1)}
  closed=!!m.cl;
  if(closed&&m.ss&&!summaryShown){summaryShown=true;renderSummary()}
  if(!closed&&summaryShown){summaryShown=false;sumMin=false;$('#sum').hidden=true}
  for(const k in m.MT)MT[k]=m.MT[k];pvDance=m.pv[0];pvBoost=m.pv[1];bills=m.bills||[];flying=m.fly||[];debris=m.deb||[];
  if(pcOpen)renderPC();
}
function lerpO(o,k){if(o.tx==null)return;const dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy);if(d>4){o.x=o.tx;o.y=o.ty;return}o.x+=dx*k;o.y+=dy*k;if(d>.03){o.walk=(o.walk||0)+d*k*3.4;o.mvT=Math.max(o.mvT||0,.12)}}
let posAcc=0,misAcc=0,lastMoving=false;
function clientUpdate(dt){
  if(paused)return;
  T+=dt;warnT-=dt;
  playerUpdate(dt);
  const k=Math.min(1,dt*9);
  for(const o of [...customers,...staff,...couriers,...remote])lerpO(o,k);
  for(const c of cars)if(c.ty!=null)c.y+=(c.ty-c.y)*k;
  for(const o of [player,...staff,...customers,...couriers,...remote])if(o.mvT>0)o.mvT-=dt;
  floats.forEach(f=>f.life-=dt*.9);floats=floats.filter(f=>f.life>0);
  for(const b of bills)b.t+=dt/(b.d||1);
  const moving=(player.mvT||0)>0;posAcc+=dt;
  if(posAcc>=(moving?.125:1)||moving!==lastMoving){posAcc=0;lastMoving=moving;NET.send({t:'pos',id:ME.id,n:ME.name,x:R2(player.x),y:R2(player.y),f:player.face||1,b:player.back?1:0,m:moving?1:0,s:moving?0:1})}
  $('#dayT').textContent=S.day+'. gün · '+clockStr();$('#dayB').style.width=(S.dayT/DAYLEN*100)+'%';
  hudTop();misAcc+=dt;if(misAcc>.5){misAcc=0;hudMission()}
  if(!hostLost&&performance.now()-lastSnapAt>7000){hostLost=true;$('#netLost').hidden=false}
}
/* ---- mesajlar ---- */
NET.on(m=>{
  if(!m||typeof m!=='object')return;
  if(HOST){
    if(m.t==='hi'||m.t==='pos'){let o=mates[m.id];
      if(!o){if(Object.keys(mates).length>=3){NET.send({t:'full',to:m.id});return}o=addMate(m)}
      o.seen=performance.now();
      if(m.t==='pos'&&isFinite(+m.x)&&isFinite(+m.y)){setT(o,+m.x,+m.y);o.face=m.f;o.back=!!m.b;o.still=!!m.s}}
    else if(m.t==='bye')dropMate(m.id);
    else if(m.t==='cmd'&&mates[m.id]){mates[m.id].seen=performance.now();runCmd(m.c,mates[m.id])}
    else if(m.t==='snap'&&m.id!==ME.id){/* başka bir kurucu: yok say */}
  }else{
    if(m.t==='snap')applySnap(m);
    else if(m.t==='full'&&m.to===ME.id){ONL.onFull&&ONL.onFull()}
    else if(m.t==='bye'&&m.host){hostLost=true;$('#netLost').hidden=false}
  }
});
addEventListener('pagehide',()=>{if(HOST)store();NET.send({t:'bye',id:ME.id,host:HOST?1:0})});
if(!HOST){NET.send({t:'hi',id:ME.id,n:ME.name,name:ME.name});setInterval(()=>{if(performance.now()-lastSnapAt>2500)NET.send({t:'hi',id:ME.id,name:ME.name})},2000);if(ONL.first)applySnap(ONL.first)}
$('#mapBtn').hidden=true;
$('#title').hidden=true;paused=false;last=performance.now();actx();
window.__online={get mates(){return mates},get remote(){return remote},snap,HOST};

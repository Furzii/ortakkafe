/* ==================== KATLAR ====================
   Her kat haritada ayrı, uzak bir bölgedir. Merdivene basan oyuncu o kata ışınlanır;
   müşteriler her katın merdiveninden gelip gider, elemanlar kendi katında çalışır. */
const REGL=[
 {id:'mac',z:'mac',n:'Maç Katı',x0:80,x1:91,y0:0,y1:14,wy:14,entry:[82.8,12.6],mat:[81.2,12.6],gmat:[29.2,11.2],gland:[29.2,12.7],
  bIdle:[82.6,12.1],gIdle:[84.6,12.7],dw:{x:80.4,y:8.4,w:.95,d:1.4},bn:'Maç katı çaycısı',bd:'Maç katının ocağından çay alıp masalara götürür',bmax:3,gmax:1,up:'⬆ Maç Katı',back:'⬇ Zemin kat'},
 {id:'mut',z:'mutfak',n:'Karadeniz Mutfağı',x0:60,x1:74,y0:0,y1:13,wy:13,entry:[63.4,11.6],mat:[61.6,11.6],gmat:[32.6,11.2],gland:[32.6,12.7],
  bIdle:[66.2,11.4],gIdle:[69,11.6],dw:{x:72.6,y:10.6,w:.95,d:1.4},bn:'Mutfak garsonu',bd:'Ocaklardan yemeği alıp masalara götürür',bmax:4,gmax:2,up:'⬇ Mutfak',back:'⬆ Zemin kat'},
 {id:'ust',z:'teras',n:'Üst Kat',x0:96,x1:118,y0:0,y1:14,wy:14,entry:[98.6,12.9],mat:[97,12.9],gmat:[36,11.2],gland:[36,12.7],
  bIdle:[100.4,13],gIdle:[102.6,13],dw:{x:96.4,y:6,w:.95,d:1.4},bn:'Teras çaycısı',bd:'Semaverden çay, kek ve simit götürür; okey ve düğün masalarına da bakar',bmax:5,gmax:2,up:'⬆ Teras',back:'⬇ Zemin kat'},
 {id:'sah',z:'sahil',n:'Sahil',x0:124,x1:142,y0:0,y1:17,wy:10.5,entry:[126.6,9.2],mat:[125,9.2],gmat:[35.6,18],gland:[34.1,18],
  bIdle:[128.4,9.5],gIdle:[131,9.5],dw:{x:140.4,y:1,w:.95,d:1.4},bn:'Sahil garsonu',bd:'Tezgâhlardan balık ekmek, mısır ve çay götürür',bmax:3,gmax:1,up:'🌊 Sahil',back:'⬅ Bahçeye dön'}
];
const REG=Object.fromEntries(REGL.map(r=>[r.id,r]));
const regOf=(x,y)=>{for(const r of REGL)if(x>=r.x0-1&&x<=r.x1+1&&y>=r.y0-1&&y<=r.y1+1)return r.id;return 'zem'};
const FL={zem:{get bIdle(){return LY.bIdle},get gIdle(){return LY.gIdle},get dw(){return DW}}};for(const r of REGL)FL[r.id]=r;
const kindOf=role=>String(role).startsWith('b_')?'barista':String(role).startsWith('g_')?'garson':role;
const floorOfRole=role=>String(role).indexOf('_')>0?String(role).split('_')[1]:'zem';
const pierOn=(x,y)=>has('iskele')&&x>133.28&&x<136.22&&y>=10&&y<16.72;
const inReg=(x,y)=>{for(const r of REGL){if(!has(r.z))continue;if(x>r.x0+.28&&x<r.x1-.28&&y>r.y0+.28&&y<r.wy-.28)return true}return pierOn(x,y)};
const ARK=TR?{x0:27,doors:[3.4,10.6],gx:32.5}:null;
const UST={d1:104,d2:111,gap:[6.2,7.8]};
const NEWZ=[];
if(TR){
  const addT=(x,y,zid,kind,extra)=>TB.push(Object.assign({x,y,i:TB.length,occ:null,dirty:0,kind:kind||'masa',zid},extra||{}));
  const chain=(list,first,pre,label,p0,step,req0)=>list.forEach(([x,y],k)=>{const zid=k?pre+(k+1):first;addT(x,y,zid);if(k)NEWZ.push({id:zid,p:p0+(k-1)*step,x,y,l:label,req:k===1?first:pre+k})});
  /* arka salon (eski maç odasının yeri) */
  chain([[29.8,3.6],[33,3.6],[36.2,3.6],[29.8,7.4],[33,7.4],[36.2,7.4]],'arka','a','Arka salon masası',650,110);
  /* mutfak */
  chain([[62.8,5.2],[65.8,5.2],[68.8,5.2],[71.8,5.2],[62.8,8.6],[65.8,8.6],[68.8,8.6],[71.8,8.6]],'mutfak','mt','Yemek masası',900,140);
  /* üst kat: teras, okey salonu, düğün salonu */
  chain([[99,4.8],[102,4.8],[99,8],[102,8],[99,11.2],[102,11.2]],'teras','t','Teras masası',1000,150);
  [[106,3.8],[109.2,3.8],[106,7.2],[109.2,7.2],[106,10.6],[109.2,10.6]].forEach(([x,y],k)=>{const zid=k?'o'+(k+1):'okeysalon';addT(x,y,zid,'masa',{game:'okey'});if(k)NEWZ.push({id:zid,p:1100+(k-1)*160,x,y,l:'Okey masası',req:k===1?'okeysalon':'o'+k})});
  [[114.5,3.4],[114.5,7.4],[114.5,11.4]].forEach(([x,y],k)=>{const zid=k?'d'+(k+1):'dugun';addT(x,y,zid,'oda');if(k)NEWZ.push({id:zid,p:3500+(k-1)*1200,x,y:y+1.4,l:'Düğün masası',req:k===1?'dugun':'d'+k})});
  /* sahil ve iskele */
  chain([[127.4,4.8],[130.6,4.8],[138.6,4.8],[127.4,8],[130.6,8],[138.6,8]],'sahil','s','Sahil masası',1200,170);
  [[134.75,11.8],[134.75,14.1],[134.75,16.3]].forEach(([x,y],k)=>{const zid=k?'i'+(k+1):'iskele';addT(x,y,zid);if(k)NEWZ.push({id:zid,p:2200+(k-1)*500,x,y:y-1.2,l:'İskele masası',req:k===1?'iskele':'i'+k})});
  /* kapılar ve özel alanlar (sıralı) */
  NEWZ.unshift({id:'arka',p:1600,x:ARK.gx,y:15.3,l:'Arka Salon',req:'tav3'});
  NEWZ.push(
    {id:'mac',p:2200,x:29.2,y:11.2,l:'⬆ Maç Katı',req:'a2'},
    {id:'mutfak',p:2600,x:32.6,y:11.2,l:'⬇ Karadeniz Mutfağı',req:'mac3'},
    {id:'m_hamsi',p:900,x:65.6,y:1.25,l:'Hamsi Tavası',req:'mt2'},
    {id:'m_kofte',p:1300,x:68.6,y:1.25,l:'Akçaabat Köfte Izgarası',req:'m_hamsi'},
    {id:'m_lahana',p:1100,x:71.6,y:1.25,l:'Kara Lahana Kazanı',req:'m_kofte'},
    {id:'teras',p:3200,x:36,y:11.2,l:'⬆ Üst Kat: Teras',req:'mt3'},
    {id:'u_kek',p:900,x:100.4,y:1.25,l:'Fındıklı Kek Vitrini',req:'t2'},
    {id:'u_simit',p:800,x:102.4,y:1.25,l:'Simit Tezgâhı',req:'u_kek'},
    {id:'okeysalon',p:2400,x:103,y:7,l:'Okey Salonu',req:'t3'},
    {id:'dugun',p:4000,x:110,y:7,l:'Düğün Salonu',req:'o3'},
    {id:'sahil',p:4500,x:35.6,y:18,l:'🌊 Sahil',req:'t3'},
    {id:'s_misir',p:900,x:129.6,y:1.25,l:'Mısır Kazanı',req:'s2'},
    {id:'s_cay',p:1000,x:132.6,y:1.25,l:'Sahil Semaveri',req:'s_misir'},
    {id:'iskele',p:3500,x:134.75,y:9.6,l:'İskele',req:'s3'});
  for(const r of REGL){
    MATS.push({id:'st_'+r.id,x:r.gmat[0],y:r.gmat[1],need:r.z,l:r.up,go:r.entry,msg:r.n+(r.id==='sah'?'e indin':r.id==='mut'?'na indin':"'na çıktın"),stair:1});
    MATS.push({id:'bk_'+r.id,x:r.mat[0],y:r.mat[1],need:r.z,l:r.back,go:r.gland,msg:r.id==='sah'?'Bahçeye döndün':'Zemin kata döndün',stair:1});
  }
  for(const r of REGL){S.staff['b_'+r.id]=S.staff['b_'+r.id]||0;S.staff['g_'+r.id]=S.staff['g_'+r.id]||0}
}
const DWS=()=>[DW,...REGL.filter(r=>has(r.z)).map(r=>r.dw)];
const LVN=['Köşe Kahvesi','Mahalle Kahvesi','Esnaf Kahvesi','Semt Kıraathanesi','Çarşı Kıraathanesi','Meşhur Kıraathane','Bordo-Mavi Kıraathane',"Karadeniz'in Gözdesi",'Trabzon Efsanesi','Kıraathanelerin Padişahı'];
const kLevel=()=>1+Math.min(9,Math.floor(done()/ZD.length*10));
function checkLevel(quiet){const l=kLevel();if(!S.klv||l<S.klv){S.klv=l;return}if(l>S.klv){S.klv=l;if(!quiet){banner('Seviye '+l+': '+LVN[l-1]+'!',3200);float(player.x,player.y,'★ Seviye '+l,'#ffe17a');beep(880,.15);setTimeout(()=>beep(1175,.15),120);setTimeout(()=>beep(1568,.25),240)}}}

/* ---- kat çizimi ---- */
function regBack(r,col,trim,h){
  box(r.x0-.35,r.y0-.35,r.x1-r.x0+.35,.35,h,col);box(r.x0-.35,r.y0,.35,r.y1-r.y0,h,col);
  poly([P(r.x0,r.y0,h-.15),P(r.x1,r.y0,h-.15),P(r.x1,r.y0,h),P(r.x0,r.y0,h)],trim);poly([P(r.x0,r.y0,h-.15),P(r.x0,r.y1,h-.15),P(r.x0,r.y1,h),P(r.x0,r.y0,h)],trim)}
function regSign(x,y,z,t,bg,fg){const p=P(x,y,z);ctx.font='800 16px "Baloo 2",sans-serif';const w=ctx.measureText(t).width+26;ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(p[0]-w/2,p[1]-24,w,30,9);ctx.fill();text(t,p[0],p[1]-4,16,fg,'#2a1608')}
function drawZoneTile(z){const f=z.paid/z.p;rect(z.x-.8,z.y-.8,1.6,1.6,'#ffffff55');if(f>0)rect(z.x-.8,z.y+.8-1.6*f,1.6,1.6*f,'#4caf5088');
  ctx.setLineDash([6,5]);poly([P(z.x-.8,z.y-.8),P(z.x+.8,z.y-.8),P(z.x+.8,z.y+.8),P(z.x-.8,z.y+.8)],null,'#fff',2.5);ctx.setLineDash([]);
  const c=P(z.x,z.y);text(z.l,c[0],c[1]-6,12,'#fff');text(fmt(z.p-z.paid)+' ₺',c[0],c[1]+12,16,'#ffe17a')}
function drawMatTile(m){if(m.stair){for(let i=0;i<3;i++)rect(m.x-.6,m.y-.5+i*.33,1.2,.3,shade('#8a5128',1-i*.15));poly([P(m.x-.6,m.y-.5),P(m.x+.6,m.y-.5),P(m.x+.6,m.y+.5),P(m.x-.6,m.y+.5)],null,'#ffe17a',2.5);const tp=P(m.x,m.y);text(m.l,tp[0],tp[1]+5,12,'#ffe9b0');return}
  rect(m.x-.6,m.y-.5,1.2,1,m.id==='pc'?'#2e6f8e':m.id==='kupon'?'#2a8a4a':'#b8361a');poly([P(m.x-.45,m.y-.35),P(m.x+.45,m.y-.35),P(m.x+.45,m.y+.35),P(m.x-.45,m.y+.35)],null,'#e8b04a',2);const tp=P(m.x,m.y);text(m.l,tp[0],tp[1]+5,11,'#ffe9b0')}
function drawPadsIn(fl){
  for(const m of MATS){if(m.need&&!has(m.need))continue;if(regOf(m.x,m.y)===fl)drawMatTile(m)}
  for(const z of visibleZones())if(z.fl===fl)drawZoneTile(z);
  for(const p of brkPads()){if(regOf(p.x,p.y)!==fl)continue;const o=padPaid[p.key],f=o?o.paid/p.c:0;rect(p.x-.5,p.y-.45,1,.9,'#b8361acc');if(f>0)rect(p.x-.5,p.y+.45-.9*f,1,.9*f,'#4caf50aa');poly([P(p.x-.5,p.y-.45),P(p.x+.5,p.y-.45),P(p.x+.5,p.y+.45),P(p.x-.5,p.y+.45)],null,'#ffe17a',2);const c=P(p.x,p.y);text(p.tv?'📺 Yeni ekran':'🔨 Tamir',c[0],c[1]-2,11,'#fff');text(fmt(p.c-(o?o.paid:0))+' ₺',c[0],c[1]+11,11,'#ffe17a')}
  for(const p of upgPads()){if(regOf(p.x,p.y)!==fl)continue;const o=padPaid[p.key],f=o?o.paid/p.c:0;rect(p.x-.45,p.y-.45,.9,.9,'#2e8b8f99');if(f>0)rect(p.x-.45,p.y+.45-.9*f,.9,.9*f,'#4caf50aa');poly([P(p.x-.45,p.y-.45),P(p.x+.45,p.y-.45),P(p.x+.45,p.y+.45),P(p.x-.45,p.y+.45)],null,'#e8b04a',2);const c=P(p.x,p.y);text('▲ Sv.'+(p.l+2),c[0],c[1]-2,11,'#ffe17a');text(fmt(p.c-(o?o.paid:0))+' ₺',c[0],c[1]+11,11,'#fff')}
}
function drawRegion(r){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=r.id==='sah'?'#3a8fd0':'#120c08';ctx.fillRect(0,0,cv.width,cv.height);ctx.restore();
  if(r.id==='mac'){for(let x=r.x0;x<r.x1;x++)for(let y=r.y0;y<r.y1;y++)rect(x,y,1,1,(x%2)?((y%2)?'#6e2232':'#64202e'):((y%2)?'#2d5584':'#284e7a'))}
  else if(r.id==='mut'){for(let x=r.x0;x<r.x1;x++)for(let y=r.y0;y<r.y1;y++){rect(x,y,1,1,(x+y)%2?'#b5654a':'#a85a40');if((x*5+y*3)%7===0)dia(P(x+.5,y+.5),5,'#f0d0a033')}
    regBack(r,'#6a5040','#c8955a',2.6);
    for(let x=r.x0+1;x<r.x1-1;x+=2.2){const p=P(x,r.y0+.05,2.1);line(p[0],p[1]-6,p[0],p[1]+10,'#3a2a1a',1.5);ell(p[0],p[1]+14,8,5,'#c8682e');ell(p[0],p[1]+12,6,3,'#e8904a')}
    regSign((r.x0+r.x1)/2,r.y0,2.3,'KARADENİZ MUTFAĞI','#6b1a08','#ffe9b0')}
  else if(r.id==='ust'){
    for(let x=r.x0;x<r.x1;x++)for(let y=r.y0;y<r.y1;y++){
      if(x<UST.d1)rect(x,y,1,1,(y%2)?'#c8955a':'#ba8850');
      else if(x<UST.d2){rect(x,y,1,1,(x+y)%2?'#2f6a4a':'#2a6044');if((x+y)%3===0)dia(P(x+.5,y+.5),5,'#e8b04a33')}
      else{rect(x,y,1,1,(x+y)%2?'#f4ecdc':'#e8dcc4');if((x*3+y)%4===0)dia(P(x+.5,y+.5),6,'#e8b04a66')}}
    box(r.x0-.35,r.y0-.35,r.x1-r.x0+.35,.35,.9,'#8a5128');box(r.x0-.35,r.y0,.35,r.y1-r.y0,.9,'#8a5128');
    const a=P(r.x0,r.y0-.4,.9),b=P(r.x1,r.y0-.4,.9),c=P(r.x1,r.y0-6,3.5),d=P(r.x0,r.y0-6,3.5);poly([a,b,c,d],'#5fa8d8');
    for(let x=r.x0+1;x<r.x1;x+=3){const p=P(x,r.y0-3,1.6);line(p[0]-14,p[1],p[0]+14,p[1],'#ffffff88',2)}
    regSign(100,r.y0,1.9,'TERAS','#7a1f2e','#8fc3e8');regSign(107.5,r.y0,1.9,'OKEY SALONU','#2a6044','#ffe9b0');regSign(114.5,r.y0,1.9,'DÜĞÜN SALONU','#c8a04a','#fff');
    if(!has('okeysalon'))rect(UST.d1,r.y0,UST.d2-UST.d1,r.y1-r.y0,'#000a');if(!has('dugun'))rect(UST.d2,r.y0,r.x1-UST.d2,r.y1-r.y0,'#000a')}
  else if(r.id==='sah'){
    for(let x=r.x0;x<r.x1;x++)for(let y=r.y0;y<10;y++)rect(x,y,1,1,(x*7+y*3)%3?'#ecd8a4':'#e4cf98');
    rect(r.x0,10,r.x1-r.x0,.6,'#d8c08a');
    for(let x=r.x0;x<r.x1;x+=2)for(let y=10.8;y<r.y1+2;y+=1.3){const a=P(x+(y%2),y);line(a[0]-9,a[1],a[0]+9,a[1],'#ffffff66',2)}
    const pier=has('iskele');for(let y=10;y<r.y1;y+=.5)rect(133,y,3.5,.46,pier?(y*2%2?'#a0643a':'#8a5128'):'#8a512833');
    if(pier)for(const y of [10.2,13.3,16.5])for(const x of [133.05,136.3]){box(x,y,.15,.15,.6,'#6a3a1c')}
    box(r.x0-.3,r.y0-.35,r.x1-r.x0+.3,.35,.6,'#e8e0d0');for(let x=r.x0;x<r.x1;x+=.6){const p=P(x,r.y0,.6),q=P(x,r.y0,1.05);line(p[0],p[1],q[0],q[1],'#3f7fc4',2)}
    poly([P(r.x0,r.y0,1.05),P(r.x1,r.y0,1.05),P(r.x1,r.y0,1.12),P(r.x0,r.y0,1.12)],'#3f7fc4');
    for(const [x,y,c] of [[125.6,5.2,'#e2483a'],[136.2,4.2,'#e8b04a'],[141,7.6,'#3f7fc4']]){const b=P(x,y,0),t=P(x,y,2.2);line(b[0],b[1],t[0],t[1],'#fff',2);ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(t[0],t[1],26,10,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(t[0],t[1],10,10,0,Math.PI,0);ctx.fill()}
    regSign(132,r.y0,1.6,'SAHİL','#1f5fa8','#fff');if(!pier){const p=P(134.75,13);text('İskele kurulunca buraya masa konur',p[0],p[1],12,'#fff')}}
  drawPadsIn(r.id);
}
/* sağ ve ön alçak duvarlar, ara bölmeler (sıralı çizim listesine) */
function regionWalls(L){
  const seg=(x,y,w,d,h,c,t)=>L.push([x+y+w/2+d/2+.1,()=>{box(x,y,w,d,h,c);rect(x,y,w,d,t,h)}]);
  for(const r of REGL){if(!has(r.z)||r.id==='mac'||r.id==='sah')continue;const c=r.id==='mut'?'#6a5040':'#8a5128';
    for(let y=r.y0;y<r.y1;y+=.5)seg(r.x1-.14,y,.28,.5,WALLH,c,'#e8b04a');
    for(let x=r.x0;x<r.x1;x+=.5){if(Math.abs(x+.25-r.mat[0])<1.1)continue;seg(x,r.y1-.14,.5,.28,WALLH,c,'#e8b04a')}}
  if(has('teras'))for(const dx of [UST.d1,UST.d2])for(let y=0;y<14;y+=.5){const open=y+.25>UST.gap[0]&&y+.25<UST.gap[1];if(open&&has(dx===UST.d1?'okeysalon':'dugun'))continue;seg(dx-.1,y,.2,.5,open?1.2:.8,open?'#6a3a1c':'#8a5128','#e8b04a')}
}
function regionSolids(R){
  if(ARK){let a=0;for(const d of ARK.doors){R.push([ARK.x0-.14,a,ARK.x0+.14,d-.6]);if(!has('arka'))R.push([ARK.x0-.14,d-.6,ARK.x0+.14,d+.6]);a=d+.6}R.push([ARK.x0-.14,a,ARK.x0+.14,LY.front]);if(!has('arka'))R.push([ARK.gx-.6,LY.front-.1,ARK.gx+.6,LY.front+.1])}
  if(LY.mac){const m=LY.mac;R.push([m.gx-3.2,.1,m.gx+3.2,.45]);R.push([m.x0+.35,.15,m.x0+1.75,.6])}
  if(has('teras'))for(const dx of [UST.d1,UST.d2]){R.push([dx-.12,0,dx+.12,UST.gap[0]]);R.push([dx-.12,UST.gap[1],dx+.12,14]);if(!has(dx===UST.d1?'okeysalon':'dugun'))R.push([dx-.12,UST.gap[0],dx+.12,UST.gap[1]])}
  for(const D of DWS())if(D!==DW)R.push([D.x,D.y,D.x+D.w,D.y+D.d]);
}
/* arka salon duvarları (zemin kat, bilardo/tavla salonlarının yanı) */
function arkaWalls(L){const m=ARK,f=LY.front,on=has('arka');
  for(let y=0;y<f;y+=.5){const d=m.doors.find(d=>y>=d-.6&&y<d+.6);
    if(d!=null){if(!on&&Math.abs(y-(d-.6))<.01)L.push([m.x0+d+.2,()=>box(m.x0-.08,d-.6,.16,1.2,1.3,'#8a5128')]);continue}
    L.push([m.x0+.14+y+.25,()=>{box(m.x0-.14,y,.28,.5,WALLH,WALL);rect(m.x0-.14,y,.28,.5,'#e8b04a',WALLH)}])}
  for(let y=0;y<f;y+=.5)L.push([BX+y+.25,()=>{box(BX-.14,y,.28,.5,WALLH,WALL);rect(BX-.14,y,.28,.5,'#e8b04a',WALLH)}]);
  const sg=(x,y,lb)=>{const p=P(x,y,1.85);ctx.font='800 12px "Baloo 2",sans-serif';const tw2=ctx.measureText(lb).width+14;ctx.fillStyle='#fff6e6';ctx.beginPath();ctx.roundRect(p[0]-tw2/2,p[1]-14,tw2,18,6);ctx.fill();ctx.fillStyle=TH.sign;ctx.textAlign='center';ctx.fillText(lb,p[0],p[1])};
  for(const d of m.doors)L.push([m.x0+d+.3,()=>sg(m.x0,d,'Arka Salon')]);
  L.push([m.gx+f+.5,()=>sg(m.gx,f,'Arka Salon')]);
  if(!on)L.push([m.gx+f+.2,()=>box(m.gx-.6,f-.08,1.2,.16,1.3,'#8a5128')]);
  else L.push([m.gx+f+.2,()=>{for(const x of [m.gx-.62,m.gx+.48])box(x,f-.1,.14,.2,1.5,'#6a3a1c');box(m.gx-.62,f-.1,1.24,.2,.16,'#6a3a1c',1.5)}]);
}

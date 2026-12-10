window.__startGame=function(ONL){
const $=s=>document.querySelector(s);
const cv=$('#cv'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,ZM=1;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;ZM=Math.max(.75,Math.min(1.3,Math.min(W/400,H/640)))}
addEventListener('resize',resize);resize();
/* ---------- ONLINE: oturum bilgileri (her şeyden önce tanımlı olmalı) ---------- */
const HOST=ONL.role==='host',NET=ONL.net,ME=ONL.me;
const PCOL=['#b8361a','#2f6fd0','#2a9a4a','#8a3ac0'];
const mates={};let remote=[],QUIET=false,fxB=[],fxF=[],netDirty=true,CID=0;

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- şehirler (il merkezleri, yaklaşık enlem/boylam) ---------- */
const CITIES=[
 {id:'istanbul',n:'İstanbul',r:'Marmara',la:41.01,lo:28.98,perk:'Klasik İstanbul kahvehanesi. Her şey dengeli.'},
 {id:'izmir',n:'İzmir',r:'Ege',la:38.42,lo:27.14,perk:'Boyozcu: sokak tezgâhından satış, kaldırımda tabureler. Boyozun yanına haşlanmış yumurta şart.',w:{boyoz:3,yumurta:2}},
 {id:'ankara',n:'Ankara',r:'İç Anadolu',la:39.93,lo:32.86,perk:'Pavyon: müşteriler masalara oturup rakı-meze söyler, sahneye para saçar. Gece hayatı: fiyatlar +%20.',payMul:1.2},
 {id:'antalya',n:'Antalya',r:'Akdeniz',la:36.89,lo:30.71,perk:'Turist akını: müşteriler %30 fazla öder ve daha sık gelir.',payMul:1.3,spawnMul:.8},
 {id:'kapadokya',n:'Kapadokya',r:'Nevşehir',la:38.64,lo:34.83,perk:'Balon turları: 09:00-12:00 arası kalabalık iki katına çıkar.',morning:true},
 {id:'trabzon',n:'Trabzon',r:'Karadeniz',la:41.0,lo:39.72,perk:'Kıraathane: müşteriler doğrudan masalara oturur, çay ve oralet içip iskambil, okey oynar. Çay +3 ₺.',bonus:{cay:3},fast:{cay:.7},w:{cay:3}},
 {id:'gaziantep',n:'Gaziantep',r:'Güneydoğu',la:37.07,lo:37.38,perk:'Fıstıklı baklava: Baklava Vitrini baştan açık, baklava +5 ₺ ve çok satar.',free:['baklava'],bonus:{baklava:5},w:{baklava:3}}
].map((c,i)=>({...c,i}));
const km=(a,b)=>{const r=Math.PI/180,d1=(b.la-a.la)*r,d2=(b.lo-a.lo)*r,x=Math.sin(d1/2)**2+Math.cos(a.la*r)*Math.cos(b.la*r)*Math.sin(d2/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const cityCost=c=>Math.round((3000+km(CITIES[0],c)*5)/100)*100;
CITIES.push(...[
 {id:'doner',n:'Dönerci',r:'Mahalle',la:39,lo:30,perk:'Döner ocağı, ayran, lahmacun ve künefe. Öğlen kalabalığı bitmez.',w:{doner:3},online:1},
 {id:'lokanta',n:'Esnaf Lokantası',r:'Çarşı',la:39,lo:31,perk:'Çorba, pilav, kuru fasulye. Esnaf öğle arasında akın eder.',w:{corba:2,pilav:2},online:1},
 {id:'pastane',n:'Pastane',r:'Cadde',la:39,lo:32,perk:'Pasta, profiterol, poğaça ve çay. Tatlı sevenlerin uğrak yeri.',w:{pasta:2,cay:2},online:1}
].map((c,k)=>({...c,i:CITIES.length+k})));
const THEMES=['#2e8b8f','#3b6ea5','#8a4a8f','#a8553a','#4a8a4f','#2f5f7a','#9a3a4a','#5a6a2a'];

/* ---------- kayıt: her şehrin kendi dükkanı ---------- */
const GKEY=ONL.skey||('lkonline-'+ONL.shop);
const fresh=()=>({money:0,un:[],up:{spd:0,cap:0,kaz:0},staff:{kasiyer:0,barista:0,garson:0,pencere:0},sup:{spd:0,cap:0},lv:{s1:0,k1:0,sm:0,s2:0,li:0,bk:0,lk:0,dw:0},inv:{cay:60,kahve:0,simit:0,limonata:0,baklava:0,lokum:0},pend:[],auto:0,rating:4,day:1,dayT:0,mi:0,mp:0,hint:0,ds:{inc:0,tip:0,cust:0,car:0,exp:0,lost:0,br:0,r0:4}});
let G={name:'Lale Kahvesi',cur:'istanbul',c:{}};
if(HOST){try{const g=JSON.parse(localStorage.getItem(GKEY)||'null');if(g&&g.c)G=Object.assign(G,g)}catch(e){}}G.cur=ONL.shop;
let S=fresh();
if(G.c[G.cur]){const s=G.c[G.cur];S=Object.assign(fresh(),s);for(const k of ['up','staff','sup','lv','inv','ds'])S[k]=Object.assign(fresh()[k],s[k]||{})}
G.c[G.cur]=S;
for(const id in G.c){if(id==='istanbul')continue;const b=G.c[id];if(!b.ver&&b.mi>=19&&(b.un||[]).length>=15){const n=fresh();delete n.money;n.ver=2;G.c[id]=n;if(id===G.cur)S=n}else b.ver=2}
if(G.cur!=='istanbul')S.ver=2;
if(G.money==null){G.money=Object.values(G.c).reduce((a,b)=>a+(b.money||0),0);for(const id in G.c)G.c[id].money=0}
for(const id in G.c)delete G.c[id].money;
Object.defineProperty(S,'money',{get(){return G.money},set(v){G.money=v},enumerable:false,configurable:true});
if(!CITIES.some(c=>c.id===G.cur))G.cur='istanbul';
const CITY=CITIES.find(c=>c.id===G.cur);
const TH={
 istanbul:{wall:'#2e8b8f',fa:'#f0d6b0',fb:'#e8c79a',ground:'#d9a06a',pat:'cini',pc:'#ffffff77',table:'#a0643a',chair:'#c94f3a',sign:'#b8361a',out:'plain',room:'#b98a5a'},
 izmir:{wall:'#3f7fc4',fa:'#f7f5f0',fb:'#e2e9f0',ground:'#eadfc6',pat:'stripe',pc:'#ffffff',table:'#f4f4f4',chair:'#3f7fc4',sign:'#1f5fa8',out:'sea',room:'#d8dfe8'},
 ankara:{wall:'#3a1430',fa:'#5a1a2e',fb:'#4e1628',ground:'#3a3a46',pat:'panel',pc:'#e8b04a',table:'#f4ecdc',chair:'#8a1a2a',sign:'#1a0a14',out:'city',room:'#4a3040'},
 antalya:{wall:'#e8764a',fa:'#f6e6c8',fb:'#ead6ae',ground:'#f2dc9e',pat:'wave',pc:'#ffffff88',table:'#e0c290',chair:'#2fa0a8',sign:'#d0502a',out:'beach',room:'#e8d4b0'},
 kapadokya:{wall:'#c98a6a',fa:'#ecd6bc',fb:'#dec2a2',ground:'#dcb592',pat:'arch',pc:'#8a4a2a88',table:'#7a4a2a',chair:'#a8442a',sign:'#8a3a20',out:'chimney',room:'#c8a080'},
 trabzon:{wall:'#5a3a24',fa:'#b98a5a',fb:'#a87a4a',ground:'#5f9a4a',pat:'plank',pc:'#00000044',table:'#2f6a3a',chair:'#6a3a1c',sign:'#7a1f2e',out:'tea',room:'#8a6a40'},
 gaziantep:{wall:'#8a3a2a',fa:'#ecdcbc',fb:'#dccaa4',ground:'#d2ab7c',pat:'geo',pc:'#9fcf5a',table:'#5a3a24',chair:'#7aa83a',sign:'#6a2a1a',out:'stone',room:'#b89068'},
 doner:{wall:'#8a2a1a',fa:'#f2dcc0',fb:'#e6c9a4',ground:'#c98a5a',pat:'geo',pc:'#e8b04a',table:'#7a4a2a',chair:'#c8682e',sign:'#a02a14',out:'city',room:'#b98a5a'},
 lokanta:{wall:'#4a6a3a',fa:'#f4ecd8',fb:'#e4d8bc',ground:'#cdb98a',pat:'stripe',pc:'#ffffff',table:'#f4f4f4',chair:'#4a6a3a',sign:'#2e5a2a',out:'plain',room:'#c8b890'},
 pastane:{wall:'#c45a7a',fa:'#fbeff2',fb:'#f2dde4',ground:'#e8c8b0',pat:'wave',pc:'#ffffff88',table:'#ffffff',chair:'#e8a0b8',sign:'#a03a5a',out:'plain',room:'#e8c8d0'}
}[CITY.id];
const WALL=TH.wall;
document.body.style.background=TH.ground;
for(const f of CITY.free||[])if(!S.un.includes(f)){S.un.push(f);S.inv[f]=Math.max(S.inv[f],40)}
const LOADED=G.cur;let leaving=false;
const PREF=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Preferences;
const store=()=>{if(leaving||!HOST)return;try{G.c[LOADED]=S;G.rev=(G.rev||0)+1;const v=JSON.stringify(G);localStorage.setItem(GKEY,v);if(PREF)PREF.set({key:GKEY,value:v}).catch(()=>{});window.__cloudSave&&window.__cloudSave()}catch(e){}};
const has=id=>S.un.includes(id);
const nm=()=>S.name||G.name||'Lale Kahvesi';
const bName=id=>(G.c[id]&&G.c[id].name)||G.name||'Lale Kahvesi';
document.title=nm();

/* ---------- ses ---------- */
let ac;
const actx=()=>{try{if(ac&&ac.state==='closed'){ac=null;crowd=null}ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){}return ac};
['pointerdown','touchend','click','keydown'].forEach(k=>document.addEventListener(k,()=>{if(ac)actx()},{capture:true,passive:true}));
addEventListener('visibilitychange',()=>{if(!document.hidden&&ac)actx()});
addEventListener('pageshow',()=>{if(ac)actx()});
function beep(f,d=.1,type='triangle',v=.08,slide){const a=ac;if(!a||G.mute||QUIET)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(slide,a.currentTime+d);g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
const buzz=ms=>{if(G.noVib||QUIET)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const CT=()=>Object.assign({fixed:false,side:'left',size:1},G.ctrl||{});

/* ---------- ürünler ---------- */
const PR={
 cay:{n:'Çay',p:5,t:3,pack:{n:50,c:60,l:'Çay paketi',u:'bardak'}},
 kahve:{n:'Türk kahvesi',p:9,t:4,pack:{n:30,c:90,l:'Kahve çekirdeği',u:'fincan'}},
 simit:{n:'Simit',p:6,t:3.5,pack:{n:40,c:80,l:'Un ve susam',u:'simit'}},
 limonata:{n:'Limonata',p:7,t:4,pack:{n:40,c:90,l:'Limon kasası',u:'bardak'}},
 baklava:{n:'Baklava',p:12,t:5,pack:{n:30,c:150,l:'Baklava tepsisi',u:'porsiyon'}},
 lokum:{n:'Lokum',p:8,t:4,pack:{n:40,c:110,l:'Lokum kutusu',u:'tabak'}},
 boyoz:{n:'Boyoz',p:7,t:3.5,pack:{n:40,c:90,l:'Boyoz hamuru',u:'boyoz'}},
 yumurta:{n:'Haşlanmış yumurta',p:4,t:3,pack:{n:60,c:70,l:'Yumurta kolisi',u:'yumurta'}},
 gevrek:{n:'Gevrek',p:5,t:3.5,pack:{n:40,c:70,l:'Gevrek hamuru',u:'gevrek'}},
 oralet:{n:'Oralet',p:4,t:3,pack:{n:60,c:70,l:'Oralet kutusu',u:'bardak'}},
 tost:{n:'Kaşarlı tost',p:9,t:5,pack:{n:30,c:110,l:'Tost malzemesi',u:'tost'}},
 raki:{n:'Rakı',p:12,t:3.5,pack:{n:40,c:200,l:'Rakı kasası',u:'kadeh'}},
 meze:{n:'Meze tabağı',p:9,t:4,pack:{n:40,c:150,l:'Meze malzemesi',u:'tabak'}},
 cerez:{n:'Çerez',p:5,t:3,pack:{n:50,c:80,l:'Çerez çuvalı',u:'tabak'}},
 meyve:{n:'Meyve tabağı',p:14,t:5,pack:{n:30,c:180,l:'Meyve kasası',u:'tabak'}}
};
Object.assign(PR,{
 muhlama:{n:'Muhlama',p:14,t:5,pack:{n:30,c:160,l:'Mısır unu ve peynir',u:'porsiyon'}},
 hamsi:{n:'Hamsi tava',p:16,t:5,pack:{n:30,c:180,l:'Hamsi kasası',u:'tabak'}},
 kofte:{n:'Akçaabat köfte',p:18,t:5.5,pack:{n:30,c:200,l:'Köfte kıyması',u:'porsiyon'}},
 lahana:{n:'Kara lahana çorbası',p:10,t:4,pack:{n:40,c:110,l:'Kara lahana',u:'kase'}},
 kek:{n:'Fındıklı kek',p:9,t:4,pack:{n:40,c:100,l:'Fındık ve un',u:'dilim'}},
 balikekmek:{n:'Balık ekmek',p:15,t:5,pack:{n:30,c:150,l:'Balık kasası',u:'ekmek'}},
 misir:{n:'Haşlanmış mısır',p:6,t:3,pack:{n:50,c:70,l:'Mısır çuvalı',u:'koçan'}}
});
const TYPES=Object.keys(PR);
const DECOR=[{id:'bitki',n:'Saksı bitkileri',c:300,d:'Köşelere yeşillik'},{id:'hali',n:'Kilim',c:500,d:'Masaların altına el dokuması kilim'},{id:'cini',n:'Çini pano',c:800,d:'Duvara İznik çinisi'},{id:'avize',n:'Bakır avizeler',c:1200,d:'Masaların üstüne bakır lambalar'}];
const decN=()=>(S.decor||[]).length,hasD=id=>(S.decor||[]).includes(id);
const ICON={
 cay:'<ellipse cx="50" cy="58" rx="20" ry="4" fill="#e9d3a0"/><path d="M40 12h20l-5 20 6 24H39l6-24z" fill="#c2421c" stroke="#fff" stroke-width="3"/>',
 kahve:'<ellipse cx="50" cy="54" rx="24" ry="5" fill="#ddd"/><rect x="36" y="24" width="26" height="26" rx="4" fill="#fff" stroke="#7a2a3a" stroke-width="3"/><ellipse cx="49" cy="25" rx="13" ry="3" fill="#6a3a1c"/><path d="M62 30q10 0 6 10t-6 4" fill="none" stroke="#7a2a3a" stroke-width="3"/>',
 simit:'<ellipse cx="50" cy="36" rx="24" ry="15" fill="none" stroke="#8a4a14" stroke-width="12"/><ellipse cx="50" cy="36" rx="24" ry="15" fill="none" stroke="#c97a2e" stroke-width="8" stroke-dasharray="2 5"/>',
 limonata:'<rect x="40" y="16" width="20" height="40" rx="3" fill="#f5e04a" stroke="#fff" stroke-width="3"/><rect x="49" y="6" width="3" height="22" fill="#4fc3a1"/><circle cx="60" cy="18" r="7" fill="#fff59a" stroke="#d9b800" stroke-width="2"/>',
 baklava:'<ellipse cx="50" cy="48" rx="32" ry="10" fill="#fff"/><path d="M28 40l9-9 9 9-9 9zM45 40l9-9 9 9-9 9zM62 40l9-9 9 9-9 9z" fill="#d9a23a" stroke="#a8701f" stroke-width="2"/><circle cx="37" cy="40" r="2.5" fill="#5aa86a"/><circle cx="54" cy="40" r="2.5" fill="#5aa86a"/><circle cx="71" cy="40" r="2.5" fill="#5aa86a"/>',
 boyoz:'<ellipse cx="50" cy="50" rx="34" ry="9" fill="#fff"/><ellipse cx="40" cy="38" rx="16" ry="11" fill="#d99a3a" stroke="#a8661a" stroke-width="2"/><path d="M30 38q10-8 20 0" stroke="#f4c878" stroke-width="3" fill="none"/><ellipse cx="62" cy="40" rx="15" ry="10" fill="#e0a848" stroke="#a8661a" stroke-width="2"/><path d="M53 40q9-7 18 0" stroke="#f4c878" stroke-width="3" fill="none"/>',
 yumurta:'<ellipse cx="50" cy="52" rx="30" ry="8" fill="#fff"/><ellipse cx="38" cy="38" rx="12" ry="15" fill="#fffaf0" stroke="#ddd" stroke-width="2"/><ellipse cx="62" cy="42" rx="12" ry="9" fill="#fffaf0" stroke="#ddd" stroke-width="2"/><circle cx="62" cy="42" r="5" fill="#f5b81a"/>',
 gevrek:'<ellipse cx="50" cy="36" rx="25" ry="14" fill="none" stroke="#7a3a10" stroke-width="9"/><ellipse cx="50" cy="36" rx="25" ry="14" fill="none" stroke="#a85a22" stroke-width="6" stroke-dasharray="1 4"/>',
 oralet:'<ellipse cx="50" cy="58" rx="20" ry="4" fill="#e9d3a0"/><path d="M40 12h20l-5 20 6 24H39l6-24z" fill="#f08a1a" stroke="#fff" stroke-width="3"/>',
 tost:'<ellipse cx="50" cy="52" rx="32" ry="8" fill="#fff"/><path d="M24 46l26-24 26 24z" fill="#e8b860" stroke="#a8701f" stroke-width="3"/><path d="M34 40l16-14M44 44l16-14M54 46l10-9" stroke="#a8701f" stroke-width="2.5"/><path d="M30 44h40" stroke="#f5d040" stroke-width="4"/>',
 raki:'<rect x="40" y="8" width="20" height="50" rx="3" fill="#f4f4ee" stroke="#c8d8e0" stroke-width="3"/><rect x="44" y="12" width="5" height="40" fill="#fff"/>',
 meze:'<ellipse cx="50" cy="50" rx="34" ry="10" fill="#fff"/><rect x="26" y="34" width="18" height="14" fill="#f8f4e8" stroke="#ddd"/><ellipse cx="60" cy="42" rx="10" ry="7" fill="#c8202f"/><circle cx="52" cy="34" r="5" fill="#5aa84a"/>',
 cerez:'<ellipse cx="50" cy="48" rx="30" ry="12" fill="#c8955a"/><circle cx="38" cy="40" r="6" fill="#e8c070"/><circle cx="50" cy="36" r="6" fill="#8a5a2a"/><circle cx="62" cy="40" r="6" fill="#e8c070"/>',
 meyve:'<ellipse cx="50" cy="52" rx="34" ry="9" fill="#fff"/><circle cx="38" cy="40" r="11" fill="#e2483a"/><circle cx="60" cy="40" r="11" fill="#f5b81a"/><circle cx="49" cy="28" r="9" fill="#5aa84a"/>',
 lokum:'<ellipse cx="50" cy="50" rx="32" ry="10" fill="#fff"/><rect x="30" y="32" width="13" height="13" rx="2" fill="#f29ab8"/><rect x="45" y="29" width="13" height="13" rx="2" fill="#fff0f4" stroke="#e8c8d0"/><rect x="58" y="34" width="13" height="13" rx="2" fill="#f29ab8"/>'
};

Object.assign(ICON,{
 muhlama:'<ellipse cx="50" cy="52" rx="32" ry="8" fill="#555"/><ellipse cx="50" cy="44" rx="28" ry="11" fill="#2a2a2a"/><ellipse cx="50" cy="42" rx="22" ry="8" fill="#f5d040"/><circle cx="44" cy="40" r="3" fill="#fff6c0"/><circle cx="56" cy="43" r="3" fill="#fff6c0"/>',
 hamsi:'<ellipse cx="50" cy="52" rx="32" ry="8" fill="#fff"/><path d="M26 44q12-8 24 0q-12 6-24 0zM44 40q12-8 24 0q-12 6-24 0zM34 34q12-8 24 0q-12 6-24 0z" fill="#9aa6ae" stroke="#5a6a74" stroke-width="2"/>',
 kofte:'<ellipse cx="50" cy="52" rx="32" ry="8" fill="#fff"/><ellipse cx="38" cy="42" rx="9" ry="6" fill="#7a3a1c"/><ellipse cx="52" cy="40" rx="9" ry="6" fill="#8a4422"/><ellipse cx="64" cy="44" rx="9" ry="6" fill="#7a3a1c"/><path d="M30 50h40" stroke="#5aa84a" stroke-width="3"/>',
 lahana:'<ellipse cx="50" cy="50" rx="32" ry="9" fill="#fff"/><ellipse cx="50" cy="40" rx="25" ry="11" fill="#4a7a3a"/><ellipse cx="50" cy="38" rx="16" ry="6" fill="#6a9a4a"/>',
 kek:'<ellipse cx="50" cy="54" rx="30" ry="7" fill="#fff"/><path d="M28 48l22-22 22 22z" fill="#a8662a" stroke="#7a4a1a" stroke-width="3"/><circle cx="44" cy="40" r="3" fill="#e8c070"/><circle cx="54" cy="36" r="3" fill="#e8c070"/>',
 balikekmek:'<ellipse cx="50" cy="40" rx="34" ry="14" fill="#e8b060"/><path d="M24 40q26-12 52 0" stroke="#9aa6ae" stroke-width="8" fill="none"/><path d="M28 44h44" stroke="#5aa84a" stroke-width="3"/>',
 misir:'<ellipse cx="50" cy="38" rx="12" ry="24" fill="#f5c830" stroke="#c89a10" stroke-width="2" transform="rotate(30 50 38)"/><path d="M40 60q-6-14 4-26" stroke="#7aa83a" stroke-width="5" fill="none"/>'
});
/* ---------- ONLINE: 3 yeni dükkân (Dönerci, Esnaf Lokantası, Pastane) ---------- */
/* Varsayılan (İstanbul) yerleşimini kullanırlar; ürünler, makine adları ve görev metinleri değişir. */
const NEWPR={
 doner:{n:'Döner dürüm',p:10,t:4,pack:{n:30,c:120,l:'Döner eti',u:'dürüm'}},
 ayran:{n:'Ayran',p:4,t:2.5,pack:{n:60,c:70,l:'Ayran kasası',u:'bardak'}},
 lahmacun:{n:'Lahmacun',p:8,t:4,pack:{n:40,c:100,l:'Lahmacun harcı',u:'lahmacun'}},
 salgam:{n:'Şalgam',p:4,t:2.5,pack:{n:60,c:70,l:'Şalgam bidonu',u:'bardak'}},
 kunefe:{n:'Künefe',p:13,t:5,pack:{n:30,c:160,l:'Künefe malzemesi',u:'porsiyon'}},
 sutlac:{n:'Sütlaç',p:7,t:3.5,pack:{n:40,c:100,l:'Süt ve pirinç',u:'kase'}},
 corba:{n:'Mercimek çorbası',p:6,t:3,pack:{n:50,c:80,l:'Mercimek çuvalı',u:'kase'}},
 pilav:{n:'Pilav',p:5,t:3,pack:{n:50,c:70,l:'Pirinç çuvalı',u:'tabak'}},
 fasulye:{n:'Kuru fasulye',p:9,t:4,pack:{n:40,c:110,l:'Kuru fasulye çuvalı',u:'tabak'}},
 karniyarik:{n:'Karnıyarık',p:12,t:5,pack:{n:30,c:150,l:'Patlıcan kasası',u:'tabak'}},
 komposto:{n:'Komposto',p:5,t:3,pack:{n:40,c:80,l:'Meyve kasası',u:'bardak'}},
 sutlukahve:{n:'Sütlü kahve',p:9,t:4,pack:{n:30,c:90,l:'Kahve ve süt',u:'fincan'}},
 pogaca:{n:'Poğaça',p:5,t:3,pack:{n:50,c:70,l:'Poğaça hamuru',u:'poğaça'}},
 profiterol:{n:'Profiterol',p:11,t:4.5,pack:{n:30,c:130,l:'Profiterol malzemesi',u:'porsiyon'}},
 pasta:{n:'Yaş pasta',p:13,t:5,pack:{n:30,c:160,l:'Pasta malzemesi',u:'dilim'}},
 ekler:{n:'Ekler',p:8,t:4,pack:{n:40,c:100,l:'Ekler hamuru',u:'ekler'}}
};
const NEWICON={
 doner:'<ellipse cx="50" cy="54" rx="30" ry="7" fill="#fff"/><path d="M26 46L66 18l8 8-40 28z" fill="#f2d9a0" stroke="#c8a060" stroke-width="3"/><path d="M58 24l10-6" stroke="#8a4a20" stroke-width="7" stroke-linecap="round"/>',
 ayran:'<rect x="38" y="16" width="24" height="38" rx="3" fill="#fff" stroke="#c8d8e0" stroke-width="3"/><ellipse cx="50" cy="17" rx="12" ry="3" fill="#eef4f6"/>',
 lahmacun:'<ellipse cx="50" cy="38" rx="34" ry="16" fill="#d9a062"/><ellipse cx="50" cy="37" rx="28" ry="12" fill="#c0502a"/><circle cx="42" cy="34" r="3" fill="#5aa84a"/><circle cx="58" cy="40" r="3" fill="#5aa84a"/>',
 salgam:'<rect x="38" y="14" width="24" height="42" rx="3" fill="#8a1a3a" stroke="#fff" stroke-width="3"/>',
 kunefe:'<ellipse cx="50" cy="50" rx="32" ry="9" fill="#fff"/><ellipse cx="50" cy="40" rx="24" ry="11" fill="#e8902a"/><ellipse cx="50" cy="37" rx="16" ry="6" fill="#f5c060"/><circle cx="50" cy="36" r="3" fill="#5aa84a"/>',
 sutlac:'<rect x="30" y="26" width="40" height="28" rx="4" fill="#f4f0e6" stroke="#ccc" stroke-width="2"/><ellipse cx="50" cy="27" rx="20" ry="5" fill="#c8843a"/>',
 corba:'<ellipse cx="50" cy="50" rx="32" ry="9" fill="#fff"/><ellipse cx="50" cy="40" rx="25" ry="11" fill="#e0a030"/><ellipse cx="50" cy="38" rx="16" ry="6" fill="#f0c050"/><circle cx="56" cy="36" r="2.5" fill="#c0392b"/>',
 pilav:'<ellipse cx="50" cy="52" rx="32" ry="8" fill="#fff"/><ellipse cx="50" cy="40" rx="22" ry="15" fill="#f8f4e8" stroke="#e8e0cc" stroke-width="2"/>',
 fasulye:'<ellipse cx="50" cy="50" rx="32" ry="9" fill="#fff"/><ellipse cx="50" cy="40" rx="25" ry="11" fill="#b8402a"/><ellipse cx="42" cy="38" rx="4" ry="2.5" fill="#f4e8d0"/><ellipse cx="54" cy="41" rx="4" ry="2.5" fill="#f4e8d0"/><ellipse cx="60" cy="36" rx="4" ry="2.5" fill="#f4e8d0"/>',
 karniyarik:'<ellipse cx="50" cy="50" rx="32" ry="9" fill="#fff"/><ellipse cx="50" cy="40" rx="26" ry="11" fill="#4a2a5a"/><ellipse cx="50" cy="37" rx="16" ry="5" fill="#c0402a"/>',
 komposto:'<rect x="38" y="16" width="24" height="38" rx="3" fill="#e88a5a99" stroke="#fff" stroke-width="3"/><circle cx="50" cy="36" r="6" fill="#d85a3a"/>',
 sutlukahve:'<ellipse cx="50" cy="54" rx="24" ry="5" fill="#ddd"/><rect x="36" y="24" width="26" height="26" rx="4" fill="#fff" stroke="#8a5a3a" stroke-width="3"/><ellipse cx="49" cy="25" rx="13" ry="3" fill="#c8945a"/>',
 pogaca:'<ellipse cx="50" cy="38" rx="26" ry="18" fill="#e8b060"/><ellipse cx="44" cy="30" rx="10" ry="5" fill="#f6d08a"/><circle cx="52" cy="26" r="2" fill="#2a1608"/><circle cx="58" cy="30" r="2" fill="#2a1608"/>',
 profiterol:'<ellipse cx="50" cy="52" rx="32" ry="8" fill="#fff"/><circle cx="40" cy="40" r="11" fill="#e8c48a"/><circle cx="60" cy="40" r="11" fill="#e8c48a"/><ellipse cx="50" cy="34" rx="22" ry="7" fill="#5a2a14"/>',
 pasta:'<ellipse cx="50" cy="54" rx="32" ry="8" fill="#fff"/><rect x="28" y="26" width="44" height="24" fill="#fbe0e8" stroke="#e8a0b8" stroke-width="3"/><ellipse cx="50" cy="26" rx="22" ry="5" fill="#fff0f4"/><circle cx="50" cy="20" r="5" fill="#e2483a"/>',
 ekler:'<ellipse cx="50" cy="52" rx="32" ry="8" fill="#fff"/><rect x="24" y="32" width="52" height="14" rx="7" fill="#e8c48a"/><rect x="24" y="28" width="52" height="8" rx="4" fill="#5a2a14"/>'
};
Object.assign(PR,NEWPR);for(const k in NEWPR)if(!TYPES.includes(k))TYPES.push(k);Object.assign(ICON,NEWICON);
const NSDEF={
 doner:{t:{cay:'doner',kahve:'ayran',simit:'lahmacun',limonata:'salgam',baklava:'kunefe',lokum:'sutlac'},
  sn:{s1:'Döner ocağı',k1:'Ayran dolabı',sm:'Lahmacun fırını',s2:'Döner ocağı',li:'Şalgam fıçısı',bk:'Künefe tezgâhı',lk:'Sütlaç dolabı'},
  st:{doner:'doner',ayran:'limonata',lahmacun:'simit',salgam:'limonata',kunefe:'baklava',sutlac:'lokum'},
  rep:[['Semavere yürü, 4 çay al','Döner ocağına yürü, 4 dürüm al'],['Çayları kasaya','Dürümleri kasaya'],['Kirli bardakları','Kirli tabakları'],['Semaverin yanındaki alandan semaveri geliştir','Döner ocağının yanındaki alandan ocağı geliştir'],['2. Semaver','2. Döner Ocağı'],['Kahve Ocağı','Ayran Dolabı'],['Simit Fırını','Lahmacun Fırını'],['Limonata Dolabı','Şalgam Fıçısı'],['Baklava Vitrini','Künefe Tezgâhı'],['Lokum Tezgâhı','Sütlaç Dolabı']]},
 lokanta:{t:{cay:'corba',kahve:'pilav',simit:'fasulye',limonata:'ayran',baklava:'karniyarik',lokum:'komposto'},
  sn:{s1:'Çorba kazanı',k1:'Pilav tenceresi',sm:'Fasulye tenceresi',s2:'Çorba kazanı',li:'Ayran dolabı',bk:'Karnıyarık tepsisi',lk:'Komposto dolabı'},
  st:{corba:'yumurta',pilav:'yumurta',fasulye:'yumurta',ayran:'limonata',karniyarik:'baklava',komposto:'limonata'},
  rep:[['Semavere yürü, 4 çay al','Çorba kazanına yürü, 4 kase çorba al'],['Çayları kasaya','Çorbaları kasaya'],['Kirli bardakları','Kirli tabakları'],['Semaverin yanındaki alandan semaveri geliştir','Çorba kazanının yanındaki alandan kazanı geliştir'],['2. Semaver','2. Çorba Kazanı'],['Kahve Ocağı','Pilav Tenceresi'],['Simit Fırını','Fasulye Tenceresi'],['Limonata Dolabı','Ayran Dolabı'],['Baklava Vitrini','Karnıyarık Tepsisi'],['Lokum Tezgâhı','Komposto Dolabı']]},
 pastane:{t:{cay:'cay',kahve:'sutlukahve',simit:'pogaca',limonata:'profiterol',baklava:'pasta',lokum:'ekler'},
  sn:{s1:'Semaver',k1:'Kahve makinesi',sm:'Poğaça fırını',s2:'Semaver',li:'Profiterol dolabı',bk:'Pasta vitrini',lk:'Ekler tezgâhı'},
  st:{sutlukahve:'kahve',pogaca:'simit',profiterol:'baklava',pasta:'baklava',ekler:'lokum'},
  rep:[['Kahve Ocağı','Kahve Makinesi'],['Simit Fırını','Poğaça Fırını'],['Limonata Dolabı','Profiterol Dolabı'],['Baklava Vitrini','Pasta Vitrini'],['Lokum Tezgâhı','Ekler Tezgâhı']]}
};
const NS=NSDEF[CITY.id]||null;
const MAPT=t=>(NS&&NS.t[t])||t;
const NX=s=>{if(!NS||!s)return s;for(const [a,b] of NS.rep)s=s.split(a).join(b);return s};

/* ---------- yerleşim: kafe x 0..22, y 0..15 · ofisler y -4..0 ---------- */
const IZ=CITY.id==='izmir',TR=CITY.id==='trabzon',PV=CITY.id==='ankara';
/* her bölgenin dükkan planı: LY */
const LY=TR?{
 BX:38,BY:20,rx:9,front:14,yard:'garden',ts:true,wing:{x:18,x2:27,split:7,doors:{bilardo:3.4,tavla:10.6}},mac:{x0:80,x1:91,gx:85.5},start:[9.9,6.5],bIdle:[6.2,2.8],gIdle:[9.9,13],courier:[7.5,2.6],
 shelves:[[.1,2,'#8a5128',1.6],[9.4,11.3,'#9aa6ae',1.4],[15.5,17.6,'#c8955a',1.2]],ikChairs:14.6,roomPlant:[8.2,-3.75],
 windows:[11.2],tv:[6.9,8.9],sign:[0,3.6,3.2],kilim:[3,3,14.4,10.4],cini:[5.6,6.4],
 plants:[[.55,13.4],[17.45,13.4],[17.45,3.2],[2.9,.55]],trees:[[.9,15.1],[17.1,15.1],[.9,19.3],[17.1,19.3],[9.9,19.4],[27.6,16.7],[37.4,16.7],[27.6,19.3],[37.4,19.3]],
 facade:[[0,8.9],[11.1,31.9],[33.1,38]],prods:['cay','oralet','kahve','tost','muhlama','hamsi','kofte','lahana','kek','simit','balikekmek','misir'],main:'cay'
}:PV?{
 BX:31,BY:16,rx:9,front:15,ts:true,stage:{x0:7,x1:14,d:2.6},wing:{x:22,x2:31,split:7.5,doors:{oda1:3.4,oda2:11.2},labels:{oda1:'★ Özel Oda',oda2:'★★ VIP Oda'},fl:['#3a1a40','#341638']},start:[10.6,7.1],bIdle:[6.1,2.3],gIdle:[11,14],courier:[3.2,3.4],
 shelves:[[.1,2,'#8a5128',1.6],[9.4,11.3,'#9aa6ae',1.4],[19.5,21.6,'#c8955a',1.2]],ikChairs:18,roomPlant:[8.2,-3.75],
 windows:[],sign:[0,6.4,3.2],kilim:[3,3.8,19,10],cini:[5.3,8.3],
 plants:[[21.45,.55],[.55,14.4],[21.45,14.4]],
 facade:[[0,10],[12,31]],prods:['raki','meze','cerez','meyve'],main:'raki'
}:IZ?{
 BX:16,BY:15,rx:8,front:7.6,start:[7,5],bIdle:[3.4,5.6],gIdle:[11,9],courier:[6,1.6],
 shelves:[[.1,2,'#8a5128',1.6],[8.4,10.3,'#9aa6ae',1.4],[13.6,15.6,'#c8955a',1.2]],ikChairs:12.6,roomPlant:[7.3,-3.75],
 windows:[],sign:[7,7.6,3.3],kilim:[1.4,9.4,4.6,4.4],cini:[2.9,4.1],
 plants:[[.6,8.3],[15.4,8.3],[15.4,14.6],[.6,14.6],[9.95,8.25]],
 facade:[[0,4.5],[9.5,10.35],[11.65,16]],prods:['boyoz','yumurta','gevrek','cay'],main:'boyoz'
}:{
 BX:22,BY:15,rx:9,front:null,start:[6.75,6.5],bIdle:[3.4,6.1],gIdle:[11,8.2],courier:[10.2,1.2],
 shelves:[[.1,2,'#8a5128',1.6],[9.4,11.3,'#9aa6ae',1.4],[19.5,21.6,'#c8955a',1.2]],ikChairs:18,roomPlant:[8.2,-3.75],
 windows:[3.4,8.6],sign:[0,6.4,3.2],kilim:[11.3,1.95,9.95,9.6],cini:[5.3,8.3],
 plants:[[2.7,.55],[9.5,14.4],[21.45,.55],[21.45,8.25],[.55,12.3],[13.9,14.4]],
 facade:null,prods:['cay','kahve','simit','limonata','baklava','lokum'].map(MAPT),main:MAPT('cay')
};
const BX=LY.BX,BY=LY.BY;
const REGL=[
 {id:'mac',z:'mac',n:'Maç Katı',x0:80,x1:91,y0:0,y1:14,wy:14,entry:[82.8,12.6],mat:[81.2,12.6],gmat:[29.2,11.2],gland:[29.2,12.7],
  bIdle:[82.6,12.1],gIdle:[84.6,12.7],dw:{x:80.4,y:8.4,w:.95,d:1.4},bn:'Maç katı çaycısı',bd:'Maç katının ocağından çay alıp masalara götürür',bmax:3,gmax:1,up:'⬆ Maç Katı',back:'⬇ Zemin kat'},
 {id:'mut',z:'mutfak',n:'Karadeniz Mutfağı',x0:60,x1:74,y0:0,y1:13,wy:13,entry:[63.4,11.6],mat:[61.6,11.6],gmat:[32.6,11.2],gland:[32.6,12.7],
  bIdle:[66.2,11.4],gIdle:[69,11.6],dw:{x:72.6,y:10.6,w:.95,d:1.4},bn:'Mutfak garsonu',bd:'Ocaklardan yemeği alıp masalara götürür',bmax:4,gmax:2,up:'⬇ Mutfak',back:'⬆ Zemin kat'},
 {id:'ust',z:'teras',n:'Üst Kat',x0:96,x1:118,y0:0,y1:14,wy:14,entry:[98.6,12.9],mat:[97,12.9],gmat:[36,11.2],gland:[36,12.7],
  bIdle:[100.4,13],gIdle:[102.6,13],dw:{x:96.4,y:6,w:.95,d:1.4},bn:'Teras çaycısı',bd:'Semaverden çay, kek ve simit götürür; okey ve düğün masalarına da bakar',bmax:5,gmax:2,up:'⬆ Teras',back:'⬇ Zemin kat'},
 {id:'sah',z:'sahil',n:'Sahil',x0:124,x1:142,y0:0,y1:17,wy:10.5,entry:[126.6,9.2],mat:[125,9.2],gmat:[33.2,17.3],gland:[31.7,17.3],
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
const SDEF=TR?[
 {id:'s1',type:'cay',x:1.6,y:1.25,need:null,name:'Çay ocağı',side:'T'},
 {id:'or',type:'oralet',x:6.6,y:1.25,need:'oralet',name:'Oralet makinesi',side:'T'},
 {id:'kh',type:'kahve',x:10.4,y:1.25,need:'kahve_tr',name:'Kahve ocağı',side:'T'},
 {id:'ts',type:'tost',x:16.2,y:1.25,need:'tost',name:'Tost makinesi',side:'T',pad:[16.2,2.55]},
 {id:'s2',type:'cay',x:1.2,y:4.6,need:'ocak2',name:'Çay ocağı',side:'L'},
 {id:'mc',type:'cay',x:81.2,y:5.6,need:'mac',name:'Maç katı ocağı',side:'L'},
 {id:'mh',type:'muhlama',x:62.6,y:1.25,need:'mutfak',name:'Muhlama ocağı',side:'T'},
 {id:'hm',type:'hamsi',x:65.6,y:1.25,need:'m_hamsi',name:'Hamsi tavası',side:'T'},
 {id:'kf',type:'kofte',x:68.6,y:1.25,need:'m_kofte',name:'Köfte ızgarası',side:'T'},
 {id:'lh',type:'lahana',x:71.6,y:1.25,need:'m_lahana',name:'Lahana kazanı',side:'T'},
 {id:'us',type:'cay',x:98,y:1.25,need:'teras',name:'Teras semaveri',side:'T'},
 {id:'uk',type:'kek',x:100.4,y:1.25,need:'u_kek',name:'Kek vitrini',side:'T'},
 {id:'um',type:'simit',x:102.4,y:1.25,need:'u_simit',name:'Simit tezgâhı',side:'T'},
 {id:'sb',type:'balikekmek',x:126.6,y:1.25,need:'sahil',name:'Balık ekmek teknesi',side:'T'},
 {id:'sk',type:'misir',x:129.6,y:1.25,need:'s_misir',name:'Mısır kazanı',side:'T'},
 {id:'sc',type:'cay',x:132.6,y:1.25,need:'s_cay',name:'Sahil semaveri',side:'T'}
]:PV?[
 {id:'s1',type:'raki',x:1.2,y:2.2,need:null,name:'Rakı dolabı',side:'L'},
 {id:'mz',type:'meze',x:1.2,y:4.8,need:'meze',name:'Meze tezgâhı',side:'L'},
 {id:'cz',type:'cerez',x:1.2,y:7.4,need:'cerez',name:'Çerezlik',side:'L'},
 {id:'my',type:'meyve',x:1.2,y:10,need:'meyve',name:'Meyve tabağı',side:'L'}
]:IZ?[
 {id:'s1',type:'boyoz',x:1.2,y:2.2,need:null,name:'Boyoz fırını',side:'L'},
 {id:'ym',type:'yumurta',x:1.2,y:4.6,need:'yumurta',name:'Yumurta kazanı',side:'L'},
 {id:'cy',type:'cay',x:6.4,y:1.25,need:'semaver_iz',name:'Semaver',side:'T'},
 {id:'f2',type:'boyoz',x:9.4,y:1.25,need:'firin2',name:'Boyoz fırını',side:'T'},
 {id:'gv',type:'gevrek',x:14.5,y:1.25,need:'gevrek',name:'Gevrek tezgâhı',side:'T',pad:[14.5,2.55]}
]:[
 {id:'s1',type:'cay',x:1.2,y:2.2,need:null,name:'Semaver',side:'L'},
 {id:'k1',type:'kahve',x:1.2,y:4.8,need:'kahve',name:'Kahve ocağı',side:'L'},
 {id:'sm',type:'simit',x:1.2,y:7.4,need:'simit',name:'Simit fırını',side:'L'},
 {id:'s2',type:'cay',x:1.2,y:10,need:'semaver2',name:'Semaver',side:'L'},
 {id:'li',type:'limonata',x:10.6,y:1.25,need:'limonata',name:'Limonata dolabı',side:'T'},
 {id:'bk',type:'baklava',x:13,y:1.25,need:'baklava',name:'Baklava vitrini',side:'T'},
 {id:'lk',type:'lokum',x:18.5,y:1.25,need:'lokum',name:'Lokum tezgâhı',side:'T'}
];
if(NS)SDEF.forEach(s=>{s.type=MAPT(s.type);if(NS.sn[s.id])s.name=NS.sn[s.id]});
const STN=SDEF.map(s=>({...s,fl:regOf(s.x,s.y),stock:s.id==='s1'?4:0,t:0,fx:s.side==='L'?s.x+1.05:s.x,fy:s.side==='L'?s.y:s.y+1.05,px:s.pad?s.pad[0]:s.side==='L'?s.x+.05:s.x+1.25,py:s.pad?s.pad[1]:s.side==='L'?s.y+1.25:s.y}));
if(PV&&!S.pv){S.pv=1;S.un=[];S.lv={dw:S.lv&&S.lv.dw||0};S.staff={kasiyer:0,barista:0,garson:0,pencere:0};S.inv={};S.pend=[];S.mi=0;S.mp=0}
for(const s of STN)if(S.lv[s.id]==null)S.lv[s.id]=0;
if(PV){S.lv.loca=S.lv.loca||0;S.lv.oda=S.lv.oda||0}
for(const t of LY.prods)if(S.inv[t]==null)S.inv[t]=0;
if(!S['init_'+LY.main]){S['init_'+LY.main]=1;if(LY.main!=='cay'||(S.day===1&&S.un.length<1))S.inv[LY.main]=Math.max(S.inv[LY.main],60)}
const stInt=s=>PR[s.type].t*Math.pow(.78,S.lv[s.id])*((CITY.fast||{})[s.type]||1);
const stMax=s=>6+2*S.lv[s.id];
function stOn(s){return !s.need||has(s.need)}
const price=t=>Math.round((PR[t].p+((CITY.bonus||{})[t]||0)+Math.max(0,...STN.filter(s=>s.type===t&&stOn(s)).map(s=>S.lv[s.id])))*(CITY.payMul||1));
const TB=[];
const BAS=null;
const inBas=(x,y)=>!!BAS&&x>BAS.x0-.5&&x<BAS.x1+.5&&y>-1&&y<BAS.y1+1;
if(TR)[[8.2,4.8],[11.8,4.8],[4.6,4.8],[15.2,4.8],[8.2,8.3],[11.8,8.3],[4.6,8.3],[15.2,8.3],[8.2,11.8],[11.8,11.8],[4.6,11.8],[15.2,11.8],[6.4,16.4],[13.6,16.4],[3.2,16.4],[16.6,16.4],[6.4,18.9],[13.6,18.9],[3.2,18.9],[16.6,18.9]].forEach(([x,y])=>TB.push({x,y,i:TB.length,occ:null,dirty:0,kind:'masa'}));
if(TR){[[21,2.3],[24.6,2.3],[21,5.2],[24.6,5.2]].forEach(([x,y],k)=>TB.push({x,y,i:TB.length,occ:null,dirty:0,kind:'bil',zid:k?'bil'+(k+1):'bilardo'}));
  [[20,8.7],[22.6,8.7],[25.2,8.7],[20,11.9],[22.6,11.9],[25.2,11.9]].forEach(([x,y],k)=>TB.push({x,y,i:TB.length,occ:null,dirty:0,kind:'tav',zid:k?'tav'+(k+1):'tavla'}));
  [4.4,7.6,10.8].forEach(y=>[83.6,86.4,89.2].forEach(x=>TB.push({x,y,i:TB.length,occ:null,dirty:0,kind:'mac',zid:TB.filter(t=>t.kind==='mac').length?'mac'+(TB.filter(t=>t.kind==='mac').length+1):'mac'})));
}
else if(PV)[[8.6,5.4],[12.6,5.4],[4.6,5.4],[16.6,5.4],[8.6,8.8],[12.6,8.8],[4.6,8.8],[16.6,8.8],[8.6,12.2],[12.6,12.2],[4.6,12.2],[16.6,12.2],[20.4,5.2],[20.4,8.6],[20.4,12]].forEach(([x,y],k)=>TB.push({x,y,i:TB.length,occ:null,dirty:0,kind:k>=12?'loca':'masa'}));
if(PV){TB.push({x:26.6,y:3.6,i:TB.length,occ:null,dirty:0,kind:'oda',zid:'oda1'});TB.push({x:26.6,y:11.2,i:TB.length,occ:null,dirty:0,kind:'oda',zid:'oda2'})}
else if(IZ)[[11,9.7],[13.5,9.7],[11,12.1],[13.5,12.1],[2.6,10.2],[5,10.2],[2.6,12.6],[5,12.6]].forEach(([x,y])=>TB.push({x,y,i:TB.length,occ:null,dirty:0}));
else [3,6.5,10].forEach(y=>[12.5,15,17.5,20].forEach(x=>TB.push({x,y,i:TB.length,occ:null,dirty:0})));
const isBrk=t=>!!(S.brk&&S.brk.includes(t.i));
const tableOn=t=>t.zid?has(t.zid):(t.i===0||has('masa'+(t.i+1)));
const MSEATS=[[-.6,.72],[0,.72],[.6,.72]];
const ODAS=[[-1.5,1],[-.5,1],[.5,1],[1.5,1],[-1.5,-1],[-.5,-1],[.5,-1],[1.5,-1]];
const seatsOf=t=>t.kind==='loca'?[[.85,-.5],[.85,.15],[.85,.75],[.1,1.0]]:t.kind==='oda'?ODAS:t.kind==='rul'?[[-.7,.95],[0,.95],[.7,.95],[-.7,-.95],[.7,-.95]]:t.kind==='brb'?[[-.5,.85],[.5,.85],[-.5,-.85],[.5,-.85]]:t.kind==='slt'?[[0,.8]]:t.kind==='bil'?[[-.5,.98],[.5,-.98]]:t.kind==='tav'?[[0,.66],[0,-.66]]:t.kind==='mac'?MSEATS:SEATS;
const tHalf=t=>t.kind==='loca'?[.42,.55]:t.kind==='oda'?[2,.55]:t.kind==='rul'?[1.25,.6]:t.kind==='brb'?[1,.5]:t.kind==='slt'?[.42,.3]:t.kind==='bil'?[1.2,.65]:t.kind==='tav'?[.4,.4]:t.kind==='mac'?[.85,.3]:[.5,.5];
const ROOMS=TR?{mudur:{door:4.5,x0:0,x1:9,mat:[4.5,-1.4],desk:[3.6,-3.1,1.8,.8],npc:[4.5,-3.55],sign:'Müdür'},ik:{door:13.5,x0:9,x1:18,mat:[13.5,-1.4],desk:[12.6,-3.1,1.8,.8],npc:[13.5,-3.55],sign:'İnsan Kaynakları'}}:IZ?{mudur:{door:4,x0:0,x1:8,mat:[4,-1.4],desk:[3.1,-3.1,1.8,.8],npc:[4,-3.55],sign:'Müdür'},ik:{door:12,x0:8,x1:16,mat:[12,-1.4],desk:[11.1,-3.1,1.8,.8],npc:[12,-3.55],sign:'İnsan Kaynakları'}}
 :{mudur:{door:4.5,x0:0,x1:9,mat:[4.5,-1.4],desk:[3.6,-3.1,1.8,.8],npc:[4.5,-3.55],sign:'Müdür'},ik:{door:15.5,x0:9,x1:22,mat:[15.5,-1.4],desk:[14.6,-3.1,1.8,.8],npc:[15.5,-3.55],sign:'İnsan Kaynakları'}};
const PC=IZ?{x:5.6,y:-3.25,w:1.7,d:.75,mat:[6.45,-1.75]}:{x:6.2,y:-3.25,w:1.7,d:.75,mat:[7.05,-1.75]};
const MATS=[{id:'mudur',x:ROOMS.mudur.mat[0],y:-1.4,need:'mudur',l:'Geliştir'},{id:'ik',x:ROOMS.ik.mat[0],y:-1.4,need:'ik',l:'Eleman'},{id:'pc',x:PC.mat[0],y:PC.mat[1],need:'mudur',l:'Sipariş'}];
if(PV)MATS.push({id:'para',x:12.6,y:3.35,need:'sahne',l:'Para saç'});
if(TR)MATS.push({id:'kupon',x:81.15,y:1.45,need:'mac',l:'Kupon'});
/* ==================== KATLAR ====================
   Her kat haritada ayrı, uzak bir bölgedir. Merdivene basan oyuncu o kata ışınlanır;
   müşteriler her katın merdiveninden gelip gider, elemanlar kendi katında çalışır. */
const NEWZ=[];let dgT=-999;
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
    {id:'sahil',p:4500,x:33.2,y:17.3,l:'🌊 Sahil',req:'t3'},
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

const zx=i=>TB[i].x,zy=i=>TB[i].y;
const ZD=(TR?[
 {id:'masa2',p:25,x:zx(1),y:zy(1),l:'Masa'},
 {id:'mudur',p:80,x:4.5,y:1.1,l:'Müdür Odası',req:'masa2'},
 {id:'masa3',p:50,x:zx(2),y:zy(2),l:'Masa',req:'masa2'},
 {id:'oralet',p:120,x:6.6,y:1.25,l:'Oralet Makinesi',req:'mudur'},
 {id:'masa4',p:140,x:zx(3),y:zy(3),l:'Masa',req:'masa3'},
 {id:'ik',p:200,x:13.5,y:1.1,l:'İK Odası',req:'oralet'},
 {id:'okey',p:240,x:17,y:6.5,l:'Okey Takımları',req:'ik'},
 {id:'kahve_tr',p:300,x:10.4,y:1.25,l:'Kahve Ocağı',req:'okey'},
 {id:'masa5',p:300,x:zx(4),y:zy(4),l:'Masa',req:'masa4'},
 {id:'masa6',p:350,x:zx(5),y:zy(5),l:'Masa',req:'masa5'},
 {id:'tost',p:420,x:16.2,y:1.25,l:'Tost Makinesi',req:'kahve_tr'},
 {id:'masa7',p:420,x:zx(6),y:zy(6),l:'Masa',req:'masa6'},
 {id:'ocak2',p:520,x:1.2,y:4.6,l:'2. Çay Ocağı',req:'tost'},
 ...[8,9,10,11,12].map((n,k)=>({id:'masa'+n,p:500+k*100,x:zx(n-1),y:zy(n-1),l:'Masa',req:'masa'+(n-1)})),
 {id:'bahce',p:900,x:10,y:15.4,l:'Çay Bahçesi',req:'masa12'},
 ...[13,14,15,16,17,18,19,20].map((n,k)=>({id:'masa'+n,p:600+k*90,x:zx(n-1),y:zy(n-1),l:'Bahçe masası',req:n===13?'bahce':'masa'+(n-1)})),
 {id:'bilardo',p:1200,x:17.05,y:3.4,l:'Bilardo Salonu',req:'masa12'},
 ...[2,3,4].map((n,k)=>({id:'bil'+n,p:800+k*150,x:zx(19+n),y:zy(19+n),l:'Bilardo masası',req:n===2?'bilardo':'bil'+(n-1)})),
 {id:'tavla',p:1000,x:17.05,y:10.6,l:'Tavla Salonu',req:'masa12'},
 ...[2,3,4,5,6].map((n,k)=>({id:'tav'+n,p:500+k*90,x:zx(23+n),y:zy(23+n),l:'Tavla masası',req:n===2?'tavla':'tav'+(n-1)})),
 ...NEWZ,
 ...[2,3,4,5,6,7,8,9].map((n,k)=>({id:'mac'+n,p:700+k*120,x:zx(29+n),y:zy(29+n),l:'Maç masası',req:n===2?'mac':'mac'+(n-1)}))
]:PV?[
 {id:'masa2',p:25,x:zx(1),y:zy(1),l:'Masa'},
 {id:'mudur',p:80,x:4.5,y:1.1,l:'Müdür Odası',req:'masa2'},
 {id:'masa3',p:50,x:zx(2),y:zy(2),l:'Masa',req:'masa2'},
 {id:'meze',p:120,x:1.2,y:4.8,l:'Meze Tezgâhı',req:'mudur'},
 {id:'masa4',p:140,x:zx(3),y:zy(3),l:'Masa',req:'masa3'},
 {id:'ik',p:200,x:15.5,y:1.1,l:'İK Odası',req:'meze'},
 {id:'sahne',p:320,x:10.5,y:3.5,l:'Sahne ve Orkestra',req:'ik'},
 {id:'cerez',p:280,x:1.2,y:7.4,l:'Çerezlik',req:'sahne'},
 {id:'masa5',p:300,x:zx(4),y:zy(4),l:'Masa',req:'masa4'},
 {id:'masa6',p:350,x:zx(5),y:zy(5),l:'Masa',req:'masa5'},
 {id:'meyve',p:450,x:1.2,y:10,l:'Meyve Tabağı',req:'cerez'},
 {id:'masa7',p:420,x:zx(6),y:zy(6),l:'Masa',req:'masa6'},
 ...[8,9,10,11,12].map((n,k)=>({id:'masa'+n,p:500+k*100,x:zx(n-1),y:zy(n-1),l:'Masa',req:'masa'+(n-1)})),
 ...[13,14,15].map((n,k)=>({id:'masa'+n,p:750+k*150,x:zx(n-1),y:zy(n-1),l:'Loca',req:n===13?'masa12':'masa'+(n-1)})),
 {id:'oda1',p:1600,x:21.25,y:3.4,l:'Özel Oda',req:'masa13'},
 {id:'oda2',p:2400,x:21.25,y:11.2,l:'VIP Oda',req:'oda1'}
]:IZ?[
 {id:'masa2',p:25,x:zx(1),y:zy(1),l:'Tabure masa'},
 {id:'mudur',p:80,x:4,y:1.1,l:'Müdür Odası',req:'masa2'},
 {id:'masa3',p:50,x:zx(2),y:zy(2),l:'Tabure masa',req:'masa2'},
 {id:'yumurta',p:120,x:1.2,y:4.6,l:'Yumurta Kazanı',req:'mudur'},
 {id:'masa4',p:140,x:zx(3),y:zy(3),l:'Tabure masa',req:'masa3'},
 {id:'ik',p:200,x:12,y:1.1,l:'İK Odası',req:'yumurta'},
 {id:'semaver_iz',p:260,x:6.4,y:1.25,l:'Semaver',req:'ik'},
 {id:'masa5',p:300,x:zx(4),y:zy(4),l:'Tabure masa',req:'masa4'},
 {id:'gevrek',p:380,x:14.5,y:1.25,l:'Gevrek Tezgâhı',req:'semaver_iz'},
 {id:'masa6',p:350,x:zx(5),y:zy(5),l:'Tabure masa',req:'masa5'},
 {id:'firin2',p:520,x:9.4,y:1.25,l:'2. Boyoz Fırını',req:'gevrek'},
 {id:'masa7',p:450,x:zx(6),y:zy(6),l:'Tabure masa',req:'masa6'},
 {id:'masa8',p:560,x:zx(7),y:zy(7),l:'Tabure masa',req:'masa7'}
]:[
 {id:'masa2',p:25,x:zx(1),y:zy(1),l:'Masa'},
 {id:'mudur',p:80,x:4.5,y:1.1,l:'Müdür Odası',req:'masa2'},
 {id:'masa3',p:50,x:zx(2),y:zy(2),l:'Masa',req:'masa2'},
 {id:'kahve',p:120,x:1.2,y:4.8,l:'Kahve Ocağı',req:'mudur'},
 {id:'masa4',p:140,x:zx(3),y:zy(3),l:'Masa',req:'masa3'},
 {id:'ik',p:200,x:15.5,y:1.1,l:'İK Odası',req:'kahve'},
 {id:'simit',p:260,x:1.2,y:7.4,l:'Simit Fırını',req:'ik'},
 {id:'masa5',p:300,x:zx(4),y:zy(4),l:'Masa',req:'masa4'},
 {id:'drive',p:450,x:19.9,y:13.1,l:'Arabaya Servis',req:CITY.drive0?'masa2':'ik',day:CITY.drive0?0:3},
 {id:'masa6',p:350,x:zx(5),y:zy(5),l:'Masa',req:'masa5'},
 {id:'semaver2',p:500,x:1.2,y:10,l:'2. Semaver',req:'simit'},
 {id:'limonata',p:650,x:10.6,y:1.25,l:'Limonata Dolabı',req:'semaver2'},
 {id:'masa7',p:420,x:zx(6),y:zy(6),l:'Masa',req:'masa6'},
 {id:'baklava',p:850,x:13,y:1.25,l:'Baklava Vitrini',req:'limonata'},
 {id:'masa8',p:530,x:zx(7),y:zy(7),l:'Masa',req:'masa7'},
 {id:'lokum',p:1000,x:18.5,y:1.25,l:'Lokum Tezgâhı',req:'baklava'},
 ...[9,10,11,12].map((n,k)=>({id:'masa'+n,p:640+k*110,x:zx(n-1),y:zy(n-1),l:'Masa',req:'masa'+(n-1)}))
]).map(z=>({...z,paid:0,l:NX(z.l)}));
for(const z of ZD)z.fl=regOf(z.x,z.y);for(const t of TB)t.fl=regOf(t.x,t.y);
if(TR&&has('mac')&&!has('arka'))S.un.push('arka');
const done=()=>ZD.filter(z=>has(z.id)).length,complete=()=>done()>=ZD.length;
const zTotal=id=>id===CITY.id?ZD.length:({izmir:13,trabzon:51,ankara:22})[id]||20;
const zDone=id=>id===G.cur?done():(G.c[id].un||[]).length;
const unfinished=()=>Object.keys(G.c).filter(id=>zDone(id)<zTotal(id));
const canExpand=()=>unfinished().length===0;
const cityName=id=>(CITIES.find(c=>c.id===id)||{}).n||id;
const COUNTER=(TR||PV)?{x:-40,y:-40,w:.1,d:.1,cx:-40,cy:-40}:IZ?{x:4.5,y:6.75,w:5,d:.8,cx:7,cy:7.15}:{x:5,y:3,w:3.5,d:1,cx:6.75,cy:3.5};
const DWX=TR?{x:.6,y:8.6,w:.95,d:1.4}:null;
const CASH=(TR||PV)?{x:-40,y:-40}:IZ?{x:7,y:6}:{x:6.75,y:2.3},DW=TR?{x:.6,y:8.6,w:.95,d:1.4}:PV?{x:.6,y:12.4,w:.95,d:1.4}:IZ?{x:12.4,y:3.4,w:1.4,d:.95}:{x:3.1,y:12.9,w:1.4,d:.95},EXIT=TR?{x:10,y:22.2}:IZ?{x:8,y:17.2}:{x:11,y:17.2};
const WT={x:20.7,y:11.7,w:.85,d:2.8},WIN={x:20.05,y:13.1};
const BAR=TR?{x:3.3,y:2.35,w:1.9,d:.6,fx:4.25,fy:3.3}:PV?{x:5.2,y:.4,w:1.8,d:.55,fx:6.1,fy:1.35}:null;
const piles=TR?{kasa:{x:-50,y:-50,v:0},win:{x:-50,y:-50,v:0}}:PV?{kasa:{x:-50,y:-50,v:0},win:{x:-50,y:-50,v:0},sahne:{x:8.4,y:3.3,v:0}}:IZ?{kasa:{x:8.4,y:5.9,v:0},win:{x:-50,y:-50,v:0}}:{kasa:{x:9.3,y:3.5,v:0},win:{x:18.8,y:12.5,v:0}};
TB.forEach(t=>piles['t'+t.i]=t.kind==='slt'?{x:t.x+.55,y:t.y+1.35,v:0}:t.cas?{x:t.x-1.75,y:t.y+.9,v:0}:(TR||PV)?{x:t.x+1.15,y:t.y-1.15,v:0}:{x:t.x+.85,y:t.y-.65,v:0});
const shelf=Object.fromEntries(TYPES.map(t=>[t,0])),wshelf=Object.fromEntries(TYPES.map(t=>[t,0]));
const dw={n:0,t:0};
const player={x:LY.start[0],y:LY.start[1],stack:[],tk:0,face:1,walk:0};
let customers=[],queue=[],cars=[],staff=[],couriers=[],floats=[];
let spawnT=1,carT=4,serveT=0,wserveT=0,saveT=0,officeOpen=null,officeLock=null,closed=false,summaryShown=false,warnT=0,closeT=0;
const products=fl=>[...new Set(STN.filter(s=>stOn(s)&&(!fl||s.fl===fl)).map(s=>s.type))];
const capP=()=>4+2*S.up.cap,spdP=()=>3.3*(1+.13*S.up.spd),kaz=()=>1+.2*S.up.kaz;
const capS=()=>2+S.sup.cap,spdS=()=>2.1*(1+.15*S.sup.spd);
const dwCap=()=>8+4*S.lv.dw,dwInt=()=>1.3*Math.pow(.75,S.lv.dw);
const isTrash=st=>st.length&&st[0]==='kirli';
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const outOf=t=>shelf[t]===0&&S.inv[t]<=0&&STN.every(s=>s.type!==t||!stOn(s)||s.stock===0)&&!staff.some(b=>b.stack.includes(t))&&!player.stack.includes(t)&&!Object.values(mates).some(m=>m.stack.includes(t));

/* ---------- katı nesneler ve yol bulma ---------- */
let solids=[];
function buildSolids(){
  const R=[];
  let a=0;for(const id of ['mudur','ik']){const d=ROOMS[id].door;R.push([a,-.14,d-.55,.14]);if(!has(id))R.push([d-.55,-.14,d+.55,.14]);a=d+.55}R.push([a,-.14,BX,.14]);
  R.push([LY.rx-.14,-4,LY.rx+.14,0]);
  for(const k in ROOMS){const d=ROOMS[k].desk;R.push([d[0],d[1],d[0]+d[2],d[1]+d[3]]);R.push([d[0]-.2,-4,d[0]+d[2]+.2,d[1]])}
  R.push([PC.x,PC.y,PC.x+PC.w,PC.y+PC.d]);
  for(const sh of LY.shelves)R.push([sh[0],-3.95,sh[1],-3.5]);
  if(LY.facade)for(const [a2,b2] of LY.facade)R.push([a2,LY.front-.1,b2,LY.front+.1]);
  for(const s of STN)if(stOn(s))R.push([s.x-.5,s.y-.5,s.x+.5,s.y+.5]);
  R.push([COUNTER.x,COUNTER.y,COUNTER.x+COUNTER.w,COUNTER.y+COUNTER.d]);
  for(const t of TB)if(tableOn(t)){const [hx,hy]=tHalf(t);R.push([t.x-hx,t.y-hy,t.x+hx,t.y+hy])}
  if(LY.wing){const w=LY.wing;let a=0;for(const id of Object.keys(w.doors)){const d=w.doors[id];R.push([w.x-.14,a,w.x+.14,d-.6]);if(!has(id))R.push([w.x-.14,d-.6,w.x+.14,d+.6]);a=d+.6}R.push([w.x-.14,a,w.x+.14,LY.front]);R.push([w.x,w.split-.14,w.x2,w.split+.14])}
  regionSolids(R);
  R.push([DW.x,DW.y,DW.x+DW.w,DW.y+DW.d]);
  if(has('drive'))R.push([WT.x,WT.y,WT.x+WT.w,WT.y+WT.d]);
  if(BAR)R.push([BAR.x,BAR.y,BAR.x+BAR.w,BAR.y+BAR.d]);
  if(LY.stage)R.push([LY.stage.x0,0,LY.stage.x1,LY.stage.d]);
  if(PV)for(const t of TB)if(t.kind==='oda'&&tableOn(t))R.push([t.x+2.45,t.y-.3,t.x+2.95,t.y+.3]);
  if(LY.trees)for(const [x,y] of LY.trees)R.push([x-.25,y-.25,x+.25,y+.25]);
  if(hasD('bitki'))for(const [x,y] of LY.plants)R.push([x-.25,y-.25,x+.25,y+.25]);
  solids=R;buildGrid();
  for(const o of [...staff,...customers,...couriers])o.pk=null;
}
function hitSolid(x,y,r){for(const s of solids)if(x>s[0]-r&&x<s[2]+r&&y>s[1]-r&&y<s[3]+r)return true;return false}
const inBounds=(x,y)=>(x>.28&&x<BX-.28&&y>-3.72&&y<BY+.5)||(y>=BY&&y<BY+3&&x>0&&x<BX)||(TR&&inReg(x,y))||(!!BAS&&has('gizli')&&x>BAS.x0+.28&&x<BAS.x1-.28&&y>.28&&y<BAS.y1-.28);
const GX0=-.5,GY0=-4.5,GR=.5,GW=TR?290:82,GH=56;
let grid=new Uint8Array(GW*GH);
function buildGrid(){for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX0+(i+.5)*GR,y=GY0+(j+.5)*GR;grid[j*GW+i]=(!inBounds(x,y)||hitSolid(x,y,.2))?1:0}}
const cellOf=(x,y)=>[Math.max(0,Math.min(GW-1,Math.floor((x-GX0)/GR))),Math.max(0,Math.min(GH-1,Math.floor((y-GY0)/GR)))];
const cc=(i,j)=>[GX0+(i+.5)*GR,GY0+(j+.5)*GR];
function nearFree(i,j){if(!grid[j*GW+i])return [i,j];for(let r=1;r<6;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<GW&&b<GH&&!grid[b*GW+a])return [a,b]}return [i,j]}
function lineFree(x0,y0,x1,y1){const n=Math.ceil(dist(x0,y0,x1,y1)/.2);for(let k=1;k<n;k++){const [i,j]=cellOf(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n);if(grid[j*GW+i])return false}return true}
function findPath(sx,sy,tx,ty){
  const [si,sj]=nearFree(...cellOf(sx,sy)),[ti,tj]=nearFree(...cellOf(tx,ty));
  const N=GW*GH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),cl=new Uint8Array(N);
  const s=sj*GW+si,t=tj*GW+ti;g[s]=0;const open=[s];
  while(open.length){
    let bi=0,bf=1e9;for(let k=0;k<open.length;k++){const n=open[k],f=g[n]+Math.hypot(n%GW-ti,(n/GW|0)-tj);if(f<bf){bf=f;bi=k}}
    const cur=open.splice(bi,1)[0];if(cur===t)break;if(cl[cur])continue;cl[cur]=1;
    const ci=cur%GW,cj=cur/GW|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=ci+di,b=cj+dj;if(a<0||b<0||a>=GW||b>=GH)continue;const n=b*GW+a;if(grid[n]||cl[n])continue;
      if(di&&dj&&(grid[cj*GW+a]||grid[b*GW+ci]))continue;const ng=g[cur]+(di&&dj?1.414:1);if(ng<g[n]){g[n]=ng;from[n]=cur;open.push(n)}}
  }
  if(from[t]<0&&s!==t)return [[tx,ty]];
  const pts=[];for(let n=t;n!==s&&n>=0;n=from[n])pts.unshift(cc(n%GW,n/GW|0));
  pts.push([tx,ty]);
  const out=[];let px=sx,py=sy,k=0;
  while(k<pts.length){let far=k;for(let m=pts.length-1;m>k;m--)if(lineFree(px,py,pts[m][0],pts[m][1])){far=m;break}out.push(pts[far]);[px,py]=pts[far];k=far+1}
  return out;
}
function setDir(o,dx,dy){const sx=dx-dy,sy=dx+dy;if(Math.abs(sx)>.001)o.face=sx>=0?1:-1;o.back=sy<-.001;o.mvT=.12}
function moveTo(o,tx,ty,sp,dt){const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d<.06)return true;const s=Math.min(d,sp*dt);o.x+=dx/d*s;o.y+=dy/d*s;o.walk=(o.walk||0)+dt*sp*3.4;setDir(o,dx,dy);return false}
function go(o,tx,ty,sp,dt){
  const key=tx.toFixed(2)+','+ty.toFixed(2);
  if(o.pk!==key){o.pk=key;o.path=findPath(o.x,o.y,tx,ty)}
  while(o.path.length){const [wx,wy]=o.path[0];if(moveTo(o,wx,wy,sp,dt)){o.path.shift();if(!o.path.length)return true;continue}return false}
  return dist(o.x,o.y,tx,ty)<.1;
}

/* ---------- görevler ---------- */
const MS_IZ=[
 {t:'Boyoz fırınına yürü, 4 boyoz al',k:'pick',n:4,at:'s1'},
 {t:'Boyozları tezgâha bırak, 3 müşteriye sat',k:'serve',n:3,at:'kasa'},
 {t:'Kaldırımdaki tabakları bulaşık makinesine götür',k:'trash',n:3,at:'dw'},
 {t:'Kaldırıma yeni tabure masa aç',k:'id',id:'masa2'},
 {t:'Müdür Odası\'nı aç',k:'id',id:'mudur'},
 {t:'Bilgisayardan boyoz hamuru sipariş et',k:'order',n:1,at:'pc'},
 {t:'Yumurta Kazanı\'nı aç: boyozun yanına yumurta şart',k:'id',id:'yumurta'},
 {t:'Boyoz fırınını geliştir',k:'mup',n:1,at:'s1pad'},
 {t:'İK Odası\'nı aç',k:'id',id:'ik'},
 {t:'İK\'dan ilk elemanını al',k:'hire',n:1,at:'ik'},
 {t:'Semaveri aç',k:'id',id:'semaver_iz'},
 {t:'Gevrek Tezgâhı\'nı aç',k:'id',id:'gevrek'},
 {t:'40 müşteriye servis yap',k:'serve',n:40},
 {t:'2. Boyoz Fırını\'nı aç',k:'id',id:'firin2'},
 {t:'Bütün tabure masaları aç',k:'id',id:'masa8'},
 {t:'Haritadan yeni bir bölgede şube aç',k:'branch',n:1}
];
const MS_TR=[
 {t:'Çay ocağından 4 çay al',k:'pick',n:4,at:'s1'},
 {t:'Çayları masadaki müşterilere götür',k:'deliver',n:4,at:'table'},
 {t:'Kalkan masanın bardaklarını bulaşığa götür',k:'trash',n:3,at:'dw'},
 {t:'Yeni masa aç',k:'id',id:'masa2'},
 {t:'Müdür Odası\'nı aç',k:'id',id:'mudur'},
 {t:'Bilgisayardan çay sipariş et',k:'order',n:1,at:'pc'},
 {t:'Oralet makinesini aç',k:'id',id:'oralet'},
 {t:'Çay ocağını geliştir',k:'mup',n:1,at:'s1pad'},
 {t:'İK Odası\'nı aç',k:'id',id:'ik'},
 {t:'İK\'dan çaycı al',k:'hire',n:1,at:'ik'},
 {t:'Okey takımlarını al: masalarda okey başlasın',k:'id',id:'okey'},
 {t:'Kahve ocağını aç',k:'id',id:'kahve_tr'},
 {t:'30 masaya hizmet et',k:'serve',n:30},
 {t:'Tost makinesini aç',k:'id',id:'tost'},
 {t:'Bütün iç masaları aç',k:'id',id:'masa12'},
 {t:'Bilardo Salonu\'nu aç',k:'id',id:'bilardo'},
 {t:'Tavla Salonu\'nu aç',k:'id',id:'tavla'},
 {t:'Çay Bahçesi\'ni aç',k:'id',id:'bahce'},
 {t:'Bahçedeki bütün masaları aç',k:'id',id:'masa20'},
 {t:'Arka Salon\'u aç: merdivenler orada',k:'id',id:'arka'},
 {t:'Arka salondan Maç Katı\'nı aç: maç günü kıraathane coşsun',k:'id',id:'mac'},
 {t:'Alt katta Karadeniz Mutfağı\'nı aç',k:'id',id:'mutfak'},
 {t:'Mutfağa hamsi tavası kur',k:'id',id:'m_hamsi'},
 {t:'Akçaabat köfte ızgarasını kur',k:'id',id:'m_kofte'},
 {t:'Üst kattaki terası aç',k:'id',id:'teras'},
 {t:'Terasa fındıklı kek vitrini koy',k:'id',id:'u_kek'},
 {t:'Okey Salonu\'nu aç',k:'id',id:'okeysalon'},
 {t:'Bahçeden sahile in: Sahil\'i aç',k:'id',id:'sahil'},
 {t:'Düğün Salonu\'nu aç',k:'id',id:'dugun'},
 {t:'İskeleyi kur, denize masa koy',k:'id',id:'iskele'},
 {t:'Haritadan yeni bir bölgede şube aç',k:'branch',n:1}
];
const MS_PV=[
 {t:'Rakı dolabından 4 rakı al',k:'pick',n:4,at:'s1'},
 {t:'Rakıları masadaki müşterilere götür',k:'deliver',n:4,at:'table'},
 {t:'Kalkan masanın kadehlerini bulaşığa götür',k:'trash',n:3,at:'dw'},
 {t:'Yeni masa aç',k:'id',id:'masa2'},
 {t:'Müdür Odası\'nı aç',k:'id',id:'mudur'},
 {t:'Bilgisayardan rakı sipariş et',k:'order',n:1,at:'pc'},
 {t:'Meze tezgâhını aç',k:'id',id:'meze'},
 {t:'Rakı dolabını geliştir',k:'mup',n:1,at:'s1pad'},
 {t:'İK Odası\'nı aç',k:'id',id:'ik'},
 {t:'İK\'dan garson al',k:'hire',n:1,at:'ik'},
 {t:'Sahneyi aç: orkestra çalsın',k:'id',id:'sahne'},
 {t:'Çerezliği aç',k:'id',id:'cerez'},
 {t:'30 masaya hizmet et',k:'serve',n:30},
 {t:'Meyve tabağını aç',k:'id',id:'meyve'},
 {t:'Bütün masaları aç',k:'id',id:'masa12'},
 {t:'Locaları aç',k:'id',id:'masa15'},
 {t:'Özel Oda\'yı aç',k:'id',id:'oda1'},
 {t:'VIP Oda\'yı aç',k:'id',id:'oda2'},
 {t:'Haritadan yeni bir bölgede şube aç',k:'branch',n:1}
];
const MS=TR?MS_TR:PV?MS_PV:IZ?MS_IZ:[
 {t:'Semavere yürü, 4 çay al',k:'pick',n:4,at:'s1'},
 {t:'Çayları kasaya bırak, 3 müşteriye servis yap',k:'serve',n:3,at:'kasa'},
 {t:'Kirli bardakları bulaşık makinesine götür',k:'trash',n:3,at:'dw'},
 {t:'Yere para dökerek yeni masa aç',k:'id',id:'masa2'},
 {t:'Müdür Odası\'nı aç',k:'id',id:'mudur'},
 {t:'Müdürün bilgisayarından malzeme sipariş et',k:'order',n:1,at:'pc'},
 {t:'Semaverin yanındaki alandan semaveri geliştir',k:'mup',n:1,at:'s1pad'},
 {t:'Müdürün masasında kendini geliştir',k:'upg',n:1,at:'mudur'},
 {t:'Kahve Ocağı\'nı aç',k:'id',id:'kahve'},
 {t:'İK Odası\'nı aç',k:'id',id:'ik'},
 {t:'İK\'dan ilk elemanını al',k:'hire',n:1,at:'ik'},
 {t:'Bulaşık makinesini geliştir',k:'mup',n:1,at:'dwpad'},
 {t:'Simit Fırını\'nı aç',k:'id',id:'simit'},
 {t:'30 müşteriye servis yap',k:'serve',n:30},
 {t:'3. gün: Arabaya Servis\'i aç',k:'id',id:'drive'},
 {t:'10 arabaya servis yap',k:'car',n:10,at:'win'},
 {t:'Limonata Dolabı\'nı aç',k:'id',id:'limonata'},
 {t:'Baklava Vitrini\'ni aç',k:'id',id:'baklava'},
 {t:'Lokum Tezgâhı\'nı aç',k:'id',id:'lokum'},
 {t:'Bütün masaları aç',k:'id',id:'masa12'},
 {t:'Haritadan yeni bir bölgede şube aç',k:'branch',n:1}
];
MS.forEach(m=>{m.t=NX(m.t);if(m.k==='branch'){m.t='100 müşteriye servis yap';m.k='serve';m.n=100;delete m.at}});
const mission=()=>MS[S.mi]||{t:`${20+5*(S.mi-MS.length)} müşteriye servis yap`,k:'serve',n:20+5*(S.mi-MS.length)};
const reward=()=>15+S.mi*15;
function ev(k,n=1){if(HOST)dqAdd(k,n);const m=mission();if(m.k===k){S.mp+=n;checkMission()}}
function already(m){const sum=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0);
  if(m.k==='upg')return sum(S.up)>0;
  if(m.k==='hire')return sum(S.staff)>0;
  if(m.k==='mup')return m.at==='dwpad'?S.lv.dw>0:m.at==='s1pad'?S.lv[STN[0].id]>0:STN.some(s=>S.lv[s.id]>0);
  if(m.k==='order')return !!S.ordered||S.pend.length>0;
  if(m.k==='branch')return Object.keys(G.c).length>1;
  return false}
function checkMission(){
  const m=mission();
  if((m.k==='id'&&has(m.id))||(m.k!=='id'&&(S.mp>=m.n||already(m)))){const r=reward();S.money+=r;S.mi++;S.mp=0;banner('Görev tamam · +'+r+' ₺');beep(880,.15);setTimeout(()=>beep(1320,.2),100);store();checkMission()}
  hudMission();
}
function hudMission(){const m=mission();$('#misT').innerHTML=`${esc(m.t)} <small>+${reward()} ₺</small>`;$('#misB').style.width=(m.k==='id'?0:Math.min(1,S.mp/m.n)*100)+'%'}

/* ---------- günlük ödül ve günlük görevler (gerçek takvim gününe göre; kıraathane ortak olduğu için ödüller de ortak) ---------- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayNum=s=>{const a=String(s).split('-').map(Number);return Math.round(Date.UTC(a[0],a[1]-1,a[2])/864e5)};
const DR_MUL=[1,1.2,1.5,1.8,2.2,2.6,4];
const drReady=()=>!S.dr||S.dr.d!==today();
const drNext=()=>S.dr&&dayNum(today())-dayNum(S.dr.d)===1?S.dr.n%7+1:1;
const drBase=()=>80+30*S.day+40*done();
const drAmt=n=>Math.round(drBase()*DR_MUL[n-1]/10)*10;
function drClaim(o){if(!drReady())return;const n=drNext(),v=drAmt(n);S.dr={d:today(),n,tot:((S.dr&&S.dr.tot)||0)+1};S.money+=v;
  banner('🎁 Günlük ödül · seri '+n+'. gün · +'+fmt(v)+' ₺',2800);float(o.x,o.y,'+'+fmt(v)+' ₺','#ffe17a');beep(880,.12);setTimeout(()=>beep(1320,.2),110);store();netDirty=true}
const DQ_POOL={
 deliver:{t:n=>n+' ürün servis et',n:[30,50,80]},
 serve:{t:n=>n+' masaya hizmet et',n:[8,14,20]},
 trash:{t:n=>n+' kirli bardak topla',n:[20,35,50]},
 pick:{t:n=>'Ocaklardan '+n+' ürün al',n:[30,50,80]},
 day:{t:n=>n+' iş günü bitir',n:[1,2,3]},
 earn:{t:n=>fmt(n)+' ₺ kazan',n:[1.2,2,3]}
};
const dqText=q=>DQ_POOL[q.k]?DQ_POOL[q.k].t(q.n):'';
function dqEnsure(){const t=today();if(S.dq&&S.dq.d===t)return;
  const ks=Object.keys(DQ_POOL).sort(()=>Math.random()-.5).slice(0,3),inc=Math.max(150,S.lastInc||0);
  S.dq={d:t,q:ks.map((k,i)=>{const n=k==='earn'?Math.max(100,Math.round(inc*DQ_POOL[k].n[i]/50)*50):DQ_POOL[k].n[i];return {k,n,p:0,r:Math.round(drBase()*[.6,.9,1.3][i]/10)*10,c:0}})};
  dqInc=S.ds.inc+S.ds.tip;netDirty=true}
function dqAdd(k,n){if(!S.dq)return;for(const q of S.dq.q)if(q.k===k&&q.p<q.n){q.p=Math.min(q.n,q.p+n);if(q.p>=q.n){banner('⭐ Günlük görev tamam: '+dqText(q)+' · ödülünü al',2600);beep(990,.12)}netDirty=true}}
function dqClaim(i,o){const Q=S.dq&&S.dq.q,q=Q&&Q[i];if(!q||q.c||q.p<q.n)return;q.c=1;S.money+=q.r;float(o.x,o.y,'+'+fmt(q.r)+' ₺','#ffe17a');beep(880,.1);
  if(Q.every(x=>x.c)&&!S.dq.b){S.dq.b=1;const v=Math.round(Q.reduce((a,x)=>a+x.r,0)*.5/10)*10;S.money+=v;setTimeout(()=>banner('🏆 Günün bütün görevleri bitti! Bonus +'+fmt(v)+' ₺',3000),500)}
  store();netDirty=true}
let dqInc=-1,dailyAcc=1,dailyKey='';
function dailyTick(dt){dailyAcc+=dt;if(dailyAcc<1)return;dailyAcc=0;
  if(HOST){dqEnsure();const v=S.ds.inc+S.ds.tip;if(dqInc<0)dqInc=v;if(v<dqInc)dqInc=0;if(v>dqInc){dqAdd('earn',v-dqInc);dqInc=v}}
  const n=(drReady()?1:0)+((S.dq&&S.dq.q)||[]).filter(q=>!q.c&&q.p>=q.n).length,k=n+'|'+S.mi+'|'+((S.dq&&S.dq.q)||[]).map(q=>q.p+':'+q.c).join();
  if(k!==dailyKey){dailyKey=k;const b=$('#tasksBtn');b.classList.toggle('gift',n>0);$('#tasksN').textContent=n>0?'🎁':(S.mi>=MS.length?'✔':S.mi+1);if(officeOpen==='gorev')openTasks(true)}}
const credit=o=>{const n=o===player?ME.name:o.name,b=S.ds.by||(S.ds.by={});b[n]=(b[n]||0)+1};
function dailyHTML(){const n=drNext(),rdy=drReady(),cur=rdy?n:(S.dr?S.dr.n:0);
  let h=`<h3>GÜNLÜK ÖDÜL</h3><div class="drs">${DR_MUL.map((m,i)=>{const d=i+1,got=rdy?d<n:d<=cur;return `<div class="${got?'got':''}${rdy&&d===n?' now':''}"><small>${d}. gün</small><b>${got?'✔':d===7?'🎁':'₺'}</b><small>${fmt(drAmt(d))}</small></div>`}).join('')}</div>
   <div class="row ${rdy?'ok':''}"><div><b>${rdy?'Bugünün ödülü hazır':'Bugünün ödülü alındı'}</b><span>${rdy?'Her gün gir, seri büyüsün. 7. gün büyük ödül!':'Yarın yine gel: seri '+(cur%7+1)+'. güne çıkar. Bir gün atlarsan seri baştan başlar.'}</span></div><button data-dr="1" ${rdy?'':'disabled'}>${rdy?'+'+fmt(drAmt(n))+' ₺':'Alındı'}</button></div>`;
  const Q=(S.dq&&S.dq.q)||[];
  if(Q.length)h+=`<h3>GÜNLÜK GÖREVLER</h3>`+Q.map((q,i)=>`<div class="row ${q.c?'':q.p>=q.n?'ok':''}"><div><b>${esc(dqText(q))}</b><span>${q.c?'Tamamlandı':Math.min(q.p,q.n)+' / '+q.n}</span><div class="dqb"><i style="width:${Math.min(100,q.p/q.n*100)}%"></i></div></div><button data-dq="${i}" ${q.c||q.p<q.n?'disabled':''}>${q.c?'✔':'+'+fmt(q.r)+' ₺'}</button></div>`).join('')+`<p class="sub" style="margin:2px 0 0">Üçünü de bitirene bonus ödül var. Görevler her gece yenilenir.</p>`;
  return h}
$('#card').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||officeOpen!=='gorev')return;
  if(b.dataset.dr){if(HOST)drClaim(player);else sendCmd({k:'daily'});b.disabled=true;buzz(20);setTimeout(()=>officeOpen==='gorev'&&openTasks(true),HOST?50:700)}
  else if(b.dataset.dq){if(HOST)dqClaim(+b.dataset.dq,player);else sendCmd({k:'dq',i:+b.dataset.dq});b.disabled=true;buzz(15);setTimeout(()=>officeOpen==='gorev'&&openTasks(true),HOST?50:700)}});

/* ---------- arayüz ---------- */
let bannerT;function banner(t,ms=1800){if(HOST&&fxB.length<8&&Object.keys(mates).length)fxB.push([t,ms]);const b=$('#banner');b.textContent=t;b.hidden=false;b.style.animation='none';void b.offsetWidth;b.style.animation='';clearTimeout(bannerT);bannerT=setTimeout(()=>b.hidden=true,ms)}
let toastT;function toast(t,ms=1800){const b=$('#toast');b.textContent=t;b.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>b.hidden=true,ms)}
/* küçük parçacıklar: para toplanınca altın, yeni bölüm açılınca konfeti */
let sparks=[];
function burst(x,y,n,cols,pw=1){if(sparks.length>220)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(1.2+Math.random()*2.2)*pw;sparks.push({x,y,z:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:3+Math.random()*3.5*pw,life:1,c:cols[i%cols.length],r:Math.random()*6.283,w:3+Math.random()*3})}}
function fxFor(x,y,t){t=String(t);if(/açıldı!$|geliştirildi|Sv\.\d+$/.test(t))burst(x,y,30,['#ffd34d','#ff6a5a','#5ac8ff','#7be07a','#ffffff'],1.3);else if(t[0]==='+')burst(x,y,7,['#ffd34d','#ffe9a0','#e8a020'],.8)}
function sparkTick(dt){for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=11*dt;p.r+=dt*9;if(p.z<0){p.z=0;p.vz*=-.35;p.vx*=.6;p.vy*=.6}p.life-=dt*.75}sparks=sparks.filter(p=>p.life>0)}
function drawSparks(){for(const p of sparks){const q=P(p.x,p.y,p.z);ctx.save();ctx.globalAlpha=Math.min(1,p.life*2.2);ctx.translate(q[0],q[1]);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.w/3,p.w,p.w*.66);ctx.restore()}}
function float(x,y,t,c='#9eff7a'){floats.push({x,y,t,c,life:1});fxFor(x,y,t);if(HOST&&fxF.length<40&&Object.keys(mates).length)fxF.push([Math.round(x*100)/100,Math.round(y*100)/100,t,c])}
let lastHud='';function hudTop(){const k=S.money+'|'+S.rating.toFixed(1)+'|'+done();if(k===lastHud)return;lastHud=k;if(TR){const e=$('#klv');if(e){const l=kLevel();e.innerHTML='<b>★ Sv.'+l+'</b><br>'+esc(LVN[l-1])}}$('#money').textContent=fmt(S.money)+' ₺';$('#star').textContent='★ '+S.rating.toFixed(1);
  const c=complete();$('#mapLk').textContent=c||Object.keys(G.c).length>1?'':done()+'/'+ZD.length;$('#mapBtn').classList.toggle('ready',canExpand())}
const fmt=n=>n>=10000?(n/1000).toFixed(1)+'K':String(Math.floor(n));
const pips=l=>`<div class="pips">${'●'.repeat(l)}${'○'.repeat(5-l)}</div>`;
const cost=(b,l,e=1.6)=>Math.round(b*Math.pow(l+1,e));

function openOffice(kind){
  officeOpen=kind;let h='';
  if(kind==='mudur'){
    h=`<h2>Müdür Odası</h2><p class="sub">Kendini geliştir · sipariş için yandaki bilgisayara git</p>`+[
      ['spd','Hız','Daha hızlı yürürsün',40],['cap','Taşıma kapasitesi','Bir seferde +2 ürün taşırsın',50],['kaz','Fiyatlar','Her satıştan %20 daha fazla kazanırsın',80]
    ].map(([k,n,d,b])=>{const l=S.up[k],c=cost(b,l,1.7);return `<div class="row"><div><b>${n}</b><span>${d}</span>${pips(l)}</div><button data-up="${k}" data-c="${c}" ${l>=5||S.money<c?'disabled':''}>${l>=5?'Tam':c+' ₺'}</button></div>`}).join('')+
      `<h2 style="margin-top:16px;font-size:22px">Dekorasyon</h2><p class="sub">Her parça bahşişleri %10 artırır, puanı daha hızlı yükseltir</p>`+DECOR.map(o=>`<div class="row"><div><b>${o.n}</b><span>${o.d}</span></div><button data-dec="${o.id}" data-c="${o.c}" ${hasD(o.id)||S.money<o.c?'disabled':''}>${hasD(o.id)?'Var':o.c+' ₺'}</button></div>`).join('');
  }else if(kind==='ik'){
    const R=LY.ts?[PV?['barista','Barista','Rakı ve mezeyi hazırlayıp masalara götürür',6,l=>cost(120,l,1.5)]:['barista',TR?'Çaycı (zemin kat)':'Çaycı','Ocaktan çay alıp masalara götürür',6,l=>cost(120,l,1.5)]]:[['kasiyer','Kasiyer','Kasada durur, sen yokken servis yapar',1,()=>150],
      ['barista','Barista','Makinelerden ürünü alıp kasaya taşır',4,l=>cost(120,l,1.5)]];R.push(
      ['garson','Garson',PV?'Masaları toplar, kadehleri bulaşığa götürür':'Masaları toplar, bardakları makineye götürür',3,l=>cost(100,l,1.5)]);
    if(TR)for(const r of REGL)if(has(r.z))R.push(['b_'+r.id,r.bn,r.bd,r.bmax,l=>cost(150,l,1.5)],['g_'+r.id,r.n+' komisi','Bu kattaki masaları toplar, bulaşığa götürür',r.gmax,l=>cost(120,l,1.5)]);
    if(PV)R.push(['kons','Kons','Masalara gider, müşterilerle dans eder: o masa daha çok harcar',4,l=>cost(250,l,1.6)]);
    if(has('drive'))R.push(['pencere','Pencere görevlisi','Arabalara servis yapar',1,()=>250]);
    h=`<h2>İK Odası</h2><p class="sub">Eleman al ve geliştir</p>`+R.map(([k,n,d,max,cf])=>{const l=S.staff[k],c=cf(l);return `<div class="row"><div><b>${n} ${max>1?`(${l}/${max})`:''}</b><span>${d}</span></div><button data-hire="${k}" data-c="${c}" ${l>=max||S.money<c?'disabled':''}>${l>=max?(max>1?'Tam':'Var'):c+' ₺'}</button></div>`}).join('')+
      [['spd','Eleman hızı','Tüm elemanlar daha hızlı yürür',80],['cap','Eleman kapasitesi','Elemanlar +1 ürün taşır',100]].map(([k,n,d,b])=>{const l=S.sup[k],c=cost(b,l);return `<div class="row"><div><b>${n}</b><span>${d}</span>${pips(l)}</div><button data-sup="${k}" data-c="${c}" ${l>=5||S.money<c?'disabled':''}>${l>=5?'Tam':c+' ₺'}</button></div>`}).join('');
  }else if(kind==='kupon'){h=kuponHTML()
  }else{
    const ct=CT(),seg=(k,opts,cur)=>`<span class="seg">${opts.map(([v,l])=>`<button data-ct="${k}" data-v="${v}" class="${String(cur)===String(v)?'on':''}">${l}</button>`).join('')}</span>`;
    h=`<h2>Ayarlar</h2><p class="sub">${esc(nm())} · ${esc(CITY.n)} · sürüm 1.0</p>
      <h3>KONTROLLER</h3>
      <div class="row"><div><b>Hareket butonu</b><span>${ct.fixed?'Ekranda sabit durur, ona dokunup sürükle':'Ekranın neresine basarsan orada çıkar'}</span></div>${seg('fixed',[['false','Serbest'],['true','Sabit']],ct.fixed)}</div>
      ${ct.fixed?`<div class="row"><div><b>Butonun yeri</b></div>${seg('side',[['left','Sol'],['center','Orta'],['right','Sağ']],ct.side)}</div>`:''}
      <div class="row"><div><b>Buton boyutu</b></div>${seg('size',[['0.8','Küçük'],['1','Orta'],['1.25','Büyük']],ct.size)}</div>
      <div class="row"><div><b>Titreşim</b><span>Para toplarken ve servis yaparken</span></div><button id="vib">${G.noVib?'Kapalı':'Açık'}</button></div>
      <div class="row"><div><b>Ses</b><span>Efekt sesleri</span></div><button id="mute">${G.mute?'Kapalı':'Açık'}</button></div>
      ${TR?`<div class="row"><div><b>Kolbastı müziği</b><span>${kbName?'Seçili: '+esc(kbName):'Telefonundaki bir şarkıyı seç, maç kazanılınca o çalsın. Dosya sadece bu cihazda kalır.'}</span></div><span style="display:flex;gap:6px"><button id="kbPick">Seç</button>${kbName?'<button id="kbDel" style="background:#b8361a;min-width:0">Sil</button>':''}</span></div><input type="file" id="kbFile" accept="audio/*" hidden>`:''}
      ${PV?`<div class="row"><div><b>Pavyon müziği</b><span>${pvmName?'Çalıyor: '+esc(pvmName):'Şu an pavyonun kendi havası çalıyor. İstersen telefonundan başka bir şarkı seç, sadece bu cihazda kalır.'}</span></div><span style="display:flex;gap:6px"><button id="pvmPick">Seç</button>${pvmName?'<button id="pvmDel" style="background:#b8361a;min-width:0">Sil</button>':''}</span></div><input type="file" id="pvmFile" accept="audio/*" hidden>`:''}
      <h3>KAFE</h3>
      <div class="row" style="display:block"><b>${esc(CITY.n)} şubesinin adı</b><span style="font-size:13px;opacity:.75;display:block">Her şubeye ayrı isim verebilirsin</span><div class="name"><input id="nm" maxlength="20" value="${esc(nm())}" aria-label="Şubenin adı"><button class="btn" id="nmSave">Kaydet</button></div></div>
      <div class="row"><div><b>Gizlilik ve destek</b><span>Sorular ve gizlilik politikası</span></div><span style="display:flex;gap:6px"><a class="btn" style="display:grid;place-items:center;text-decoration:none;min-width:0" href="https://ortakkafe.vercel.app/destek" target="_blank" rel="noopener">Destek</a><a class="btn" style="display:grid;place-items:center;text-decoration:none;min-width:0;background:#6a3a1c" href="https://ortakkafe.vercel.app/privacy" target="_blank" rel="noopener">Gizlilik</a></span></div>
      <h3>DİĞER</h3>
      <div class="row"><div><b>Baştan başla</b><span>Kıraathanedeki bütün ilerleme herkes için silinir</span></div><button id="reset">Sıfırla</button></div>`;
  }
  $('#card').innerHTML='<button class="x" id="close" aria-label="Kapat">✕</button>'+h+`<button class="close" id="close">Kapat</button>`;$('#sheet').hidden=false;$('#card').scrollTop=0;
}
function closeOffice(){officeOpen=null;$('#sheet').hidden=true}
function order(t,free){const p=PR[t].pack;if(!free){if(S.money<p.c)return false;S.money-=p.c;S.ds.exp+=p.c;S.pend.push(t);S.ordered=1}spawnCourier(t);return true}
$('#card').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;actx();
  if(b.id==='close')return closeOffice();
  if(b.dataset.kp){const [g,v]=b.dataset.kp.split(':');kpSel[g]=kpSel[g]===v?null:v;beep(700,.05);openOffice('kupon');$('#card').scrollTop=0;return}
  if(b.dataset.kpst){kpSel.st=+b.dataset.kpst;beep(700,.05);openOffice('kupon');return}
  if(b.dataset.kpgo){if(S.kp||!kpOpen()||!kpValid())return;if(!HOST){sendCmd({k:'kp',r:kpSel.r,g:kpSel.g,st:kpSel.st});beep(990,.1);toast('🎟️ Kupon oynandı, iyi şanslar!');closeOffice();return}S.money-=kpSel.st;S.kp={r:kpSel.r,g:kpSel.g,st:kpSel.st,odd:kpOdd(kpSel)};kpSel={r:null,g:null,st:kpSel.st};beep(990,.1);buzz(20);toast('🎟️ Kupon oynandı, iyi şanslar!');store();openOffice('kupon');return}
  if(b.dataset.ct){const ct=CT(),k=b.dataset.ct,v=b.dataset.v;ct[k]=k==='fixed'?v==='true':k==='size'?+v:v;G.ctrl=ct;store();beep(700,.05);openOffice('ayar');return}
  if(b.id==='vib'){G.noVib=!G.noVib;store();b.textContent=G.noVib?'Kapalı':'Açık';buzz(30);return}
  if(b.id==='pvmPick'){$('#pvmFile').click();return}
  if(b.id==='pvmDel'){pvmDel();return}
  if(b.id==='kbPick'){$('#kbFile').click();return}
  if(b.id==='kbDel'){kbDel();return}
  if(b.id==='mute'){G.mute=!G.mute;store();b.textContent=G.mute?'Kapalı':'Açık';$('#snd').textContent='Ses: '+(G.mute?'Kapalı':'Açık');return}
  if(b.id==='nmSave'){if(!HOST){sendCmd({k:'name',v:$('#nm').value.trim().slice(0,20)});toast('Kıraathanenin adı değişti');closeOffice();return}const v=$('#nm').value.trim().slice(0,20);S.name=v||'Lale Kahvesi';document.title=nm();$('#tName').textContent=nm();store();toast(CITY.n+' şubesinin adı: '+nm());openOffice('ayar');return}
  if(b.id==='reset'){if(!ONL.mine||!HOST){toast(ONL.mine?'Sıfırlamak için kıraathaneye ilk giren sen ol: listeye dönüp tekrar gir':'Sıfırlamayı yalnızca kıraathanenin sahibi yapabilir',3200);return}
    if(b.dataset.sure){leaving=true;try{localStorage.setItem(GKEY,JSON.stringify({name:'Lale Kahvesi',cur:ONL.shop,money:0,rev:(G.rev||0)+5,c:{[ONL.shop]:fresh()}}))}catch(e){}NET.send({t:'bye',id:ME.id,host:1});const p=window.__cloudNow&&window.__cloudNow();Promise.resolve(p).finally(()=>location.reload())}else{b.dataset.sure=1;b.textContent='Emin misin?'}return}
  if(b.dataset.up||b.dataset.hire||b.dataset.sup||b.dataset.dec){const k=b.dataset.up?'up':b.dataset.hire?'hire':b.dataset.sup?'sup':'dec',c0=+b.dataset.c;if(S.money<c0)return;
    if(!HOST){sendCmd({k,v:b.dataset[k],c:c0});beep(990,.12);buzz(15);b.disabled=true;toast(k==='hire'?'Eleman alındı':'Satın alındı');setTimeout(()=>{if(officeOpen)openOffice(officeOpen)},500);return}
    cardBuy(k,b.dataset[k],c0);openOffice(officeOpen);return}
  const c=+b.dataset.c;if(S.money<c)return;
  if(b.dataset.up){S.up[b.dataset.up]++;S.money-=c;ev('upg')}
  else if(b.dataset.hire){S.staff[b.dataset.hire]++;S.money-=c;syncStaff();ev('hire');toast('Yeni eleman işe başladı')}
  else if(b.dataset.sup){S.sup[b.dataset.sup]++;S.money-=c}
  else if(b.dataset.dec){S.decor=S.decor||[];if(hasD(b.dataset.dec))return;S.decor.push(b.dataset.dec);S.money-=c;buildSolids();banner(DECOR.find(o=>o.id===b.dataset.dec).n+' yerleşti!')}
  else return;
  beep(990,.12);buzz(15);store();openOffice(officeOpen);
});
$('#card').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='nm')$('#nmSave').click()});
$('#gear').addEventListener('click',()=>{actx();openOffice('ayar')});
function openTasks(keep){officeOpen='gorev';const y0=$('#card').scrollTop;const rows=MS.map((m,i)=>{const st=i<S.mi?'done':i===S.mi?'cur':'';const r=15+i*15;return `<div class="mrow ${st}"><span>${i<S.mi?'✔':i===S.mi?'▶':i+1}</span><b>${esc(m.t)}</b><span>+${r} ₺</span></div>`}).join('');
  const cm=mission();$('#card').innerHTML=`<button class="x" id="close" aria-label="Kapat">✕</button><h2>Görevler</h2>${dailyHTML()}<h3>KIRAATHANE GÖREVLERİ</h3><p class="sub">${Math.min(S.mi,MS.length)}/${MS.length} tamamlandı${S.mi===0||mission().k==='id'?'':` · şu anki: ${Math.min(S.mp,cm.n)}/${cm.n}`}</p>${rows}<button class="close" id="close">Kapat</button>`;$('#sheet').hidden=false;
  $('#card').scrollTop=keep?y0:0}
$('#tasksBtn').addEventListener('click',()=>{actx();openTasks()});$('#mis').addEventListener('click',()=>{actx();openTasks()});

/* ---------- bilgisayar: tam ekran market ---------- */
const cart={};let pcOpen=false;
/* ---------- yeraltı kumarhanesi ---------- */
let casOpen=false,casG='slot',casPick=null,casBusy=false,casBet=100;
function drawBasFloor(){const B=BAS;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0b0608';ctx.fillRect(0,0,cv.width,cv.height);ctx.restore();
  for(let x=B.x0;x<B.x1;x++)for(let y=0;y<B.y1;y++){rect(x,y,1,1,(x+y)%2?'#3a0f18':'#330d15');if((x*3+y*5)%7===0)dia(P(x+.5,y+.5),5,'#e8b04a33')}
  box(B.x0-.35,-.35,B.x1-B.x0+.7,.35,2.8,'#2a1418');box(B.x0-.35,0,.35,B.y1,2.8,'#2a1418');
  poly([P(B.x0,0,2.3),P(B.x1,0,2.3),P(B.x1,0,2.4),P(B.x0,0,2.4)],'#e8b04a');poly([P(B.x0,0,2.3),P(B.x0,B.y1,2.3),P(B.x0,B.y1,2.4),P(B.x0,0,2.4)],'#e8b04a');
  for(let x=B.x0+.5;x<B.x1;x+=1){const a=P(x,0,.2),b=P(x,0,2.2);line(a[0],a[1],b[0],b[1],'#ffffff10',1)}
  const n=P((B.x0+B.x1)/2-1.5,0,1.95);ctx.save();ctx.shadowColor='#ff2050';ctx.shadowBlur=18;text('♠ YERALTI ♦',n[0],n[1],26,(T*1.3|0)%7===0?'#ff9aa8':'#ff4d6d');ctx.restore();
  const s2=P(B.x0,6.5,1.7);ctx.save();ctx.shadowColor='#4dd2ff';ctx.shadowBlur=14;text('RULET · BARBUT',s2[0],s2[1],14,'#8fe3ff');ctx.restore()}
function basWalls(L){const B=BAS;for(let y=0;y<B.y1;y+=.5)L.push([B.x1+y+.25,()=>{box(B.x1-.14,y,.28,.5,WALLH,'#2a1418');rect(B.x1-.14,y,.28,.5,'#e8b04a',WALLH)}]);
  for(let x=B.x0;x<B.x1;x+=.5)L.push([x+B.y1+.25,()=>{box(x,B.y1-.14,.5,.28,WALLH,'#2a1418');rect(x,B.y1-.14,.5,.28,'#e8b04a',WALLH)}]);
  L.push([B.up[0]+B.up[1]-1,()=>{for(let i=0;i<6;i++)box(B.x0+.05,B.y1-.4-i*.32,1,.32,.1+i*.3,i%2?'#5a3a2a':'#6a4a32');const p=P(B.up[0],B.up[1],1.2);text('⬆ Yukarı',p[0],p[1],13,'#ffe9b0','#2a0810')}]);
  const [px,py]=BAS.pslot;L.push([px+py+.3,()=>drawSlot(px,py,true,casOpen&&casG==='slot'&&casBusy)]);
  for(const t of TB)if(t.cas&&tableOn(t)){if(t.kind==='rul'){const o={x:t.x+1.6,y:t.y,face:-1,walk:0};L.push([o.x+o.y,()=>person(o,'#1a1a1a','#d9a273','#2a1a10',{tie:'#b8261a',leg:'#1a1a1a'})])}
    if(t.kind==='brb'){const o={x:t.x,y:t.y-1.2,face:1,walk:0};L.push([o.x+o.y,()=>person(o,'#1a1a1a','#f2c9a0','#111',{tie:'#b8261a',leg:'#1a1a1a'})])}}}
function teleport([x,y],msg){player.x=x;player.y=y;player.path=[];const p=P(x,y);cam.x=p[0];cam.y=p[1];fadeT=.6;toast(msg);beep(330,.25,'triangle',.05,200);buzz(20)}
let fadeT=0,casSpT=2;
function drawHatch(m){const x=m.x,y=m.y;rect(x-.6,y-.55,1.2,1.1,'#1a0d08');for(let i=0;i<4;i++)rect(x-.5,y-.45+i*.25,1,.12,shade('#5a3a2a',1-i*.18));
  box(x-.65,y-.6,1.3,.12,.5,'#6a3a1c');const g=P(x,y,.1);ctx.fillStyle='#ff2050'+(((T*2)|0)%2?'55':'33');ctx.beginPath();ctx.ellipse(g[0],g[1],26,13,0,0,7);ctx.fill();}
function openCas(g){casG=g||'slot';casPick=casG==='rulet'?null:casPick;casMsg='';casOpen=true;$('#cas').hidden=false;$('#casIn').value=casBet;$('#casT').textContent={slot:'🎰 Kollu makine',rulet:'🎡 Rulet masası',zar:'🎲 Barbut masası'}[casG];renderCas();beep(520,.08)}
function closeCas(){if(casBusy)return;casOpen=false;$('#cas').hidden=true;store()}
const SYM=[['☕',6],['🥯',5],['🍋',4],['⚽',3],['🫖',2],['61',1]],P3={'☕':5,'🥯':8,'🍋':12,'⚽':25,'🫖':50,'61':200};
const symPick=()=>{let r=Math.random()*21;for(const [s2,w] of SYM){if((r-=w)<0)return s2}return '☕'};
const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];const rCol=n=>n===0?'yeşil':RED.includes(n)?'kırmızı':'siyah';const rBg=n=>n===0?'#1f8a4a':RED.includes(n)?'#c8202f':'#151515';
let casLast={slot:['61','61','61'],rulet:null,zar:null},casMsg='';
function renderCas(){$('#casM').textContent=fmt(S.money)+' ₺';document.querySelectorAll('[data-cg]').forEach(b=>b.classList.toggle('on',b.dataset.cg===casG));
  let h='';
  if(casG==='slot'){h=`<div class="reels">${casLast.slot.map(x=>`<div class="reel">${x}</div>`).join('')}</div><div class="res" id="casR">${casMsg}</div><div class="small">Üçü aynı: ☕×5 · 🥯×8 · 🍋×12 · ⚽×25 · 🫖×50 · <b>61×200</b><br>İkisi aynı: paran geri</div>`;casPick='spin'}
  else if(casG==='rulet'){const n=casLast.rulet;h=`<div class="ball" style="background:${n==null?'#3a2a1a':rBg(n)}">${n==null?'?':n}</div><div class="res" id="casR">${casMsg}</div><div class="opts">${[['kırmızı','#c8202f','×2'],['siyah','#151515','×2'],['yeşil','#1f8a4a','×36']].map(([k,c,x])=>`<button data-cp="${k}" style="background:${c}" class="${casPick===k?'on':''}">${k[0].toUpperCase()+k.slice(1)} ${x}</button>`).join('')}</div>`}
  else{const z=casLast.zar;h=`<div class="dice"><div><div class="small">SEN</div><div style="display:flex;gap:6px"><div class="die">${z?z[0]:'⚀'}</div><div class="die">${z?z[1]:'⚀'}</div></div></div><b style="font-size:22px">vs</b><div><div class="small">MEKÂN</div><div style="display:flex;gap:6px"><div class="die">${z?z[2]:'⚀'}</div><div class="die">${z?z[3]:'⚀'}</div></div></div></div><div class="res" id="casR">${casMsg}</div><div class="small">Toplamın yüksekse ×1,9 · Eşitse paran geri</div>`;casPick='zar'}
  $('#casF').innerHTML=h;
  const b=casBet,ok=b>=10&&b<=S.money&&casPick&&!casBusy;$('#casGo').disabled=!ok;
  $('#casInfo').textContent=b<10?'En az 10 ₺ yatırabilirsin':b>S.money?'Kasada '+fmt(S.money)+' ₺ var':casG==='rulet'&&!casPick?'Bir renk seç':'Kasadan '+fmt(b)+' ₺ çıkar'}
function casPay(win,msg,col){casBusy=false;if(win>0){S.money+=win;beep(880,.12);setTimeout(()=>beep(1320,.2),110);buzz(30)}else beep(200,.25,'sawtooth',.05,120);casMsg=`<span style="color:${col}">${msg}</span>`;store();renderCas()}
function casPlay(){const b=casBet;if(casBusy||b<10||b>S.money)return;if(casG==='rulet'&&!['kırmızı','siyah','yeşil'].includes(casPick))return;
  S.money-=b;casBusy=true;casMsg='';renderCas();let k=0;
  if(casG==='slot'){const fin=[symPick(),symPick(),symPick()],R=document.querySelectorAll('.reel');
    const iv=setInterval(()=>{k++;R.forEach((r,i)=>{if(k<8+i*5)r.textContent=symPick();else r.textContent=fin[i]});beep(600+k*15,.03,'square',.03);if(k>=18){clearInterval(iv);casLast.slot=fin;const [a,b2,c]=fin;
      if(a===b2&&b2===c){const w=b*P3[a];casPay(w,(a==='61'?'💥 61 JACKPOT! ':'Üçlü! ')+'+'+fmt(w)+' ₺','#ffd34d');if(a==='61')banner('61 JACKPOT! +'+fmt(w)+' ₺',3000)}
      else if(a===b2||b2===c||a===c)casPay(b,'İkili, paran geri','#cfe6f0');else casPay(0,'Olmadı…','#ff8a7a')}},80)}
  else if(casG==='rulet'){const n=Math.random()*37|0,bl=document.querySelector('.ball');
    const iv=setInterval(()=>{k++;const m=k<22?Math.random()*37|0:n;bl.textContent=m;bl.style.background=rBg(m);if(k%2)beep(900,.02,'square',.025);if(k>=22){clearInterval(iv);casLast.rulet=n;const c=rCol(n);
      if(c===casPick){const w=b*(c==='yeşil'?36:2);casPay(w,n+' '+c+'! +'+fmt(w)+' ₺','#ffd34d')}else casPay(0,n+' '+c+', kaybettin','#ff8a7a')}},70+k)}
  else{const d=()=>1+(Math.random()*6|0),F='⚀⚁⚂⚃⚄⚅',z=[d(),d(),d(),d()],D=document.querySelectorAll('.die');
    const iv=setInterval(()=>{k++;D.forEach(e=>e.textContent=F[Math.random()*6|0]);beep(300+Math.random()*200,.03,'square',.03);if(k>=14){clearInterval(iv);casLast.zar=z.map(v=>F[v-1]);const me=z[0]+z[1],ev2=z[2]+z[3];
      if(me>ev2){const w=Math.round(b*1.9);casPay(w,me+' - '+ev2+' kazandın! +'+fmt(w)+' ₺','#ffd34d')}else if(me===ev2)casPay(b,me+' - '+ev2+' berabere, paran geri','#cfe6f0');else casPay(0,me+' - '+ev2+' mekân kazandı','#ff8a7a')}},80)}}
$('#cas').addEventListener('click',e=>{actx();const b=e.target.closest('button');if(!b)return;
  if(b.id==='casX'){closeCas();return}
  if(b.dataset.cg){if(casBusy)return;casG=b.dataset.cg;casPick=null;casMsg='';beep(700,.04);renderCas();return}
  if(b.dataset.cp){casPick=b.dataset.cp;beep(700,.04);renderCas();return}
  if(b.dataset.cq){casBet=b.dataset.cq==='half'?Math.floor(S.money/2):+b.dataset.cq;$('#casIn').value=casBet;renderCas();return}
  if(b.id==='casGo')casPlay()});
$('#casIn').addEventListener('input',e=>{casBet=Math.max(0,Math.floor(+e.target.value||0));renderCas()});
$('#casIn').addEventListener('keydown',e=>e.stopPropagation());
function openPC(){pcOpen=true;$('#pc').hidden=false;renderPC();beep(880,.06,'sine')}
function closePC(){pcOpen=false;$('#pc').hidden=true}
function renderPC(){
  const on=products();
  $('#pcMoney').textContent=fmt(S.money)+' ₺';
  $('#pcGrid').innerHTML=LY.prods.map(t=>{const p=PR[t],k=p.pack,ok=on.includes(t),q=cart[t]||0,pend=S.pend.filter(x=>x===t).length,low=S.inv[t]<k.n*.3;
    return `<div class="prod ${ok?'':'lock'}"><svg viewBox="0 0 100 70">${ICON[t]}</svg><b>${k.l}</b><span>${k.n} ${k.u} · <b style="display:inline">${k.c} ₺</b></span>
      <span class="stk ${ok&&low?'low':''}">${ok?`Depoda: ${S.inv[t]} ${k.u}${pend?` · ${pend} yolda`:''}`:'Önce makineyi aç'}</span>
      ${ok?`<div class="step"><button data-m="${t}" aria-label="Azalt">−</button><output>${q}</output><button data-p="${t}" aria-label="Artır">+</button></div>`:''}</div>`}).join('');
  const tot=TYPES.reduce((a,t)=>a+(cart[t]||0)*PR[t].pack.c,0),n=TYPES.reduce((a,t)=>a+(cart[t]||0),0);
  $('#pcCart').innerHTML=n?`${n} paket · <b>${tot} ₺</b>${tot>S.money?' <span style="color:#c0392b">· para yetmiyor</span>':''}`:'Sepet boş';
  $('#pcBuy').disabled=!n||tot>S.money;
  const lowT=on.slice().sort((a,b)=>S.inv[a]/PR[a].pack.n-S.inv[b]/PR[b].pack.n)[0];
  $('#pcAuto').innerHTML=(S.adDay!==S.day&&lowT?`<div class="autorow" style="background:#ece4ff"><span><b>Bedava ${PR[lowT].pack.l.toLowerCase()}</b> · günde bir kez, kısa reklam karşılığı</span><button class="btn adbtn" id="adPack" data-t="${lowT}">▶ İzle</button></div>`:'')+`<div class="autorow"><span><b>Otomatik sipariş</b> · stok azalınca kendiliğinden sipariş verir</span>`+(S.auto?'<b style="color:#2d7a2f">Açık</b>':`<button class="btn" id="autoBuy" ${S.money<300?'disabled':''}>300 ₺</button>`)+'</div>';
}
$('#pc').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;actx();
  if(b.id==='pcX')return closePC();
  if(b.dataset.p){cart[b.dataset.p]=(cart[b.dataset.p]||0)+1;beep(700,.04)}
  else if(b.dataset.m){cart[b.dataset.m]=Math.max(0,(cart[b.dataset.m]||0)-1);beep(500,.04)}
  else if(b.id==='pcBuy'){const tot=TYPES.reduce((a,t)=>a+(cart[t]||0)*PR[t].pack.c,0);if(tot>S.money)return;if(!HOST){sendCmd({k:'buy',cart:{...cart}});for(const t of TYPES)cart[t]=0;beep(990,.12);toast('Sipariş verildi, kurye yolda');renderPC();return}for(const t of TYPES)for(let i=0;i<(cart[t]||0);i++)order(t);for(const t of TYPES)cart[t]=0;ev('order');beep(990,.12);toast('Sipariş verildi, kurye yolda');store()}
  else if(b.id==='adPack'){const t=b.dataset.t;showAd('Bedava '+PR[t].pack.l,()=>{adReward({k:'adpack',t});toast('Bedava paket yolda')});return}
  else if(b.id==='autoBuy'){if(S.money<300)return;if(!HOST){sendCmd({k:'auto'});beep(990,.12);return}S.money-=300;S.auto=1;beep(990,.12);store()}
  renderPC();
});

/* ---------- ödüllü reklam (prototip yer tutucu) ---------- */
let adCb=null;
const ADS={ios:'ca-app-pub-3940256099942544/1712485313',android:'ca-app-pub-3940256099942544/5224354917'};/* TEST kimlikleri: yayından önce kendi AdMob kimliklerinle değiştir */
let adReady=false;
async function realAd(cb){const A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.AdMob;if(!A)return false;
  try{if(!adReady){try{await A.requestTrackingAuthorization()}catch(e){}await A.initialize({initializeForTesting:true});adReady=true}
    const plat=window.Capacitor.getPlatform?window.Capacitor.getPlatform():'ios';
    await A.prepareRewardVideoAd({adId:ADS[plat]||ADS.ios});const r=await A.showRewardVideoAd();if(r){cb();beep(990,.12)}}
  catch(e){toast('Reklam şu an yüklenemedi, sonra dene')}return true}
async function showAd(label,cb){if(await realAd(cb))return;showFakeAd(label,cb)}
function showFakeAd(label,cb){adCb=cb;const a=$('#ad');a.hidden=false;$('#adBox').textContent=label;$('#adGo').hidden=true;let n=3;$('#adT').textContent='Reklam · '+n;
  const iv=setInterval(()=>{n--;$('#adT').textContent=n>0?'Reklam · '+n:'Reklam bitti';if(n<=0){clearInterval(iv);$('#adGo').hidden=false}},1000)}
$('#adGo').addEventListener('click',()=>{$('#ad').hidden=true;if(adCb)adCb();adCb=null;beep(990,.12);setTimeout(()=>beep(1320,.2),100)});
/* reklam ödülü: reklam sürerken oyun başka telefona geçmiş olabilir; ödül kaybolmasın diye önce saklanır, sonra odayı kim açık tutuyorsa ona iletilir */
function adReward(c){try{sessionStorage.setItem('lko-adr',JSON.stringify(c))}catch(e){}setTimeout(flushAdr,HOST?3500:0)}
function flushAdr(){if(leaving)return;let c=null;try{c=JSON.parse(sessionStorage.getItem('lko-adr')||'null');sessionStorage.removeItem('lko-adr')}catch(e){}if(c)sendCmd(c)}
setTimeout(flushAdr,HOST?1500:3500);
/* ---------- gün ---------- */
const DAYLEN=180;
const clockStr=()=>{const h=9+13*Math.min(1,S.dayT/DAYLEN),hh=Math.floor(h),mm=Math.floor((h-hh)*6)*10;return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
let sumMin=false;
const staffed=(b,id)=>(id==='trabzon'||id==='ankara')?((b.staff||{}).barista||0)>0:((b.staff||{}).kasiyer||0)>0;
const branchDaily=(b,id)=>{const r=branchRate(b);return staffed(b,id)?r:Math.round(r*.3)};
const others=()=>Object.keys(G.c).filter(id=>id!==G.cur);
function payBranches(){if(S.ds.brPaid)return;const list=others().map(id=>({id,v:branchDaily(G.c[id],id)}));const tot=list.reduce((a,x)=>a+x.v,0);S.ds.brPaid=1;S.ds.br=tot;S.ds.brList=list;if(tot){S.money+=tot;float(player.x,player.y,'Şubelerden +'+fmt(tot)+' ₺','#ffe17a')}store()}
const branchRate=b=>{const st=b.staff||{};return Math.round(60+(b.un||[]).length*25+((st.kasiyer||0)+(st.barista||0)+(st.garson||0)+(st.pencere||0))*40)};
const awayDays=b=>Math.min(7,Math.max(0,(G.days||0)-(b.seenDay==null?(G.days||0):b.seenDay)));
const waiting=b=>awayDays(b)*branchRate(b);
function branchIncome(){return Object.keys(G.c).filter(id=>id!==G.cur).reduce((a,id)=>a+waiting(G.c[id]),0)}
function renderSummary(){
  payBranches();
  const d=S.ds,net=d.inc+d.tip-d.exp,dr=S.rating-d.r0;
  const lows=products().filter(t=>S.inv[t]<PR[t].pack.n*.3).map(t=>`<div class="row warn"><div><b>${PR[t].n} azalıyor</b><span>Depoda ${S.inv[t]} ${PR[t].pack.u} kaldı · bilgisayardan sipariş ver</span></div></div>`).join('');
  $('#sumCard').innerHTML=`<button class="handle" id="hdl"><i></i>${sumMin?'▲ Gün özetini aç':'▼ Aşağı indir, dükkanı dolaş'}</button>
   <div style="display:${sumMin?'flex':'none'};align-items:center;gap:8px"><b style="flex:1;color:#b8361a">${S.day}. gün kapandı · Kâr ${net<0?'-':''}${fmt(Math.abs(net))} ₺</b><button class="btn" data-nd="1" style="background:#b8361a">Güne başla</button></div>
   <div class="body"><h2>${S.day}. gün kapandı</h2><p class="sub">${esc(nm())} · ${esc(CITY.n)} · 22:00</p>
    <div class="row"><div><b>Satışlar</b><span>${d.cust} müşteri${has('drive')?`, ${d.car} araba`:''}</span></div><b>${fmt(d.inc)} ₺</b></div>
    <div class="row"><div><b>Bahşişler</b></div><b>${fmt(d.tip)} ₺</b></div>
    <div class="row"><div><b>Malzeme gideri</b></div><b>${d.exp?'-':''}${fmt(d.exp)} ₺</b></div>
    <div class="row" style="background:#e8b04a55"><div><b>Günün kârı</b></div><b>${net<0?'-':''}${fmt(Math.abs(net))} ₺</b></div>
    ${(d.brList||[]).map(x=>`<div class="row ok"><div><b>${esc(cityName(x.id))} şubesi</b><span>${staffed(G.c[x.id],x.id)?'Elemanların çalıştı, kasaya eklendi':(x.id==='trabzon'?'Çaycı yok, az sattı · İK\'dan çaycı al':x.id==='ankara'?'Garson yok, az sattı · İK\'dan garson al':'Kasiyer yok, az sattı · İK\'dan kasiyer al')}</span></div><b>+${fmt(x.v)} ₺</b></div>`).join('')}
    <div class="row ${dr<0?'warn':'ok'}"><div><b>Puan ★ ${S.rating.toFixed(1)}</b><span>${d.lost?`${d.lost} müşteri kızıp gitti`:'Kızıp giden müşteri yok'}</span></div><b>${dr>=0?'+':''}${dr.toFixed(1)}</b></div>
    ${(()=>{const e=Object.entries(d.by||{}).sort((a,b)=>b[1]-a[1]);if(!e.length)return '';return `<div class="row" style="background:#fff3c4"><div><b>🏆 Günün çalışkanı: ${esc(e[0][0])}</b><span>${e.map(([n,v])=>esc(n)+' '+v+' iş').join(' · ')}</span></div></div>`})()}
    ${lows||'<div class="row ok"><div><b>Stoklar iyi durumda</b></div></div>'}
    ${S.ds.dbl?'<div class="row ok"><div><b>Kazanç 2 katına çıktı</b></div><b>+'+fmt(S.ds.dbl)+' ₺</b></div>':(d.inc>0?`<div class="row" style="background:#ece4ff"><div><b>Günün satışını 2 katına çıkar</b><span>Kısa bir reklam izle, +${fmt(d.inc)} ₺</span></div><button class="adbtn" data-ad2="1">▶ İzle</button></div>`:'')}
    <p class="sub" style="margin-top:10px">Bu paneli aşağı indirip dükkanı dolaşabilir, Müdür odasından sipariş verebilirsin.</p>
    <button class="close" data-nd="1" style="background:#b8361a">${S.day+1}. güne başla · 09:00</button></div>`;
  $('#sum').classList.toggle('min',sumMin);$('#sum').hidden=false;
}
let hdlY=null;
$('#sumCard').addEventListener('pointerdown',e=>{if(e.target.closest('#hdl'))hdlY=e.clientY});
$('#sumCard').addEventListener('pointerup',e=>{if(hdlY===null)return;const dy=e.clientY-hdlY;hdlY=null;sumMin=Math.abs(dy)<12?!sumMin:dy>0;renderSummary()});
$('#sumCard').addEventListener('click',e=>{if(e.target.closest('[data-nd]')){if(HOST)newDay();else{sendCmd({k:'newday'});beep(880,.1)}}if(e.target.closest('[data-ad2]')&&!S.ds.dbl)showAd('Günün kazancı ×2',()=>adReward({k:'ad2',d:S.day}))});
function closeShop(){
  closed=true;closeT=0;banner('Saat 22:00 · Dükkan kapandı',2400);beep(500,.3);
  for(const c of customers){if(c.tb){c.tb.occ=null;if(c.st==='sit')c.tb.dirty=Math.min(6,c.tb.dirty+c.order.n)}c.st='out';c.tb=null}
  queue.length=0;for(const c of cars)c.st='out';
  for(const t of TB)if(t.occ){t.dirty=Math.min(8,t.dirty+t.occ.del);t.occ.members.forEach(c=>{c.st='out';c.tb=null});t.occ=null}
}
function newDay(){
  payBranches();const bi=0;G.days=(G.days||0)+1;for(const id in G.c)G.c[id].seenDay=G.days;S.seenDay=G.days;S.lastInc=S.ds.inc+S.ds.tip;S.day++;S.dayT=0;closed=false;summaryShown=false;sumMin=false;$('#sum').hidden=true;
  S.ds={inc:0,tip:0,cust:0,car:0,exp:0,lost:0,br:bi,r0:S.rating};
  banner('Günaydın! '+S.day+'. gün · 09:00',2200);if(S.day===3&&!has('drive'))setTimeout(()=>banner('Arabaya Servis açılabilir!',2600),2400);spawnT=1;dqAdd('day',1);store()}

/* ---------- harita ---------- */
const OUT=[[40.65,26.05],[41.3,26.35],[41.72,26.35],[42.0,27.6],[41.55,28.2],[41.25,29.1],[41.15,30.3],[41.1,31.4],[41.62,32.3],[42.0,33.5],[42.1,35.1],[41.7,35.9],[41.35,36.6],[41.1,37.7],[40.95,39.0],[41.0,40.0],[41.4,41.4],[41.55,41.6],[41.25,42.5],[41.05,43.4],[40.5,43.7],[40.0,44.6],[39.6,44.8],[39.0,44.3],[38.3,44.4],[37.8,44.6],[37.3,44.8],[37.1,44.0],[37.2,42.4],[37.1,41.0],[36.85,40.0],[36.7,38.5],[36.85,37.5],[36.6,36.7],[35.85,35.95],[36.2,35.8],[36.6,36.2],[36.75,35.6],[36.6,34.9],[36.15,33.7],[36.05,32.8],[36.5,32.0],[36.85,30.7],[36.3,30.4],[36.2,29.6],[36.6,28.9],[36.75,28.0],[37.0,27.3],[37.6,27.0],[38.3,26.3],[38.7,26.6],[39.05,26.8],[39.5,26.1],[40.0,26.2],[40.35,26.7]];
const MX=lo=>(lo-25.6)*50,MY=la=>(42.3-la)*62;
let mapSel=null;
function openMap(){
  if(!canExpand()&&Object.keys(G.c).length<2){toast(`Haritayı açmak için dükkanı tamamen geliştir (${done()}/${ZD.length})`,2400);return}
  $('#map').hidden=false;const owned=Object.keys(G.c);
  $('#mapSub').textContent=`${owned.length}/7 bölgede şuben var · kasada ${fmt(S.money)} ₺`;
  const pts=OUT.map(([a,b])=>MX(b).toFixed(1)+','+MY(a).toFixed(1)).join(' ');
  const svg=`<svg viewBox="0 0 980 420" role="img" aria-label="Türkiye haritası, 7 bölge"><rect width="980" height="420" fill="#5fa8c9"/><polygon points="${pts}" fill="#f0d6a0" stroke="#8a5a10" stroke-width="3" stroke-linejoin="round"/>`+
    CITIES.map(c=>{const x=MX(c.lo),y=MY(c.la),own=!!G.c[c.id],cur=c.id===G.cur,sel=mapSel===c.id,done2=own&&(G.c[c.id].un||[]).length>=ZD.length;
      return `<g class="city" data-c="${c.id}"><circle cx="${x}" cy="${y}" r="30" fill="transparent"/>${cur?`<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#b8361a" stroke-width="4"/>`:''}<circle cx="${x}" cy="${y}" r="13" fill="${own?'#b8361a':sel?'#2e8b8f':'#fff'}" stroke="#2a1608" stroke-width="${sel?4:2.5}"/>${done2?`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" fill="#ffd34d">★</text>`:''}<text x="${x}" y="${y-22}" text-anchor="middle" font-size="18" font-weight="800" fill="#2a1608" stroke="#f0d6a0" stroke-width="4" paint-order="stroke">${esc(c.n)}</text><text x="${x}" y="${y+32}" text-anchor="middle" font-size="12" font-weight="700" fill="#6a4a20" stroke="#f0d6a0" stroke-width="3" paint-order="stroke">${esc(c.r)}</text></g>`}).join('')+`</svg>`;
  $('#mwrap').innerHTML=svg;
  if(!mapSel){const w=$('#mwrap');w.scrollLeft=Math.max(0,MX(CITY.lo)*w.scrollWidth/980-w.clientWidth/2)}
  mapPanel();
}
function mapPanel(){
  const c=CITIES.find(c=>c.id===mapSel),p=$('#mpanel');
  if(!c){p.innerHTML=`<div><b>Bölge seç</b><span>Her bölgenin kendine özgü bir özelliği var. Kırmızılar senin şubelerin.</span></div>`;return}
  const own=!!G.c[c.id],cur=c.id===G.cur,cost2=cityCost(c);
  if(cur)p.innerHTML=`<div><b>${esc(bName(c.id))} · ${esc(c.n)}</b><span>Şu an buradasın · ${esc(c.perk)}</span></div>`;
  else if(own){const b=G.c[c.id],dv=branchDaily(b,c.id);p.innerHTML=`<div><b>${esc(bName(c.id))} · ${esc(c.n)}</b><span>Her gün sonu kasana <b style="display:inline;font-size:inherit;color:#2d7a2f">+${fmt(dv)} ₺</b> ekliyor${staffed(b,c.id)?'':(c.id==='trabzon'?' · çaycı alırsan 3 katı':c.id==='ankara'?' · garson alırsan 3 katı':' · kasiyer alırsan 3 katı')} · ${zDone(c.id)}/${zTotal(c.id)} alan</span></div><button class="btn" data-go="${c.id}">Şubeye git</button>`}
  else p.innerHTML=canExpand()?`<div><b>${esc(c.n)}</b><span>${esc(c.perk)}</span></div><button class="btn" data-open="${c.id}" ${S.money<cost2?'disabled':''}>Aç · ${fmt(cost2)} ₺</button>`:`<div><b>${esc(c.n)}</b><span>${esc(c.perk)} · Yeni bölge için önce tüm şubelerini tamamla: ${unfinished().map(id=>cityName(id)+' '+zDone(id)+'/'+zTotal(id)).join(', ')}</span></div>`;
}
$('#mapBtn').addEventListener('click',()=>{actx();openMap()});
$('#mapX').addEventListener('click',()=>{$('#map').hidden=true});
$('#mwrap').addEventListener('click',e=>{const g=e.target.closest('[data-c]');if(!g)return;mapSel=g.dataset.c;beep(700,.05);openMap()});
$('#mpanel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.go){store();leaving=true;G.cur=b.dataset.go;try{localStorage.setItem(GKEY,JSON.stringify(G))}catch(e){}location.reload()}
  if(b.dataset.open){const c=CITIES.find(c=>c.id===b.dataset.open),k=cityCost(c);if(S.money<k)return;S.money-=k;ev('branch');store();leaving=true;const n=fresh();delete n.money;n.ver=2;G.c[c.id]=n;G.cur=c.id;try{localStorage.setItem(GKEY,JSON.stringify(G))}catch(e){}location.reload()}});

/* ---------- elemanlar ve kurye ---------- */
function syncStaff(){
  if(S.staff.kons==null)S.staff.kons=0;
  for(const role of Object.keys(S.staff)){
    const have=staff.filter(s=>s.role===role).length,fl=floorOfRole(role),k=kindOf(role),F=FL[fl]||FL.zem,sp=fl==='zem'?[11,14.6]:F.bIdle;
    for(let i=have;i<(S.staff[role]||0);i++)staff.push({role,k,fl,x:sp[0],y:sp[1],stack:[],st:'find',tk:0,walk:0,face:1,tgt:null,path:[],pk:null});
  }
}
function spawnCourier(t){couriers.push({id:++CID,t,x:EXIT.x,y:EXIT.y,st:'in',walk:0,face:1,path:[],pk:null})}
function courierUpdate(o,dt){
  if(o.st==='in'){if(go(o,LY.courier[0],LY.courier[1],2.8,dt)){const p=PR[o.t].pack;S.inv[o.t]+=p.n;const i=S.pend.indexOf(o.t);if(i>=0)S.pend.splice(i,1);float(o.x,o.y,'+'+p.n+' '+p.u,'#ffe17a');beep(700,.1);o.st='out';if(pcOpen)renderPC()}}
  else if(go(o,EXIT.x,EXIT.y+.4,2.8,dt))o.gone=true;
}
function dwDrop(o){if(dw.n>=dwCap())return false;o.stack.pop();dw.n++;return true}
function staffUpdate(o,dt){
  const sp=spdS();o.tk-=dt;if(!o.fl){o.fl=floorOfRole(o.role);o.k=kindOf(o.role)}
  if(o.role==='kasiyer')return go(o,CASH.x,CASH.y,sp,dt);
  if(o.role==='kons'){const t=o.tgt;
    if(!t||!t.occ||t.occ.phase==='arrive'){o.tgt=null;o.dn=0;const fr=TB.filter(u=>u.occ&&u.occ.phase!=='arrive'&&!staff.some(b=>b!==o&&b.role==='kons'&&b.tgt===u));if(fr.length){o.tgt=pick(fr);o.tm=9+Math.random()*5}else go(o,LY.gIdle[0]-1.5,LY.gIdle[1]-.6,sp,dt);return}
    if(go(o,t.x+.95,t.y+.95,sp,dt)){if(!o.dn){o.dn=1;t.occ.kons=1;t.occ.kd=6;t.occ.tm+=4;float(t.x,t.y,pick(['Oyna be!','Şerefe!','Hadi bakalım!']),'#ff8ae8')}o.tm-=dt;setDir(o,0,1);if(o.tm<=0){o.tgt=null;o.dn=0}}return}
  if(o.role==='pencere')return go(o,WIN.x,WIN.y+.75,sp,dt);
  if(o.role==='kasiyer'&&LY.ts)return go(o,STN[0].fx+.6,STN[0].fy+.4,sp,dt);
  if(o.k==='barista'&&LY.ts){
    if(o.st==='find'){const need=needCounts(o.fl);let best=null;const bt=BAR&&o.fl==='zem'&&Object.keys(need).find(t=>need[t]>0&&shelf[t]>0);
      if(bt&&!staff.some(b=>b!==o&&b.tgt&&b.tgt.bar)){o.st='go';o.tgt={bar:true,type:bt,fx:BAR.fx,fy:BAR.fy};return}
      for(const s of STN)if(stOn(s)&&s.fl===o.fl&&s.stock>0&&need[s.type]>0&&!staff.some(b=>b!==o&&b.tgt===s)&&(!best||need[s.type]>need[best.type]))best=s;
      if(best){o.st='go';o.tgt=best}else if(o.stack.length){o.st='del';o.tgt=null}else go(o,FL[o.fl].bIdle[0],FL[o.fl].bIdle[1],sp,dt)}
    else if(o.st==='go'&&o.tgt&&o.tgt.bar){const s=o.tgt;if(go(o,s.fx,s.fy,sp,dt)&&o.tk<=0){const need=needCounts(o.fl);if(shelf[s.type]>0&&o.stack.length<capS()&&(need[s.type]||0)>0){shelf[s.type]--;o.stack.push(s.type);o.tk=.15}else{o.st=o.stack.length?'del':'find';o.tgt=null;o.hold=0}}}
    else if(o.st==='go'){const s=o.tgt;if(go(o,s.fx,s.fy,sp,dt)&&o.tk<=0){const need=needCounts(o.fl);if(s.stock>0&&o.stack.length<capS()&&(need[s.type]||0)>0){s.stock--;o.stack.push(s.type);o.tk=.15}else{o.st=o.stack.length?'del':'find';o.tgt=null;o.hold=0}}}
    else if(o.st==='del'){if(!o.stack.length){o.st='find';o.tgt=null;return}
      let t=o.tgt;if(!t||!t.occ||t.occ.phase!=='order'||!t.occ.orders.some(x=>o.stack.includes(x))){t=null;let bd=1e9;for(const u of TB)if(u.fl===o.fl&&u.occ&&u.occ.phase==='order'&&u.occ.orders.some(x=>o.stack.includes(x))){const d=dist(o.x,o.y,u.x,u.y)-u.occ.wait*1.5+(staff.some(b=>b!==o&&b.tgt===u)?8:0);if(d<bd){bd=d;t=u}}o.tgt=t}
      if(!t){o.hold=(o.hold||0)+dt;if(o.hold>6){o.stack.length=0;o.st='find'}else go(o,FL[o.fl].bIdle[0],FL[o.fl].bIdle[1],sp,dt);return}
      if(go(o,t.x+.95,t.y+.95,sp,dt)&&o.tk<=0){if(deliverTo(t,o.stack))o.tk=.15;else o.tgt=null}}
    return}
  if(o.k==='barista'){
    if(o.st==='find'){let best=null;const need=queue.slice(0,4).map(c=>c.order.type).concat(cars.filter(c=>c.st==='q').map(c=>c.order.type)).filter(t=>(shelf[t]||0)+(wshelf[t]||0)<3);
      for(const s of STN)if(stOn(s)&&s.stock>0&&need.includes(s.type)&&!staff.some(b=>b!==o&&b.tgt===s)&&(!best||s.stock>best.stock))best=s;
      if(!best)for(const s of STN)if(stOn(s)&&s.stock>0&&!staff.some(b=>b!==o&&b.tgt===s)&&(!best||s.stock>best.stock))best=s;if(best){o.st='go';o.tgt=best}else go(o,FL[o.fl].bIdle[0],FL[o.fl].bIdle[1],sp,dt)}
    else if(o.st==='go'){const s=o.tgt;if(go(o,s.fx,s.fy,sp,dt)&&o.tk<=0){if(s.stock>0&&o.stack.length<capS()){s.stock--;o.stack.push(s.type);o.tk=.15}else if(o.stack.length){o.st='del';const tw=TYPES.reduce((a,t)=>a+wshelf[t],0),tc=TYPES.reduce((a,t)=>a+shelf[t],0);const carNeed=cars.some(c=>c.st==='q'&&o.stack.includes(c.order.type)&&!wshelf[c.order.type]),qNeed=queue.slice(0,4).some(c=>o.stack.includes(c.order.type)&&!shelf[c.order.type]);o.tgt=has('drive')&&carNeed&&!qNeed?'win':has('drive')&&!qNeed&&tw<tc&&cars.length?'win':'kasa'}else{o.st='find';o.tgt=null}}}
    else if(o.st==='del'){const [tx,ty]=o.tgt==='win'?[WIN.x-.1,WIN.y-.8]:[COUNTER.x-.45,COUNTER.cy];if(go(o,tx,ty,sp,dt)&&o.tk<=0){if(o.stack.length){const it=o.stack.pop();(o.tgt==='win'?wshelf:shelf)[it]++;o.tk=.12}else{o.st='find';o.tgt=null}}}
  }
  if(o.k==='garson'){
    if(o.st==='find'){const t=TB.find(t=>t.fl===o.fl&&tableOn(t)&&t.dirty>0&&!t.occ&&!staff.some(s=>s!==o&&s.k==='garson'&&s.tgt===t));if(t){o.st='go';o.tgt=t}else if(o.stack.length)o.st='sink';else go(o,FL[o.fl].gIdle[0],FL[o.fl].gIdle[1],sp,dt)}
    else if(o.st==='go'){const t=o.tgt;if(go(o,t.x-tHalf(t)[0]-.4,t.y,sp,dt)&&o.tk<=0){if(t.dirty>0&&o.stack.length<capS()){t.dirty--;o.stack.push('kirli');o.tk=.15}else{o.st='sink';o.tgt=null}}}
    else if(o.st==='sink'){const D=FL[o.fl].dw;if(go(o,D.x+D.w+.45,D.y+.45,sp,dt)&&o.tk<=0){if(o.stack.length){if(dwDrop(o))o.tk=.1}else o.st='find'}}
  }
}

/* ---------- müşteriler ve arabalar ---------- */
const SKIN=['#f2c9a0','#d9a273','#b07a4f','#8a5a3a'],CL=['#5b8fd8','#d86b4b','#5aa86a','#9a6ad0','#e0a030','#3f8f8a','#d85a8a','#7a7a8a'],HAIRC=['#2a1a10','#6a4020','#aaa','#111','#c9883a'],LEGC=['#2f3e5a','#3a3a4a','#5a4030','#222'];
const pick=a=>a[Math.random()*a.length|0];
const pickOrder=pr=>{const w=CITY.w||{},bag=[];for(const t of pr)for(let i=0;i<(w[t]||1);i++)bag.push(t);return pick(bag)};
const qpos=i=>IZ?[COUNTER.cx,8.55+i*.8]:[COUNTER.cx,4.9+i*.8];
function spawnCustomer(){const pr=products(),n=1+(Math.random()<Math.min(.6,.15+S.day*.08)?1:0)+(Math.random()<Math.min(.3,S.day*.04)?1:0);
  const c={id:++CID,x:EXIT.x+(Math.random()-.5),y:EXIT.y,st:'q',order:{type:pickOrder(pr),n,left:n},body:pick(CL),skin:pick(SKIN),hair:pick(HAIRC),leg:pick(LEGC),walk:0,face:1,dine:Math.random()<.6,tm:0,wait:0,mad:0,path:[],pk:null};customers.push(c);queue.push(c)}
const SEATS=[[0,.85],[.85,0],[0,-.85],[-.85,0]];
function spawnGroup(cas){const fr=TB.filter(t=>tableOn(t)&&(!cas||t.cas)&&!t.occ&&t.dirty===0&&!isBrk(t)&&!(t.kind==='mac'&&S.tvBrk));if(!fr.length)return;const t=fr[Math.random()*fr.length|0];const n=t.kind==='masa'||!t.kind?2+(Math.random()*3|0):t.kind==='mac'?2+(Math.random()*2|0):t.kind==='oda'?5+(Math.random()*4|0):t.kind==='loca'?3+(Math.random()*2|0):t.kind==='slt'?1:t.kind==='rul'?2+(Math.random()*4|0):t.kind==='brb'?2+(Math.random()*3|0):2;
  const g={t,members:[],orders:[],phase:'arrive',tm:0,round:0,pay:0,del:0,wait:0,game:PV?'pv':t.game?t.game:t.cas?t.kind:t.kind==='bil'?'bilardo':t.kind==='tav'?'tavla':t.kind==='mac'?'mac':has('okey')&&n>=3?'okey':'kart'};t.occ=g;
  const ex=t.fl&&t.fl!=='zem'?{x:REG[t.fl].entry[0],y:REG[t.fl].entry[1]}:EXIT;if(t.kind==='oda'&&TR&&T-dgT>90){dgT=T;banner('💍 Düğün davetlileri geldi!',2400)}for(let k=0;k<n;k++){const c={id:++CID,ex:ex===EXIT?null:ex,x:ex.x+(Math.random()-.5)*.4,y:ex.y+k*.15,st:'toSeat',tb:t,seat:k,grp:g,cas:t.cas,order:{type:'cay',n:1,left:1},body:pick(CL),skin:pick(SKIN),hair:pick(HAIRC),leg:pick(LEGC),walk:0,face:1,tm:0,wait:0,mad:0,path:[],pk:null};customers.push(c);g.members.push(c)}}
function groupLeave(t,mad,why){const g=t.occ;if(!g)return;
  if(mad){S.rating=Math.max(1,S.rating-.1);S.ds.lost+=g.members.length;float(t.x,t.y,PR[why].n+' yok!','#ff8a7a');beep(220,.3,'sawtooth',.08,120);buzz(40);g.members.forEach(c=>c.mad=3)}
  else{const vip=t.kind==='oda'?1.9*(1+.2*(S.lv.oda||0)):t.kind==='loca'?1.4*(1+.2*(S.lv.loca||0)):1;const pay=Math.round(vip*(g.pay+({bilardo:18,tavla:6,rul:10,brb:7,slt:6}[g.game]||0)*(g.round+1)*(t.cas?g.members.length:1))*kaz()*(g.game==='okey'?1.3:1)),tip=Math.round(vip*((g.goal||0)+g.members.length*2*kaz()*S.rating/4*(1+.1*decN()))*(PV&&pvBoost>0?2:1)*(g.kons?1.4:1));piles['t'+t.i].v+=pay+tip;S.ds.inc+=pay;S.ds.tip+=tip;S.ds.cust+=g.members.length;S.rating=Math.min(5,S.rating+.02*(1+.25*decN()));ev('serve')}
  t.dirty=Math.min(8,t.dirty+g.del);g.members.forEach(c=>{c.st='out';c.tb=null});t.occ=null}
function deliverTo(t,stack){const g=t.occ;if(!g||g.phase!=='order')return false;
  for(let i=stack.length-1;i>=0;i--){const j=g.orders.indexOf(stack[i]);if(j>=0){const it=stack[i];g.orders.splice(j,1);stack.splice(i,1);g.pay+=price(it);g.del++;ev('deliver');beep(820,.06);return true}}return false}
function tsUpdate(dt){if(!LY.ts)return;
  for(const t of TB){const g=t.occ;if(!g)continue;
    if(g.phase==='arrive'){if(g.members.every(c=>c.st==='seat')){g.phase='order';g.orders=t.cas?[]:g.members.map(()=>pickOrder(products(t.fl)));g.wait=0}}
    else if(g.phase==='order'){if(!g.orders.length){g.phase='play';g.tm=(10+Math.random()*8)*({okey:1.3,bilardo:1.6,tavla:1.2,mac:1.8,rul:1.2,brb:1,slt:.8}[g.game]||1)}else{g.wait+=dt;const miss=g.orders.find(o=>outOf(o));if(g.wait>2&&miss)groupLeave(t,true,miss)}}
    else if(g.phase==='play'){g.tm-=dt;if(t.cas&&Math.random()<dt*.25){const w=Math.random()<.4;float(t.x,t.y,w?pick(['Kazandım!','Hadi be!','Tuttu!']):pick(['Off…','Yine mi?','Ah be!']),w?'#ffe17a':'#ff9aa8')}if(g.tm<=0){if(g.round<2&&Math.random()<.45){g.round++;g.phase='order';g.orders=t.cas?[]:g.members.filter(()=>Math.random()<.7).map(()=>pickOrder(products(t.fl)));if(!g.orders.length&&!t.cas)g.orders=[pickOrder(products(t.fl))];g.wait=0}else groupLeave(t,false)}}}}
function needCounts(fl){const n={};for(const t of TB)if((!fl||t.fl===fl)&&t.occ&&t.occ.phase==='order')for(const o of t.occ.orders)n[o]=(n[o]||0)+1;for(const b of staff)if(!fl||b.fl===fl)for(const it of b.stack)if(n[it])n[it]--;return n}
function angry(c,why){const i=queue.indexOf(c);if(i>=0)queue.splice(i,1);c.st='out';c.mad=3;c.why=why;const d=.1;S.rating=Math.max(1,S.rating-d);S.ds.lost++;
  float(c.x,c.y,PR[c.order.type].n+' yok!','#ff8a7a');beep(220,.3,'sawtooth',.08,120);buzz(40)}
function custUpdate(c,dt){
  const sp=2.3;if(c.mad>0)c.mad-=dt;if(c.thrT>0)c.thrT-=dt;if(c.jump>0)c.jump-=dt;
  if(c.st==='q'){const i=queue.indexOf(c),[tx,ty]=qpos(i);c.at=go(c,tx,ty,sp,dt);
    if(c.at&&i===0){c.wait+=dt;if(outOf(c.order.type)&&c.wait>2)angry(c,'yok')}}
  else if(c.st==='toSeat'){if(!c.tb){c.st='out';return}const [ox,oy]=seatsOf(c.tb)[c.seat];if(go(c,c.tb.x+ox,c.tb.y+oy,sp,dt)){c.st='seat';setDir(c,-ox,-oy);c.mvT=0}}
  else if(c.st==='seat'){}
  else if(c.st==='toDance'){if(MT.party<=0){c.st='toSeat';return}if(go(c,c.dx0,c.dy0,sp,dt))c.st='dance'}
  else if(c.st==='dance'){if(MT.party<=0||!c.tb){c.st='toSeat';c.pk=null;return}const [tx,ty]=danceSpot(c.dk);moveTo(c,tx,ty,1.6,dt);c.mvT=0;setDir(c,LY.mac.gx-c.x,2.35-c.y)}
  else if(c.st==='toT'){if(go(c,c.tb.x,c.tb.y+.8,sp,dt)){c.st='sit';c.tm=4+Math.random()*3;c.back=true}}
  else if(c.st==='sit'){c.tm-=dt;if(c.tm<=0){const t=c.tb;t.dirty=Math.min(6,t.dirty+c.order.n);const tip=Math.round(2*kaz()*c.order.n*S.rating/4*(1+.1*decN()));piles['t'+t.i].v+=tip;S.ds.tip+=tip;t.occ=null;c.tb=null;c.st='out'}}
  else if(c.st==='out'){if(c.ex?go(c,c.ex.x,c.ex.y,sp,dt):go(c,EXIT.x,EXIT.y+.4,sp,dt))c.gone=true}
}
function attended(px,py,r,role,sx,sy){return dist(player.x,player.y,px,py)<r||Object.values(mates).some(m=>dist(m.x,m.y,px,py)<r)||staff.some(s=>s.role===role&&dist(s.x,s.y,sx,sy)<.6)}
function serveCounter(dt){
  serveT-=dt;const c=queue[0];if(!c||!c.at||serveT>0)return;
  if(!attended(COUNTER.cx,COUNTER.cy+.3,2.6,'kasiyer',CASH.x,CASH.y))return;
  if(shelf[c.order.type]>0){shelf[c.order.type]--;c.order.left--;c.wait=Math.min(c.wait,20);serveT=.28;beep(700,.05,'square',.03);
    if(c.order.left<=0){queue.shift();const v=Math.round(price(c.order.type)*c.order.n*kaz());piles.kasa.v+=v;S.ds.inc+=v;S.ds.cust++;S.rating=Math.min(5,S.rating+.015*(1+.25*decN()));ev('serve');
      const t=c.dine&&TB.find(t=>tableOn(t)&&!t.occ&&t.dirty===0);if(t){t.occ=c;c.tb=t;c.st='toT'}else c.st='out'}}
}
function carUpdate(dt){
  if(!has('drive'))return;
  carT-=dt;if(!closed&&carT<=0&&cars.length<4){carT=Math.max(4,11-S.day)*(CITY.carMul||1);const pr=products(),n=2+(Math.random()*3|0);cars.push({y:-6,st:'q',order:{type:pickOrder(pr),n,left:n},col:pick(['#d84a4a','#3f7fd8','#e8b04a','#5aa86a','#f0f0f0']),wait:0})}
  let qi=0;for(const c of cars){if(c.st==='q'){const ty=WIN.y-qi*2;qi++;c.y=Math.min(ty,c.y+5*dt);c.at=Math.abs(c.y-ty)<.05}else c.y+=6*dt}
  cars=cars.filter(c=>c.y<24);
  wserveT-=dt;const c=cars.find(c=>c.st==='q');
  if(c&&c.at){c.wait+=dt;if(outOf(c.order.type)&&wshelf[c.order.type]===0&&c.wait>2.5){c.st='out';S.rating=Math.max(1,S.rating-.05);S.ds.lost++;float(WIN.x+1,WIN.y,PR[c.order.type].n+' yok, araba gitti','#ff8a7a');beep(220,.3,'sawtooth',.08,120);return}}
  if(c&&c.at&&wserveT<=0&&attended(WIN.x,WIN.y,1.6,'pencere',WIN.x,WIN.y+.75)&&wshelf[c.order.type]>0){wshelf[c.order.type]--;c.order.left--;wserveT=.28;beep(700,.05,'square',.03);
    if(c.order.left<=0){c.st='out';const v=Math.round(price(c.order.type)*c.order.n*kaz()*1.4);piles.win.v+=v;S.ds.inc+=v;S.ds.car++;S.rating=Math.min(5,S.rating+.015);ev('car');beep(520,.1,'square',.05)}}
}

/* ---------- oyuncu ---------- */
const keys={};let joy=null;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.key.toLowerCase()]=1;actx()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
function joyHome(){const ct=CT(),r=46*ct.size,m=r+22;return {x:ct.side==='left'?m+8:ct.side==='right'?W-m-8:W/2,y:H-m-70,r}}
cv.addEventListener('pointerdown',e=>{actx();if(officeOpen==='gorev'||officeOpen==='ayar')closeOffice();
  if(CT().fixed){const h=joyHome();if(Math.hypot(e.clientX-h.x,e.clientY-h.y)>h.r*1.9)return;cv.setPointerCapture(e.pointerId);joy={ox:h.x,oy:h.y,x:e.clientX,y:e.clientY};return}
  cv.setPointerCapture(e.pointerId);joy={ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(joy){joy.x=e.clientX;joy.y=e.clientY}});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>joy=null));
function input(){
  if(pcOpen||casOpen||!$('#map').hidden)return null;
  let sx=0,sy=0,m=0;
  if(joy){const R=45*CT().size,dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>6){sx=dx;sy=dy;m=Math.min(1,l/R)}}
  else{sx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);sy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);m=sx||sy?1:0}
  if(!m)return null;
  const wx=sx/64+sy/32,wy=sy/32-sx/64,l=Math.hypot(wx,wy);return [wx/l*m,wy/l*m];
}
const blocked=(x,y)=>!inBounds(x,y)||y>BY+.45||hitSolid(x,y,.24);
function upgPads(){
  const L=STN.filter(stOn).map(s=>({key:s.id,x:s.px,y:s.py,l:S.lv[s.id],c:cost(Math.round(PR[s.type].p*9),S.lv[s.id],1.8),name:s.name}));
  L.push({key:'dw',x:DW.x+DW.w+1.05,y:DW.y+.45,l:S.lv.dw,c:cost(60,S.lv.dw,1.8),name:'Bulaşık makinesi'});
  if(PV){if(has('masa13'))L.push({key:'loca',x:18.6,y:14.3,l:S.lv.loca,c:cost(300,S.lv.loca,1.8),name:'Localar'});if(has('oda1'))L.push({key:'oda',x:23.3,y:6.7,l:S.lv.oda,c:cost(500,S.lv.oda,1.8),name:'Özel odalar'})}
  return L.filter(p=>p.l<5);
}
function payInto(o,dt,need,cb){o.acc=(o.acc||0)+dt;while(o.acc>.03&&S.money>0&&o.paid<need){o.acc-=.03;const a=Math.min(S.money,Math.max(1,Math.ceil(need/35)),need-o.paid);S.money-=a;o.paid+=a}if(o.paid>=need)cb()}
const padPaid={};
function playerUpdate(dt){
  const d=input();
  if(d){const free=blocked(player.x,player.y),nx=player.x+d[0]*spdP()*dt,ny=player.y+d[1]*spdP()*dt;
    if(free||!blocked(nx,player.y))player.x=nx;
    if(free||!blocked(player.x,ny))player.y=ny;
    player.walk+=dt*spdP()*Math.hypot(d[0],d[1])*3.4;setDir(player,d[0],d[1]);if(!S.hint){S.hint=1;store()}}
  if(!inBas(player.x,player.y)&&!(TR&&regOf(player.x,player.y)!=='zem'))player.x=Math.max(.3,Math.min(BX-.3,player.x));player.y=Math.max(-3.7,Math.min(BY+.45,player.y));
  if(HOST)interact(player,dt,!d);
  for(const m of MATS){if(m.need&&!has(m.need))continue;const dd=dist(player.x,player.y,m.x,m.y);
    if(dd<.75&&officeLock!==m.id){officeLock=m.id;if(m.go)teleport(m.go,m.msg);else if(m.id==='pc')openPC();else if(m.id==='para'){if(HOST)paraSac();else sendCmd({k:'para'})}else if(m.id==='kumar')teleport(BAS.down,'Merdivenden alt kata indin… 🤫');else if(m.id==='yukari')teleport([36.1,12.2],'Maç odasına çıktın');else if(m.id.startsWith('c_')){if(HOST)openCas(m.id.slice(2));else toast('Kumarhaneyi oda kurucusu oynayabilir',2200)}else openOffice(m.id)}
    else if(dd>1.2&&officeLock===m.id&&m.id.startsWith('c_')){officeLock=null;if(casOpen)closeCas()}
    else if(dd>1.2&&officeLock===m.id){officeLock=null;if(officeOpen===m.id)closeOffice()}}
}
function interact(o,dt,still){
  o.tk-=dt;const st=o.stack;
  if(o.tk<=0){
    let acted=false;
    for(const s of STN)if(!acted&&stOn(s)&&dist(o.x,o.y,s.x,s.y)<1.35&&s.stock>0&&st.length<capP()&&!isTrash(st)){s.stock--;st.push(s.type);acted=true;ev('pick');beep(600+st.length*40,.05)}
    if(LY.ts&&!acted&&st.length&&!isTrash(st))for(const t of TB)if(!acted&&t.occ&&dist(o.x,o.y,t.x,t.y)<1.75&&deliverTo(t,st))acted=true;
    if(BAR&&still&&!acted&&st.length&&!isTrash(st)&&dist(o.x,o.y,BAR.x+BAR.w/2,BAR.y+BAR.d/2)<1.3){shelf[st.pop()]++;acted=true;beep(500,.04)}
    if(!acted&&st.length&&!isTrash(st)&&dist(o.x,o.y,COUNTER.cx,COUNTER.cy)<2.2){shelf[st.pop()]++;acted=true;beep(500,.04)}
    if(!acted&&st.length&&!isTrash(st)&&has('drive')&&dist(o.x,o.y,WIN.x,WIN.y)<1.4){wshelf[st.pop()]++;acted=true;beep(500,.04)}
    if(!acted&&(!st.length||isTrash(st))&&st.length<capP())for(const t of TB)if(!acted&&tableOn(t)&&t.dirty>0&&!t.occ&&dist(o.x,o.y,t.x,t.y)<1.35){t.dirty--;st.push('kirli');acted=true;ev('trash');beep(400,.04)}
    if(!acted&&isTrash(st)&&DWS().some(D=>dist(o.x,o.y,D.x+D.w/2,D.y+D.d/2)<1.45)){if(dwDrop(o)){acted=true;beep(300,.04)}else if(warnT<=0&&o===player){toast('Bulaşık makinesi dolu, yıkamasını bekle');warnT=2}}
    if(acted){o.tk=.11;credit(o);if(o!==player)netDirty=true}
  }
  for(const k in piles){const p=piles[k];if(p.v>0&&dist(o.x,o.y,p.x,p.y)<1.1){S.money+=p.v;float(p.x,p.y,'+'+p.v+' ₺');p.v=0;beep(1200,.08,'sine',.07,1600);buzz(10)}}
  if(still){
    for(const z of visibleZones())if(Math.abs(o.x-z.x)<.8&&Math.abs(o.y-z.y)<.8&&S.money>0)payInto(z,dt,z.p,()=>unlock(z));
    for(const p of upgPads()){if(Math.abs(o.x-p.x)<.45&&Math.abs(o.y-p.y)<.45&&S.money>0){const o=padPaid[p.key]||(padPaid[p.key]={paid:0});payInto(o,dt,p.c,()=>{o.paid=0;S.lv[p.key]++;float(p.x,p.y,p.name+' Sv.'+(S.lv[p.key]+1),'#ffe17a');banner(p.name+' geliştirildi!');beep(660,.12);setTimeout(()=>beep(990,.18),90);buzz(25);ev('mup');store()})}}
  }
}
function unlock(z){S.un.push(z.id);if(TR)setTimeout(()=>checkLevel(),700);float(z.x,z.y,z.l+' açıldı!','#ffe17a');banner(z.l+' açıldı!');beep(660,.12);setTimeout(()=>beep(990,.18),90);buzz(30);
  if(z.id==='drive')carT=1;
  const st=STN.find(s=>s.need===z.id);if(st&&S.inv[st.type]<20){S.inv[st.type]+=20;toast('Hediye: 20 '+PR[st.type].pack.u+'lık '+PR[st.type].n.toLowerCase()+' malzemesi')}
  buildSolids();store();checkMission();if(complete())setTimeout(()=>banner(canExpand()?'Tüm şubeler tamam! Haritadan yeni bölge aç':'Bu şube tamamlandı!',3200),1900)}
function visibleZones(){const out=[],cnt={};for(const z of ZD){if(has(z.id))continue;if(z.req&&!has(z.req))continue;if(z.day&&S.day<z.day)continue;const f=z.fl||'zem';if((cnt[f]||0)>=3)continue;cnt[f]=(cnt[f]||0)+1;out.push(z)}return out}

/* ---------- çizim yardımcıları ---------- */
const P=(x,y,z=0)=>[(x-y)*32,(x+y)*16-z*32];
function poly(pts,fill,stroke,lw=1){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}}
const shCache={};function shade(hex,f){const k=hex+f;if(shCache[k])return shCache[k];const n=parseInt(hex.slice(1),16),c=v=>Math.min(255,Math.round(v*f));return shCache[k]=`rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`}
function box(x,y,w,d,h,col,z0=0){
  poly([P(x,y+d,z0),P(x+w,y+d,z0),P(x+w,y+d,z0+h),P(x,y+d,z0+h)],shade(col,.8));
  poly([P(x+w,y,z0),P(x+w,y+d,z0),P(x+w,y+d,z0+h),P(x+w,y,z0+h)],shade(col,.64));
  poly([P(x,y,z0+h),P(x+w,y,z0+h),P(x+w,y+d,z0+h),P(x,y+d,z0+h)],col);
}
const rect=(x,y,w,d,f,z=0)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],f);
function ell(x,y,rx,ry,f){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=f;ctx.fill()}
function line(x0,y0,x1,y1,c,w){ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
function text(t,x,y,size=13,col='#fff',stroke='#2a1608'){ctx.font=`800 ${size}px "Baloo 2",sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle=stroke;ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)}
function item(t,sx,sy){
  if(t==='cay'||t==='kirli'){ctx.fillStyle=t==='cay'?'#e9d3a0':'#bbb';ctx.fillRect(sx-6,sy-2,12,2);poly([[sx-5,sy-11],[sx+5,sy-11],[sx+2.5,sy-6.5],[sx+4,sy-2],[sx-4,sy-2],[sx-2.5,sy-6.5]],t==='cay'?'#c2421c':'#ffffff88',t==='cay'?'#fff':'#999')}
  else if(t==='kahve'){ctx.fillStyle='#fff';ctx.fillRect(sx-5,sy-9,10,7);ctx.strokeStyle='#7a2a3a';ctx.lineWidth=1.5;ctx.strokeRect(sx-5,sy-9,10,7);ell(sx,sy-9,5,1.6,'#6a3a1c');ctx.beginPath();ctx.arc(sx+6,sy-6,2.2,-1.4,1.4);ctx.stroke()}
  else if(t==='simit'){ctx.beginPath();ctx.ellipse(sx,sy-5,6.5,3.6,0,0,Math.PI*2);ctx.lineWidth=3.2;ctx.strokeStyle='#b8661e';ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#fbe6b8';ctx.setLineDash([1,3]);ctx.stroke();ctx.setLineDash([])}
  else if(t==='limonata'){ctx.fillStyle='#f5e04a';ctx.fillRect(sx-4,sy-12,8,11);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.strokeRect(sx-4,sy-12,8,11);ell(sx+4,sy-12,2.6,2.6,'#fff59a');line(sx-1,sy-15,sx,sy-9,'#4fc3a1',1.5)}
  else if(t==='baklava'){ell(sx,sy-2,7,2.4,'#fff');poly([[sx-6,sy-5],[sx-3,sy-8],[sx,sy-5],[sx-3,sy-2]],'#d9a23a','#a8701f');poly([[sx,sy-5],[sx+3,sy-8],[sx+6,sy-5],[sx+3,sy-2]],'#d9a23a','#a8701f');ell(sx-3,sy-5,1,1,'#5aa86a');ell(sx+3,sy-5,1,1,'#5aa86a')}
  else if(t==='lokum'){ell(sx,sy-2,7,2.4,'#fff');ctx.fillStyle='#f29ab8';ctx.fillRect(sx-5.5,sy-8,5,5);ctx.fillStyle='#fde';ctx.fillRect(sx+.5,sy-8,5,5)}
  else if(t==='boyoz'){ell(sx,sy-2,7.5,2.6,'#fff');ell(sx,sy-6,6.5,4,'#d99a3a');ctx.strokeStyle='#f4c878';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx,sy-6,2.5,0,4.5);ctx.stroke()}
  else if(t==='yumurta'){ell(sx,sy-2,7,2.4,'#fff');ell(sx-2,sy-7,3.4,4.5,'#fffaf0');ell(sx+3,sy-5,3.4,2.6,'#fffaf0');ell(sx+3,sy-5,1.5,1.3,'#f5b81a')}
  else if(t==='gevrek'){ctx.beginPath();ctx.ellipse(sx,sy-5,6.5,3.6,0,0,Math.PI*2);ctx.lineWidth=2.6;ctx.strokeStyle='#8a4414';ctx.stroke()}
  else if(t==='oralet'){ctx.fillStyle='#e9d3a0';ctx.fillRect(sx-6,sy-2,12,2);poly([[sx-5,sy-11],[sx+5,sy-11],[sx+2.5,sy-6.5],[sx+4,sy-2],[sx-4,sy-2],[sx-2.5,sy-6.5]],'#f08a1a','#fff')}
  else if(t==='tost'){ell(sx,sy-2,7.5,2.6,'#fff');poly([[sx-7,sy-3],[sx,sy-11],[sx+7,sy-3]],'#e8b860','#a8701f');line(sx-5,sy-4,sx+5,sy-4,'#f5d040',2)}
  else if(t==='raki'){ctx.fillStyle='#f4f4ee';ctx.fillRect(sx-3,sy-14,6,13);ctx.strokeStyle='#c8d8e0';ctx.lineWidth=1;ctx.strokeRect(sx-3,sy-14,6,13);ctx.fillStyle='#ffffff99';ctx.fillRect(sx-2,sy-13,1.5,11)}
  else if(t==='meze'){ell(sx,sy-2,8,2.8,'#fff');ctx.fillStyle='#f8f4e8';ctx.fillRect(sx-6,sy-6,5,4);ell(sx+3,sy-4,3,2,'#c8202f');ell(sx+1,sy-6,2,1.5,'#5aa84a')}
  else if(t==='cerez'){ell(sx,sy-3,7,3,'#c8955a');for(let i=0;i<5;i++)ell(sx-4+i*2,sy-5-(i%2),1.6,1.2,i%2?'#e8c070':'#8a5a2a')}
  else if(t==='meyve'){ell(sx,sy-2,8,2.8,'#fff');ell(sx-3,sy-6,3,2.6,'#e2483a');ell(sx+3,sy-6,3,2.6,'#f5b81a');ell(sx,sy-9,2.6,2.2,'#5aa84a')}
  else if(t==='doner'){ell(sx,sy-2,7,2.4,'#fff');poly([[sx-6,sy-4],[sx+5,sy-11],[sx+7,sy-8],[sx-3,sy-2]],'#f2d9a0','#c8a060');line(sx+3,sy-9,sx+6,sy-11,'#8a4a20',2.5)}
  else if(t==='ayran'){ctx.fillStyle='#fff';ctx.fillRect(sx-4,sy-11,8,10);ctx.strokeStyle='#c8d8e0';ctx.lineWidth=1.2;ctx.strokeRect(sx-4,sy-11,8,10);ell(sx,sy-11,4,1.4,'#eef4f6')}
  else if(t==='lahmacun'){ell(sx,sy-3,8,3.2,'#d9a062');ell(sx,sy-3.5,6.5,2.4,'#c0502a');ell(sx-2,sy-4,1.2,.8,'#5aa84a');ell(sx+2,sy-3,1.2,.8,'#5aa84a')}
  else if(t==='salgam'){ctx.fillStyle='#8a1a3a';ctx.fillRect(sx-3.5,sy-12,7,11);ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.strokeRect(sx-3.5,sy-12,7,11)}
  else if(t==='kunefe'){ell(sx,sy-2,7.5,2.6,'#fff');ell(sx,sy-5,6,3,'#e8902a');ell(sx,sy-6,4,1.6,'#f5c060');ell(sx,sy-6,1.5,1,'#5aa84a')}
  else if(t==='sutlac'){ctx.fillStyle='#f4f0e6';ctx.fillRect(sx-5,sy-8,10,7);ctx.strokeStyle='#ccc';ctx.lineWidth=1;ctx.strokeRect(sx-5,sy-8,10,7);ell(sx,sy-8,5,1.8,'#c8843a')}
  else if(t==='corba'){ell(sx,sy-2,7,2.4,'#fff');ell(sx,sy-5,6,3,'#e0a030');ell(sx,sy-5.5,4,1.6,'#f0c050');ell(sx+1.5,sy-6,.9,.6,'#c0392b')}
  else if(t==='pilav'){ell(sx,sy-2,7,2.4,'#fff');ell(sx,sy-5,5.5,4,'#f8f4e8');ell(sx-1,sy-6.5,2,1.2,'#ffffff')}
  else if(t==='fasulye'){ell(sx,sy-2,7,2.4,'#fff');ell(sx,sy-5,6,3,'#b8402a');for(let i=0;i<4;i++)ell(sx-3+i*2,sy-5-(i%2),1.3,.9,'#f4e8d0')}
  else if(t==='karniyarik'){ell(sx,sy-2,7.5,2.6,'#fff');ell(sx,sy-5,6.5,3,'#4a2a5a');ell(sx,sy-6,4,1.6,'#c0402a')}
  else if(t==='komposto'){ctx.fillStyle='#e88a5a99';ctx.fillRect(sx-4,sy-11,8,10);ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.strokeRect(sx-4,sy-11,8,10);ell(sx,sy-6,1.8,1.8,'#d85a3a')}
  else if(t==='sutlukahve'){ctx.fillStyle='#fff';ctx.fillRect(sx-5,sy-9,10,7);ctx.strokeStyle='#8a5a3a';ctx.lineWidth=1.5;ctx.strokeRect(sx-5,sy-9,10,7);ell(sx,sy-9,5,1.6,'#c8945a');ctx.beginPath();ctx.arc(sx+6,sy-6,2.2,-1.4,1.4);ctx.stroke()}
  else if(t==='pogaca'){ell(sx,sy-4,6,4,'#e8b060');ell(sx-1,sy-6,2.5,1.2,'#f6d08a');ell(sx+1,sy-7,.8,.6,'#2a1608')}
  else if(t==='profiterol'){ell(sx,sy-2,7,2.4,'#fff');ell(sx-2.5,sy-5,3,2.6,'#e8c48a');ell(sx+2.5,sy-5,3,2.6,'#e8c48a');ell(sx,sy-7,5.5,2.2,'#5a2a14')}
  else if(t==='pasta'){ell(sx,sy-2,7.5,2.6,'#fff');poly([[sx-6,sy-4],[sx+6,sy-4],[sx+6,sy-9],[sx-6,sy-9]],'#fbe0e8','#e8a0b8');ell(sx,sy-9,6,1.6,'#fff0f4');ell(sx,sy-11,1.6,1.6,'#e2483a')}
  else if(t==='ekler'){ell(sx,sy-2,7,2.4,'#fff');ctx.fillStyle='#e8c48a';ctx.fillRect(sx-6,sy-7,12,4);ctx.fillStyle='#5a2a14';ctx.fillRect(sx-6,sy-8.5,12,2)}
  else if(t==='muhlama'){ell(sx,sy-2,7.5,2.6,'#444');ell(sx,sy-4,6.5,2.6,'#2a2a2a');ell(sx,sy-4.5,5,1.8,'#f5d040');ell(sx-1.5,sy-5,1,.7,'#fff6c0')}
  else if(t==='hamsi'){ell(sx,sy-2,7.5,2.6,'#fff');for(let i=0;i<3;i++){ell(sx-3+i*3,sy-4-(i%2),3,1.2,'#9aa6ae');ell(sx-5+i*3,sy-4-(i%2),.9,1.2,'#5a6a74')}}
  else if(t==='kofte'){ell(sx,sy-2,7.5,2.6,'#fff');for(let i=0;i<3;i++)ell(sx-3+i*3,sy-4,2.4,1.8,'#7a3a1c');line(sx-5,sy-2.5,sx+5,sy-2.5,'#5aa84a',1.2)}
  else if(t==='lahana'){ell(sx,sy-2,7,2.4,'#fff');ell(sx,sy-5,6,3,'#4a7a3a');ell(sx,sy-5.5,4,1.6,'#6a9a4a')}
  else if(t==='kek'){ell(sx,sy-2,7,2.4,'#fff');poly([[sx-5,sy-3],[sx+5,sy-3],[sx,sy-10]],'#a8662a','#7a4a1a');ell(sx-1,sy-5,.9,.9,'#e8c070')}
  else if(t==='balikekmek'){ell(sx,sy-4,7.5,3.4,'#e8b060');line(sx-6,sy-5,sx+6,sy-5,'#9aa6ae',2.4);line(sx-5,sy-3,sx+5,sy-3,'#5aa84a',1)}
  else if(t==='misir'){ctx.save();ctx.translate(sx,sy-6);ctx.rotate(.5);ell(0,0,2.6,6,'#f5c830');ctx.restore();line(sx-2,sy-1,sx-4,sy-4,'#7aa83a',1.5)}
  else if(t==='koli'){ctx.fillStyle='#c8955a';ctx.fillRect(sx-8,sy-12,16,12);ctx.fillStyle='#a87540';ctx.fillRect(sx-8,sy-12,16,3);ctx.fillStyle='#e8d0a0';ctx.fillRect(sx-1.5,sy-12,3,12)}
}
function stackAt(st,sx,sy,step=7){for(let i=0;i<st.length;i++)item(st[i],sx,sy-i*step)}
function person(o,body,skin,hair,opt={}){
  const [sx,gy]=P(o.x,o.y),mv=(o.mvT||0)>0,ph=o.walk||0,sw=mv?Math.sin(ph):0,bob=mv?Math.abs(Math.cos(ph))*2:0,f=o.face||1,back=!!o.back,sit=opt.sit;
  const sy=gy-bob+(sit?6:0),leg=opt.leg||'#3a3a4a',dark=shade(body,.78),carry=opt.stack&&opt.stack.length;
  ell(sx,gy,9,4.5,'#0002');
  if(!sit){const k=sw*4.5*f;
    line(sx-3,sy-11,sx-3+k,gy-1-Math.max(0,sw)*2.5,leg,4.4);line(sx+3,sy-11,sx+3-k,gy-1-Math.max(0,-sw)*2.5,leg,4.4);
    ell(sx-3+k+f*1.2,gy-1-Math.max(0,sw)*2.5,3,1.8,'#2a1608');ell(sx+3-k+f*1.2,gy-1-Math.max(0,-sw)*2.5,3,1.8,'#2a1608')}
  const armBack=()=>{if(carry)return;line(sx-6.5*f,sy-23,sx-6.5*f-sw*3.5*f,sy-13,dark,3.6)};
  if(!back)armBack();
  ctx.fillStyle=body;ctx.beginPath();ctx.roundRect(sx-8,sy-27,16,17,6);ctx.fill();
  if(opt.jersey){ctx.save();ctx.beginPath();ctx.roundRect(sx-8,sy-27,16,17,6);ctx.clip();for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#8fc3e8':'#7a1f2e';ctx.fillRect(sx-8+i*4,sy-27,4,17)}ctx.restore();
    if(back){ctx.font='800 8px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='#7a1f2e';ctx.strokeText('61',sx,sy-15);ctx.fillStyle='#fff';ctx.fillText('61',sx,sy-15)}
    else{ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(sx-3,sy-27);ctx.lineTo(sx,sy-24);ctx.lineTo(sx+3,sy-27);ctx.fill()}}
  if(opt.kit){ctx.save();ctx.beginPath();ctx.roundRect(sx-8,sy-27,16,17,6);ctx.clip();const ex=back?sx-6:sx;ctx.fillStyle='#7a1f2e';ctx.fillRect(ex,sy-27,2.5,17);ctx.fillStyle='#8fc3e8';ctx.fillRect(ex+2.5,sy-27,2,17);ctx.restore();
    ctx.fillStyle='#8fc3e8';ctx.beginPath();ctx.roundRect(sx-6.5,sy-27.5,13,4,2);ctx.fill();
    if(back){ctx.font='800 8px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='#7a1f2e';ctx.strokeText('61',sx-1,sy-15);ctx.fillStyle='#fff';ctx.fillText('61',sx-1,sy-15)}}
  if(opt.apron&&!back&&!opt.jersey&&!opt.kit){ctx.fillStyle=opt.apron;ctx.beginPath();ctx.roundRect(sx-6,sy-21,12,12,3);ctx.fill()}
  if(opt.tie&&!back){ctx.fillStyle=opt.tie;ctx.fillRect(sx-1.5,sy-25,3,10)}
  if(back)armBack();
  if(carry){line(sx-6*f,sy-22,sx+7*f,sy-15,dark,3.6);line(sx+6*f,sy-22,sx+10*f,sy-15,dark,3.6)}
  else line(sx+6.5*f,sy-23,sx+6.5*f+sw*3.5*f,sy-13,dark,3.6);
  ell(sx,sy-33,7.5,7.5,skin);
  if(back){ctx.fillStyle=hair;ctx.beginPath();ctx.arc(sx,sy-33.5,7.7,Math.PI*.85,Math.PI*2.15);ctx.fill()}
  else{ctx.fillStyle=hair;ctx.beginPath();ctx.arc(sx,sy-34,7.6,Math.PI*1.05,Math.PI*1.95);ctx.fill();ctx.fillStyle='#2a1608';ctx.fillRect(sx+f*1.5-2.5,sy-34,2,2.2);ctx.fillRect(sx+f*1.5+1.5,sy-34,2,2.2);
    if(opt.mad){line(sx-4,sy-37,sx-1,sy-35.5,'#2a1608',1.5);line(sx+4,sy-37,sx+1,sy-35.5,'#2a1608',1.5)}}
  if(opt.fes){ctx.fillStyle='#b8261a';ctx.beginPath();ctx.moveTo(sx-6,sy-37);ctx.lineTo(sx-4.5,sy-46);ctx.lineTo(sx+4.5,sy-46);ctx.lineTo(sx+6,sy-37);ctx.fill();line(sx+3*f,sy-46,sx+4*f,sy-40,'#111',1.5)}
  if(carry)stackAt(opt.stack,sx+f*8,sy-14);
  if(opt.box)item('koli',sx,sy-40);
  if(opt.dress){const c=body;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(sx-5,sy-20);ctx.lineTo(sx+5,sy-20);ctx.lineTo(sx+8,gy-1);ctx.lineTo(sx-8,gy-1);ctx.fill();for(let i=0;i<4;i++){const q=(T*3+i*1.7)%1;ell(sx-5+i*3.5,sy-16+q*12,1,1,'#ffffffcc')}ctx.fillStyle=hair;ctx.fillRect(sx-6,sy-36,3,14);ctx.fillRect(sx+3,sy-36,3,14)}
  if(opt.horon){line(sx-6,sy-25,sx-13,sy-21,body,3.6);line(sx+6,sy-25,sx+13,sy-21,body,3.6)}
  if(opt.thr){line(sx-6,sy-25,sx-4,sy-46,body,3.6);line(sx+6,sy-25,sx+4,sy-46,body,3.6);box(o.x-.25,o.y-.1,.5,.2,.08,'#8a5128',1.75)}
  else if(opt.fist){const k=Math.sin(T*18)*5;line(sx+6,sy-25,sx+12,sy-36+k,body,3.6);ell(sx+12,sy-37+k,3,3,skin);line(sx-6,sy-25,sx-9,sy-14,body,3.6)}
  if(opt.kasik){const k=Math.sin(T*22)*4;line(sx-6,sy-25,sx-12,sy-30+k,body,3.4);line(sx+6,sy-25,sx+12,sy-30-k,body,3.4);for(const [hx,hy] of [[sx-12,sy-31+k],[sx+12,sy-31-k]]){ell(hx,hy-2,2.6,1.6,'#e0e0e0');ell(hx,hy+1,2.6,1.6,'#c8c8c8');ell(hx,hy-.5,2,2,skin)}}
  if(opt.cheer){line(sx-6,sy-25,sx-11,sy-41,body,3.6);line(sx+6,sy-25,sx+11,sy-41,body,3.6);ell(sx-11,sy-42,2.4,2.4,skin);ell(sx+11,sy-42,2.4,2.4,skin);if(opt.spoons){const k=(T*12|0)%2;ell(sx-11,sy-45-k,2.4,1.4,'#e0e0e0');ell(sx+11,sy-45-k,2.4,1.4,'#e0e0e0')}if(TR)for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#7a1f2e':'#8fc3e8';ctx.fillRect(sx-11+i*5.5,sy-46,5.5,4)}}
  if(opt.cue){line(sx-10*f,sy-30,sx+14*f,sy-8,'#c8955a',2.2);line(sx+11*f,sy-11,sx+14*f,sy-8,'#2a1608',2.2)}
  if(opt.ring){ctx.beginPath();ctx.ellipse(sx,gy,15,7.5,0,0,Math.PI*2);ctx.setLineDash([4,3]);ctx.strokeStyle='#4caf50';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])}
  if(opt.max&&carry>=opt.max)text('MAX',sx,sy-56,12,'#ffd34d');
}
function bubble(sx,sy,type,n,mad,pat){ctx.fillStyle=mad?'#ffdad4':'#fff';ctx.beginPath();ctx.roundRect(sx-17,sy-22,34,20,8);ctx.fill();if(mad){ctx.strokeStyle='#e2483a';ctx.lineWidth=2;ctx.stroke()}ctx.fillStyle=mad?'#ffdad4':'#fff';ctx.beginPath();ctx.moveTo(sx-4,sy-2);ctx.lineTo(sx,sy+3);ctx.lineTo(sx+4,sy-2);ctx.fill();item(type,sx-6,sy-5);ctx.font='800 13px "Baloo 2",sans-serif';ctx.fillStyle=mad?'#c0392b':'#2a1608';ctx.textAlign='center';ctx.fillText(mad?'✕':n,sx+8,sy-7);
  if(pat!=null){ctx.fillStyle='#0003';ctx.fillRect(sx-15,sy-25,30,3);ctx.fillStyle=pat>.5?'#4caf50':pat>.25?'#e8b04a':'#e2483a';ctx.fillRect(sx-15,sy-25,30*pat,3)}}
const dia=(a,r,f)=>poly([[a[0],a[1]-r],[a[0]+r,a[1]],[a[0],a[1]+r],[a[0]-r,a[1]]],f);
function bar(sx,sy,w,f,col){ctx.fillStyle='#0006';ctx.beginPath();ctx.roundRect(sx-w/2,sy,w,6,3);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(sx-w/2,sy,Math.max(3,w*f),6,3);ctx.fill()}

/* ---------- sahne ---------- */
function drawFloor(){
  {const rg=regOf(player.x,player.y);if(TR&&rg!=='zem'){drawRegion(REG[rg]);return}}
  if(BAS&&has('gizli')&&inBas(player.x,player.y)){drawBasFloor();for(const m of MATS){if(!inBas(m.x,m.y)||(m.need&&!has(m.need))||m.id==='yukari')continue;rect(m.x-.6,m.y-.5,1.2,1,'#c8202f');poly([P(m.x-.45,m.y-.35),P(m.x+.45,m.y-.35),P(m.x+.45,m.y+.35),P(m.x-.45,m.y+.35)],null,'#e8b04a',2);const tp=P(m.x,m.y);text(m.l,tp[0],tp[1]+5,11,'#ffe9b0')}
    for(const z of visibleZones()){if(!inBas(z.x,z.y))continue;const f=z.paid/z.p;rect(z.x-.8,z.y-.8,1.6,1.6,'#ffffff33');if(f>0)rect(z.x-.8,z.y+.8-1.6*f,1.6,1.6*f,'#4caf5088');ctx.setLineDash([6,5]);poly([P(z.x-.8,z.y-.8),P(z.x+.8,z.y-.8),P(z.x+.8,z.y+.8),P(z.x-.8,z.y+.8)],null,'#fff',2.5);ctx.setLineDash([]);const c=P(z.x,z.y);text(z.l,c[0],c[1]-6,12,'#fff');text(fmt(z.p-z.paid)+' ₺',c[0],c[1]+12,16,'#ffe17a')}
    for(const p of brkPads())if(inBas(p.x,p.y))0;return}
  poly([P(-8,-8),P(BX+4,-8),P(BX+4,26),P(-8,26)],TH.ground);drawOutside();
  poly([P(BX+.25,-12),P(BX+2.7,-12),P(BX+2.7,26),P(BX+.25,26)],'#5a5f66');
  for(let y=-12;y<26;y+=2)rect(BX+1.43,y,.12,1,'#f2f2f2');
  rect(0,BY,BX+.25,2.8,'#c9b8a0');
  for(let x=0;x<BX;x++)for(let y=0;y<BY;y++){if(ARK&&x>=ARK.x0&&y<LY.front){rect(x,y,1,1,(x+y)%2?'#b8895a':'#a87a4e');if((x*3+y*5)%7===0)dia(P(x+.5,y+.5),5,'#e8b04a44')}else if(LY.mac&&x>=LY.mac.x0&&y<LY.front)rect(x,y,1,1,(x%2)?((y%2)?'#6e2232':'#64202e'):((y%2)?'#2d5584':'#284e7a'));else if(LY.wing&&LY.wing.fl&&x>=LY.wing.x&&y<LY.front){rect(x,y,1,1,(x+y)%2?LY.wing.fl[0]:LY.wing.fl[1]);if((x*5+y*3)%6===0)dia(P(x+.5,y+.5),5,'#e8b04a44')}else if(LY.wing&&x>=LY.wing.x&&y<LY.front){rect(x,y,1,1,y<LY.wing.split?((x+y)%2?'#3a5a7a':'#345270'):((x+y)%2?'#c89a6a':'#b88a5a'))}else if(LY.yard==='garden'&&y>=LY.front){const path=x>=9&&x<11;rect(x,y,1,1,path?((x+y)%2?'#c8b8a0':'#b8a890'):((x*3+y)%3===0?'#6aa84f':(x+y)%2?'#7ab85a':'#72b052'))}else if(LY.front!=null&&y>=Math.floor(LY.front)){const c=((x*7+y*3)%3);rect(x,y,1,1,c===0?'#b8b0a4':c===1?'#a8a094':'#c4bcb0');poly([P(x+.5,y),P(x+1,y+.5),P(x+.5,y+1),P(x,y+.5)],null,'#00000018',1)}else rect(x,y,1,1,(x+y)%2?TH.fa:TH.fb)}
  if(LY.front!=null)rect(0,LY.front-.6,BX,.6,TH.fa);
  for(let x=0;x<BX;x++)for(let y=-4;y<0;y++)rect(x,y,1,1,x<LY.rx?((x+y)%2?TH.room:shade(TH.room,.92)):((x+y)%2?'#d6e3e6':'#c9d8dc'));
  if(!IZ)rect(10,BY-.6,2,1,'#b8361a');
  if(has('drive')){rect(BX-.05,11.5,.3,3.2,'#c9b8a0')}
  box(-.35,-4.35,BX+.35,.35,2.6,WALL);box(-.35,-4,.35,BY+4,2.6,WALL);
  wallPattern();
  poly([P(0,-4,2.1),P(BX,-4,2.1),P(BX,-4,2.25),P(0,-4,2.25)],'#e8b04a');poly([P(0,-4,2.1),P(0,BY,2.1),P(0,BY,2.25),P(0,-4,2.25)],'#e8b04a');
  if(LY.tv){const [y0,y1]=LY.tv,a=P(0,y0,2.05),b=P(0,y1,2.05),c=P(0,y1,1.05),d=P(0,y0,1.05);poly([a,b,c,d],'#1a1a1a');const a2=P(0,y0+.12,1.95),b2=P(0,y1-.12,1.95),c2=P(0,y1-.12,1.15),d2=P(0,y0+.12,1.15);poly([a2,b2,c2,d2],'#3f9a3a');const m1=P(0,(y0+y1)/2,1.95),m2=P(0,(y0+y1)/2,1.15);line(m1[0],m1[1],m2[0],m2[1],'#ffffffaa',1.5);for(let i=0;i<5;i++){const q=P(0,y0+.3+i*.33,1.3+((i*7)%5)*.12);ell(q[0],q[1],2,2,i%2?'#7a1f2e':'#4a8ad4')}const lb=P(0,(y0+y1)/2,2.25);text('Maç var!',lb[0],lb[1],10,'#ffe17a')}
  for(const y of LY.windows){const a=P(0,y,1.9),b=P(0,y+1.6,1.9),c=P(0,y+1.6,.9),d=P(0,y,.9);poly([a,b,c,d],closed?'#1a2a50':'#bfe6f5');poly([a,b,c,d],null,'#fff',3)}
  const tb=P(...LY.sign);ctx.font='800 18px "Baloo 2",sans-serif';const tw=Math.max(132,ctx.measureText(nm()).width+30);ctx.fillStyle=TH.sign;ctx.beginPath();ctx.roundRect(tb[0]-tw/2,tb[1]-34,tw,40,10);ctx.fill();text(nm(),tb[0],tb[1]-13,18,'#ffe9b0','#6b1a08');text(IZ?'Boyozcu · İzmir':PV?'Pavyon · Ankara':CITY.n+' · '+CITY.r,tb[0],tb[1]+2,11,'#fff','#6b1a08');
  if(hasD('hali')){const [kx,ky,kw,kd]=LY.kilim;rect(kx,ky,kw,kd,'#9a2a1a');rect(kx+.25,ky+.25,kw-.5,kd-.5,'#c94f3a');for(let x=kx+.5;x<kx+kw-.9;x+=1.1)for(let y=ky+.55;y<ky+kd-.9;y+=1.1)dia(P(x+.5,y+.5),9,(Math.round(x+y)%2)?'#e8b04a':'#2e6f8e')}
  if(hasD('cini')){const [c0,c1]=LY.cini,a=P(0,c0,1.75),b=P(0,c1,1.75),c=P(0,c1,.75),d=P(0,c0,.75);poly([a,b,c,d],'#fff');for(let y=c0+.1;y<c1-.1;y+=.5)for(let z=.85;z<1.7;z+=.4){dia(P(0,y+.25,z+.2),7,'#2a5fa8');dia(P(0,y+.25,z+.2),3,'#c94f3a')}poly([a,b,c,d],null,'#e8b04a',3)}
  if(TR)drawPadsIn('zem');else{  for(const m of MATS){if(m.need&&!has(m.need))continue;if(m.id==='kumar'){drawHatch(m);continue}if(m.id==='yukari')continue;rect(m.x-.6,m.y-.5,1.2,1,m.id==='pc'?'#2e6f8e':m.id==='kupon'?'#2a8a4a':m.id==='para'?'#2a8a4a':m.id.startsWith('c_')?'#c8202f':'#b8361a');poly([P(m.x-.45,m.y-.35),P(m.x+.45,m.y-.35),P(m.x+.45,m.y+.35),P(m.x-.45,m.y+.35)],null,'#e8b04a',2);const tp=P(m.x,m.y);text(m.l,tp[0],tp[1]+5,11,'#ffe9b0')}
}
  for(const id in ROOMS)if(!has(id)){const r=ROOMS[id];rect(r.x0,-4,r.x1-r.x0,4,'#0006')}
  if(LY.wing){const w=LY.wing;rect(w.x,-4,BX-w.x,4,'#0008');{const [i1,i2]=Object.keys(w.doors);if(!has(i1))rect(w.x,0,w.x2-w.x,w.split,'#0007');if(!has(i2))rect(w.x,w.split,w.x2-w.x,LY.front-w.split,'#0007')}if(ARK&&!has('arka'))rect(ARK.x0,0,BX-ARK.x0,LY.front,'#0007')}
  if(!TR){
  for(const z of visibleZones()){
    const f=z.paid/z.p;rect(z.x-.8,z.y-.8,1.6,1.6,'#ffffff55');
    if(f>0)rect(z.x-.8,z.y+.8-1.6*f,1.6,1.6*f,'#4caf5088');
    ctx.setLineDash([6,5]);poly([P(z.x-.8,z.y-.8),P(z.x+.8,z.y-.8),P(z.x+.8,z.y+.8),P(z.x-.8,z.y+.8)],null,'#fff',2.5);ctx.setLineDash([]);
    const c=P(z.x,z.y);text(z.l,c[0],c[1]-6,12,'#fff');text(fmt(z.p-z.paid)+' ₺',c[0],c[1]+12,16,'#ffe17a')}
  for(const p of brkPads()){const o=padPaid[p.key],f=o?o.paid/p.c:0;rect(p.x-.5,p.y-.45,1,.9,'#b8361acc');if(f>0)rect(p.x-.5,p.y+.45-.9*f,1,.9*f,'#4caf50aa');poly([P(p.x-.5,p.y-.45),P(p.x+.5,p.y-.45),P(p.x+.5,p.y+.45),P(p.x-.5,p.y+.45)],null,'#ffe17a',2);const c=P(p.x,p.y);text(p.tv?'📺 Yeni ekran':'🔨 Tamir',c[0],c[1]-2,11,'#fff');text(fmt(p.c-(o?o.paid:0))+' ₺',c[0],c[1]+11,11,'#ffe17a')}
  for(const p of upgPads()){const o=padPaid[p.key],f=o?o.paid/p.c:0;rect(p.x-.45,p.y-.45,.9,.9,'#2e8b8f99');if(f>0)rect(p.x-.45,p.y+.45-.9*f,.9,.9*f,'#4caf50aa');poly([P(p.x-.45,p.y-.45),P(p.x+.45,p.y-.45),P(p.x+.45,p.y+.45),P(p.x-.45,p.y+.45)],null,'#e8b04a',2);
    const c=P(p.x,p.y);text('▲ Sv.'+(p.l+2),c[0],c[1]-2,11,'#ffe17a');text(fmt(p.c-(o?o.paid:0))+' ₺',c[0],c[1]+11,11,'#fff')}}
}
function wallPattern(){
  const p=TH.pat,c=TH.pc,alongX=f=>{for(let x=0;x<BX;x+=.5)f(x,'x')},alongY=f=>{for(let y=-4;y<BY;y+=.5)f(y,'y')};
  const pt=(t,ax,z)=>ax==='x'?P(t,-4,z):P(0,t,z);
  const band=(z0,z1,col)=>{poly([P(0,-4,z0),P(BX,-4,z0),P(BX,-4,z1),P(0,-4,z1)],col);poly([P(0,-4,z0),P(0,BY,z0),P(0,BY,z1),P(0,-4,z1)],col)};
  if(p==='cini'){alongX(t=>dia(pt(t+.25,'x',1.35),5,c));alongY(t=>dia(pt(t+.25,'y',1.35),5,c))}
  else if(p==='stripe'){band(0,1.05,'#ffffff');band(1.05,1.15,c);for(const f of [alongX,alongY])f((t,ax)=>{if((t*2)%2===0){const a=pt(t+.25,ax,1.55);ell(a[0],a[1],5,5,'#e0559a');ell(a[0]+4,a[1]-3,3,3,'#f07ab4')}})}
  else if(p==='panel'){band(0,.9,shade(WALL,.75));for(const f of [alongX,alongY])f((t,ax)=>{const a=pt(t,ax,0),b=pt(t,ax,2.1);line(a[0],a[1],b[0],b[1],'#00000033',1.5)});band(.88,.95,c)}
  else if(p==='wave'){band(0,.7,'#2fa0a8');for(const f of [alongX,alongY])f((t,ax)=>{const a=pt(t+.25,ax,.75);ell(a[0],a[1],6,3,'#ffffffaa')})}
  else if(p==='arch'){for(const f of [alongX,alongY])f((t,ax)=>{if((t*2)%3!==0)return;const a=pt(t+.25,ax,.2),b=pt(t+.25,ax,1.5);ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(b[0],b[1]+8,9,12,0,Math.PI,0);ctx.lineTo(a[0]+9,a[1]);ctx.lineTo(a[0]-9,a[1]);ctx.fill()})}
  else if(p==='plank'){for(let z=.3;z<2.1;z+=.3)band(z,z+.03,c)}
  else if(p==='geo'){band(.9,1.8,'#f0e0c0');for(const f of [alongX,alongY])f((t,ax)=>{const a=pt(t+.25,ax,1.35);dia(a,8,c);ctx.fillStyle=WALL;ctx.fillRect(a[0]-4,a[1]-4,8,8);dia(a,3,'#f0e0c0')})}
}
function drawOutside(){
  const o=TH.out;
  if(o==='sea'){poly([P(-8,18.2),P(BX+.25,18.2),P(BX+.25,26),P(-8,26)],'#3a8fd0');for(let x=-6;x<22;x+=2)for(let y=19;y<26;y+=1.5){const a=P(x+(y%3),y);line(a[0]-8,a[1],a[0]+8,a[1],'#ffffff66',2)}
    for(const x of [1,5,9,15,19]){const p=P(x,17.4,0);box(x-.15,17.25,.3,.3,.8,'#7a5a3a');ell(p[0],p[1]-30,16,10,'#7a9a4a');ell(p[0]-8,p[1]-34,9,7,'#8aaa5a')}}
  else if(o==='beach'){poly([P(-8,18),P(BX+.25,18),P(BX+.25,26),P(-8,26)],'#3fb4d8');for(let x=-6;x<22;x+=3){const a=P(x,18.3);line(a[0]-10,a[1],a[0]+10,a[1],'#fff',3)}
    for(const x of [1.5,6,13,17.5]){const p=P(x,16.6,0),q=P(x,16.6,2.6);line(p[0],p[1],q[0]+6,q[1],'#8a5a2a',5);for(let k=0;k<5;k++){const ang=k*1.25;line(q[0]+6,q[1],q[0]+6+Math.cos(ang)*22,q[1]+Math.sin(ang)*9-4,'#3f9a3a',4)}}
    for(const x of [4,10,15.5]){const p=P(x,17.2,1.3),b=P(x,17.2,0);line(b[0],b[1],p[0],p[1],'#fff',2);ctx.fillStyle='#e8764a';ctx.beginPath();ctx.ellipse(p[0],p[1],18,7,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(p[0],p[1],9,7,0,Math.PI,0);ctx.fill()}}
  else if(o==='city'){for(let x=-2;x<24;x+=2.6){const h=3+((x*7)%5);box(x,-8.5,2,2,h,'#6a7080');for(let z=.6;z<h-.3;z+=.8)for(let k=0;k<3;k++)rect(x+.3+k*.55,-6.5,.3,.02,'#ffe9a0',z)}}
  else if(o==='chimney'){for(let x=-1;x<24;x+=2.3){const b=P(x,-6.5,0),t=P(x,-6.5,3+((x*3)%2));ctx.fillStyle='#d8b090';ctx.beginPath();ctx.moveTo(b[0]-18,b[1]);ctx.lineTo(t[0]-4,t[1]+6);ctx.lineTo(t[0]+4,t[1]+6);ctx.lineTo(b[0]+18,b[1]);ctx.fill();ell(t[0],t[1]+4,9,6,'#8a5a3a');ell(b[0]-4,b[1]-30,3,4,'#5a3a2a')}}
  else if(o==='tea'){for(let y=16.4;y<26;y+=.7)poly([P(-8,y),P(BX+.25,y),P(BX+.25,y+.35),P(-8,y+.35)],'#3f7a32');for(let x=-6;x<-.5;x+=.7)poly([P(x,-6),P(x+.35,-6),P(x+.35,15),P(x,15)],'#3f7a32')}
  else if(o==='stone'){for(let x=-6;x<22;x+=1.2)for(let y=15.6;y<24;y+=1)rect(x+(y%2)*.6,y,1,.8,'#c49a6c')}
}
function drawSky(){if(TH.out!=='chimney')return;for(let i=0;i<4;i++){const x=2+i*5.5+Math.sin(T*.2+i)*1.5,p=P(x,-9,7+i%2*1.5+Math.sin(T*.5+i)*.3);const col=['#e2483a','#e8b04a','#3f7fc4','#7aa83a'][i];
  ell(p[0],p[1],16,19,col);ctx.fillStyle='#ffffff44';ctx.fillRect(p[0]-3,p[1]-19,6,38);line(p[0]-8,p[1]+15,p[0]-4,p[1]+28,'#5a3a2a',1);line(p[0]+8,p[1]+15,p[0]+4,p[1]+28,'#5a3a2a',1);ctx.fillStyle='#7a4a2a';ctx.fillRect(p[0]-5,p[1]+27,10,7)}}
const WALLH=.7;
function wallSegs(L){
  for(let x=0;x<BX;x+=.5){let d=null;for(const id in ROOMS){const dc=ROOMS[id].door;if(x>=dc-.5&&x<dc+.5)d=id}
    if(d){if(x===ROOMS[d].door-.5)L.push([ROOMS[d].door,()=>drawDoor(d,ROOMS[d].door)]);continue}
    L.push([x+.39,()=>{box(x,-.14,.5,.28,WALLH,WALL);rect(x,-.14,.5,.28,'#e8b04a',WALLH)}])}
  if(LY.wing){const w=LY.wing;
    for(let y=0;y<LY.front;y+=.5){let door=null;for(const id of Object.keys(w.doors))if(y>=w.doors[id]-.6&&y<w.doors[id]+.6)door=id;
      if(door){if(!has(door)&&Math.abs(y-(w.doors[door]-.6))<.01)L.push([w.x+w.doors[door]+.2,()=>{box(w.x-.08,w.doors[door]-.6,.16,1.2,1.3,'#8a5128')}]);continue}
      L.push([w.x+.14+y+.25,()=>{box(w.x-.14,y,.28,.5,WALLH,WALL);rect(w.x-.14,y,.28,.5,'#e8b04a',WALLH)}])}
    if(LY.mac)macWalls(L);if(ARK)arkaWalls(L);if(TR)regionWalls(L);
    for(let x=w.x;x<w.x2;x+=.5)L.push([x+.25+w.split+.14,()=>{box(x,w.split-.14,.5,.28,WALLH,WALL);rect(x,w.split-.14,.5,.28,'#e8b04a',WALLH)}]);
    for(const id of Object.keys(w.doors)){const p=P(w.x,w.doors[id],1.85);L.push([w.x+w.doors[id]+.3,()=>{ctx.font='800 12px "Baloo 2",sans-serif';const lb=(w.labels||{})[id]||(id==='bilardo'?'Bilardo Salonu':'Tavla Salonu'),tw2=ctx.measureText(lb).width+14;ctx.fillStyle='#fff6e6';ctx.beginPath();ctx.roundRect(p[0]-tw2/2,p[1]-14,tw2,18,6);ctx.fill();ctx.fillStyle=TH.sign;ctx.textAlign='center';ctx.fillText(lb,p[0],p[1])}])}}
  for(let y=-4;y<0;y+=.5)L.push([LY.rx+.14+y+.25,()=>{box(LY.rx-.14,y,.28,.5,WALLH,WALL);rect(LY.rx-.14,y,.28,.5,'#e8b04a',WALLH)}]);
  if(LY.facade){const f=LY.front;for(const [a2,b2] of LY.facade)for(let x=a2;x<b2-.01;x+=.5){const w=Math.min(.5,b2-x);L.push([x+w/2+f+.1,()=>{if(LY.yard){box(x,f-.08,w,.16,.55,'#8a5128');rect(x,f-.1,w,.2,'#6a3a1c',.55)}else{box(x,f-.1,w,.2,.75,'#f7f5f0');rect(x,f-.1,w,.2,WALL,.75)}}])}
    if(!LY.yard)L.push([COUNTER.cx+COUNTER.cy+2.2,()=>{const z=2.15,x0=COUNTER.x-.3,x1=COUNTER.x+COUNTER.w+.3;for(const x of [x0,x1]){const a=P(x,f+.9,0),b=P(x,f+.9,z);line(a[0],a[1],b[0],b[1],'#6a7a8a',3)}
      ctx.globalAlpha=.82;for(let i=0;i<10;i++){const xa=x0+(x1-x0)*i/10,xb=x0+(x1-x0)*(i+1)/10;poly([P(xa,f-.4,z+.35),P(xb,f-.4,z+.35),P(xb,f+1,z),P(xa,f+1,z)],i%2?'#ffffff':TH.wall)}ctx.globalAlpha=1}]);}
}
/* ---------- pavyon (Ankara) ---------- */
let pvDance=0,pvT=25,pvBoost=0,bills=[];
function pvUpdate(dt){if(!PV)return;for(const t of TB)if(t.occ&&t.occ.kd>0)t.occ.kd-=dt;if(!has('sahne'))return;pvBoost=Math.max(0,pvBoost-dt);pvDance=Math.max(0,pvDance-dt);
  for(const b of bills)b.t+=dt/b.d;bills=bills.filter(b=>b.t<1);
  if(closed)return;pvT-=dt;if(pvT<=0){pvT=35+Math.random()*20;oyunHavasi()}
  for(const t of TB){const g=t.occ;if(!g||g.phase!=='play')continue;if(Math.random()<dt*.05){const v=Math.round((4+Math.random()*10)*kaz());piles.sahne.v+=v;S.ds.tip+=v;for(let k=0;k<5;k++)bills.push({x0:t.x,y0:t.y,x1:9+Math.random()*3,y1:.6+Math.random()*1.6,t:-k*.08,d:.9});float(t.x,t.y,pick(['Ankara\'nın bağları!','Yaşa be!','Çal be!','💸 Al bunu da!']),'#ffe17a')}}}
function oyunHavasi(){pvDance=11;playAnkara();const p=P(10.5,1.2);float(10.5,1.4,'🎶 Oyun havası!','#ffe17a')}
function paraSac(){if(S.money<100){toast('Para saçmak için en az 100 ₺ lazım');return}S.money-=100;S.rating=Math.min(5,S.rating+.05);pvBoost=60;
  for(let k=0;k<14;k++)bills.push({x0:player.x,y0:player.y,x1:8.5+Math.random()*4,y1:.5+Math.random()*1.8,t:-k*.06,d:.8});
  banner('Para saçtın! Bahşişler ×2 💸',2600);oyunHavasi();buzz(30);store()}
function drawStage(L){const st=LY.stage,on=has('sahne');
  L.push([st.x0+.2,()=>{poly([P(st.x0,.14,.45),P(st.x1,.14,.45),P(st.x1,.14,2.7),P(st.x0,.14,2.7)],on?'#7a0f24':'#3a0a14');
    for(let x=st.x0+.25;x<st.x1;x+=.5){const a=P(x,.15,.45),b=P(x,.15,2.7);line(a[0],a[1],b[0],b[1],on?'#5a0a1a':'#2a060e',3)}
    poly([P(st.x0,.15,2.45),P(st.x1,.15,2.45),P(st.x1,.15,2.7),P(st.x0,.15,2.7)],'#e8b04a');
    box(st.x0,0,st.x1-st.x0,st.d,.45,'#2a0a14');poly([P(st.x0,0,.45),P(st.x1,0,.45),P(st.x1,st.d,.45),P(st.x0,st.d,.45)],on?'#4a1028':'#2a0a14');
    for(let x=st.x0+.3;x<st.x1;x+=.6){const p=P(x,st.d,.22);ell(p[0],p[1],2.5,2.5,on?((Math.floor(T*4)+x*1.7|0)%3===0?'#ffe17a':'#c8a040'):'#555')}
    const n=P((st.x0+st.x1)/2,.15,2.95);ctx.save();ctx.shadowColor='#ff4dd2';ctx.shadowBlur=on?16:0;text('★ PAVYON ★',n[0],n[1],20,on?'#ff8ae8':'#6a4a5a');ctx.restore();
    if(!on){const p=P((st.x0+st.x1)/2,1.3,.5);text('Sahne kapalı',p[0],p[1],13,'#aaa')}}]);
  if(!on)return;
  const mus=[{x:7.8,y:1.1,b:'#1a1a1a',ins:'darbuka'},{x:9.1,y:.8,b:'#2a2a3a',ins:'baglama'},{x:12.3,y:1.2,b:'#6a1a2a',ins:'kasik'},{x:13.4,y:.9,b:'#1a1a1a',ins:'klarnet'}];
  for(const m of mus){const o={x:m.x,y:m.y,face:1,walk:0,mvT:0};L.push([m.x+m.y+.5,()=>{ctx.save();ctx.translate(0,-14);if(m.ins==='org'){box(m.x-.5,m.y+.25,1,.35,.5,'#111',.45);rect(m.x-.45,m.y+.28,.9,.12,'#f2f2f2',.96)}
    person(o,m.b,'#d9a273','#2a1a10',{sit:m.ins==='darbuka'||m.ins==='baglama',tie:'#b8261a',leg:'#1a1a1a',kasik:m.ins==='kasik'});const p=P(m.x,m.y,.45);
    if(m.ins==='baglama')drawBaglama(p[0],p[1]+6);
    if(m.ins==='darbuka'){ell(p[0]+7,p[1]-12,5,3,'#e8d0a0');ctx.fillStyle='#b8661e';ctx.fillRect(p[0]+3,p[1]-12,8,9);const h=Math.abs(Math.sin(T*(pvDance>0?16:8)))*4;ell(p[0]+4,p[1]-16-h,2.5,2.5,'#d9a273')}
    if(m.ins==='klarnet'){line(p[0]+2,p[1]-34,p[0]+10,p[1]-18,'#111',2.5);ell(p[0]+10,p[1]-18,2.5,1.6,'#c8a040')}ctx.restore()}])}
  const sg={x:10.9,y:1.3,face:1,walk:0,mvT:0};L.push([sg.x+sg.y+.5,()=>{ctx.save();const sw=Math.sin(T*(pvDance>0?6:2.5))*2;ctx.translate(sw,-14);person(sg,'#e8b04a','#f2c9a0','#2a1a10',{leg:'#1a1a1a',cheer:pvDance>0&&(T*2|0)%2===0});const p=P(sg.x,sg.y,.45);line(p[0]+4,p[1]-30,p[0]+7,p[1]-20,'#333',2);ell(p[0]+4,p[1]-31,2.5,2.5,'#555');
    for(let k=0;k<4;k++){const ph=(T*.7+k*.25)%1;ctx.globalAlpha=1-ph;text(k%2?'♪':'♫',p[0]+12+ph*24+Math.sin(ph*8)*4,p[1]-40-ph*40,14,'#ffe17a');ctx.globalAlpha=1}ctx.restore()}])}
function drawPVlights(){if(!PV||!has('sahne'))return;const cols=['#ff4dd2','#4dd2ff','#ffe17a','#7aff8a'];
  for(let k=0;k<3;k++){const a=T*(pvDance>0?2:.7)+k*2.1,tx=10.5+Math.cos(a)*2.4,ty=1.4+Math.sin(a)*.9,top=P(7.5+k*3,0,3.6),g=P(tx,ty,.45);ctx.fillStyle=cols[(k+(T*.3|0))%4]+'22';ctx.beginPath();ctx.moveTo(top[0]-4,top[1]);ctx.lineTo(top[0]+4,top[1]);ctx.lineTo(g[0]+26,g[1]);ctx.lineTo(g[0]-26,g[1]);ctx.fill();ell(g[0],g[1],26,10,cols[(k+(T*.3|0))%4]+'33')}
  for(const b of bills){if(b.t<0)continue;const u=b.t,x=b.x0+(b.x1-b.x0)*u,y=b.y0+(b.y1-b.y0)*u,z=1.4+2.5*u*(1-u)+(1-u)*.2;const p=P(x,y,z);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(u*12+b.x1);ctx.fillStyle='#6abf6a';ctx.fillRect(-6,-3,12,6);ctx.fillStyle='#3a8a3a';ctx.fillRect(-2,-2,4,4);ctx.restore()}}
function playAnkara(){const a=ac;if(!a||G.mute)return;const v=.8,t=a.currentTime+.1,b=.15;
  const D=587,Eb=622,Fs=740,G5=784,A=880,Bb=932,C=1047,D6=1175;
  const pA=[A,A,Bb,A,G5,Fs,G5,A,A],pB=[D6,C,Bb,A,Bb,A,G5,Fs,G5],pC=[G5,Fs,Eb,D,Eb,Fs,G5,Fs,D];
  const mel=[...pA,...pA,...pB,...pC,...pA,...pB,...pC,...pC];
  const acc=[1,0,1,0,1,0,1,0,0];
  for(let i=0;i<72;i++){const t0=t+i*b,k=i%9;
    if(k===0||k===4)note(t0,95,.18,'sine',.22*v,48);else if(acc[k]||k===8)noiseHit(t0,.05,.12*v,2800);
    kem(t0,mel[i%mel.length],b*1.05,.045*v)}}
function drawBaglama(x,y){ctx.save();ctx.translate(x+4,y-20);ctx.rotate(-.5);ctx.fillStyle='#8a4a1c';ctx.beginPath();ctx.ellipse(0,0,7,5,0,0,7);ctx.fill();ctx.fillStyle='#5a2a10';ctx.beginPath();ctx.arc(-1,0,1.6,0,7);ctx.fill();ctx.fillStyle='#6a3a1c';ctx.fillRect(5,-1.2,22,2.4);ctx.fillStyle='#e8d0a0';ctx.fillRect(25,-2,4,4);ctx.restore();
  const k=Math.sin(T*(pvDance>0?24:12))*2;line(x+2,y-18+k,x+6,y-21,'#d9a273',3)}
const KONS=[['#c8207a','#2a1208','#f2c9a0'],['#7a1ab0','#c89040','#f2c9a0'],['#d8a020','#1a0a08','#d9a273'],['#1a8ac8','#6a2a10','#f2d0b0']];
function drawKons(o,k){const [dress,hair,skin]=KONS[k%4],[sx0,gy]=P(o.x,o.y),mv=(o.mvT||0)>0,d=o.dn&&!mv;
  const sway=d?Math.sin(T*4.2+k)*3.2:0,bob=mv?Math.abs(Math.cos((o.walk||0)))*1.5:d?Math.abs(Math.sin(T*8.4+k))*1.5:0,sx=sx0+sway,sy=gy-bob,f=d?(Math.sin(T*.9+k)>0?1:-1):(o.face||1);
  ell(sx0,gy,9,4,'#0003');
  const st=mv?Math.sin(o.walk||0)*2:0;line(sx-2,gy-2,sx-2+st,gy,'#1a1a1a',2);line(sx+2,gy-2,sx+2-st,gy,'#1a1a1a',2);
  ctx.fillStyle=hair;ctx.beginPath();ctx.ellipse(sx-f*1,sy-30,8.5,10,0,0,7);ctx.fill();
  ctx.fillStyle=dress;ctx.beginPath();ctx.moveTo(sx-5,sy-28);ctx.lineTo(sx+5,sy-28);ctx.quadraticCurveTo(sx+6,sy-20,sx+4,sy-17);ctx.lineTo(sx+9+sway*.4,gy-2);ctx.quadraticCurveTo(sx,gy+1,sx-9+sway*.4,gy-2);ctx.lineTo(sx-4,sy-17);ctx.quadraticCurveTo(sx-6,sy-20,sx-5,sy-28);ctx.fill();
  ctx.fillStyle='#ffffff26';ctx.beginPath();ctx.moveTo(sx-1,sy-17);ctx.lineTo(sx+2,sy-17);ctx.lineTo(sx+5,gy-3);ctx.lineTo(sx+1,gy-3);ctx.fill();
  for(let i=0;i<6;i++){const q=(T*2.5+i*.37)%1;ell(sx-6+((i*7)%12),sy-24+q*(gy-sy+18),1,1,'#fff'+(q<.5?'e':'6'))}
  rect2(sx-4.5,sy-18.5,9,1.6,'#e8b04a');
  const a=d?Math.sin(T*4.2+k):0;
  if(d){line(sx-5,sy-26,sx-10,sy-35-a*3,skin,2.6);line(sx-10,sy-35-a*3,sx-6,sy-44-a*2,skin,2.4);line(sx+5,sy-26,sx+12,sy-28+a*4,skin,2.6);line(sx+12,sy-28+a*4,sx+16,sy-33+a*5,skin,2.2)}
  else{line(sx-5,sy-26,sx-6.5,sy-15,skin,2.6);line(sx+5,sy-26,sx+6.5,sy-15,skin,2.6)}
  ell(sx,sy-33,6.8,7.2,skin);
  ctx.fillStyle=hair;ctx.beginPath();ctx.arc(sx,sy-34.5,7.2,Math.PI*1.0,Math.PI*2.0);ctx.fill();ctx.fillRect(sx-7.5,sy-35,2.6,12);ctx.fillRect(sx+4.9,sy-35,2.6,12);
  ctx.fillStyle='#2a1608';ctx.fillRect(sx+f*1.5-2.5,sy-33.5,2,2);ctx.fillRect(sx+f*1.5+1.5,sy-33.5,2,2);ctx.fillStyle='#c8202f';ctx.fillRect(sx+f*1.5-1,sy-29.5,2.4,1.3);
  ell(sx-6.5,sy-30,1.2,1.2,'#ffd34d');ell(sx+6.5,sy-30,1.2,1.2,'#ffd34d');
  if(d&&pvDance>0){const kk=(T*12|0)%2;ell(sx-6,sy-46-kk,2.4,1.4,'#e0e0e0');ell(sx+16,sy-35+a*5-kk,2.4,1.4,'#e0e0e0')}}
function rect2(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function pvRooms(L){for(const t of TB){if(t.kind!=='oda'||!tableOn(t))continue;const lv=S.lv.oda||0,y0=t.y<7.5?0:7.5,on=t.occ&&t.occ.phase!=='arrive';
    L.push([22.4+y0+.4,()=>{box(23.2,y0+.25,6.6,.45,.45,'#6a0820');box(23.2,y0+.15,6.6,.14,1,'#4a0618');for(let i=0;i<6;i++)ell(...P(23.8+i*1.1,y0+.5,.5),4,2,'#ffffff22');
      if(lv>=1){for(const x of [23,30.4]){box(x-.2,y0+.3,.4,.4,1.2,'#2a1a10');const p=P(x,y0+.5,1.4);ell(p[0],p[1]-6,9,8,'#3f8a4a')}}
      const n=P(26.6,y0+.15,2.1);text(y0?'★★ VIP':'★ ÖZEL',n[0],n[1],13,'#ffe17a','#2a0810')}]);
    const m={x:t.x+2.7,y:t.y,face:-1,walk:0,mvT:0};L.push([m.x+m.y,()=>{person(m,'#2a2a3a','#d9a273','#2a1a10',{sit:1,tie:'#b8261a',leg:'#1a1a1a'});const p=P(m.x,m.y);if(on)drawBaglama(p[0]-8,p[1]+6)}]);
    if(lv>=3)L.push([t.x+t.y+3,()=>{}])}}
function pvRoomLights(){if(!PV)return;for(const t of TB){if(t.kind!=='oda'||!tableOn(t))continue;const lv=S.lv.oda||0;for(const dx of [-1,1]){const top=P(t.x+dx,t.y,3.4),p=P(t.x+dx,t.y,2.4);line(top[0],top[1],p[0],p[1],'#c8a040',1.2);ell(p[0],p[1],10,5,'#e8b04a');for(let i=0;i<6;i++)ell(p[0]-8+i*3.2,p[1]+4+(i%2)*2,1.4,2.2,'#fff8e0');ctx.fillStyle='#ffe9a0'+(lv>=2?'26':'14');ctx.beginPath();ctx.arc(p[0],p[1]+10,lv>=2?34:24,0,7);ctx.fill()}}
  for(const t of TB){if(t.kind!=='loca'||!tableOn(t))continue;const lv=S.lv.loca||0;if(lv>=1)for(const dy of [-1.4,1.4]){const a=P(t.x-1.05,t.y+dy,0),b=P(t.x-1.05,t.y+dy,2.2);line(a[0],a[1],b[0],b[1],'#e8b04a',2.2);ctx.fillStyle='#9a1030cc';ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.quadraticCurveTo(b[0]+(dy<0?12:-12),b[1]+30,b[0]+(dy<0?4:-4),a[1]-6);ctx.lineTo(b[0],a[1]-6);ctx.fill()}
    if(lv>=2){const p=P(t.x+.3,t.y,2.3);ell(p[0],p[1],7,3.5,'#e8b04a');ctx.fillStyle='#ffe9a01c';ctx.beginPath();ctx.arc(p[0],p[1]+12,26,0,7);ctx.fill()}
    if(lv>=3){const p=P(t.x+1.2,t.y,2.4);ctx.save();ctx.shadowColor='#ff4dd2';ctx.shadowBlur=10;text('VIP',p[0],p[1],12,'#ff8ae8');ctx.restore()}}}
/* ---------- maç odası ---------- */
let flying=[],debris=[];
const MT={min:0,h:0,a:0,cel:0,sad:0,end:0,party:0,riot:0,clap:6,ball:[.5,.5],bv:[.3,.2]};
const macOn=()=>!!(LY.mac&&has('mac'));
const inMac=(x,y)=>LY.mac&&x>LY.mac.x0&&x<LY.mac.x1&&y>0&&y<LY.front;
function macWalls(L){const m=LY.mac,f=LY.front,X1=m.x1;if(!has('mac'))return;
  L.push([m.x0-.5,()=>{for(let x=m.x0;x<X1;x+=1)box(x,-.14,1,.28,2.6,((x-m.x0)%2)?'#7a1f2e':'#2f5d94');
    poly([P(m.x0,.14,2.45),P(X1,.14,2.45),P(X1,.14,2.6),P(m.x0,.14,2.6)],'#e8b04a');
    for(let x=m.x0+.3;x<X1-.2;x+=.6){const a=P(x,.15,2.42),b=P(x+.5,.15,2.42),c=P(x+.25,.15,2.12);poly([a,b,c],(Math.round((x-m.x0)/.6)%2)?'#7a1f2e':'#8fc3e8')}
    const n2=P(X1-1.2,.15,1.35);text('61',n2[0],n2[1],30,'#fff','#2a1608');
    for(let i=0;i<8;i++){const x=X1-1.8,a=P(x+i*.14,.16,1.95),b=P(x+i*.14+.14,.16,1.95),c=P(x+i*.14+.14,.16,1.75),d=P(x+i*.14,.16,1.75);poly([a,b,c,d],i%2?'#7a1f2e':'#8fc3e8')}
    box(m.x0-.35,0,.35,f,2.6,'#2f5d94');poly([P(m.x0,0,2.45),P(m.x0,f,2.45),P(m.x0,f,2.6),P(m.x0,0,2.6)],'#e8b04a');
    const sg=P(m.x0,10.8,1.9);text('⚽ MAÇ KATI',sg[0],sg[1],15,'#8fc3e8','#7a1f2e');
    drawTV()}]);
  L.push([m.x0+1.05+.4,()=>{box(m.x0+.35,.15,1.4,.45,.95,'#2a8a4a');box(m.x0+.3,.1,1.5,.55,.08,'#1f6a3a',.95);box(m.x0+.5,.2,.5,.3,.35,'#222',.98);const p=P(m.x0+1.05,.4,1.75);text('KUPON',p[0],p[1],13,'#fff','#1f6a3a');for(let i=0;i<3;i++){const q=P(m.x0+1.3+i*.12,.35,1.05);ctx.fillStyle='#fff';ctx.fillRect(q[0]-3,q[1]-6,6,8);ctx.fillStyle='#e2483a';ctx.fillRect(q[0]-2,q[1]-4,4,1)}}]);
  for(let y=0;y<f;y+=.5)L.push([X1+y+.25,()=>{box(X1-.14,y,.28,.5,WALLH,WALL);rect(X1-.14,y,.28,.5,'#e8b04a',WALLH)}]);
  for(let x=m.x0;x<X1;x+=.5){if(Math.abs(x+.25-REG.mac.mat[0])<1.1)continue;L.push([x+.25+f+.1,()=>{box(x,f-.14,.5,.28,WALLH,WALL);rect(x,f-.14,.5,.28,'#e8b04a',WALLH)}])}}
function drawTV(){const m=LY.mac,x0=m.gx-3,x1=m.gx+3,y=.5,z0=.75,z1=2.35;
  box(m.gx-.15,.2,.3,.2,z0,'#2a2a2a');
  poly([P(x0,y,z1),P(x1,y,z1),P(x1,y,z0),P(x0,y,z0)],'#111');
  const X0=x0+.12,X1=x1-.12,Z0=z0+.12,Z1=z1-.3;
  const q=(u,v)=>P(X0+(X1-X0)*u,y+.01,Z0+(Z1-Z0)*v);
  if(S.tvBrk){poly([q(0,1),q(1,1),q(1,0),q(0,0)],'#0d1218');const c0=q(.42,.55);for(let i=0;i<9;i++){const a=i*.7+.3,r=40+((i*13)%5)*9;line(c0[0],c0[1],c0[0]+Math.cos(a)*r,c0[1]+Math.sin(a)*r*.6,'#cfe6f0',1.4);const m=q(.42+Math.cos(a)*.12,.55+Math.sin(a)*.2);line(m[0]-6,m[1],m[0]+5,m[1]+4,'#cfe6f0aa',1)}
    ell(c0[0],c0[1],6,4,'#cfe6f0');if(macOn()&&MT.riot<=0){const p=q(.5,.25);text('EKRAN KIRIK',p[0],p[1],13,'#ff8a7a','#000')}return}
  const on=macOn()&&!closed;
  if(!on){poly([q(0,1),q(1,1),q(1,0),q(0,0)],'#1a2a3a');return}
  poly([q(0,1),q(1,1),q(1,0),q(0,0)],MT.cel>0&&(T*8|0)%2?'#4fb04a':'#3a9a3a');
  for(let i=0;i<6;i++)if(i%2)poly([q(i/6,1),q((i+1)/6,1),q((i+1)/6,0),q(i/6,0)],'#ffffff10');
  let a=q(.5,1),b=q(.5,0);line(a[0],a[1],b[0],b[1],'#ffffffaa',1.5);const c=q(.5,.5);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(c[0],c[1],14,9,0,0,7);ctx.stroke();
  for(const u of [0,1]){const g1=q(u,.35),g2=q(u,.65);line(g1[0],g1[1],g2[0],g2[1],'#fff',3)}
  for(let i=0;i<10;i++){const home=i<5,u=home?.15+((i*.13+Math.sin(T*.7+i)*.08+MT.ball[0]*.3)%.55):.4+((i*.11+Math.cos(T*.6+i)*.08+MT.ball[0]*.3)%.55),v=.12+((i*.23+Math.sin(T*.9+i*2)*.1)%0.8);const p=q(u,v);ell(p[0],p[1]-2,2.6,3.2,home?(i%2?'#7a1f2e':'#8fc3e8'):'#f2f2f2')}
  const bp=q(MT.ball[0],MT.ball[1]);ell(bp[0],bp[1],2,2,'#fff');
  const sb=P(m.gx,y,z1-.02);ctx.fillStyle='#000c';ctx.fillRect(sb[0]-82,sb[1]-1,164,17);ctx.font='800 11px "Baloo 2",sans-serif';ctx.textAlign='center';
  ctx.fillStyle='#8fc3e8';ctx.fillText('BORDO-MAVİ',sb[0]-42,sb[1]+11);ctx.fillStyle='#fff';ctx.fillText(MT.h+' - '+MT.a,sb[0]+18,sb[1]+11);ctx.fillStyle='#ffe17a';ctx.fillText(MT.end>0?'MS':Math.floor(MT.min)+"'",sb[0]+60,sb[1]+11);
  if(MT.cel>0){const p=q(.5,.55);text('GOOOL!',p[0],p[1],22+Math.sin(T*14)*3,'#ffe17a','#7a1f2e')}}
function danceSpot(k){const a=k/Math.max(1,MT.dn)*Math.PI*2+(MT.dang||0);return [LY.mac.gx+.1+Math.cos(a)*MT.rx,2.35+Math.sin(a)*MT.ry]}
function macGroups(){return TB.filter(t=>t.kind==='mac'&&t.occ&&t.occ.phase!=='arrive')}
function macUpdate(dt){if(!macOn())return;
  MT.cel=Math.max(0,MT.cel-dt);MT.sad=Math.max(0,MT.sad-dt);
  MT.ball[0]+=MT.bv[0]*dt;MT.ball[1]+=MT.bv[1]*dt;for(const k of [0,1]){if(MT.ball[k]<.05||MT.ball[k]>.95){MT.bv[k]*=-1;MT.ball[k]=Math.max(.05,Math.min(.95,MT.ball[k]))}}if(Math.random()<dt*.6)MT.bv=[(Math.random()-.5)*.8,(Math.random()-.5)*.6];
  if(MT.party>0){MT.party-=dt;MT.dang=(MT.dang||0)+dt*.45}
  if(MT.riot>0){MT.riot-=dt;MT.thr=(MT.thr||0)-dt;const fans=(MT.fans||[]).filter(c=>c.st==='seat');
    if(MT.thr<=0&&fans.length){MT.thr=.18+Math.random()*.25;const c=pick(fans),tv=MT.tvHit<3&&Math.random()<.35;
      const tx=tv?LY.mac.gx+(Math.random()-.5)*4.5:LY.mac.x0+1+Math.random()*(LY.mac.x1-LY.mac.x0-2),ty=tv?.55:1+Math.random()*12.4,tz=tv?.9+Math.random()*1.3:0;
      flying.push({x0:c.x,y0:c.y,x1:tx,y1:ty,z1:tz,t:0,d:.7+Math.random()*.4,tv,rot:Math.random()*6,col:pick(['#8a5128','#6a3a1c','#a0643a'])});c.thrT=.35}
    if(MT.brkQ&&MT.brkQ.length&&Math.random()<dt*1.2){const i=MT.brkQ.shift();if(!S.brk.includes(i)){S.brk.push(i);const t=TB[i];crash(.25);for(let k=0;k<4;k++)debris.push({x:t.x+(Math.random()-.5)*2,y:t.y+(Math.random()-.5)*1.4,rot:Math.random()*6,life:60,col:'#8a5128'})}}
    if(MT.riot<=0){if(MT.brkQ)MT.brkQ.forEach(i=>{if(!S.brk.includes(i))S.brk.push(i)});MT.brkQ=null;buildSolids();store()}}
  for(const f of flying){f.t+=dt/f.d;if(f.t>=1&&!f.done){f.done=1;if(f.tv){MT.tvHit++;if(!S.tvBrk){S.tvBrk=1;banner('Ekranı kırdılar! 📺💥',2400);store()}glass()}else crash(.12);debris.push({x:f.x1,y:f.tv?1:f.y1,rot:f.rot,life:60,col:f.col})}}
  flying=flying.filter(f=>!f.done);for(const d of debris)d.life-=dt;debris=debris.filter(d=>d.life>0);
  if(closed)return;
  if(S.tvBrk)return;
  if(MT.end>0){MT.end-=dt;if(MT.end<=0){MT.min=0;MT.h=0;MT.a=0;macWhistle(1)}return}
  const pm=MT.min;MT.min+=dt/1.3;
  if(Math.floor(MT.min)>Math.floor(pm)&&MT.min>2&&Math.random()<.028){macGoal(Math.random()<homeP())}
  if(MT.min>=90){MT.min=90;MT.end=18;macWhistle(3);macFull()}
  if(dist(player.x,player.y,LY.mac.gx,7)<9||inMac(player.x,player.y)){MT.clap-=dt;if(MT.clap<=0&&macGroups().length){MT.clap=7+Math.random()*6;macChant()}}}
function macGoal(home){const gs=macGroups();if(home){MT.h++;MT.cel=3.2;crowdBoost(1);for(const t of gs){const g=t.occ;g.goal=(g.goal||0)+Math.round(g.members.length*3*kaz());float(t.x,t.y,'GOOOL!','#ffe17a');g.members.forEach(c=>c.jump=2.4+Math.random()*.6)}
    if(gs.length){beep(233,.9,'sawtooth',.05);setTimeout(()=>beep(233,.9,'sawtooth',.05),450);buzz(60)}}
  else{MT.a++;MT.sad=2.5;crowdBoost(-1);for(const t of gs)float(t.x,t.y,'Off be!','#ff8a7a')}}
const homeP=()=>{const f=(S.form||[]).slice(-2);if(f.length===2&&f[0]===f[1])return f[0]==='G'?.4:f[0]==='M'?.6:.5;return .5};
const formHTML=()=>(S.form||[]).slice(-5).map(r=>`<b style="display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;margin-right:4px;color:#fff;font-size:13px;background:${r==='G'?'#2d7a2f':r==='M'?'#b8361a':'#8a8a8a'}">${r}</b>`).join('')||'<span>Henüz maç oynanmadı</span>';
function macFull(){const gs=macGroups(),win=MT.h>MT.a,lose=MT.h<MT.a;
  S.form=(S.form||[]).concat(win?'G':lose?'M':'B').slice(-10);
  kuponResolve();
  if(!gs.length){toast('Maç bitti: '+(win?'kazandık':lose?'kaybettik':'berabere')+' '+MT.h+'-'+MT.a);store();return}
  if(win){MT.party=18;MT.dang=0;banner('Kazandık '+MT.h+'-'+MT.a+'! Kolbastı! 🥁',3000);playKolbasti();
    const ds=[];for(const t of gs){t.occ.goal=(t.occ.goal||0)+Math.round(t.occ.members.length*6*kaz());t.occ.tm=Math.max(t.occ.tm,22);t.occ.members.forEach(c=>{if(c.st==='seat')ds.push(c)})}
    const N=ds.length;MT.dn=N;MT.rx=Math.max(1.2,Math.min(4.3,N*.27));MT.ry=Math.max(.75,Math.min(1.3,MT.rx*.5));
    ds.forEach((c,k)=>{c.dk=k;c.st='toDance';const [tx,ty]=danceSpot(k);c.dx0=tx;c.dy0=ty})}
  else if(lose){const occ=gs.slice().sort(()=>Math.random()-.5),n=Math.min(occ.length,2+(Math.random()*2|0)+(occ.length>3?1:0));S.brk=S.brk||[];
    const fans=[];for(const t of gs){float(t.x,t.y,'Hakem!!','#ff8a7a');t.occ.members.forEach(c=>{c.rage=6.5;fans.push(c)})}
    MT.riot=5.5;MT.fans=fans;MT.tvHit=0;MT.brkQ=occ.slice(0,n).map(t=>t.i);
    S.rating=Math.max(1,S.rating-.08);banner('Kaybettik '+MT.h+'-'+MT.a+'! Taraftar dükkanı yıkıyor!',3400);noiseHit(ac?ac.currentTime:0,.6,.35*macVol(),300,'lowpass');buzz([80,40,80,40,120]);
    setTimeout(()=>{for(const t of TB)if(t.kind==='mac'&&isBrk(t)&&t.occ)groupLeave(t,false)},6500);store()}
  else{for(const t of gs)float(t.x,t.y,'Berabere...','#fff')}}
const BRKC=180;
function brkPads(){if(!TR)return[];const L=(S.brk||[]).map(i=>TB[i]).filter(Boolean).map(t=>({key:'brk'+t.i,t,x:t.x,y:t.y+1.4,c:Math.round(BRKC*(1+.15*S.up.kaz))}));if(S.tvBrk&&MT.riot<=0)L.push({key:'tv',tv:1,x:LY.mac.gx,y:1.3,c:Math.round(480*(1+.15*S.up.kaz))});return L}
function brkUpdate(dt){for(const p of brkPads()){if(Math.abs(player.x-p.x)<.5&&Math.abs(player.y-p.y)<.5&&S.money>0){const o=padPaid[p.key]||(padPaid[p.key]={paid:0});
  payInto(o,dt,p.c,()=>{o.paid=0;if(p.tv){S.tvBrk=0;MT.min=0;MT.h=0;MT.a=0;MT.end=0;macWhistle(1)}else S.brk=S.brk.filter(i=>i!==p.t.i);S.ds.exp+=p.c;float(p.x,p.y,p.tv?'Yeni ekran takıldı':'Masa tamir edildi','#9eff7a');beep(660,.12);setTimeout(()=>beep(990,.15),90);buzz(25);store()})}}}
/* kupon */
const ODDS={r:{'1':2.5,'0':3.4,'2':2.5},g:{ust:2.05,alt:1.65}},KPL={r:{'1':'Bordo-mavi kazanır','0':'Berabere','2':'Rakip kazanır'},g:{ust:'2,5 gol üstü','alt':'2,5 gol altı'}};
let kpSel={r:null,g:null,st:100};
const kpOpen=()=>MT.end>0||MT.min<20;
const kpOdd=p=>Math.round(((p.r?ODDS.r[p.r]:1)*(p.g?ODDS.g[p.g]:1))*100)/100;
const kpValid=()=>(kpSel.r||kpSel.g)&&kpSel.st>=10&&kpSel.st<=S.money;
function kpSumHTML(){const any=kpSel.r||kpSel.g,o=kpOdd(kpSel),st=kpSel.st||0;
  const why=!any?'Sonuç ve gol sayısını birleştirirsen oran çarpılır':st<10?'En az 10 ₺ yatırabilirsin':st>S.money?'Kasada '+fmt(S.money)+' ₺ var':'Tutarsa '+fmt(Math.round(st*o))+' ₺ kazanırsın';
  return `<div><b>${any?'Toplam oran '+o.toFixed(2):'Bir tahmin seç'}</b><span>${why}</span></div><button data-kpgo="1" ${kpValid()?'':'disabled'}>Oyna</button>`}
$('#card').addEventListener('input',e=>{if(e.target.id!=='kpIn')return;kpSel.st=Math.max(0,Math.floor(+e.target.value||0));const r=$('#kpSum');if(r)r.innerHTML=kpSumHTML();document.querySelectorAll('[data-kpst]').forEach(b=>b.classList.toggle('on',+b.dataset.kpst===kpSel.st))});
function kuponResolve(){const k=S.kp;if(!k)return;const tot=MT.h+MT.a,res=MT.h>MT.a?'1':MT.h<MT.a?'2':'0',gl=tot>2?'ust':'alt';
  const ok=(!k.r||k.r===res)&&(!k.g||k.g===gl);S.kp=null;
  if(ok){const w=Math.round(k.st*k.odd);S.money+=w;banner('🎟️ Kupon tuttu! +'+fmt(w)+' ₺',3200);float(player.x,player.y,'+'+fmt(w)+' ₺','#ffe17a');beep(880,.15);setTimeout(()=>beep(1320,.25),120);buzz(40)}
  else toast('🎟️ Kupon yattı ('+MT.h+'-'+MT.a+')');
  if(officeOpen==='kupon')openOffice('kupon');store()}
function kuponHTML(){const k=S.kp,st=MT.end>0?'Maç bitti · yeni maç birazdan':Math.floor(MT.min)+'. dakika · BORDO-MAVİ '+MT.h+' - '+MT.a+' RAKİP';
  let h=`<h2>🎟️ Kupon</h2><p class="sub">${st}</p><div class="row"><div><b>Son maçlar</b><span style="margin-top:4px">${formHTML()}</span></div></div>`;
  if(k){h+=`<div class="row"><div><b>Kuponun oynandı</b><span>${[k.r&&KPL.r[k.r],k.g&&KPL.g[k.g]].filter(Boolean).join(' + ')} · Oran ${k.odd.toFixed(2)} · Yatırılan ${fmt(k.st)} ₺</span></div><b style="color:#2d7a2f">${fmt(Math.round(k.st*k.odd))} ₺</b></div><p class="sub">Sonuç maç bitince belli olur.</p>`;return h}
  if(!kpOpen())return h+`<p class="sub">Bu maçın kuponları 20. dakikada kapandı. Maç bitince yeni maça kupon yapabilirsin.</p>`;
  const opt=(g,v)=>`<button data-kp="${g}:${v}" class="${kpSel[g]===v?'on':''}">${KPL[g][v]} · ${ODDS[g][v].toFixed(2)}</button>`;
  h+=`<h3>MAÇ SONUCU</h3><div class="kp">${['1','0','2'].map(v=>opt('r',v)).join('')}</div><h3>GOL SAYISI</h3><div class="kp">${['ust','alt'].map(v=>opt('g',v)).join('')}</div>
  <h3>NE KADAR YATIRACAKSIN</h3><div class="name" style="margin:0 0 8px"><input id="kpIn" type="number" inputmode="numeric" min="10" step="10" value="${kpSel.st||''}" placeholder="Tutar yaz (en az 10 ₺)" aria-label="Kupon tutarı"><span style="align-self:center;font-weight:800">₺</span></div>
  <div class="kp" style="grid-template-columns:repeat(4,1fr)">${[100,500,1000].map(v=>`<button data-kpst="${v}" class="${kpSel.st===v?'on':''}" ${S.money<v?'disabled':''}>${fmt(v)}</button>`).join('')}<button data-kpst="${Math.floor(S.money/2)}" ${S.money<20?'disabled':''}>Yarısı</button></div>`;
  h+=`<div class="row" id="kpSum">${kpSumHTML()}</div>`;
  return h}
/* davul + kemençe: kolbastı havası */
function note(t0,f,d,type,v,slide){const a=ac;if(!a||G.mute)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+d+.02)}catch(e){}}
function crash(v){const a=ac;if(!a||G.mute)return;const m=macVol(),t=a.currentTime;noiseHit(t,.25,v*m*1.6,700,'lowpass');note(t,90+Math.random()*40,.2,'triangle',v*m*.8,40)}
function glass(){const a=ac;if(!a||G.mute)return;const m=macVol(),t=a.currentTime;noiseHit(t,.5,.35*m,3500);for(let i=0;i<5;i++)note(t+i*.05,2400+Math.random()*2400,.25,'sine',.04*m)}
function kem(t0,f,d,v){const a=ac;if(!a||G.mute)return;try{const o=a.createOscillator(),fl=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t0);l.frequency.value=6.5;lg.gain.value=f*.012;l.connect(lg);lg.connect(o.frequency);fl.type='bandpass';fl.frequency.value=f*2.2;fl.Q.value=1.4;
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.02);g.gain.setValueAtTime(v*.8,t0+d*.7);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(fl);fl.connect(g);g.connect(a.destination);o.start(t0);l.start(t0);o.stop(t0+d+.02);l.stop(t0+d+.02)}catch(e){}}
function playKolbastiOld(){const a=ac;if(!a||G.mute)return;crowdInit();const v=Math.max(.25,macVol()),t=a.currentTime+.1,b=.19;
  const mel=[880,784,698,659,698,784,880,880,988,880,784,698,659,587,659,698];
  for(let i=0;i<48;i++){const t0=t+i*b;
    if(i%4===0||i%4===3)note(t0,120,.22,'sine',.22*v,48);else noiseHit(t0,.06,.12*v,2500);
    if(i%2===0)note(t0,mel[(i/2)%16],b*1.8,'sawtooth',.035*v);}}
/* oyuncunun kendi seçtiği kolbastı dosyası: IndexedDB'de, sadece bu cihazda */
let kbBuf=null,kbName=null;
const kbDB=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('lalekahvesi-muzik',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
async function kbLoad(){try{const db=await kbDB(),v=await new Promise(r=>{const q=db.transaction('m').objectStore('m').get('kolbasti');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(v&&v.blob){kbName=v.name;kbBuf=v.blob}}catch(e){}}
async function kbSave(file){try{const db=await kbDB();await new Promise((r,j)=>{const t=db.transaction('m','readwrite');t.objectStore('m').put({name:file.name,blob:file},'kolbasti');t.oncomplete=r;t.onerror=()=>j(t.error)});kbName=file.name;kbBuf=file;toast('Kolbastı müziği seçildi 🥁');if(officeOpen==='ayar')openOffice('ayar')}catch(e){toast('Dosya kaydedilemedi')}}
async function kbDel(){try{const db=await kbDB();db.transaction('m','readwrite').objectStore('m').delete('kolbasti')}catch(e){}kbBuf=null;kbName=null;kbDec=null;toast('Kendi müziğin silindi');openOffice('ayar')}
let kbDec=null;
async function kbPlay(v){const a=ac;if(!a||!kbBuf)return false;try{if(!kbDec||kbDec.src!==kbBuf)kbDec={src:kbBuf,buf:await a.decodeAudioData(await kbBuf.arrayBuffer())};const s2=a.createBufferSource(),g=a.createGain(),t=a.currentTime;s2.buffer=kbDec.buf;g.gain.setValueAtTime(.9*v,t);g.gain.setValueAtTime(.9*v,t+14);g.gain.linearRampToValueAtTime(0,t+15.5);s2.connect(g);g.connect(a.destination);s2.start(t);s2.stop(t+15.6);return true}catch(e){return false}}
$('#card').addEventListener('change',e=>{if(e.target.id==='kbFile'&&e.target.files&&e.target.files[0]){const f=e.target.files[0];if(f.size>25e6){toast('Dosya çok büyük (en fazla 25 MB)');return}kbSave(f)}});
kbLoad();
/* pavyon arka plan müziği: oyuncunun kendi dosyası, cihazda kalır */
let pvmBlob=null,pvmName=null,pvmBuf=null,pvmSrc=null,pvmGain=null,pvmLoading=false;
async function pvmLoad(){try{const db=await kbDB(),v=await new Promise(r=>{const q=db.transaction('m').objectStore('m').get('pavyon');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(v&&v.blob){pvmName=v.name;pvmBlob=v.blob}}catch(e){}}
async function pvmSave(f){try{const db=await kbDB();await new Promise((r,j)=>{const t=db.transaction('m','readwrite');t.objectStore('m').put({name:f.name,blob:f},'pavyon');t.oncomplete=r;t.onerror=()=>j(t.error)});pvmStop();pvmBuf=null;pvmName=f.name;pvmBlob=f;toast('Pavyon müziği seçildi 🎶');if(officeOpen==='ayar')openOffice('ayar')}catch(e){toast('Dosya kaydedilemedi')}}
async function pvmDel(){try{const db=await kbDB();db.transaction('m','readwrite').objectStore('m').delete('pavyon')}catch(e){}pvmStop();pvmBlob=null;pvmName=null;pvmBuf=null;pvDefTried=0;toast('Pavyonun kendi havasına dönüldü');openOffice('ayar')}
function pvmStop(){try{if(pvmSrc)pvmSrc.stop()}catch(e){}pvmSrc=null}
let pvDefTried=0;
async function pvmTick(){const a=ac;if(!PV||!a)return;if(!pvmBlob&&!pvDefTried){pvDefTried=1;fetch('muzik/pavyon.mp3').then(r=>r.ok?r.blob():null).then(b=>{if(b&&!pvmBlob){pvmBlob=b;pvmBuf=null}}).catch(()=>{})}if(!pvmBlob)return;const want=!G.mute&&!document.hidden&&!paused&&a.state==='running';
  if(want&&!pvmSrc&&!pvmLoading){pvmLoading=true;try{if(!pvmBuf)pvmBuf=await a.decodeAudioData(await pvmBlob.arrayBuffer());const src=a.createBufferSource();src.buffer=pvmBuf;src.loop=true;pvmGain=a.createGain();pvmGain.gain.value=0;src.connect(pvmGain);pvmGain.connect(a.destination);src.start();pvmSrc=src}catch(e){pvmBlob=null;toast('Bu ses dosyası çalınamadı')}pvmLoading=false}
  if(pvmGain){const v=want?(pvDance>0?.05:.17):0;try{pvmGain.gain.setTargetAtTime(v,a.currentTime,.4)}catch(e){}}}
$('#card').addEventListener('change',e=>{if(e.target.id==='pvmFile'&&e.target.files&&e.target.files[0]){const f=e.target.files[0];if(f.size>25e6){toast('Dosya çok büyük (en fazla 25 MB)');return}pvmSave(f)}});
if(PV)pvmLoad();
function playKolbasti(){const a=ac;if(!a||G.mute)return;crowdInit();if(kbBuf){kbPlay(Math.max(.4,macVol())).then(ok=>{if(!ok)playKolbastiSynth()});return}playKolbastiSynth()}
function playKolbastiSynth(){const a=ac;if(!a||G.mute)return;const v=Math.max(.3,macVol()),t=a.currentTime+.15,b=.17;
  const D=587,E=659,F=698,G5=784,A=880,Bb=932,C=1047,D6=1175;
  const pA=[A,A,G5,A,Bb,A,G5,F,G5,G5,F,G5,A,G5,F,E],pB=[D,E,F,G5,A,G5,F,E,F,E,D,E,F,E,D,D],pC=[D6,C,Bb,A,Bb,A,G5,A,C,Bb,A,G5,A,G5,F,E];
  const mel=[...pA,...pA,...pB,...pC,...pA,...pB];
  for(let i=0;i<88;i++){const t0=t+i*b;
    if(i%4===0||i%8===3||i%8===6)note(t0,110,.22,'sine',.24*v,46);else if(i%2)noiseHit(t0,.05,.13*v,2600);
    kem(t0,mel[i%mel.length],b*1.05,.05*v)}}
/* tribün sesi: filtrelenmiş gürültü + alkış ritmi + düdük */
let crowd=null;
function crowdInit(){const a=ac;if(!a||crowd)return crowd;try{const len=a.sampleRate*2,buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l*(.7+.3*Math.sin(i/a.sampleRate*Math.PI*3))}
  const src=a.createBufferSource();src.buffer=buf;src.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;const g=a.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(a.destination);src.start();crowd={g,f,buf,boost:0}}catch(e){crowd={g:null}}return crowd}
function crowdBoost(k){const c=crowdInit();if(!c||!c.g)return;c.boost=k}
function noiseHit(t0,dur,v,freq,type='highpass'){const a=ac,c=crowd;if(!a||!c||!c.buf||G.mute)return;try{const s=a.createBufferSource();s.buffer=c.buf;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t0,Math.random());s.stop(t0+dur+.05)}catch(e){}}
function macVol(){if(!LY.mac)return 0;const d=inMac(player.x,player.y)?0:Math.max(0,Math.min(dist(player.x,player.y,Math.max(LY.mac.x0,Math.min(LY.mac.x1,player.x)),Math.max(0,Math.min(LY.front,player.y))),12));return Math.max(0,1-d/11)}
function macChant(){const a=ac;if(!a||G.mute||!crowdInit())return;const v=.22*macVol();if(v<.02)return;const t=a.currentTime;
  for(let r=0;r<2;r++){const b=t+r*1.5;[0,.3,.6].forEach(o=>noiseHit(b+o,.09,v,1800));noiseHit(b+.95,.35,v*.8,500,'bandpass')}}
function macWhistle(n){const v=macVol();if(v<.05)return;for(let i=0;i<n;i++)setTimeout(()=>beep(2900,i===n-1?.7:.22,'sine',.05*v,2700),i*320)}
function crowdTick(dt){const c=crowd||(ac&&macOn()?crowdInit():null);if(!c||!c.g)return;const a=ac;
  const busy=Math.min(1,macGroups().reduce((n,t)=>n+t.occ.members.length,0)/8);
  let v=(G.mute||document.hidden||paused||closed||!macOn())?0:macVol()*(.035+.09*busy);
  if(c.boost>0&&MT.cel>0)v+=.32*macVol()*Math.min(1,MT.cel/2);if(c.boost<0&&MT.sad>0)v+=.12*macVol()*Math.min(1,MT.sad/2);
  if(MT.sad<=0&&MT.cel<=0)c.boost=0;
  try{c.g.gain.setTargetAtTime(v,a.currentTime,.25);c.f.frequency.setTargetAtTime(MT.cel>0?1300:MT.sad>0?380:700,a.currentTime,.3)}catch(e){}}
function drawDoor(id,cx){
  box(cx-.62,-.16,.14,.32,1.5,'#6a3a1c');box(cx+.48,-.16,.14,.32,1.5,'#6a3a1c');box(cx-.62,-.16,1.24,.32,.18,'#6a3a1c',1.5);
  if(!has(id))box(cx-.48,-.06,.96,.12,1.45,'#8a5128');
  const p=P(cx,0,2.05);ctx.font='800 12px "Baloo 2",sans-serif';const w=ctx.measureText(ROOMS[id].sign).width+14;ctx.fillStyle='#fff6e6';ctx.beginPath();ctx.roundRect(p[0]-w/2,p[1]-14,w,18,6);ctx.fill();ctx.fillStyle='#b8361a';ctx.textAlign='center';ctx.fillText(ROOMS[id].sign,p[0],p[1])
}
function roomFurniture(L){
  for(const id in ROOMS){const r=ROOMS[id],[dx,dy,dw,dd]=r.desk,[nx,ny]=r.npc;
    L.push([nx+ny,()=>{box(nx-.3,ny-.25,.6,.5,.45,'#3a3a44');box(nx-.3,ny-.38,.6,.1,1,'#3a3a44');person({x:nx,y:ny+.1,face:1,walk:0},id==='mudur'?'#2a2a3a':'#5b8fd8','#d9a273',id==='mudur'?'#999999':'#2a1a10',{sit:1,tie:id==='mudur'?'#b8261a':null})}]);
    L.push([dx+dy+dw/2+dd/2+.4,()=>{box(dx,dy,dw,dd,.75,id==='mudur'?'#6a3a1c':'#e8e0d0');box(dx+.15,dy+.45,.3,.25,.05,'#fff',.75);box(dx+1.1,dy+.2,.4,.3,.08,'#c8682e',.75)}]);
  }
  L.push([PC.x+PC.y+1.2,drawPC]);
  LY.shelves.forEach(([a2,b2,col,h],k)=>L.push([a2+b2/2-4,()=>{box(a2,-3.95,b2-a2,.45,h,col);for(let i=0;i<3;i++)box(a2+.1+i*.6,-3.9,.45,.35,.3,k===0?['#b8361a','#2e8b8f','#e8b04a'][i]:k===1?'#e8e0d0':'#a87540',k===2?h:.25+i*.42)}]));
  if(has('ik'))for(let i=0;i<3;i++){const x=LY.ikChairs+i*.8;L.push([x-1.2,()=>{box(x-.25,-1.45,.5,.45,.35,'#c94f3a');box(x-.25,-1.45,.5,.08,.8,'#c94f3a')}])}
  {const [px2,py2]=LY.roomPlant;L.push([px2+py2+.4,()=>{box(px2,py2,.45,.45,.35,'#b8361a');ell(...P(px2+.22,py2+.23,.75),12,10,'#4a9b5e')}])}
}
function drawPC(){box(PC.x,PC.y,PC.w,PC.d,.75,'#8a5128');
  box(PC.x+.75,PC.y+.15,.1,.45,.5,'#222',.75);const a=P(PC.x+.86,PC.y+.2,.85),b=P(PC.x+.86,PC.y+.58,.85),c=P(PC.x+.86,PC.y+.58,1.2),d=P(PC.x+.86,PC.y+.2,1.2);poly([a,b,c,d],has('mudur')?'#6fd0ff':'#333');
  box(PC.x+1.05,PC.y+.2,.45,.3,.03,'#ddd',.75);
  const lp=P(PC.x+.85,PC.y+.4,1.8);text('Sipariş bilgisayarı',lp[0],lp[1],11,'#fff');if(S.pend.length)text(S.pend.length+' paket yolda',lp[0],lp[1]-14,11,'#ffe17a')}
function drawStation(s){
  if(!stOn(s))return;
  const k=s.type,lvl=S.lv[s.id],out=S.inv[k]<=0;let tp;const kv=({muhlama:'tava',hamsi:'tava',kofte:'tost',lahana:'yumurta',kek:'baklava',balikekmek:'tost',misir:'yumurta'})[k]||(NS&&NS.st[k])||k;
  if(kv==='tava'){box(s.x-.5,s.y-.45,1,.9,.6,'#5a5a62');box(s.x-.42,s.y-.38,.84,.76,.06,'#33333a',.6);const c=P(s.x,s.y,.68);ell(c[0],c[1]+3,15,8,(T*6|0)%2?'#ff7a2a':'#ffa040');ell(c[0],c[1],16,8,'#2a2a2a');ell(c[0],c[1]-1,12,6,k==='muhlama'?'#f5d040':'#9aa6ae');line(c[0]+14,c[1],c[0]+26,c[1]-4,'#2a2a2a',3);tp=P(s.x+.35,s.y+.3,.7)}else 
  if(kv==='doner'){box(s.x-.5,s.y-.5,1,1,.6,'#8a5128');box(s.x-.45,s.y-.5,.9,.1,1.25,'#c0392b',.6);box(s.x-.05,s.y-.05,.1,.1,1.55,'#9aa6ae',.6);for(let i=0;i<5;i++){const w=.52-i*.07;box(s.x-w/2,s.y-w/2,w,w,.2,i%2?'#a0582a':'#8a4a20',.7+i*.2)}tp=P(s.x+.4,s.y+.3,.6)}else 
  if(kv==='cay'){box(s.x-.5,s.y-.5,1,1,.6,'#8a5128');box(s.x-.28,s.y-.28,.56,.56,.75,lvl>=3?'#e8c050':'#d9a23a',.6);box(s.x-.18,s.y-.18,.36,.36,.18,'#e8b04a',1.35);box(s.x-.08,s.y-.08,.16,.16,.12,'#b8361a',1.53);tp=P(s.x+.38,s.y+.2,.6)}
  else if(kv==='kahve'){box(s.x-.5,s.y-.5,1,1,.6,'#8a5128');box(s.x-.4,s.y-.4,.8,.8,.08,'#444',.6);for(let i=0;i<3;i++)box(s.x-.3+i*.22,s.y-.1,.16,.16,.22,'#c8682e',.68);tp=P(s.x+.38,s.y+.25,.6)}
  else if(kv==='simit'){box(s.x-.5,s.y-.5,1,1,.6,'#8a5128');box(s.x-.45,s.y-.45,.9,.9,.55,'#7a3a1a',.6);box(s.x-.3,s.y+.4,.6,.06,.3,'#ff9a3a',.7);tp=P(s.x+.3,s.y+.3,1.15)}
  else if(kv==='boyoz'){box(s.x-.5,s.y-.5,1,1,.55,'#8a5128');box(s.x-.45,s.y-.45,.9,.9,.75,'#c0603a',.55);box(s.x-.3,s.y-.3,.6,.6,.25,'#a84a2a',1.3);const a=P(s.x-.25,s.y+.45,.65),b=P(s.x+.25,s.y+.45,.65);ctx.fillStyle='#2a1208';ctx.beginPath();ctx.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2-4,10,8,0,Math.PI,0);ctx.fill();ell((a[0]+b[0])/2,(a[1]+b[1])/2-3,6,3,'#ff9a3a');tp=P(s.x+.4,s.y+.3,.55)}
  else if(kv==='yumurta'){box(s.x-.5,s.y-.5,1,1,.6,'#8a5128');box(s.x-.35,s.y-.35,.7,.7,.45,'#b8c4cc',.6);rect(s.x-.3,s.y-.3,.6,.6,'#7ab8d8',1.06);const p=P(s.x,s.y,1.1);for(let i=0;i<3;i++)line(p[0]-6+i*6,p[1]-4,p[0]-6+i*6+Math.sin(T*3+i)*3,p[1]-16,'#ffffff99',2);tp=P(s.x+.42,s.y+.3,.6)}
  else if(kv==='gevrek'){box(s.x-.5,s.y-.45,1,.9,.65,'#a0643a');rect(s.x-.4,s.y-.35,.8,.7,'#e8d0a0',.66);tp=P(s.x+.05,s.y+.05,.7)}
  else if(kv==='oralet'){box(s.x-.5,s.y-.45,1,.9,.6,'#8a5128');box(s.x-.3,s.y-.3,.6,.6,.7,'#f08a1a',.6);box(s.x-.12,s.y-.12,.24,.24,.12,'#c0601a',1.3);tp=P(s.x+.35,s.y+.3,.6)}
  else if(kv==='tost'){box(s.x-.5,s.y-.45,1,.9,.6,'#8a5128');box(s.x-.4,s.y-.35,.8,.7,.22,'#9aa6ae',.6);box(s.x-.4,s.y-.35,.8,.7,.08,'#6a7480',.82);tp=P(s.x+.3,s.y+.3,.95)}
  else if(kv==='limonata'){box(s.x-.5,s.y-.45,1,.9,1.5,'#e8eef2');const a=P(s.x-.4,s.y+.45,.15),b=P(s.x+.4,s.y+.45,.15),c=P(s.x+.4,s.y+.45,1.35),d=P(s.x-.4,s.y+.45,1.35);poly([a,b,c,d],'#9fd8f0');for(let i=0;i<3;i++){const p=P(s.x-.25+i*.25,s.y+.45,.3+i*.3);ell(p[0],p[1],3,3,'#f5e04a')}tp=P(s.x+.15,s.y+.1,1.5)}
  else if(kv==='baklava'){box(s.x-.5,s.y-.45,1,.9,.6,'#8a5128');box(s.x-.45,s.y-.4,.9,.8,.5,'#cfeef5',.6);for(let i=0;i<2;i++)rect(s.x-.35,s.y-.3+i*.35,.7,.25,'#d9a23a',.68+i*.18);tp=P(s.x+.1,s.y+.1,1.1)}
  else{box(s.x-.5,s.y-.45,1,.9,.65,'#6a3a1c');rect(s.x-.4,s.y-.35,.8,.7,'#fff',.66);for(let i=0;i<4;i++)box(s.x-.3+(i%2)*.35,s.y-.25+(i>>1)*.3,.18,.18,.12,i%3?'#f29ab8':'#fde',.66);tp=P(s.x+.1,s.y+.1,.8)}
  stackAt(Array(s.stock).fill(k),tp[0],tp[1],6);
  const lp=P(s.x,s.y,2.1);text(s.name+' · Sv.'+(lvl+1),lp[0],lp[1],11,'#fff');
  if(out&&s.stock===0)text('Malzeme bitti!',lp[0],lp[1]-14,12,'#ff8a7a');
  else if(s.stock<stMax(s)&&!out)bar(lp[0],lp[1]+4,34,s.t/stInt(s),'#ffd34d');
  else if(s.stock>=stMax(s))text('Dolu',lp[0],lp[1]+12,10,'#9eff7a');
  if(!out&&S.inv[k]<PR[k].pack.n*.3)text('Malzeme azalıyor ('+S.inv[k]+')',lp[0],lp[1]-14,11,'#ffd34d');
}
function drawCounter(){
  box(COUNTER.x,COUNTER.y,COUNTER.w,COUNTER.d,1,WALL);box(COUNTER.x-.05,COUNTER.y-.05,COUNTER.w+.1,COUNTER.d+.1,.1,'#a0643a',1);
  for(let i=0;i<7;i++)dia(P(COUNTER.x+.25+i*.5,COUNTER.y+COUNTER.d,.5),6,'#fff8');
  TYPES.forEach(t=>{const i=Math.max(0,LY.prods.indexOf(t));if(!shelf[t])return;const p=P(COUNTER.x+.35+i*.56,COUNTER.cy+.1,1.1);stackAt(Array(Math.min(10,shelf[t])).fill(t),p[0],p[1],5)});
  box(CASH.x+.35,CASH.y+.75,.5,.4,.3,'#333',1.1);
  const lp=P(COUNTER.cx,COUNTER.cy,2.1);text('Kasa',lp[0],lp[1],13,'#fff')
}
function drawSlot(x,y,gold,on){box(x-.4,y-.28,.8,.56,1.55,gold?'#d8a020':'#b8202f');box(x-.44,y-.32,.88,.64,.08,'#2a1418',1.55);
  const fr=(z0,z1,c)=>poly([P(x-.3,y+.29,z1),P(x+.3,y+.29,z1),P(x+.3,y+.29,z0),P(x-.3,y+.29,z0)],c);fr(.85,1.3,'#111');fr(.9,1.25,'#fff');
  const sy=[ '☕','🥯','61','⚽','🫖','🍋'];for(let i=0;i<3;i++){const p=P(x-.18+i*.18,y+.3,1.0);ctx.font='700 9px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.fillStyle='#2a1608';ctx.fillText(on?sy[((T*12|0)+i*2)%6]:sy[(i*2)%6],p[0],p[1]+3)}
  fr(.3,.6,'#2a1418');const l=P(x,y,1.72);ell(l[0],l[1],5,3,((T*3|0)%2&&on)?'#ffe17a':'#ff5a5a');const a=P(x+.42,y,1.1),b=P(x+.55,y,1.45+(on?Math.sin(T*8)*.1:0));line(a[0],a[1],b[0],b[1],'#ccc',2);ell(b[0],b[1],3,3,'#e2483a')}
function drawCas(t){const g=t.occ,on=g&&g.phase==='play';
  if(t.kind==='slt'){drawSlot(t.x,t.y,false,on);return}
  if(t.kind==='rul'){box(t.x-1.2,t.y-.55,2.4,1.1,.7,'#4a1a10');box(t.x-1.3,t.y-.65,2.6,1.3,.08,'#6a2a14',.7);rect(t.x-1.2,t.y-.55,2.4,1.1,'#1f7a4a',.79);
    for(let i=0;i<3;i++)for(let j=0;j<6;j++)rect(t.x-1.05+j*.2,t.y-.42+i*.28,.18,.24,(i+j)%2?'#c8202f':'#151515',.8);rect(t.x-1.05,t.y+.42,1.2,.08,'#e8b04a',.8);
    const c=P(t.x+.7,t.y,.84),r=on?T*5:T*.3;ell(c[0],c[1],20,11,'#5a2a14');for(let k=0;k<16;k++){const a1=r+k*Math.PI/8,a2=a1+Math.PI/8;ctx.fillStyle=k===0?'#1f8a4a':k%2?'#c8202f':'#151515';ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.ellipse(c[0],c[1],16,8.5,0,a1,a2);ctx.fill()}ell(c[0],c[1],5,3,'#e8b04a');if(on){const b=P(t.x+.7+Math.cos(-T*7)*.3,t.y+Math.sin(-T*7)*.17,.86);ell(b[0],b[1],2,2,'#fff')}
    if(g)for(let k=0;k<g.members.length;k++){const p=P(t.x-.9+k*.35,t.y+(k%2?.15:-.1),.82);ell(p[0],p[1],3,2,['#e8b04a','#2a5fa8','#e2483a','#fff','#7a2a9a'][k]);ell(p[0],p[1]-2,3,2,['#e8b04a','#2a5fa8','#e2483a','#fff','#7a2a9a'][k])}return}
  if(t.kind==='brb'){box(t.x-1,t.y-.5,2,1,.7,'#4a1a10');box(t.x-1.1,t.y-.6,2.2,1.2,.14,'#6a2a14',.7);rect(t.x-.95,t.y-.45,1.9,.9,'#1f7a4a',.84);rect(t.x-.8,t.y-.3,1.6,.6,'#ffffff18',.845);
    const F=[1,2,3,4,5,6];for(let k=0;k<2;k++){const ph=on?T*9+k*2:k,p=P(t.x-.2+k*.4+(on?Math.sin(ph)*.25:0),t.y+(on?Math.cos(ph*1.3)*.15:0),.86+(on?Math.abs(Math.sin(ph))*.25:0));ctx.fillStyle='#fff';ctx.fillRect(p[0]-4,p[1]-4,8,8);ctx.fillStyle='#2a1608';const n=on?(T*10+k*3|0)%6:k*3+1;ctx.fillRect(p[0]-1,p[1]-1,2,2);if(n>2){ctx.fillRect(p[0]-3,p[1]-3,2,2);ctx.fillRect(p[0]+1,p[1]+1,2,2)}}
    if(g)for(let k=0;k<g.members.length;k++){const p=P(t.x-.7+k*.45,t.y+.3,.86);ell(p[0],p[1],3,2,'#e8b04a')}return}}
function drawTableTS(t){if(!tableOn(t))return;const g=t.occ;if(t.cas){drawCas(t);return}
  if(t.kind==='loca'){const lv=S.lv.loca||0,on=g&&g.phase==='play';
    box(t.x-1.05,t.y-1.45,2.4,2.9,.12,'#2a0a14');rect(t.x-1.05,t.y-1.45,2.4,2.9,lv>=2?'#4a1030':'#3a0c20',.121);poly([P(t.x-1.05,t.y-1.45,.13),P(t.x+1.35,t.y-1.45,.13),P(t.x+1.35,t.y+1.45,.13),P(t.x-1.05,t.y+1.45,.13)],null,'#e8b04a',2);
    const sof=lv>=1?'#9a1030':'#7a0f24',sb=lv>=1?'#6a0820':'#5a0a1a';
    box(t.x+1.15,t.y-1.25,.18,2.5,1.05,sb,.12);box(t.x+.7,t.y-1.25,.5,2.5,.42,sof,.12);box(t.x-.45,t.y-1.3,1.6,.18,.95,sb,.12);box(t.x-.45,t.y-1.15,1.15,.38,.42,sof,.12);
    for(let k=0;k<4;k++)ell(...P(t.x+.95,t.y-.95+k*.62,.66),3,2,'#ffffff22');
    box(t.x-.42,t.y-.55,.84,1.1,.55,'#3a1a10',.12);rect(t.x-.45,t.y-.58,.9,1.16,TH.table,.68);
    if(on||lv>=2){const p=P(t.x,t.y,.68);ell(p[0],p[1]-3,7,3,'#c8c8c8');ell(p[0]-3,p[1]-7,3,2.5,'#e2483a');ell(p[0]+3,p[1]-7,3,2.5,'#f5b81a');ell(p[0],p[1]-11,2.6,2.2,'#5aa84a')}
    if(on){for(let k=0;k<g.members.length;k++){const q=P(t.x+.25,t.y-.4+k*.28,.68);ctx.fillStyle='#ffffffcc';ctx.fillRect(q[0]-2,q[1]-9,4,8)}}
    const gl=g?g.del:0;for(let i=0;i<Math.min(gl,2)+t.dirty;i++){const q=P(t.x-.25,t.y-.3+i*.25,.68);item(i<t.dirty&&!g?'kirli':'raki',q[0],q[1])}
    return}
  if(t.kind==='oda'){const lv=S.lv.oda||0,on=g&&g.phase==='play';
    box(t.x-1.95,t.y-.55,3.9,1.1,.6,'#4a2010');rect(t.x-2,t.y-.6,4,1.2,TH.table,.73);rect(t.x-2,t.y-.08,4,.16,lv>=2?'#e8b04a':'#c8202f',.735);
    for(let k=0;k<3;k++){const p=P(t.x-1.2+k*1.2,t.y,.74);ell(p[0],p[1]-3,7,3,'#c8c8c8');ell(p[0]-3,p[1]-7,3,2.5,'#e2483a');ell(p[0]+3,p[1]-7,3,2.5,'#f5b81a');if(lv>=1)ell(p[0],p[1]-11,2.6,2.2,'#5aa84a')}
    if(g)for(let k=0;k<g.members.length;k++){const [ox,oy]=ODAS[k],q=P(t.x+ox,t.y+oy*.4,.74);ell(q[0],q[1],5,2.2,'#fff');if(on){ctx.fillStyle='#ffffffcc';ctx.fillRect(q[0]+4,q[1]-9,3.5,8)}}
    const gl=g?g.del:0;for(let i=0;i<Math.min(gl,3)+t.dirty;i++){const q=P(t.x-1.6+i*.4,t.y+.35,.74);item(i<t.dirty&&!g?'kirli':'raki',q[0],q[1])}
    return}
  if(t.kind==='bil'){box(t.x-1.2,t.y-.65,2.4,1.3,.7,'#5a2a14');box(t.x-1.32,t.y-.77,2.64,1.54,.1,'#7a4020',.7);rect(t.x-1.1,t.y-.55,2.2,1.1,'#1f7a4a',.81);
    for(const [ox,oy] of [[-1.1,-.55],[0,-.55],[1.1,-.55],[-1.1,.55],[0,.55],[1.1,.55]]){const p=P(t.x+ox,t.y+oy,.81);ell(p[0],p[1],3,1.8,'#111')}
    if(g&&g.phase==='play'){const cols=['#fff','#e8b04a','#2a5fa8','#e2483a','#7a2a9a','#e87a2a','#2a8a4a','#111'];for(let i=0;i<8;i++){const p=P(t.x-.7+((i*37)%14)/10,t.y-.35+((i*53)%7)/10,.84);ell(p[0],p[1],2.4,2.4,cols[i])}}
    else{for(let i=0;i<6;i++){const r=(i<1?0:i<3?1:2),p=P(t.x+.45+r*.1,t.y-.1+(i-(r*(r+1)/2))*.1-r*.05,.84);ell(p[0],p[1],2.2,2.2,['#e8b04a','#2a5fa8','#e2483a','#7a2a9a','#e87a2a','#2a8a4a'][i])}}
    const gl=g?g.del:0;for(let i=0;i<Math.min(gl,2)+t.dirty;i++){const p=P(t.x-1.05,t.y+.6+i*.0,.82);item(i<t.dirty&&!g?'kirli':'cay',p[0]+i*7,p[1])}return}
  if(t.kind==='tav'){box(t.x-.08,t.y-.08,.16,.16,.55,'#4a2a14');box(t.x-.42,t.y-.42,.84,.84,.08,'#8a5128',.55);
    if(g&&g.phase==='play'){box(t.x-.3,t.y-.36,.6,.72,.04,'#6a3a1c',.63);rect(t.x-.26,t.y-.32,.52,.64,'#e8d0a0',.68);for(let i=0;i<6;i++){for(const sd of [-1,1]){const a=P(t.x-.24+i*.088,t.y+sd*.3,.68),b=P(t.x-.2+i*.088,t.y+sd*.06,.68),c=P(t.x-.16+i*.088,t.y+sd*.3,.68);poly([a,b,c],i%2?'#7a1f2e':'#2a2a2a')}}
      for(let i=0;i<6;i++){const p=P(t.x-.15+(i%3)*.12,t.y+(i<3?.2:-.2),.7);ell(p[0],p[1],2.2,1.4,i<3?'#fff':'#2a1608')}const d=P(t.x+.12,t.y,.72);ctx.fillStyle='#fff';ctx.fillRect(d[0]-2,d[1]-2,4,4);ctx.fillRect(d[0]+3,d[1]-1,4,4)}
    const gl=g?g.del:0;for(let i=0;i<Math.min(gl,2)+t.dirty;i++){const p=P(t.x+.3,t.y-.3+i*.18,.63);item(i<t.dirty&&!g?'kirli':'cay',p[0],p[1])}return}
  if(t.kind==='mac'&&isBrk(t)){box(t.x-.75,t.y-.08,.12,.16,.3,'#4a2a14');box(t.x+.63,t.y-.08,.12,.16,.55,'#4a2a14');
    poly([P(t.x-.85,t.y-.3,.32),P(t.x,t.y-.3,.62),P(t.x,t.y+.3,.62),P(t.x-.85,t.y+.3,.32)],'#6a3a1c');box(t.x,t.y-.3,.85,.6,.08,'#6a3a1c',.55);
    const a=P(t.x-.05,t.y-.25,.64),b=P(t.x+.2,t.y+.05,.64),c=P(t.x,t.y+.25,.64);line(a[0],a[1],b[0],b[1],'#2a1608',1.5);line(b[0],b[1],c[0],c[1],'#2a1608',1.5);
    for(let i=0;i<5;i++){const p=P(t.x-.9+i*.45,t.y+.55+((i*37)%5)*.08);ctx.fillStyle='#8a5128';ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(i*1.3);ctx.fillRect(-6,-1.5,12,3);ctx.restore()}return}
  if(t.kind==='mac'){box(t.x-.75,t.y-.08,.12,.16,.55,'#4a2a14');box(t.x+.63,t.y-.08,.12,.16,.55,'#4a2a14');box(t.x-.85,t.y-.3,1.7,.6,.08,'#6a3a1c',.55);rect(t.x-.8,t.y-.25,1.6,.5,'#8a5128',.64);
    rect(t.x-.8,t.y-.05,1.6,.1,'#7a1f2e',.645);rect(t.x-.8,t.y+.05,1.6,.06,'#4a8ad4',.645);
    const gl=g?g.del:0;for(let i=0;i<Math.min(gl,3)+t.dirty;i++){const p=P(t.x-.5+i*.35,t.y+.05,.64);item(i<t.dirty&&!g?'kirli':'cay',p[0],p[1])}return}
  box(t.x-.12,t.y-.12,.24,.24,.55,'#4a2a14');box(t.x-.58,t.y-.58,1.16,1.16,.1,'#6a3a1c',.5);rect(t.x-.5,t.y-.5,1,1,TH.table,.61);
  if(g&&g.phase==='play'&&g.game==='pv'){const p0=P(t.x+.05,t.y-.05,.62);ctx.fillStyle='#f4f4ee';ctx.fillRect(p0[0]-3,p0[1]-16,6,14);ctx.fillStyle='#e8e8e0';ctx.fillRect(p0[0]-1.5,p0[1]-21,3,6);
    for(let k=0;k<g.members.length;k++){const [ox,oy]=SEATS[k],p=P(t.x+ox*.4,t.y+oy*.4,.62);ctx.fillStyle='#ffffffcc';ctx.fillRect(p[0]-2,p[1]-9,4,8)}const m=P(t.x-.2,t.y+.2,.62);ell(m[0],m[1],6,3,'#fff');ell(m[0]-2,m[1]-1,2,1.5,'#c8202f');ell(m[0]+2,m[1]-1,2,1.5,'#5aa84a')}
  else if(g&&g.phase==='play'){if(g.game==='okey'){[[0,.38,.9,.12],[0,-.38,.9,.12],[.38,0,.12,.9],[-.38,0,.12,.9]].forEach(([ox,oy,w,d])=>box(t.x+ox-w/2,t.y+oy-d/2,w,d,.06,'#d8b070',.61));
      for(let i=0;i<7;i++){const p=P(t.x-.25+i*.08,t.y+.36,.69);ctx.fillStyle=['#e2483a','#2a5fa8','#2a2a2a','#e8b04a'][i%4];ctx.fillRect(p[0]-1.5,p[1]-4,3,4)}
      for(let i=0;i<4;i++){const p=P(t.x-.12+i*.08,t.y,.62);ctx.fillStyle='#f6eedc';ctx.fillRect(p[0]-2,p[1]-3,4,3)}}
    else{for(let i=0;i<5;i++){const a=P(t.x-.25+i*.12,t.y-.1+(i%2)*.15,.62);ctx.save();ctx.translate(a[0],a[1]);ctx.rotate((i-2)*.35);ctx.fillStyle='#fff';ctx.fillRect(-3,-5,6,8);ctx.fillStyle=i%2?'#e2483a':'#2a2a2a';ctx.fillRect(-1,-3,2,2);ctx.restore()}}}
  const gl=g?g.del:0;for(let i=0;i<Math.min(gl,4)+t.dirty;i++){const p=P(t.x+.3-(i%3)*.2,t.y-.3+((i/3)|0)*.2,.62);item(i<t.dirty&&!g?'kirli':'cay',p[0],p[1])}}
function drawStools(t,L){if(!tableOn(t)||t.kind==='bil'||t.kind==='loca')return;if(t.kind==='oda'){seatsOf(t).forEach(([ox,oy])=>{const x=t.x+ox,y=t.y+oy*1.05,s2=Math.sign(oy);L.push([x+y-.05,()=>{box(x-.2,y-.2,.4,.4,.42,'#5a0a1a');rect(x-.2,y-.2,.4,.4,'#8a1a2a',.43);box(x-.2,s2>0?y+.12:y-.2,.4,.08,1.05,'#5a0a1a');rect(x-.2,s2>0?y+.12:y-.2,.4,.08,'#e8b04a',1.05)}])});return}if(t.cas){seatsOf(t).forEach(([ox,oy])=>{const x=t.x+ox,y=t.y+oy;L.push([x+y-.05,()=>{box(x-.17,y-.17,.34,.34,.4,'#2a1418');rect(x-.17,y-.17,.34,.34,'#8a1a2a',.41)}])});return}if(isBrk(t)){seatsOf(t).forEach(([ox,oy],k)=>{const x=t.x+ox+(k-1)*.12,y=t.y+oy+.15;L.push([x+y-.05,()=>{box(x-.2,y-.1,.4,.2,.1,TH.chair);box(x+.1,y+.12,.08,.3,.06,'#5a3a1c')}])});return}seatsOf(t).forEach(([ox,oy])=>{const x=t.x+ox,y=t.y+oy;L.push([x+y-.05,()=>{box(x-.18,y-.18,.36,.36,.32,TH.chair);rect(x-.16,y-.16,.32,.32,'#8a5128',.33)}])})}
function drawTable(t){if(!tableOn(t))return;box(t.x-.1,t.y-.1,.2,.2,.55,'#6a3a1c');box(t.x-.5,t.y-.5,1,1,.08,TH.table,.55);
  for(let i=0;i<t.dirty;i++){const p=P(t.x-.25+(i%3)*.25,t.y-.2+((i/3)|0)*.3,.63);item('kirli',p[0],p[1])}}
function drawChair(t){if(!tableOn(t))return;box(t.x-.25,t.y+.55,.5,.45,.32,TH.chair);box(t.x-.25,t.y+1,.5,.08,.75,TH.chair)}
function drawPile(p){const n=Math.min(24,Math.ceil(p.v/4));for(let i=0;i<n;i++){const l=(i/4)|0,j=i%4;box(p.x-.3+(j%2)*.3,p.y-.3+(j>>1)*.3,.27,.27,.08,'#5fbf4a',l*.08)}}
function drawDW(DW=DWX){
  const c=dwCap(),busy=dw.n>0;
  box(DW.x,DW.y,DW.w,DW.d,1,'#c9d3da');box(DW.x,DW.y,DW.w,DW.d,.06,'#8a9aa6',1);
  const a=P(DW.x+.15,DW.y+DW.d,.15),b=P(DW.x+DW.w-.15,DW.y+DW.d,.15),cc2=P(DW.x+DW.w-.15,DW.y+DW.d,.8),d=P(DW.x+.15,DW.y+DW.d,.8);poly([a,b,cc2,d],'#9aa8b2');
  const wa=P(DW.x+.4,DW.y+DW.d,.3),wb=P(DW.x+DW.w-.4,DW.y+DW.d,.3),wc=P(DW.x+DW.w-.4,DW.y+DW.d,.65),wd=P(DW.x+.4,DW.y+DW.d,.65);poly([wa,wb,wc,wd],busy?'#5ab0e0':'#3a4a55');
  if(busy){const k=T*6;for(let i=0;i<3;i++){const p=P(DW.x+.5+i*.2,DW.y+DW.d,.45+.12*Math.sin(k+i));ell(p[0],p[1],2,2,'#fff8')}}
  const lt=P(DW.x+DW.w-.2,DW.y+DW.d,.9);ell(lt[0],lt[1],2.5,2.5,dw.n>=c?'#ff5040':busy?'#ffd34d':'#4caf50');
  const lp=P(DW.x+DW.w/2,DW.y+DW.d/2,1.9);text('Bulaşık makinesi · Sv.'+(S.lv.dw+1),lp[0],lp[1],11,'#fff');text(dw.n+'/'+c,lp[0],lp[1]+14,12,dw.n>=c?'#ff8a7a':'#ffe17a');
  if(busy)bar(lp[0],lp[1]+18,40,dw.t/dwInt(),'#5ab0e0');
}
/* arabaya servis: alçak, geniş tezgâh; ürünler ve sayıları üstünde görünür */
function drawWindow(){if(!has('drive'))return;
  box(WT.x,WT.y,WT.w,WT.d,.55,'#a0643a');box(WT.x-.03,WT.y-.03,WT.w+.06,WT.d+.06,.06,'#e8b04a',.55);
  box(BX-.05,WT.y-.2,.15,.15,1.7,'#6a3a1c');box(BX-.05,WT.y+WT.d+.05,.15,.15,1.7,'#6a3a1c');
  box(BX-.2,WT.y-.3,1,WT.d+.6,.1,'#b8361a',1.7);for(let i=0;i<6;i++)rect(BX-.2+(i%2)*.5,WT.y-.3+i*.5,.5,.5,'#fff6e6',1.81);
  let k=0;TYPES.forEach(t=>{if(!wshelf[t])return;const col=k%2,row=k>>1;k++;const p=P(WT.x+.22+col*.42,WT.y+.45+row*.85,.62);stackAt(Array(Math.min(6,wshelf[t])).fill(t),p[0],p[1],5);text(wshelf[t],p[0]+9,p[1]-2,10,'#fff')});
  const lp=P(WT.x+.4,WT.y+WT.d/2,2.3);text('Arabaya Servis',lp[0],lp[1],12,'#fff');if(!k)text('Ürün bırak',lp[0],lp[1]+13,10,'#ffe17a')}
function drawCar(c){const x=BX+.65;box(x,c.y-.85,1.05,1.7,.5,c.col,.15);box(x+.1,c.y-.45,.85,.9,.4,'#cfe6f0',.65);
  for(const dy of [-.6,.6]){const p=P(x,c.y+dy,.15);ell(p[0],p[1],5,3,'#222')}
  if(c.st==='q'&&c.at){const p=P(x+.9,c.y,1.4);bubble(p[0],p[1],c.order.type,c.order.left)}}

let cam={x:0,y:0},T=0;
/* katların arkası: düz siyah yerine her kata uygun bir manzara */
function drawBackdrop(rg){const w=cv.width,h=cv.height,k=DPR;let g;
  if(rg==='sah'){g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5ab4e6');g.addColorStop(1,'#2a78c0');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#ffffff3a';ctx.lineWidth=2*k;for(let i=0;i<16;i++){const y=((i*97+T*14)%(h/k+40)-20)*k,x=((i*173)%(w/k+120)-60+Math.sin(T*.8+i)*10)*k;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+14*k,y-5*k,x+28*k,y);ctx.quadraticCurveTo(x+42*k,y+5*k,x+56*k,y);ctx.stroke()}return}
  if(rg==='ust'){const e=Math.max(0,(S.dayT/DAYLEN-.62)/.38);g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,e>0?`rgb(${Math.round(110+90*e)},${Math.round(190-70*e)},${Math.round(240-90*e)})`:'#6ebef0');g.addColorStop(.75,e>0?`rgb(${Math.round(210+45*e)},${Math.round(235-45*e)},${Math.round(250-110*e)})`:'#d2ebfa');g.addColorStop(1,'#cfe8c8');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffffffcc';for(let i=0;i<5;i++){const x=((i*211+T*(5+i))%(w/k+260)-130)*k,y=(70+i*58%190)*k,r=(26+i*7%18)*k;ctx.beginPath();ctx.ellipse(x,y,r*1.9,r*.62,0,0,7);ctx.ellipse(x-r*.9,y+r*.12,r,r*.5,0,0,7);ctx.ellipse(x+r,y+r*.15,r*1.1,r*.48,0,0,7);ctx.fill()}
    for(const [c,by,am,ph] of [['#7fb98a',.74,26,0],['#5fa56e',.82,34,2],['#4a8f5a',.9,30,4]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w+40*k;x+=40*k)ctx.lineTo(x,h*by+Math.sin(x/(150*k)+ph)*am*k+Math.sin(x/(61*k)+ph*2)*am*.3*k);ctx.lineTo(w,h);ctx.fill()}return}
  const cx=w/2,cy=h*.52,[c0,c1]=rg==='mac'?['#24345e','#090d1a']:rg==='mut'?['#4a2c1a','#150c07']:['#3a2a20','#120c08'];
  g=ctx.createRadialGradient(cx,cy,40*k,cx,cy,Math.max(w,h)*.75);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  if(rg==='mac'){ctx.fillStyle='#ffffff0a';for(let i=0;i<4;i++){const x=w*(.12+i*.25)+Math.sin(T*.5+i*2)*30*k;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-90*k,h);ctx.lineTo(x+90*k,h);ctx.fill()}}
  else{ctx.fillStyle='#ffffff06';for(let j=0;j<h/k;j+=34)for(let i=(j/34%2)*40;i<w/k;i+=80)ctx.fillRect(i*k,j*k,76*k,30*k)}
}
function draw(){
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle=TH.ground;ctx.fillRect(0,0,W,H);
  const tp=P(player.x,player.y);cam.x+=(tp[0]-cam.x)*.12;cam.y+=(tp[1]-cam.y)*.12;
  const shk=MT.riot>0&&macVol()>.3?(Math.random()-.5)*7:0;ctx.setTransform(DPR*ZM,0,0,DPR*ZM,DPR*(W/2-cam.x*ZM+shk),DPR*((casOpen?H*.2:H/2+30)-cam.y*ZM+shk*.6));
  let clipOn=false;if(TR){const rg=regOf(player.x,player.y);if(rg!=='zem'){const r=REG[rg],h=4.2;ctx.save();ctx.setTransform(1,0,0,1,0,0);drawBackdrop(rg);ctx.restore();
    ctx.save();clipOn=true;const q=[P(r.x0-.6,r.y0-.6,h),P(r.x1+.6,r.y0-.6,h),P(r.x1+.6,r.y0-.6,0),P(r.x1+.6,r.y1+.6,0),P(r.x0-.6,r.y1+.6,0),P(r.x0-.6,r.y1+.6,h)];ctx.beginPath();q.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.clip()}}
  drawFloor();
  const L=[];
  drawSky();
  wallSegs(L);roomFurniture(L);if(BAS&&has('gizli'))basWalls(L);
  if(hasD('bitki'))for(const [x,y] of LY.plants)L.push([x+y+.2,()=>{box(x-.22,y-.22,.44,.44,.4,'#b8361a');const p=P(x,y,.75);ell(p[0],p[1]-4,13,11,'#3f8a4a');ell(p[0]-5,p[1]-10,8,7,'#4fa35a');ell(p[0]+6,p[1]-9,7,6,'#5ab866')}]);
  STN.forEach(s=>L.push([s.x+s.y+.3,()=>drawStation(s)]));
  if(!LY.ts)L.push([COUNTER.cx+COUNTER.cy+.6,drawCounter]);
  if(LY.ts)TB.forEach(t=>{L.push([t.x+t.y+.25,()=>drawTableTS(t)]);drawStools(t,L)});
  if(LY.trees)for(const [x,y] of LY.trees)L.push([x+y+.3,()=>{box(x-.12,y-.12,.24,.24,1.3,'#6a4020');const c=P(x,y,2.1);ell(c[0],c[1],30,22,'#3f7a32');ell(c[0]-12,c[1]-10,18,14,'#4f9a42');ell(c[0]+10,c[1]-6,16,12,'#5aa84a')}]);
  if(LY.yard==='garden'){for(let x=.6;x<BX-.4;x+=.9)if(x<8.6||x>11.4)L.push([x+BY-.3,()=>{const p=P(x,BY-.35,.25);ell(p[0],p[1],11,7,'#3f7a32');ell(p[0]-3,p[1]-3,6,4,'#5aa84a')}]);
    if(has('bahce'))L.push([40,()=>{const pts=LY.trees.slice(0,4);for(let k=0;k<2;k++){const a=P(...pts[k],2.3),b=P(...pts[k+2],2.3);ctx.strokeStyle='#4a3a2a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+18,b[0],b[1]);ctx.stroke();for(let i=1;i<8;i++){const u=i/8,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u+18*4*u*(1-u)*.5;ell(x,y,2.5,2.5,['#ffd34d','#ff8a5a','#8fd3ff'][i%3])}}}])}
  if(LY.stage)drawStage(L);
  if(PV)pvRooms(L);
  if(BAR)L.push([BAR.x+BAR.y+1.4,()=>{box(BAR.x,BAR.y,BAR.w,BAR.d,.85,'#6a3a1c');box(BAR.x-.04,BAR.y-.04,BAR.w+.08,BAR.d+.08,.08,'#a0643a',.85);let k=0;TYPES.forEach(t=>{if(!shelf[t])return;const p=P(BAR.x+.3+k*.45,BAR.y+.3,.93);stackAt(Array(Math.min(8,shelf[t])).fill(t),p[0],p[1],5);text(shelf[t],p[0]+8,p[1]-2,10,'#fff');k++});const lp=P(BAR.x+BAR.w/2,BAR.y+BAR.d/2,1.9);text('Servis tezgâhı',lp[0],lp[1],11,'#fff');if(!k)text('Bırakmak için yanında dur',lp[0],lp[1]+13,10,'#ffe17a')}]);
  else TB.forEach(t=>{L.push([t.x+t.y+.3,()=>drawTable(t)]);L.push([t.x+t.y+1.6,()=>drawChair(t)])});
  if(LY.ts&&has('okey'))L.push([16.9+6.2,()=>{box(16.6,5.7,.9,1.1,1.1,'#6a3a1c');for(let i=0;i<4;i++)box(16.7,5.8+i*.25,.7,.2,.12,['#e2483a','#2a5fa8','#e8b04a','#3f8a4a'][i],1.1+i*.0)}]);
  for(const k in piles){const p=piles[k];if(p.v>0)L.push([p.x+p.y+.2,()=>drawPile(p)])}
  for(const D of DWS())L.push([D.x+D.y+1.4,()=>drawDW(D)]);L.push([WT.x+WT.y+2,drawWindow]);
  cars.forEach(c=>L.push([BX+1.2+c.y,()=>drawCar(c)]));
  customers.forEach(c=>L.push([c.x+c.y,()=>{const pd=PV&&c.st==='seat'&&(pvDance>0||(c.tb&&c.tb.occ&&c.tb.occ.kd>0)),dn=c.st==='dance'||pd,rg=c.rage>0&&c.st==='seat';const jp=c.jump>0&&c.st==='seat'?Math.abs(Math.sin(c.jump*7))*9:dn?Math.abs(Math.sin(T*12.6))*4:0,dx=dn?Math.sin(T*25)*1.6:rg?Math.sin(T*40)*2:0;if(jp||dx){ctx.save();ctx.translate(dx,-jp)}person(c,c.body,c.skin,c.hair,{sit:!(c.jump>0||dn||rg)&&(c.st==='sit'||(c.st==='seat'&&!(c.tb&&c.tb.kind==='bil'))),cue:c.st==='seat'&&c.tb&&c.tb.kind==='bil'&&c.tb.occ&&c.tb.occ.phase==='play',leg:c.leg,mad:c.mad>0||rg,cheer:(c.jump>0&&!dn)||(pd&&(T*3+c.seat|0)%2===0),horon:dn&&!pd,spoons:pd&&pvDance>0,fist:rg,thr:c.thrT>0});if(jp||dx)ctx.restore();const p=P(c.x,c.y);
    if(c.mad>0)bubble(p[0],p[1]-50,c.order.type,0,true);
    else if(c.st==='q'&&c.at&&queue[0]===c)bubble(p[0],p[1]-50,c.order.type,c.order.left);
    else if(c.st==='sit')text('♥',p[0],p[1]-40,14,'#e2483a','#fff')}]));
  couriers.forEach(o=>L.push([o.x+o.y,()=>person(o,'#e8b04a','#d9a273','#2a1a10',{box:o.st==='in',leg:'#2a3a5a'})]));
  staff.forEach(s=>L.push([s.x+s.y,()=>{if(s.role==='kons'){drawKons(s,staff.filter(x=>x.role==='kons').indexOf(s));return}const sk=kindOf(s.role),fm=TR&&sk==='garson';person(s,PV?(sk==='barista'?'#1a1a1a':'#f2f2f2'):fm?'#8fc3e8':sk==='garson'?'#2e8b8f':'#6a3a1c','#d9a273','#2a1a10',{apron:'#ffffff',jersey:fm,stack:s.stack,leg:fm?'#f2f2f2':'#2a1a10'})}]));
  for(const o of matesList())L.push([o.x+o.y,()=>drawMate(o)]);L.push([player.x+player.y,()=>person(player,TR?'#f08a3a':PCOL[player.ci||0],'#f2c9a0','#2a1a10',{apron:'#fff6e6',kit:TR,fes:true,stack:player.stack,ring:true,max:capP(),leg:TR?'#7a1f2e':'#2a1a10'})]);
  for(const d of debris)L.push([d.x+d.y-.4,()=>{const p=P(d.x,d.y,.02);ctx.save();ctx.globalAlpha=Math.min(1,d.life/3);ctx.translate(p[0],p[1]);ctx.rotate(d.rot);ctx.fillStyle=d.col;ctx.fillRect(-9,-2,18,4);ctx.fillRect(-2,-6,3,10);ctx.restore()}]);
  for(const f of flying){const u=Math.min(1,f.t),x=f.x0+(f.x1-f.x0)*u,y=f.y0+(f.y1-f.y0)*u,z=1.2+(f.z1-1.2)*u+3*u*(1-u)*2;L.push([x+y+.6,()=>{const g=P(x,y,0);ell(g[0],g[1],7,3,'#0003');const p=P(x,y,z);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(f.rot+u*9);ctx.fillStyle=f.col;ctx.fillRect(-8,-2,16,4);ctx.fillRect(-8,-12,3,12);ctx.fillRect(5,0,3,8);ctx.fillRect(-8,0,3,8);ctx.restore()}])}
  L.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
  drawPVlights();pvRoomLights();
  if(BAS&&has('gizli')&&inBas(player.x,player.y))for(const t of TB)if(t.cas&&t.kind!=='slt'&&tableOn(t)){const top=P(t.x,t.y,3.4),p=P(t.x,t.y,2.5);line(top[0],top[1],p[0],p[1],'#111',1.5);ctx.fillStyle='#ffe9a014';ctx.beginPath();ctx.moveTo(p[0]-10,p[1]);ctx.lineTo(p[0]+10,p[1]);const q=P(t.x,t.y,.75);ctx.lineTo(q[0]+60,q[1]);ctx.lineTo(q[0]-60,q[1]);ctx.fill();ctx.fillStyle='#1f6a3a';ctx.beginPath();ctx.moveTo(p[0]-12,p[1]+3);ctx.lineTo(p[0]+12,p[1]+3);ctx.lineTo(p[0]+5,p[1]-6);ctx.lineTo(p[0]-5,p[1]-6);ctx.fill()}
  if(MT.party>0){const ds=customers.filter(c=>c.st==='dance').sort((a,b)=>a.dk-b.dk);for(let i=0;i<ds.length;i++){const a=ds[i],b=ds[(i+1)%ds.length];if(a===b||dist(a.x,a.y,b.x,b.y)>1.9)continue;const pa=P(a.x,a.y),pb=P(b.x,b.y),ya=Math.abs(Math.sin(T*12.6))*4,s=pb[0]>pa[0]?1:-1;line(pa[0]+13*s,pa[1]-27-ya,pb[0]-13*s,pb[1]-27-ya,'#d9a273',3)}}
  if(hasD('avize'))for(const t of TB)if(tableOn(t)){const top=P(t.x,t.y,3.2),p=P(t.x,t.y,2.3);line(top[0],top[1],p[0],p[1]-6,'#6a3a1c',1.5);ctx.fillStyle='#ffd34d33';ctx.beginPath();ctx.arc(p[0],p[1]+4,16,0,7);ctx.fill();ctx.fillStyle='#c8682e';ctx.beginPath();ctx.moveTo(p[0]-9,p[1]+3);ctx.lineTo(p[0]+9,p[1]+3);ctx.lineTo(p[0]+4,p[1]-6);ctx.lineTo(p[0]-4,p[1]-6);ctx.fill();ell(p[0],p[1]+4,5,2.5,'#ffe9a0')}
  if(LY.ts)for(const t of TB){const g=t.occ;if(!g||g.phase!=='order'||!g.orders.length)continue;const p=P(t.x,t.y,1.9),cnt={};g.orders.forEach(o=>cnt[o]=(cnt[o]||0)+1);const ks=Object.keys(cnt),w=ks.length*30+10;
    ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(p[0]-w/2,p[1]-24,w,24,9);ctx.fill();ctx.beginPath();ctx.moveTo(p[0]-5,p[1]);ctx.lineTo(p[0],p[1]+6);ctx.lineTo(p[0]+5,p[1]);ctx.fill();
    ks.forEach((k,i)=>{const x=p[0]-w/2+12+i*30;item(k,x,p[1]-6);ctx.font='800 12px "Baloo 2",sans-serif';ctx.fillStyle='#2a1608';ctx.textAlign='left';ctx.fillText(cnt[k],x+8,p[1]-7)})}
  const m=mission();let tgt=null;
  if(m.k==='id'){const z=visibleZones().find(z=>z.id===m.id);if(z)tgt=[z.x,z.y,.4]}
  else if(m.at==='s1')tgt=[STN[0].x,STN[0].y,2.6];else if(m.at==='kasa')tgt=[COUNTER.cx,COUNTER.cy,2.5];
  else if(m.at==='dw')tgt=(TB[0].dirty&&!player.stack.length)?[TB[0].x,TB[0].y,1.4]:[DW.x+DW.w/2,DW.y+DW.d/2,2.4];
  else if(m.at==='mudur'||m.at==='ik')tgt=[...ROOMS[m.at].mat,.4];else if(m.at==='pc')tgt=[...PC.mat,.4];else if(m.at==='win')tgt=[WIN.x,WIN.y,2.2];
  else if(m.at==='table'){const t=TB.find(t=>t.occ&&t.occ.phase==='order')||TB[0];tgt=[t.x,t.y,2.6]}
  else if(m.at==='s1pad')tgt=[STN[0].px,STN[0].py,.3];else if(m.at==='dwpad')tgt=[DW.x+DW.w+1.05,DW.y+.45,.3];
  if(tgt){const p=P(tgt[0],tgt[1],tgt[2]),b=Math.sin(T*6)*5;poly([[p[0]-10,p[1]-28+b],[p[0]+10,p[1]-28+b],[p[0],p[1]-12+b]],'#ffd34d','#8a5a10',2)}
  drawSparks();drawChatBubbles();
  floats.forEach(f=>{const p=P(f.x,f.y,1.2+(1-f.life)*1.5);ctx.globalAlpha=Math.min(1,f.life*2);text(f.t,p[0],p[1],16,f.c);ctx.globalAlpha=1});
  if(clipOn)ctx.restore();
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(fadeT>0){fadeT-=1/60;ctx.fillStyle=`rgba(0,0,0,${Math.min(1,fadeT*1.8)})`;ctx.fillRect(0,0,W,H)}
  if(!vig||vig.w!==W||vig.h!==H){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.78);g.addColorStop(0,'rgba(20,10,5,0)');g.addColorStop(1,'rgba(20,10,5,.28)');vig={w:W,h:H,g}}ctx.fillStyle=vig.g;ctx.fillRect(0,0,W,H);
  const ev2=Math.max(0,(S.dayT/DAYLEN-.7)/.3);if(ev2>0||closed){ctx.fillStyle=`rgba(30,20,70,${closed?.3:ev2*.22})`;ctx.fillRect(0,0,W,H)}
  const ct=CT(),jr=46*ct.size;
  if(ct.fixed&&!pcOpen&&$('#map').hidden){const h=joyHome();ell(h.x,h.y,jr,jr,joy?'#0003':'#0002');ctx.strokeStyle='#fff8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(h.x,h.y,jr,0,7);ctx.stroke();
    const dx=joy?joy.x-joy.ox:0,dy=joy?joy.y-joy.oy:0,l=Math.hypot(dx,dy),k=l>jr?jr/l:1;ell(h.x+dx*k,h.y+dy*k,22*ct.size,22*ct.size,joy?'#fffc':'#fff9')}
  else if(joy){ell(joy.ox,joy.oy,jr,jr,'#0002');const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy),k=l>jr?jr/l:1;ell(joy.ox+dx*k,joy.oy+dy*k,22*ct.size,22*ct.size,'#fff9')}
  else if(!S.hint){ctx.font='800 18px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#2a1608';const y=ct.fixed?H-250:H-215,t=ct.fixed?'Alttaki butonu sürükleyerek yürü':'Ekrana bas ve sürükleyerek yürü';ctx.strokeText(t,W/2,y);ctx.fillStyle='#fff';ctx.fillText(t,W/2,y)}
}

/* ---------- döngü ---------- */
let vig=null;
let paused=true;
addEventListener('visibilitychange',()=>{if(document.hidden)store()});
function update(dt){
  if(!HOST){clientUpdate(dt);return}
  if(paused)return;
  T+=dt;warnT-=dt;
  for(const s of STN)if(stOn(s)&&s.stock<stMax(s)&&S.inv[s.type]>0){s.t+=dt;if(s.t>=stInt(s)){s.t=0;s.stock++;S.inv[s.type]--}}
  if(dw.n>0){dw.t+=dt;if(dw.t>=dwInt()){dw.t=0;dw.n--}}else dw.t=0;
  {const t=LY.main,pileSum=Object.values(piles).reduce((a2,p)=>a2+p.v,0);if(!closed&&S.inv[t]<=0&&!S.pend.includes(t)&&S.money+pileSum<PR[t].pack.c&&S.ds.loan!==t&&STN.every(s=>s.type!==t||s.stock===0)){S.ds.loan=t;S.pend.push(t);spawnCourier(t);banner('Toptancı veresiye gönderdi: 1 '+PR[t].pack.l.toLowerCase(),3000)}}
  if(S.auto)for(const t of products())if(S.inv[t]<15&&!S.pend.includes(t)&&S.money>=PR[t].pack.c)order(t);
  if(!closed&&BAS&&has('gizli')){casSpT-=dt;if(casSpT<=0){casSpT=2.5+Math.random()*3;spawnGroup(true)}}
  if(!closed&&LY.ts){spawnT-=dt;if(spawnT<=0){spawnT=Math.max(3,8-S.day*.4)/(TR?1+.06*(kLevel()-1):1)*(0.7+Math.random()*.6)*(4/Math.max(1.5,S.rating))*Math.sqrt(6/Math.max(6,TB.filter(tableOn).length));spawnGroup()}}
  else if(!closed){spawnT-=dt;if(spawnT<=0){spawnT=Math.max(1.4,5.5-S.day*.45)*(0.7+Math.random()*.6)*(4/Math.max(1.5,S.rating))*(CITY.spawnMul||1)*(CITY.morning&&S.dayT<DAYLEN*3/13?.5:1);if(queue.length<7)spawnCustomer()}}
  playerUpdate(dt);for(const id in mates){const o=mates[id];lerpO(o,Math.min(1,dt*12));QUIET=true;interact(o,dt,o.still);QUIET=false}staff.forEach(s=>staffUpdate(s,dt));customers.forEach(c=>custUpdate(c,dt));customers=customers.filter(c=>!c.gone);
  couriers.forEach(o=>courierUpdate(o,dt));couriers=couriers.filter(o=>!o.gone);
  for(const o of [player,...Object.values(mates),...staff,...customers,...couriers])if(o.mvT>0)o.mvT-=dt;
  serveCounter(dt);carUpdate(dt);tsUpdate(dt);macUpdate(dt);pvUpdate(dt);brkUpdate(dt);for(const c of customers)if(c.rage>0)c.rage-=dt;
  floats.forEach(f=>f.life-=dt*.9);floats=floats.filter(f=>f.life>0);
  if(!closed){S.dayT+=dt;if(S.dayT>=DAYLEN){S.dayT=DAYLEN;closeShop()}}
  else if(!summaryShown){closeT+=dt;if(closeT>2.5){summaryShown=true;renderSummary()}}
  $('#dayT').textContent=S.day+'. gün · '+clockStr();$('#dayB').style.width=(S.dayT/DAYLEN*100)+'%';
  hudTop();
  dailyTick(dt);
  saveT+=dt;if(saveT>4){saveT=0;store()}
  netTick(dt);
}
let last=performance.now();
let frz=0;/* test: telefonun uykuya geçmesini taklit eder */
function frame(now){if(frz>now){requestAnimationFrame(frame);return}if(now-last>5000)resumed();const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);sparkTick(dt);crowdTick(dt);if(PV)pvmTick();draw();requestAnimationFrame(frame)}
buildSolids();syncStaff();hudMission();checkMission();
if(G.days==null){G.days=Object.keys(G.c).length>1?Math.max(1,S.day-1):0;for(const id in G.c)if(id!==LOADED&&G.c[id].seenDay==null)G.c[id].seenDay=0}if(S.seenDay==null)S.seenDay=G.days;
{const w=waiting(S),d=awayDays(S);S.seenDay=G.days;if(w>0){piles.kasa.v+=w;S.ds.inc+=0;setTimeout(()=>banner(`Sen yokken ${d} günde ${fmt(w)} ₺ birikti, kasadan topla!`,3200),400)}store()}
if(S.mi===2)TB[0].dirty=3;
if(S.tvBrk)MT.end=0;
if(S.kp){S.money+=S.kp.st;setTimeout(()=>toast('🎟️ Yarım kalan maçın kuponu iade edildi'),600);S.kp=null}
S.pend.forEach(t=>order(t,true));
if(S.dayT>=DAYLEN){closed=true;summaryShown=true;renderSummary()}
if(G.cur!=='istanbul'&&S.day===1&&S.dayT<1){$('#tSub').textContent=CITY.n+' · '+CITY.perk}
$('#tName').textContent=nm();$('#tSub').textContent=CITY.n+' şubesi · '+S.day+'. gün';$('#snd').textContent='Ses: '+(G.mute?'Kapalı':'Açık');
$('#play').addEventListener('click',()=>{actx();$('#title').hidden=true;paused=false;last=performance.now();beep(660,.1);setTimeout(()=>beep(990,.15),90)});
$('#tSet').addEventListener('click',()=>{actx();openOffice('ayar')});
$('#snd').addEventListener('click',()=>{G.mute=!G.mute;store();$('#snd').textContent='Ses: '+(G.mute?'Kapalı':'Açık')});
requestAnimationFrame(frame);
window.__game={cmd:c=>runCmd(c,player),PR,products:()=>products(),MT,macGoal,macFull,openOffice,step(n){for(let i=0;i<n;i++)update(.05)},newDay(){newDay()},get closed(){return closed},get summaryShown(){return summaryShown},play(){$('#play').click()},S,G,player,shelf,wshelf,TB,piles,STN,queue,staff,dw,customers:()=>customers,cars:()=>cars,unlockAll(ids){ids.forEach(i=>has(i)||S.un.push(i));buildSolids();syncStaff()},ZD};

/* ==================== ONLINE KATMANI ====================
   Kurucu (host): oyunu tam olarak çalıştırır, diğer oyuncuların karakterlerini "mates" olarak taşır
   ve saniyede ~7 kez durumu yayınlar.
   Oyuncu (client): kendi karakterini kendi cihazında yürütür (gecikmesiz), konumunu kurucuya yollar,
   gelen durumu çizer. Para harcayan her işlem (eleman, geliştirme, sipariş) kurucuya komut olarak gider. */
const R2=v=>Math.round(v*100)/100;
function sendCmd(c){if(HOST)return runCmd(c,player);NET.send({t:'cmd',id:ME.id,c})}
function matesList(){return HOST?Object.values(mates):remote}
function drawChatBubbles(){const B=window.__chatB;if(!B)return;const now=performance.now(),me=regOf(player.x,player.y);
  for(const [o,id] of [[player,ME.id],...matesList().map(o=>[o,o.id])]){const b=B[id];if(!b||now>b.until||regOf(o.x,o.y)!==me)continue;
    const p=P(o.x,o.y,3.05);ctx.font='700 13px "Baloo 2",sans-serif';const t=b.t.length>28?b.t.slice(0,27)+'…':b.t,w=Math.max(40,ctx.measureText(t).width+18);
    ctx.globalAlpha=Math.min(1,(b.until-now)/400);ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(p[0]-w/2,p[1]-28,w,26,11);ctx.fill();
    ctx.beginPath();ctx.moveTo(p[0]-6,p[1]-3);ctx.lineTo(p[0],p[1]+5);ctx.lineTo(p[0]+6,p[1]-3);ctx.fill();
    ctx.fillStyle='#2a1608';ctx.textAlign='center';ctx.fillText(t,p[0],p[1]-10);ctx.globalAlpha=1}}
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
  else if(c.k==='daily')drClaim(o);
  else if(c.k==='dq')dqClaim(c.i|0,o);
  else if(c.k==='ad2'){if(closed&&!S.ds.dbl&&c.d===S.day&&S.ds.inc>0){const v=S.ds.inc;S.money+=v;S.ds.dbl=v;banner('Günün kazancı ikiye katlandı · +'+fmt(v)+' ₺',2600);store();if(summaryShown)renderSummary()}}
  else if(c.k==='adpack'){const t=String(c.t);if(S.adDay!==S.day&&products().includes(t)){S.adDay=S.day;order(t,true);S.pend.push(t);store();if(pcOpen)renderPC()}}
  else if(c.k==='name'){S.name=String(c.v||'').trim().slice(0,20)||'Lale Kahvesi';document.title=nm();store()}
  else if(c.k==='kp'){const st=Math.floor(+c.st||0),r=['1','0','2'].includes(c.r)?c.r:null,g=['ust','alt'].includes(c.g)?c.g:null;
    if(!S.kp&&kpOpen()&&(r||g)&&st>=10&&st<=S.money){S.money-=st;S.kp={r,g,st,odd:kpOdd({r,g})};banner('🎟️ '+o.name+' kupon oynadı');store()}}
  else if(c.k==='para'){if(PV&&has('sahne'))paraSac()}
  netDirty=true;
}
function addMate(m){
  const used=new Set(Object.values(mates).map(x=>x.ci));let ci=1;while(used.has(ci))ci++;
  const o=mates[m.id]={id:m.id,name:String(m.name||m.n||'Oyuncu').slice(0,14),ci,x:LY.start[0]+.5*ci,y:LY.start[1]+.3,face:1,back:false,walk:0,mvT:0,stack:[],tk:0,still:true,seen:performance.now()};
  banner(o.name+' kafeye katıldı!',2200);beep(880,.1);setTimeout(()=>beep(1320,.15),100);netDirty=true;return o;
}
function dropMate(id){const o=mates[id];if(!o)return;delete mates[id];banner(o.name+' ayrıldı',2000);netDirty=true}
/* ---- kurucu: anlık görüntü ---- */
const ci=(a,v)=>{const i=a.indexOf(v);return i<0?v:i};
const custS=c=>[c.id,R2(c.x),R2(c.y),c.st,ci(CL,c.body),ci(SKIN,c.skin),ci(HAIRC,c.hair),ci(LEGC,c.leg),c.face||1,c.back?1:0,R2(c.mad||0),c.order.type,c.order.left,c.at?1:0,c.tb?c.tb.i:-1,c.seat==null?-1:c.seat,c.cas?1:0,R2(c.jump||0),R2(c.rage||0),R2(c.thrT||0),c.dk==null?-1:c.dk,c.mvT>0?1:0];
const occS=g=>g.members?{ph:g.phase,or:g.orders,gm:g.game,dl:g.del,kd:R2(g.kd||0),ko:g.kons||0,rd:g.round||0,m:g.members.map(c=>c.id)}:{cu:g.id};
function snap(){
  const fls=new Set(Object.values(mates).map(o=>regOf(o.x,o.y)));
  const mt={};for(const k in MT)if(k!=='fans'&&k!=='brkQ')mt[k]=MT[k];
  const pl=[{id:ME.id,n:ME.name,ci:0,x:R2(player.x),y:R2(player.y),f:player.face||1,b:player.back?1:0,m:player.mvT>0?1:0,s:player.stack.slice()}];
  for(const o of Object.values(mates))pl.push({id:o.id,n:o.name,ci:o.ci,x:R2(o.x),y:R2(o.y),f:o.face||1,b:o.back?1:0,m:o.mvT>0?1:0,s:o.stack.slice()});
  const m={t:'snap',hid:ME.id,hst:HST,rev:G.rev||0,shop:ONL.shop,S,money:G.money,sh:shelf,ws:wshelf,dw:dw.n,pi:{},stn:STN.map(s=>[s.stock,R2(s.t)]),zp:ZD.map(z=>z.paid|0),pp:padPaid,
    tb:TB.map(t=>[t.dirty,t.occ?occS(t.occ):0]),cu:customers.filter(c=>!TR||fls.has(regOf(c.x,c.y))).map(custS),q:queue.map(c=>c.id),
    sf:staff.filter(s=>!TR||fls.has(s.fl||'zem')).map(s=>[R2(s.x),R2(s.y),s.role,s.stack.slice(),s.face||1,s.back?1:0,s.mvT>0?1:0,s.dn||0]),
    co:couriers.map(o=>[o.id,R2(o.x),R2(o.y),o.st,o.face||1]),ca:cars.map(c=>({y:R2(c.y),st:c.st,col:c.col,order:c.order,at:c.at})),
    pl,fb:fxB.splice(0),ff:fxF.splice(0),cl:closed?1:0,ss:summaryShown?1:0,MT:mt,pv:[R2(pvDance),R2(pvBoost)],bills,fly:flying,deb:debris};
  for(const k in piles)m.pi[k]=piles[k].v;
  return m;
}
let snapAcc=0,beaconAcc=0,HST=Date.now(),quietT=0;
function netTick(dt){
  const now=performance.now();
  for(const id in mates)if(now-mates[id].seen>10000)dropMate(id);
  snapAcc+=dt;
  if(quietT>0){quietT-=dt;snapAcc=0}
  if(Object.keys(mates).length&&(snapAcc>=.3||(netDirty&&snapAcc>=.2))){snapAcc=0;netDirty=false;NET.send(snap())}
  beaconAcc+=dt;if(beaconAcc>=2){beaconAcc=0;NET.send({t:'host',hid:ME.id,hst:HST})}
  window.__roomCount=1+Object.keys(mates).length;
}
/* ---- oyuncu (client): gelen görüntüyü uygula ---- */
const byId=new Map(),coById=new Map();let lastDbl=0,tookOver=false,curH=null,lastRev=0,lastSnapAt=performance.now(),solKey='',myStackLen=0,hostLost=false;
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
    setT(c,a[1],a[2]);const cv2=(A,v)=>typeof v==='number'?A[v]:v;c.st=a[3];c.body=cv2(CL,a[4]);c.skin=cv2(SKIN,a[5]);c.hair=cv2(HAIRC,a[6]);c.leg=cv2(LEGC,a[7]);c.face=a[8];c.back=!!a[9];c.mad=a[10];c.order={type:a[11],left:a[12],n:a[12]};c.at=!!a[13];
    c.tb=a[14]>=0?TB[a[14]]:null;c.seat=a[15]<0?null:a[15];c.cas=!!a[16];c.jump=a[17];c.rage=a[18];c.thrT=a[19];c.dk=a[20]<0?null:a[20];if(a[21])c.mvT=.12;list.push(c)}
  for(const id of [...byId.keys()])if(!seen.has(id))byId.delete(id);
  customers=list;queue=m.q.map(id=>byId.get(id)).filter(Boolean);
  m.tb.forEach((v,i)=>{const t=TB[i];if(!t)return;t.dirty=v[0];const o=v[1];
    if(!o)t.occ=null;else if(o.cu!=null)t.occ=byId.get(o.cu)||{};
    else t.occ={phase:o.ph,orders:o.or,game:o.gm,del:o.dl,kd:o.kd,kons:o.ko,round:o.rd,members:o.m.map(id=>byId.get(id)).filter(Boolean)}});
  while(staff.length>m.sf.length)staff.pop();
  m.sf.forEach((a,i)=>{let s=staff[i];if(!s||s.role!==a[2]||Math.hypot(s.x-a[0],s.y-a[1])>6){s=staff[i]={role:a[2],walk:0,stack:[],path:[]}}setT(s,a[0],a[1]);s.stack=a[3];s.face=a[4];s.back=!!a[5];if(a[6])s.mvT=.12;s.dn=a[7]});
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
  for(const f of m.ff){floats.push({x:f[0],y:f[1],t:f[2],c:f[3],life:1});fxFor(f[0],f[1],f[2])}
  if(m.ff.some(f=>String(f[2]).startsWith('+')))beep(1200,.06,'sine',.05,1600);
  for(const b of m.fb){banner(b[0],b[1]);beep(880,.1)}
  {const dk=(S.ds&&S.ds.dbl)|0;if(summaryShown&&dk!==lastDbl)renderSummary();lastDbl=dk}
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
  if(posAcc>=(moving?.25:2)||moving!==lastMoving){posAcc=0;lastMoving=moving;NET.send({t:'pos',id:ME.id,n:ME.name,x:R2(player.x),y:R2(player.y),f:player.face||1,b:player.back?1:0,m:moving?1:0,s:moving?0:1})}
  $('#dayT').textContent=S.day+'. gün · '+clockStr();$('#dayB').style.width=(S.dayT/DAYLEN*100)+'%';
  hudTop();dailyTick(dt);misAcc+=dt;if(misAcc>.5){misAcc=0;hudMission()}
  const gap=performance.now()-lastSnapAt;
  if(!hostLost&&gap>6000){hostLost=true;$('#netLost').hidden=false}
  if(gap>14000&&!tookOver&&ONL.onHostLost){tookOver=true;
    /* son gördüğümüz durumu bu telefona yaz: oyun buradan devam ederse hiçbir şey kaybolmaz */
    try{if(ONL.skey&&lastRev){G.c[LOADED]=S;G.rev=lastRev;localStorage.setItem(ONL.skey,JSON.stringify(G))}}catch(e){}
    ONL.onHostLost()}
}
/* uygulama arka plandan döndü (telefon kilitlendi, başka uygulamaya geçildi) */
function resumed(){
  if(HOST){/* biz yokken oyun başka telefonda devam etmiş olabilir: sırayı ona bırak, kimse yoksa devam et */
    HST=Date.now();quietT=3;beaconAcc=2;saveT=-6;for(const id in mates)mates[id].seen=performance.now()}
  else{lastSnapAt=performance.now();NET.send({t:'hi',id:ME.id,name:ME.name})}
}
/* ---- mesajlar ---- */
NET.on(m=>{
  if(!m||typeof m!=='object'||frz>performance.now())return;
  if(m.t==='chat'||m.t==='tel'){window.__chat&&window.__chat.recv(m);return}
  if(HOST){
    if(m.t==='hi'||m.t==='pos'){let o=mates[m.id];
      if(!o){if(Object.keys(mates).length>=3){NET.send({t:'full',to:m.id});return}o=addMate(m)}
      o.seen=performance.now();
      if(m.t==='pos'&&isFinite(+m.x)&&isFinite(+m.y)){setT(o,+m.x,+m.y);o.face=m.f;o.back=!!m.b;o.still=!!m.s}}
    else if(m.t==='bye')dropMate(m.id);
    else if(m.t==='cmd'&&mates[m.id]){mates[m.id].seen=performance.now();runCmd(m.c,mates[m.id])}
    else if((m.t==='snap'||m.t==='host')&&m.hid&&m.hid!==ME.id){
      /* aynı odayı iki telefon birden açmış: önce açan kalır, sonra açan oyuncu olarak yeniden bağlanır */
      if((m.hst<HST||(m.hst===HST&&m.hid<ME.id))&&!demoted&&ONL.onDemote){demoted=true;leaving=true;ONL.onDemote()}}
  }else{
    if(m.t==='snap'){
      /* iki telefon aynı anda odayı açık tutuyorsa eskisini dinle; diğeri birazdan kendiliğinden oyuncuya döner */
      if(curH&&m.hid!==curH.id&&!(m.hst<curH.st)&&performance.now()-lastSnapAt<5000)return;
      curH={id:m.hid,st:m.hst};lastRev=m.rev||0;applySnap(m)}
    else if(m.t==='full'&&m.to===ME.id){ONL.onFull&&ONL.onFull()}
    else if(m.t==='bye'&&m.host){hostLost=true;$('#netLost').hidden=false;lastSnapAt=Math.min(lastSnapAt,performance.now()-14000+1500+Math.random()*2500)}
    else if(m.t==='host'&&!hostLost)lastSnapAt=Math.max(lastSnapAt,performance.now()-4000)
  }
});
let demoted=false;
addEventListener('pagehide',()=>{if(HOST&&!demoted)store();NET.send({t:'bye',id:ME.id,host:HOST?1:0})});
if(!HOST){NET.send({t:'hi',id:ME.id,n:ME.name,name:ME.name});setInterval(()=>{if(performance.now()-lastSnapAt>2500)NET.send({t:'hi',id:ME.id,name:ME.name})},2000);if(ONL.first)applySnap(ONL.first)}
$('#mapBtn').hidden=true;
window.__players=()=>[ME.name,...matesList().map(o=>o.name)];
if(TR){const c=document.querySelector('.hud .col');if(c&&!document.getElementById('klv')){const d=document.createElement('div');d.className='pill star';d.id='klv';d.style.cssText='font-size:11px;line-height:1.15;white-space:normal;max-width:112px;padding:4px 10px';c.appendChild(d)}checkLevel(true);lastHud=''}
$('#title').hidden=true;paused=false;last=performance.now();actx();
window.__online={get mates(){return mates},get remote(){return remote},snap,HOST,freeze(ms){frz=performance.now()+ms},get rev(){return G.rev||0}};

};

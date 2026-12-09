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

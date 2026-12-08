// Ortak Kafe — oyun kuralları. iOS sürümündeki GameEngine.swift ile aynı mantık.
// Sadece kurucu (host) sekmede çalışır; diğer sekmeler durumu kopya olarak alır.
(function (root) {
  'use strict';

  const W = 1200, H = 700, MAX_TABLES = 12, DAY = 150, MAX_QUEUE = 6, MAX_LVL = 5, REROLL = 150;

  const m = (id, name, price, cost, station, prep) => ({ id, name, price, cost, station, prep });
  const SHOPS = [
    { id: 'kiraathane', name: 'Kıraathane', tag: 'Çay, okey sesi ve bitmeyen sohbet. Ucuz ama kalabalık.', money: 4000, rent: 175, tables: 5, cpm: 12, patience: 70, bar: 'Çaycı', kitchen: 'Ocakçı', floor: '#8B5E3C', wall: '#3E2A1E', accent: '#C0392B',
      menu: [m('cay', 'Çay', 15, 3, 'bar', 2.5), m('oralet', 'Oralet', 15, 3, 'bar', 2.5), m('turkkahvesi', 'Türk Kahvesi', 45, 10, 'bar', 5), m('tost', 'Kaşarlı Tost', 70, 22, 'kitchen', 6), m('soda', 'Soda', 20, 7, 'bar', 1.5)] },
    { id: 'donerci', name: 'Dönerci', tag: 'Öğlen kuyruğu kapıya dayanır. Usta hızlı olmalı.', money: 6000, rent: 300, tables: 4, cpm: 8, patience: 50, bar: 'İçecekçi', kitchen: 'Döner Ustası', floor: '#B0805A', wall: '#5A2E1A', accent: '#E67E22',
      menu: [m('tavukdurum', 'Tavuk Dürüm', 130, 45, 'kitchen', 5), m('etdurum', 'Et Dürüm', 230, 95, 'kitchen', 6), m('iskender', 'İskender', 290, 115, 'kitchen', 9), m('ayran', 'Ayran', 30, 8, 'bar', 1.5), m('salgam', 'Şalgam', 35, 9, 'bar', 1.5)] },
    { id: 'lokanta', name: 'Esnaf Lokantası', tag: 'Tencere yemekleri, tabldot ve doyurucu porsiyonlar.', money: 7000, rent: 350, tables: 5, cpm: 7, patience: 60, bar: 'İçecekçi', kitchen: 'Aşçı', floor: '#CFC3A8', wall: '#5C6B4E', accent: '#2E7D32',
      menu: [m('kurufasulye', 'Kuru Fasulye', 120, 35, 'kitchen', 4), m('pilav', 'Pilav', 60, 15, 'kitchen', 3), m('mercimek', 'Mercimek Çorbası', 75, 18, 'kitchen', 3), m('karniyarik', 'Karnıyarık', 150, 50, 'kitchen', 6), m('ayran', 'Ayran', 30, 8, 'bar', 1.5), m('komposto', 'Komposto', 45, 12, 'bar', 2)] },
    { id: 'kahveci', name: 'Kahve Dükkanı', tag: 'Üçüncü dalga kahve. İyi barista her şeydir.', money: 8000, rent: 400, tables: 4, cpm: 7, patience: 55, bar: 'Barista', kitchen: 'Pastacı', floor: '#D9C7B0', wall: '#2F3B3F', accent: '#16A085',
      menu: [m('espresso', 'Espresso', 75, 15, 'bar', 3), m('latte', 'Latte', 115, 25, 'bar', 5), m('filtre', 'Filtre Kahve', 95, 18, 'bar', 4), m('cheesecake', 'Cheesecake', 140, 45, 'kitchen', 3), m('kurabiye', 'Kurabiye', 55, 12, 'kitchen', 2)] },
    { id: 'pastane', name: 'Pastane', tag: 'Profiterol, ekler, yaş pasta. Mahallenin tatlı köşesi.', money: 6500, rent: 300, tables: 4, cpm: 7, patience: 60, bar: 'Çaycı', kitchen: 'Pastacı', floor: '#F2D7D9', wall: '#7B3F61', accent: '#D81B60',
      menu: [m('profiterol', 'Profiterol', 130, 40, 'kitchen', 3), m('ekler', 'Ekler', 65, 18, 'kitchen', 2), m('yaspasta', 'Yaş Pasta', 140, 45, 'kitchen', 3), m('cay', 'Çay', 20, 3, 'bar', 2), m('sutlukahve', 'Sütlü Kahve', 85, 18, 'bar', 4)] },
    { id: 'caybahcesi', name: 'Çay Bahçesi', tag: 'Geniş bahçe, semaver çayı, gözleme. Masa çok, eleman az.', money: 5000, rent: 225, tables: 6, cpm: 9, patience: 75, bar: 'Semaverci', kitchen: 'Gözlemeci', floor: '#7FA65A', wall: '#3B5323', accent: '#F1C40F',
      menu: [m('semaver', 'Semaver Çay', 90, 15, 'bar', 4), m('cay', 'Çay', 20, 3, 'bar', 2), m('gozleme', 'Gözleme', 120, 35, 'kitchen', 7), m('tost', 'Tost', 75, 22, 'kitchen', 5), m('sicakcikolata', 'Sıcak Çikolata', 80, 20, 'bar', 3)] },
    { id: 'pideci', name: 'Pide & Lahmacun', tag: 'Taş fırının başında usta bekler, lahmacun durmaz.', money: 6500, rent: 325, tables: 5, cpm: 7, patience: 60, bar: 'İçecekçi', kitchen: 'Fırıncı Usta', floor: '#C9A27E', wall: '#6D3B20', accent: '#D35400',
      menu: [m('lahmacun', 'Lahmacun', 85, 25, 'kitchen', 5), m('kiymalipide', 'Kıymalı Pide', 190, 70, 'kitchen', 8), m('kasarlipide', 'Kaşarlı Pide', 170, 60, 'kitchen', 7), m('ayran', 'Ayran', 30, 8, 'bar', 1.5), m('salgam', 'Şalgam', 35, 9, 'bar', 1.5)] },
    { id: 'borekci', name: 'Börekçi', tag: 'Sabah erkenden su böreği ve çay. Hızlı servis.', money: 5000, rent: 225, tables: 4, cpm: 9, patience: 45, bar: 'Çaycı', kitchen: 'Börek Ustası', floor: '#E8D8B5', wall: '#6B4E2E', accent: '#F39C12',
      menu: [m('suboregi', 'Su Böreği', 95, 30, 'kitchen', 3), m('kolboregi', 'Kol Böreği', 85, 25, 'kitchen', 3), m('pogaca', 'Poğaça', 25, 7, 'kitchen', 1.5), m('cay', 'Çay', 20, 3, 'bar', 2), m('ayran', 'Ayran', 30, 8, 'bar', 1.5)] },
    { id: 'balikekmek', name: 'Balık Ekmek', tag: 'Sahil kenarı, ızgara dumanı, turşu suyu.', money: 6000, rent: 275, tables: 5, cpm: 8, patience: 55, bar: 'Turşucu', kitchen: 'Izgaracı', floor: '#9EB7C4', wall: '#1F4E6B', accent: '#2980B9',
      menu: [m('balikekmek', 'Balık Ekmek', 160, 60, 'kitchen', 6), m('midyetava', 'Midye Tava', 130, 45, 'kitchen', 5), m('hamsitava', 'Hamsi Tava', 190, 70, 'kitchen', 7), m('tursusuyu', 'Turşu Suyu', 40, 10, 'bar', 1.5), m('salgam', 'Şalgam', 35, 9, 'bar', 1.5)] },
    { id: 'tatlici', name: 'Baklava & Dondurma', tag: 'Fıstıklı baklava, künefe, maraş dondurması. Pahalı ama değerli.', money: 9000, rent: 450, tables: 4, cpm: 6, patience: 65, bar: 'Kahveci', kitchen: 'Tatlı Ustası', floor: '#E5D3A1', wall: '#3D5A2A', accent: '#27AE60',
      menu: [m('baklava', 'Fıstıklı Baklava', 190, 80, 'kitchen', 2.5), m('kunefe', 'Künefe', 180, 60, 'kitchen', 8), m('dondurma', 'Maraş Dondurması', 95, 25, 'kitchen', 2.5), m('turkkahvesi', 'Türk Kahvesi', 60, 12, 'bar', 5), m('cay', 'Çay', 20, 3, 'bar', 2)] }
  ];
  const shopOf = id => SHOPS.find(s => s.id === id) || SHOPS[0];
  const itemOf = (shop, id) => shop.menu.find(i => i.id === id);

  const ROLES = ['waiter', 'barista', 'cook', 'cleaner'];
  const BASE_SALARY = { waiter: 130, barista: 160, cook: 190, cleaner: 100 };
  const roleName = (shop, r) => r === 'waiter' ? 'Garson' : r === 'barista' ? shop.bar : r === 'cook' ? shop.kitchen : 'Komi';

  // ---- yerleşim
  const L = {
    door: { x: 70, y: 60 }, counterY: 600,
    station: { bar: { x: 250, y: 615 }, kitchen: { x: 950, y: 615 } },
    stand: { bar: { x: 250, y: 550 }, kitchen: { x: 950, y: 550 } },
    pass: { x: 600, y: 610 }, passStand: { x: 600, y: 548 },
    tablePos(i) { const c = [340, 540, 740, 940], r = [430, 290, 150]; i = Math.max(0, Math.min(11, i)); return { x: c[i % 4], y: r[Math.floor(i / 4)] }; },
    seat: t => ({ x: t.pos.x + 52, y: t.pos.y + 6 }),
    tStand: t => ({ x: t.pos.x - 58, y: t.pos.y }),
    queue: i => ({ x: 70, y: 120 + i * 48 }),
    idle(role, i) {
      const p = this.passStand, b = this.stand.bar, k = this.stand.kitchen;
      if (role === 'barista') return { x: b.x + (i % 3) * 40 - 40, y: b.y - 10 };
      if (role === 'cook') return { x: k.x + (i % 3) * 40 - 40, y: k.y - 10 };
      if (role === 'cleaner') return { x: 1130, y: 120 + (i % 4) * 50 };
      if (role === 'waiter') return { x: p.x + (i % 4) * 45 - 80, y: p.y - 60 };
      return { x: 600, y: 470 };
    }
  };

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function moveTo(p, t, step) {
    const d = dist(p, t);
    if (d <= step || d < 0.5) { p.x = t.x; p.y = t.y; return true; }
    p.x += (t.x - p.x) / d * step; p.y += (t.y - p.y) / d * step;
    return false;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const sameTask = (a, b) => a.k === b.k && a.v === b.v && (a.k !== 'walk' || (a.x === b.x && a.y === b.y));

  // ---- adaylar
  const NAMES = ['Ahmet', 'Mehmet', 'Ayşe', 'Fatma', 'Emre', 'Zeynep', 'Burak', 'Elif', 'Murat', 'Selin', 'Hakan', 'Derya', 'Kemal', 'Esra', 'Oğuz', 'Merve', 'Cem', 'Gizem', 'Yusuf', 'Büşra', 'Serkan', 'Ece', 'Tolga', 'Hülya', 'Kaan', 'Sibel', 'Okan', 'Nur', 'Erdem', 'Pınar'];
  const NOTES = { 1: ['Yeni başlıyor, öğrenmeye hevesli', 'İlk işi', 'Biraz dalgın'], 2: ['Part-time çalışmış', 'Hızlı öğrenir', 'Öğrenci, akşamları müsait'], 3: ['İki yıl tecrübeli', 'Güler yüzlü', 'Düzenli ve dakik'], 4: ['Ünlü bir zincirden geliyor', 'Çok hızlı', 'Müşteriler onu sever'], 5: ['Sektörde efsane', 'Yarışma şampiyonu', 'Yirmi yıllık usta'] };
  function candidate(s, role) {
    role = role || pick(ROLES);
    const r = Math.random();
    const skill = r < 0.25 ? 1 : r < 0.55 ? 2 : r < 0.82 ? 3 : r < 0.96 ? 4 : 5;
    const salary = Math.floor(BASE_SALARY[role] * (0.6 + 0.22 * skill) * rnd(0.9, 1.1) / 10) * 10;
    return { id: s.nextId++, name: pick(NAMES) + ' ' + pick('ABCDEFGHIKLMNOPRSTUVYZ'.split('')) + '.', role, skill, salary, note: pick(NOTES[skill]) };
  }
  function batch(s) {
    const list = ROLES.map(r => candidate(s, r));
    while (list.length < 6) list.push(candidate(s));
    return list.sort(() => Math.random() - 0.5);
  }

  // ---- durum yardımcıları
  const staffOf = s => s.workers.filter(w => !w.isPlayer);
  const maxStaff = s => Math.min(12, 3 + Math.floor(s.tableCount / 2) + s.decorLevel);
  const priceMult = s => s.priceLevel < 0 ? 0.8 : s.priceLevel > 0 ? 1.25 : 1;
  const costs = s => ({ table: 1500 + 600 * Math.max(0, s.tableCount - shopOf(s.shopId).tables), decor: 2000 * (s.decorLevel + 1), equipment: 2500 * (s.equipmentLevel + 1) });
  function log(s, t) { s.log.push(t); if (s.log.length > 4) s.log.splice(0, s.log.length - 4); }
  function timeText(clock) {
    const h = 9 + Math.min(1, clock / DAY) * 13, hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 5) * 5;
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  function newGame(shopId, players) {
    const shop = shopOf(shopId);
    const s = { shopId, phase: 'dayEnd', day: 1, clock: 0, money: shop.money, reputation: 2.5, tableCount: shop.tables, decorLevel: 0, equipmentLevel: 0, priceLevel: 0,
      tables: [], customers: [], tickets: [], workers: [], candidates: [], stats: freshStats(), lastReport: null, nextId: 1, log: [] };
    rebuildTables(s);
    s.candidates = batch(s);
    syncPlayers(s, players);
    log(s, shop.name + ' açıldı! Eleman alın ve ilk günü başlatın.');
    return s;
  }
  const freshStats = () => ({ revenue: 0, tips: 0, ingredients: 0, served: 0, lost: 0 });
  function rebuildTables(s) { while (s.tables.length < s.tableCount) { const i = s.tables.length; s.tables.push({ id: i, pos: L.tablePos(i), customerId: null, dirty: false }); } }

  function syncPlayers(s, players) {
    const ids = new Set(players.map(p => 'p:' + p.id));
    s.workers.filter(w => w.isPlayer && !ids.has(w.id)).forEach(w => release(s, w.id));
    s.workers = s.workers.filter(w => !w.isPlayer || ids.has(w.id));
    players.forEach((p, i) => {
      const wid = 'p:' + p.id, w = s.workers.find(x => x.id === wid);
      if (w) { w.name = p.name; w.colorIndex = i; }
      else s.workers.push({ id: wid, name: p.name, role: null, isPlayer: true, skill: 3, salary: 0, xp: 0, pos: { x: 520 + i * 55, y: 470 }, task: { k: 'idle' }, busy: 0, carrying: null, colorIndex: i });
    });
  }

  // ---- ana döngü
  function tick(s, dt) {
    if (s.phase !== 'running') return;
    s.clock += dt;
    if (s.clock < DAY) spawn(s, dt);
    seatQueue(s);
    updateCustomers(s, dt);
    assignStaff(s);
    updateWorkers(s, dt);
    if (s.clock >= DAY && (s.customers.length === 0 || s.clock >= DAY + 45)) endDay(s);
  }

  function spawn(s, dt) {
    const shop = shopOf(s.shopId), t = s.clock / DAY;
    const rush = 0.6 + 0.6 * Math.exp(-(((t - 0.3) / 0.1) ** 2)) + 0.5 * Math.exp(-(((t - 0.75) / 0.1) ** 2));
    const rep = 0.45 + s.reputation / 5 * 0.9;
    const price = s.priceLevel < 0 ? 1.25 : s.priceLevel > 0 ? 0.75 : 1;
    const perSec = shop.cpm * 1.7 / 60 * rush * rep * price * (1 + 0.06 * s.decorLevel);
    if (Math.random() >= perSec * dt) return;
    const queued = s.customers.filter(c => c.phase === 'queue').length;
    if (queued >= MAX_QUEUE) { s.stats.lost++; s.reputation = Math.max(0, s.reputation - 0.02); return; }
    const pat = shop.patience * (1 + 0.08 * s.decorLevel) * rnd(0.85, 1.15);
    s.customers.push({ id: s.nextId++, pos: { ...L.door }, target: L.queue(queued), phase: 'queue', tableId: null, patience: pat, maxPatience: pat, order: [], servedCount: 0, eatTimer: 0, look: Math.floor(Math.random() * 8), angry: false });
  }

  function seatQueue(s) {
    let qi = 0;
    for (const c of s.customers) {
      if (c.phase !== 'queue') continue;
      const t = s.tables.find(t => t.customerId === null && !t.dirty);
      if (t) { t.customerId = c.id; c.tableId = t.id; c.phase = 'walking'; c.target = L.seat(t); }
      else c.target = L.queue(qi++);
    }
  }

  function updateCustomers(s, dt) {
    const gone = [];
    for (const c of s.customers) {
      const arrived = moveTo(c.pos, c.target, 150 * dt);
      switch (c.phase) {
        case 'queue': c.patience -= dt * 0.6; break;
        case 'walking': if (arrived) c.phase = 'readyToOrder'; break;
        case 'readyToOrder': c.patience -= dt; break;
        case 'waitingFood': c.patience -= dt * 0.8; break;
        case 'eating': c.eatTimer -= dt; if (c.eatTimer <= 0) pay(s, c); break;
        case 'leaving': if (arrived) gone.push(c.id); break;
      }
      if (c.patience <= 0 && (c.phase === 'queue' || c.phase === 'readyToOrder' || c.phase === 'waitingFood')) walkOut(s, c);
    }
    if (gone.length) s.customers = s.customers.filter(c => !gone.includes(c.id));
  }

  function pay(s, c) {
    const shop = shopOf(s.shopId), mult = priceMult(s);
    const total = c.order.map(id => itemOf(shop, id)).filter(Boolean).reduce((a, i) => a + Math.round(i.price * mult), 0);
    const ratio = Math.max(0, Math.min(1, c.patience / c.maxPatience));
    const tip = ratio > 0.5 ? Math.floor(total * 0.12 * ratio) : 0;
    s.money += total + tip; s.stats.revenue += total; s.stats.tips += tip; s.stats.served++;
    const priceRep = s.priceLevel > 0 ? -0.012 : s.priceLevel < 0 ? 0.01 : 0;
    s.reputation = Math.min(5, Math.max(0, s.reputation + 0.01 + 0.03 * ratio + priceRep + 0.004 * s.decorLevel));
    freeTable(s, c.tableId, true);
    c.tableId = null; c.phase = 'leaving'; c.target = { ...L.door };
  }

  function walkOut(s, c) {
    c.angry = true; s.stats.lost++; s.reputation = Math.max(0, s.reputation - 0.08);
    freeTable(s, c.tableId, c.order.length > 0);
    s.tickets = s.tickets.filter(t => t.customerId !== c.id);
    c.tableId = null; c.phase = 'leaving'; c.target = { ...L.door };
    log(s, 'Bir müşteri beklemekten sıkılıp gitti.');
  }

  function freeTable(s, tid, dirty) {
    const t = s.tables.find(t => t.id === tid);
    if (!t) return;
    t.customerId = null;
    if (dirty) t.dirty = true;
  }

  function takeOrder(s, c) {
    if (c.phase !== 'readyToOrder') return;
    const menu = shopOf(s.shopId).menu, items = [pick(menu)];
    if (Math.random() < 0.45) { const other = menu.filter(i => i.station !== items[0].station); items.push(other.length ? pick(other) : pick(menu)); }
    c.order = items.map(i => i.id); c.phase = 'waitingFood';
    c.patience = Math.min(c.maxPatience, c.patience + c.maxPatience * 0.4);
    for (const i of items) {
      s.tickets.push({ id: s.nextId++, itemId: i.id, customerId: c.id, station: i.station, progress: 0, stage: 'queued' });
      s.money -= i.cost; s.stats.ingredients += i.cost;
    }
  }

  function serve(s, t, c) {
    s.tickets = s.tickets.filter(x => x.id !== t.id);
    c.servedCount++;
    if (c.servedCount >= c.order.length) { c.phase = 'eating'; c.eatTimer = rnd(6, 10); }
  }

  // ---- personel yapay zekâsı
  function claims(s, excluding) {
    const c = { customers: new Set(), tickets: new Set(), tables: new Set() };
    for (const w of s.workers) {
      if (w.id === excluding) continue;
      const k = w.task.k;
      if (k === 'takeOrder') c.customers.add(w.task.v);
      else if (k === 'cook' || k === 'pickup' || k === 'serve') c.tickets.add(w.task.v);
      else if (k === 'clean') c.tables.add(w.task.v);
    }
    return c;
  }

  function pickTask(s, role) {
    const cl = claims(s);
    if (role === 'waiter') {
      const t = s.tickets.find(t => t.stage === 'ready' && !cl.tickets.has(t.id));
      if (t) return { k: 'pickup', v: t.id };
      const waiting = s.customers.filter(c => c.phase === 'readyToOrder' && !cl.customers.has(c.id)).sort((a, b) => a.patience - b.patience)[0];
      if (waiting) return { k: 'takeOrder', v: waiting.id };
      if (!s.workers.some(w => w.role === 'cleaner')) {
        const tb = s.tables.find(t => t.dirty && !cl.tables.has(t.id));
        if (tb) return { k: 'clean', v: tb.id };
      }
      return null;
    }
    if (role === 'barista' || role === 'cook') {
      const st = role === 'barista' ? 'bar' : 'kitchen';
      const t = s.tickets.find(t => t.station === st && t.stage === 'queued' && !cl.tickets.has(t.id));
      return t ? { k: 'cook', v: t.id } : null;
    }
    const tb = s.tables.find(t => t.dirty && !cl.tables.has(t.id));
    return tb ? { k: 'clean', v: tb.id } : null;
  }

  function assignStaff(s) {
    for (const w of s.workers) {
      if (w.isPlayer || w.task.k !== 'idle' || w.carrying !== null || !w.role) continue;
      const t = pickTask(s, w.role);
      if (t) { w.task = t; w.busy = 0; }
    }
  }

  function finish(w, xp) { w.task = { k: 'idle' }; w.busy = 0; if (xp && !w.isPlayer) w.xp++; }

  function updateWorkers(s, dt) {
    const shop = shopOf(s.shopId);
    s.workers.forEach((w, i) => {
      if (w.carrying !== null && !s.tickets.some(t => t.id === w.carrying)) { w.carrying = null; w.task = { k: 'idle' }; }
      if (w.carrying !== null && !(w.task.k === 'serve' && w.task.v === w.carrying)) w.task = { k: 'serve', v: w.carrying };
      const speed = w.isPlayer ? 240 : 130 + 22 * w.skill;
      const sf = w.isPlayer ? 1 : 0.55 + 0.15 * w.skill;
      const step = speed * dt, k = w.task.k, v = w.task.v;

      if (k === 'idle') {
        if (!w.isPlayer) moveTo(w.pos, L.idle(w.role, i), step * 0.6);
      } else if (k === 'walk') {
        if (moveTo(w.pos, w.task, step)) w.task = { k: 'idle' };
      } else if (k === 'takeOrder') {
        const c = s.customers.find(c => c.id === v);
        const tb = c && c.phase === 'readyToOrder' && s.tables.find(t => t.id === c.tableId);
        if (!tb) return finish(w);
        if (moveTo(w.pos, L.tStand(tb), step)) { w.busy += dt * sf; if (w.busy >= 1.2) { takeOrder(s, c); finish(w, true); } }
      } else if (k === 'cook') {
        const t = s.tickets.find(t => t.id === v);
        if (!t || (t.stage !== 'queued' && t.stage !== 'cooking')) return finish(w);
        if (moveTo(w.pos, L.stand[t.station], step)) {
          t.stage = 'cooking';
          const prep = (itemOf(shop, t.itemId) || { prep: 3 }).prep;
          t.progress += dt * sf * (1 + 0.12 * s.equipmentLevel) / prep;
          if (t.progress >= 1) { t.progress = 1; t.stage = 'ready'; finish(w, true); }
        }
      } else if (k === 'pickup') {
        const t = s.tickets.find(t => t.id === v);
        if (!t || t.stage !== 'ready') return finish(w);
        if (moveTo(w.pos, L.passStand, step)) { t.stage = 'carried'; w.carrying = t.id; w.task = { k: 'serve', v: t.id }; w.busy = 0; }
      } else if (k === 'serve') {
        const t = s.tickets.find(t => t.id === v);
        const c = t && s.customers.find(c => c.id === t.customerId);
        const tb = c && s.tables.find(x => x.id === c.tableId);
        if (w.carrying !== v || !tb) { w.carrying = null; return finish(w); }
        if (moveTo(w.pos, L.tStand(tb), step)) { w.busy += dt; if (w.busy >= 0.3) { serve(s, t, c); w.carrying = null; finish(w, true); } }
      } else if (k === 'clean') {
        const tb = s.tables.find(t => t.id === v);
        if (!tb || !tb.dirty) return finish(w);
        if (moveTo(w.pos, L.tStand(tb), step)) { w.busy += dt * sf; if (w.busy >= 1.5) { tb.dirty = false; finish(w, true); } }
      }
    });
  }

  function release(s, wid) {
    const w = s.workers.find(w => w.id === wid);
    if (!w) return;
    if (w.task.k === 'cook') { const t = s.tickets.find(t => t.id === w.task.v); if (t && t.stage === 'cooking') t.stage = 'queued'; }
    if (w.carrying !== null) { const t = s.tickets.find(t => t.id === w.carrying); if (t) t.stage = 'ready'; }
    w.carrying = null; w.task = { k: 'idle' }; w.busy = 0;
  }

  function assign(s, wid, task) {
    const w = s.workers.find(w => w.id === wid);
    if (!w || w.carrying !== null || sameTask(w.task, task)) return;
    release(s, wid);
    s.workers.filter(o => o.id !== wid && sameTask(o.task, task)).forEach(o => release(s, o.id));
    w.task = task; w.busy = 0;
  }

  // ---- oyuncu komutları
  function apply(s, a, playerId) {
    const wid = 'p:' + playerId, shop = shopOf(s.shopId), run = s.phase === 'running';
    switch (a.type) {
      case 'tapCustomer': {
        const c = run && s.customers.find(c => c.id === a.id);
        if (!c) return;
        if (c.phase === 'readyToOrder') assign(s, wid, { k: 'takeOrder', v: c.id });
        else if (c.phase === 'waitingFood') {
          const r = s.tickets.find(t => t.customerId === c.id && t.stage === 'ready');
          const q = s.tickets.find(t => t.customerId === c.id && t.stage === 'queued');
          if (r) assign(s, wid, { k: 'pickup', v: r.id }); else if (q) assign(s, wid, { k: 'cook', v: q.id });
        }
        return;
      }
      case 'tapTable': {
        const t = run && s.tables.find(t => t.id === a.id);
        if (!t) return;
        if (t.dirty) assign(s, wid, { k: 'clean', v: t.id });
        else if (t.customerId !== null) apply(s, { type: 'tapCustomer', id: t.customerId }, playerId);
        return;
      }
      case 'tapStation': {
        if (!run) return;
        const cl = claims(s, wid), list = s.tickets.filter(t => t.station === a.station && (t.stage === 'queued' || t.stage === 'cooking'));
        const t = list.find(t => !cl.tickets.has(t.id)) || list[0];
        if (t) assign(s, wid, { k: 'cook', v: t.id });
        return;
      }
      case 'tapPass': {
        if (!run) return;
        const cl = claims(s, wid), list = s.tickets.filter(t => t.stage === 'ready');
        const t = list.find(t => !cl.tickets.has(t.id)) || list[0];
        if (t) assign(s, wid, { k: 'pickup', v: t.id });
        return;
      }
      case 'moveTo':
        assign(s, wid, { k: 'walk', x: Math.max(30, Math.min(W - 30, a.x)), y: Math.max(30, Math.min(L.counterY - 40, a.y)) });
        return;
      case 'hire': {
        const i = s.candidates.findIndex(c => c.id === a.id);
        if (i < 0) return;
        const c = s.candidates[i];
        if (staffOf(s).length >= maxStaff(s)) return log(s, 'Personel sınırı dolu. Masa veya dekor alarak artırın.');
        if (s.money < c.salary) return log(s, 'Kasada ' + c.name + ' için yeterli para yok.');
        s.money -= c.salary;
        s.workers.push({ id: 's' + s.nextId++, name: c.name, role: c.role, isPlayer: false, skill: c.skill, salary: c.salary, xp: 0, pos: { ...L.door }, task: { k: 'idle' }, busy: 0, carrying: null, colorIndex: 0 });
        s.candidates.splice(i, 1);
        return log(s, c.name + ' işe alındı (' + roleName(shop, c.role) + ').');
      }
      case 'fire': {
        const w = s.workers.find(w => w.id === a.id && !w.isPlayer);
        if (!w) return;
        release(s, w.id);
        s.workers = s.workers.filter(x => x.id !== w.id);
        return log(s, w.name + ' ile yollar ayrıldı.');
      }
      case 'reroll':
        if (s.money < REROLL) return;
        s.money -= REROLL; s.candidates = batch(s);
        return log(s, 'İş ilanı verildi, yeni adaylar geldi.');
      case 'buyTable': {
        const c = costs(s).table;
        if (s.tableCount >= MAX_TABLES || s.money < c) return;
        s.money -= c; s.tableCount++; rebuildTables(s);
        return log(s, 'Yeni masa eklendi (' + s.tableCount + ' masa).');
      }
      case 'buyDecor': {
        const c = costs(s).decor;
        if (s.decorLevel >= MAX_LVL || s.money < c) return;
        s.money -= c; s.decorLevel++;
        return log(s, 'Dekorasyon yenilendi (seviye ' + s.decorLevel + ').');
      }
      case 'buyEquipment': {
        const c = costs(s).equipment;
        if (s.equipmentLevel >= MAX_LVL || s.money < c) return;
        s.money -= c; s.equipmentLevel++;
        return log(s, 'Ekipman yükseltildi (seviye ' + s.equipmentLevel + ').');
      }
      case 'setPrice':
        s.priceLevel = Math.max(-1, Math.min(1, a.level | 0));
        return;
      case 'startDay':
        if (s.phase !== 'dayEnd') return;
        s.phase = 'running'; s.clock = 0; s.stats = freshStats();
        return log(s, 'Gün ' + s.day + ' başladı. Kepenkler açıldı!');
    }
  }

  function endDay(s) {
    const shop = shopOf(s.shopId);
    const salaries = staffOf(s).reduce((a, w) => a + w.salary, 0), rent = shop.rent + 25 * s.tableCount;
    const st = s.stats;
    s.lastReport = { day: s.day, revenue: st.revenue, tips: st.tips, ingredients: st.ingredients, salaries, rent, served: st.served, lost: st.lost,
      net: st.revenue + st.tips - st.ingredients - salaries - rent };
    s.money -= salaries + rent;
    s.day++;
    s.customers = []; s.tickets = [];
    s.tables.forEach(t => { t.customerId = null; t.dirty = false; });
    for (const w of s.workers) {
      w.task = { k: 'idle' }; w.carrying = null; w.busy = 0;
      if (!w.isPlayer && w.skill < 5 && w.xp >= 30 * w.skill) {
        w.skill++; w.xp = 0; w.salary = Math.floor(w.salary * 1.12 / 10) * 10;
        log(s, w.name + ' ustalaştı! Artık ' + w.skill + ' yıldız.');
      }
    }
    s.candidates = batch(s);
    s.phase = s.money < -3000 ? 'bankrupt' : 'dayEnd';
  }

  root.Kafe = { W, H, DAY, MAX_TABLES, MAX_LVL, REROLL, SHOPS, L, shopOf, itemOf, roleName, staffOf, maxStaff, priceMult, costs, timeText, newGame, syncPlayers, tick, apply, endDay, dist };
})(typeof window !== 'undefined' ? window : globalThis);

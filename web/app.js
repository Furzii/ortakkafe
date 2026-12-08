// Ortak Kafe — tarayıcı önizlemesi: çizim, dokunma, ekranlar ve sekmeler arası ortak oyun.
(function () {
  'use strict';
  const K = window.Kafe, L = K.L, W = K.W, H = K.H;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tl = n => (n < 0 ? '-₺' : '₺') + Math.abs(Math.round(n)).toLocaleString('tr-TR');
  const PLAYER_COLORS = ['#FF3B30', '#007AFF', '#FFCC00', '#AF52DE'];
  const SHIRTS = ['#E74C3C', '#3498DB', '#9B59B6', '#1ABC9C', '#F39C12', '#34495E', '#E84393', '#6C5CE7'];
  const SKIN = ['#F5CBA7', '#E0AC69', '#C68642', '#8D5524'];
  const ROLE_COLOR = { waiter: '#2C3E50', barista: '#8E5A2B', cook: '#F4F4F4', cleaner: '#27AE60' };
  const ROLE_LETTER = { waiter: 'G', barista: 'B', cook: 'U', cleaner: 'K' };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* yok say */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* yok say */ } }
  };

  // ---------- kimlik ve ağ (aynı tarayıcıdaki sekmeler) ----------
  let myId;
  try { myId = sessionStorage.getItem('kafe-id'); } catch (e) { myId = null; }
  if (!myId) { myId = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('kafe-id', myId); } catch (e) { /* yok */ } }
  let myName = store.get('kafe-name') || '';
  let joined = false, state = null, hostId = null, lastSnapFrom = null, lastSnapAt = 0;
  let snapTimer = 0, dirtySnap = false, lastSig = '', lastPhase = null;
  const peers = new Map();
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel('ortakkafe-v1') : null;
  const post = m => { if (ch) ch.postMessage(m); };
  const now = () => performance.now();

  function players() {
    const list = [];
    if (joined) list.push({ id: myId, name: myName || 'Oyuncu' });
    for (const [id, p] of peers) if (p.joined && now() - p.seen < 3500) list.push({ id, name: p.name });
    list.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return list.slice(0, 4);
  }
  function computeHost() {
    const ps = players();
    if (hostId === myId && state && ps.some(p => p.id === myId)) return myId; // kurucu yerinde kalır
    if (lastSnapFrom && lastSnapFrom !== myId && ps.some(p => p.id === lastSnapFrom) && now() - lastSnapAt < 2500) return lastSnapFrom;
    return ps.length ? ps[0].id : null;
  }
  const isHost = () => hostId === myId;

  if (ch) ch.onmessage = e => {
    const m = e.data;
    if (!m || typeof m !== 'object' || m.id === myId) return;
    const p = peers.get(m.id);
    if (p) p.seen = now();
    switch (m.t) {
      case 'hello': peers.set(m.id, { name: String(m.name || 'Oyuncu').slice(0, 14), joined: !!m.joined, seen: now() }); break;
      case 'bye': peers.delete(m.id); if (lastSnapFrom === m.id) lastSnapFrom = null; break;
      case 'snap':
        if (isHost() && state && m.id > myId) return; // iki kurucu çakışırsa küçük kimlik kazanır
        state = m.s; lastSnapFrom = m.id; lastSnapAt = now();
        break;
      case 'act': if (isHost() && state && m.a) { K.apply(state, m.a, m.id); dirtySnap = true; } break;
      case 'choose': if (isHost() && !state) createGame(m.shop, !!m.resume); break;
      case 'reset': if (m.id === hostId || m.id === lastSnapFrom) { state = null; lastSnapFrom = null; } break;
      case 'resetReq': if (isHost()) resetGame(); break;
    }
  };
  const hello = () => post({ t: 'hello', id: myId, name: myName || 'Oyuncu', joined });
  setInterval(hello, 1000); hello();
  window.addEventListener('pagehide', () => post({ t: 'bye', id: myId }));

  function act(a) {
    if (!state) return;
    if (isHost()) { K.apply(state, a, myId); dirtySnap = true; }
    else post({ t: 'act', id: myId, a });
  }
  function createGame(shopId, resume) {
    let s = null;
    if (resume) { try { s = JSON.parse(store.get('kafe-save-' + shopId)); } catch (e) { s = null; } }
    if (s && s.shopId === shopId) { K.syncPlayers(s, players()); s.log.push('Kaldığınız yerden devam: Gün ' + s.day + '.'); state = s; }
    else state = K.newGame(shopId, players());
    lastSig = ''; lastPhase = state.phase; dirtySnap = true;
    store.set('kafe-save-' + shopId, JSON.stringify(state));
  }
  function chooseShop(id, resume) {
    if (isHost()) createGame(id, resume); else post({ t: 'choose', id: myId, shop: id, resume });
  }
  function resetGame() { state = null; userSheet = null; post({ t: 'reset', id: myId }); }

  // ---------- ekranlar ----------
  const nameInput = $('nameInput');
  nameInput.value = myName;
  $('playBtn').onclick = () => {
    myName = (nameInput.value || '').trim().slice(0, 14) || 'Oyuncu';
    store.set('kafe-name', myName);
    joined = true; hello();
    if (players().length >= 4 && !players().some(p => p.id === myId)) toast('Kafe dolu: en fazla 4 oyuncu.');
  };
  $('tabBtn').onclick = () => { window.open(location.href, '_blank'); };
  $('menuBtn').onclick = () => openSheet('menu');
  $('hireBtn').onclick = () => openSheet('hire');
  $('shopBtn').onclick = () => openSheet('shop');
  $('priceSeg').onclick = e => { const b = e.target.closest('button'); if (b) act({ type: 'setPrice', level: +b.dataset.p }); };

  let userSheet = null, sheetHtml = '', holdUntil = 0;
  function openSheet(k) { userSheet = k; sheetHtml = ''; renderUI(); }
  $('modal').addEventListener('pointerdown', () => { holdUntil = now() + 400; });
  $('modal').addEventListener('click', e => {
    if (e.target.id === 'modal' && userSheet) { userSheet = null; renderUI(); return; }
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const a = b.dataset.act, id = b.dataset.id;
    if (a === 'close') userSheet = null;
    else if (a === 'open') userSheet = id;
    else if (a === 'hire') act({ type: 'hire', id: +id });
    else if (a === 'fire') act({ type: 'fire', id });
    else if (a === 'leave') { joined = false; userSheet = null; hello(); }
    else if (a === 'newshop') { userSheet = null; if (isHost()) resetGame(); else post({ t: 'resetReq', id: myId }); }
    else act({ type: a });
    holdUntil = 0; sheetHtml = ''; renderUI();
  });

  let toastTimer = 0;
  function toast(t) { const el = $('toast'); el.textContent = t; el.classList.remove('hidden'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 3000); }

  const stars = v => { let o = ''; for (let i = 0; i < 5; i++) o += v - i >= 0.5 ? '★' : '☆'; return o; };
  const starsInt = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  function chipsHtml() {
    return players().map((p, i) => '<span class="chip"><i style="background:' + PLAYER_COLORS[i % 4] + '"></i>' +
      esc(p.id === myId ? 'Sen' : p.name) + (p.id === hostId && players().length > 1 ? ' ♛' : '') + '</span>').join('');
  }

  function renderShops() {
    const sub = players().length > 1
      ? 'Herhangi biriniz seçebilir, ilk seçim geçerli. ' + players().length + ' oyuncu bağlı.'
      : 'Tek başınasın. İkinci oyuncu için bu sayfayı yeni bir sekmede aç.';
    $('shopsSub').textContent = sub;
    $('shopsPlayers').innerHTML = chipsHtml();
    const sig = K.SHOPS.map(s => s.id + (store.get('kafe-save-' + s.id) ? 1 : 0)).join() + isHost();
    if ($('shopGrid').dataset.sig === sig) return;
    $('shopGrid').dataset.sig = sig;
    $('shopGrid').innerHTML = K.SHOPS.map(s => {
      let saved = null;
      if (isHost()) { try { saved = JSON.parse(store.get('kafe-save-' + s.id)); } catch (e) { saved = null; } }
      const canResume = saved && saved.phase !== 'bankrupt';
      return '<article class="shop"><div class="banner" style="background:linear-gradient(135deg,' + s.wall + ',' + s.accent + ')">' + esc(s.name) + '</div>' +
        '<div class="tag">' + esc(s.tag) + '</div>' +
        '<div class="stats"><span>Sermaye<b>' + tl(s.money) + '</b></span><span>Kira/gün<b>' + tl(s.rent) + '</b></span><span>Masa<b>' + s.tables + '</b></span></div>' +
        '<div class="menu">' + s.menu.map(i => esc(i.name)).join(' · ') + '</div>' +
        '<button class="btn primary" data-shop="' + s.id + '" style="background:' + s.accent + '">' + (canResume ? 'Sıfırdan aç' : 'Bu dükkanı aç') + '</button>' +
        (canResume ? '<button class="btn ghost" data-shop="' + s.id + '" data-resume="1">Devam: Gün ' + saved.day + '</button>' : '') +
        '</article>';
    }).join('');
  }
  $('shopGrid').onclick = e => { const b = e.target.closest('[data-shop]'); if (b) chooseShop(b.dataset.shop, !!b.dataset.resume); };

  function renderHud(s) {
    const m = $('hudMoney'); m.textContent = tl(s.money); m.classList.toggle('neg', s.money < 0);
    $('hudDay').textContent = 'Gün ' + s.day + ' · ' + K.timeText(s.clock);
    $('hudStars').textContent = stars(s.reputation);
    $('hudStaff').textContent = 'Personel ' + K.staffOf(s).length + '/' + K.maxStaff(s);
    $('hudPlayers').innerHTML = chipsHtml();
    $('log').innerHTML = s.log.slice(-2).map(l => '<span>' + esc(l) + '</span>').join('') || '<span class="muted">Hazır.</span>';
    for (const b of $('priceSeg').children) b.classList.toggle('on', +b.dataset.p === s.priceLevel);
  }

  function hireHtml(s) {
    const shop = K.shopOf(s.shopId), room = K.staffOf(s).length < K.maxStaff(s);
    const cands = s.candidates.map(c => '<div class="item"><div class="ico" style="background:' + roleBg(c.role) + '">' + ROLE_LETTER[c.role] + '</div>' +
      '<div class="main"><div class="name">' + esc(c.name) + '<span class="role-tag">' + esc(K.roleName(shop, c.role)) + '</span></div>' +
      '<div class="sub"><span class="st">' + starsInt(c.skill) + '</span> · ' + esc(c.note) + '</div></div>' +
      '<div class="price">' + tl(c.salary) + '/gün<br><button class="btn small primary" data-act="hire" data-id="' + c.id + '"' + (!room || s.money < c.salary ? ' disabled' : '') + '>' + (room ? 'İşe al' : 'Yer yok') + '</button></div></div>').join('');
    const staff = K.staffOf(s);
    const list = staff.length ? staff.map(w => '<div class="item"><div class="ico" style="background:' + roleBg(w.role) + '">' + ROLE_LETTER[w.role] + '</div>' +
      '<div class="main"><div class="name">' + esc(w.name) + '</div><div class="sub">' + esc(K.roleName(shop, w.role)) + ' · <span class="st">' + starsInt(w.skill) + '</span></div></div>' +
      '<div class="price">' + tl(w.salary) + '/gün<br><button class="btn small danger" data-act="fire" data-id="' + esc(w.id) + '">Çıkar</button></div></div>').join('')
      : '<p class="muted">Henüz kimse yok. Her işi siz yapıyorsunuz!</p>';
    return '<div class="head"><div><h3>Eleman alımı</h3><div class="muted">Kasa ' + tl(s.money) + '</div></div><button class="btn small dark" data-act="close">Tamam</button></div>' +
      '<h4>Adaylar</h4>' + cands +
      '<div class="actions"><button class="btn small ghost" data-act="reroll"' + (s.money < K.REROLL ? ' disabled' : '') + '>Yeni ilan ver (' + tl(K.REROLL) + ')</button></div>' +
      '<p class="small note">İşe alırken ilk günün yevmiyesi peşin ödenir, maaşlar her gün sonunda kasadan çıkar. Çalıştıkça elemanlar ustalaşıp yıldız kazanır.</p>' +
      '<h4>Personel (' + staff.length + '/' + K.maxStaff(s) + ')</h4>' + list;
  }
  const roleBg = r => r === 'cook' ? '#B9A58F' : ROLE_COLOR[r];

  function shopHtml(s) {
    const shop = K.shopOf(s.shopId), c = K.costs(s), mult = K.priceMult(s);
    const row = (ico, title, detail, level, cost, act) => '<div class="item"><div class="ico" style="background:#E07A2E">' + ico + '</div>' +
      '<div class="main"><div class="name">' + title + ' <span class="muted small">' + level + '</span></div><div class="sub">' + detail + '</div></div>' +
      '<div class="price">' + (cost == null ? '<span class="muted small">En üst seviye</span>' : '<button class="btn small primary" data-act="' + act + '"' + (s.money < cost ? ' disabled' : '') + '>' + tl(cost) + '</button>') + '</div></div>';
    return '<div class="head"><div><h3>Dükkan</h3><div class="muted">Kasa ' + tl(s.money) + '</div></div><button class="btn small dark" data-act="close">Tamam</button></div>' +
      '<h4>Yükseltmeler</h4>' +
      row('M', 'Yeni masa', 'Daha çok müşteri oturur, personel sınırı artar. Her masa günlük kiraya ₺25 ekler.', s.tableCount + '/' + K.MAX_TABLES, s.tableCount < K.MAX_TABLES ? c.table : null, 'buyTable') +
      row('D', 'Dekorasyon', 'Müşteriler daha sabırlı olur, itibar daha hızlı artar, daha çok kişi gelir.', s.decorLevel + '/' + K.MAX_LVL, s.decorLevel < K.MAX_LVL ? c.decor : null, 'buyDecor') +
      row('E', 'Ekipman', 'Makine, ocak ve fırın yenilenir. Her şey %12 daha hızlı hazırlanır.', s.equipmentLevel + '/' + K.MAX_LVL, s.equipmentLevel < K.MAX_LVL ? c.equipment : null, 'buyEquipment') +
      '<h4>Menü (' + (s.priceLevel < 0 ? 'ucuz' : s.priceLevel > 0 ? 'pahalı' : 'normal') + ' fiyat)</h4>' +
      shop.menu.map(i => '<div class="item"><div class="main"><div class="name">' + esc(i.name) + '</div><div class="sub">' + (i.station === 'bar' ? 'İçecek tezgâhı' : 'Mutfak') + ' · maliyet ' + tl(i.cost) + '</div></div><div class="price">' + tl(Math.round(i.price * mult)) + '</div></div>').join('');
  }

  function dayEndHtml(s) {
    const r = s.lastReport, shop = K.shopOf(s.shopId);
    let body;
    if (r) {
      const ln = (t, v) => '<div><span>' + t + '</span><span class="' + (v >= 0 ? 'pos' : 'neg') + '">' + tl(v) + '</span></div>';
      body = '<h3>Gün ' + r.day + ' kapandı</h3><div class="report"><div class="lines">' +
        ln('Satış', r.revenue) + ln('Bahşiş', r.tips) + ln('Malzeme', -r.ingredients) + ln('Maaşlar', -r.salaries) + ln('Kira', -r.rent) +
        '<div class="total"><span>Net</span><span class="' + (r.net >= 0 ? 'pos' : 'neg') + '">' + tl(r.net) + '</span></div></div>' +
        '<div class="facts"><div>' + r.served + ' mutlu müşteri</div><div class="' + (r.lost ? 'neg' : 'muted') + '">' + r.lost + ' kaçan müşteri</div>' +
        '<div>İtibar <span class="st">' + stars(s.reputation) + '</span></div><div><b>Kasa: ' + tl(s.money) + '</b></div>' +
        (r.lost > 2 && r.lost > r.served / 3 ? '<div class="small muted">İpucu: Çok müşteri kaçtı. Garson ve tezgâh elemanı almayı düşünün.</div>' : '') + '</div></div>';
    } else {
      body = '<h3>' + esc(shop.name) + ' açılışa hazır</h3><p class="muted">Kasada ' + tl(s.money) + ' var. Açılıştan önce birkaç eleman alabilirsiniz ya da ilk günü kendiniz idare edin. Müşteriler bekledikçe sabırları azalır; kaçan müşteri itibarı düşürür.</p>';
    }
    return body + '<div class="actions"><button class="btn dark" data-act="open" data-id="hire">Eleman al</button><button class="btn dark" data-act="open" data-id="shop">Dükkan</button>' +
      '<button class="btn primary" data-act="startDay">' + (r ? 'Yeni günü başlat' : 'Kepenkleri aç') + '</button></div>' +
      (players().length > 1 ? '<p class="small muted">Herhangi bir oyuncu günü başlatabilir.</p>' : '');
  }

  function bankruptHtml(s) {
    return '<h3>Kepenk kapandı</h3><p class="muted">' + esc(K.shopOf(s.shopId).name) + ', ' + (s.day - 1) + '. günün sonunda borca battı. Kasa: ' + tl(s.money) + '</p>' +
      '<div class="actions"><button class="btn primary" data-act="newshop">Yeni dükkan seç</button></div>';
  }

  function menuHtml() {
    return '<div class="head"><h3>Menü</h3><button class="btn small dark" data-act="close">Oyuna dön</button></div>' +
      '<p class="muted">Kafe her gün sonunda bu tarayıcıya kaydedilir; dükkan seçerken "Devam" ile sürdürebilirsin.</p>' +
      '<div class="actions"><button class="btn ghost" data-act="newshop">Dükkanı kapat, yeni dükkan seç</button><button class="btn danger" data-act="leave">Ana menüye çık</button></div>' +
      '<p class="small muted">Bu, iOS oyununun tarayıcı önizlemesidir. Kaynak kod: github.com/Furzii/ortakkafe</p>';
  }

  function renderUI() {
    const inPlay = joined;
    $('menu').classList.toggle('hidden', inPlay);
    $('shops').classList.toggle('hidden', !inPlay || !!state);
    $('game').classList.toggle('hidden', !inPlay || !state);
    if (!inPlay) {
      const n = [...peers.values()].filter(p => p.joined && now() - p.seen < 3500).length;
      $('lobbyInfo').textContent = state
        ? 'Açık bir kafe var: ' + K.shopOf(state.shopId).name + ', Gün ' + state.day + '. "Oyna"ya basınca katılırsın.'
        : n ? n + ' oyuncu bekliyor. "Oyna"ya basınca katılırsın.' : '';
    } else if (!state) renderShops();
    else renderHud(state);

    let html = '';
    if (inPlay && state) {
      if (userSheet === 'hire') html = hireHtml(state);
      else if (userSheet === 'shop') html = shopHtml(state);
      else if (userSheet === 'menu') html = menuHtml();
      else if (state.phase === 'dayEnd') html = dayEndHtml(state);
      else if (state.phase === 'bankrupt') html = bankruptHtml(state);
    }
    $('modal').classList.toggle('hidden', !html);
    if (html && html !== sheetHtml && now() > holdUntil) { $('sheet').innerHTML = html; sheetHtml = html; }
  }

  // ---------- çizim ----------
  const cv = $('cv'), ctx = cv.getContext('2d');
  const DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  cv.width = W * DPR; cv.height = H * DPR;
  const disp = new Map();
  const effects = [];
  const Y = y => H - y;

  function rr(x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
  }
  function circle(x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
  }
  function text(t, x, y, size, color, weight) {
    ctx.font = (weight || 800) + ' ' + size + 'px Nunito, system-ui, sans-serif';
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t, x, y);
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = c => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
    return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
  }
  function smooth(key, v, dt) {
    let d = disp.get(key);
    if (!d) { d = { x: v.x, y: v.y }; disp.set(key, d); }
    const k = Math.min(1, dt * 14);
    d.x += (v.x - d.x) * k; d.y += (v.y - d.y) * k; d.seen = true;
    return d;
  }

  function drawRoom(s) {
    const shop = K.shopOf(s.shopId);
    ctx.fillStyle = shop.floor; ctx.fillRect(0, Y(575), W, 575);
    ctx.fillStyle = shade(shop.floor, -0.08);
    for (let x = 0; x < W; x += 80) for (let y = 0; y < 575; y += 80) if (((x / 80) + (y / 80)) % 2 === 0) ctx.fillRect(x, Y(y + 80), 80, 80);
    ctx.fillStyle = shop.wall; ctx.fillRect(0, 0, W, Y(575));
    text(shop.name.toLocaleUpperCase('tr-TR'), W / 2, Y(668), 26, '#fff', 900);
    rr(120, Y(598), 960, 26, 6, shade(shop.accent, -0.35), shade(shop.accent, 0.3), 2);

    for (const st of ['bar', 'kitchen']) {
      const p = L.station[st], x = p.x, y = Y(p.y);
      rr(x - 100, y - 36, 200, 72, 12, st === 'bar' ? shade(shop.accent, 0.2) : shade(shop.wall, 0.25), '#fff', 2);
      text(st === 'bar' ? shop.bar + ' tezgâhı' : shop.kitchen + ' ocağı', x, y - 10, 15, '#fff', 900);
      const mine = s.tickets.filter(t => t.station === st);
      const q = mine.filter(t => t.stage === 'queued').length, cooking = mine.filter(t => t.stage === 'cooking');
      text(q || cooking.length ? 'Sırada ' + q + ' · Hazırlanan ' + cooking.length : 'Boş', x, y + 12, 12, q > 3 ? '#FFD60A' : '#fff', 700);
      const prog = cooking.reduce((a, t) => Math.max(a, t.progress), 0);
      if (prog > 0) { rr(x - 80, y + 24, 160, 6, 3, 'rgba(0,0,0,.3)'); rr(x - 80, y + 24, Math.max(6, 160 * prog), 6, 3, '#34C759'); }
    }
    rr(L.pass.x - 150, Y(L.pass.y) - 23, 300, 46, 10, '#BDC3C7', '#fff', 2);
    const ready = s.tickets.filter(t => t.stage === 'ready');
    if (!ready.length) text('Servis tezgâhı', L.pass.x, Y(L.pass.y), 14, '#5D6D7E', 900);
    ready.slice(0, 6).forEach((t, i) => {
      const x = L.pass.x - 120 + i * 48, y = Y(L.pass.y);
      circle(x, y, 15, '#fff', '#95A5A6', 2);
      circle(x, y, 8, t.station === 'bar' ? '#6F4E37' : '#E67E22');
      const it = K.itemOf(shop, t.itemId);
      text(it ? it.name.slice(0, 10) : '', x, y + 26, 10, '#1D1D1F', 900);
    });
    rr(L.door.x - 55, H - 18, 110, 18, 4, shop.wall);
    text('GİRİŞ', L.door.x, H - 9, 12, '#fff', 900);
  }

  function drawTable(t, shop) {
    const x = t.pos.x, y = Y(t.pos.y), wood = shade(shop.accent, -0.45);
    for (const dx of [-40, 40]) rr(x + dx - 10, y - 13, 20, 26, 5, shade(shop.accent, -0.6));
    ctx.beginPath(); ctx.ellipse(x, y + 24, 37, 15, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fill();
    circle(x, y, 32, wood, shade(shop.accent, -0.1), 3);
    if (t.dirty) {
      for (const [a, b] of [[-10, -8], [12, 6], [2, -14]]) circle(x + a, y + b, 7, '#EBEBEB', '#999', 1.5);
      text('Topla', x, y + 44, 11, '#fff', 900);
    }
  }

  function drawPerson(x, y, o) {
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    ctx.beginPath(); ctx.ellipse(x, y + 15, 17, 6, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill();
    if (o.ring) circle(x, y, 21, null, o.ring, 3);
    circle(x, y, 16, o.shirt, shade(o.shirt, -0.3), 2);
    circle(x, y - 18, 10, o.skin, shade(o.skin, -0.25), 1.5);
    if (o.badge) text(o.badge, x, y + 1, 12, o.shirt === '#F4F4F4' ? '#555' : 'rgba(255,255,255,.9)', 900);
    if (o.name) text(o.name, x, y + 30, o.bold ? 13 : 11, '#fff', o.bold ? 900 : 700);
    if (o.carrying) circle(x + 18, y - 6, 9, '#fff', '#E67E22', 4);
    if (o.patience != null) {
      const r = Math.max(0.02, Math.min(1, o.patience));
      rr(x - 20, y - 37, 40, 5, 2, 'rgba(0,0,0,.35)');
      rr(x - 20, y - 37, 40 * r, 5, 2, r > 0.5 ? '#34C759' : r > 0.25 ? '#FF9500' : '#FF3B30');
    }
    if (o.bubble) {
      const sc = o.hi ? 1 + 0.08 * Math.sin(now() / 110) : 1;
      ctx.font = '900 ' + Math.round(12 * sc) + 'px Nunito, system-ui, sans-serif';
      const w = Math.max(54, ctx.measureText(o.bubble).width + 18) , h = 26 * sc;
      rr(x - w / 2, y - 54 - h / 2, w, h, 12, o.hi ? '#FFD60A' : '#FFFDF7', o.hi ? '#C69C00' : '#C7C7CC', 1.5);
      text(o.bubble, x, y - 54, Math.round(12 * sc), '#1D1D1F', 900);
    }
    ctx.globalAlpha = 1;
  }

  function draw(s, dt) {
    const shop = K.shopOf(s.shopId);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawRoom(s);
    for (const d of disp.values()) d.seen = false;
    const ents = [];
    s.tables.forEach(t => ents.push({ y: t.pos.y + 30, f: () => drawTable(t, shop) }));
    s.customers.forEach(c => {
      const d = smooth('c' + c.id, c.pos, dt);
      const waiting = c.phase === 'queue' || c.phase === 'readyToOrder' || c.phase === 'waitingFood';
      let bubble = null, hi = false;
      if (c.phase === 'readyToOrder') { bubble = 'Sipariş!'; hi = true; }
      else if (c.phase === 'waitingFood') bubble = c.order.map(id => (K.itemOf(shop, id) || {}).name).join(' + ');
      else if (c.phase === 'eating') bubble = 'Afiyetle...';
      else if (c.phase === 'leaving' && c.angry) bubble = 'Hıh!';
      ents.push({ y: d.y, f: () => drawPerson(d.x, Y(d.y), { shirt: SHIRTS[c.look % 8], skin: SKIN[c.look % 4], bubble, hi, patience: waiting ? c.patience / Math.max(1, c.maxPatience) : null, alpha: c.phase === 'leaving' ? 0.7 : 1 }) });
    });
    s.workers.forEach(w => {
      const d = smooth('w' + w.id, w.pos, dt), me = w.id === 'p:' + myId;
      const skin = SKIN[[...w.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4];
      const o = w.isPlayer
        ? { shirt: PLAYER_COLORS[w.colorIndex % 4], skin, ring: '#fff', name: me ? 'SEN' : w.name, bold: true, carrying: w.carrying !== null }
        : { shirt: ROLE_COLOR[w.role], skin, badge: ROLE_LETTER[w.role], name: w.name + ' ' + '★'.repeat(w.skill), carrying: w.carrying !== null };
      ents.push({ y: d.y, f: () => drawPerson(d.x, Y(d.y), o) });
    });
    ents.sort((a, b) => b.y - a.y).forEach(e => e.f());
    for (const [k, d] of disp) if (!d.seen) disp.delete(k);

    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i]; e.t += dt;
      if (e.t > 0.3) { effects.splice(i, 1); continue; }
      ctx.globalAlpha = 1 - e.t / 0.3;
      circle(e.x, e.y, 18 * (1 + e.t / 0.3 * 0.8), null, '#fff', 3);
      ctx.globalAlpha = 1;
    }
    if (s.phase === 'running' && s.clock >= K.DAY) {
      rr(W / 2 - 140, Y(520) - 18, 280, 36, 18, 'rgba(0,0,0,.6)');
      text('Kapanış saati: son müşteriler', W / 2, Y(520), 15, '#fff', 900);
    }
  }

  cv.addEventListener('pointerdown', e => {
    if (!state || state.phase !== 'running') return;
    const r = cv.getBoundingClientRect();
    const cx = (e.clientX - r.left) / r.width * W, cy = (e.clientY - r.top) / r.height * H;
    const v = { x: cx, y: H - cy };
    effects.push({ x: cx, y: cy, t: 0 });
    const s = state;
    const near = (list, max) => list.map(o => [o, K.dist(o.pos, v)]).filter(p => p[1] < max).sort((a, b) => a[1] - b[1])[0];
    const c = near(s.customers.filter(c => c.phase === 'readyToOrder' || c.phase === 'waitingFood'), 45);
    if (c) return act({ type: 'tapCustomer', id: c[0].id });
    const t = near(s.tables, 55);
    if (t && (t[0].dirty || t[0].customerId !== null)) return act({ type: 'tapTable', id: t[0].id });
    for (const st of ['bar', 'kitchen']) {
      const p = L.station[st];
      if (Math.abs(p.x - v.x) < 110 && Math.abs(p.y - v.y) < 60) return act({ type: 'tapStation', station: st });
    }
    if (Math.abs(L.pass.x - v.x) < 160 && Math.abs(L.pass.y - v.y) < 50) return act({ type: 'tapPass' });
    act({ type: 'moveTo', x: v.x, y: v.y });
  });

  // ---------- döngü ----------
  let last = now(), uiTimer = 0;
  function frame() {
    const t = now(), dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    hostId = computeHost();
    if (isHost() && state) {
      const ps = players(), sig = ps.map(p => p.id + ':' + p.name).join('|');
      if (sig !== lastSig) { K.syncPlayers(state, ps); lastSig = sig; dirtySnap = true; }
      K.tick(state, dt);
      if (state.phase !== lastPhase) {
        if (state.phase === 'dayEnd') store.set('kafe-save-' + state.shopId, JSON.stringify(state));
        if (state.phase === 'bankrupt') store.del('kafe-save-' + state.shopId);
        lastPhase = state.phase; sheetHtml = '';
      }
      snapTimer += dt;
      if (snapTimer >= 0.2 || dirtySnap) { post({ t: 'snap', id: myId, s: state }); snapTimer = 0; dirtySnap = false; }
    } else lastSig = '';
    if (joined && state) draw(state, dt);
    uiTimer += dt;
    if (uiTimer >= 0.25) { uiTimer = 0; renderUI(); }
    requestAnimationFrame(frame);
  }
  renderUI();
  requestAnimationFrame(frame);
  if (!ch) toast('Bu tarayıcı sekmeler arası oyunu desteklemiyor; tek başına oynayabilirsin.');
})();

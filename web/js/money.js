/* Harcamalar: plan defterindeki günlük harcama kayıtlarının üstüne kurulu.
   Kayıtlar days[k].expenses içinde durur ({d, a, cat, rid}); sabit giderler db.recurring içinde. */
'use strict';

Object.assign(P, {
  cart: '<path d="M3 4h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  fork: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M16 3c-1.7 1-2.5 3-2.5 6s1 4 2.5 4v8"/>',
  bus: '<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 20v-3M16 20v-3"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
  bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  shirt: '<path d="M8 4 4 6.5l1.8 3.6L8 9.2V20h8V9.2l2.2.9L20 6.5 16 4c-.6 1.4-2.2 2.3-4 2.3S8.6 5.4 8 4z"/>',
  cross: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  ticket: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>'
});

const Money = {
  CATS: [
    { k: 'market', n: 'Market', i: 'cart', c: '#7FD1AE' },
    { k: 'yemek', n: 'Yemek & kafe', i: 'fork', c: '#F2A65A' },
    { k: 'ulasim', n: 'Ulaşım', i: 'bus', c: '#8FC1E3' },
    { k: 'fatura', n: 'Faturalar', i: 'bolt', c: '#F1C27D' },
    { k: 'ev', n: 'Ev & kira', i: 'home', c: '#C9A27E' },
    { k: 'giyim', n: 'Giyim', i: 'shirt', c: '#E07A9A' },
    { k: 'eglence', n: 'Eğlence', i: 'ticket', c: '#B99BEA' },
    { k: 'saglik', n: 'Sağlık', i: 'cross', c: '#F28B82' },
    { k: 'hediye', n: 'Hediye', i: 'gift', c: '#E8B4D0' },
    { k: 'diger', n: 'Diğer', i: 'wallet', c: '#A8B0BC' }
  ],
  ym: null, tab: 'ay',
  cat(k) { return Money.CATS.find(c => c.k === k) || Money.CATS[Money.CATS.length - 1]; },
  tl(n, dec) {
    const v = Math.round((+n || 0) * 100) / 100;
    return '₺' + v.toLocaleString('tr-TR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  },
  curYm() { return U.today().slice(0, 7); },
  shiftYm(ym, n) { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); },
  ymName(ym) { const [y, m] = ym.split('-').map(Number); return U.months[m - 1] + ' ' + y; },
  dim(ym) { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); },
  entries(ym) {
    const out = [];
    for (const [k, d] of Object.entries(S.db.days)) {
      if (ym && k.slice(0, 7) !== ym) continue;
      (d.expenses || []).forEach((e, i) => { if (+e.a) out.push({ k, i, d: e.d || '', a: +e.a, cat: e.cat || 'diger', rid: e.rid }); });
    }
    return out.sort((a, b) => a.k < b.k ? 1 : a.k > b.k ? -1 : b.i - a.i);
  },
  total(ym) { return Money.entries(ym).reduce((s, e) => s + e.a, 0); },
  byCat(ym) {
    const m = {};
    for (const e of Money.entries(ym)) m[e.cat] = (m[e.cat] || 0) + e.a;
    return Object.entries(m).map(([k, v]) => ({ c: Money.cat(k), v })).sort((a, b) => b.v - a.v);
  },
  recurring() { return (S.db.recurring || []).filter(r => !S.db.deleted[r.id]); },
  /* sabit giderleri bu aya bir kez ekler (günü gelince) */
  ensureRecurring() {
    const ym = Money.curYm(), today = +U.today().slice(8, 10);
    let changed = false;
    for (const r of Money.recurring()) {
      r.gen = r.gen || [];
      if (r.gen.includes(ym) || (r.from && r.from > ym)) continue;
      const day = Math.min(r.day || 1, Money.dim(ym));
      if (today < day) continue;
      const k = ym + '-' + String(day).padStart(2, '0');
      const d = S.day(k, true);
      d.expenses = (d.expenses || []).concat({ d: r.d, a: +r.a, cat: r.cat, rid: r.id });
      d.updated = Date.now();
      r.gen.push(ym); r.updated = Date.now(); changed = true;
    }
    if (changed) S.touch();
  },
  addExp(k, e) { const d = S.day(k, true); d.expenses = (d.expenses || []).concat(e); d.updated = Date.now(); S.touch(); },
  delExp(k, i) { const d = S.day(k, true); const a = (d.expenses || []).slice(); a.splice(i, 1); d.expenses = a; d.updated = Date.now(); S.touch(); },
  donut(list, total, size) {
    const r = size / 2 - 10, C = 2 * Math.PI * r;
    if (!total) return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="14"/></svg>`;
    let off = 0;
    const segs = list.map(x => {
      const len = x.v / total * C, gap = list.length > 1 ? Math.min(3, len * .3) : 0;
      const s = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${x.c.c}" stroke-width="14" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-off}" stroke-linecap="butt"/>`;
      off += len; return s;
    }).join('');
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="14"/>${segs}</svg>`;
  }
};

Screens.money = {
  nav: 'sections',
  mount() { Money.ensureRecurring(); },
  render() {
    if (!Money.ym) Money.ym = Money.curYm();
    const ym = Money.ym, isCur = ym === Money.curYm();
    const seg = `<div class="seg" style="align-self:center"><button class="${Money.tab === 'ay' ? 'on' : ''}" data-a="mTab" data-v="ay">Ay</button><button class="${Money.tab === 'ist' ? 'on' : ''}" data-a="mTab" data-v="ist">İstatistik</button></div>`;
    const top = `<div class="topbar" style="padding-top:18px">${App.stack.length > 1 ? `<button class="icbtn box" data-a="back">${ic('back', 20, 1.8)}</button>` : ''}<h1>Harcamalar</h1>
      <button class="icbtn box" data-a="mAdd" aria-label="Harcama ekle">${ic('plus', 20, 2)}</button></div>`;
    const nav = `<div class="row mnav"><button class="icbtn" data-a="mYm" data-v="-1">${ic('left', 20, 1.8)}</button><b class="sp" style="text-align:center">${Money.ymName(ym)}</b><button class="icbtn" data-a="mYm" data-v="1" ${isCur ? 'disabled style="opacity:.25"' : ''}>${ic('right', 20, 1.8)}</button></div>`;
    return `${top}<div class="wrap pad col" style="gap:14px">${seg}${nav}${Money.tab === 'ay' ? Screens.money.month(ym) : Screens.money.stats(ym)}</div>`;
  },
  month(ym) {
    const total = Money.total(ym), cats = Money.byCat(ym), list = Money.entries(ym);
    const budget = +S.db.settings.budget || 0, pct = budget ? total / budget : 0;
    const over = budget && total > budget, near = budget && pct >= .85;
    const isCur = ym === Money.curYm();
    const daysLeft = isCur ? Money.dim(ym) - +U.today().slice(8, 10) + 1 : 0;
    const summary = `<div class="mcard">
      <div class="lbl">${isCur ? 'Bu ay harcanan' : Money.ymName(ym)}</div>
      <div class="mbig">${Money.tl(total, 1)}</div>
      ${budget ? `<div class="mbar"><i style="width:${Math.min(100, pct * 100)}%;background:${over ? '#E0525E' : near ? '#E9875A' : 'var(--ac)'}"></i></div>
        <div class="row" style="font-size:12.5px"><span class="mu sp">Bütçe ${Money.tl(budget)}</span><button class="mlink" data-a="mBudget">${over ? `<b style="color:#F19AA2">${Money.tl(total - budget)} aşıldı</b>` : `<b>${Money.tl(budget - total)} kaldı</b>`}${isCur && !over && daysLeft > 0 ? `<span class="mu"> · günde ${Money.tl((budget - total) / daysLeft)}</span>` : ''}</button></div>`
        : `<button class="mlink" data-a="mBudget" style="align-self:flex-start">${ic('target', 16)} Aylık bütçe belirle</button>`}
    </div>`;
    const donut = cats.length ? `<div class="mcard row" style="gap:16px;align-items:center">
      <div class="mdonut">${Money.donut(cats, total, 132)}<div class="mdc"><small class="mu">${cats.length} kategori</small><b>${list.length}</b><small class="mu">kayıt</small></div></div>
      <div class="col sp" style="gap:7px;min-width:0">${cats.slice(0, 6).map(x => `<div class="row mleg"><i style="background:${x.c.c}"></i><span class="sp">${x.c.n}</span><b>%${Math.round(x.v / total * 100)}</b></div>`).join('')}${cats.length > 6 ? `<small class="mu">+${cats.length - 6} kategori daha</small>` : ''}</div>
    </div>` : '';
    const rec = Money.recurring();
    const fixed = `<div class="mcard col" style="gap:8px">
      <div class="row"><div class="lbl sp">Sabit giderler</div><button class="mlink" data-a="mRecNew">${ic('plus', 15, 2)} Ekle</button></div>
      ${rec.length ? rec.map(r => { const c = Money.cat(r.cat); return `<button class="mrow" data-a="mRecEdit" data-id="${r.id}"><span class="mic" style="color:${c.c};background:${c.c}22">${ic(c.i, 18)}</span><span class="sp col" style="gap:1px;text-align:left"><b>${U.esc(r.d || c.n)}</b><small class="mu">Her ayın ${r.day}. günü</small></span><b>${Money.tl(r.a, 1)}</b></button>`; }).join('')
        : `<small class="mu" style="line-height:1.5">Kira, fatura, abonelik gibi her ay tekrarlayan giderleri bir kez gir, günü gelince bu aya kendiliğinden eklensin.</small>`}
    </div>`;
    let body = '';
    if (list.length) {
      const groups = {};
      for (const e of list) (groups[e.k] = groups[e.k] || []).push(e);
      body = Object.entries(groups).map(([k, es]) => `<div class="col" style="gap:6px">
        <div class="row"><div class="lbl sp">${['Bugün', 'Dün'][U.diffDays(k, U.today())] || U.fmt(k, 'long')}</div><small class="mu">${Money.tl(es.reduce((s, e) => s + e.a, 0), 1)}</small></div>
        ${es.map(e => { const c = Money.cat(e.cat); return `<button class="mrow" data-a="mEdit" data-k="${e.k}" data-i="${e.i}"><span class="mic" style="color:${c.c};background:${c.c}22">${ic(c.i, 18)}</span><span class="sp col" style="gap:1px;text-align:left;min-width:0"><b class="ell">${U.esc(e.d || c.n)}</b><small class="mu">${c.n}${e.rid ? ' · sabit' : ''}</small></span><b>${Money.tl(e.a, 1)}</b></button>`; }).join('')}
      </div>`).join('');
    } else body = `<div class="col" style="align-items:center;padding:26px 20px;gap:12px;text-align:center"><span style="color:var(--gold)">${ic('wallet', 40, 1.3)}</span><span class="mu" style="line-height:1.5">Bu ay henüz harcama yok. Buradan ya da günlük plan defterinden eklediğin her harcama burada görünür.</span><button class="btn soft" data-a="mAdd">Harcama ekle</button></div>`;
    return summary + donut + body + fixed + '<div style="height:70px"></div>';
  },
  stats(ym) {
    const months = Array.from({ length: 6 }, (_, i) => Money.shiftYm(ym, i - 5));
    const vals = months.map(m => Money.total(m)), max = Math.max(1, ...vals);
    const cur = vals[5], prev = vals[4], diff = prev ? (cur - prev) / prev : 0;
    const cats = Money.byCat(ym), total = cur;
    const isCur = ym === Money.curYm(), dd = isCur ? +U.today().slice(8, 10) : Money.dim(ym);
    const W = 300, Hh = 150, bw = 30;
    const bars = months.map((m, i) => {
      const h = Math.max(2, vals[i] / max * (Hh - 34)), x = 18 + i * ((W - 36 - bw) / 5);
      return `<rect x="${x}" y="${Hh - 22 - h}" width="${bw}" height="${h}" rx="7" fill="${i === 5 ? 'var(--ac)' : 'var(--line)'}"/>
        <text x="${x + bw / 2}" y="${Hh - 6}" text-anchor="middle" font-size="11" fill="var(--mu)">${U.monthsS[+m.slice(5) - 1]}</text>
        ${vals[i] ? `<text x="${x + bw / 2}" y="${Hh - 28 - h}" text-anchor="middle" font-size="10" fill="var(--mu)">${vals[i] >= 1000 ? (vals[i] / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + 'b' : Math.round(vals[i])}</text>` : ''}`;
    }).join('');
    const tile = (t, v, s) => `<div class="mtile"><small class="mu">${t}</small><b>${v}</b>${s ? `<small class="mu">${s}</small>` : ''}</div>`;
    return `<div class="mcard col" style="gap:6px"><div class="lbl">Son 6 ay</div><svg viewBox="0 0 ${W} ${Hh}" width="100%" style="max-height:170px">${bars}</svg></div>
      <div class="mtiles">
        ${tile('Bu ay', Money.tl(cur), prev ? `<span style="color:${diff > 0 ? '#F19AA2' : '#8FD3B0'}">${diff > 0 ? '▲' : '▼'} %${Math.abs(Math.round(diff * 100))}</span> geçen aya göre` : '')}
        ${tile('Günlük ortalama', Money.tl(cur / Math.max(1, dd)), dd + ' gün')}
        ${tile('En çok', cats[0] ? cats[0].c.n : '—', cats[0] ? Money.tl(cats[0].v) : '')}
        ${tile('6 ay ortalaması', Money.tl(vals.reduce((a, b) => a + b, 0) / 6), '')}
      </div>
      ${cats.length ? `<div class="mcard col" style="gap:10px"><div class="lbl">Kategoriler</div>${cats.map(x => `<div class="col" style="gap:5px"><div class="row" style="font-size:13px"><span style="color:${x.c.c}">${ic(x.c.i, 16)}</span><span class="sp">${x.c.n}</span><b>${Money.tl(x.v)}</b></div><div class="mbar thin"><i style="width:${x.v / total * 100}%;background:${x.c.c}"></i></div></div>`).join('')}</div>` : ''}
      <div style="height:40px"></div>`;
  },
  acts: {
    mTab(b) { Money.tab = b.dataset.v; App.forceRefresh(); },
    mYm(b) { const n = Money.shiftYm(Money.ym, +b.dataset.v); if (n <= Money.curYm()) { Money.ym = n; App.forceRefresh(); } },
    mAdd() { ExpSheet.open(); },
    mEdit(b) { ExpSheet.open(b.dataset.k, +b.dataset.i); },
    mRecNew() { RecSheet.open(); },
    mRecEdit(b) { RecSheet.open(Money.recurring().find(r => r.id === b.dataset.id)); },
    async mBudget() {
      const v = await App.prompt('Aylık bütçe', S.db.settings.budget ? String(S.db.settings.budget) : '', 'ör. 15000 (boş bırakırsan kapanır)');
      if (v === null) return;
      const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.'));
      S.db.settings.budget = n > 0 ? n : 0; S.db.settings.updated = Date.now(); S.touch(); App.forceRefresh();
    }
  }
};

const parseAmt = s => { s = String(s || '').trim().replace(/\s|₺/g, ''); if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'); return parseFloat(s) || 0; };

const ExpSheet = {
  open(k, i) {
    const isNew = k == null;
    const old = isNew ? null : (S.day(k).expenses || [])[i];
    const f = { a: old ? String(old.a).replace('.', ',') : '', cat: old ? (old.cat || 'diger') : (ExpSheet.last || 'market'), d: old ? old.d || '' : '', date: k || (Money.ym && Money.ym !== Money.curYm() ? Money.ym + '-01' : U.today()) };
    const chips = () => `<div class="mchips">${Money.CATS.map(c => `<button class="${f.cat === c.k ? 'on' : ''}" data-a="exCat" data-v="${c.k}" style="--cc:${c.c}">${ic(c.i, 16)}<span>${c.n}</span></button>`).join('')}</div>`;
    const draw = () => `<div class="row"><h3 class="sp">${isNew ? 'Harcama ekle' : 'Harcama'}</h3>${!isNew ? `<button class="icbtn" data-a="exDel" style="color:#F19AA2">${ic('trash', 20)}</button>` : ''}</div>
      <div class="mamt"><span>₺</span><input id="exA" inputmode="decimal" placeholder="0" value="${U.esc(f.a)}" autocomplete="off"></div>
      ${chips()}
      <input class="inp" id="exD" placeholder="Açıklama (isteğe bağlı)" value="${U.esc(f.d)}">
      <div class="field"><label>Tarih</label><input type="date" class="inp" id="exT" value="${f.date}" max="${U.today()}"></div>
      <button class="btn wide" data-a="exSave">${isNew ? 'Ekle' : 'Kaydet'}</button>`;
    const grab = () => { const s = rec.sh; f.a = s.querySelector('#exA').value; f.d = s.querySelector('#exD').value; f.date = s.querySelector('#exT').value || U.today(); };
    const rec = App.sheet(draw(), {
      mount: sh => { if (isNew) setTimeout(() => sh.querySelector('#exA').focus(), 300); },
      acts: {
        exCat(b) { grab(); f.cat = b.dataset.v; rec.sh.querySelectorAll('.mchips button').forEach(x => x.classList.toggle('on', x.dataset.v === f.cat)); },
        exSave() {
          grab(); const a = parseAmt(f.a);
          if (!a) { U.toast('Tutarı yaz'); return; }
          const e = { d: f.d.trim(), a, cat: f.cat };
          if (!isNew) { if (old.rid) e.rid = old.rid; Money.delExp(k, i); }
          Money.addExp(f.date, e); ExpSheet.last = f.cat;
          App.closeSheet(rec); App.forceRefresh(); U.vibrate && U.vibrate(10);
        },
        async exDel() { if (await App.confirm('Bu harcama silinsin mi?', 'Sil', true)) { Money.delExp(k, i); App.closeSheet(rec); App.forceRefresh(); } }
      }
    });
  }
};

const RecSheet = {
  open(r) {
    const isNew = !r;
    const f = Object.assign({ d: '', a: '', cat: 'fatura', day: 1 }, r ? { d: r.d, a: String(r.a).replace('.', ','), cat: r.cat, day: r.day } : {});
    const draw = () => `<div class="row"><h3 class="sp">${isNew ? 'Sabit gider ekle' : 'Sabit gider'}</h3>${!isNew ? `<button class="icbtn" data-a="rcDel" style="color:#F19AA2">${ic('trash', 20)}</button>` : ''}</div>
      <input class="inp" id="rcD" placeholder="ör. Kira, Elektrik, Netflix" value="${U.esc(f.d)}">
      <div class="mamt"><span>₺</span><input id="rcA" inputmode="decimal" placeholder="0" value="${U.esc(f.a)}" autocomplete="off"></div>
      <div class="mchips">${Money.CATS.map(c => `<button class="${f.cat === c.k ? 'on' : ''}" data-a="rcCat" data-v="${c.k}" style="--cc:${c.c}">${ic(c.i, 16)}<span>${c.n}</span></button>`).join('')}</div>
      <div class="field"><label>Her ayın kaçında?</label><input type="number" class="inp" id="rcN" min="1" max="31" value="${f.day}"></div>
      <small class="mu" style="line-height:1.5">Günü gelince o ayın harcamalarına kendiliğinden eklenir. Tutar değişirse o ayki kaydı ayrıca düzenleyebilirsin.</small>
      <button class="btn wide" data-a="rcSave">${isNew ? 'Ekle' : 'Kaydet'}</button>`;
    const grab = () => { const s = rec.sh; f.d = s.querySelector('#rcD').value; f.a = s.querySelector('#rcA').value; f.day = Math.min(31, Math.max(1, parseInt(s.querySelector('#rcN').value) || 1)); };
    const rec = App.sheet(draw(), {
      mount: sh => { if (isNew) setTimeout(() => sh.querySelector('#rcD').focus(), 300); },
      acts: {
        rcCat(b) { grab(); f.cat = b.dataset.v; rec.sh.querySelectorAll('.mchips button').forEach(x => x.classList.toggle('on', x.dataset.v === f.cat)); },
        rcSave() {
          grab(); const a = parseAmt(f.a);
          if (!f.d.trim() || !a) { U.toast('Ad ve tutar gerekli'); return; }
          S.db.recurring = S.db.recurring || [];
          if (isNew) S.db.recurring.push({ id: U.id(), d: f.d.trim(), a, cat: f.cat, day: f.day, from: Money.curYm(), gen: [], updated: Date.now() });
          else Object.assign(r, { d: f.d.trim(), a, cat: f.cat, day: f.day, updated: Date.now() });
          S.touch(); Money.ensureRecurring(); App.closeSheet(rec); App.forceRefresh();
        },
        async rcDel() {
          if (!(await App.confirm('Sabit gider silinsin mi? Daha önce eklenen kayıtlar kalır.', 'Sil', true))) return;
          S.db.deleted[r.id] = Date.now(); S.db.recurring = S.db.recurring.filter(x => x.id !== r.id); S.touch(); App.closeSheet(rec); App.forceRefresh();
        }
      }
    });
  }
};

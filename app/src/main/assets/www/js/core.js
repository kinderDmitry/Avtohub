/* Ядро: данные, расчёты, фото, резервные копии. Не зависит от интерфейса. */
(function (g) {
  'use strict';
  const AH = (g.AH = g.AH || {});
  const KEY = 'autohub:v5';

  /* ---------- Утилиты ---------- */
  const pad = function (n) { return String(n).padStart(2, '0'); };
  AH.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  AH.isoDate = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  AH.today = function () { return AH.isoDate(new Date()); };
  AH.parseISO = function (s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  };
  AH.validDate = function (s) { return !!AH.parseISO(s); };
  AH.addMonths = function (iso, n) {
    const d = AH.parseISO(iso);
    if (!d) return null;
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return AH.isoDate(d);
  };
  AH.addDays = function (iso, n) {
    const d = AH.parseISO(iso);
    if (!d) return null;
    d.setDate(d.getDate() + n);
    return AH.isoDate(d);
  };
  AH.daysBetween = function (a, b) {
    const da = AH.parseISO(a), db = AH.parseISO(b);
    return da && db ? Math.round((db - da) / 86400000) : null;
  };
  AH.fmtDate = function (iso) {
    const d = AH.parseISO(iso);
    return d ? pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() : '—';
  };
  const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  AH.monthName = function (ym) {
    const p = String(ym).split('-');
    return (MONTHS[+p[1] - 1] || '') + ' ' + p[0];
  };
  const nf0 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  const nf2 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const nfc = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  AH.f0 = function (n) { return nf0.format(Math.round(n || 0)); };
  AH.f1 = function (n) { return nf1.format(n || 0); };
  AH.f2 = function (n) { return nf2.format(n || 0); };
  AH.fc = function (n) { return nfc.format(n || 0); };
  AH.num = function (s) {
    if (typeof s === 'number') return isFinite(s) ? s : 0;
    const v = parseFloat(String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.'));
    return isFinite(v) ? v : 0;
  };

  /* ---------- Состояние ---------- */
  function fresh() {
    return { v: 1, active: null, cars: [], works: [], plans: [], fuel: [], expenses: [], docs: [], issues: [], fines: [], profile: {}, favs: [], checks: {}, settings: { cur: '₽', lead: 7 } };
  }
  function load() {
    const base = fresh();
    try {
      const raw = g.localStorage.getItem(KEY);
      if (raw) {
        const o = JSON.parse(raw);
        Object.keys(base).forEach(function (k) { if (o[k] !== undefined && o[k] !== null) base[k] = o[k]; });
        base.settings = Object.assign({ cur: '₽', lead: 7 }, o.settings || {});
      }
    } catch (e) { /* повреждённые данные — начинаем заново */ }
    return base;
  }
  AH.S = load();
  AH.onSave = null;
  AH.save = function () {
    try { g.localStorage.setItem(KEY, JSON.stringify(AH.S)); return true; }
    catch (e) { if (AH.toast) AH.toast('Не удалось сохранить: память заполнена'); return false; }
    finally { if (AH.onSave) AH.onSave(); }
  };
  AH.replaceState = function (st) {
    const base = fresh();
    Object.keys(base).forEach(function (k) { base[k] = st[k] !== undefined && st[k] !== null ? st[k] : base[k]; });
    base.settings = Object.assign({ cur: '₽', lead: 7 }, st.settings || {});
    AH.S = base;
    if (!AH.S.cars.some(function (c) { return c.id === AH.S.active; })) AH.S.active = AH.S.cars.length ? AH.S.cars[0].id : null;
    AH.save();
  };
  AH.car = function () {
    const S = AH.S;
    return S.cars.find(function (c) { return c.id === S.active; }) || null;
  };
  /** Параметры 3D-модели по автомобилю: тип кузова, цвет, стиль марки и реальные габариты модели. */
  AH.carStyleOpts = function (c) {
    const dm = AH.dimsFor(c.brand, c.model), use = dm && AH.bodyFor(c.brand, c.model) === c.body;
    return { body: c.body || 'sedan', color: c.colorHex || '#b9bdc3', style: AH.styleFor(c.brand, c.model), dims: use ? dm : null, flags: use ? dm.flags : null };
  };
  AH.mine = function (list, carId) { return list.filter(function (x) { return x.carId === carId; }); };

  /* ---------- Фото (IndexedDB с запасным вариантом в localStorage) ---------- */
  const cache = {};
  let dbp = null;
  function openDb() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      try {
        const r = g.indexedDB.open('autohub-photos', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('p'); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      } catch (e) { rej(e); }
    });
    return dbp;
  }
  function tx(mode, fn) {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        const t = db.transaction('p', mode), rq = fn(t.objectStore('p'));
        t.oncomplete = function () { res(rq ? rq.result : undefined); };
        t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  const lsk = function (id) { return 'autohub:photo:' + id; };
  AH.Photos = {
    put: function (id, data) {
      cache[id] = data;
      return tx('readwrite', function (st) { return st.put(data, id); }).catch(function () {
        try { g.localStorage.setItem(lsk(id), data); } catch (e) { delete cache[id]; throw e; }
      });
    },
    get: function (id) {
      if (cache[id]) return Promise.resolve(cache[id]);
      return tx('readonly', function (st) { return st.get(id); }).catch(function () { return null; }).then(function (v) {
        if (!v) { try { v = g.localStorage.getItem(lsk(id)); } catch (e) { v = null; } }
        if (v) cache[id] = v;
        return v || null;
      });
    },
    remove: function (id) {
      delete cache[id];
      try { g.localStorage.removeItem(lsk(id)); } catch (e) { /* ignore */ }
      return tx('readwrite', function (st) { return st.delete(id); }).catch(function () { /* ignore */ });
    },
    /** Сжимает выбранный файл до JPEG (data URL). */
    compress: function (file, max, q) {
      return new Promise(function (res, rej) {
        const url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          const k = Math.min(1, (max || 1100) / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * k));
          c.height = Math.max(1, Math.round(img.height * k));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          res(c.toDataURL('image/jpeg', q || 0.72));
        };
        img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('image')); };
        img.src = url;
      });
    },
    /** Открывает выбор файла и возвращает массив data URL. */
    pick: function (multiple) {
      return new Promise(function (res) {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = !!multiple;
        inp.onchange = function () {
          const files = Array.prototype.slice.call(inp.files || [], 0, 8);
          Promise.all(files.map(function (f) { return AH.Photos.compress(f).catch(function () { return null; }); }))
            .then(function (arr) { res(arr.filter(Boolean)); });
        };
        inp.click();
      });
    }
  };
  AH.photoIds = function () {
    const S = AH.S, ids = [];
    S.works.forEach(function (w) { (w.photos || []).forEach(function (i) { ids.push(i); }); });
    S.cars.forEach(function (c) { if (c.photoId) ids.push(c.photoId); (c.passport || []).forEach(function (p) { (p.photos || []).forEach(function (i) { ids.push(i); }); }); });
    return ids;
  };

  /* ---------- Регламент и статусы ---------- */
  AH.intervalFor = function (car, item) {
    const o = car.iv && car.iv[item.key];
    return o ? { km: AH.num(o.km), mo: AH.num(o.mo) } : { km: item.km, mo: item.mo };
  };
  AH.lastWork = function (carId, key) {
    let best = null;
    AH.S.works.forEach(function (w) {
      if (w.carId !== carId || w.type !== key) return;
      if (!best || w.date > best.date || (w.date === best.date && (w.mileage || 0) > (best.mileage || 0))) best = w;
    });
    return best;
  };
  /** Средний пробег в сутки по датам пробегов в журнале, заправках и обновлениях одометра; null, если данных мало. */
  AH.kmPerDay = function (car) {
    const pts = [], S = AH.S, since = AH.addDays(AH.today(), -365);
    const add = function (d, k) { if (d && k > 0 && d >= since) pts.push([d, k]); };
    (car.mlog || []).forEach(function (m) { add(m.d, m.km); });
    AH.mine(S.works, car.id).forEach(function (w) { add(w.date, w.mileage); });
    AH.mine(S.fuel, car.id).forEach(function (f) { add(f.date, f.mileage); });
    if (pts.length < 2) return null;
    pts.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]; });
    const a = pts[0], b = pts[pts.length - 1], days = AH.daysBetween(a[0], b[0]), dk = b[1] - a[1];
    return days >= 21 && dk > 0 ? dk / days : null;
  };
  AH.logMileage = function (car) {
    car.mlog = car.mlog || [];
    const t = AH.today(), last = car.mlog[car.mlog.length - 1];
    if (last && last.d === t) last.km = car.mileage; else car.mlog.push({ d: t, km: car.mileage });
    if (car.mlog.length > 400) car.mlog.splice(0, car.mlog.length - 400);
  };
  AH.maintStatus = function (car, item) {
    const iv = AH.intervalFor(car, item), last = AH.lastWork(car.id, item.key);
    if (!last) return { state: 'none', iv: iv };
    const today = AH.today();
    const nextKm = iv.km > 0 && last.mileage > 0 ? last.mileage + iv.km : null;
    const nextDate = iv.mo > 0 ? AH.addMonths(last.date, iv.mo) : null;
    const remKm = nextKm != null ? nextKm - (car.mileage || 0) : null;
    const remDays = nextDate ? AH.daysBetween(today, nextDate) : null;
    const over = (remKm != null && remKm <= 0) || (remDays != null && remDays <= 0);
    const soonKm = iv.km > 0 ? Math.max(500, Math.min(1500, iv.km * 0.1)) : 0;
    const soon = !over && ((remKm != null && remKm <= soonKm) || (remDays != null && remDays <= 30));
    const rate = remKm != null && remKm > 0 ? AH.kmPerDay(car) : null;
    const eta = rate ? AH.addDays(today, Math.round(remKm / rate)) : null;
    return { state: over ? 'over' : soon ? 'soon' : 'ok', iv: iv, last: last, nextKm: nextKm, nextDate: nextDate, remKm: remKm, remDays: remDays, eta: eta };
  };
  AH.planStatus = function (car, p) {
    const today = AH.today();
    const remDays = p.dueDate ? AH.daysBetween(today, p.dueDate) : null;
    const remKm = p.dueMileage > 0 ? p.dueMileage - (car.mileage || 0) : null;
    const over = (remDays != null && remDays < 0) || (remKm != null && remKm <= 0);
    const soon = !over && ((remDays != null && remDays <= 14) || (remKm != null && remKm <= 500));
    return { state: over ? 'over' : soon ? 'soon' : 'ok', remDays: remDays, remKm: remKm };
  };
  AH.docStatus = function (d) {
    if (!d.expires) return { state: 'ok', remDays: null };
    const rd = AH.daysBetween(AH.today(), d.expires);
    return { state: rd < 0 ? 'over' : rd <= 30 ? 'soon' : 'ok', remDays: rd };
  };
  AH.remText = function (st) {
    const parts = [];
    if (st.remKm != null) parts.push(st.remKm <= 0 ? 'просрочено на ' + AH.f0(-st.remKm) + ' км' : 'через ' + AH.f0(st.remKm) + ' км' + (st.eta ? ' (≈ ' + AH.fmtDate(st.eta) + ')' : ''));
    if (st.remDays != null) {
      const d = st.remDays;
      parts.push(d < 0 ? 'просрочено на ' + (-d) + ' дн.' : d === 0 ? 'сегодня' : d <= 60 ? 'через ' + d + ' дн.' : 'через ' + Math.round(d / 30) + ' мес.');
    }
    return parts.join(' / ');
  };
  /** Всё, что требует внимания по автомобилю: просроченное и ближайшее. */
  AH.items = function (c) { return AH.maintFor ? AH.maintFor(c) : AH.MAINT; };
  AH.attention = function (car) {
    const out = [];
    AH.items(car).forEach(function (m) {
      const st = AH.maintStatus(car, m);
      if (st.state === 'over' || st.state === 'soon') out.push({ kind: 'maint', state: st.state, title: m.t, sub: AH.remText(st), item: m, rank: st.state === 'over' ? 0 : 1 });
    });
    AH.mine(AH.S.plans, car.id).forEach(function (p) {
      if (p.done) return;
      const st = AH.planStatus(car, p);
      if (st.state !== 'ok') out.push({ kind: 'plan', state: st.state, title: p.title, sub: AH.remText(st), plan: p, rank: st.state === 'over' ? 0 : 1 });
    });
    AH.mine(AH.S.docs, car.id).forEach(function (d) {
      const st = AH.docStatus(d);
      if (st.state !== 'ok') out.push({ kind: 'doc', state: st.state, title: d.title, sub: st.remDays < 0 ? 'срок истёк ' + AH.fmtDate(d.expires) : 'истекает ' + AH.fmtDate(d.expires), doc: d, rank: st.state === 'over' ? 0 : 1 });
    });
    out.sort(function (a, b) { return a.rank - b.rank; });
    return out;
  };

  /* ---------- Расходы и топливо ---------- */
  AH.fuelTotal = function (f) { return f.total > 0 ? f.total : (f.liters || 0) * (f.price || 0); };
  AH.consumption = function (carId) {
    const f = AH.mine(AH.S.fuel, carId).filter(function (x) { return x.mileage > 0 && x.liters > 0; }).sort(function (a, b) { return a.mileage - b.mileage; });
    let lastFull = -1, acc = 0, dist = 0, ltr = 0;
    const series = [];
    f.forEach(function (x, i) {
      if (lastFull < 0) { if (x.full) { lastFull = i; acc = 0; } return; }
      acc += x.liters;
      if (x.full) {
        const d = x.mileage - f[lastFull].mileage;
        if (d > 0) { series.push({ date: x.date, v: acc / d * 100 }); dist += d; ltr += acc; }
        acc = 0; lastFull = i;
      }
    });
    return { avg: dist > 0 ? ltr / dist * 100 : null, last: series.length ? series[series.length - 1].v : null, series: series };
  };
  /** Сводка трат за период (from — ISO-дата или null для всего времени). */
  AH.spend = function (carId, from) {
    const S = AH.S, inRange = function (d) { return !from || (d && d >= from); };
    const r = { works: 0, fuel: 0, other: 0, total: 0, byCat: {}, months: {}, minKm: null, maxKm: null };
    const addM = function (date, v) { if (date) { const m = date.slice(0, 7); r.months[m] = (r.months[m] || 0) + v; } };
    const km = function (v) { if (v > 0) { r.minKm = r.minKm == null ? v : Math.min(r.minKm, v); r.maxKm = r.maxKm == null ? v : Math.max(r.maxKm, v); } };
    AH.mine(S.works, carId).forEach(function (w) {
      if (!inRange(w.date)) return;
      const c = w.cost || 0; r.works += c; addM(w.date, c); km(w.mileage);
      if (c > 0) r.byCat['w:' + (w.cat || 'other')] = (r.byCat['w:' + (w.cat || 'other')] || 0) + c;
    });
    AH.mine(S.fuel, carId).forEach(function (f) {
      if (!inRange(f.date)) return;
      const c = AH.fuelTotal(f); r.fuel += c; addM(f.date, c); km(f.mileage);
    });
    AH.mine(S.expenses, carId).forEach(function (e) {
      if (!inRange(e.date)) return;
      const c = e.amount || 0; r.other += c; addM(e.date, c);
      r.byCat['e:' + (e.category || 'Прочее')] = (r.byCat['e:' + (e.category || 'Прочее')] || 0) + c;
    });
    (S.fines || []).forEach(function (f) {
      if (f.carId !== carId || f.status !== 'paid') return;
      const d = f.paidAt || f.date;
      if (!inRange(d)) return;
      const c = f.amount || 0; r.other += c; addM(d, c); r.byCat['e:Штрафы'] = (r.byCat['e:Штрафы'] || 0) + c;
    });
    r.total = r.works + r.fuel + r.other;
    r.dist = r.maxKm != null && r.minKm != null ? r.maxKm - r.minKm : 0;
    r.perKm = r.dist > 0 ? r.total / r.dist : null;
    return r;
  };

  /* ---------- Напоминания для Android (системные уведомления) ---------- */
  AH.nativeReminders = function () {
    const S = AH.S, list = [], lead = AH.num(S.settings.lead) || 7;
    const add = function (id, title, text, due) {
      if (!due || !AH.validDate(due)) return;
      if (AH.daysBetween(due, AH.today()) > 2) return; // давно просрочено — не шумим
      list.push({ k: id + ':pre', at: AH.addDays(due, -lead), title: title, text: 'Срок через ' + lead + ' дн.: ' + text });
      list.push({ k: id + ':due', at: due, title: title, text: 'Срок наступил: ' + text });
    };
    S.cars.forEach(function (c) {
      const name = c.brand + ' ' + c.model;
      AH.items(c).forEach(function (m) { const st = AH.maintStatus(c, m); if (st.nextDate) add(c.id + ':m:' + m.key + ':' + (st.last ? st.last.date : ''), name, m.t, st.nextDate); });
      AH.mine(S.plans, c.id).forEach(function (p) { if (!p.done) add(p.id, name, p.title, p.dueDate); });
      AH.mine(S.docs, c.id).forEach(function (d) { add(d.id, name, d.title, d.expires); });
    });
    (S.fines || []).forEach(function (f) {
      if (f.status !== 'unpaid') return;
      const due = AH.fineDiscountDue ? AH.fineDiscountDue(f) : null, car = S.cars.filter(function (c) { return c.id === f.carId; })[0];
      if (due) add('fine:' + f.id, car ? car.brand + ' ' + car.model : 'Штраф', 'скидка на штраф «' + f.title + '» заканчивается', due);
    });
    const fr = S.settings.finesRemind || 'weekly';
    if (fr !== 'off' && S.cars.length) {
      const step = fr === 'daily' ? 1 : fr === '3days' ? 3 : 7;
      let d = AH.addDays(AH.today(), 1), n = 0, guard = 0;
      while (n < 8 && guard++ < 120) {
        const dn = Math.round(AH.parseISO(d).getTime() / 86400000);
        if (dn % step === 0) { list.push({ k: 'fines-check:' + d, at: d, title: 'Штрафы', text: 'Проверьте штрафы на сайте ГИБДД: номера можно скопировать в приложении.' }); n++; }
        d = AH.addDays(d, 1);
      }
    }
    return list.slice(0, 300);
  };

  /* ---------- Резервная копия ---------- */
  AH.exportAll = function () {
    const ids = AH.photoIds(), photos = {};
    return Promise.all(ids.map(function (id) { return AH.Photos.get(id).then(function (d) { if (d) photos[id] = d; }); })).then(function () {
      return { app: 'autohub', version: 5, exportedAt: new Date().toISOString(), data: AH.S, photos: photos };
    });
  };
  AH.importAll = function (obj, replace) {
    if (!obj || obj.app !== 'autohub' || !obj.data) throw new Error('format');
    const st = obj.data, photos = obj.photos || {};
    const jobs = Object.keys(photos).map(function (id) { return AH.Photos.put(id, photos[id]).catch(function () { /* ignore */ }); });
    return Promise.all(jobs).then(function () {
      if (replace) { AH.replaceState(st); return; }
      const S = AH.S;
      ['cars', 'works', 'plans', 'fuel', 'expenses', 'docs', 'issues', 'fines'].forEach(function (k) {
        const have = {};
        S[k].forEach(function (x) { have[x.id] = 1; });
        (st[k] || []).forEach(function (x) { if (!have[x.id]) S[k].push(x); });
      });
      (st.favs || []).forEach(function (f) { if (S.favs.indexOf(f) < 0) S.favs.push(f); });
      if (!S.active && S.cars.length) S.active = S.cars[0].id;
      AH.save();
    });
  };

  /* ---------- Импорт из старого AUTO HUB 3.x/4.x ---------- */
  const TYPE_WORDS = [
    ['oil', /масл/i], ['air', /воздушн/i], ['cabin', /салонн|пыльцев/i], ['plugs', /свеч/i], ['fuelf', /топливн.*фильтр/i],
    ['belt', /грм|ремень грм|цеп/i], ['pads', /колод|тормозн.*диск/i], ['bfluid', /тормозн.*жидк/i], ['coolant', /антифриз|охлажд/i],
    ['atf', /акпп|коробк|трансмисс/i], ['battery', /аккумулятор|акб/i], ['align', /схожд|развал/i], ['wipers', /щётк|щетк|дворник/i]
  ];
  AH.typeFromTitle = function (t) {
    for (let i = 0; i < TYPE_WORDS.length; i++) if (TYPE_WORDS[i][1].test(t || '')) return TYPE_WORDS[i][0];
    return '';
  };
  AH.catFromText = function (t) {
    const s = String(t || '').toLowerCase();
    if (/тормоз/.test(s)) return 'brakes';
    if (/подвеск|рулев/.test(s)) return 'susp';
    if (/двигат|мотор/.test(s)) return 'engine';
    if (/короб|трансм|сцеплен/.test(s)) return 'trans';
    if (/электр|аккум/.test(s)) return 'elec';
    if (/охлажд|климат|кондиц/.test(s)) return 'cool';
    if (/шин|колёс|колес/.test(s)) return 'tires';
    if (/кузов|салон/.test(s)) return 'body';
    if (/диагност/.test(s)) return 'diag';
    if (/то|масл|обслуж|фильтр|жидк/.test(s)) return 'service';
    return 'other';
  };
  AH.importLegacy = function (r) {
    if (!r || !Array.isArray(r.vehicle)) throw new Error('format');
    const S = AH.S, vm = {}, cnt = { cars: 0, works: 0, fuel: 0, expenses: 0, plans: 0, docs: 0, issues: 0 };
    const iso = function (d) { return AH.validDate(d) ? d : AH.today(); };
    r.vehicle.forEach(function (v) {
      const id = AH.uid(), brand = AH.canonBrand(v.brand) || String(v.brand || 'Авто'), model = String(v.model || '');
      const col = AH.guessColor(v.color) || AH.COLORS[2];
      vm[v.id] = id;
      S.cars.push({
        id: id, brand: brand, model: model, year: AH.num(v.year) || '', body: AH.bodyFor(brand, model) || 'sedan',
        colorName: AH.guessColor(v.color) ? col.n : (v.color || col.n), colorHex: col.h, engine: [v.volume, v.engine, v.power ? v.power + ' л.с.' : ''].filter(Boolean).join(' '),
        fuelType: v.fuelType || '', gear: v.gear || '', drive: v.drive || '', mileage: AH.num(v.mileage), vin: v.vin || '', plate: v.plate || '',
        note: v.note || '', createdAt: Date.now()
      });
      cnt.cars++;
    });
    const link = function (row) { return vm[row.vehicleId] || null; };
    (r.service || []).forEach(function (x) {
      const carId = link(x); if (!carId) return;
      S.works.push({ id: AH.uid(), carId: carId, date: iso(x.date), mileage: AH.num(x.mileage), type: AH.typeFromTitle(x.title), cat: AH.catFromText(x.category || x.title),
        title: x.title || 'Работа', cost: AH.num(x.cost), place: x.center || '', parts: x.parts || '', note: [x.description, x.note].filter(Boolean).join('\n'), photos: [] });
      cnt.works++;
    });
    (r.fuel || []).forEach(function (x) {
      const carId = link(x); if (!carId) return;
      S.fuel.push({ id: AH.uid(), carId: carId, date: iso(x.date), mileage: AH.num(x.mileage), liters: AH.num(x.liters), price: AH.num(x.price), total: AH.num(x.total), full: String(x.fullTank) === '1' || x.fullTank === true, station: x.station || '' });
      cnt.fuel++;
    });
    (r.expense || []).forEach(function (x) {
      const carId = link(x); if (!carId) return;
      S.expenses.push({ id: AH.uid(), carId: carId, date: iso(x.date), category: x.category || 'Прочее', title: x.title || '', amount: AH.num(x.amount), note: x.note || '' });
      cnt.expenses++;
    });
    (r.reminder || []).forEach(function (x) {
      const carId = link(x); if (!carId || String(x.done) === '1') return;
      S.plans.push({ id: AH.uid(), carId: carId, title: x.title || 'Напоминание', type: '', dueDate: AH.validDate(x.date) ? x.date : '', dueMileage: AH.num(x.mileage) || '', note: '', done: false });
      cnt.plans++;
    });
    (r.document || []).forEach(function (x) {
      const carId = link(x); if (!carId) return;
      S.docs.push({ id: AH.uid(), carId: carId, title: x.title || 'Документ', kind: x.type || 'Другое', issued: AH.validDate(x.issueDate) ? x.issueDate : '', expires: AH.validDate(x.expiryDate) ? x.expiryDate : '', note: x.note || '' });
      cnt.docs++;
    });
    (r.issue || []).forEach(function (x) {
      const carId = link(x); if (!carId) return;
      S.issues.push({ id: AH.uid(), carId: carId, title: x.title || 'Проблема', symptoms: [x.symptoms, x.description].filter(Boolean).join('\n'), date: iso(x.date), mileage: AH.num(x.mileage),
        status: /решен|закры|done|solved|resolved|fixed/i.test(String(x.status || '')) ? 'solved' : 'open', resolution: x.resolution || '' });
      cnt.issues++;
    });
    if (!S.active && S.cars.length) S.active = S.cars[0].id;
    AH.save();
    return cnt;
  };

  /* ---------- Мост с Android ---------- */
  AH.native = function () { return g.AutoHubAndroid || null; };
  AH.saveFile = function (name, mime, text) {
    const nat = AH.native();
    if (nat && nat.saveFile) {
      const b64 = btoa(unescape(encodeURIComponent(text)));
      const where = nat.saveFile(name, mime, b64);
      return where ? String(where) : false;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: mime }));
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    return true;
  };
  let syncTimer = 0;
  AH.syncNative = function () {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      const nat = AH.native();
      if (nat && nat.syncReminders) { try { nat.syncReminders(JSON.stringify(AH.nativeReminders())); } catch (e) { /* ignore */ } }
    }, 600);
  };
})(window);

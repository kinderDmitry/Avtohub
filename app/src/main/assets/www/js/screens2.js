/* Схемы, справочник, паспорт авто, штрафы, калькулятор поездки, отчёты. */
(function (g) {
  'use strict';
  const AH = g.AH, U = AH.UI, h = U.h, V = AH.V, money = AH.money;
  const km = function (n) { return AH.f0(n) + ' км'; };
  const cur = function () { return AH.S.settings.cur || '₽'; };
  const copy = function (text, label) {
    const done = function () { U.toast((label || 'Скопировано') + ': ' + text); };
    if (g.navigator && g.navigator.clipboard && g.navigator.clipboard.writeText) g.navigator.clipboard.writeText(text).then(done, function () { U.toast('Не удалось скопировать'); });
    else { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { U.toast('Не удалось скопировать'); } t.remove(); }
  };
  const openUrl = function (url) {
    const n = AH.native();
    if (n && n.openUrl) n.openUrl(url); else g.open(url, '_blank');
  };

  /* ========== Статьи: схемы, чек-листы, данные из паспорта ========== */
  AH.diagramsView = function (a) {
    const ds = AH.articleDiagrams(a);
    if (!ds.length) return null;
    return h('div', null, ds.map(function (d) {
      return h('div', { class: 'card dg' }, h('div', { class: 'dg-t' }, d.t), h('div', { html: d.svg }), h('div', { class: 'note' }, d.cap));
    }));
  };
  AH.stepsView = function (a) {
    if (!a.check) return h('ol', { class: 'steps' }, a.steps.map(function (s) { return h('li', null, s); }));
    const st = AH.S.checks[a.id] = AH.S.checks[a.id] || [];
    const wrap = h('div', { class: 'chk-list' });
    const draw = function () {
      wrap.innerHTML = '';
      a.steps.forEach(function (s, i) {
        wrap.appendChild(h('button', { type: 'button', class: 'chk' + (st[i] ? ' on' : ''), onclick: function () { st[i] = !st[i]; AH.save(); draw(); } }, h('span', { class: 'cb', html: st[i] ? U.ICON.check : '' }), h('span', null, s)));
      });
      const done = st.filter(Boolean).length;
      wrap.appendChild(h('div', { class: 'chk-foot' }, h('span', null, 'Выполнено: ' + done + ' из ' + a.steps.length), h('button', { type: 'button', onclick: function () { AH.S.checks[a.id] = []; st.length = 0; AH.save(); draw(); } }, 'Сбросить')));
    };
    draw();
    return wrap;
  };
  const PK = { 'oil-change': ['масл'], 'oil-choice': ['масл'], 'oil-level': ['масл'], 'air-filter': ['воздуш'], 'cabin-filter': ['салон'], 'spark-plugs': ['свеч'], 'fuel-filter': ['топлив'], 'brake-pads': ['колод', 'диск'], 'brake-discs': ['диск', 'колод'], 'brake-fluid': ['тормозн'], 'coolant': ['антифриз'], 'battery': ['аккум'], 'headlight': ['ламп'], 'wipers': ['щётк', 'щетк'], 'tire-pressure': ['шин', 'давлен'], 'tire-change': ['диск', 'шин'], 'tire-season': ['шин'], 'atf': ['коробк'], 'fuses-relays': ['предохран'], 'tire-rotation': ['шин'] };
  AH.passportBox = function (a) {
    const c = AH.car(), keys = PK[a.id];
    if (!c || !keys || !(c.passport || []).length) return null;
    const hit = c.passport.filter(function (p) { const k = String(p.k).toLowerCase(); return keys.some(function (x) { return k.indexOf(x) >= 0; }); });
    if (!hit.length) return null;
    return h('div', { class: 'box warn' }, h('b', null, 'Из паспорта вашего авто'), hit.map(function (p) { return h('div', null, h('span', { style: { color: '#8d8d8d' } }, p.k + ': '), p.v); }));
  };

  /* ========== Схемы ========== */
  AH.kbSchemes = function (extra, box, onlyList) {
    const used = {};
    AH.DIAGRAMS.forEach(function (d) { used[d.cat] = 1; });
    const opts = [{ v: 'all', n: 'Все' }].concat(AH.CATS.filter(function (x) { return used[x.k]; }).map(function (x) { return { v: x.k, n: x.n }; }));
    if (AH._schemeCat == null) AH._schemeCat = 'all';
    if (!onlyList) { extra.innerHTML = ''; extra.appendChild(U.chips(opts, AH._schemeCat, function (x) { AH._schemeCat = x; AH.render(true); })); extra.appendChild(h('p', { class: 'note', style: { marginTop: '0' } }, 'Схемы условные и показывают принцип устройства. Электросхему конкретной модели берите из документации производителя.')); }
    const q = V.kbQ.trim().toLowerCase();
    const rows = AH.DIAGRAMS.filter(function (d) { return (AH._schemeCat === 'all' || d.cat === AH._schemeCat) && (!q || (d.t + ' ' + d.cap).toLowerCase().indexOf(q) >= 0); });
    box.innerHTML = '';
    if (!rows.length) { box.appendChild(h('div', { class: 'empty' }, 'Схем не найдено')); return; }
    box.appendChild(h('div', { class: 'list' }, rows.map(function (d) {
      return h('button', { class: 'row', type: 'button', onclick: function () { schemeSheet(d); } }, h('div', { class: 'ic' }, h('span', { html: U.ICON.doc })), h('div', { class: 'mid' }, h('div', { class: 't' }, d.t), h('div', { class: 's' }, AH.catName(d.cat))), h('span', { html: U.ICON.chev, style: { color: '#555' } }));
    })));
  };
  function schemeSheet(d) {
    const rel = AH.ARTICLES.filter(function (a) { return AH.articleDiagrams(a).some(function (x) { return x.id === d.id; }); }).slice(0, 6);
    const sh = U.sheet({
      title: d.t, full: true,
      body: h('div', null, h('div', { class: 'card dg' }, h('div', { html: d.svg })), h('p', { class: 'note' }, d.cap),
        rel.length ? h('h2', { class: 'sec' }, 'Статьи по теме') : null,
        rel.length ? h('div', { class: 'list' }, rel.map(function (a) { return h('button', { class: 'row', type: 'button', onclick: function () { AH.openArticle(a.id); } }, h('div', { class: 'ic' }, h('span', { html: U.ICON.kb })), h('div', { class: 'mid' }, h('div', { class: 't' }, a.t), h('div', { class: 's' }, AH.catName(a.cat) + ' · ' + a.time))); })) : null)
    });
  }

  /* ========== Справочник ========== */
  const ROWTOP = function (cells, head) { return h('div', { class: 'trow' + (head ? ' th' : '') }, cells.map(function (c, i) { return h('span', { class: i === 0 ? 'c0' : '' }, c); })); };
  function tireDecoder() {
    const inp = h('input', { type: 'text', placeholder: 'Например: 205/55 R16 91V', autocapitalize: 'characters', autocomplete: 'off' }), out = h('div', { class: 'dec-out' });
    inp.addEventListener('input', function () {
      const m = /(\d{3})\s*[\/\\]\s*(\d{2})\s*(?:Z?R|D|B|-)?\s*(\d{2})(?:\s*(\d{2,3})\s*\/?\s*([A-Z]))?/i.exec(inp.value.toUpperCase());
      out.innerHTML = '';
      if (!m) { if (inp.value.trim()) out.appendChild(h('p', { class: 'note' }, 'Введите типоразмер в формате 205/55 R16 91V.')); return; }
      const w = +m[1], pr = +m[2], dia = +m[3];
      const outer = 2 * w * pr / 100 + dia * 25.4, load = (AH.REF.filter(function (r) { return r.id === 'load'; })[0].rows.filter(function (r) { return r[0] === m[4]; })[0] || [])[1];
      const speed = (AH.REF.filter(function (r) { return r.id === 'speed'; })[0].rows.filter(function (r) { return r[0] === m[5]; })[0] || [])[1];
      const kv = function (a, b) { return h('div', { class: 'kv' }, h('span', null, a), h('b', null, b)); };
      out.appendChild(h('div', { class: 'card' }, kv('Ширина профиля', w + ' мм'), kv('Высота профиля', Math.round(w * pr / 100) + ' мм (' + pr + '%)'), kv('Посадочный диаметр', dia + ' дюймов (' + Math.round(dia * 25.4) + ' мм)'),
        kv('Наружный диаметр', Math.round(outer) + ' мм'), kv('Длина окружности', AH.f0(outer * Math.PI) + ' мм'), m[4] ? kv('Индекс нагрузки ' + m[4], load ? 'до ' + load + ' кг на шину' : 'нет в таблице') : null, m[5] ? kv('Индекс скорости ' + m[5], speed ? 'до ' + speed + ' км/ч' : 'нет в таблице') : null));
    });
    return h('div', { class: 'card' }, h('div', { class: 'dg-t' }, 'Расшифровка размера шины'), h('div', { class: 'search', style: { marginTop: '8px' } }, inp), out);
  }
  function dotDecoder() {
    const inp = h('input', { type: 'text', inputmode: 'numeric', placeholder: '4 цифры после DOT, например 2423', maxlength: 4 }), out = h('div', { class: 'note' });
    inp.addEventListener('input', function () {
      const v = inp.value.replace(/\D/g, '');
      out.textContent = '';
      if (v.length !== 4) return;
      const wk = +v.slice(0, 2), yr = 2000 + +v.slice(2);
      if (wk < 1 || wk > 53) { out.textContent = 'Неделя должна быть от 01 до 53.'; return; }
      const age = new Date().getFullYear() - yr;
      out.textContent = 'Выпущена на ' + wk + '-й неделе ' + yr + ' года. Возраст ≈ ' + age + (age % 10 === 1 && age !== 11 ? ' год' : [2, 3, 4].indexOf(age % 10) >= 0 && (age < 10 || age > 20) ? ' года' : ' лет') + '. ' + (age >= 10 ? 'Рекомендуется заменить.' : age >= 6 ? 'Осмотрите: резина стареет.' : 'Возраст в норме.');
    });
    return h('div', { class: 'card' }, h('div', { class: 'dg-t' }, 'Дата выпуска шины (DOT)'), h('div', { class: 'search', style: { marginTop: '8px' } }, inp), out);
  }
  function vinDecoder() {
    const inp = h('input', { type: 'text', placeholder: '17 символов VIN', autocapitalize: 'characters', maxlength: 17, autocomplete: 'off' }), out = h('div', { class: 'note' });
    inp.addEventListener('input', function () {
      const dv = AH.decodeVin(inp.value);
      out.textContent = dv ? 'Производитель по коду: ' + (dv.brand || 'не определён') + (dv.year ? '; модельный год ≈ ' + dv.year : '') : (inp.value.trim().length >= 17 ? 'VIN не похож на корректный: 17 символов без букв I, O, Q.' : '');
    });
    return h('div', { class: 'card' }, h('div', { class: 'dg-t' }, 'Расшифровка VIN'), h('div', { class: 'search', style: { marginTop: '8px' } }, inp), out);
  }
  AH.kbRef = function (extra, box, onlyList) {
    if (!AH._refTab) AH._refTab = 'tools';
    if (!onlyList) { extra.innerHTML = ''; extra.appendChild(U.seg([{ v: 'tools', n: 'Инструменты' }, { v: 'tables', n: 'Таблицы' }, { v: 'gloss', n: 'Словарь' }], AH._refTab, function (x) { AH._refTab = x; AH.render(true); })); }
    box.innerHTML = '';
    if (AH._refTab === 'tools') { box.appendChild(h('div', { class: 'list' }, tireDecoder(), dotDecoder(), vinDecoder())); return; }
    if (AH._refTab === 'tables') {
      const q = V.kbQ.trim().toLowerCase();
      AH.REF.filter(function (r) { return !q || (r.t + ' ' + r.rows.join(' ')).toLowerCase().indexOf(q) >= 0; }).forEach(function (r) {
        const card = h('div', { class: 'card ref' + (q ? ' open' : '') },
          h('button', { type: 'button', class: 'ref-h', onclick: function () { card.classList.toggle('open'); } }, h('span', null, r.t), h('span', { html: U.ICON.chev })),
          h('div', { class: 'ref-b' }, ROWTOP(r.cols, true), r.rows.map(function (x) { return ROWTOP(x); }), r.note ? h('p', { class: 'note' }, r.note) : null));
        box.appendChild(card);
      });
      return;
    }
    const q = V.kbQ.trim().toLowerCase();
    const rows = AH.GLOSSARY.filter(function (x) { return !q || (x[0] + ' ' + x[1]).toLowerCase().indexOf(q) >= 0; });
    box.appendChild(rows.length ? h('div', { class: 'list' }, rows.map(function (x) { return h('div', { class: 'row', style: { alignItems: 'flex-start' } }, h('div', { class: 'mid' }, h('div', { class: 't', style: { color: '#ff7a00' } }, x[0]), h('div', { class: 's' }, x[1]))); })) : h('div', { class: 'empty' }, 'Ничего не найдено'));
  };

  /* ========== Паспорт автомобиля ========== */
  const PASS_KEYS = ['Моторное масло (вязкость, допуск)', 'Объём масла в двигателе', 'Масляный фильтр (артикул)', 'Воздушный фильтр (артикул)', 'Салонный фильтр (артикул)', 'Топливный фильтр (артикул)', 'Свечи зажигания', 'Колодки передние', 'Колодки задние', 'Тормозные диски', 'Тормозная жидкость', 'Антифриз', 'Масло в коробке', 'Аккумулятор', 'Лампы ближнего света', 'Лампы дальнего света', 'Щётки стеклоочистителя (размеры)', 'Размер шин', 'Размер дисков / PCD', 'Давление в шинах', 'Блок предохранителей (фото)', 'Электросхемы (фото)', 'Ключи и коды', 'Страховая (телефон)', 'Сервис (контакты)'];
  function passSheet(c, item, preset) {
    const x = item || Object.assign({ k: '', v: '', photos: [] }, preset || {});
    const f = U.form([
      { k: 'k', label: 'Что', req: true, ph: 'Например, Моторное масло', ac: U.suggestFrom(PASS_KEYS) },
      { k: 'v', label: 'Значение', type: 'textarea', rows: 3, ph: 'Артикулы, объём, размер, заметка…' },
      { k: 'photos', label: 'Фото и схемы', type: 'photos', def: x.photos || [], hint: 'Фото блока предохранителей, наклейки с давлением, найденных электросхем.' }
    ], x);
    const actions = [];
    if (item) actions.push({ label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) { (item.photos || []).forEach(function (i) { AH.Photos.remove(i); }); c.passport = c.passport.filter(function (p) { return p.id !== item.id; }); AH.save(); sh.close(); AH.render(true); } });
    actions.push({
      label: 'Сохранить', onClick: function (sh) {
        const miss = f.missing();
        if (miss.length) { U.toast('Заполните: ' + miss.join(', ')); return; }
        const v = f.values(), rec = item || { id: AH.uid() };
        Object.assign(rec, { k: v.k, v: v.v, photos: v.photos });
        c.passport = c.passport || [];
        if (!item) c.passport.push(rec);
        f.commit(); AH.save(); sh.close(); AH.render(true);
      }
    });
    U.sheet({ title: item ? 'Запись паспорта' : 'Новая запись', full: true, body: f.el, actions: actions, onClose: function () { f.rollback(); } });
  }
  function passport(v, c) {
    if (!c) return AH.needCar(v, 'Паспорт');
    const list = c.passport || [];
    v.appendChild(h('p', { class: 'note', style: { marginTop: '0' } }, 'Данные именно вашего автомобиля: масло, артикулы фильтров, размеры шин, фото схем. Они подсвечиваются в статьях базы знаний.'));
    if (list.length) {
      v.appendChild(h('div', { class: 'list' }, list.map(function (p) {
        return h('button', { class: 'row', type: 'button', onclick: function () { passSheet(c, p); } }, h('div', { class: 'ic' }, h('span', { html: U.ICON.doc })), h('div', { class: 'mid' }, h('div', { class: 't' }, p.k), h('div', { class: 's' }, (p.v || '').split('\n')[0] || 'без текста')), (p.photos || []).length ? h('span', { class: 'badge or' }, p.photos.length + ' фото') : null);
      })));
    }
    const free = PASS_KEYS.filter(function (k) { return !list.some(function (p) { return p.k === k; }); }).slice(0, 12);
    v.appendChild(h('h2', { class: 'sec' }, list.length ? 'Добавить быстро' : 'С чего начать'));
    v.appendChild(U.chips(free.map(function (k) { return { v: k, n: k.replace(/ \(.*\)/, '') }; }), '', function (k) { passSheet(c, null, { k: k }); }));
    v.appendChild(AH.fab(function () { passSheet(c); }));
  }

  /* ========== Калькулятор поездки ========== */
  AH.tripSheet = function () {
    const c = AH.car(), cons = c ? AH.consumption(c.id) : { avg: null };
    const last = c ? AH.mine(AH.S.fuel, c.id).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0] : null;
    const f = U.form([
      { k: 'dist', label: 'Расстояние, км', type: 'num', half: true, def: 100 }, { k: 'cons', label: 'Расход, л/100 км', type: 'num', half: true, def: cons.avg ? Math.round(cons.avg * 10) / 10 : 8 },
      { k: 'price', label: 'Цена литра', type: 'num', half: true, def: last ? last.price : '' }, { k: 'people', label: 'Пассажиров (с водителем)', type: 'int', half: true, def: 1 }
    ]);
    const out = h('div', { class: 'card', style: { marginTop: '14px' } });
    const calc = function () {
      const v = f.values(), liters = (v.dist || 0) * (v.cons || 0) / 100, cost = liters * (v.price || 0), ppl = Math.max(1, v.people || 1);
      const kv = function (a, b) { return h('div', { class: 'kv' }, h('span', null, a), h('b', null, b)); };
      out.innerHTML = '';
      [kv('Топливо', AH.f1(liters) + ' л'), kv('Стоимость поездки', money(cost)), kv('На человека', money(cost / ppl)), kv('Стоимость километра', v.dist ? AH.f2(cost / v.dist) + ' ' + cur() : '—')].forEach(function (e) { out.appendChild(e); });
    };
    Object.keys(f.refs).forEach(function (k) { f.refs[k].addEventListener('input', calc); });
    calc();
    U.sheet({ title: 'Калькулятор поездки', body: h('div', null, f.el, out, h('p', { class: 'note' }, 'Считает только топливо. Расход подставляется из ваших заправок.')) });
  };

  /* ========== Штрафы ========== */
  const FINE_TITLES = AH.FINE_TITLES = ['Превышение скорости (камера)', 'Нарушение правил парковки', 'Проезд на запрещающий сигнал светофора', 'Нарушение правил остановки и стоянки', 'Непристёгнутый ремень безопасности', 'Нарушение разметки / выезд на встречную', 'Использование телефона за рулём', 'Отсутствие страховки ОСАГО', 'Нарушение при перевозке детей'];
  const discountOf = function (f) {
    const st = AH.S.settings, days = AH.num(st.finesDays) || 20, pct = AH.num(st.finesPct) || 50;
    const base = f.decisionDate || f.date;
    if (!AH.validDate(base)) return null;
    const until = AH.addDays(base, days), left = AH.daysBetween(AH.today(), until);
    return { until: until, left: left, amount: Math.round((f.amount || 0) * (100 - pct)) / 100, pct: pct };
  };
  AH.fineDiscountDue = function (f) { const d = discountOf(f); return d && d.left >= 0 ? d.until : null; };

  function fineSheet(c, item) {
    const x = item || { date: AH.today(), title: '', amount: '', decisionDate: '', uin: '', place: '', status: 'unpaid', paidAt: '', note: '' };
    const f = U.form([
      { k: 'title', label: 'Нарушение', req: true, ph: 'Например, превышение скорости', ac: U.suggestFrom(FINE_TITLES.concat(AH.mine(AH.S.fines, c.id).map(function (q) { return q.title; }))) },
      { k: 'date', label: 'Дата нарушения', type: 'date', req: true, half: true }, { k: 'amount', label: 'Сумма', type: 'num', req: true, half: true },
      { k: 'decisionDate', label: 'Дата постановления', type: 'date', half: true, hint: 'От неё считается срок скидки' }, { k: 'status', label: 'Статус', type: 'select', half: true, opts: [{ v: 'unpaid', n: 'Не оплачен' }, { v: 'paid', n: 'Оплачен' }, { v: 'appeal', n: 'Обжалуется' }] },
      { k: 'uin', label: 'УИН (номер постановления)', ph: '20–25 цифр', cap: 'characters' }, { k: 'place', label: 'Место', ph: 'Адрес или трасса' }, { k: 'note', label: 'Заметка', type: 'textarea', rows: 2 }
    ], x);
    f.refs.status.value = x.status;
    const info = h('div', { class: 'recog' });
    const upd = function () {
      const v = f.values();
      const d = discountOf({ amount: v.amount || 0, decisionDate: v.decisionDate, date: v.date });
      if (v.status === 'paid') { info.className = 'recog'; info.textContent = ''; return; }
      if (!d || !v.amount) { info.className = 'recog'; info.textContent = ''; return; }
      info.className = 'recog ' + (d.left >= 0 ? 'ok' : 'warn');
      info.textContent = d.left >= 0 ? 'Со скидкой ' + d.pct + '%: ' + money(d.amount) + ' — до ' + AH.fmtDate(d.until) + ' (осталось ' + d.left + ' дн.)' : 'Срок скидки (' + AH.fmtDate(d.until) + ') прошёл — оплата полной суммой.';
    };
    f.el.appendChild(info);
    ['amount', 'date', 'decisionDate', 'status'].forEach(function (k) { f.refs[k].addEventListener('input', upd); f.refs[k].addEventListener('change', upd); });
    upd();
    const actions = [];
    if (item) actions.push({ label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) { AH.S.fines = AH.S.fines.filter(function (q) { return q.id !== item.id; }); AH.save(); sh.close(); AH.render(true); } });
    actions.push({
      label: 'Сохранить', onClick: function (sh) {
        const miss = f.missing();
        if (miss.length) { U.toast('Заполните: ' + miss.join(', ')); return; }
        const v = f.values();
        if (!AH.validDate(v.date) || (v.decisionDate && !AH.validDate(v.decisionDate))) { U.toast('Проверьте даты'); return; }
        if (v.amount <= 0) { U.toast('Сумма должна быть больше нуля'); return; }
        const rec = item || { id: AH.uid(), carId: c.id };
        Object.assign(rec, v);
        if (rec.status === 'paid' && !rec.paidAt) rec.paidAt = AH.today();
        if (rec.status !== 'paid') rec.paidAt = '';
        if (!item) AH.S.fines.push(rec);
        AH.save(); sh.close(); AH.render(true);
      }
    });
    U.sheet({ title: item ? 'Штраф' : 'Новый штраф', full: true, body: f.el, actions: actions });
  }

  function finesParams(c) {
    const st = AH.S.settings, prof = AH.S.profile = AH.S.profile || {};
    const f = U.form([
      { k: 'plate', label: 'Госномер', def: c.plate || '', cap: 'characters', half: true }, { k: 'sts', label: 'СТС (номер)', def: c.sts || '', cap: 'characters', half: true },
      { k: 'vu', label: 'Водительское удостоверение (номер)', def: prof.vu || '', cap: 'characters' },
      { k: 'pct', label: 'Скидка, %', type: 'num', half: true, def: st.finesPct || 50 }, { k: 'days', label: 'Срок скидки, дней', type: 'num', half: true, def: st.finesDays || 20 },
      { k: 'remind', label: 'Напоминать проверить штрафы', type: 'select', opts: [{ v: 'off', n: 'Не напоминать' }, { v: 'weekly', n: 'Раз в неделю' }, { v: '3days', n: 'Раз в 3 дня' }, { v: 'daily', n: 'Каждый день' }] }
    ]);
    f.refs.remind.value = st.finesRemind || 'weekly';
    U.sheet({
      title: 'Данные и параметры', full: true,
      body: h('div', null, f.el, h('p', { class: 'note' }, 'Номера хранятся только на этом устройстве и никуда не отправляются. Они нужны, чтобы копировать их на официальный сайт проверки штрафов. Скидка 50% в течение 20 дней — ориентир для России: проверьте условия и исключения для вашей статьи.')),
      actions: [{
        label: 'Сохранить', onClick: function (sh) {
          const v = f.values();
          c.plate = v.plate; c.sts = v.sts; prof.vu = v.vu;
          st.finesPct = Math.min(90, Math.max(0, v.pct || 50)); st.finesDays = Math.max(1, v.days || 20); st.finesRemind = v.remind;
          AH.save(); sh.close(); AH.render(true); U.toast('Сохранено');
        }
      }]
    });
  }

  function fines(v, c) {
    if (!c) return AH.needCar(v, 'Штрафы');
    const S = AH.S, st = S.settings, list = AH.mine(S.fines, c.id);
    const unpaid = list.filter(function (x) { return x.status !== 'paid'; }).sort(function (a, b) { const da = discountOf(a), db = discountOf(b); return (da ? da.left : 999) - (db ? db.left : 999); });
    const paid = list.filter(function (x) { return x.status === 'paid'; }).sort(function (a, b) { return (a.paidAt || a.date) < (b.paidAt || b.date) ? 1 : -1; });
    let sum = 0, sumDisc = 0;
    unpaid.forEach(function (x) { const d = discountOf(x); sum += x.amount || 0; sumDisc += d && d.left >= 0 && x.status === 'unpaid' ? d.amount : (x.amount || 0); });

    v.appendChild(h('div', { class: 'tiles two', style: { marginTop: '0' } },
      h('div', { class: 'tile' + (unpaid.length ? ' over' : '') }, h('small', null, 'К оплате'), h('b', null, money(sum))),
      h('div', { class: 'tile or' }, h('small', null, 'Со скидкой до срока'), h('b', null, money(sumDisc)))));

    v.appendChild(h('div', { class: 'card', style: { marginTop: '12px' } },
      h('div', { class: 'dg-t' }, 'Официальная проверка'),
      h('p', { class: 'note', style: { margin: '6px 0 12px' } }, 'Для разовой проверки откройте официальный сайт: госномер и номер СТС копируются в один тап. Автоматический опрос источника настраивается ниже.'),
      h('div', { class: 'cta' },
        h('button', { class: 'btn primary small', type: 'button', onclick: function () { openUrl('https://xn--90adear.xn--p1ai/'); } }, 'Сайт ГИБДД'),
        h('button', { class: 'btn small', type: 'button', onclick: function () { openUrl('https://www.gosuslugi.ru/'); } }, 'Госуслуги')),
      h('div', { class: 'cta', style: { marginTop: '8px' } },
        h('button', { class: 'btn small', type: 'button', onclick: function () { if (c.plate) copy(c.plate, 'Госномер'); else finesParams(c); } }, 'Копировать госномер'),
        h('button', { class: 'btn small', type: 'button', onclick: function () { if (c.sts) copy(c.sts, 'СТС'); else finesParams(c); } }, 'Копировать СТС')),
      h('div', { class: 'cta', style: { marginTop: '8px' } }, h('button', { class: 'btn ghost small', type: 'button', onclick: function () { finesParams(c); } }, 'Мои данные, скидка и напоминания'))));
    v.appendChild(AH.finesApiCard(c));
    if ((st.finesRemind || 'weekly') !== 'off') v.appendChild(h('p', { class: 'note' }, 'Напоминание проверить штрафы: ' + ({ weekly: 'раз в неделю', '3days': 'раз в 3 дня', daily: 'каждый день' }[st.finesRemind || 'weekly']) + (AH.native() ? '.' : ' (уведомления работают в Android-версии).')));

    v.appendChild(h('h2', { class: 'sec' }, 'Неоплаченные'));
    v.appendChild(unpaid.length ? h('div', { class: 'list' }, unpaid.map(function (x) {
      const d = discountOf(x);
      const badge = x.status === 'appeal' ? h('span', { class: 'badge or' }, 'Обжалуется') : d && d.left >= 0 ? h('span', { class: 'badge ' + (d.left <= 5 ? 'soon' : 'ok') }, '−' + d.pct + '% ещё ' + d.left + ' дн.') : h('span', { class: 'badge over' }, 'Без скидки');
      return h('button', { class: 'row', type: 'button', onclick: function () { fineSheet(c, x); } }, h('div', { class: 'ic red' }, h('span', { html: U.ICON.warn })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, x.title), h('div', { class: 's' }, [AH.fmtDate(x.date), x.uin ? 'УИН …' + String(x.uin).slice(-6) : '', x.place].filter(Boolean).join(' · '))),
        h('div', { class: 'r' }, money(x.amount), badge));
    })) : h('div', { class: 'card note' }, 'Неоплаченных штрафов нет. Если вы получили постановление, добавьте его: приложение посчитает срок скидки и напомнит.'));
    if (paid.length) {
      v.appendChild(h('h2', { class: 'sec' }, 'Оплаченные'));
      v.appendChild(h('div', { class: 'list' }, paid.slice(0, 10).map(function (x) {
        return h('button', { class: 'row', type: 'button', onclick: function () { fineSheet(c, x); } }, h('div', { class: 'ic grn' }, h('span', { html: U.ICON.check })), h('div', { class: 'mid' }, h('div', { class: 't' }, x.title), h('div', { class: 's' }, AH.fmtDate(x.date) + (x.paidAt ? ' · оплачен ' + AH.fmtDate(x.paidAt) : ''))), h('div', { class: 'r' }, money(x.amount)));
      })));
    }
    v.appendChild(AH.fab(function () { fineSheet(c); }));
  }

  /* ========== Меню «Ещё» ========== */
  AH.moreScreens = { passport: passport, fines: fines };
  AH.moreTitles = { passport: 'Паспорт автомобиля', fines: 'Штрафы' };
  AH.extraMenu = function (item, c, S) {
    const nf = c ? AH.mine(S.fines, c.id).filter(function (x) { return x.status !== 'paid'; }).length : 0;
    const need = function (fn) { return function () { if (c) fn(); else AH.carSheet(); }; };
    return [
      item('warn', 'Штрафы', c ? (nf ? 'К оплате: ' + nf + ' · срок скидки считается сам' : 'Учёт, срок скидки, проверка на сайте ГИБДД') : 'Сначала добавьте авто', need(function () { V.more = 'fines'; AH.render(); })),
      item('doc', 'Паспорт автомобиля', c ? ((c.passport || []).length ? c.passport.length + ' записей' : 'Масло, артикулы, размеры, фото схем') : 'Сначала добавьте авто', need(function () { V.more = 'passport'; AH.render(); })),
      item('fuel', 'Калькулятор поездки', 'Сколько стоит дорога по вашему расходу', function () { AH.tripSheet(); })
    ];
  };

  /* ========== Экспорт: CSV и отчёт для продажи ========== */
  const csvCell = function (x) { x = x == null ? '' : String(x); return /[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
  const csvRows = function (rows) { return rows.map(function (r) { return r.map(csvCell).join(';'); }).join('\r\n'); };
  const safeName = function (c) { return (c.brand + '-' + c.model).replace(/[^A-Za-z0-9А-Яа-я-]/g, '_'); };
  AH.exportCsv = function () {
    const c = AH.car();
    if (!c) { U.toast('Сначала добавьте автомобиль'); return; }
    const S = AH.S, works = AH.mine(S.works, c.id).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    let t = '\ufeffРАБОТЫ\r\n' + csvRows([['Дата', 'Пробег', 'Работа', 'Категория', 'Стоимость', 'Где', 'Запчасти', 'Заметка']].concat(works.map(function (w) { return [AH.fmtDate(w.date), w.mileage, w.title, AH.catName(w.cat), w.cost, w.place, w.parts, w.note]; })));
    t += '\r\n\r\nЗАПРАВКИ\r\n' + csvRows([['Дата', 'Пробег', 'Литры', 'Цена за литр', 'Сумма', 'Полный бак', 'АЗС']].concat(AH.mine(S.fuel, c.id).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (f) { return [AH.fmtDate(f.date), f.mileage, f.liters, f.price, AH.fuelTotal(f), f.full ? 'да' : 'нет', f.station]; })));
    t += '\r\n\r\nТРАТЫ\r\n' + csvRows([['Дата', 'Категория', 'На что', 'Сумма', 'Заметка']].concat(AH.mine(S.expenses, c.id).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (e) { return [AH.fmtDate(e.date), e.category, e.title, e.amount, e.note]; })));
    t += '\r\n\r\nШТРАФЫ\r\n' + csvRows([['Дата', 'Нарушение', 'Сумма', 'Статус', 'УИН']].concat(AH.mine(S.fines, c.id).map(function (f) { return [AH.fmtDate(f.date), f.title, f.amount, f.status === 'paid' ? 'оплачен' : f.status === 'appeal' ? 'обжалуется' : 'не оплачен', f.uin]; })));
    const ok = AH.saveFile('autohub-journal-' + safeName(c) + '-' + AH.today() + '.csv', 'text/csv', t);
    U.toast(ok ? 'Таблица сохранена' + (typeof ok === 'string' ? ': ' + ok : '') : 'Не удалось сохранить файл');
  };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
  AH.exportReport = function () {
    const c = AH.car();
    if (!c) { U.toast('Сначала добавьте автомобиль'); return; }
    const S = AH.S, works = AH.mine(S.works, c.id).sort(function (a, b) { return a.date < b.date ? 1 : -1; }), sp = AH.spend(c.id, null);
    let rows = '';
    works.forEach(function (w) { rows += '<tr><td>' + esc(AH.fmtDate(w.date)) + '</td><td>' + esc(w.mileage ? AH.f0(w.mileage) + ' км' : '') + '</td><td><b>' + esc(w.title) + '</b><br><small>' + esc([w.parts, w.note].filter(Boolean).join(' · ')) + '</small></td><td>' + esc(w.place) + '</td><td class="r">' + esc(w.cost ? AH.f0(w.cost) + ' ' + cur() : '') + '</td></tr>'; });
    const html = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Сервисная история ' + esc(c.brand + ' ' + c.model) + '</title><style>body{font:14px/1.45 Arial,sans-serif;color:#111;margin:24px;max-width:900px}h1{margin:0 0 4px}.sub{color:#555;margin-bottom:18px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:7px 6px;text-align:left;vertical-align:top}th{background:#f3f3f3}.r{text-align:right;white-space:nowrap}small{color:#666}.kv{display:flex;gap:24px;flex-wrap:wrap;margin:10px 0 18px}.kv div{background:#f6f6f6;padding:8px 12px;border-radius:8px}.o{color:#e8590c}@media print{body{margin:10mm}}</style></head><body><h1>' + esc(c.brand + ' ' + c.model) + '</h1><div class="sub">' + esc([c.year, AH.BODIES[c.body], c.colorName, c.engine, c.plate].filter(Boolean).join(' · ')) + (c.vin ? '<br>VIN ' + esc(c.vin) : '') + '</div><div class="kv"><div>Пробег: <b>' + esc(AH.f0(c.mileage)) + ' км</b></div><div>Записей об обслуживании: <b>' + works.length + '</b></div><div>Потрачено на обслуживание и ремонт: <b>' + esc(AH.f0(sp.works)) + ' ' + esc(cur()) + '</b></div></div><h2 class="o">Журнал обслуживания и ремонтов</h2><table><tr><th>Дата</th><th>Пробег</th><th>Работа</th><th>Где</th><th class="r">Стоимость</th></tr>' + rows + '</table><p><small>Сформировано в AUTO HUB ' + esc(AH.fmtDate(AH.today())) + '. Данные введены владельцем автомобиля.</small></p></body></html>';
    const ok = AH.saveFile('autohub-service-history-' + safeName(c) + '-' + AH.today() + '.html', 'text/html', html);
    U.toast(ok ? 'Отчёт сохранён: откройте файл в браузере и распечатайте' + (typeof ok === 'string' ? ' (' + ok + ')' : '') : 'Не удалось сохранить отчёт');
  };
})(window);

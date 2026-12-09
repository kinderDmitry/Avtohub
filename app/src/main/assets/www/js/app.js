/* Каркас приложения, формы и экраны «Гараж» и «Работы». */
(function (g) {
  'use strict';
  const AH = g.AH, U = AH.UI, h = U.h;
  const V = (AH.V = { tab: 'home', works: 'journal', jq: '', jcat: 'all', money: 'overview', period: '30', kb: 'articles', kbCat: 'all', kbQ: '', more: 'menu' });
  AH.screens = {};
  AH.viewer = null;
  const $ = function (s) { return document.querySelector(s); };
  const cur = function () { return AH.S.settings.cur || '₽'; };
  const money = function (n) { return AH.f0(n) + ' ' + cur(); };
  AH.money = money;
  const CATOPTS = function () { return AH.CATS.map(function (c) { return { v: c.k, n: c.n }; }); };
  const km = function (n) { return AH.f0(n) + ' км'; };

  /* ---------- Отрисовка ---------- */
  AH.render = function (keepScroll) {
    const v = $('#view'), top = keepScroll ? v.scrollTop : 0;
    if (AH.viewer) { AH.viewer.destroy(); AH.viewer = null; }
    v.innerHTML = '';
    v.classList.remove('vin');
    if (!keepScroll) { void v.offsetWidth; v.classList.add('vin'); }
    (AH.screens[V.tab] || AH.screens.home)(v);
    tabbar();
    v.scrollTop = top;
  };
  const TABS = [['home', 'Гараж'], ['works', 'Работы'], ['kb', 'Знания'], ['money', 'Расходы'], ['more', 'Ещё']];
  function tabbar() {
    const t = $('#tabbar');
    t.innerHTML = '';
    TABS.forEach(function (x) {
      t.appendChild(h('button', { class: V.tab === x[0] ? 'on' : '', type: 'button', onclick: function () { AH.go(x[0]); } }, h('span', { html: U.ICON[x[0]] }), x[1]));
    });
  }
  AH.go = function (tab) {
    while (U.closeTop()) { /* закрыть все шторки */ }
    V.tab = tab;
    if (tab === 'more') V.more = 'menu';
    AH.render();
  };
  AH.head = function (title, right) {
    return h('div', { class: 'head' }, h('h1', null, title), right);
  };
  AH.needCar = function (v, title) {
    v.appendChild(AH.head(title));
    v.appendChild(h('div', { class: 'empty' }, h('b', null, 'Сначала добавьте автомобиль'), 'Журнал работ, расходы и напоминания ведутся для конкретной машины.',
      h('div', null, h('button', { class: 'btn primary', type: 'button', onclick: function () { carSheet(); } }, 'Добавить автомобиль'))));
  };
  AH.emptyBox = function (title, text, label, fn) {
    return h('div', { class: 'empty' }, h('b', null, title), text, label ? h('div', null, h('button', { class: 'btn primary', type: 'button', onclick: fn }, label)) : null);
  };
  AH.fab = function (fn) { return h('button', { class: 'fab', type: 'button', 'aria-label': 'Добавить', html: U.ICON.plus, onclick: fn }); };

  function updateMileage(c, mileage) {
    if (mileage > (c.mileage || 0)) {
      const jump = mileage - (c.mileage || 0), had = c.mileage;
      c.mileage = mileage; c.mileageAt = AH.today(); AH.logMileage(c);
      U.toast(had && jump > 30000 ? 'Пробег вырос сразу на ' + km(jump) + ' — проверьте, нет ли опечатки' : 'Пробег обновлён: ' + km(mileage));
    }
  }
  function validate(f, extra) {
    const miss = f.missing();
    if (miss.length) { U.toast('Заполните: ' + miss.join(', ')); return false; }
    return extra ? extra() : true;
  }
  /* ---------- Автомобиль ---------- */
  function carSheet(ex) {
    const BODIES = AH.BODIES;
    const c = ex || { brand: '', model: '', year: new Date().getFullYear() - 5, body: 'sedan', colorName: 'Серебристый', colorHex: '#b9bdc3', mileage: '', engine: '', fuelType: 'Бензин', gear: 'Автомат', drive: 'Передний', plate: '', vin: '', note: '', photoId: '' };
    let bodyTouched = !!ex, color = { name: c.colorName, hex: c.colorHex }, pv = null;
    let yearTouched = !!ex;
    const f1 = U.form([
      { k: 'brand', label: 'Марка', req: true, cap: 'words', ph: 'Начните вводить: Toyota, Лада…', ac: function (q) { return AH.suggestBrands(q); }, onPick: function () { f1.refs.model.focus(); } },
      { k: 'model', label: 'Модель', req: true, cap: 'words', ph: 'Начните вводить: Camry, Vesta…', ac: function (q) { return AH.suggestModels(f1.refs.brand.value, q); } },
      { k: 'year', label: 'Год выпуска', type: 'int', half: true },
      { k: 'body', label: 'Тип кузова', type: 'select', half: true, opts: Object.keys(BODIES).map(function (k) { return { v: k, n: BODIES[k] }; }) }
    ], c);
    const f2 = U.form([
      { k: 'engine', label: 'Двигатель', ph: '2.0 TSI, 150 л.с.' },
      { k: 'fuelType', label: 'Топливо', type: 'select', half: true, opts: ['Бензин', 'Дизель', 'Гибрид', 'Электро', 'Газ / бензин'] },
      { k: 'gear', label: 'Коробка', type: 'select', half: true, opts: ['Автомат', 'Механика', 'Вариатор', 'Робот', 'Электро'] },
      { k: 'drive', label: 'Привод', type: 'select', half: true, opts: ['Передний', 'Задний', 'Полный'] },
      { k: 'mileage', label: 'Пробег, км', type: 'num', req: true, half: true },
      { k: 'plate', label: 'Госномер', half: true, ph: 'А123ВС 77' },
      { k: 'vin', label: 'VIN', ph: '17 символов', cap: 'characters', half: true },
      { k: 'note', label: 'Заметка', type: 'textarea', rows: 2, ph: 'Размер шин, масло, особенности…' },
      { k: 'photoId', label: 'Своё фото (необязательно)', type: 'photos', max: 1, hint: 'Если добавить фото, его можно показывать вместо 3D-модели.' }
    ], c);
    f1.refs.body.value = c.body;

    const canvas = h('canvas');
    const cname = h('div', { class: 'colorname' }, 'Цвет: ' + color.name);
    const sw = h('div', { class: 'sw' });
    const recog = h('div', { class: 'recog' }), vinNote = h('div', { class: 'recog' });
    f1.el.querySelector('[data-k=model]').after(recog);
    f2.el.querySelector('[data-k=vin]').after(vinNote);
    const fm = function (n) { return String(n).replace('.', ','); };
    const upd = function () {
      const b = f1.refs.brand.value, m = f1.refs.model.value, cb = AH.canonBrand(b), known = AH.bodyFor(b, m);
      if (!bodyTouched && known) f1.refs.body.value = known;
      const body = f1.refs.body.value, d = AH.dimsFor(b, m);
      let msg = '', cls = 'recog';
      if (cb && known && known === body) {
        msg = '✓ Распознано: ' + cb + ' ' + m + ' — ' + AH.BODIES[known].toLowerCase() + (d ? ', ' + fm(d.L) + ' × ' + fm(d.W) + ' × ' + fm(d.H) + ' м, колёсная база ' + fm(d.wb) + ' м' : '');
        cls += ' ok';
      } else if (cb && known) { msg = 'Выбран другой тип кузова — модель будет типовой для него.'; cls += ' warn'; }
      else if (cb && m.trim()) { msg = 'Такой модели нет в каталоге: выберите тип кузова вручную, модель будет типовой для него.'; cls += ' warn'; }
      else if (b.trim() && !cb) { msg = 'Марки нет в каталоге: выберите тип кузова вручную.'; cls += ' warn'; }
      recog.className = cls; recog.textContent = msg;
      if (pv) pv.setCar(AH.carStyleOpts({ brand: b, model: m, body: body, colorHex: color.hex }));
    };
    f2.refs.vin.addEventListener('input', function () {
      const raw = f2.refs.vin.value.trim(), dv = AH.decodeVin(raw);
      if (dv) {
        vinNote.className = 'recog ok';
        vinNote.textContent = 'VIN распознан: ' + (dv.brand || 'марка не определена') + (dv.year ? ', модельный год ≈ ' + dv.year : '');
        if (dv.brand && !f1.refs.brand.value.trim()) { f1.refs.brand.value = dv.brand; upd(); }
        if (dv.year && !yearTouched) f1.refs.year.value = dv.year;
      } else if (raw.length >= 17) { vinNote.className = 'recog warn'; vinNote.textContent = 'VIN не похож на корректный: нужно 17 символов, без букв I, O, Q.'; }
      else { vinNote.className = 'recog'; vinNote.textContent = ''; }
    });
    f1.refs.year.addEventListener('input', function () { yearTouched = true; });
    const drawSw = function () {
      sw.innerHTML = '';
      AH.COLORS.forEach(function (col) {
        sw.appendChild(h('button', {
          type: 'button', class: color.hex.toLowerCase() === col.h.toLowerCase() ? 'on' : '', title: col.n, 'aria-label': col.n, style: { background: col.h },
          onclick: function () { color = { name: col.n, hex: col.h }; cname.textContent = 'Цвет: ' + col.n; drawSw(); upd(); }
        }));
      });
      const custom = !AH.COLORS.some(function (x) { return x.h.toLowerCase() === color.hex.toLowerCase(); });
      const ci = h('input', { type: 'color', value: color.hex, title: 'Свой цвет', 'aria-label': 'Свой цвет' });
      ci.addEventListener('input', function () { color = { name: 'Свой цвет', hex: ci.value }; cname.textContent = 'Цвет: свой (' + ci.value + ')'; sw.querySelectorAll('button').forEach(function (b) { b.classList.remove('on'); }); lab.classList.add('on'); upd(); });
      const lab = h('label', { class: 'cust' + (custom ? ' on' : '') }, ci);
      sw.appendChild(lab);
    };
    drawSw();
    f1.refs.brand.addEventListener('input', upd);
    f1.refs.model.addEventListener('input', upd);
    f1.refs.body.addEventListener('change', function () { bodyTouched = true; upd(); });

    const body = h('div', null, f1.el,
      h('div', { class: 'form', style: { marginTop: '12px' } }, h('div', { class: 'fld' }, h('span', { class: 'lbl' }, 'Цвет кузова'), sw, cname)),
      h('div', { style: { height: '12px' } }), f2.el);

    const s = U.sheet({
      title: ex ? 'Редактировать авто' : 'Новый автомобиль', full: true, top: h('div', { class: 'preview' }, canvas), body: body,
      onClose: function () { if (pv) pv.destroy(); f1.rollback(); f2.rollback(); },
      actions: [
        { label: 'Отмена', kind: 'ghost', grow: false, onClick: function (sh) { sh.close(); } },
        {
          label: ex ? 'Сохранить' : 'Добавить', kind: 'primary', onClick: function (sh) {
            if (!validate({ missing: function () { return f1.missing().concat(f2.missing()); } })) return;
            const a = f1.values(), b = f2.values();
            const brand = AH.canonBrand(a.brand) || a.brand, car = ex || { id: AH.uid(), createdAt: Date.now() }, prevKm = ex ? ex.mileage : null;
            Object.assign(car, { brand: brand, model: a.model, year: a.year || '', body: a.body, colorName: color.name, colorHex: color.hex },
              { engine: b.engine, fuelType: b.fuelType, gear: b.gear, drive: b.drive, mileage: b.mileage, plate: b.plate, vin: b.vin, note: b.note, photoId: b.photoId });
            if (prevKm !== car.mileage) { car.mileageAt = AH.today(); AH.logMileage(car); }
            if (car.photoId && car.usePhoto == null) car.usePhoto = true;
            if (!car.photoId) car.usePhoto = false;
            if (!ex) { AH.S.cars.push(car); AH.seedPassport(car); }
            AH.S.active = car.id;
            f1.commit(); f2.commit();
            AH.save(); sh.close(); V.tab = 'home'; AH.render();
            U.toast(ex ? 'Сохранено' : 'Автомобиль добавлен: ' + car.brand + ' ' + car.model);
          }
        }
      ]
    });
    pv = AH.Car3D.mount(canvas, AH.carStyleOpts({ brand: c.brand, model: c.model, body: c.body, colorHex: color.hex }));
    upd();
    return s;
  }
  AH.carSheet = carSheet;

  function mileageSheet(c) {
    const f = U.form([{ k: 'mileage', label: 'Текущий пробег, км', type: 'num', req: true, def: c.mileage }]);
    U.sheet({
      title: 'Обновить пробег', body: f.el,
      actions: [{
        label: 'Сохранить', onClick: function (sh) {
          if (!validate(f)) return;
          const v = f.values().mileage, save = function () { c.mileage = v; c.mileageAt = AH.today(); AH.logMileage(c); AH.save(); sh.close(); AH.render(true); U.toast('Пробег обновлён'); };
          if (v < (c.mileage || 0)) U.confirm('Новое значение меньше текущего (' + km(c.mileage) + '). Сохранить?', 'Сохранить').then(function (ok) { if (ok) save(); });
          else save();
        }
      }]
    });
  }

  function carMenu(c) {
    const row = function (icon, text, fn, kind) {
      return h('button', { class: 'row', type: 'button', onclick: function () { s.close(); fn(); } }, h('div', { class: 'ic ' + (kind || '') }, h('span', { html: U.ICON[icon] })), h('div', { class: 'mid' }, h('div', { class: 't' }, text)));
    };
    const rows = [row('edit', 'Редактировать автомобиль', function () { carSheet(c); }), row('car', 'Обновить пробег', function () { mileageSheet(c); })];
    if (c.photoId) rows.push(row('car', c.usePhoto ? 'Показывать 3D-модель' : 'Показывать своё фото', function () { c.usePhoto = !c.usePhoto; AH.save(); AH.render(true); }));
    rows.push(row('doc', 'Чертёж автомобиля с габаритами', function () { AH.blueprintSheet(c); }));
    rows.push(row('trash', 'Удалить автомобиль и все записи', function () {
      U.confirm('Будут удалены автомобиль «' + c.brand + ' ' + c.model + '» и все его записи: работы, расходы, документы. Это нельзя отменить.', 'Удалить', true).then(function (ok) {
        if (!ok) return;
        const S = AH.S;
        S.works.filter(function (w) { return w.carId === c.id; }).forEach(function (w) { (w.photos || []).forEach(function (i) { AH.Photos.remove(i); }); });
        if (c.photoId) AH.Photos.remove(c.photoId);
        ['works', 'plans', 'fuel', 'expenses', 'docs', 'issues'].forEach(function (k) { S[k] = S[k].filter(function (x) { return x.carId !== c.id; }); });
        S.cars = S.cars.filter(function (x) { return x.id !== c.id; });
        S.active = S.cars.length ? S.cars[0].id : null;
        AH.save(); AH.render(); U.toast('Автомобиль удалён');
      });
    }, 'red'));
    const s = U.sheet({ title: c.brand + ' ' + c.model, body: h('div', { class: 'list' }, rows) });
  }

  /* ---------- Работа ---------- */
  function workSheet(w, preset) {
    const c = AH.car();
    if (!c) return;
    preset = preset || {};
    const d = w || { date: AH.today(), mileage: c.mileage || '', type: preset.type || '', cat: preset.cat || 'service', title: preset.title || '', cost: '', place: '', parts: '', note: '', photos: [] };
    const past = AH.mine(AH.S.works, c.id), uniq = function (a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); };
    const hints = {};
    AH.MAINT.forEach(function (m) { hints[m.t] = 'из регламента'; });
    const titleList = uniq(AH.MAINT.map(function (m) { return m.t; }).concat(past.map(function (w) { return w.title; })));
    const f = U.form([
      { k: 'title', label: 'Что сделано', req: true, ph: 'Например, замена масла и фильтра', ac: U.suggestFrom(titleList, hints), onPick: function (it) { const m = AH.MAINT.find(function (x) { return x.t === it.text; }); if (m) { f.refs.type.value = m.key; f.refs.cat.value = m.cat; autoTitle = m.t; } } },
      { k: 'type', label: 'Пункт регламента', type: 'select', opts: [{ v: '', n: '— не из регламента —' }].concat(AH.MAINT.map(function (m) { return { v: m.key, n: m.t }; })), hint: 'Нужен, чтобы приложение пересчитало срок следующего обслуживания.' },
      { k: 'cat', label: 'Категория', type: 'select', opts: CATOPTS() },
      { k: 'date', label: 'Дата', type: 'date', req: true, half: true },
      { k: 'mileage', label: 'Пробег, км', type: 'num', req: true, half: true },
      { k: 'cost', label: 'Стоимость', type: 'num', half: true, blank0: true, ph: '0' },
      { k: 'place', label: 'Где делали', half: true, ph: 'СТО или «сам»', ac: U.suggestFrom(uniq(past.map(function (w) { return w.place; }))) },
      { k: 'parts', label: 'Запчасти и материалы', type: 'textarea', rows: 2, ph: 'Артикулы, бренды, объём масла…' },
      { k: 'note', label: 'Заметка', type: 'textarea', rows: 2 },
      { k: 'photos', label: 'Фото (чеки, детали)', type: 'photos' }
    ], d);
    let autoTitle = d.title;
    f.refs.type.addEventListener('change', function () {
      const m = AH.maintByKey(f.refs.type.value);
      if (!m) return;
      f.refs.cat.value = m.cat;
      if (!f.refs.title.value.trim() || f.refs.title.value === autoTitle) { f.refs.title.value = m.t; autoTitle = m.t; }
    });
    const actions = [];
    if (w) actions.push({
      label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) {
        U.confirm('Удалить запись «' + w.title + '»?', 'Удалить', true).then(function (ok) {
          if (!ok) return;
          (w.photos || []).forEach(function (i) { AH.Photos.remove(i); });
          AH.S.works = AH.S.works.filter(function (x) { return x.id !== w.id; });
          AH.save(); sh.close(); AH.render(true); U.toast('Запись удалена');
        });
      }
    });
    actions.push({
      label: w ? 'Сохранить' : 'Записать работу', onClick: function (sh) {
        if (!validate(f, function () {
          const v = f.values();
          if (!AH.validDate(v.date)) { U.toast('Проверьте дату'); return false; }
          if (v.mileage < 0 || v.cost < 0) { U.toast('Пробег и стоимость не могут быть отрицательными'); return false; }
          return true;
        })) return;
        const v = f.values(), rec = w || { id: AH.uid(), carId: c.id };
        Object.assign(rec, { title: v.title, type: v.type, cat: v.cat, date: v.date, mileage: v.mileage, cost: v.cost || 0, place: v.place, parts: v.parts, note: v.note, photos: v.photos });
        if (!w) AH.S.works.push(rec);
        if (preset.planId) { const p = AH.S.plans.find(function (x) { return x.id === preset.planId; }); if (p) p.done = true; }
        updateMileage(c, v.mileage);
        f.commit(); AH.save(); sh.close(); AH.render(true);
        if (!w) U.toast('Работа записана');
      }
    });
    U.sheet({ title: w ? 'Работа' : 'Новая работа', full: true, body: f.el, actions: actions, onClose: function () { f.rollback(); } });
  }
  AH.workSheet = workSheet;

  /* ---------- План ---------- */
  function planSheet(p, preset) {
    const c = AH.car();
    if (!c) return;
    preset = preset || {};
    const d = p || { title: preset.title || '', type: preset.type || '', dueDate: '', dueMileage: '', note: '' };
    const f = U.form([
      { k: 'title', label: 'Что запланировано', req: true, ph: 'Например, замена тормозных колодок' },
      { k: 'type', label: 'Пункт регламента', type: 'select', opts: [{ v: '', n: '— не из регламента —' }].concat(AH.MAINT.map(function (m) { return { v: m.key, n: m.t }; })) },
      { k: 'dueDate', label: 'К дате', type: 'date', half: true },
      { k: 'dueMileage', label: 'К пробегу, км', type: 'num', half: true, blank0: true },
      { k: 'note', label: 'Заметка', type: 'textarea', rows: 2 }
    ], d);
    f.refs.type.addEventListener('change', function () {
      const m = AH.maintByKey(f.refs.type.value);
      if (m && !f.refs.title.value.trim()) f.refs.title.value = m.t;
    });
    const actions = [];
    if (p) {
      actions.push({
        label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) {
          AH.S.plans = AH.S.plans.filter(function (x) { return x.id !== p.id; }); AH.save(); sh.close(); AH.render(true);
        }
      });
      actions.push({
        label: 'Выполнено', kind: 'ghost', onClick: function (sh) {
          const m = AH.maintByKey(p.type);
          sh.close(); workSheet(null, { title: p.title, type: p.type, cat: m ? m.cat : 'other', planId: p.id });
        }
      });
    }
    actions.push({
      label: 'Сохранить', onClick: function (sh) {
        if (!validate(f, function () {
          const v = f.values();
          if (!v.dueDate && !v.dueMileage) { U.toast('Укажите срок: дату или пробег'); return false; }
          if (v.dueDate && !AH.validDate(v.dueDate)) { U.toast('Проверьте дату'); return false; }
          return true;
        })) return;
        const v = f.values(), rec = p || { id: AH.uid(), carId: c.id, done: false };
        Object.assign(rec, { title: v.title, type: v.type, dueDate: v.dueDate, dueMileage: v.dueMileage || '', note: v.note });
        if (!p) AH.S.plans.push(rec);
        AH.save(); sh.close(); AH.render(true); U.toast('Добавлено в план');
      }
    });
    U.sheet({ title: p ? 'Плановая работа' : 'Новая плановая работа', body: f.el, actions: actions });
  }
  AH.planSheet = planSheet;

  /* ---------- Пункт регламента ---------- */
  function maintSheet(m) {
    const c = AH.car();
    if (!c) return;
    const st = AH.maintStatus(c, m), iv = st.iv;
    const kv = function (a, b) { return h('div', { class: 'kv' }, h('span', null, a), h('b', null, b)); };
    const lines = [kv('Интервал', (iv.km ? km(iv.km) : '—') + ' / ' + (iv.mo ? iv.mo + ' мес.' : '—'))];
    if (st.last) {
      lines.push(kv('Последний раз', AH.fmtDate(st.last.date) + (st.last.mileage ? ', ' + km(st.last.mileage) : '')));
      lines.push(kv('Следующий раз', [st.nextKm != null ? km(st.nextKm) : '', st.nextDate ? AH.fmtDate(st.nextDate) : ''].filter(Boolean).join(' / ') || '—'));
      lines.push(kv('Статус', AH.remText(st) || '—'));
    } else lines.push(kv('Последний раз', 'нет записей'));
    const f = U.form([
      { k: 'km', label: 'Интервал, км', type: 'num', half: true, def: iv.km, blank0: true, hint: '0 — не учитывать' },
      { k: 'mo', label: 'Интервал, мес.', type: 'num', half: true, def: iv.mo, blank0: true }
    ]);
    const art = AH.articleById(m.art);
    const body = h('div', null, h('div', { class: 'card' }, lines), h('div', { style: { height: '14px' } }), f.el,
      h('p', { class: 'note' }, 'Интервалы — общие ориентиры. Сверьтесь с сервисной книжкой и подправьте под свой автомобиль.'),
      h('div', { class: 'cta' },
        h('button', { class: 'btn primary', type: 'button', onclick: function () { s.close(); workSheet(null, { title: m.t, type: m.key, cat: m.cat }); } }, 'Записать выполнение'),
        h('button', { class: 'btn', type: 'button', onclick: function () { s.close(); planSheet(null, { title: m.t, type: m.key }); } }, 'В план'),
        art ? h('button', { class: 'btn', type: 'button', onclick: function () { AH.openArticle(art.id); } }, 'Как сделать') : null));
    const s = U.sheet({
      title: m.t, body: body,
      actions: [{
        label: 'Сохранить интервал', kind: 'ghost', onClick: function (sh) {
          const v = f.values();
          c.iv = c.iv || {};
          c.iv[m.key] = { km: v.km || 0, mo: v.mo || 0 };
          AH.save(); sh.close(); AH.render(true); U.toast('Интервал сохранён');
        }
      }]
    });
  }

  /* ---------- Топливо и траты ---------- */
  function fuelSheet(x) {
    const c = AH.car();
    if (!c) return;
    const last = AH.mine(AH.S.fuel, c.id).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
    const d = x || { date: AH.today(), mileage: c.mileage || '', liters: '', price: last ? last.price : '', total: '', full: true, station: last ? last.station : '' };
    const f = U.form([
      { k: 'date', label: 'Дата', type: 'date', req: true, half: true },
      { k: 'mileage', label: 'Пробег, км', type: 'num', req: true, half: true },
      { k: 'liters', label: 'Литров', type: 'num', req: true, half: true },
      { k: 'price', label: 'Цена за литр', type: 'num', req: true, half: true },
      { k: 'total', label: 'Сумма', type: 'num', half: true, hint: 'Считается сама, можно поправить' },
      { k: 'full', label: 'Полный бак', type: 'select', half: true, opts: [{ v: '1', n: 'Да' }, { v: '0', n: 'Нет' }], def: d.full ? '1' : '0' },
      { k: 'station', label: 'АЗС', ph: 'Необязательно', ac: U.suggestFrom(AH.mine(AH.S.fuel, c.id).map(function (x) { return x.station; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; })) }
    ], d);
    let touched = !!x;
    const calc = function () {
      if (touched) return;
      const l = AH.num(f.refs.liters.value), p = AH.num(f.refs.price.value);
      f.refs.total.value = l > 0 && p > 0 ? String(Math.round(l * p * 100) / 100) : '';
    };
    f.refs.liters.addEventListener('input', calc); f.refs.price.addEventListener('input', calc);
    f.refs.total.addEventListener('input', function () { touched = f.refs.total.value !== ''; });
    f.refs.full.value = d.full ? '1' : '0';
    const actions = [];
    if (x) actions.push({ label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) { AH.S.fuel = AH.S.fuel.filter(function (y) { return y.id !== x.id; }); AH.save(); sh.close(); AH.render(true); } });
    actions.push({
      label: 'Сохранить', onClick: function (sh) {
        if (!validate(f, function () {
          const v = f.values();
          if (!AH.validDate(v.date)) { U.toast('Проверьте дату'); return false; }
          if (v.liters <= 0 || v.price <= 0) { U.toast('Литры и цена должны быть больше нуля'); return false; }
          return true;
        })) return;
        const v = f.values(), rec = x || { id: AH.uid(), carId: c.id };
        Object.assign(rec, { date: v.date, mileage: v.mileage, liters: v.liters, price: v.price, total: v.total || Math.round(v.liters * v.price * 100) / 100, full: v.full === '1', station: v.station });
        if (!x) AH.S.fuel.push(rec);
        updateMileage(c, v.mileage);
        AH.save(); sh.close(); AH.render(true);
      }
    });
    U.sheet({ title: x ? 'Заправка' : 'Новая заправка', body: f.el, actions: actions });
  }
  AH.fuelSheet = fuelSheet;
  AH.EXP_CATS = ['Страховка', 'Налог', 'Парковка', 'Мойка', 'Штраф', 'Платная дорога', 'Аксессуары', 'Прочее'];
  function expenseSheet(x) {
    const c = AH.car();
    if (!c) return;
    const d = x || { date: AH.today(), category: 'Прочее', title: '', amount: '', note: '' };
    const f = U.form([
      { k: 'title', label: 'На что', req: true, ph: 'Например, ОСАГО', ac: U.suggestFrom(['ОСАГО', 'КАСКО', 'Транспортный налог', 'Автомойка', 'Парковка', 'Штраф', 'Платная дорога', 'Шиномонтаж', 'Диагностическая карта'].concat(AH.mine(AH.S.expenses, c.id).map(function (x) { return x.title; })).filter(function (x, i, a) { return x && a.indexOf(x) === i; })) },
      { k: 'category', label: 'Категория', type: 'select', opts: AH.EXP_CATS },
      { k: 'date', label: 'Дата', type: 'date', req: true, half: true },
      { k: 'amount', label: 'Сумма', type: 'num', req: true, half: true },
      { k: 'note', label: 'Заметка', type: 'textarea', rows: 2 }
    ], d);
    f.refs.category.value = d.category;
    const actions = [];
    if (x) actions.push({ label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) { AH.S.expenses = AH.S.expenses.filter(function (y) { return y.id !== x.id; }); AH.save(); sh.close(); AH.render(true); } });
    actions.push({
      label: 'Сохранить', onClick: function (sh) {
        if (!validate(f, function () {
          const v = f.values();
          if (!AH.validDate(v.date)) { U.toast('Проверьте дату'); return false; }
          if (v.amount < 0) { U.toast('Сумма не может быть отрицательной'); return false; }
          return true;
        })) return;
        const v = f.values(), rec = x || { id: AH.uid(), carId: c.id };
        Object.assign(rec, { title: v.title, category: v.category, date: v.date, amount: v.amount, note: v.note });
        if (!x) AH.S.expenses.push(rec);
        AH.save(); sh.close(); AH.render(true);
      }
    });
    U.sheet({ title: x ? 'Трата' : 'Новая трата', body: f.el, actions: actions });
  }
  AH.expenseSheet = expenseSheet;

  /* ---------- Экран «Гараж» ---------- */
  AH.screens.home = function (v) {
    const c = AH.car();
    if (!c) return welcome(v);
    v.appendChild(AH.head(h('span', null, 'AUTO ', h('em', null, 'HUB')), h('button', { class: 'icon-btn or', type: 'button', 'aria-label': 'Добавить автомобиль', html: U.ICON.plus, onclick: function () { carSheet(); } })));

    if (AH.S.cars.length > 1) {
      v.appendChild(h('div', { class: 'carbar' }, AH.S.cars.map(function (x) {
        return h('button', { class: 'cth' + (x.id === c.id ? ' on' : ''), type: 'button', onclick: function () { AH.S.active = x.id; AH.save(); AH.render(); } },
          h('img', { alt: '', src: AH.Car3D.snapshot(AH.carStyleOpts(x), 208, 128, -0.62) }), h('span', null, x.brand + ' ' + x.model));
      }), ''));
    }

    // карточка с 3D-моделью
    const hero = h('div', { class: 'hero' });
    if (c.photoId && c.usePhoto) {
      const img = h('img', { class: 'photo', alt: '' });
      AH.Photos.get(c.photoId).then(function (d) { if (d) img.src = d; });
      hero.appendChild(img);
    } else {
      const canvas = h('canvas');
      hero.appendChild(canvas); hero.appendChild(h('div', { class: 'hint-drag' }, 'ПОВЕРНИТЕ ПАЛЬЦЕМ'));
      AH.viewer = AH.Car3D.mount(canvas, AH.carStyleOpts(c));
    }
    hero.appendChild(h('div', { class: 'hero-tools' }, h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Меню автомобиля', html: U.ICON.more, onclick: function () { carMenu(c); } })));
    hero.appendChild(h('div', { class: 'hero-info' },
      h('div', null, h('div', { class: 'hero-name' }, c.brand + ' ' + c.model, h('small', null, [c.year, AH.BODIES[c.body], c.colorName, c.engine].filter(Boolean).join(' · '))), c.plate ? h('span', { class: 'plate' }, c.plate) : null),
      h('button', { class: 'odo', type: 'button', onclick: function () { mileageSheet(c); } }, h('b', null, AH.f0(c.mileage)), h('small', null, 'км · обновить'))));
    v.appendChild(hero);

    const att = AH.attention(c), over = att.filter(function (a) { return a.state === 'over'; }).length, soon = att.length - over;
    const month = AH.spend(c.id, AH.today().slice(0, 8) + '01');
    let hs = 0, hn = 0;
    AH.items(c).forEach(function (m) { const st = AH.maintStatus(c, m); if (st.state === 'none') return; hn++; hs += st.state === 'ok' ? 1 : st.state === 'soon' ? 0.5 : 0; });
    const health = hn ? hs / hn : null, rate = AH.kmPerDay(c);
    v.appendChild(h('div', { class: 'dash' },
      h('div', { class: 'gauge card' }, U.gauge(health, health == null ? '—' : Math.round(health * 100) + '%', health == null ? 'нет данных ТО' : 'регламент в порядке')),
      h('div', { class: 'tile' + (over ? ' over' : '') }, h('small', null, 'Просрочено'), h('b', null, over)),
      h('div', { class: 'tile' + (soon ? ' soon' : '') }, h('small', null, 'Скоро срок'), h('b', null, soon))));
    v.appendChild(h('div', { class: 'tiles two' },
      h('div', { class: 'tile or' }, h('small', null, 'За этот месяц'), h('b', null, money(month.total))),
      h('div', { class: 'tile' }, h('small', null, 'Пробег в день'), h('b', null, rate ? '≈ ' + AH.f0(rate) + ' км' : '—'))));
    const nudge = backupNudge();
    if (nudge) v.appendChild(nudge);

    v.appendChild(h('div', { class: 'quick' },
      qbtn('works', 'Работа', function () { workSheet(); }), qbtn('fuel', 'Заправка', function () { fuelSheet(); }),
      qbtn('money', 'Трата', function () { expenseSheet(); }), qbtn('cal', 'Регламент', function () { V.works = 'schedule'; AH.go('works'); })));

    v.appendChild(h('h2', { class: 'sec' }, 'Требует внимания'));
    if (att.length) {
      v.appendChild(h('div', { class: 'list' }, att.slice(0, 5).map(function (a) {
        return h('button', {
          class: 'row', type: 'button', onclick: function () {
            if (a.kind === 'maint') maintSheet(a.item); else if (a.kind === 'plan') planSheet(a.plan); else AH.goMore('docs');
          }
        }, h('div', { class: 'ic ' + (a.state === 'over' ? 'red' : 'yel') }, h('span', { html: U.ICON.warn })),
          h('div', { class: 'mid' }, h('div', { class: 't' }, a.title), h('div', { class: 's' }, a.sub)),
          h('span', { class: 'badge ' + a.state }, a.state === 'over' ? 'Срок' : 'Скоро'));
      })));
    } else {
      const known = AH.items(c).filter(function (m) { return AH.maintStatus(c, m).state !== 'none'; }).length;
      v.appendChild(h('div', { class: 'card note' }, known ? 'Всё в порядке: просроченного нет.' : 'Добавьте выполненные работы (например, замену масла) — приложение само посчитает, когда нужно следующее обслуживание.'));
    }

    const works = AH.mine(AH.S.works, c.id).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.mileage || 0) - (a.mileage || 0); }).slice(0, 3);
    v.appendChild(h('h2', { class: 'sec' }, 'Последние работы', works.length ? h('button', { type: 'button', onclick: function () { V.works = 'journal'; AH.go('works'); } }, 'Все') : null));
    v.appendChild(works.length ? h('div', { class: 'list' }, works.map(workRow)) : h('div', { class: 'card note' }, 'Пока нет записей. Нажмите «Работа», чтобы добавить первую.'));

    const recs = [];
    att.forEach(function (a) { if (a.kind === 'maint' && a.item.art && recs.indexOf(a.item.art) < 0) recs.push(a.item.art); });
    if (!recs.length) AH.relevantArticles(c).slice(0, 3).forEach(function (a) { recs.push(a.id); });
    if (recs.length) {
      v.appendChild(h('h2', { class: 'sec' }, 'Для вашего ' + c.brand));
      v.appendChild(h('div', { class: 'list' }, recs.slice(0, 2).map(function (id) {
        const a = AH.articleById(id);
        return a ? h('button', { class: 'row', type: 'button', onclick: function () { AH.openArticle(id); } }, h('div', { class: 'ic' }, h('span', { html: U.ICON.kb })), h('div', { class: 'mid' }, h('div', { class: 't' }, a.t), h('div', { class: 's' }, AH.catName(a.cat) + ' · ' + a.time))) : null;
      })));
    }
  };
  function backupNudge() {
    const S = AH.S, st = S.settings;
    if (S.works.length + S.fuel.length + S.expenses.length < 5) return null;
    if (st.lastBackup && AH.daysBetween(st.lastBackup, AH.today()) < 30) return null;
    if (st.nudgeUntil && st.nudgeUntil > AH.today()) return null;
    return h('div', { class: 'nudge' },
      h('div', null, h('b', null, 'Сделайте резервную копию'), h('span', null, 'Данные хранятся только на этом телефоне. Копия спасёт их при потере или переустановке.')),
      h('div', { class: 'nudge-btns' },
        h('button', { class: 'btn primary small', type: 'button', onclick: function () { AH.goMore('data'); } }, 'Сохранить'),
        h('button', { class: 'btn ghost small', type: 'button', onclick: function () { st.nudgeUntil = AH.addDays(AH.today(), 14); AH.save(); AH.render(true); } }, 'Позже')));
  }
  function qbtn(icon, label, fn) { return h('button', { type: 'button', onclick: fn }, h('span', { html: U.ICON[icon] }), label); }

  function welcome(v) {
    const canvas = h('canvas');
    v.appendChild(h('div', { class: 'welcome' }, h('img', { class: 'brand-logo', src: 'img/logo.webp', alt: 'AUTO HUB' }), canvas,
      h('p', null, 'Журнал обслуживания, расходы и база знаний по ремонту — для вашего автомобиля.'),
      h('button', { class: 'btn primary', type: 'button', onclick: function () { carSheet(); } }, 'Добавить автомобиль'),
      h('button', { class: 'btn ghost', type: 'button', onclick: function () { AH.goMore('data'); } }, 'Восстановить из копии'),
      h('div', { class: 'feat' },
        h('div', null, h('span', { html: U.ICON.car }), 'После добавления машины появится её 3D-модель в вашем цвете.'),
        h('div', null, h('span', { html: U.ICON.cal }), 'Регламент ТО: приложение напомнит, когда пора менять масло, фильтры, колодки.'),
        h('div', null, h('span', { html: U.ICON.kb }), 'Статьи, схемы, лампочки с картинками и коды ошибок OBD-II работают без интернета.'))));
    AH.viewer = AH.Car3D.mount(canvas, { body: 'sedan', color: '#ff6a00', style: AH.brandStyle('BMW') });
  }

  /* ---------- Экран «Работы» ---------- */
  function workRow(w) {
    return h('button', { class: 'row', type: 'button', onclick: function () { workSheet(w); } },
      h('div', { class: 'ic' }, h('span', { html: U.ICON.works })),
      h('div', { class: 'mid' }, h('div', { class: 't' }, w.title), h('div', { class: 's' }, [AH.fmtDate(w.date), w.mileage ? km(w.mileage) : '', w.place].filter(Boolean).join(' · '))),
      w.cost > 0 ? h('div', { class: 'r' }, money(w.cost), h('small', null, AH.catName(w.cat))) : h('div', { class: 'r' }, h('small', null, AH.catName(w.cat))));
  }
  AH.screens.works = function (v) {
    const c = AH.car();
    if (!c) return AH.needCar(v, 'Работы');
    v.appendChild(AH.head('Работы'));
    v.appendChild(U.seg([{ v: 'journal', n: 'Журнал' }, { v: 'plan', n: 'План' }, { v: 'schedule', n: 'Регламент' }], V.works, function (x) { V.works = x; AH.render(); }));
    if (V.works === 'journal') journal(v, c);
    else if (V.works === 'plan') plan(v, c);
    else schedule(v, c);
  };
  function journal(v, c) {
    const all = AH.mine(AH.S.works, c.id);
    if (!all.length) {
      v.appendChild(AH.emptyBox('Журнал пуст', 'Записывайте каждую работу по автомобилю: дату, пробег, запчасти и стоимость.', 'Записать первую работу', function () { workSheet(); }));
      return;
    }
    const used = {};
    all.forEach(function (w) { used[w.cat || 'other'] = 1; });
    const opts = [{ v: 'all', n: 'Все' }].concat(AH.CATS.filter(function (x) { return used[x.k]; }).map(function (x) { return { v: x.k, n: x.n }; }));
    if (!used[V.jcat] && V.jcat !== 'all') V.jcat = 'all';
    const inp = h('input', { type: 'search', placeholder: 'Поиск по журналу', value: V.jq });
    v.appendChild(h('div', { class: 'search' }, h('span', { html: U.ICON.search }), inp));
    v.appendChild(U.chips(opts, V.jcat, function (x) { V.jcat = x; AH.render(true); }));
    const box = h('div');
    v.appendChild(box);
    const draw = function () {
      const q = V.jq.trim().toLowerCase();
      const rows = all.filter(function (w) {
        return (V.jcat === 'all' || w.cat === V.jcat) && (!q || [w.title, w.place, w.parts, w.note].join(' ').toLowerCase().indexOf(q) >= 0);
      }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.mileage || 0) - (a.mileage || 0); });
      box.innerHTML = '';
      if (!rows.length) { box.appendChild(h('div', { class: 'empty' }, 'Ничего не найдено')); return; }
      let month = '', list = null, sum = 0, head = null;
      const flush = function () { if (head) head.lastChild.textContent = sum > 0 ? money(sum) : ''; };
      rows.forEach(function (w) {
        const m = (w.date || '').slice(0, 7);
        if (m !== month) { flush(); month = m; sum = 0; head = h('div', { class: 'group' }, h('span', null, AH.monthName(m)), h('span')); list = h('div', { class: 'list' }); box.appendChild(head); box.appendChild(list); }
        sum += w.cost || 0;
        list.appendChild(workRow(w));
      });
      flush();
    };
    inp.addEventListener('input', function () { V.jq = inp.value; draw(); });
    draw();
    v.appendChild(AH.fab(function () { workSheet(); }));
  }
  function plan(v, c) {
    const list = AH.mine(AH.S.plans, c.id).filter(function (p) { return !p.done; }).map(function (p) { return { p: p, st: AH.planStatus(c, p) }; });
    const order = { over: 0, soon: 1, ok: 2 };
    list.sort(function (a, b) { return order[a.st.state] - order[b.st.state]; });
    if (!list.length) v.appendChild(AH.emptyBox('Нет запланированных работ', 'Запланируйте работу с датой или пробегом — приложение подсветит срок и напомнит уведомлением.', 'Запланировать работу', function () { planSheet(); }));
    else v.appendChild(h('div', { class: 'list' }, list.map(function (x) {
      return h('button', { class: 'row', type: 'button', onclick: function () { planSheet(x.p); } },
        h('div', { class: 'ic ' + (x.st.state === 'over' ? 'red' : x.st.state === 'soon' ? 'yel' : '') }, h('span', { html: U.ICON.cal })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, x.p.title), h('div', { class: 's' }, [x.p.dueDate ? 'до ' + AH.fmtDate(x.p.dueDate) : '', x.p.dueMileage ? 'до ' + km(x.p.dueMileage) : ''].filter(Boolean).join(' · '))),
        h('span', { class: 'badge ' + x.st.state }, AH.remText(x.st).split(' / ')[0] || 'ок'));
    })));
    v.appendChild(AH.fab(function () { planSheet(); }));
  }
  function schedule(v, c) {
    v.appendChild(h('p', { class: 'note', style: { marginTop: '0' } }, 'Отмечайте выполненные работы в журнале с пунктом регламента — и срок следующего обслуживания посчитается сам.'));
    v.appendChild(h('button', { class: 'btn primary', type: 'button', style: { width: '100%', marginBottom: '12px' }, onclick: function () { AH.servicePlanSheet(c); } }, 'План ТО на ближайшие 30 000 км'));
    const order = { over: 0, soon: 1, ok: 2, none: 3 };
    const rows = AH.items(c).map(function (m) { return { m: m, st: AH.maintStatus(c, m) }; }).sort(function (a, b) { return order[a.st.state] - order[b.st.state]; });
    v.appendChild(h('div', { class: 'list' }, rows.map(function (x) {
      const st = x.st;
      const sub = st.state === 'none' ? 'Нет записей — отметьте последнее выполнение' : AH.remText(st);
      return h('button', { class: 'row', type: 'button', onclick: function () { maintSheet(x.m); } },
        h('div', { class: 'ic ' + (st.state === 'over' ? 'red' : st.state === 'soon' ? 'yel' : st.state === 'ok' ? 'grn' : '') }, h('span', { html: st.state === 'ok' ? U.ICON.check : st.state === 'none' ? U.ICON.cal : U.ICON.warn })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, x.m.t), h('div', { class: 's' }, sub)),
        st.state === 'none' ? h('span', { html: U.ICON.chev, style: { color: '#555' } }) : h('span', { class: 'badge ' + st.state }, st.state === 'over' ? 'Срок' : st.state === 'soon' ? 'Скоро' : 'ОК'));
    })));
  }
  AH.maintSheet = maintSheet;
})(window);

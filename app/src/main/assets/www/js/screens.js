/* Экраны «Знания», «Расходы», «Ещё» и запуск приложения. */
(function (g) {
  'use strict';
  const AH = g.AH, U = AH.UI, h = U.h, V = AH.V, money = AH.money;
  const km = function (n) { return AH.f0(n) + ' км'; };
  const cur = function () { return AH.S.settings.cur || '₽'; };
  AH.goMore = function (sub) {
    while (U.closeTop()) { /* закрыть шторки */ }
    V.tab = 'more'; V.more = sub; AH.render();
  };

  /* ========== База знаний ========== */
  const LVL = { self: 'Можно самому', mid: 'Нужен опыт', pro: 'Лучше в сервисе' };
  const LVLCLS = { self: 'ok', mid: 'soon', pro: 'over' };
  function artText(a) { return [a.t, a.intro, a.tools || '', a.warn || '', a.svc || '', a.steps.join(' ')].join(' ').toLowerCase(); }
  const isCode = function (q) { return /^[pbcu]\d{3,4}$/i.test(q.trim()); };

  AH.screens.kb = function (v) {
    v.appendChild(AH.head('База знаний'));
    const inp = h('input', { type: 'search', placeholder: V.kb === 'codes' ? 'Код ошибки, например P0420' : 'Поиск: масло, стук, тормоза…', value: V.kbQ });
    v.appendChild(h('div', { class: 'search' }, h('span', { html: U.ICON.search }), inp));
    v.appendChild(U.seg([{ v: 'articles', n: 'Статьи' }, { v: 'lights', n: 'Лампочки' }, { v: 'codes', n: 'Коды OBD' }], V.kb, function (x) { V.kb = x; AH.render(); }));
    const extra = h('div'), box = h('div');
    v.appendChild(extra); v.appendChild(box);
    const draw = { articles: articles, lights: lights, codes: codes }[V.kb];
    draw(extra, box);
    inp.addEventListener('input', function () {
      V.kbQ = inp.value;
      if (V.kb === 'articles' && isCode(V.kbQ)) { V.kb = 'codes'; AH.render(); return; }
      draw(extra, box, true);
    });
  };

  function articles(extra, box, onlyList) {
    const favs = AH.S.favs, used = {};
    AH.ARTICLES.forEach(function (a) { used[a.cat] = 1; });
    const opts = [{ v: 'all', n: 'Все' }, { v: 'fav', n: '★ Избранное' }].concat(AH.CATS.filter(function (c) { return used[c.k]; }).map(function (c) { return { v: c.k, n: c.n }; }));
    if (!onlyList) { extra.innerHTML = ''; extra.appendChild(U.chips(opts, V.kbCat, function (x) { V.kbCat = x; AH.render(true); })); }
    const words = V.kbQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rows = AH.ARTICLES.filter(function (a) {
      if (V.kbCat === 'fav' && favs.indexOf(a.id) < 0) return false;
      if (V.kbCat !== 'all' && V.kbCat !== 'fav' && a.cat !== V.kbCat) return false;
      const t = artText(a);
      return words.every(function (w) { return t.indexOf(w) >= 0; });
    });
    box.innerHTML = '';
    if (!rows.length) { box.appendChild(h('div', { class: 'empty' }, h('b', null, 'Ничего не найдено'), V.kbCat === 'fav' ? 'Добавляйте статьи в избранное звёздочкой.' : 'Попробуйте другое слово или посмотрите раздел «Коды OBD».')); return; }
    box.appendChild(h('div', { class: 'list' }, rows.map(function (a) {
      return h('button', { class: 'row', type: 'button', onclick: function () { AH.openArticle(a.id); } },
        h('div', { class: 'ic' }, h('span', { html: U.ICON.kb })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, a.t), h('div', { class: 's' }, AH.catName(a.cat) + ' · ' + a.time)),
        favs.indexOf(a.id) >= 0 ? h('span', { html: U.ICON.star, style: { color: '#ff7a00', width: '18px' } }) : h('span', { class: 'badge ' + LVLCLS[a.lvl] }, a.lvl === 'self' ? 'Сам' : a.lvl === 'mid' ? 'Опыт' : 'Сервис'));
    })));
  }

  AH.openArticle = function (id) {
    const a = AH.articleById(id);
    if (!a) return;
    const c = AH.car(), favs = AH.S.favs;
    const body = h('div', null,
      h('div', { class: 'meta' }, h('span', { class: 'badge ' + LVLCLS[a.lvl] }, LVL[a.lvl]), h('span', { class: 'badge' }, a.time), h('span', { class: 'badge or' }, AH.catName(a.cat))),
      h('p', { class: 'intro' }, a.intro),
      a.tools ? h('div', { class: 'box' }, h('b', null, 'Понадобится'), a.tools) : null,
      h('ol', { class: 'steps' }, a.steps.map(function (s) { return h('li', null, s); })),
      a.warn ? h('div', { class: 'box warn' }, h('b', null, 'Важно'), a.warn) : null,
      a.svc ? h('div', { class: 'box svc' }, h('b', null, 'Когда в сервис'), a.svc) : null,
      h('p', { class: 'note' }, 'Это общие рекомендации. Моменты затяжки, допуски масел и интервалы уточняйте в руководстве по эксплуатации вашего автомобиля.'));
    const m = a.type ? AH.maintByKey(a.type) : null;
    const star = function () { return favs.indexOf(a.id) >= 0 ? '★ Избранное' : '☆ Избранное'; };
    const actions = [{
      label: star(), kind: 'ghost', onClick: function () {
        const i = favs.indexOf(a.id);
        if (i >= 0) favs.splice(i, 1); else favs.push(a.id);
        AH.save(); sh.el.querySelector('.sheet-foot .btn').textContent = star();
        if (V.tab === 'kb') AH.render(true);
      }
    }];
    if (c) {
      actions.push({ label: 'В план', kind: 'ghost', onClick: function () { sh.close(); AH.planSheet(null, { title: m ? m.t : a.t, type: m ? m.key : '' }); } });
      actions.push({ label: 'В журнал', onClick: function () { sh.close(); AH.workSheet(null, { title: m ? m.t : a.t, type: m ? m.key : '', cat: m ? m.cat : a.cat }); } });
    }
    const sh = U.sheet({ title: a.t, full: true, body: body, actions: actions });
  };

  function lights(extra, box, onlyList) {
    const opts = [{ v: 'all', n: 'Все' }, { v: 'stop', n: 'Красные: стоп' }, { v: 'warn', n: 'Жёлтые: проверить' }, { v: 'info', n: 'Информация' }];
    if (!AH._lampf) AH._lampf = 'all';
    if (!onlyList) { extra.innerHTML = ''; extra.appendChild(U.chips(opts, AH._lampf, function (x) { AH._lampf = x; AH.render(true); })); }
    const q = V.kbQ.trim().toLowerCase();
    const rows = AH.LIGHTS.filter(function (l) { return (AH._lampf === 'all' || l.lv === AH._lampf) && (!q || (l.n + ' ' + l.d + ' ' + l.sym).toLowerCase().indexOf(q) >= 0); });
    box.innerHTML = '';
    if (!rows.length) { box.appendChild(h('div', { class: 'empty' }, 'Ничего не найдено')); return; }
    box.appendChild(h('div', { class: 'list' }, rows.map(function (l) {
      const row = h('button', { class: 'row', type: 'button', style: { alignItems: 'flex-start' }, onclick: function () { row.classList.toggle('open'); } },
        h('div', { class: 'lamp' }, h('div', { class: 'sym ' + l.lv }, l.sym),
          h('div', { class: 'mid' }, h('div', { class: 't' }, l.n), h('div', { class: 's' }, 'Цвет: ' + l.col),
            h('div', { class: 'more' }, h('p', null, h('b', null, 'Что значит: '), l.d), h('p', null, h('b', null, 'Что делать: '), l.a)))));
      return row;
    })));
  }

  function codes(extra, box) {
    extra.innerHTML = '';
    const q = V.kbQ.trim().toLowerCase();
    const rows = AH.OBD.filter(function (r) { return !q || (r[0] + ' ' + r[1] + ' ' + r[2]).toLowerCase().indexOf(q) >= 0; });
    extra.appendChild(h('p', { class: 'note', style: { marginTop: '0' } }, 'Подключите OBD-II сканер, считайте код и найдите его здесь. Описания общие: у разных марок возможны отличия.'));
    box.innerHTML = '';
    if (!rows.length) { box.appendChild(h('div', { class: 'empty' }, h('b', null, 'Код не найден'), 'В списке частые коды. Ищите точное описание для вашей марки в интернете или сервисе.')); return; }
    const SEV = { 1: 'Низкая', 2: 'Средняя', 3: 'Высокая' };
    box.appendChild(h('div', { class: 'list' }, rows.map(function (r) {
      const row = h('button', { class: 'row', type: 'button', style: { alignItems: 'flex-start' }, onclick: function () { row.classList.toggle('open'); } },
        h('div', { class: 'code' }, r[0]),
        h('div', { class: 'mid' }, h('div', { class: 't' }, r[1]),
          h('div', { class: 'more' }, h('p', null, h('b', null, 'Частые причины: '), r[2]), h('p', null, h('span', { class: 'dot s' + r[3] }), h('b', null, 'Срочность: '), SEV[r[3]]))));
      return row;
    })));
  }

  /* ========== Расходы ========== */
  AH.screens.money = function (v) {
    const c = AH.car();
    if (!c) return AH.needCar(v, 'Расходы');
    v.appendChild(AH.head('Расходы'));
    v.appendChild(U.seg([{ v: 'overview', n: 'Обзор' }, { v: 'fuel', n: 'Заправки' }, { v: 'exp', n: 'Траты' }], V.money, function (x) { V.money = x; AH.render(); }));
    if (V.money === 'overview') overview(v, c);
    else if (V.money === 'fuel') fuelList(v, c);
    else expList(v, c);
  };

  function overview(v, c) {
    v.appendChild(U.chips([{ v: '30', n: '30 дней' }, { v: '365', n: '12 месяцев' }, { v: 'all', n: 'Всё время' }], V.period, function (x) { V.period = x; AH.render(true); }));
    const from = V.period === 'all' ? null : AH.addDays(AH.today(), -Number(V.period));
    const sp = AH.spend(c.id, from), cons = AH.consumption(c.id);
    if (sp.total <= 0 && !AH.mine(AH.S.fuel, c.id).length) {
      v.appendChild(AH.emptyBox('Пока нет данных', 'Добавляйте заправки, траты и работы со стоимостью — здесь появятся итоги и графики.', 'Добавить заправку', function () { AH.fuelSheet(); }));
      return;
    }
    const tile = function (a, b, cls) { return h('div', { class: 'tile ' + (cls || '') }, h('small', null, a), h('b', null, b)); };
    v.appendChild(h('div', { class: 'tiles', style: { gridTemplateColumns: '1fr 1fr' } },
      tile('Всего потрачено', money(sp.total), 'or'), tile('Топливо', money(sp.fuel)),
      tile('Расход, л/100 км', cons.avg != null ? AH.fc(cons.avg) : '—'), tile('Стоимость км', sp.perKm != null ? AH.f2(sp.perKm) + ' ' + cur() : '—')));
    if (cons.avg == null) v.appendChild(h('p', { class: 'note' }, 'Расход считается между двумя заправками «до полного бака». Отмечайте полный бак в заправках.'));

    const items = [];
    if (sp.fuel > 0) items.push({ label: 'Топливо', value: sp.fuel });
    Object.keys(sp.byCat).forEach(function (k) {
      const t = k.slice(0, 2), n = k.slice(2);
      items.push({ label: t === 'w:' ? 'Работы: ' + AH.catName(n) : n, value: sp.byCat[k] });
    });
    items.sort(function (a, b) { return b.value - a.value; });
    if (items.length) {
      v.appendChild(h('h2', { class: 'sec' }, 'Куда уходят деньги'));
      v.appendChild(h('div', { class: 'card' }, U.hbars(items.slice(0, 8), money)));
    }
    const all = AH.spend(c.id, null), months = [];
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const x = new Date(d.getFullYear(), d.getMonth() - i, 1), key = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0');
      months.push({ label: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][x.getMonth()], value: all.months[key] || 0 });
    }
    v.appendChild(h('h2', { class: 'sec' }, 'По месяцам'));
    v.appendChild(h('div', { class: 'card' }, U.barChart(months, function (n) { return n >= 10000 ? Math.round(n / 1000) + 'k' : AH.f0(n); })));
  }

  function fuelList(v, c) {
    const rows = AH.mine(AH.S.fuel, c.id).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.mileage || 0) - (a.mileage || 0); });
    if (!rows.length) { v.appendChild(AH.emptyBox('Заправок нет', 'Записывайте заправки — приложение посчитает реальный расход топлива.', 'Добавить заправку', function () { AH.fuelSheet(); })); return; }
    const cons = AH.consumption(c.id);
    v.appendChild(h('div', { class: 'tiles', style: { gridTemplateColumns: '1fr 1fr', marginTop: '0', marginBottom: '14px' } },
      h('div', { class: 'tile or' }, h('small', null, 'Средний расход'), h('b', null, cons.avg != null ? AH.fc(cons.avg) + ' л' : '—')),
      h('div', { class: 'tile' }, h('small', null, 'Последний'), h('b', null, cons.last != null ? AH.fc(cons.last) + ' л' : '—'))));
    v.appendChild(h('div', { class: 'list' }, rows.map(function (f) {
      return h('button', { class: 'row', type: 'button', onclick: function () { AH.fuelSheet(f); } }, h('div', { class: 'ic' }, h('span', { html: U.ICON.fuel })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, AH.f1(f.liters) + ' л · ' + AH.f2(f.price) + ' ' + cur() + '/л'), h('div', { class: 's' }, [AH.fmtDate(f.date), f.mileage ? km(f.mileage) : '', f.full ? 'полный бак' : '', f.station].filter(Boolean).join(' · '))),
        h('div', { class: 'r' }, money(AH.fuelTotal(f))));
    })));
    v.appendChild(AH.fab(function () { AH.fuelSheet(); }));
  }

  function expList(v, c) {
    const rows = AH.mine(AH.S.expenses, c.id).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!rows.length) { v.appendChild(AH.emptyBox('Трат нет', 'Страховка, налог, парковка, мойка, штрафы. Стоимость работ уже учитывается из журнала.', 'Добавить трату', function () { AH.expenseSheet(); })); return; }
    v.appendChild(h('div', { class: 'list' }, rows.map(function (e) {
      return h('button', { class: 'row', type: 'button', onclick: function () { AH.expenseSheet(e); } }, h('div', { class: 'ic' }, h('span', { html: U.ICON.money })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, e.title || e.category), h('div', { class: 's' }, e.category + ' · ' + AH.fmtDate(e.date))), h('div', { class: 'r' }, money(e.amount)));
    })));
    v.appendChild(AH.fab(function () { AH.expenseSheet(); }));
  }

  /* ========== Ещё ========== */
  AH.screens.more = function (v) {
    const S = AH.S, c = AH.car();
    const sub = { menu: menu, docs: docs, issues: issues, data: data, settings: settings, about: about }[V.more] || menu;
    if (V.more !== 'menu') {
      v.appendChild(h('div', { class: 'head' }, h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Назад', html: U.ICON.back, onclick: function () { V.more = 'menu'; AH.render(); } }),
        h('h1', null, { docs: 'Документы', issues: 'Проблемы', data: 'Данные и копии', settings: 'Настройки', about: 'О приложении' }[V.more])));
    } else v.appendChild(AH.head('Ещё'));
    sub(v, c, S);
  };

  function menu(v, c, S) {
    const item = function (icon, t, s, fn) {
      return h('button', { class: 'row', type: 'button', onclick: fn }, h('div', { class: 'ic' }, h('span', { html: U.ICON[icon] })), h('div', { class: 'mid' }, h('div', { class: 't' }, t), h('div', { class: 's' }, s)), h('span', { html: U.ICON.chev, style: { color: '#555' } }));
    };
    const nd = c ? AH.mine(S.docs, c.id).length : 0, ni = c ? AH.mine(S.issues, c.id).filter(function (i) { return i.status !== 'solved'; }).length : 0;
    v.appendChild(h('div', { class: 'list' },
      item('doc', 'Документы', c ? (nd ? nd + ' шт. · сроки действия' : 'Страховка, диагностическая карта, права') : 'Сначала добавьте авто', function () { if (c) { V.more = 'docs'; AH.render(); } else AH.carSheet(); }),
      item('warn', 'Проблемы и неисправности', c ? (ni ? 'Открыто: ' + ni : 'Фиксируйте симптомы и решения') : 'Сначала добавьте авто', function () { if (c) { V.more = 'issues'; AH.render(); } else AH.carSheet(); }),
      item('car', 'Мои автомобили', S.cars.length ? S.cars.length + ' в гараже' : 'Добавить автомобиль', function () { if (S.cars.length) { AH.go('home'); } else AH.carSheet(); }),
      item('list', 'Данные и резервные копии', 'Экспорт, импорт, перенос из старой версии', function () { V.more = 'data'; AH.render(); }),
      item('gear', 'Настройки', 'Валюта, напоминания', function () { V.more = 'settings'; AH.render(); }),
      item('star', 'О приложении', 'AUTO HUB 5.0', function () { V.more = 'about'; AH.render(); })));
  }

  const DOC_KINDS = ['ОСАГО', 'КАСКО', 'СТС', 'ПТС', 'Водительское удостоверение', 'Диагностическая карта', 'Гарантия', 'Другое'];
  function docSheet(d) {
    const c = AH.car(), x = d || { title: '', kind: 'ОСАГО', issued: '', expires: '', note: '' };
    const f = U.form([
      { k: 'title', label: 'Название', req: true, ph: 'Например, ОСАГО СК «Название»' },
      { k: 'kind', label: 'Тип', type: 'select', opts: DOC_KINDS },
      { k: 'issued', label: 'Дата выдачи', type: 'date', half: true }, { k: 'expires', label: 'Действует до', type: 'date', half: true },
      { k: 'note', label: 'Заметка', type: 'textarea', rows: 2, ph: 'Номер полиса, телефон страховой…' }
    ], x);
    f.refs.kind.value = x.kind;
    const actions = [];
    if (d) actions.push({ label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) { AH.S.docs = AH.S.docs.filter(function (y) { return y.id !== d.id; }); AH.save(); sh.close(); AH.render(true); } });
    actions.push({
      label: 'Сохранить', onClick: function (sh) {
        const miss = f.missing();
        if (miss.length) { U.toast('Заполните: ' + miss.join(', ')); return; }
        const v = f.values();
        if ((v.issued && !AH.validDate(v.issued)) || (v.expires && !AH.validDate(v.expires))) { U.toast('Проверьте даты'); return; }
        const rec = d || { id: AH.uid(), carId: c.id };
        Object.assign(rec, v);
        if (!d) AH.S.docs.push(rec);
        AH.save(); sh.close(); AH.render(true);
      }
    });
    U.sheet({ title: d ? 'Документ' : 'Новый документ', body: f.el, actions: actions });
  }
  function docs(v, c) {
    if (!c) return AH.needCar(v, 'Документы');
    const rows = AH.mine(AH.S.docs, c.id).sort(function (a, b) { return (a.expires || '9999') < (b.expires || '9999') ? -1 : 1; });
    v.appendChild(rows.length ? h('div', { class: 'list' }, rows.map(function (d) {
      const st = AH.docStatus(d);
      return h('button', { class: 'row', type: 'button', onclick: function () { docSheet(d); } },
        h('div', { class: 'ic ' + (st.state === 'over' ? 'red' : st.state === 'soon' ? 'yel' : '') }, h('span', { html: U.ICON.doc })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, d.title), h('div', { class: 's' }, d.kind + (d.expires ? ' · до ' + AH.fmtDate(d.expires) : ''))),
        d.expires ? h('span', { class: 'badge ' + st.state }, st.state === 'over' ? 'Истёк' : st.state === 'soon' ? st.remDays + ' дн.' : 'ОК') : null);
    })) : AH.emptyBox('Документов нет', 'Добавьте страховку и диагностическую карту — приложение напомнит о сроках.', 'Добавить документ', function () { docSheet(); }));
    v.appendChild(AH.fab(function () { docSheet(); }));
  }

  function issueSheet(i) {
    const c = AH.car(), x = i || { title: '', symptoms: '', date: AH.today(), mileage: c.mileage || '', status: 'open', resolution: '' };
    const f = U.form([
      { k: 'title', label: 'Что случилось', req: true, ph: 'Например, стук спереди справа' },
      { k: 'symptoms', label: 'Симптомы', type: 'textarea', rows: 3, ph: 'Когда появляется, при каких условиях…' },
      { k: 'date', label: 'Дата', type: 'date', half: true }, { k: 'mileage', label: 'Пробег, км', type: 'num', half: true },
      { k: 'status', label: 'Статус', type: 'select', opts: [{ v: 'open', n: 'Открыта' }, { v: 'solved', n: 'Решена' }] },
      { k: 'resolution', label: 'Что сделали', type: 'textarea', rows: 2 }
    ], x);
    f.refs.status.value = x.status;
    const actions = [];
    if (i) actions.push({ label: 'Удалить', kind: 'danger', grow: false, onClick: function (sh) { AH.S.issues = AH.S.issues.filter(function (y) { return y.id !== i.id; }); AH.save(); sh.close(); AH.render(true); } });
    actions.push({ label: 'Найти в базе знаний', kind: 'ghost', onClick: function (sh) { const t = f.values().title || ''; sh.close(); V.kb = 'articles'; V.kbCat = 'all'; V.kbQ = t.split(/\s+/).slice(0, 2).join(' '); AH.go('kb'); } });
    actions.push({
      label: 'Сохранить', onClick: function (sh) {
        const miss = f.missing();
        if (miss.length) { U.toast('Заполните: ' + miss.join(', ')); return; }
        const v = f.values();
        if (v.date && !AH.validDate(v.date)) { U.toast('Проверьте дату'); return; }
        const rec = i || { id: AH.uid(), carId: c.id };
        Object.assign(rec, v);
        if (!i) AH.S.issues.push(rec);
        AH.save(); sh.close(); AH.render(true);
      }
    });
    U.sheet({ title: i ? 'Проблема' : 'Новая проблема', full: true, body: f.el, actions: actions });
  }
  function issues(v, c) {
    if (!c) return AH.needCar(v, 'Проблемы');
    const rows = AH.mine(AH.S.issues, c.id).sort(function (a, b) { return a.status === b.status ? (a.date < b.date ? 1 : -1) : a.status === 'open' ? -1 : 1; });
    v.appendChild(rows.length ? h('div', { class: 'list' }, rows.map(function (x) {
      return h('button', { class: 'row', type: 'button', onclick: function () { issueSheet(x); } },
        h('div', { class: 'ic ' + (x.status === 'solved' ? 'grn' : 'yel') }, h('span', { html: x.status === 'solved' ? U.ICON.check : U.ICON.warn })),
        h('div', { class: 'mid' }, h('div', { class: 't' }, x.title), h('div', { class: 's' }, AH.fmtDate(x.date) + (x.mileage ? ' · ' + km(x.mileage) : ''))),
        h('span', { class: 'badge ' + (x.status === 'solved' ? 'ok' : 'soon') }, x.status === 'solved' ? 'Решена' : 'Открыта'));
    })) : AH.emptyBox('Проблем нет', 'Записывайте стуки, вибрации, ошибки и что помогло — потом легко вспомнить.', 'Записать проблему', function () { issueSheet(); }));
    v.appendChild(AH.fab(function () { issueSheet(); }));
  }

  function pickText() {
    return new Promise(function (res) {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.json,application/json,text/plain,*/*';
      inp.onchange = function () {
        const file = inp.files && inp.files[0];
        if (!file) return;
        const r = new FileReader();
        r.onload = function () { res(String(r.result)); };
        r.onerror = function () { res(null); };
        r.readAsText(file);
      };
      inp.click();
    });
  }
  function importFlow() {
    pickText().then(function (txt) {
      let obj = null;
      try { obj = JSON.parse(txt); } catch (e) { /* ниже */ }
      if (!obj) { U.toast('Файл не распознан: это не JSON'); return; }
      if (obj.app === 'autohub' && obj.data) {
        const n = obj.data.cars ? obj.data.cars.length : 0;
        const s = U.sheet({
          title: 'Восстановление из копии', body: h('p', { class: 'confirm-text' }, 'В файле автомобилей: ' + n + '. «Заменить» удалит текущие данные и загрузит копию, «Добавить» — объединит с имеющимися.'),
          actions: [
            { label: 'Добавить', kind: 'ghost', onClick: function () { s.close(); AH.importAll(obj, false).then(function () { AH.render(); U.toast('Данные добавлены'); }); } },
            { label: 'Заменить', onClick: function () { s.close(); AH.importAll(obj, true).then(function () { AH.render(); U.toast('Данные восстановлены'); }); } }
          ]
        });
      } else if (Array.isArray(obj.vehicle)) {
        try {
          const cnt = AH.importLegacy(obj);
          AH.render(); U.toast('Перенесено: авто ' + cnt.cars + ', работ ' + cnt.works + ', заправок ' + cnt.fuel);
        } catch (e) { U.toast('Не удалось прочитать старую копию'); }
      } else U.toast('Формат файла не поддерживается');
    });
  }
  function data(v) {
    const btn = function (label, kind, fn) { return h('button', { class: 'btn ' + kind, type: 'button', style: { width: '100%' }, onclick: fn }, label); };
    v.appendChild(h('div', { class: 'card' },
      h('p', { class: 'note', style: { marginTop: '0' } }, 'Все данные хранятся только на этом устройстве. Делайте копию перед переустановкой приложения или сменой телефона.'),
      h('div', { class: 'list' },
        btn('Сохранить копию (файл JSON)', 'primary', function () {
          AH.exportAll().then(function (o) {
            const name = 'autohub-copy-' + AH.today() + '.json';
            const ok = AH.saveFile(name, 'application/json', JSON.stringify(o));
            U.toast(ok ? 'Копия сохранена' + (typeof ok === 'string' ? ': ' + ok : '') : 'Не удалось сохранить копию');
          });
        }),
        btn('Восстановить из копии', '', importFlow),
        btn('Перенести из старой версии AUTO HUB', '', function () {
          U.sheet({ title: 'Перенос из старой версии', body: h('div', null, h('p', { class: 'confirm-text' }, 'В старом приложении откройте «Ещё → Данные» и сохраните JSON-копию (не ZIP). Затем выберите этот файл — автомобили, работы, заправки, траты, документы и напоминания будут перенесены. Фото из старых записей не переносятся.')), actions: [{ label: 'Выбрать файл', onClick: function (s) { s.close(); importFlow(); } }] });
        }))));
    v.appendChild(h('h2', { class: 'sec' }, 'Опасная зона'));
    v.appendChild(btn('Удалить все данные', 'danger', function () {
      U.confirm('Все автомобили, работы, расходы и документы будут удалены с этого устройства. Сначала сохраните копию.', 'Удалить всё', true).then(function (ok) {
        if (!ok) return;
        AH.photoIds().forEach(function (id) { AH.Photos.remove(id); });
        AH.replaceState({}); V.tab = 'home'; AH.render(); U.toast('Данные удалены');
      });
    }));
  }

  function settings(v) {
    const f = U.form([
      { k: 'cur', label: 'Валюта', type: 'select', opts: ['₽', '$', '€', '₸', 'Br', '₴', '₪'] },
      { k: 'lead', label: 'Напоминать за', type: 'select', opts: [{ v: '3', n: '3 дня до срока' }, { v: '7', n: '7 дней до срока' }, { v: '14', n: '14 дней до срока' }, { v: '30', n: '30 дней до срока' }] }
    ], { cur: AH.S.settings.cur, lead: String(AH.S.settings.lead) });
    f.refs.cur.value = AH.S.settings.cur; f.refs.lead.value = String(AH.S.settings.lead);
    f.refs.cur.addEventListener('change', function () { AH.S.settings.cur = f.refs.cur.value; AH.save(); U.toast('Валюта изменена'); });
    f.refs.lead.addEventListener('change', function () { AH.S.settings.lead = Number(f.refs.lead.value); AH.save(); U.toast('Сохранено'); });
    v.appendChild(h('div', { class: 'card' }, f.el));
    v.appendChild(h('p', { class: 'note' }, AH.native() ? 'Уведомления о сроках приходят системой Android, даже когда приложение закрыто. Срок по пробегу показывается внутри приложения.' : 'Системные уведомления работают в Android-версии приложения.'));
  }

  function about(v) {
    const kv = function (a, b) { return h('div', { class: 'kv' }, h('span', null, a), h('b', null, b)); };
    v.appendChild(h('div', { class: 'card' }, kv('Версия', '5.0.0'), kv('Хранение данных', 'только на устройстве'), kv('Статей в базе знаний', String(AH.ARTICLES.length)), kv('Индикаторов на панели', String(AH.LIGHTS.length)), kv('Кодов OBD-II', String(AH.OBD.length))));
    v.appendChild(h('p', { class: 'note' }, 'AUTO HUB не имитирует диагностику, цены и рейтинги: статистика строится только по данным, которые вы вводите. 3D-модель — стилизованная: тип кузова подбирается по модели, цвет — ваш.'));
  }

  /* ========== Запуск ========== */
  AH.onSave = AH.syncNative;
  g.AutoHubBack = function () {
    if (U.closeTop()) return true;
    if (V.tab === 'more' && V.more !== 'menu') { V.more = 'menu'; AH.render(); return true; }
    if (V.tab !== 'home') { AH.go('home'); return true; }
    return false;
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !U.hasSheet()) AH.render(true); });
  AH.render();
  AH.syncNative();
})(window);

/* Штрафы: коннектор к источнику данных (проверка раз в 12 часов в Android-версии), разбор текста уведомлений. */
(function (g) {
  'use strict';
  const AH = g.AH, U = AH.UI, h = U.h, V = AH.V;

  AH.KOAP = {
    '12.1': 'Нарушение правил регистрации транспортного средства', '12.2': 'Нечитаемые или неустановленные государственные номера', '12.3': 'Отсутствие документов при управлении ТС',
    '12.5': 'Эксплуатация ТС с неисправностями', '12.6': 'Нарушение правил применения ремней безопасности', '12.7': 'Управление ТС водителем без права управления',
    '12.8': 'Управление ТС в состоянии опьянения', '12.9': 'Превышение установленной скорости движения', '12.10': 'Нарушение правил движения через железнодорожные пути',
    '12.12': 'Проезд на запрещающий сигнал светофора', '12.13': 'Нарушение правил проезда перекрёстка', '12.14': 'Нарушение правил маневрирования',
    '12.15': 'Нарушение правил расположения ТС, выезд на встречную полосу', '12.16': 'Несоблюдение требований дорожных знаков или разметки', '12.17': 'Непредоставление преимущества маршрутным ТС',
    '12.18': 'Непредоставление преимущества пешеходам', '12.19': 'Нарушение правил остановки или стоянки', '12.20': 'Нарушение правил пользования внешними световыми приборами',
    '12.21.1': 'Нарушение правил перевозки грузов', '12.21.3': 'Невнесение платы за проезд грузовых ТС', '12.23': 'Нарушение правил перевозки людей и детей',
    '12.24': 'Нарушение ПДД, повлёкшее лёгкий вред здоровью', '12.26': 'Невыполнение требования о прохождении медицинского освидетельствования', '12.36.1': 'Использование телефона за рулём',
    '12.37': 'Отсутствие страхового полиса ОСАГО'
  };
  if (AH.FINE_TITLES) Object.keys(AH.KOAP).forEach(function (k) { AH.FINE_TITLES.push(AH.KOAP[k]); });

  /* ---------- Работа с ответом источника ---------- */
  const getPath = function (obj, path) {
    if (path == null || path === '') return obj;
    let cur = obj;
    const parts = String(path).split('.');
    for (let i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  };
  const normDate = function (v) {
    if (v == null || v === '') return '';
    if (typeof v === 'number') { const d = new Date(v > 1e11 ? v : v * 1000); return isNaN(d) ? '' : AH.isoDate(d); }
    const s = String(v).trim();
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return AH.validDate(m[0]) ? m[0] : '';
    m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(s);
    if (m) { const iso = m[3] + '-' + m[2] + '-' + m[1]; return AH.validDate(iso) ? iso : ''; }
    return '';
  };
  /** Добавляет штрафы из ответа источника (JSON-текст). Возвращает { added, updated, total } или { error }. */
  AH.importFinesFromApi = function (body, carId) {
    const cfg = AH.S.settings.finesApi || {}, map = cfg.map || {};
    let data;
    try { data = JSON.parse(body); } catch (e) { return { error: 'Ответ не является JSON' }; }
    const list = getPath(data, cfg.listPath || '');
    if (!Array.isArray(list)) return { error: 'По пути «' + (cfg.listPath || 'корень') + '» нет списка штрафов' };
    let added = 0, updated = 0;
    list.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      const uin = String(getPath(it, map.uin || 'uin') || '').trim();
      const amount = AH.num(getPath(it, map.amount || 'amount'));
      const date = normDate(getPath(it, map.date || 'date')) || AH.today();
      const decision = normDate(getPath(it, map.decisionDate || 'decisionDate'));
      const title = String(getPath(it, map.title || 'title') || 'Штраф ГИБДД');
      const place = String(getPath(it, map.place || 'place') || '');
      const stText = map.status ? String(getPath(it, map.status) || '') : '';
      const paid = stText ? !/не\s*оплач|unpaid|not\s*paid|к\s*оплате|неоплач/i.test(stText) && /оплач|paid|closed|погаш/i.test(stText) : false;
      const ex = uin ? AH.S.fines.filter(function (f) { return f.uin === uin; })[0] : null;
      if (ex) {
        if (paid && ex.status !== 'paid') { ex.status = 'paid'; ex.paidAt = AH.today(); updated++; }
        else if (amount && ex.amount !== amount && ex.status !== 'paid') { ex.amount = amount; updated++; }
        return;
      }
      AH.S.fines.push({ id: AH.uid(), carId: carId, title: title, date: date, decisionDate: decision, amount: amount, uin: uin, place: place, status: paid ? 'paid' : 'unpaid', paidAt: paid ? AH.today() : '', note: 'Получено из источника данных', source: 'api' });
      added++;
    });
    return { added: added, updated: updated, total: list.length };
  };

  /* ---------- Синхронизация настроек с Android ---------- */
  let lastCfg = null;
  const parseHeaders = function (txt) {
    const o = {};
    String(txt || '').split('\n').forEach(function (ln) { const i = ln.indexOf(':'); if (i > 0) o[ln.slice(0, i).trim()] = ln.slice(i + 1).trim(); });
    return o;
  };
  const fill = function (tpl, car, enc) {
    const prof = AH.S.profile || {}, f = enc ? encodeURIComponent : function (x) { return String(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); };
    return String(tpl || '').replace(/\{plate\}/g, f(car.plate || '')).replace(/\{sts\}/g, f(car.sts || '')).replace(/\{vu\}/g, f(prof.vu || '')).replace(/\{vin\}/g, f(car.vin || ''));
  };
  AH.syncFinesConfig = function () {
    const n = AH.native();
    if (!n || !n.setFinesConfig) return;
    const cfg = AH.S.settings.finesApi;
    let out = '';
    if (cfg && cfg.enabled && cfg.consent && /^https:\/\//.test(cfg.url || '')) {
      const reqs = AH.S.cars.filter(function (c) { return c.plate || c.sts; }).map(function (c) {
        return { carId: c.id, url: fill(cfg.url, c, true), method: cfg.method || 'GET', headers: parseHeaders(cfg.headers), body: fill(cfg.body, c, false) };
      });
      const map = cfg.map || {};
      if (reqs.length) out = JSON.stringify({ requests: reqs, known: AH.S.fines.map(function (f) { return f.uin; }).filter(Boolean), listPath: cfg.listPath || '', uinField: map.uin || 'uin', amountField: map.amount || 'amount' });
    }
    if (out === lastCfg) return;
    lastCfg = out;
    try { n.setFinesConfig(out); } catch (e) { /* ignore */ }
  };
  /** Забирает ответы, накопленные фоновой проверкой, и добавляет новые штрафы. Возвращает число разобранных ответов. */
  AH.pullFines = function (silent) {
    const n = AH.native();
    if (!n || !n.takeFinesResults) return 0;
    let arr = [];
    try { arr = JSON.parse(n.takeFinesResults() || '[]'); } catch (e) { arr = []; }
    if (!arr.length) return 0;
    const st = AH.S.settings;
    let added = 0, err = '';
    arr.forEach(function (r) {
      if (r.error) { err = r.error; return; }
      const res = AH.importFinesFromApi(r.body, r.carId);
      if (res.error) err = res.error; else added += res.added;
    });
    st.finesLast = new Date().toISOString();
    st.finesError = err;
    AH.save();
    if (added > 0) U.toast('Найдено новых штрафов: ' + added);
    else if (!silent) U.toast(err ? 'Ошибка проверки: ' + err : 'Новых штрафов нет');
    if (V.tab === 'more' && V.more === 'fines') AH.render(true);
    return arr.length;
  };
  const prevSave = AH.onSave;
  let syncTimer = 0;
  AH.onSave = function () { if (prevSave) prevSave(); clearTimeout(syncTimer); syncTimer = setTimeout(AH.syncFinesConfig, 700); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) AH.pullFines(true); });

  /* ---------- Разбор текста уведомления ---------- */
  AH.parseFineText = function (text) {
    const t = String(text || '');
    const re = /(?<!\d)(\d{25}|\d{20})(?!\d)/g, found = [];
    let m;
    while ((m = re.exec(t))) found.push({ uin: m[1], i: m.index });
    const blocks = [];
    if (!found.length) blocks.push({ uin: '', text: t });
    else found.forEach(function (u, k) {
      const start = k ? Math.floor((found[k - 1].i + u.i) / 2) : 0, end = k < found.length - 1 ? Math.floor((u.i + found[k + 1].i) / 2) : t.length;
      blocks.push({ uin: u.uin, text: t.slice(start, end) });
    });
    const out = [];
    blocks.forEach(function (b) {
      const amounts = [], ar = /(\d{1,3}(?:[\s\u00a0]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(?:₽|руб|р\.|RUB)/gi;
      let a;
      while ((a = ar.exec(b.text))) amounts.push(parseFloat(a[1].replace(/[\s\u00a0]/g, '') + (a[2] ? '.' + a[2] : '')));
      if (!amounts.length && !b.uin) return;
      const dates = [], dr = /(\d{2})\.(\d{2})\.(\d{4})/g;
      let d;
      while ((d = dr.exec(b.text))) { const iso = d[3] + '-' + d[2] + '-' + d[1]; if (AH.validDate(iso)) dates.push(iso); }
      dates.sort();
      const art = /ст(?:атья|\.|ьи)?\s*(\d{1,2}\.\d{1,2}(?:\.\d{1,2})?)(?:\s*ч(?:асть|\.)?\s*(\d))?/i.exec(b.text);
      let title = 'Штраф ГИБДД';
      if (art) title = AH.KOAP[art[1]] || 'КоАП, статья ' + art[1] + (art[2] ? ', часть ' + art[2] : '');
      else if (/скорост/i.test(b.text)) title = AH.KOAP['12.9'];
      else if (/парков|стоянк/i.test(b.text)) title = AH.KOAP['12.19'];
      const place = /(?:место|адрес)[^\n:]*[:\-–]\s*([^\n]{5,140})/i.exec(b.text);
      out.push({ uin: b.uin, title: title, amount: amounts.length ? Math.max.apply(null, amounts) : 0, date: dates[0] || AH.today(), decisionDate: dates.length > 1 ? dates[dates.length - 1] : dates[0] || '', place: place ? place[1].trim() : '' });
    });
    return out;
  };

  function fromTextSheet(c) {
    const ta = h('textarea', { rows: 8, placeholder: 'Вставьте текст СМС, письма или сообщения Госуслуг о штрафе. Можно сразу несколько штрафов.' });
    const out = h('div', { class: 'list', style: { marginTop: '12px' } });
    let found = [], pick = [];
    const draw = function () {
      out.innerHTML = '';
      if (!found.length) { out.appendChild(h('p', { class: 'note' }, ta.value.trim() ? 'Штрафы в тексте не найдены. Нужна сумма в рублях или номер УИН (20–25 цифр).' : '')); return; }
      found.forEach(function (f, i) {
        out.appendChild(h('button', { type: 'button', class: 'chk' + (pick[i] ? ' on' : ''), onclick: function () { pick[i] = !pick[i]; draw(); } },
          h('span', { class: 'cb', html: pick[i] ? U.ICON.check : '' }),
          h('span', null, h('b', null, f.title), h('br'), AH.fmtDate(f.date) + (f.amount ? ' · ' + AH.money(f.amount) : '') + (f.uin ? ' · УИН …' + f.uin.slice(-6) : ''))));
      });
    };
    U.sheet({
      title: 'Штрафы из текста', full: true, body: h('div', null, ta, out, h('p', { class: 'note' }, 'Текст разбирается на устройстве и никуда не отправляется.')),
      actions: [
        { label: 'Распознать', kind: 'ghost', onClick: function () { found = AH.parseFineText(ta.value); pick = found.map(function () { return true; }); draw(); } },
        {
          label: 'Добавить', onClick: function (sh) {
            let add = 0, skip = 0;
            found.forEach(function (f, i) {
              if (!pick[i]) return;
              if (f.uin && AH.S.fines.some(function (x) { return x.uin === f.uin; })) { skip++; return; }
              AH.S.fines.push({ id: AH.uid(), carId: c.id, title: f.title, date: f.date, decisionDate: f.decisionDate, amount: f.amount, uin: f.uin, place: f.place, status: 'unpaid', paidAt: '', note: 'Добавлено из текста уведомления' });
              add++;
            });
            if (!add && !skip) { U.toast('Сначала нажмите «Распознать»'); return; }
            AH.save(); sh.close(); AH.render(true); U.toast('Добавлено штрафов: ' + add + (skip ? ', пропущено повторов: ' + skip : ''));
          }
        }
      ]
    });
  }

  /* ---------- Настройка источника данных ---------- */
  function apiSheet() {
    const cfg = AH.S.settings.finesApi || { enabled: true, method: 'GET', map: {} }, m = cfg.map || {};
    const f = U.form([
      { k: 'url', label: 'Адрес запроса (https)', ph: 'https://…/fines?plate={plate}&sts={sts}', def: cfg.url || '', hint: 'Подставляются: {plate} — госномер, {sts} — номер СТС, {vu} — водительское удостоверение, {vin}.' },
      { k: 'method', label: 'Метод', type: 'select', opts: ['GET', 'POST'], half: true }, { k: 'listPath', label: 'Путь к списку штрафов', def: cfg.listPath || '', ph: 'data.fines', half: true },
      { k: 'headers', label: 'Заголовки (по строке «Имя: значение»)', type: 'textarea', rows: 2, def: cfg.headers || '', ph: 'X-Api-Key: ваш_ключ' },
      { k: 'body', label: 'Тело запроса для POST', type: 'textarea', rows: 2, def: cfg.body || '', ph: '{"plate":"{plate}"}' },
      { k: 'uin', label: 'Поле УИН', def: m.uin || 'uin', half: true }, { k: 'amount', label: 'Поле суммы', def: m.amount || 'amount', half: true },
      { k: 'date', label: 'Поле даты нарушения', def: m.date || 'date', half: true }, { k: 'decisionDate', label: 'Поле даты постановления', def: m.decisionDate || '', half: true },
      { k: 'title', label: 'Поле описания', def: m.title || 'title', half: true }, { k: 'place', label: 'Поле места', def: m.place || '', half: true },
      { k: 'status', label: 'Поле статуса оплаты', def: m.status || '', ph: 'необязательно' },
      { k: 'consent', label: 'Передача данных', type: 'select', opts: [{ v: '0', n: 'Не передавать' }, { v: '1', n: 'Согласен передавать госномер, СТС и ВУ на этот адрес' }] }
    ], cfg);
    f.refs.method.value = cfg.method || 'GET'; f.refs.consent.value = cfg.consent ? '1' : '0';
    U.sheet({
      title: 'Источник данных о штрафах', full: true,
      body: h('div', null, h('p', { class: 'note', style: { marginTop: '0' } }, 'Подключите сервис, который отдаёт штрафы в формате JSON (например, платный API-сервис проверки штрафов по вашему договору). Приложение будет опрашивать его раз в 12 часов, то есть два раза в сутки, и добавлять новые штрафы. Ключ и номера хранятся только на этом устройстве. Данные уходят на указанный вами адрес — подключайте только сервисы, которым доверяете.'), f.el),
      actions: [
        { label: 'Отключить', kind: 'danger', grow: false, onClick: function (sh) { AH.S.settings.finesApi = null; AH.save(); AH.syncFinesConfig(); sh.close(); AH.render(true); U.toast('Источник отключён'); } },
        {
          label: 'Сохранить', onClick: function (sh) {
            const v = f.values();
            if (!/^https:\/\//.test(v.url)) { U.toast('Адрес должен начинаться с https://'); return; }
            if (v.consent !== '1') { U.toast('Нужно согласие на передачу данных'); return; }
            AH.S.settings.finesApi = { enabled: true, url: v.url, method: v.method, headers: v.headers, body: v.body, listPath: v.listPath, consent: true, map: { uin: v.uin, amount: v.amount, date: v.date, decisionDate: v.decisionDate, title: v.title, place: v.place, status: v.status } };
            AH.save(); lastCfg = null; AH.syncFinesConfig(); sh.close(); AH.render(true); U.toast('Источник сохранён');
          }
        }
      ]
    });
  }

  AH.finesApiCard = function (c) {
    const st = AH.S.settings, cfg = st.finesApi, native = !!AH.native();
    const host = cfg && cfg.url ? cfg.url.replace(/^https:\/\//, '').split(/[\/?]/)[0] : '';
    const when = st.finesLast ? new Date(st.finesLast).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'ещё не было';
    const checkNow = function () {
      const n = AH.native();
      if (!n || !n.checkFinesNow) { U.toast('Проверка работает в Android-версии'); return; }
      if (!cfg) { apiSheet(); return; }
      lastCfg = null; AH.syncFinesConfig(); n.checkFinesNow(); U.toast('Проверяем…');
      let tries = 0;
      const poll = function () { if (AH.pullFines(false) || ++tries > 14) return; setTimeout(poll, 3000); };
      setTimeout(poll, 3000);
    };
    return h('div', { class: 'card', style: { marginTop: '12px' } },
      h('div', { class: 'dg-t' }, 'Автоматическая проверка (2 раза в сутки)'),
      h('p', { class: 'note', style: { margin: '6px 0 10px' } }, cfg ? 'Источник: ' + host + '. Последняя проверка: ' + when + (st.finesError ? '. Ошибка: ' + st.finesError : '') + (native ? '.' : ' (опрос идёт в Android-версии).')
        : 'Подключите источник данных о штрафах по госномеру, СТС и водительскому удостоверению — приложение само будет проверять его каждые 12 часов и присылать уведомление о новых штрафах.'),
      h('div', { class: 'cta' },
        h('button', { class: 'btn primary small', type: 'button', onclick: cfg ? checkNow : apiSheet }, cfg ? 'Проверить сейчас' : 'Подключить источник'),
        h('button', { class: 'btn small', type: 'button', onclick: apiSheet }, cfg ? 'Настроить' : 'Как это работает')),
      h('div', { class: 'cta', style: { marginTop: '8px' } }, h('button', { class: 'btn small', type: 'button', onclick: function () { fromTextSheet(c); } }, 'Добавить из текста СМС / Госуслуг')));
  };
})(window);

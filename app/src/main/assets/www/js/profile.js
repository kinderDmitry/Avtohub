/* Профиль выбранного автомобиля: по топливу, коробке, приводу и возрасту подбираются регламент, статьи и план обслуживания. */
(function (g) {
  'use strict';
  const AH = g.AH, U = AH.UI, h = U.h;

  /* Дополнительные пункты регламента, которые нужны только некоторым автомобилям */
  [{ key: 'dpf', t: 'Сажевый фильтр и клапан EGR: проверка', cat: 'engine', km: 60000, mo: 36, art: 'egr-dpf' },
    { key: 'gbo', t: 'Газобаллонное оборудование: фильтры и обслуживание', cat: 'engine', km: 15000, mo: 12, art: 'fuel-quality' },
    { key: 'awdoil', t: 'Масло в раздатке и редукторах', cat: 'trans', km: 60000, mo: 48, art: 'awd-care' },
    { key: 'hyb', t: 'Диагностика гибридной / электрической системы', cat: 'elec', km: 0, mo: 12, art: 'hybrid-ev' }
  ].forEach(function (x) { if (!AH.maintByKey(x.key)) AH.MAINT.push(x); });

  /** Свойства автомобиля, влияющие на обслуживание. */
  AH.persona = function (c) {
    const fuel = String(c.fuelType || '').toLowerCase(), gear = String(c.gear || '').toLowerCase(), drive = String(c.drive || '').toLowerCase();
    const year = +c.year || 0, age = year ? new Date().getFullYear() - year : null;
    const ev = fuel.indexOf('электро') >= 0 || gear === 'электро';
    return {
      ev: ev, hybrid: fuel.indexOf('гибрид') >= 0, diesel: fuel.indexOf('дизел') >= 0, gas: fuel.indexOf('газ') >= 0,
      petrol: !ev && fuel.indexOf('дизел') < 0 && fuel.indexOf('гибрид') < 0,
      at: gear === 'автомат', mt: gear === 'механика', cvt: gear.indexOf('вариатор') >= 0, amt: gear === 'робот',
      awd: drive === 'полный', rwd: drive === 'задний', fwd: drive === 'передний', age: age, km: c.mileage || 0, body: c.body
    };
  };

  const COND = {
    oil: function (p) { return !p.ev; }, air: function (p) { return !p.ev; }, plugs: function (p) { return !p.ev; }, fuelf: function (p) { return !p.ev; },
    belt: function (p) { return !p.ev; }, drive: function (p) { return !p.ev; }, dpf: function (p) { return p.diesel; }, gbo: function (p) { return p.gas; },
    awdoil: function (p) { return p.awd; }, hyb: function (p) { return p.hybrid || p.ev; }
  };

  /** Регламент, подобранный под конкретный автомобиль (названия и интервалы корректируются). */
  AH.maintFor = function (c) {
    const p = AH.persona(c);
    return AH.MAINT.filter(function (m) { return !COND[m.key] || COND[m.key](p); }).map(function (m) {
      const x = Object.assign({}, m);
      if (m.key === 'plugs' && p.diesel) { x.t = 'Свечи накаливания: проверка'; x.km = 60000; x.mo = 48; }
      if (m.key === 'fuelf' && p.diesel) { x.km = 30000; x.mo = 24; }
      if (m.key === 'atf') {
        if (p.ev) { x.t = 'Масло в редукторе'; x.km = 0; x.mo = 0; }
        else if (p.cvt) { x.t = 'Жидкость вариатора (CVT)'; x.km = 40000; x.mo = 36; x.art = 'cvt-care'; }
        else if (p.amt) { x.t = 'Масло в роботизированной коробке'; x.km = 60000; x.mo = 48; x.art = 'dsg-care'; }
        else if (p.mt) { x.t = 'Масло в механической коробке'; x.km = 90000; x.mo = 72; x.art = 'manual-gearbox'; }
        else x.t = 'Масло в АКПП';
      }
      if (m.key === 'belt' && !p.ev) x.t = 'Ремень или цепь ГРМ (по регламенту двигателя)';
      if (m.key === 'coolant' && p.ev) { x.t = 'Охлаждающая жидкость силовой части'; }
      if (m.key === 'pads' && (p.ev || p.hybrid)) x.t = 'Осмотр колодок и дисков (рекуперация: диски ржавеют)';
      return x;
    });
  };

  /* Статьи, актуальные только для некоторых автомобилей */
  const ART = {
    'spark-plugs': function (p) { return !p.ev && !p.diesel; }, 'ignition-coils': function (p) { return !p.ev && !p.diesel; }, 'misfire': function (p) { return !p.ev && !p.diesel; },
    'throttle-clean': function (p) { return !p.ev && !p.diesel; }, 'egr-dpf': function (p) { return p.diesel; }, 'turbo-care': function (p) { return p.diesel || p.petrol; },
    'cvt-care': function (p) { return p.cvt; }, 'dsg-care': function (p) { return p.amt; }, 'manual-gearbox': function (p) { return p.mt; }, 'clutch': function (p) { return p.mt || p.amt; },
    'awd-care': function (p) { return p.awd; }, 'driveshaft': function (p) { return p.awd || p.rwd; }, 'hybrid-ev': function (p) { return p.hybrid || p.ev; },
    'atf': function (p) { return !p.ev && !p.mt; }
  };
  const ICE_ONLY = ['oil-change', 'oil-choice', 'oil-level', 'oil-leak', 'oil-pressure', 'air-filter', 'timing', 'drive-belt', 'fuel-filter', 'valve-clearance', 'compression-test', 'fuel-quality', 'exhaust-noise', 'smoke', 'engine-warmup', 'fuel-consumption', 'injectors', 'idle-unstable', 'hard-start-hot', 'timing-chain-noise', 'overheating', 'thermostat'];
  ICE_ONLY.forEach(function (id) { if (!ART[id]) ART[id] = function (p) { return !p.ev; }; });

  /** Статьи, подходящие выбранному автомобилю; сначала те, что связаны с просроченным обслуживанием. */
  AH.relevantArticles = function (c) {
    const p = AH.persona(c), urgent = {};
    AH.attention(c).forEach(function (a) { if (a.kind === 'maint' && a.item.art) urgent[a.item.art] = 1; });
    return AH.ARTICLES.filter(function (a) { return !ART[a.id] || ART[a.id](p); }).sort(function (a, b) { return (urgent[b.id] ? 1 : 0) - (urgent[a.id] ? 1 : 0); });
  };
  AH.isRelevant = function (c, a) { const f = ART[a.id]; return !f || f(AH.persona(c)); };

  /** Стартовые записи паспорта из каталога моделей. */
  AH.seedPassport = function (c) {
    if ((c.passport || []).length) return;
    const d = AH.dimsFor(c.brand, c.model), p = AH.persona(c), list = [];
    const fm = function (n) { return String(Math.round(n * 1000)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };
    if (d) list.push({ id: AH.uid(), k: 'Габариты и колёсная база (каталог, ориентир)', v: fm(d.L) + ' × ' + fm(d.W) + ' × ' + fm(d.H) + ' мм; колёсная база ' + fm(d.wb) + ' мм', photos: [] });
    list.push({ id: AH.uid(), k: 'Конфигурация', v: [AH.BODIES[c.body], c.fuelType, c.gear, c.drive && c.drive.toLowerCase() + ' привод', c.engine].filter(Boolean).join(', '), photos: [] });
    if (p.ev) list.push({ id: AH.uid(), k: 'Заметка', v: 'Электромобиль: регламент без масла двигателя, свечей и ремня ГРМ.', photos: [] });
    c.passport = list;
  };

  /** План обслуживания: что наступит в ближайшие horizon километров. */
  AH.servicePlan = function (c, horizon) {
    const items = AH.maintFor(c), rows = [], unknown = [];
    items.forEach(function (m) {
      const st = AH.maintStatus(c, m);
      if (st.state === 'none') { unknown.push(m); return; }
      if (st.nextKm == null && st.nextDate == null) return;
      const km = st.nextKm != null ? st.nextKm : null, soonKm = km != null && km <= c.mileage + horizon, soonDate = st.nextDate && AH.daysBetween(AH.today(), st.nextDate) <= 365;
      if (soonKm || soonDate || st.state === 'over') rows.push({ m: m, st: st, km: km != null ? Math.max(km, c.mileage) : c.mileage + Math.round((st.remDays || 0) * (AH.kmPerDay(c) || 40)) });
    });
    rows.sort(function (a, b) { return a.km - b.km; });
    return { rows: rows, unknown: unknown };
  };
  AH.servicePlanSheet = function (c) {
    const H = 30000, plan = AH.servicePlan(c, H);
    const buckets = [[c.mileage, 'Сейчас и просрочено'], [c.mileage + 10000, 'В ближайшие 10 000 км'], [c.mileage + 20000, 'Через 10–20 тыс. км'], [c.mileage + H, 'Через 20–30 тыс. км']];
    const body = h('div', null, h('p', { class: 'note', style: { marginTop: '0' } }, 'План собран по вашему регламенту и последним записям в журнале. Интервалы можно уточнить в «Регламенте».'));
    let prev = -1;
    buckets.forEach(function (b, i) {
      const lo = i === 0 ? -1 : prev, rows = plan.rows.filter(function (r) { return (i === 0 ? (r.st.state === 'over' || r.km <= b[0]) : (r.km > lo && r.km <= b[0])) && !(i > 0 && r.st.state === 'over'); });
      prev = b[0];
      if (!rows.length) return;
      body.appendChild(h('h2', { class: 'sec' }, b[1]));
      body.appendChild(h('div', { class: 'list' }, rows.map(function (r) {
        return h('button', { class: 'row', type: 'button', onclick: function () { AH.maintSheet(r.m); } }, h('div', { class: 'ic ' + (r.st.state === 'over' ? 'red' : r.st.state === 'soon' ? 'yel' : '') }, h('span', { html: U.ICON.cal })),
          h('div', { class: 'mid' }, h('div', { class: 't' }, r.m.t), h('div', { class: 's' }, (r.st.nextKm != null ? 'около ' + AH.f0(r.st.nextKm) + ' км' : '') + (r.st.nextDate ? (r.st.nextKm != null ? ' · ' : '') + 'до ' + AH.fmtDate(r.st.nextDate) : ''))));
      })));
    });
    if (!plan.rows.length) body.appendChild(h('div', { class: 'card note' }, 'На ближайшие 30 000 км запланированных работ нет — либо всё выполнено недавно, либо нет записей. Отметьте в журнале последние замены масла, фильтров и т. д.'));
    if (plan.unknown.length) {
      body.appendChild(h('h2', { class: 'sec' }, 'Нет данных: отметьте, когда делали'));
      body.appendChild(h('div', { class: 'list' }, plan.unknown.slice(0, 10).map(function (m) { return h('button', { class: 'row', type: 'button', onclick: function () { AH.workSheet(null, { title: m.t, type: m.key, cat: m.cat }); } }, h('div', { class: 'ic' }, h('span', { html: U.ICON.works })), h('div', { class: 'mid' }, h('div', { class: 't' }, m.t), h('div', { class: 's' }, 'Записать последнее выполнение'))); })));
    }
    U.sheet({ title: 'План ТО на 30 000 км', full: true, body: body });
  };
})(window);

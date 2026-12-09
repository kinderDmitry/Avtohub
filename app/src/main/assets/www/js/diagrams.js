/* Схемы и чертежи в едином стиле: оранжевые линии на тёмном фоне.
   Схемы условные: показывают принцип устройства, а не конкретную модель. */
(function (g) {
  'use strict';
  const AH = (g.AH = g.AH || {});
  const O = '#ff7a00', O2 = '#ff9a3d', G = '#8d8d8d', T = '#d9d9d9', BG = '#141414';

  const e = function (tag, a, inner) {
    let s = '<' + tag;
    Object.keys(a).forEach(function (k) { s += ' ' + k + '="' + a[k] + '"'; });
    return s + (inner == null ? '/>' : '>' + inner + '</' + tag + '>');
  };
  const R = function (x, y, w, h, o) { return e('rect', Object.assign({ x: x, y: y, width: w, height: h, rx: 3, fill: BG, stroke: O, 'stroke-width': 1.4 }, o)); };
  const C = function (x, y, r, o) { return e('circle', Object.assign({ cx: x, cy: y, r: r, fill: BG, stroke: O, 'stroke-width': 1.4 }, o)); };
  const L = function (x1, y1, x2, y2, o) { return e('line', Object.assign({ x1: x1, y1: y1, x2: x2, y2: y2, stroke: O, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, o)); };
  const P = function (d, o) { return e('path', Object.assign({ d: d, fill: 'none', stroke: O, 'stroke-width': 1.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, o)); };
  const Tx = function (x, y, t, o) { return e('text', Object.assign({ x: x, y: y, fill: T, 'font-size': 10.5, 'text-anchor': 'middle', 'font-family': 'sans-serif' }, o), t); };
  const Poly = function (pts, o) { return e('polygon', Object.assign({ points: pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: BG, stroke: O, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, o)); };
  const Ar = function (x1, y1, x2, y2, o) {
    const a = Math.atan2(y2 - y1, x2 - x1), s = 6.5, col = (o && o.stroke) || O;
    const p1 = [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], p2 = [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)];
    return L(x1, y1, x2, y2, o) + e('polygon', { points: [x2, y2, p1[0], p1[1], p2[0], p2[1]].map(function (n) { return n.toFixed(1); }).join(' '), fill: col });
  };
  /* подпись с выноской */
  const Lead = function (x1, y1, x2, y2, t, anchor) {
    anchor = anchor || (x2 >= x1 ? 'start' : 'end');
    return L(x1, y1, x2, y2, { stroke: G, 'stroke-width': 0.9 }) + C(x1, y1, 1.8, { fill: G, stroke: 'none' }) + Tx(x2 + (anchor === 'start' ? 4 : anchor === 'end' ? -4 : 0), y2 + 3.5, t, { 'text-anchor': anchor });
  };
  const num = function (x, y, n) { return C(x, y, 8, { fill: O, stroke: 'none' }) + Tx(x, y + 3.6, n, { fill: '#000', 'font-weight': 700, 'font-size': 10 }); };
  const wrap = function (body, h, x0, w) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (x0 || 0) + ' 0 ' + (w || 360) + ' ' + (h || 230) + '" font-family="sans-serif">' + body + '</svg>'; };
  const zig = function (x, y1, y2, w, n) { // пружина
    let d = 'M' + x + ' ' + y1;
    const st = (y2 - y1) / n;
    for (let i = 0; i < n; i++) d += 'L' + (x + (i % 2 ? -w : w)) + ' ' + (y1 + st * (i + 0.5)) + 'L' + x + ' ' + (y1 + st * (i + 1));
    return P(d, { stroke: O2, 'stroke-width': 1.6 });
  };

  const D = [];
  const add = function (id, t, cat, cap, svg) { D.push({ id: id, t: t, cat: cat, cap: cap, svg: svg }); };

  /* 1. Четыре такта */
  (function () {
    let s = '';
    const names = ['1. Впуск', '2. Сжатие', '3. Рабочий ход', '4. Выпуск'];
    const py = [96, 64, 96, 64];
    for (let i = 0; i < 4; i++) {
      const cx = 45 + i * 90;
      s += R(cx - 24, 42, 48, 112, { fill: '#0e0e0e', stroke: G });
      s += R(cx - 20, py[i], 40, 22, { fill: '#2a1500' }) + L(cx - 20, py[i] + 8, cx + 20, py[i] + 8, { stroke: O2, 'stroke-width': 1 });
      s += L(cx, py[i] + 22, cx, 170, { stroke: G }) + C(cx, 176, 9, { stroke: G, fill: 'none' });
      const inOpen = i === 0, exOpen = i === 3;
      s += L(cx - 12, 36, cx - 12, inOpen ? 52 : 44, { stroke: O2, 'stroke-width': 2.4 }) + L(cx + 12, 36, cx + 12, exOpen ? 52 : 44, { stroke: O2, 'stroke-width': 2.4 });
      if (inOpen) s += Ar(cx - 12, 14, cx - 12, 34);
      if (exOpen) s += Ar(cx + 12, 34, cx + 12, 14);
      if (i === 2) s += C(cx, 50, 6, { fill: O, stroke: 'none' }) + Tx(cx, 30, '✦', { fill: O, 'font-size': 14 });
      s += Tx(cx, 204, names[i], { 'font-size': 10 });
    }
    s += Tx(180, 224, 'слева в каждом цилиндре — впускной клапан, справа — выпускной', { fill: G, 'font-size': 9 });
    add('four-stroke', 'Четыре такта двигателя', 'engine', 'Впуск — смесь заходит в цилиндр, сжатие — поршень идёт вверх, рабочий ход — искра поджигает смесь, выпуск — газы выходят.', wrap(s, 232));
  })();

  /* 2. Щуп масла */
  (function () {
    let s = '';
    const items = [[60, 'Мало', 138, 'долить масло'], [180, 'Норма', 102, 'уровень в порядке'], [300, 'Много', 62, 'слить излишек']];
    items.forEach(function (it) {
      const x = it[0];
      s += R(x - 9, 24, 18, 160, { fill: '#0e0e0e', stroke: G, rx: 8 });
      s += R(x - 9, it[2], 18, 184 - it[2], { fill: 'rgba(255,122,0,.45)', stroke: 'none', rx: 8 });
      s += L(x - 22, 84, x - 9, 84, { stroke: O2, 'stroke-width': 2 }) + L(x - 22, 126, x - 9, 126, { stroke: O2, 'stroke-width': 2 });
      s += Tx(x, 204, it[1], { 'font-weight': 700 }) + Tx(x, 219, it[3], { fill: G, 'font-size': 9.5 });
    });
    s += Tx(18, 82, 'MAX', { 'font-size': 9, fill: O2, 'text-anchor': 'start' }) + Tx(18, 124, 'MIN', { 'font-size': 9, fill: O2, 'text-anchor': 'start' });
    s += Tx(180, 14, 'Нужный уровень — между метками MIN и MAX', { fill: G, 'font-size': 10 });
    add('oil-dipstick', 'Уровень масла по щупу', 'service', 'Проверяйте на ровной поверхности на заглушенном двигателе через 5–10 минут: вытрите щуп, вставьте до упора и посмотрите уровень.', wrap(s, 230));
  })();

  /* 3. Дисковый тормоз */
  (function () {
    let s = '';
    s += R(176, 36, 14, 150, { fill: '#2a2a2a', stroke: G });                 // диск
    s += R(158, 80, 16, 66, { fill: '#2a1500' }) + R(192, 80, 16, 66, { fill: '#2a1500' }); // колодки
    s += R(150, 84, 8, 58, { fill: O, stroke: 'none' }) + R(208, 84, 8, 58, { fill: O, stroke: 'none' });
    s += P('M120 62 H220 V70 H228 V160 H220 V168 H120 Z', { fill: 'rgba(255,255,255,.04)', stroke: O2 });  // суппорт
    s += R(128, 92, 26, 42, { fill: '#3a2000', stroke: O2 });                // поршень
    s += Ar(30, 113, 120, 113, { 'stroke-width': 3 });
    s += Lead(183, 40, 270, 28, 'Тормозной диск') + Lead(200, 100, 270, 70, 'Колодка') + Lead(220, 166, 270, 190, 'Суппорт') + Lead(140, 113, 140, 205, 'Поршень', 'middle');
    s += Tx(75, 100, 'жидкость', { 'font-size': 10, fill: O2 }) + Tx(75, 138, 'под давлением', { 'font-size': 10, fill: O2 });
    s += Tx(176, 14, 'Давление жидкости прижимает колодки к вращающемуся диску', { fill: G, 'font-size': 9.5 });
    add('brake-disc', 'Дисковый тормоз в разрезе', 'brakes', 'Поршень суппорта прижимает колодки к диску с двух сторон. Износ колодки и диска ведёт к потере эффективности торможения.', wrap(s, 224));
  })();

  /* 4. Тормозная система */
  (function () {
    let s = '';
    s += R(100, 30, 160, 156, { fill: 'none', stroke: '#333', rx: 26 });
    const w = [[70, 50], [250, 50], [70, 150], [250, 150]];
    w.forEach(function (p) { s += R(p[0] - 14, p[1] - 22, 28, 44, { fill: '#2a1500' }); });
    s += R(155, 70, 50, 34, { fill: '#2a1500', stroke: O2 }) + Tx(180, 91, 'ABS / ESP', { 'font-size': 10 });
    s += C(120, 205, 9, { fill: 'none' }) + L(120, 196, 120, 168);
    s += R(140, 145, 40, 24, {}) + R(188, 140, 26, 34, { fill: '#0e0e0e' });
    s += Tx(160, 160, 'ГЦ', { 'font-size': 10 }) + Tx(201, 160, 'УВ', { 'font-size': 10 });
    s += P('M180 145 V104', {}) + P('M165 70 V50 H84', {}) + P('M195 70 V50 H236', {}) + P('M165 104 V150 H84', {}) + P('M195 104 V150 H236', {});
    s += Lead(120, 205, 40, 214, 'Педаль', 'start').replace('x="44"', 'x="14"');
    s += Tx(180, 224, 'ГЦ — главный цилиндр, УВ — вакуумный усилитель', { 'font-size': 9.5, fill: G });
    s += Tx(34, 22, 'пер. лев.', { 'font-size': 9, fill: G }) + Tx(286, 22, 'пер. прав.', { 'font-size': 9, fill: G }) + Tx(34, 188, 'зад. лев.', { 'font-size': 9, fill: G }) + Tx(286, 188, 'зад. прав.', { 'font-size': 9, fill: G });
    add('brake-system', 'Схема тормозной системы', 'brakes', 'Педаль через вакуумный усилитель давит на главный цилиндр. Жидкость идёт по двум контурам через блок ABS к тормозным механизмам колёс.', wrap(s, 234));
  })();

  /* 5. Система охлаждения */
  (function () {
    let s = '';
    s += R(14, 66, 26, 100, { fill: '#2a1500' }) + Tx(27, 188, 'Радиатор', { 'font-size': 10 });
    s += C(10, 116, 0.1, {});
    s += R(112, 74, 106, 88, { fill: '#161616', stroke: O2, rx: 6 }) + Tx(165, 122, 'Двигатель', { 'font-size': 12, 'font-weight': 700 });
    s += R(112, 40, 28, 26, { fill: '#0e0e0e' }) + Tx(126, 56, 'Т', { 'font-weight': 700 });  // термостат
    s += C(165, 188, 15, { fill: '#2a1500' }) + Tx(165, 192, 'помпа', { 'font-size': 9 });
    s += R(262, 98, 62, 44, { fill: '#2a1500' }) + Tx(293, 124, 'Печка', { 'font-size': 10 });
    s += R(190, 18, 52, 30, { fill: '#0e0e0e', stroke: G }) + Tx(216, 37, 'Бачок', { 'font-size': 10 });
    s += P('M126 40 V30 H52 V66 H40', { 'stroke-width': 2.6 }) + Ar(60, 30, 52, 30) + Tx(80, 24, 'горячая ОЖ → радиатор', { 'font-size': 9, fill: O2 });
    s += P('M40 150 H70 V200 H150', { stroke: G, 'stroke-dasharray': '5 4', 'stroke-width': 2.2 });
    s += P('M180 188 H200 V162 ', { stroke: G, 'stroke-dasharray': '5 4', 'stroke-width': 2.2 });
    s += P('M218 100 H240 V110 H262', { 'stroke-width': 2.6 }) + P('M262 134 H240 V150 H218', { stroke: G, 'stroke-dasharray': '5 4', 'stroke-width': 2.2 });
    s += P('M140 52 H190', { stroke: G, 'stroke-width': 1 });
    s += Tx(180, 218, 'Термостат (Т) закрыт — ОЖ идёт по малому кругу, открыт — через радиатор.', { 'font-size': 9.5, fill: G }) + Tx(180, 232, 'Вентилятор обдувает радиатор, когда поток воздуха недостаточен.', { 'font-size': 9.5, fill: G });
    add('cooling-circuit', 'Система охлаждения', 'cool', 'Помпа гонит жидкость через двигатель. Термостат направляет её в радиатор после прогрева; часть тепла идёт в отопитель салона.', wrap(s, 240));
  })();

  /* 6. Подвеска McPherson */
  (function () {
    let s = '';
    s += L(80, 22, 250, 22, { stroke: G, 'stroke-width': 3 }) + Tx(165, 14, 'кузов', { fill: G, 'font-size': 9 });
    s += R(176, 26, 22, 12, { fill: O, stroke: 'none' });
    s += R(182, 38, 10, 62, { fill: '#2a1500', stroke: O2 }) + R(178, 100, 18, 66, { fill: '#161616', stroke: O2 });
    s += zig(187, 44, 100, 14, 6);
    s += R(200, 112, 12, 72, { fill: '#222', stroke: G });
    s += R(214, 100, 30, 100, { fill: '#2a1500', stroke: O });
    s += P('M196 188 H80', { 'stroke-width': 4, stroke: O2 }) + C(206, 186, 6, { fill: O }) + C(76, 188, 7, { fill: BG });
    s += P('M120 188 V84 H80', { stroke: G, 'stroke-width': 2.4 });
    s += P('M214 168 H290', { 'stroke-width': 2.4 }) + C(290, 168, 4, { fill: O });
    s += Lead(176, 32, 110, 40, 'Опора амортизатора', 'end') + Lead(176, 72, 100, 66, 'Пружина', 'end') + Lead(182, 135, 100, 124, 'Амортизатор', 'end') + Lead(206, 186, 262, 208, 'Шаровая опора', 'start');
    s += Lead(150, 188, 90, 214, 'Нижний рычаг', 'end') + Lead(76, 188, 24, 170, 'Сайлентблок', 'end') + Lead(120, 120, 56, 98, 'Стойка стабилизатора', 'end') + Lead(290, 168, 258, 148, 'Рулевая тяга', 'start') + Lead(244, 150, 300, 120, 'Кулак/ступица', 'start');
    add('macpherson', 'Подвеска типа «МакФерсон»', 'susp', 'Самая распространённая передняя подвеска. Амортизатор с пружиной и нижний рычаг на шаровой опоре держат поворотный кулак.', wrap(s, 224, -60, 460));
  })();

  /* 7. Маркировка шин */
  (function () {
    let s = '';
    const parts = [['205', 'ширина\nпрофиля, мм', 42], ['/55', 'высота = 55%\nширины', 108], ['R', 'радиальная\nконструкция', 150], ['16', 'диаметр\nдиска, дюймы', 192], ['91', 'индекс\nнагрузки', 246], ['V', 'индекс\nскорости', 300]];
    s += R(16, 20, 328, 40, { fill: '#161616', stroke: O2, rx: 10 });
    parts.forEach(function (p) {
      s += Tx(p[2], 48, p[0], { 'font-size': 22, 'font-weight': 800, fill: O });
      const tier = parts.indexOf(p) % 2, yy = tier ? 128 : 92;
      s += L(p[2], 64, p[2], yy, { stroke: G, 'stroke-width': 0.9 });
      p[1].split('\n').forEach(function (ln, i) { s += Tx(p[2], yy + 14 + i * 12, ln, { 'font-size': 9.5 }); });
    });
    s += Tx(180, 182, '91 = до 615 кг на колесо; V = до 240 км/ч', { 'font-size': 10, fill: G });
    s += Tx(180, 198, 'Дата выпуска — 4 цифры после DOT (неделя и год):', { 'font-size': 9.5, fill: G });
    s += R(112, 206, 136, 26, { fill: '#0e0e0e', stroke: G, rx: 6 }) + Tx(180, 223, 'DOT  XXXX  2423', { 'font-size': 12, 'font-weight': 700, 'letter-spacing': '1' }) + Tx(180, 248, '2423 = 24-я неделя 2023 года', { 'font-size': 9.5, fill: O2 });
    add('tire-markings', 'Расшифровка маркировки шины', 'tires', 'Типоразмер подбирайте по руководству. Индексы нагрузки и скорости не должны быть ниже указанных производителем автомобиля.', wrap(s, 256));
  })();

  /* 8. Износ протектора */
  (function () {
    let s = '';
    const cases = [
      ['Норма', 'равномерный', [[0, 0], [1, 0]], 0],
      ['Мало воздуха', 'износ по краям', [[0, 22], [0.18, 6], [0.82, 6], [1, 22]], 1],
      ['Много воздуха', 'износ по центру', [[0, 4], [0.18, 6], [0.5, 24], [0.82, 6], [1, 4]], 2],
      ['Сбит развал', 'износ с края', [[0, 26], [0.5, 12], [1, 2]], 3]
    ];
    cases.forEach(function (c, i) {
      const x0 = 14 + i * 87, w = 70;
      s += R(x0, 30, w, 60, { fill: '#0e0e0e', stroke: G, rx: 5 });
      let d = 'M' + x0 + ' ' + (30 + c[2][0][1]);
      c[2].forEach(function (p) { d += 'L' + (x0 + p[0] * w).toFixed(1) + ' ' + (30 + p[1]); });
      d += 'L' + (x0 + w) + ' 90 L' + x0 + ' 90Z';
      s += e('path', { d: d, fill: 'rgba(255,122,0,.35)', stroke: O, 'stroke-width': 1.4 });
      for (let k = 1; k < 4; k++) s += L(x0 + (w / 4) * k, 92, x0 + (w / 4) * k, 98, { stroke: G, 'stroke-width': 1 });
      s += Tx(x0 + w / 2, 116, c[0], { 'font-weight': 700, 'font-size': 10 }) + Tx(x0 + w / 2, 130, c[1], { fill: G, 'font-size': 9 });
    });
    s += Tx(180, 22, 'Протектор в разрезе: оранжевое — оставшаяся резина', { fill: G, 'font-size': 10 });
    s += Tx(180, 160, 'Износ по краям — проверить давление. Односторонний износ —', { 'font-size': 9.5, fill: O2 }) + Tx(180, 174, 'развал-схождение и подвеска. «Пятнами» — амортизаторы, балансировка.', { 'font-size': 9.5, fill: O2 });
    add('tire-wear', 'Как читать износ шины', 'tires', 'Характер износа протектора подсказывает причину: давление, углы установки колёс или состояние подвески.', wrap(s, 188));
  })();

  /* 9. Углы установки колёс */
  (function () {
    let s = '';
    // развал
    s += Tx(60, 18, 'Развал', { 'font-weight': 700 });
    s += L(60, 28, 60, 130, { stroke: G, 'stroke-dasharray': '3 3', 'stroke-width': 0.9 });
    s += e('rect', { x: 36, y: 40, width: 14, height: 80, rx: 4, fill: '#2a1500', stroke: O, 'stroke-width': 1.4, transform: 'rotate(-6 43 80)' }) + e('rect', { x: 70, y: 40, width: 14, height: 80, rx: 4, fill: '#2a1500', stroke: O, 'stroke-width': 1.4, transform: 'rotate(6 77 80)' });
    s += Tx(60, 146, 'вид спереди', { fill: G, 'font-size': 9 }) + Tx(60, 160, 'наклон колеса', { 'font-size': 9.5 }) + Tx(60, 173, 'от вертикали', { 'font-size': 9.5 });
    // схождение
    s += Tx(180, 18, 'Схождение', { 'font-weight': 700 });
    s += e('rect', { x: 150, y: 40, width: 12, height: 80, rx: 4, fill: '#2a1500', stroke: O, 'stroke-width': 1.4, transform: 'rotate(5 156 80)' }) + e('rect', { x: 198, y: 40, width: 12, height: 80, rx: 4, fill: '#2a1500', stroke: O, 'stroke-width': 1.4, transform: 'rotate(-5 204 80)' });
    s += Ar(180, 134, 180, 52, { stroke: G, 'stroke-width': 1 }) + Tx(180, 146, 'вид сверху', { fill: G, 'font-size': 9 }) + Tx(180, 160, 'перед ближе, чем зад', { 'font-size': 9.5 }) + Tx(180, 173, '(схождение)', { 'font-size': 9.5 });
    // кастер
    s += Tx(300, 18, 'Кастер', { 'font-weight': 700 });
    s += C(300, 82, 36, { fill: '#161616', stroke: O }) + C(300, 82, 4, { fill: O });
    s += L(312, 40, 288, 124, { stroke: O2, 'stroke-width': 2.2 }) + L(300, 30, 300, 130, { stroke: G, 'stroke-dasharray': '3 3', 'stroke-width': 0.9 });
    s += Tx(300, 146, 'вид сбоку', { fill: G, 'font-size': 9 }) + Tx(300, 160, 'наклон оси', { 'font-size': 9.5 }) + Tx(300, 173, 'поворота колеса', { 'font-size': 9.5 });
    s += Tx(180, 200, 'Все три угла задаёт стенд развала-схождения. Регулировать нужно после замены деталей подвески.', { fill: G, 'font-size': 9 });
    add('alignment-angles', 'Углы установки колёс', 'susp', 'Развал, схождение и кастер определяют устойчивость, поведение руля и износ шин.', wrap(s, 210));
  })();

  /* 10. «Прикуривание» */
  (function () {
    let s = '';
    const bat = function (x, label) {
      return R(x, 100, 100, 54, { fill: '#161616', stroke: O2, rx: 6 }) + R(x + 12, 90, 16, 10, { fill: O, stroke: 'none' }) + R(x + 72, 90, 16, 10, { fill: G, stroke: 'none' }) +
        Tx(x + 20, 125, '+', { 'font-size': 18, fill: O, 'font-weight': 800 }) + Tx(x + 80, 125, '−', { 'font-size': 20, fill: T, 'font-weight': 800 }) + Tx(x + 50, 145, label, { 'font-size': 10 });
    };
    s += bat(20, 'Донор') + bat(240, 'Севший');
    s += P('M260 90 V50 H48 V90', { stroke: '#ff4d4f', 'stroke-width': 2.4 });
    s += P('M32 90 V70 H262', { stroke: '#ff4d4f', 'stroke-width': 0 });
    s += P('M108 90 V176 H316', { stroke: '#cfcfcf', 'stroke-width': 2.4 });
    s += R(296, 180, 50, 18, { fill: '#0e0e0e', stroke: G }) + Tx(321, 193, 'масса', { 'font-size': 9 });
    s += P('M316 176 V180', { stroke: '#cfcfcf', 'stroke-width': 2.4 });
    s += num(260, 78, '1') + num(48, 78, '2') + num(108, 168, '3') + num(316, 168, '4');
    s += Tx(180, 30, '1→2: красный «+» севшего → «+» донора', { 'font-size': 10 }) + Tx(180, 216, '3→4: чёрный «−» донора → металл двигателя севшей машины', { 'font-size': 10, fill: O2 });
    s += Tx(180, 14, 'Порядок подключения', { fill: G, 'font-size': 10 });
    add('jump-start', 'Порядок «прикуривания»', 'elec', 'Последний провод подключайте не на минус аккумулятора, а на металлическую «массу» подальше от него. Снимайте в обратном порядке.', wrap(s, 226));
  })();

  /* 11. Напряжение АКБ */
  (function () {
    let s = '';
    const lv = [[12.7, '100%', 40], [12.4, '75%', 90], [12.2, '50%', 140], [12.0, '25%', 190], [11.8, '0', 240]];
    s += e('defs', {}, '<linearGradient id="bv" x1="0" x2="1"><stop offset="0" stop-color="#ff4d4f"/><stop offset="0.5" stop-color="#ffc233"/><stop offset="1" stop-color="#3dd68c"/></linearGradient>');
    s += R(30, 70, 300, 26, { fill: 'url(#bv)', stroke: 'none', rx: 13 });
    lv.slice().reverse().forEach(function (l, i) {
      const x = 44 + i * 68;
      s += L(x, 98, x, 108, { stroke: G }) + Tx(x, 122, l[0].toFixed(1).replace('.', ',') + ' В', { 'font-size': 10.5, 'font-weight': 700 }) + Tx(x, 136, l[1], { fill: O2, 'font-size': 10 });
    });
    s += Tx(180, 40, 'Напряжение заглушённой АКБ (после отдыха 1–2 часа)', { fill: G, 'font-size': 10 });
    s += Tx(180, 170, 'Двигатель работает: 13,8–14,7 В — генератор заряжает', { 'font-size': 10.5 });
    s += Tx(180, 188, 'Ниже 13,2 В или выше 15 В — проверить генератор и регулятор', { 'font-size': 10, fill: O2 });
    s += Tx(180, 208, 'При пуске напряжение не должно падать ниже ≈ 9,5 В', { 'font-size': 10, fill: G });
    add('battery-voltage', 'Заряд аккумулятора по напряжению', 'elec', 'Значения для 12-вольтовой свинцово-кислотной АКБ при +20 °C; на холоде показания ниже.', wrap(s, 218));
  })();

  /* 12. Метки ГРМ */
  (function () {
    let s = '';
    const gear = function (x, y, r) { return C(x, y, r, { fill: '#161616', stroke: O2 }) + C(x, y, 5, { fill: O }); };
    s += gear(110, 70, 32) + gear(250, 70, 32) + gear(180, 170, 38);
    s += P('M110 38 H250 A32 32 0 0 1 250 102 L218 170 A38 38 0 0 1 142 170 L110 102 A32 32 0 0 1 110 38Z', { stroke: G, 'stroke-dasharray': '4 3', 'stroke-width': 2 });
    s += Poly([[110, 32], [105, 22], [115, 22]], { fill: O, stroke: 'none' }) + Poly([[250, 32], [245, 22], [255, 22]], { fill: O, stroke: 'none' }) + Poly([[180, 132], [175, 122], [185, 122]], { fill: O, stroke: 'none' });
    s += C(60, 140, 11, { fill: '#2a1500' }) + L(71, 140, 142, 160, { stroke: G, 'stroke-width': 0.8 });
    s += Lead(110, 22, 60, 12, 'Метка распредвала', 'end') + Lead(250, 22, 300, 12, 'Метка распредвала', 'start') + Lead(180, 122, 262, 140, 'Метка коленвала', 'start') + Lead(60, 140, 24, 176, 'Натяжитель', 'start') + Lead(225, 108, 300, 100, 'Ремень ГРМ', 'start');
    s += Tx(180, 218, 'Метки совмещены с метками на корпусе — фазы выставлены верно', { 'font-size': 9.5, fill: O2 });
    s += Tx(180, 232, 'Схема условная: положение меток зависит от двигателя', { 'font-size': 9, fill: G });
    add('timing-marks', 'Метки привода ГРМ', 'engine', 'При замене ремня нужно совместить метки по руководству двигателя. Неверные фазы на многих моторах ведут к встрече клапанов с поршнями.', wrap(s, 240));
  })();

  /* 13. Свеча зажигания */
  (function () {
    let s = '';
    s += R(158, 20, 44, 18, { fill: '#2a2a2a', stroke: G }) + R(168, 38, 24, 72, { fill: '#e8e8e8', stroke: '#999', rx: 4 });
    for (let i = 0; i < 4; i++) s += L(168, 48 + i * 14, 192, 48 + i * 14, { stroke: '#bbb', 'stroke-width': 1 });
    s += R(160, 110, 40, 28, { fill: '#2a1500', stroke: O2 }) + R(166, 138, 28, 44, { fill: '#3a2000', stroke: O2 });
    for (let i = 0; i < 5; i++) s += L(166, 144 + i * 8, 194, 144 + i * 8, { stroke: O, 'stroke-width': 0.8 });
    s += R(176, 182, 8, 14, { fill: '#cfcfcf', stroke: 'none' });
    s += P('M194 182 V200 H180', { stroke: O2, 'stroke-width': 2.6 });
    s += Lead(180, 28, 260, 22, 'Контактная гайка') + Lead(192, 70, 262, 62, 'Изолятор') + Lead(200, 124, 262, 112, 'Корпус (под ключ)') + Lead(194, 160, 262, 150, 'Резьба и шайба') + Lead(178, 190, 120, 214, 'Центр. электрод', 'end') + Lead(194, 196, 262, 196, 'Боковой электрод') + Tx(214, 216, 'зазор', { fill: O2, 'font-size': 10 });
    add('spark-plug', 'Устройство свечи зажигания', 'engine', 'Искра проскакивает между центральным и боковым электродами. Зазор задаёт производитель; у иридиевых свечей электроды не подгибают.', wrap(s, 226));
  })();

  /* 13b. OBD разъём */
  (function () {
    let s = '';
    s += Poly([[40, 34], [320, 34], [296, 176], [64, 176]], { fill: '#161616', stroke: O2, 'stroke-width': 2 });
    const key = { 4: 'масса кузова', 5: 'сигн. масса', 6: 'CAN-H', 7: 'K-линия', 14: 'CAN-L', 16: '+12 В' };
    for (let i = 0; i < 16; i++) {
      const row = i < 8 ? 0 : 1, col = i % 8, n = i + 1;
      const x = 72 + col * 31 + (row ? 14 : 0) * 0, y = row ? 128 : 66;
      const hot = key[n];
      s += R(x - 10, y - 12, 20, 24, { fill: hot ? 'rgba(255,122,0,.25)' : '#0e0e0e', stroke: hot ? O : '#444', rx: 4 }) + Tx(x, y + 4, n, { 'font-size': 10, fill: hot ? '#fff' : G, 'font-weight': hot ? 700 : 400 });
    }
    s += Tx(180, 98, '───────── ключ разъёма ─────────', { fill: '#333', 'font-size': 8 });
    s += Tx(180, 196, '4 — масса кузова · 5 — сигнальная масса · 16 — питание +12 В', { 'font-size': 9.5 });
    s += Tx(180, 210, '6 и 14 — шина CAN (H и L) · 7 — K-линия (старые протоколы)', { 'font-size': 9.5 });
    s += Tx(180, 22, 'Диагностический разъём OBD-II (вид на гнездо автомобиля)', { fill: G, 'font-size': 10 });
    add('obd-port', 'Разъём OBD-II', 'diag', 'Находится в салоне, чаще под рулевой колонкой. Адаптер подключайте при выключенном зажигании, затем включайте его.', wrap(s, 220));
  })();

  /* 14. Предохранители */
  (function () {
    let s = '';
    const fu = [['5 А', '#c9a26b', 'бежевый'], ['7,5 А', '#8a5a2b', 'коричневый'], ['10 А', '#d93636', 'красный'], ['15 А', '#4a9be8', 'голубой'], ['20 А', '#f2c10d', 'жёлтый'], ['25 А', '#e4eaee', 'прозрачный'], ['30 А', '#2fb862', 'зелёный']];
    fu.forEach(function (f, i) {
      const x = 22 + i * 47;
      s += R(x, 50, 36, 60, { fill: f[1], stroke: '#000', rx: 4 }) + R(x + 8, 62, 20, 26, { fill: 'rgba(0,0,0,.18)', stroke: 'none', rx: 3 });
      s += R(x + 6, 110, 6, 22, { fill: '#b8b8b8', stroke: 'none' }) + R(x + 24, 110, 6, 22, { fill: '#b8b8b8', stroke: 'none' });
      s += Tx(x + 18, 150, f[0], { 'font-weight': 700, 'font-size': 11 }) + Tx(x + 18, 164, f[2], { fill: G, 'font-size': 8 });
    });
    s += Tx(180, 28, 'Цвета ножевых предохранителей (стандарт)', { fill: G, 'font-size': 10 });
    s += Tx(180, 196, 'Менять только на предохранитель того же номинала.', { 'font-size': 10, fill: O2 });
    s += Tx(180, 210, 'Нельзя ставить «жучок» или номинал больше — риск пожара.', { 'font-size': 10, fill: O2 });
    add('fuse-colors', 'Цвета предохранителей', 'elec', 'Цвет соответствует номиналу. Схему блока предохранителей смотрите на крышке блока и в руководстве.', wrap(s, 222));
  })();

  /* 15. Кондиционер */
  (function () {
    let s = '';
    s += R(20, 80, 70, 50, { fill: '#2a1500' }) + Tx(55, 109, 'Компрессор', { 'font-size': 10 });
    s += R(150, 24, 110, 38, { fill: '#2a1500' }) + Tx(205, 47, 'Конденсатор', { 'font-size': 10 });
    s += R(276, 84, 62, 46, { fill: '#0e0e0e', stroke: G }) + Tx(307, 104, 'Осушитель', { 'font-size': 9.5 }) + Tx(307, 118, '(ресивер)', { 'font-size': 8.5, fill: G });
    s += C(300, 176, 14, { fill: '#2a1500' }) + Tx(300, 180, 'ТРВ', { 'font-size': 9 });
    s += R(130, 156, 110, 38, { fill: '#162026', stroke: '#6ab0d0' }) + Tx(185, 179, 'Испаритель', { 'font-size': 10 });
    s += P('M90 96 H110 V43 H150', { 'stroke-width': 3 }) + Ar(110, 60, 110, 52) + P('M260 43 H307 V84', { 'stroke-width': 3 }) + P('M307 130 V162', { 'stroke-width': 3 }) + P('M286 176 H240', { stroke: '#6ab0d0', 'stroke-width': 2.4 }) + P('M130 176 H55 V130', { stroke: '#6ab0d0', 'stroke-width': 2.4 });
    s += Tx(180, 212, 'оранжевые линии — высокое давление (горячий газ)', { 'font-size': 9.5, fill: O2 }) + Tx(180, 226, 'голубые линии — низкое давление (холодный хладагент)', { 'font-size': 9.5, fill: '#6ab0d0' });
    add('ac-cycle', 'Контур кондиционера', 'cool', 'Компрессор сжимает хладагент, конденсатор отдаёт тепло наружу, в испарителе хладагент закипает и охлаждает воздух для салона.', wrap(s, 234));
  })();

  /* 16. Привод */
  (function () {
    let s = '';
    const car = function (x, label, front, rear, center) {
      let r = R(x, 30, 80, 156, { fill: '#0e0e0e', stroke: '#444', rx: 24 });
      [[x - 10, 52], [x + 70, 52], [x - 10, 142], [x + 70, 142]].forEach(function (p, i) {
        const on = i < 2 ? front : rear;
        r += R(p[0], p[1], 20, 36, { fill: on ? O : '#222', stroke: on ? O : '#555', rx: 4 });
      });
      r += R(x + 16, 44, 48, 34, { fill: '#2a1500', stroke: O2 }) + Tx(x + 40, 65, 'двигатель', { 'font-size': 8.5 });
      if (front) r += L(x + 40, 78, x + 40, 96, { stroke: O2, 'stroke-width': 2 });
      if (rear) r += L(x + 40, 78, x + 40, 160, { stroke: O2, 'stroke-width': 3 }) + R(x + 28, 156, 24, 12, { fill: '#2a1500', stroke: O2 });
      if (center) r += C(x + 40, 100, 6, { fill: O });
      return r + Tx(x + 40, 208, label, { 'font-weight': 700, 'font-size': 10.5 });
    };
    s += car(28, 'Передний (FWD)', true, false, false) + car(140, 'Задний (RWD)', false, true, false) + car(252, 'Полный (AWD)', true, true, true);
    s += Tx(180, 14, 'Оранжевые колёса — ведущие', { fill: G, 'font-size': 10 });
    add('drivetrain-layouts', 'Типы привода', 'trans', 'Передний привод компактен и экономичен, задний даёт лучшую развесовку, полный улучшает тягу. На полном приводе меняйте шины комплектом одной степени износа.', wrap(s, 222));
  })();

  /* 17. ШРУС */
  (function () {
    let s = '';
    s += R(14, 100, 100, 12, { fill: '#2a2a2a', stroke: G });
    let d = 'M120 92';
    for (let i = 0; i < 7; i++) d += 'L' + (130 + i * 12) + ' ' + (i % 2 ? 92 : 80);
    d += 'L210 92 V120 L120 120Z';
    s += e('path', { d: d, fill: 'rgba(255,122,0,.18)', stroke: O2, 'stroke-width': 1.4 });
    s += R(210, 78, 70, 56, { fill: '#2a1500', stroke: O, rx: 22 }) + C(246, 106, 12, { fill: '#161616' });
    s += R(280, 96, 40, 20, { fill: '#2a2a2a', stroke: G });
    s += R(116, 88, 6, 36, { fill: '#555', stroke: 'none' }) + R(204, 88, 6, 36, { fill: '#555', stroke: 'none' });
    s += Lead(60, 100, 40, 60, 'Приводной вал', 'start') + Lead(165, 82, 160, 46, 'Пыльник', 'middle') + Lead(206, 104, 218, 150, 'Хомут', 'middle') + Lead(246, 78, 262, 40, 'Корпус ШРУС («граната»)', 'middle') + Lead(300, 106, 300, 150, 'К ступице', 'middle');
    s += Tx(180, 190, 'Внутри — шарики в обойме и густая смазка.', { 'font-size': 10, fill: G }) + Tx(180, 206, 'Порвался пыльник → смазка вылетает, попадает грязь → хруст.', { 'font-size': 10, fill: O2 });
    add('cv-joint', 'Наружный ШРУС с пыльником', 'susp', 'Пыльник удерживает смазку и защищает шарнир от грязи. Замена пыльника на ранней стадии спасает дорогой узел.', wrap(s, 216));
  })();

  /* 18. Выхлоп */
  (function () {
    let s = '';
    s += R(14, 70, 56, 50, { fill: '#161616', stroke: O2 }) + Tx(42, 100, 'Мотор', { 'font-size': 10 });
    s += P('M70 82 H90 M70 95 H90 M70 108 H90', { stroke: O2 }) + P('M90 82 V108 H100 H112', { 'stroke-width': 3 });
    s += R(112, 98, 22, 20, { fill: 'rgba(255,255,255,.04)', stroke: G }) + Tx(123, 130, 'λ1', { fill: O2, 'font-weight': 700, 'font-size': 10 });
    s += R(134, 92, 54, 32, { fill: '#2a1500', stroke: O }) + Tx(161, 112, 'Катализатор', { 'font-size': 9 });
    s += P('M188 108 H212', { 'stroke-width': 3 }) + R(212, 98, 20, 20, { fill: 'rgba(255,255,255,.04)', stroke: G }) + Tx(222, 130, 'λ2', { fill: O2, 'font-weight': 700, 'font-size': 10 });
    s += P('M232 108 H250', { 'stroke-width': 3 }) + R(250, 96, 36, 24, { fill: '#161616', stroke: O2 }) + Tx(268, 112, 'Резонатор', { 'font-size': 8.5 });
    s += P('M286 108 H300', { 'stroke-width': 3 }) + R(300, 88, 48, 40, { fill: '#161616', stroke: O2, rx: 10 }) + Tx(324, 112, 'Глушитель', { 'font-size': 9 });
    s += Ar(348, 108, 356, 108);
    s += Lead(123, 98, 70, 50, 'Лямбда-зонд №1 (до катализатора)', 'start') + Lead(222, 98, 250, 56, 'Лямбда-зонд №2', 'start');
    s += Tx(180, 170, 'λ1 и λ2 сравнивают состав газов до и после катализатора', { 'font-size': 10, fill: G }) + Tx(180, 186, '(код P0420 — эффективность катализатора ниже нормы).', { 'font-size': 10, fill: G });
    s += Tx(180, 206, 'У дизеля добавляются сажевый фильтр (DPF) и система AdBlue.', { 'font-size': 9.5, fill: O2 });
    add('exhaust-system', 'Выпускная система', 'engine', 'Газы проходят катализатор, затем резонатор и глушитель. Датчики кислорода (лямбда-зонды) следят за составом смеси.', wrap(s, 216));
  })();

  /* 19. Топливная система */
  (function () {
    let s = '';
    s += R(14, 120, 100, 60, { fill: '#161616', stroke: O2, rx: 12 }) + Tx(86, 172, 'Бак', { 'font-size': 10 }) + C(40, 150, 11, { fill: '#2a1500' }) + Tx(40, 154, 'Н', { 'font-weight': 700 });
    s += R(150, 90, 40, 24, { fill: '#2a1500' }) + Tx(170, 106, 'Фильтр', { 'font-size': 9 });
    s += R(222, 40, 118, 22, { fill: '#2a1500' }) + Tx(281, 55, 'Топливная рампа', { 'font-size': 10 });
    for (let i = 0; i < 4; i++) s += R(236 + i * 28, 62, 12, 24, { fill: '#0e0e0e', stroke: O2 }) + L(242 + i * 28, 86, 242 + i * 28, 104, { stroke: G, 'stroke-dasharray': '2 2' });
    s += R(222, 104, 118, 30, { fill: '#161616', stroke: G }) + Tx(281, 123, 'Цилиндры двигателя', { 'font-size': 9.5, fill: G });
    s += P('M40 120 V100 H150', { 'stroke-width': 2.6 }) + P('M190 102 H206 V51 H222', { 'stroke-width': 2.6 });
    s += Lead(40, 150, 24, 198, 'Насос в баке', 'start') + Lead(248, 74, 300, 160, 'Форсунки', 'middle');
    s += Tx(180, 22, 'Давление создаёт электрический насос, форсунки впрыскивают бензин', { fill: G, 'font-size': 9.5 });
    s += Tx(180, 220, 'Дизель: после бака — фильтр с отстойником воды,', { 'font-size': 9.5, fill: O2 }) + Tx(180, 234, 'ТНВД и рампа высокого давления.', { 'font-size': 9.5, fill: O2 });
    add('fuel-system', 'Топливная система бензинового двигателя', 'engine', 'Бензонасос в баке подаёт топливо через фильтр в рампу, а электронный блок управляет временем открытия форсунок.', wrap(s, 244));
  })();

  /* 20. Моторный отсек */
  (function () {
    let s = '';
    s += R(30, 24, 300, 168, { fill: 'none', stroke: '#444', rx: 28 });
    s += R(40, 70, 36, 90, { fill: '#2a1500' }) + Tx(58, 176, 'Радиатор', { 'font-size': 8.5, fill: G });
    s += R(112, 66, 110, 82, { fill: '#161616', stroke: O2, rx: 8 }) + Tx(167, 110, 'Двигатель', { 'font-size': 11, 'font-weight': 700 });
    s += C(145, 82, 6, { fill: O }) + L(190, 70, 190, 92, { stroke: O2, 'stroke-width': 2.6 });
    s += R(88, 30, 50, 28, { fill: '#0e0e0e', stroke: G }) + R(240, 32, 50, 28, { fill: '#2a1500' }) + R(242, 86, 32, 26, { fill: '#162026', stroke: '#6ab0d0' }) + R(150, 150, 44, 24, { fill: '#0e0e0e', stroke: G }) + R(286, 130, 30, 40, { fill: '#2a1500' });
    s += R(236, 118, 34, 24, { fill: '#0e0e0e', stroke: O2 });
    s += Lead(145, 82, 100, 100, 'Маслозаливная', 'end').replace('x="96"', 'x="96"');
    s += Lead(190, 70, 190, 14, 'Щуп масла', 'middle') + Lead(113, 44, 40, 20, 'Воздушный фильтр', 'start') + Lead(290, 46, 330, 18, 'Бачок ОЖ', 'end') + Lead(258, 99, 336, 98, 'Омыватель', 'start');
    s += Lead(252, 130, 336, 126, 'Тормозная ж.', 'start') + Lead(172, 162, 130, 206, 'Аккумулятор', 'middle') + Lead(300, 150, 334, 196, 'Блок предохр.', 'end');
    s += Tx(180, 218, 'Схема условная: расположение узлов у разных автомобилей отличается', { 'font-size': 9, fill: G });
    add('engine-bay', 'Что где под капотом (условная схема)', 'service', 'Найдите на своём автомобиле заливную горловину масла, бачки ОЖ, тормозной жидкости и омывателя, блок предохранителей и аккумулятор.', wrap(s, 226, -30, 450));
  })();

  /* 21. Порядок затяжки колёс */
  (function () {
    let s = '';
    const wheel = function (cx, n, order, label) {
      let r = C(cx, 100, 62, { fill: '#161616', stroke: O2 }) + C(cx, 100, 16, { fill: '#0e0e0e', stroke: G });
      const pos = [];
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; pos.push([cx + 40 * Math.cos(a), 100 + 40 * Math.sin(a)]); }
      order.forEach(function (idx, k) { r += num(pos[idx][0], pos[idx][1], String(k + 1)); });
      for (let k = 0; k < order.length; k++) { const a = pos[order[k]], b = pos[order[(k + 1) % order.length]]; r += L(a[0], a[1], b[0], b[1], { stroke: G, 'stroke-dasharray': '3 3', 'stroke-width': 0.9 }); }
      return r + Tx(cx, 184, label, { 'font-weight': 700, 'font-size': 10.5 });
    };
    s += wheel(90, 4, [0, 2, 1, 3], '4 болта: крест-накрест') + wheel(270, 5, [0, 2, 4, 1, 3], '5 болтов: «звёздочкой»');
    s += Tx(180, 14, 'Порядок затяжки колёсных болтов и гаек', { fill: G, 'font-size': 10 });
    s += Tx(180, 206, 'Затягивайте динамометрическим ключом с моментом из руководства', { 'font-size': 10, fill: O2 }) + Tx(180, 220, 'и перетяните через 50–100 км пробега.', { 'font-size': 10, fill: O2 });
    add('wheel-nut-order', 'Порядок затяжки колёс', 'tires', 'Затяжка по кругу создаёт перекос диска. Только крест-накрест, в два-три приёма.', wrap(s, 230));
  })();

  /* 22. Точки подъёма */
  (function () {
    let s = '';
    s += Poly([[24, 140], [24, 110], [60, 100], [100, 70], [220, 66], [270, 96], [330, 108], [336, 140]], { fill: '#0e0e0e', stroke: '#444' });
    s += R(24, 140, 312, 8, { fill: '#2a2a2a', stroke: G, rx: 2 });
    s += C(86, 142, 22, { fill: '#161616', stroke: O2 }) + C(274, 142, 22, { fill: '#161616', stroke: O2 });
    [[118, 'A'], [242, 'B']].forEach(function (p) { s += Poly([[p[0], 160], [p[0] - 8, 174], [p[0] + 8, 174]], { fill: O, stroke: 'none' }) + L(p[0], 148, p[0], 160, { stroke: O, 'stroke-width': 2 }); });
    s += Tx(118, 190, 'точка подъёма', { 'font-size': 9.5 }) + Tx(242, 190, 'точка подъёма', { 'font-size': 9.5 });
    s += Tx(180, 40, 'Вид сбоку, снизу: пороги между колёсами', { fill: G, 'font-size': 10 });
    s += Tx(180, 208, 'Ищите метки на пороге (треугольник или вырез).', { 'font-size': 9.5, fill: O2 }) + Tx(180, 222, 'Не домкратьте пластиковые накладки, поддон, рычаги.', { 'font-size': 9.5, fill: O2 });
    add('jack-points', 'Точки подъёма автомобиля', 'tires', 'Штатные точки подъёма находятся на порогах, их положение указано в руководстве. После подъёма обязательно ставьте подставки.', wrap(s, 232));
  })();

  /* 23. Турбонаддув */
  (function () {
    let s = '';
    s += R(14, 40, 56, 30, { fill: '#0e0e0e', stroke: G }) + Tx(42, 59, 'Возд. фильтр', { 'font-size': 8.5 });
    s += C(120, 100, 24, { fill: '#2a1500' }) + Tx(120, 104, 'Комп-р', { 'font-size': 8.5 });
    s += C(200, 150, 24, { fill: '#2a1500' }) + Tx(200, 154, 'Турбина', { 'font-size': 8.5 }) + L(140, 112, 184, 138, { stroke: O2, 'stroke-width': 3 });
    s += R(160, 30, 70, 30, { fill: '#162026', stroke: '#6ab0d0' }) + Tx(195, 49, 'Интеркулер', { 'font-size': 9.5 });
    s += R(260, 80, 80, 54, { fill: '#161616', stroke: O2 }) + Tx(300, 111, 'Двигатель', { 'font-size': 11 });
    s += P('M70 55 H120 V76', {}) + P('M144 90 H150 V45 H160', {}) + P('M230 45 H290 V80', {}) + P('M260 120 H224 V150', { stroke: O2, 'stroke-width': 3 }) + P('M200 174 V200 H340', { stroke: O2, 'stroke-width': 3 });
    s += Ar(330, 200, 350, 200, { stroke: O2 });
    s += Tx(296, 168, 'газы крутят турбину', { 'font-size': 9, fill: O2 }) + Tx(180, 218, 'Вестгейт сбрасывает лишнее давление мимо турбины', { 'font-size': 9.5, fill: G });
    s += Tx(180, 14, 'Турбонаддув', { fill: G, 'font-size': 10 });
    add('turbo-scheme', 'Схема турбонаддува', 'engine', 'Выхлопные газы вращают турбину, она крутит компрессор. Сжатый воздух охлаждается в интеркулере и подаётся в двигатель.', wrap(s, 228));
  })();

  /* 24. Узлы автомобиля (обзор) */
  (function () {
    let s = '';
    s += Poly([[22, 150], [22, 112], [70, 100], [110, 66], [230, 62], [276, 96], [338, 108], [340, 150]], { fill: '#0e0e0e', stroke: '#555' });
    s += C(88, 152, 24, { fill: '#161616', stroke: O2 }) + C(272, 152, 24, { fill: '#161616', stroke: O2 });
    s += R(36, 110, 62, 32, { fill: '#2a1500' }) + R(100, 118, 38, 24, { fill: '#3a2000', stroke: O2 }) + L(138, 130, 262, 130, { stroke: O2, 'stroke-width': 3, 'stroke-dasharray': '6 3' });
    s += R(250, 118, 60, 22, { fill: '#162026', stroke: '#6ab0d0' }) + R(176, 140, 60, 8, { fill: '#2a2a2a', stroke: G, rx: 2 });
    s += Lead(66, 112, 36, 74, 'Двигатель', 'start') + Lead(118, 118, 120, 40, 'Коробка', 'middle') + Lead(200, 130, 200, 40, 'Карданный/привод', 'middle') + Lead(280, 118, 320, 74, 'Бак', 'end') + Lead(206, 144, 200, 196, 'Глушитель/выхлоп', 'middle') + Lead(88, 160, 50, 200, 'Тормоза и подвеска', 'start');
    s += Tx(180, 220, 'Основные узлы (условная схема, привод показан задний)', { 'font-size': 9.5, fill: G });
    add('car-overview', 'Основные узлы автомобиля', 'service', 'Обзорная схема помогает понимать названия узлов, когда вы читаете заказ-наряд или описываете проблему мастеру.', wrap(s, 228));
  })();


  /* ---------- Электрика ---------- */
  const gnd = function (x, y) { return L(x, y, x, y + 8, { stroke: G }) + L(x - 9, y + 8, x + 9, y + 8, { stroke: G }) + L(x - 6, y + 12, x + 6, y + 12, { stroke: G }) + L(x - 3, y + 16, x + 3, y + 16, { stroke: G }); };
  const batt = function (x, y) { return R(x, y, 60, 40, { fill: '#161616', stroke: O2, rx: 5 }) + Tx(x + 14, y + 26, '+', { fill: O, 'font-size': 16, 'font-weight': 800 }) + Tx(x + 46, y + 27, '−', { fill: T, 'font-size': 18, 'font-weight': 800 }); };
  const RED = '#ff5a5a';

  /* Реле */
  (function () {
    let s = '';
    s += R(100, 60, 70, 76, { fill: '#161616', stroke: O2, rx: 6 }) + Tx(135, 84, 'катушка', { 'font-size': 9.5, fill: G }) + P('M120 98 l6 -8 l8 16 l8 -16 l8 16 l6 -8', { stroke: O2 });
    s += L(135, 60, 135, 36) + Tx(135, 30, '86', { 'font-weight': 700, fill: O }) + L(135, 136, 135, 158) + Tx(135, 172, '85', { 'font-weight': 700, fill: O });
    s += R(230, 60, 70, 76, { fill: '#161616', stroke: G, rx: 6 }) + Tx(265, 84, 'контакты', { 'font-size': 9.5, fill: G });
    s += L(265, 136, 265, 158) + Tx(265, 172, '30', { 'font-weight': 700, fill: O }) + L(250, 60, 250, 36) + Tx(250, 30, '87', { 'font-weight': 700, fill: O }) + L(282, 60, 282, 36) + Tx(282, 30, '87a', { 'font-weight': 700, fill: G });
    s += P('M265 128 L252 80', { stroke: O2, 'stroke-width': 2.2 });
    s += Tx(70, 108, 'управление', { 'font-size': 10 }) + Tx(70, 122, '(слабый ток)', { 'font-size': 9, fill: G });
    s += Tx(330, 108, 'нагрузка', { 'font-size': 10 }) + Tx(330, 122, '(сильный ток)', { 'font-size': 9, fill: G });
    s += Tx(180, 198, '86 — «+» управления, 85 — масса, 30 — «+» питания (через предохранитель),', { 'font-size': 9.5, fill: O2 }) + Tx(180, 212, '87 — к нагрузке (включается), 87a — размыкается при срабатывании.', { 'font-size': 9.5, fill: O2 });
    add('relay-circuit', 'Реле: распиновка и принцип', 'elec', 'Реле позволяет маломощной цепи (кнопке) включать мощную нагрузку: фары, насос, вентилятор. Метки 85, 86, 30, 87 стандартны для автомобильных реле.', wrap(s, 224));
  })();

  /* Условные обозначения */
  (function () {
    let s = '';
    const cell = function (i, label, draw) { const x = 20 + (i % 4) * 85, y = 24 + Math.floor(i / 4) * 78; return '<g transform="translate(' + x + ',' + y + ')">' + draw + '</g>' + Tx(x + 30, y + 58, label, { 'font-size': 9.5 }); };
    const syms = [
      ['Аккумулятор', L(20, 10, 20, 34) + L(30, 18, 30, 26, { 'stroke-width': 3 }) + L(40, 10, 40, 34) + L(50, 18, 50, 26, { 'stroke-width': 3 }) + L(0, 22, 20, 22) + L(50, 22, 60, 22)],
      ['Масса', L(30, 6, 30, 22) + L(16, 22, 44, 22) + L(21, 29, 39, 29) + L(26, 36, 34, 36)],
      ['Предохранитель', R(10, 14, 40, 16, { fill: 'none' }) + L(10, 22, 50, 22, { 'stroke-width': 1 }) + L(0, 22, 10, 22) + L(50, 22, 60, 22)],
      ['Выключатель', L(0, 30, 16, 30) + C(16, 30, 2.5, { fill: O }) + L(16, 30, 44, 12) + C(46, 30, 2.5, { fill: O }) + L(46, 30, 60, 30)],
      ['Лампа', L(0, 22, 14, 22) + C(30, 22, 16, { fill: 'none' }) + L(19, 11, 41, 33, { stroke: O2 }) + L(41, 11, 19, 33, { stroke: O2 }) + L(46, 22, 60, 22)],
      ['Двигатель (М)', L(0, 22, 12, 22) + C(30, 22, 18, { fill: 'none' }) + Tx(30, 28, 'M', { 'font-size': 16, fill: O, 'font-weight': 800 }) + L(48, 22, 60, 22)],
      ['Резистор', L(0, 22, 12, 22) + R(12, 12, 36, 20, { fill: 'none' }) + L(48, 22, 60, 22)],
      ['Диод', L(0, 22, 18, 22) + Poly([[18, 10], [18, 34], [42, 22]], { fill: 'none' }) + L(42, 10, 42, 34) + L(42, 22, 60, 22)],
      ['Реле', R(8, 8, 18, 28, { fill: 'none' }) + L(34, 8, 34, 36, { stroke: G }) + L(34, 28, 50, 14) + L(34, 36, 60, 36, { stroke: G })],
      ['Разъём', L(0, 22, 14, 22) + P('M14 12 A10 10 0 0 1 14 32') + P('M26 12 A10 10 0 0 0 26 32') + L(26, 22, 40, 22)],
      ['Датчик', L(0, 22, 14, 22) + C(30, 22, 15, { fill: 'none' }) + L(18, 34, 42, 10, { stroke: O2 }) + L(45, 22, 60, 22)],
      ['Соединение проводов', L(0, 22, 60, 22) + L(30, 4, 30, 40) + C(30, 22, 3.4, { fill: O })]
    ];
    syms.forEach(function (x, i) { s += cell(i, x[0], x[1]); });
    s += Tx(180, 14, 'Условные обозначения на электросхемах', { fill: G, 'font-size': 10 });
    add('wiring-symbols', 'Условные обозначения на электросхемах', 'elec', 'Обозначения могут немного отличаться у разных производителей, но базовые символы совпадают.', wrap(s, 266));
  })();

  /* Пуск */
  (function () {
    let s = '';
    s += batt(14, 150) + Tx(44, 208, 'Аккумулятор', { 'font-size': 10 });
    s += R(110, 40, 78, 36, { fill: '#2a1500' }) + Tx(149, 62, 'Замок зажигания', { 'font-size': 9 });
    s += R(214, 40, 56, 36, { fill: '#161616', stroke: O2 }) + Tx(242, 62, 'Реле пуска', { 'font-size': 9 });
    s += R(214, 120, 70, 44, { fill: '#2a1500' }) + Tx(249, 140, 'Втягивающее', { 'font-size': 9 }) + Tx(249, 152, 'реле', { 'font-size': 9 });
    s += C(320, 142, 28, { fill: '#2a1500' }) + Tx(320, 147, 'М', { 'font-size': 16, fill: O, 'font-weight': 800 }) + Tx(320, 190, 'Стартёр', { 'font-size': 10 });
    s += P('M44 150 V110 H214', { stroke: RED, 'stroke-width': 3 }) + Tx(120, 104, '+12 В, толстый кабель', { 'font-size': 9, fill: RED });
    s += P('M44 150 V60 H110', { stroke: RED, 'stroke-width': 1.6 }) + P('M188 58 H214', { stroke: RED, 'stroke-width': 1.6 }) + P('M242 76 V120', { stroke: RED, 'stroke-width': 1.6 }) + Tx(256, 100, '50', { 'font-size': 9, fill: O });
    s += P('M284 142 H292', { 'stroke-width': 3 }) + P('M214 142 H196 V110', { stroke: RED, 'stroke-width': 3 }) + Tx(206, 120, '30', { 'font-size': 9, fill: O });
    s += P('M60 170 H64 V196 H320 V170', { stroke: G, 'stroke-width': 3 }) + gnd(190, 196).replace('y1="196"', 'y1="196"');
    s += Tx(180, 222, 'Слабый ток от замка включает реле пуска,', { 'font-size': 9.5, fill: O2 }) + Tx(180, 236, 'а оно подаёт питание на втягивающее реле стартёра.', { 'font-size': 9.5, fill: O2 });
    add('starter-circuit', 'Схема цепи пуска', 'elec', 'Если стартёр только щёлкает, проверьте клеммы, «массу» и напряжение при пуске; если не реагирует совсем — реле, замок, предохранители.', wrap(s, 246));
  })();

  /* Зарядка */
  (function () {
    let s = '';
    s += R(150, 60, 110, 92, { fill: '#161616', stroke: O2, rx: 8 }) + Tx(205, 92, 'Генератор', { 'font-size': 12, 'font-weight': 700 }) + Tx(205, 112, 'с регулятором', { 'font-size': 9.5, fill: G });
    s += C(205, 134, 11, { fill: 'none', stroke: G }) + Tx(205, 138, '~', { fill: O, 'font-size': 14 });
    s += batt(20, 130) + Tx(50, 188, 'Аккумулятор', { 'font-size': 10 });
    s += R(74, 36, 34, 22, { fill: '#2a1500' }) + Tx(91, 52, 'Лампа', { 'font-size': 8.5 });
    s += P('M80 130 V100 H150', { stroke: RED, 'stroke-width': 3 }) + Tx(112, 94, 'B+', { 'font-size': 9.5, fill: O });
    s += P('M91 58 V70 H150', { stroke: RED, 'stroke-width': 1.6 }) + P('M74 47 H40 V130', { stroke: RED, 'stroke-width': 1.6 });
    s += Tx(112, 66, 'D+/L', { 'font-size': 9.5, fill: O });
    s += P('M80 170 V190 H260 V152', { stroke: G, 'stroke-width': 3 }) + gnd(170, 190);
    s += R(290, 90, 56, 40, { fill: '#2a1500' }) + Tx(318, 106, 'Ремень', { 'font-size': 9 }) + Tx(318, 120, 'привода', { 'font-size': 9 }) + P('M260 110 H290', { stroke: G, 'stroke-dasharray': '4 3' });
    s += Tx(180, 14, 'Цепь зарядки', { fill: G, 'font-size': 10 });
    s += Tx(180, 218, 'Лампа гаснет, когда генератор начинает давать напряжение 13,8–14,7 В', { 'font-size': 9.5, fill: O2 }) + Tx(180, 232, 'Лампа горит при работе: ремень, регулятор, щётки, проводка B+.', { 'font-size': 9.5, fill: G });
    add('charging-circuit', 'Схема цепи зарядки', 'elec', 'Генератор заряжает аккумулятор и питает бортсеть при работающем двигателе; лампа на панели показывает отсутствие зарядки.', wrap(s, 244));
  })();

  /* Фары с реле */
  (function () {
    let s = '';
    s += batt(14, 30) + R(98, 40, 40, 20, { fill: '#2a1500' }) + Tx(118, 54, 'Предохр.', { 'font-size': 8 });
    s += R(168, 36, 56, 52, { fill: '#161616', stroke: O2 }) + Tx(196, 60, 'Реле', { 'font-size': 10, 'font-weight': 700 }) + Tx(196, 76, 'фар', { 'font-size': 9 });
    s += R(168, 140, 56, 30, { fill: '#2a1500' }) + Tx(196, 160, 'Выкл. света', { 'font-size': 8.5 });
    s += C(300, 70, 16, { fill: '#2a1500' }) + L(289, 59, 311, 81, { stroke: O2 }) + L(311, 59, 289, 81, { stroke: O2 }) + Tx(300, 104, 'Фара', { 'font-size': 10 });
    s += P('M74 50 H98', { stroke: RED, 'stroke-width': 3 }) + P('M138 50 H168', { stroke: RED, 'stroke-width': 3 }) + P('M224 62 H284', { stroke: RED, 'stroke-width': 3 }) + Tx(250, 56, '87', { 'font-size': 8.5, fill: O });
    s += P('M196 88 V140', { stroke: RED, 'stroke-width': 1.6 }) + P('M168 160 H110 V80 H44 V70', { stroke: RED, 'stroke-width': 1.6 }) + P('M196 36 V20 H260', { stroke: G, 'stroke-width': 1.6 }) + gnd(260, 20);
    s += P('M316 70 V120', { stroke: G, 'stroke-width': 2 }) + gnd(316, 120);
    s += Tx(180, 206, 'Выключатель включает реле, а мощный ток идёт', { 'font-size': 9.5, fill: O2 }) + Tx(180, 220, 'к фарам по короткому кабелю: контакты не греются.', { 'font-size': 9.5, fill: O2 });
    add('headlight-circuit', 'Схема включения фар через реле', 'elec', 'Если не горят обе фары — проверьте предохранитель и реле; одна лампа — перегорела лампа или обрыв «массы» этой фары.', wrap(s, 232));
  })();

  /* Масса */
  (function () {
    let s = '';
    s += Poly([[24, 150], [24, 112], [70, 100], [110, 66], [230, 62], [276, 96], [338, 108], [340, 150]], { fill: '#0e0e0e', stroke: '#555' });
    s += R(36, 110, 62, 32, { fill: '#2a1500' }) + Tx(67, 130, 'Двигатель', { 'font-size': 9 });
    s += batt(250, 108).replace('height="40"', 'height="34"') + Tx(280, 160, 'АКБ', { 'font-size': 9.5 });
    s += P('M296 116 H316 V106', { stroke: G, 'stroke-width': 3 }) + gnd(316, 106);
    s += P('M98 126 H130 V96', { stroke: G, 'stroke-width': 3 }) + gnd(130, 96);
    s += Lead(130, 104, 120, 40, 'Двигатель → кузов', 'middle') + Lead(316, 114, 300, 40, 'Минус АКБ → кузов', 'middle');
    s += Tx(180, 190, 'Плохая «масса» даёт странные ошибки, слабый стартёр,', { 'font-size': 10, fill: O2 }) + Tx(180, 205, 'тусклый свет и сбои датчиков. Чистите контакты до металла.', { 'font-size': 10, fill: O2 });
    add('ground-points', 'Точки «массы»', 'elec', 'Отрицательный полюс аккумулятора связан с кузовом и двигателем толстыми проводами. Окисление или ослабление этих контактов вызывает «необъяснимые» неисправности.', wrap(s, 214));
  })();

  /* Падение напряжения */
  (function () {
    let s = '';
    s += batt(14, 40) + R(280, 44, 56, 32, { fill: '#2a1500' }) + Tx(308, 64, 'Нагрузка', { 'font-size': 9.5 });
    s += P('M74 52 H150', { stroke: RED, 'stroke-width': 3 }) + P('M210 52 H280', { stroke: RED, 'stroke-width': 3 }) + R(150, 40, 60, 24, { fill: '#161616', stroke: G }) + Tx(180, 56, 'провод', { 'font-size': 9 });
    s += P('M336 60 V110 H44 V80', { stroke: G, 'stroke-width': 3 });
    s += R(130, 118, 100, 52, { fill: '#161616', stroke: O2, rx: 8 }) + Tx(180, 150, '0,2 В', { 'font-size': 20, 'font-weight': 800, fill: O }) + Tx(180, 134, 'вольтметр', { 'font-size': 8.5, fill: G });
    s += P('M150 118 V64', { stroke: O2, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }) + P('M210 118 V64', { stroke: O2, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' });
    s += Tx(180, 196, 'Метод «падения напряжения»: щупы на концах участка цепи под нагрузкой.', { 'font-size': 9.5, fill: O2 }) + Tx(180, 210, 'Падение на проводе или контакте больше ≈ 0,3–0,5 В — плохой контакт.', { 'font-size': 9.5, fill: O2 });
    add('voltage-drop', 'Проверка падения напряжения', 'elec', 'Самый надёжный способ найти плохой контакт: измерьте напряжение между двумя концами провода, клеммы или массы, пока цепь работает.', wrap(s, 222));
  })();


  AH.DIAGRAMS = D;
  AH.diagramById = function (id) { for (let i = 0; i < D.length; i++) if (D[i].id === id) return D[i]; return null; };

  /* ---------- Чертёж конкретного автомобиля ---------- */
  const fm = function (n) { return String(Math.round(n * 1000)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  const dimH = function (x1, x2, y, label) {
    return L(x1, y - 4, x1, y + 4, { stroke: O2, 'stroke-width': 1 }) + L(x2, y - 4, x2, y + 4, { stroke: O2, 'stroke-width': 1 }) + Ar((x1 + x2) / 2, y, x1, y, { stroke: O2, 'stroke-width': 1 }) + Ar((x1 + x2) / 2, y, x2, y, { stroke: O2, 'stroke-width': 1 }) + Tx((x1 + x2) / 2, y - 5, label, { 'font-size': 10, fill: '#fff', 'font-weight': 700 });
  };
  const dimV = function (x, y1, y2, label, side) {
    const t = Tx(x + (side || 1) * 8, (y1 + y2) / 2, label, { 'font-size': 10, fill: '#fff', 'font-weight': 700, 'text-anchor': 'middle', transform: 'rotate(-90 ' + (x + (side || 1) * 8) + ' ' + (y1 + y2) / 2 + ')' });
    return L(x - 4, y1, x + 4, y1, { stroke: O2, 'stroke-width': 1 }) + L(x - 4, y2, x + 4, y2, { stroke: O2, 'stroke-width': 1 }) + Ar(x, (y1 + y2) / 2, x, y1, { stroke: O2, 'stroke-width': 1 }) + Ar(x, (y1 + y2) / 2, x, y2, { stroke: O2, 'stroke-width': 1 }) + t;
  };

  /** SVG-чертёж: вид сбоку, спереди и сверху с габаритами. Размеры — справочные (по каталогу моделей). */
  AH.blueprintSvg = function (car) {
    const opt = AH.carStyleOpts(car), pf = AH.Car3D.profile(opt);
    let s = '<defs><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#1d1d1d" stroke-width="0.6"/></pattern></defs><rect width="360" height="372" fill="url(#grid)"/>';
    // --- вид сбоку
    const sc = 268 / pf.L, ox = 180, gy = 142;
    const X = function (x) { return ox + x * sc; }, Y = function (y) { return gy - y * sc; };
    let top = '', bot = '';
    pf.pts.forEach(function (p, i) { top += (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.top).toFixed(1); });
    for (let i = pf.pts.length - 1; i >= 0; i--) bot += 'L' + X(pf.pts[i].x).toFixed(1) + ' ' + Y(pf.pts[i].bot).toFixed(1);
    s += Tx(180, 14, 'Вид сбоку', { fill: G, 'font-size': 9.5 }) + e('path', { d: top + bot + 'Z', fill: 'rgba(255,122,0,.06)', stroke: O, 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
    let win = '', beltL = '';
    const g0 = pf.glass.ws[0], g1 = pf.glass.bl[1];
    const gp = pf.pts.filter(function (p) { return p.s >= g0 && p.s <= g1; });
    gp.forEach(function (p, i) { win += (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.top - 0.03).toFixed(1); });
    for (let i = gp.length - 1; i >= 0; i--) win += 'L' + X(gp[i].x).toFixed(1) + ' ' + Y(Math.min(gp[i].belt, gp[i].top - 0.04)).toFixed(1);
    s += e('path', { d: win + 'Z', fill: 'rgba(255,255,255,.05)', stroke: O2, 'stroke-width': 1 });
    pf.ax.forEach(function (ax) { s += C(X(ax), Y(pf.wr), pf.wr * sc, { fill: '#0c0c0c', stroke: O }) + C(X(ax), Y(pf.wr), pf.wr * sc * 0.55, { fill: 'none', stroke: O2, 'stroke-width': 1 }) + L(X(ax), Y(pf.wr) - 3, X(ax), Y(pf.wr) + 3, { stroke: O2 }); });
    s += L(24, gy, 336, gy, { stroke: G, 'stroke-width': 0.8 });
    s += dimH(X(pf.L / 2) , X(-pf.L / 2), gy + 22, fm(pf.L) + ' мм') + dimH(X(pf.ax[0]), X(pf.ax[1]), gy + 42, 'база ' + fm(pf.wb) + ' мм');
    s += dimV(X(-pf.L / 2) - 12, Y(pf.H), gy, fm(pf.H), -1);
    s += L(X(pf.ax[0]) - 4, gy + 4, X(pf.ax[0]) + 4, gy + 4, { stroke: 'none' });
    s += Tx(X(0) + 4, gy - pf.clear * sc - 4, '', {});
    // --- вид спереди
    const sc2 = Math.min(120 / pf.W, 100 / pf.H), fx = 100, fy = 330;
    const FX = function (x) { return fx + x * sc2; }, FY = function (y) { return fy - y * sc2; };
    const hw = pf.W / 2, belt = pf.pts[Math.round(pf.pts.length * 0.5)].belt, gw = hw * 0.78;
    s += Tx(fx, 214, 'Вид спереди', { fill: G, 'font-size': 9.5 });
    s += Poly([[FX(-hw), FY(pf.clear + 0.1)], [FX(-hw), FY(belt)], [FX(-gw), FY(belt + 0.04)], [FX(-gw * 0.74), FY(pf.H)], [FX(gw * 0.74), FY(pf.H)], [FX(gw), FY(belt + 0.04)], [FX(hw), FY(belt)], [FX(hw), FY(pf.clear + 0.1)]], { fill: 'rgba(255,122,0,.06)' });
    [-1, 1].forEach(function (sd) { s += R(FX(sd * (hw - 0.12)) - 0.11 * sc2, FY(pf.wr * 2), 0.22 * sc2, pf.wr * 2 * sc2, { fill: '#0c0c0c', stroke: O2, rx: 2 }); });
    s += L(FX(-hw) - 6, fy, FX(hw) + 6, fy, { stroke: G, 'stroke-width': 0.8 });
    s += dimH(FX(-hw), FX(hw), fy + 18, fm(pf.W) + ' мм');
    // --- вид сверху
    const sc3 = 150 / pf.L, tx0 = 250, ty0 = 280;
    const TX = function (x) { return tx0 - x * sc3; }, TY = function (z) { return ty0 + z * sc3; };
    s += Tx(tx0, 214, 'Вид сверху', { fill: G, 'font-size': 9.5 });
    s += R(tx0 - pf.L / 2 * sc3, ty0 - hw * sc3, pf.L * sc3, pf.W * sc3, { fill: 'rgba(255,122,0,.06)', rx: 14 });
    const zs = pf.pts[Math.round(pf.glass.ws[0] * 80)], ze = pf.pts[Math.round(pf.glass.bl[1] * 80)];
    s += L(TX(zs.x), ty0 - hw * sc3 * 0.78, TX(zs.x), ty0 + hw * sc3 * 0.78, { stroke: O2, 'stroke-width': 1 }) + L(TX(ze.x), ty0 - hw * sc3 * 0.78, TX(ze.x), ty0 + hw * sc3 * 0.78, { stroke: O2, 'stroke-width': 1 });
    pf.ax.forEach(function (ax) { [-1, 1].forEach(function (sd) { s += R(tx0 - ax * 0 + (-ax) * sc3 - pf.wr * sc3, ty0 + sd * (hw - 0.14) * sc3 - 0.11 * sc3, pf.wr * 2 * sc3, 0.22 * sc3, { fill: '#0c0c0c', stroke: O2, rx: 2 }); }); });
    s += dimV(tx0 + pf.L / 2 * sc3 + 14, ty0 - hw * sc3, ty0 + hw * sc3, fm(pf.W), 1);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 372" font-family="sans-serif">' + s + '</svg>';
  };

  AH.blueprintSheet = function (car) {
    const U = AH.UI, h = U.h, pf = AH.Car3D.profile(AH.carStyleOpts(car)), catalog = !!AH.dimsFor(car.brand, car.model);
    const kv = function (a, b) { return h('div', { class: 'kv' }, h('span', null, a), h('b', null, b)); };
    U.sheet({
      title: 'Чертёж: ' + car.brand + ' ' + car.model, full: true,
      body: h('div', null, h('div', { class: 'card bp', html: AH.blueprintSvg(car) }),
        h('div', { class: 'card', style: { marginTop: '12px' } }, kv('Длина', fm(pf.L) + ' мм'), kv('Ширина', fm(pf.W) + ' мм'), kv('Высота', fm(pf.H) + ' мм'), kv('Колёсная база', fm(pf.wb) + ' мм'), kv('Диаметр колеса (модель)', fm(pf.wr * 2) + ' мм'), kv('Клиренс (модель)', fm(pf.clear) + ' мм')),
        h('p', { class: 'note' }, catalog ? 'Размеры взяты из каталога моделей и округлены: у разных поколений и комплектаций они отличаются на 1–3%. Контур условный.' : 'Модели нет в каталоге, поэтому показаны типовые размеры выбранного типа кузова.'))
    });
  };
})(window);

/* Пиктограммы контрольных ламп: рисуются как на реальной приборной панели (контур в цвете лампы + свечение). */
(function (g) {
  'use strict';
  const AH = (g.AH = g.AH || {});

  const wrap = function (inner) {
    return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  };
  const P = function (d, extra) { return '<path d="' + d + '"' + (extra ? ' ' + extra : '') + '/>'; };
  const C = function (x, y, r, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + (extra ? ' ' + extra : '') + '/>'; };
  const T = function (x, y, t, size) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="' + (size || 11) + '" fill="currentColor" stroke="none">' + t + '</text>'; };
  const FILL = 'fill="currentColor" stroke="none"';
  const excl = function (x, y1, y2) { return P('M' + x + ' ' + y1 + 'v' + (y2 - y1)) + C(x, y2 + 4.4, 1.3, FILL); };
  const arcsBrake = P('M10.5 13.5a15 15 0 0 0 0 21') + P('M37.5 13.5a15 15 0 0 1 0 21');
  const lamp = function (flip) { return P(flip ? 'M38 12c-8 0-14 5-14 12s6 12 14 12z' : 'M10 12c8 0 14 5 14 12s-6 12-14 12z'); };
  const gearTeeth = P('M24 9v5M24 34v5M9 24h5M34 24h5M13.4 13.4l3.5 3.5M31.1 31.1l3.5 3.5M34.6 13.4l-3.5 3.5M16.9 31.1l-3.5 3.5');
  const person = function () { return C(16, 11, 3.6) + P('M16 17c-3 0-4 2-4 5l2 9h8l3 8') + P('M12 31l-1 8'); };
  const dropAt = function (x, y) { return P('M' + x + ' ' + y + 'c3.6 4.4 3.6 7.4 0 9c-3.6-1.6-3.6-4.6 0-9z'); };

  const I = {
    CHECK: P('M13 20h7v-5h9v5h4l3 3h4v-3h4v13h-4v-3h-4l-4 5H18l-5-5v-3H8v-6h5z'),
    OIL: P('M7 27h5l3 3h13V22h-6l-2-3h-6l-1 3h-4z') + P('M28 27l9-9h6') + P('M38 32c2.2 2.8 2.2 4.6 0 5.6c-2.2-1-2.2-2.8 0-5.6z', FILL) + P('M7 27v8h22l3-5'),
    BAT: P('M7 18h34v20H7z') + P('M12 18v-4h7v4M29 18v-4h7v4') + P('M12 28h7') + P('M29 24.5v7M25.5 28h7'),
    TEMP: P('M17 8h6v20h-6z') + C(20, 33, 6) + P('M23 12h5M23 17h5M23 22h5') + P('M28 30q3-3 6 0t6 0M28 37q3-3 6 0t6 0'),
    BRAKE: C(24, 24, 9.5) + excl(24, 18, 26) + arcsBrake,
    ABS: C(24, 24, 11) + T(24, 28, 'ABS', 9.5) + arcsBrake,
    ESP: P('M14 25l3-7h14l3 7v6H14z') + C(18, 32, 2.4) + C(30, 32, 2.4) + P('M9 41q3.5-3 7 0t7 0t7 0t6 0') + P('M24 9v4M18 11l1.4 3M30 11l-1.4 3'),
    SRS: C(17, 11, 3.6) + P('M17 17c-3 0-4.5 2-4.5 5.5l2 7.5h9') + P('M15 30l-1 9') + C(32, 24, 7.5) + P('M32 20v8M28 24h8'),
    BELT: C(22, 11, 3.8) + P('M22 17c-4 0-6 2-6 6v8h12v-8c0-4-2-6-6-6z') + P('M17 20l12 17M27 22v14') + P('M15 40h18'),
    TPMS: P('M10 24c0-9 6-14 14-14s14 5 14 14v9c0 2-1.5 3.5-3.5 3.5H31l-2-2.5h-10l-2 2.5h-3.5C11.5 36.5 10 35 10 33z') + excl(24, 16, 25),
    DPF: P('M8 14h26v22H8z') + C(15, 21, 1.4, FILL) + C(21, 25, 1.4, FILL) + C(27, 21, 1.4, FILL) + C(15, 30, 1.4, FILL) + C(27, 30, 1.4, FILL) + P('M34 20h8M38 16l4 4-4 4') + P('M34 30h8M38 26l4 4-4 4'),
    GLOW: P('M5 28c0-9 5.5-9 5.5 0s5.5 9 5.5 0 5.5-9 5.5 0 5.5 9 5.5 0 5.5-9 5.5 0 4.5 9 4.5 0'),
    ADBL: P('M11 12h17l5 5v21H11z') + dropAt(22, 21) + P('M33 17h6l3 3v14') + T(22, 41, 'AdBlue', 7),
    EPS: C(22, 25, 13) + C(22, 25, 3, FILL) + P('M9 25h10M25 25h10M22 28v10') + excl(41, 12, 21),
    GEAR: C(24, 24, 9) + gearTeeth + excl(24, 19, 26),
    PADS: C(24, 24, 7) + C(24, 24, 11, 'stroke-dasharray="3 3"') + arcsBrake,
    FUEL: P('M10 40V12a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v28') + P('M8 40h22') + P('M13 15h12v8H13z') + P('M28 17h4l4 4v13a3.2 3.2 0 0 0 6.4 0V19l-4-4'),
    WASH: P('M6 36l6-20h24l6 20z') + P('M15 32l14-11M20 33l12-9') + P('M18 14q6-6 12 0') + P('M22 9v-2M26 10V8M30 9V7'),
    KEY: P('M8 33l3-9h15l3 9z') + C(13, 35, 2.2) + C(24, 35, 2.2) + C(37, 17, 4.5) + P('M37 21.5V37M37 29h4M37 34h3'),
    DOOR: P('M12 8h22a2 2 0 0 1 2 2v28a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z') + P('M36 14l9-4v26l-9-2') + P('M14 14h10v8H14z'),
    BEAM: lamp() + P('M28 14h14M28 20h14M28 26h14M28 32h14'),
    LOW: lamp() + P('M28 14l13 5M28 20l13 5M28 26l13 5M28 32l13 5'),
    FOG: lamp() + P('M28 14l12 4M28 21l12 4M28 28l12 4') + P('M33 11q-3 4.5 0 9t0 9t0 9'),
    REARFOG: lamp(true) + P('M20 14H8M20 20H8M20 26H8M20 32H8') + P('M15 11q-3 4.5 0 9t0 9t0 9'),
    SS: P('M38 24a14 14 0 1 1-4.4-10.2') + P('M35 7v8h-8') + T(24, 29, 'A', 15),
    HOLD: C(24, 24, 10) + T(24, 28, 'A', 12) + arcsBrake,
    ECO: P('M9 38C9 22 20 11 40 10c0 18-8 28-24 28z') + P('M11 37L31 17'),
    OFF: P('M12 26l3-7h14l3 7v6H12z') + C(16, 33, 2.4) + C(28, 33, 2.4) + P('M7 42q3-3 6 0t6 0t6 0') + T(38, 14, 'OFF', 9.5),
    BULB: C(24, 20, 10) + P('M19.5 32h9M20.5 36h7M22 40h4') + excl(24, 14, 21),
    CRUISE: P('M6 34a18 18 0 0 1 36 0') + P('M24 34l9-11') + C(24, 34, 2.2, FILL) + P('M11 28l2.4 1.4M17 21l1.6 2.2M24 18v3M31 21l-1.6 2.2M37 28l-2.4 1.4'),
    SERV: '<g transform="scale(2) translate(0 0)">' + P('M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z', 'stroke-width="1.3"') + '</g>',
    WATER: P('M14 10h20v6H14z') + P('M16 16v14h16V16') + dropAt(24, 20) + P('M10 38q3.5-3 7 0t7 0t7 0t7 0'),
    READY: P('M6 15h36a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V18a3 3 0 0 1 3-3z') + T(24, 28, 'READY', 10),
    HV: P('M7 14h34v22H7z') + P('M13 14v-4h6v4M29 14v-4h6v4') + P('M26 17l-8 11h6l-2 8 9-12h-6z', FILL),
    LANE: P('M11 42L19 8M37 42L29 8') + P('M24 18v4M24 28v4') + P('M20 40h8v-6h-8z'),
    LOCK: C(20, 22, 12) + C(20, 22, 2.6, FILL) + P('M8 22h9M23 22h9M20 25v9') + P('M33 33h10v8H33z') + P('M35.5 33v-3.5a2.5 2.5 0 0 1 5 0V33'),
    COOL: P('M10 12h19v26H10z') + P('M10 24h19') + P('M13 31q2-2 4 0t4 0t4 0') + P('M38 14v15M34 25l4 4 4-4') + P('M38 36h0'),
    TURN: P('M3 24l11-9v6h9v6h-9v6z') + P('M45 24L34 15v6h-9v6h9v6z'),
    HOOD: P('M6 37h36v-7l-5-7H11l-5 7z') + C(13, 38, 2.4) + C(35, 38, 2.4) + P('M11 22L7 9h19l5 13') + excl(40, 8, 16),
    TRUNK: P('M6 37h36v-7l-5-7H11l-5 7z') + C(13, 38, 2.4) + C(35, 38, 2.4) + P('M37 22l4-13H22') + excl(8, 6, 14),
    DEFROST: P('M6 36l7-24h22l7 24z') + P('M17 33q-3-4 0-8t0-8M24 33q-3-4 0-8t0-8M31 33q-3-4 0-8t0-8'),
    AIROFF: C(14, 11, 3.4) + P('M14 17c-3 0-4.5 2-4.5 5.5l2 7.5h9') + C(30, 24, 6.5) + P('M6 6l36 36') + T(36, 41, 'OFF', 8.5),
    COLD: P('M24 6v36M9 15l30 18M9 33l30-18') + P('M20 9l4 4 4-4M20 39l4-4 4 4M7 19l5.5 1.5-1.5 5.5M41 29l-5.5-1.5 1.5-5.5M41 19l-5.5 1.5 1.5 5.5M7 29l5.5-1.5-1.5-5.5')
  };

  /* Дополнительные лампы, которых нет в базовом списке */
  [['LOW', 'Ближний свет', 'Зелёный', 'info', 'Включён ближний свет фар.', 'Включайте в тёмное время и при плохой видимости.'],
    ['REARFOG', 'Задний противотуманный фонарь', 'Жёлтый', 'info', 'Включён задний противотуманный фонарь — очень яркий красный стоп-сигнал.', 'Включайте только при видимости менее 50 м и выключайте при улучшении, чтобы не слепить водителей.'],
    ['TURN', 'Указатели поворота / аварийка', 'Зелёный', 'info', 'Мигает при включённом повороте или аварийной сигнализации. Частое мигание — перегорела лампа поворота.', 'При частом мигании замените лампу в указателе поворота.'],
    ['HOOD', 'Открыт капот', 'Красный', 'warn', 'Капот закрыт не полностью.', 'Остановитесь и плотно закройте капот: на ходу он может открыться.'],
    ['TRUNK', 'Открыта дверь багажника', 'Красный', 'info', 'Крышка багажника закрыта не полностью.', 'Остановитесь и закройте багажник.'],
    ['DEFROST', 'Обогрев стекла', 'Жёлтый', 'info', 'Включён обогрев лобового или заднего стекла.', 'Выключайте после очистки стекла.'],
    ['AIROFF', 'Подушка безопасности пассажира отключена', 'Жёлтый', 'info', 'Фронтальная подушка пассажира отключена, например при установке детского кресла.', 'Не забудьте включить подушку, когда на переднем сиденье едет взрослый.'],
    ['COLD', 'Низкая температура наружного воздуха', 'Синий', 'info', 'Температура на улице около 3 °C и ниже: возможен гололёд.', 'Снизьте скорость и увеличьте дистанцию.']
  ].forEach(function (r) { AH.LIGHTS.push({ sym: r[0], n: r[1], col: r[2], lv: r[3], d: r[4], a: r[5] }); });

  AH.LIGHT_ICONS = I;
  AH.lightColor = function (l) {
    const s = String(l.sym);
    if (s === 'BEAM' || s === 'COLD') return '#4aa3ff';
    if (s === 'LOW' || s === 'FOG' || s === 'TURN' || s === 'SS' || s === 'S/S' || s === 'HOLD' || s === 'READY' || s === 'ECO' || s === 'CRUISE') return '#3dd68c';
    if (s === 'REARFOG') return '#ffb020';
    const c = String(l.col || '');
    if (c.indexOf('Красн') === 0) return '#ff4d4f';
    if (c.indexOf('Жёлт') === 0) return '#ffb020';
    if (c.indexOf('Зел') === 0) return '#3dd68c';
    if (c.indexOf('Син') === 0) return '#4aa3ff';
    return '#ffb020';
  };
  AH.lightKey = function (l) { return l.sym === 'S/S' ? 'SS' : l.sym; };
  /** Элемент-плитка с пиктограммой лампы: цветной контур и свечение на тёмном фоне. */
  AH.lightIcon = function (l, size) {
    const col = AH.lightColor(l), k = AH.lightKey(l), el = document.createElement('div');
    el.className = 'lamp-ic';
    el.style.cssText = 'width:' + size + 'px;height:' + size + 'px;color:' + col + ';--glow:' + col + '55';
    el.innerHTML = I[k] ? wrap(I[k]) : '<span class="lamp-txt">' + l.sym + '</span>';
    return el;
  };
})(window);

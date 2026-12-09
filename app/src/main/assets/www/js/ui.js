/* Мини-библиотека интерфейса: DOM-хелпер, шторки, формы, выбор фото, диаграммы. */
(function (g) {
  'use strict';
  const AH = (g.AH = g.AH || {});

  const svg = function (d, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + d + '</svg>';
  };
  const ICON = {
    home: svg('<path d="M3 13l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6v5h-3v-2H6v2H3z"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>'),
    works: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
    kb: svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/>'),
    money: svg('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1"/>'),
    more: svg('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    back: svg('<path d="M15 5l-7 7 7 7"/>'),
    star: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'),
    edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'),
    car: svg('<path d="M3 13l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6v5h-3v-2H6v2H3z"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>'),
    fuel: svg('<path d="M5 20V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15"/><path d="M4 20h11"/><path d="M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"/><path d="M7 8h5"/>'),
    doc: svg('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
    warn: svg('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.5v.1"/>'),
    chev: svg('<path d="M9 5l7 7-7 7"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    trash: svg('<path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13"/>'),
    cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    list: svg('<path d="M5 6h14M5 12h14M5 18h14"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>')
  };

  function h(tag, props) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        const v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k in el && k !== 'list' && k !== 'form') { try { el[k] = v; } catch (e) { el.setAttribute(k, v); } }
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    const add = function (c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) { c.forEach(add); return; }
      el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
    };
    for (let i = 2; i < arguments.length; i++) add(arguments[i]);
    return el;
  }

  /* ---------- Всплывающее сообщение ---------- */
  let toastTimer = 0;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  AH.toast = toast;

  /* ---------- Шторки ---------- */
  const stack = [];
  function sheet(o) {
    const layer = document.getElementById('layer');
    const back = h('div', { class: 'sheet-back' });
    let closed = false;
    const api = {};
    function close(silent) {
      if (closed) return;
      closed = true;
      const i = stack.indexOf(api);
      if (i >= 0) stack.splice(i, 1);
      back.classList.remove('on'); sh.classList.remove('on');
      setTimeout(function () { back.remove(); sh.remove(); }, 230);
      if (!silent && o.onClose) o.onClose();
    }
    const foot = o.actions && o.actions.length
      ? h('div', { class: 'sheet-foot' }, o.actions.map(function (a) {
        return h('button', { class: 'btn ' + (a.kind || 'primary') + (a.grow === false ? '' : ' grow'), type: 'button', onclick: function () { a.onClick(api); } }, a.label);
      }))
      : null;
    const sh = h('div', { class: 'sheet' + (o.full ? ' full' : '') },
      h('div', { class: 'sheet-head' },
        h('div', { class: 'sheet-title' }, o.title || ''),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Закрыть', onclick: function () { close(); }, html: ICON.x })),
      o.top ? h('div', { class: 'sheet-top' }, o.top) : null,
      h('div', { class: 'sheet-body' }, o.body),
      foot);
    back.addEventListener('click', function () { close(); });
    layer.appendChild(back); layer.appendChild(sh);
    requestAnimationFrame(function () { requestAnimationFrame(function () { back.classList.add('on'); sh.classList.add('on'); }); });
    api.close = close; api.el = sh; api.body = sh.querySelector('.sheet-body');
    stack.push(api);
    return api;
  }
  function closeTop() {
    if (!stack.length) return false;
    stack[stack.length - 1].close();
    return true;
  }
  function confirmBox(text, okLabel, danger) {
    return new Promise(function (res) {
      let done = false;
      const fin = function (v) { if (!done) { done = true; res(v); } };
      sheet({
        title: 'Подтверждение', body: h('p', { class: 'confirm-text' }, text), onClose: function () { fin(false); },
        actions: [
          { label: 'Отмена', kind: 'ghost', onClick: function (s) { s.close(); } },
          { label: okLabel || 'Да', kind: danger ? 'danger' : 'primary', onClick: function (s) { fin(true); s.close(true); } }
        ]
      });
    });
  }

  /* ---------- Поле выбора фото ---------- */
  function photoField(initial, max) {
    const ids = (initial || []).slice(), added = [], removed = [];
    const wrap = h('div', { class: 'photos' });
    function draw() {
      wrap.innerHTML = '';
      ids.forEach(function (id) {
        const img = h('img', { alt: '' });
        AH.Photos.get(id).then(function (d) { if (d) img.src = d; });
        wrap.appendChild(h('div', { class: 'ph' }, img, h('button', {
          class: 'ph-x', type: 'button', 'aria-label': 'Убрать фото', html: ICON.x, onclick: function () {
            ids.splice(ids.indexOf(id), 1);
            if (added.indexOf(id) >= 0) { added.splice(added.indexOf(id), 1); AH.Photos.remove(id); } else removed.push(id);
            draw();
          }
        })));
      });
      if (!max || ids.length < max) {
        wrap.appendChild(h('button', {
          class: 'ph add', type: 'button', onclick: function () {
            AH.Photos.pick(!max || max > 1).then(function (arr) {
              Promise.all(arr.map(function (d) {
                if (max && ids.length >= max) return null;
                const id = AH.uid();
                return AH.Photos.put(id, d).then(function () { ids.push(id); added.push(id); }).catch(function () { toast('Не удалось сохранить фото: нет места'); });
              })).then(draw);
            });
          }
        }, h('span', { html: ICON.plus }), h('small', null, 'Фото')));
      }
    }
    draw();
    return {
      el: wrap, ids: function () { return ids.slice(); },
      commit: function () { removed.forEach(function (id) { AH.Photos.remove(id); }); removed.length = 0; added.length = 0; },
      rollback: function () { added.forEach(function (id) { AH.Photos.remove(id); }); }
    };
  }

  /* ---------- Подсказки при вводе (datalist в Android WebView не работает, поэтому свой список) ---------- */
  function autocomplete(input, getItems, onPick) {
    const box = h('div', { class: 'ac' }), list = h('div', { class: 'ac-list' });
    let picking = false;
    const hide = function () { list.classList.remove('on'); };
    const show = function () {
      const items = getItems(input.value) || [];
      list.innerHTML = '';
      const exact = items.length === 1 && items[0].text.toLowerCase() === input.value.trim().toLowerCase();
      if (!items.length || exact) { hide(); return; }
      items.forEach(function (it) {
        list.appendChild(h('button', {
          type: 'button', class: 'ac-it',
          onmousedown: function (e) { e.preventDefault(); },
          onclick: function () {
            picking = true; input.value = it.text;
            input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
            picking = false; hide();
            if (onPick) onPick(it, input);
          }
        }, h('span', null, it.text), it.hint ? h('small', null, it.hint) : null));
      });
      list.classList.add('on');
      if (list.scrollIntoView) list.scrollIntoView({ block: 'nearest' });
    };
    input.addEventListener('input', function () { if (!picking) show(); });
    input.addEventListener('focus', show);
    input.addEventListener('blur', function () { setTimeout(hide, 250); });
    box.appendChild(input); box.appendChild(list);
    return box;
  }
  /** Готовый источник подсказок из списка строк. */
  function suggestFrom(arr, hints) {
    return function (q) {
      q = String(q || '').trim().toLowerCase();
      return arr.filter(function (t) { return t && (!q || t.toLowerCase().indexOf(q) >= 0); }).slice(0, 6).map(function (t) { return { text: t, hint: hints && hints[t] || '' }; });
    };
  }

  /* ---------- Форма по описанию полей ---------- */
  function form(fields, init) {
    init = init || {};
    const el = h('div', { class: 'form' }), refs = {}, getters = {}, photoFields = [];
    fields.forEach(function (f) {
      const v = init[f.k] != null ? init[f.k] : f.def != null ? f.def : '';
      let ctrl, box = null;
      if (f.type === 'select') {
        ctrl = h('select', null, f.opts.map(function (o) {
          const val = o.v !== undefined ? o.v : o, nm = o.n !== undefined ? o.n : o;
          return h('option', { value: val, selected: String(val) === String(v) }, nm);
        }));
        getters[f.k] = function () { return ctrl.value; };
      } else if (f.type === 'textarea') {
        ctrl = h('textarea', { rows: f.rows || 3, placeholder: f.ph || '' });
        ctrl.value = v;
        getters[f.k] = function () { return ctrl.value.trim(); };
      } else if (f.type === 'photos') {
        const pf = photoField(Array.isArray(v) ? v : v ? [v] : [], f.max);
        photoFields.push(pf);
        ctrl = pf.el;
        getters[f.k] = function () { return f.max === 1 ? (pf.ids()[0] || '') : pf.ids(); };
      } else {
        ctrl = h('input', { type: f.type === 'date' ? 'date' : 'text', placeholder: f.ph || '', autocomplete: 'off', autocapitalize: f.cap || 'sentences' });
        if (f.type === 'num' || f.type === 'int') ctrl.setAttribute('inputmode', f.type === 'int' ? 'numeric' : 'decimal');
        ctrl.value = v === 0 && f.blank0 ? '' : v;
        if (f.ac) { box = autocomplete(ctrl, f.ac, f.onPick); }
        getters[f.k] = function () {
          const s = ctrl.value.trim();
          return f.type === 'num' || f.type === 'int' ? (s === '' ? '' : AH.num(s)) : s;
        };
      }
      refs[f.k] = ctrl;
      el.appendChild(h('label', { class: 'fld' + (f.half ? ' half' : ''), 'data-k': f.k },
        h('span', { class: 'lbl' }, f.label + (f.req ? ' *' : '')), box || ctrl, f.hint ? h('span', { class: 'hint' }, f.hint) : null));
    });
    return {
      el: el, refs: refs,
      values: function () { const o = {}; Object.keys(getters).forEach(function (k) { o[k] = getters[k](); }); return o; },
      /** Возвращает подписи незаполненных обязательных полей. */
      missing: function () {
        const vals = this.values();
        return fields.filter(function (f) { return f.req && (vals[f.k] === '' || vals[f.k] == null); }).map(function (f) { return f.label; });
      },
      commit: function () { photoFields.forEach(function (p) { p.commit(); }); },
      rollback: function () { photoFields.forEach(function (p) { p.rollback(); }); }
    };
  }

  /* ---------- Переключатели ---------- */
  function seg(options, value, onChange) {
    const el = h('div', { class: 'seg' });
    options.forEach(function (o) {
      el.appendChild(h('button', { type: 'button', class: o.v === value ? 'on' : '', onclick: function () { if (o.v !== value) onChange(o.v); } }, o.n));
    });
    return el;
  }
  function chips(options, value, onChange) {
    const el = h('div', { class: 'chips' });
    options.forEach(function (o) {
      el.appendChild(h('button', { type: 'button', class: 'chip' + (o.v === value ? ' on' : ''), onclick: function () { onChange(o.v); } }, o.n));
    });
    return el;
  }

  /* ---------- Диаграммы ---------- */
  function barChart(items, fmt) {
    const max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
    const w = 320, hgt = 150, bw = w / items.length;
    let s = '<svg viewBox="0 0 ' + w + ' ' + (hgt + 26) + '" class="chart" role="img" aria-label="Расходы по месяцам">';
    items.forEach(function (it, i) {
      const bh = Math.max(it.value > 0 ? 3 : 0, (it.value / max) * (hgt - 22)), x = i * bw + bw * 0.2, y = hgt - bh;
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.6).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="5" fill="' + (i === items.length - 1 ? '#ff7a00' : '#7a3b00') + '"/>';
      if (it.value > 0) s += '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + Math.max(12, y - 5).toFixed(1) + '" text-anchor="middle" fill="#cfcfcf" font-size="10">' + fmt(it.value) + '</text>';
      s += '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (hgt + 16) + '" text-anchor="middle" fill="#8d8d8d" font-size="11">' + it.label + '</text>';
    });
    return h('div', { html: s + '</svg>' });
  }
  function hbars(items, fmt) {
    const max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
    return h('div', { class: 'hbars' }, items.map(function (it) {
      return h('div', { class: 'hb' },
        h('div', { class: 'hb-top' }, h('span', null, it.label), h('b', null, fmt(it.value))),
        h('div', { class: 'hb-track' }, h('i', { style: { width: Math.max(2, it.value / max * 100) + '%' } })));
    }));
  }

  /** Линейный график значений [{label, v}] с пунктиром среднего. */
  function lineChart(pts, fmt) {
    const w = 320, hh = 130, pad = 22;
    const vals = pts.map(function (p) { return p.v; });
    const mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), span = Math.max(mx - mn, 0.5);
    const lo = mn - span * 0.25, hi = mx + span * 0.25;
    const X = function (i) { return pad + i * (w - pad * 2) / Math.max(1, pts.length - 1); };
    const Y = function (v) { return hh - 16 - (v - lo) / (hi - lo) * (hh - 36); };
    const avg = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    let d = '', area = '';
    pts.forEach(function (p, i) { d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1); });
    area = d + 'L' + X(pts.length - 1).toFixed(1) + ' ' + (hh - 16) + 'L' + X(0).toFixed(1) + ' ' + (hh - 16) + 'Z';
    let s = '<svg viewBox="0 0 ' + w + ' ' + (hh + 6) + '" class="chart"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a00" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></linearGradient></defs>';
    s += '<path d="' + area + '" fill="url(#lg)"/><line x1="' + pad + '" x2="' + (w - pad) + '" y1="' + Y(avg).toFixed(1) + '" y2="' + Y(avg).toFixed(1) + '" stroke="#555" stroke-dasharray="4 4"/>';
    s += '<path d="' + d + '" fill="none" stroke="#ff7a00" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
    pts.forEach(function (p, i) {
      s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3.4" fill="#000" stroke="#ff9a3d" stroke-width="2"/>';
      if (pts.length <= 8 || i === pts.length - 1 || i === 0) s += '<text x="' + X(i).toFixed(1) + '" y="' + (Y(p.v) - 8).toFixed(1) + '" text-anchor="middle" fill="#cfcfcf" font-size="10">' + fmt(p.v) + '</text>';
    });
    s += '<text x="' + pad + '" y="' + (hh + 4) + '" fill="#8d8d8d" font-size="10">' + pts[0].label + '</text><text x="' + (w - pad) + '" y="' + (hh + 4) + '" text-anchor="end" fill="#8d8d8d" font-size="10">' + pts[pts.length - 1].label + '</text></svg>';
    return h('div', { html: s });
  }
  /** Круговая шкала (270°): value 0..1. */
  function gauge(value, centerText, caption) {
    const R = 46, C = 60, a0 = 135, a1 = 405;
    const pt = function (deg) { const r = deg * Math.PI / 180; return [C + R * Math.cos(r), C + R * Math.sin(r)]; };
    const arc = function (from, to) {
      const p = pt(from), q = pt(to);
      return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'A' + R + ' ' + R + ' 0 ' + (to - from > 180 ? 1 : 0) + ' 1 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    };
    const end = a0 + (a1 - a0) * Math.max(0.001, Math.min(1, value || 0));
    let s = '<svg viewBox="0 0 120 120" class="gauge-svg"><path d="' + arc(a0, a1) + '" fill="none" stroke="#262626" stroke-width="9" stroke-linecap="round"/>';
    if (value != null) s += '<path d="' + arc(a0, end) + '" fill="none" stroke="#ff7a00" stroke-width="9" stroke-linecap="round" style="filter:drop-shadow(0 0 5px rgba(255,122,0,.6))"/>';
    s += '<text x="60" y="64" text-anchor="middle" fill="#fff" font-size="24" font-weight="800">' + centerText + '</text><text x="60" y="80" text-anchor="middle" fill="#8d8d8d" font-size="8.5">' + caption + '</text></svg>';
    return h('div', { html: s });
  }

  AH.UI = { autocomplete: autocomplete, suggestFrom: suggestFrom, lineChart: lineChart, gauge: gauge, hasSheet: function () { return stack.length > 0; }, h: h, ICON: ICON, toast: toast, sheet: sheet, closeTop: closeTop, confirm: confirmBox, form: form, photoField: photoField, seg: seg, chips: chips, barChart: barChart, hbars: hbars };
})(window);

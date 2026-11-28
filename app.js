/* =========================================================
   끄적다꾸 v2 — app.js
   ========================================================= */
(function () {
  'use strict';

  var K = window.KD;
  var S = window.KDSheet;
  var WEEK = S.WEEK;
  var LS = 'kkujek.diary.v2';
  var LS_OLD = 'kkujek.diary.v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function $k(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayKey() { return $k(new Date()); }
  function parse(k) { var p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function nowTime() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function addDays(k, n) { var d = parse(k); d.setDate(d.getDate() + n); return $k(d); }

  /* =========================================================
     저장소
     ========================================================= */
  function blank() {
    return {
      body: '', mood: 'happy', theme: 'dakku', density: 'normal', paper: 'grid',
      font: '', weather: '', autoDraw: true, avatar: 'bob', recStyle: 'receipt',
      records: [], manual: [], stamp: '', reroll: 0, updatedAt: 0
    };
  }

  var MOOD_FROM_EMOJI = { '😆': 'excited', '🥰': 'happy', '😊': 'happy', '🙂': 'calm', '😴': 'tired', '🥲': 'blue', '😤': 'angry', '😍': 'excited' };
  var TONE_IDS = ['coffee', 'bus', 'laptop', 'rice', 'cake', 'running', 'dumbbell', 'moon'];

  function normRecord(r) {
    if (!r) return null;
    return {
      id: r.id || uid(),
      tone: TONE_IDS.indexOf(r.tone) >= 0 ? r.tone : 'star',
      label: String(r.label || '기록').slice(0, 40),
      time: String(r.time || '')
    };
  }

  function normalizeDay(raw) {
    var d = blank();
    if (!raw || typeof raw !== 'object') return d;

    if (Array.isArray(raw.records)) {
      d.records = raw.records.map(normRecord).filter(Boolean);
    }
    if (Array.isArray(raw.entries) && !d.records.length) {
      // v1 한 줄 기록 -> 오늘 기록 + 본문
      d.body = raw.entries.map(function (e) { return String(e.text || ''); }).filter(Boolean).join('\n');
      d.records = raw.entries.map(function (e) {
        var st = (e.stickers && e.stickers[0]) || '';
        return normRecord({
          id: e.id, tone: TONE_IDS.indexOf(st) >= 0 ? st : 'star',
          label: e.text, time: e.time
        });
      }).filter(Boolean);
      var last = raw.entries[raw.entries.length - 1];
      if (last && last.mood) d.mood = MOOD_FROM_EMOJI[last.mood] || 'happy';
    }
    if (typeof raw.body === 'string' && raw.body) d.body = raw.body;
    if (raw.mood) d.mood = raw.mood;
    if (raw.theme && S.THEMES[raw.theme]) d.theme = raw.theme;
    if (raw.density) d.density = raw.density;
    if (raw.paper) d.paper = raw.paper;
    if (raw.font) d.font = raw.font;
    if (raw.weather) d.weather = raw.weather;
    if (raw.autoDraw === false) d.autoDraw = false;
    if (raw.avatar) d.avatar = raw.avatar;
    if (raw.recStyle) d.recStyle = raw.recStyle;
    if (raw.stamp) d.stamp = raw.stamp;
    if (raw.reroll) d.reroll = raw.reroll;
    if (raw.updatedAt) d.updatedAt = raw.updatedAt;
    if (Array.isArray(raw.manual)) d.manual = raw.manual;
    if (!d.body && raw.text) d.body = String(raw.text);
    return d;
  }

  var store = { version: 2, days: {} };

  function loadStore() {
    var raw = null;
    try { raw = localStorage.getItem(LS); } catch (e) { }
    if (raw) {
      try {
        var p = JSON.parse(raw);
        if (p && p.days) {
          Object.keys(p.days).forEach(function (k) { store.days[k] = normalizeDay(p.days[k]); });
          return;
        }
      } catch (e) { console.warn('v2 저장을 읽지 못했어', e); }
    }
    // v1 이전
    try {
      var old = localStorage.getItem(LS_OLD);
      if (old) {
        var q = JSON.parse(old);
        if (q && q.days) {
          Object.keys(q.days).forEach(function (k) { store.days[k] = normalizeDay(q.days[k]); });
          saveStore();
        }
      }
    } catch (e) { console.warn('v1 저장을 읽지 못했어', e); }
  }

  var saveTimer = null;
  function saveStore(now) {
    if (now) {
      try { localStorage.setItem(LS, JSON.stringify({ version: 2, days: store.days })); } catch (e) { toast('저장 공간이 부족해요'); }
      return;
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { saveStore(true); }, 180);
  }

  function getDay(k) {
    if (!store.days[k]) store.days[k] = blank();
    return store.days[k];
  }
  function hasContent(d) {
    return !!(d && ((d.body && d.body.trim()) || (d.records && d.records.length)));
  }
  function touch(d) { d.updatedAt = Date.now(); saveStore(); }

  /* =========================================================
     UI 상태
     ========================================================= */
  var ui = {
    tab: 'day',
    date: todayKey(),
    week: (function () { var d = new Date(); d.setDate(d.getDate() - d.getDay()); return $k(d); })(),
    month: todayKey().slice(0, 7),
    readOnlyPanel: false
  };

  var toastTimer = null, toastUndo = null;
  function toast(msg, undo) {
    var el = $('#toast');
    el.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = msg;
    el.appendChild(span);
    toastUndo = undo || null;
    if (undo) {
      var b = document.createElement('button');
      b.className = 'undo';
      b.textContent = '되돌리기';
      b.addEventListener('click', function () {
        try { undo(); } catch (e) { }
        el.classList.remove('on');
      });
      el.appendChild(b);
    }
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, undo ? 3600 : 1900);
  }

  /* =========================================================
     헤더
     ========================================================= */
  function renderHeader() {
    var dMain = $('#dMain'), dSub = $('#dSub');
    if (ui.tab === 'day') {
      var d = parse(ui.date);
      dMain.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
      var isToday = ui.date === todayKey();
      dSub.textContent = WEEK[d.getDay()] + '요일 · ' + (isToday ? '오늘' : '오늘로');
    } else if (ui.tab === 'week') {
      var s = parse(ui.week), e = parse(addDays(ui.week, 6));
      dMain.textContent = (s.getMonth() + 1) + '월 ' + s.getDate() + '일 – ' + (e.getMonth() + 1) + '월 ' + e.getDate() + '일';
      dSub.textContent = '한 주 모아보기';
    } else if (ui.tab === 'month') {
      var y = Number(ui.month.slice(0, 4)), m = Number(ui.month.slice(5, 7));
      dMain.textContent = y + '년 ' + m + '월';
      dSub.textContent = '달력으로 보기';
    } else {
      dMain.textContent = '끄적다꾸 책';
      dSub.textContent = '지금까지 쓴 일기';
    }
  }

  function shift(dir) {
    if (ui.tab === 'day') ui.date = addDays(ui.date, dir);
    else if (ui.tab === 'week') ui.week = addDays(ui.week, dir * 7);
    else if (ui.tab === 'month') {
      var y = Number(ui.month.slice(0, 4)), m = Number(ui.month.slice(5, 7)) - 1 + dir;
      var d = new Date(y, m, 1);
      ui.month = d.getFullYear() + '-' + pad2(d.getMonth() + 1);
    }
    render();
  }

  /* =========================================================
     하루 뷰
     ========================================================= */
  function daySkeleton() {
    $('#v-day').innerHTML =
      '<div class="sheethost" id="sheetHost"></div>' +
      '<div class="widget" id="recWidget">' +
      '  <div class="widget-head">' +
      '    <div class="widget-title">오늘 기록 <span class="n" id="recCount">0</span></div>' +
      '    <button class="widget-style" id="btnRecStyle">영수증 ▾</button>' +
      '  </div>' +
      '  <div class="rec-grid" id="recGrid"></div>' +
      '  <div class="rec-custom">' +
      '    <input id="recInput" type="text" maxlength="24" placeholder="직접 입력해서 한 줄 톡" enterkeyhint="done" aria-label="오늘 기록 직접 입력">' +
      '    <button id="recAdd" aria-label="기록 추가">+</button>' +
      '  </div>' +
      '  <div class="rec-list" id="recList"></div>' +
      '</div>';
    buildRecGrid();
  }

  function buildRecGrid() {
    var grid = $('#recGrid');
    if (!grid) return;
    grid.innerHTML = K.TONES.map(function (t) {
      return '<button class="rec-btn" data-tone="' + t.id + '" aria-label="' + t.label + ' 기록">' +
        K.svg(t.icon, 30) + '<span class="lbl">' + t.label + '</span><span class="plus">+</span></button>';
    }).join('');
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tone]');
      if (!b) return;
      addRecord(b.getAttribute('data-tone'));
    });
  }

  function mountSheet(layout, host) {
    host.innerHTML = '';
    var outer = document.createElement('div');
    outer.className = 'sheet-outer';
    var inner = document.createElement('div');
    inner.className = 'sheet-inner';
    var sheet = S.renderDOM(layout);
    inner.appendChild(sheet);
    outer.appendChild(inner);
    host.appendChild(outer);
    fit(outer, inner, layout);
    outer._fit = function () { fit(outer, inner, layout); };
    return sheet;
  }
  function fit(outer, inner, layout) {
    var w = outer.clientWidth || 340;
    var s = w / layout.W;
    inner.style.transform = 'scale(' + s + ')';
    outer.style.height = Math.round(layout.H * s) + 'px';
  }

  function renderDay() {
    var day = getDay(ui.date);
    var layout = S.build(day, ui.date);
    mountSheet(layout, $('#sheetHost'));

    // 기록 위젯
    var list = $('#recList');
    $('#recCount').textContent = day.records.length;
    $('#btnRecStyle').textContent = ({ receipt: '영수증', row: '가로 줄기', column: '세로 줄기', memo: '메모 목록' }[day.recStyle] || '영수증') + ' ▾';
    list.innerHTML = '';
    if (!day.records.length) {
      list.innerHTML = '<span class="rec-empty">위 버튼을 누르면 지금 시각과 함께 한 줄이 쌓여요</span>';
    } else {
      day.records.forEach(function (r) {
        var chip = document.createElement('span');
        chip.className = 'rec-chip';
        chip.innerHTML = '<span class="t">' + esc(r.time || '') + '</span>' + K.svg(r.tone, 15) +
          '<span class="l"></span><button class="x" aria-label="지우기">✕</button>';
        chip.querySelector('.l').textContent = r.label;
        chip.querySelector('.x').addEventListener('click', function () { removeRecord(r.id); });
        list.appendChild(chip);
      });
    }
    // 하단 툴바 표시
    $('#toolbar').style.display = 'block';
  }

  function addRecord(tone, label) {
    var day = getDay(ui.date);
    var toneObj = K.TONES.filter(function (t) { return t.id === tone; })[0];
    var rec = {
      id: uid(), tone: tone || 'star',
      label: label || (toneObj ? toneObj.label : '기록'),
      time: nowTime()
    };
    day.records.push(rec);
    touch(day);
    renderDay();
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { } }
    toast(rec.time + ' ' + rec.label + ' 기록했어', function () {
      var d2 = getDay(ui.date);
      d2.records = d2.records.filter(function (x) { return x.id !== rec.id; });
      touch(d2); renderDay();
    });
  }

  function removeRecord(id) {
    var day = getDay(ui.date);
    var rec = day.records.filter(function (x) { return x.id === id; })[0];
    day.records = day.records.filter(function (x) { return x.id !== id; });
    touch(day);
    renderDay();
    if (rec) toast('기록을 지웠어', function () {
      var d2 = getDay(ui.date);
      d2.records.push(rec);
      d2.records.sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); });
      touch(d2); renderDay();
    });
  }

  /* =========================================================
     주 뷰
     ========================================================= */
  function excerpt(d, n) {
    var t = (d.body || '').replace(/\s+/g, ' ').trim();
    if (!t && d.records.length) t = d.records.map(function (r) { return r.label; }).join(' · ');
    if (t.length > n) t = t.slice(0, n) + '…';
    return t;
  }

  function dayIcons(d) {
    var ids = [];
    if (d.autoDraw !== false) ids = K.match(d.body, 3);
    if (!ids.length) ids = d.records.slice(0, 3).map(function (r) { return r.tone; }).filter(function (t) { return t && t !== 'star'; });
    if (!ids.length) ids = ['star'];
    return ids.slice(0, 3);
  }

  function renderWeek() {
    var host = $('#v-week');
    var start = ui.week;
    var days = [];
    for (var i = 0; i < 7; i++) days.push(addDays(start, i));
    var filled = days.filter(function (k) { return hasContent(store.days[k]); });
    var recs = 0;
    filled.forEach(function (k) { recs += (store.days[k].records || []).length; });

    var html = '<div class="summary"><div><div class="s-main">' + filled.length + '일 기록했어</div>' +
      '<div class="s-sub">이번 주 ' + days[0].slice(5).replace('-', '.') + ' – ' + days[6].slice(5).replace('-', '.') + '</div></div>' +
      '<div class="s-badge">오늘 기록 ' + recs + '개</div></div>';
    html += '<div class="week-grid">';
    days.forEach(function (k) {
      var d = store.days[k] || blank();
      var dd = parse(k);
      var has = hasContent(d);
      var isToday = k === todayKey();
      var cls = 'dcard th-' + (has ? d.theme : 'dakku') + (isToday ? ' today' : '');
      html += '<button class="' + cls + '" data-day="' + k + '">' +
        (has ? '<span class="dc-tape"></span>' : '') +
        '<div class="dc-top"><span class="dc-day">' + WEEK[dd.getDay()] + '요일</span>' +
        '<span class="dc-mood">' + (has ? S.moodOf(d.mood).e : '') + '</span></div>' +
        '<div class="dc-date">' + (dd.getMonth() + 1) + '/' + dd.getDate() + '</div>' +
        '<div class="dc-body' + (has ? '' : ' dim') + '">' + (has ? esc(excerpt(d, 44)) : '아직 비어 있어') + '</div>' +
        '<div class="dc-foot"><span class="dc-icons">' + (has ? dayIcons(d).map(function (id) { return K.svg(id, 17); }).join('') : '') + '</span>' +
        '<span class="dc-n">' + (d.records ? d.records.length + '개' : '') + '</span></div>' +
        '</button>';
    });
    html += '</div>';
    host.innerHTML = html;
  }

  /* =========================================================
     달 뷰
     ========================================================= */
  function renderMonth() {
    var host = $('#v-month');
    var y = Number(ui.month.slice(0, 4)), m = Number(ui.month.slice(5, 7));
    var first = new Date(y, m - 1, 1);
    var startDow = first.getDay();
    var last = new Date(y, m, 0).getDate();
    var written = 0, recs = 0;
    for (var dd = 1; dd <= last; dd++) {
      var k0 = y + '-' + pad2(m) + '-' + pad2(dd);
      if (hasContent(store.days[k0])) { written++; recs += (store.days[k0].records || []).length; }
    }

    var html = '<div class="summary"><div><div class="s-main">' + written + '일 적었어</div>' +
      '<div class="s-sub">' + y + '년 ' + m + '월 · 기록 ' + recs + '개</div></div>' +
      '<div class="s-badge">' + (written ? '이번 달도 잘하고 있어' : '이번 달은 아직') + '</div></div>';

    html += '<div class="month-head"><span class="m">' + y + '. ' + pad2(m) + '</span>' +
      '<div style="display:flex;gap:6px"><button class="nav" data-mnav="-1" aria-label="이전 달">‹</button>' +
      '<button class="nav" data-mnav="1" aria-label="다음 달">›</button></div></div>';

    html += '<div class="month-grid">';
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (w, i) {
      html += '<div class="m-dow' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + w + '</div>';
    });
    for (var v = 0; v < startDow; v++) html += '<div class="m-cell void"></div>';
    for (var day = 1; day <= last; day++) {
      var k = y + '-' + pad2(m) + '-' + pad2(day);
      var d = store.days[k];
      var dow = new Date(y, m - 1, day).getDay();
      var cls = ['m-cell'];
      if (dow === 0) cls.push('sun');
      if (dow === 6) cls.push('sat');
      if (k === todayKey()) cls.push('today');
      if (hasContent(d)) cls.push('has');
      var icons = '';
      if (hasContent(d)) {
        icons = '<span class="em">' + S.moodOf(d.mood).e + '</span>' +
          '<span class="mk">' + dayIcons(d).slice(0, 2).map(function (id) { return K.svg(id, 15); }).join('') + '</span>';
      }
      html += '<button class="' + cls.join(' ') + '" data-day="' + k + '">' +
        '<span class="n">' + day + '</span>' + icons +
        (hasContent(d) ? '<span class="dot-line"></span>' : '') + '</button>';
    }
    html += '</div>';
    html += '<p class="m-legend">날짜를 누르면 그날 일기가 열려요<br>스티커·기분은 자동으로 붙어요</p>';
    host.innerHTML = html;
  }

  /* =========================================================
     책 뷰
     ========================================================= */
  function renderBook() {
    var host = $('#v-book');
    var keys = Object.keys(store.days).filter(function (k) { return hasContent(store.days[k]); }).sort().reverse();
    if (!keys.length) {
      host.innerHTML = '<div class="empty-book">' + K.svg('book', 74) +
        '<p>아직 책이 비어 있어</p><span>하루 탭에서 첫 줄을 끄적이면 한 장씩 쌓여요</span></div>';
      return;
    }
    var totalRecs = 0;
    keys.forEach(function (k) { totalRecs += store.days[k].records.length; });
    var thisMonth = todayKey().slice(0, 7);
    var monthCount = keys.filter(function (k) { return k.slice(0, 7) === thisMonth; }).length;

    var html = '<div class="book-cover">' +
      '<div class="bc-doodle">' + K.svg('book', 62) + '</div>' +
      '<div class="bc-k">MY KKUJEK BOOK</div>' +
      '<div class="bc-t">끄적다꾸</div>' +
      '<div class="bc-s">끄적이면 다꾸가 되는 하루</div>' +
      '<div class="bc-stats">' +
      '<div class="bc-stat"><b>' + keys.length + '</b><span>쓴 날</span></div>' +
      '<div class="bc-stat"><b>' + totalRecs + '</b><span>오늘 기록</span></div>' +
      '<div class="bc-stat"><b>' + monthCount + '</b><span>이번 달</span></div>' +
      '</div></div>';

    var lastM = '';
    keys.forEach(function (k) {
      var d = store.days[k];
      var dd = parse(k);
      var mkey = k.slice(0, 7);
      if (mkey !== lastM) {
        lastM = mkey;
        html += '<div class="book-month"><span class="bm-line"></span>' +
          '<span class="bm-t">' + dd.getFullYear() + ' / ' + pad2(dd.getMonth() + 1) + '</span>' +
          '<span class="bm-line"></span></div>';
      }
      html += '<button class="bcard th-' + d.theme + '" data-day="' + k + '">' +
        '<span class="b-side"></span>' +
        '<div class="b-head"><span class="b-date">' + dd.getDate() + '</span>' +
        '<span class="b-dow">' + WEEK[dd.getDay()] + '요일</span>' +
        '<span class="b-mood">' + S.moodOf(d.mood).e + '</span>' +
        '<span class="b-theme">' + S.THEMES[d.theme].name + '</span></div>' +
        '<div class="b-text">' + esc(excerpt(d, 76)) + '</div>' +
        '<div class="b-foot">' + dayIcons(d).map(function (id) { return K.svg(id, 18); }).join('') +
        '<span class="b-n">' + d.records.length + '개 기록</span></div>' +
        '</button>';
    });
    host.innerHTML = html;
  }

  /* =========================================================
     렌더
     ========================================================= */
  function render() {
    renderHeader();
    $all('#segs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === ui.tab); });
    $all('.view').forEach(function (v) { v.classList.remove('on'); });
    var view = $('#v-' + ui.tab);
    if (view) view.classList.add('on');
    $('#toolbar').style.display = ui.tab === 'day' ? 'block' : 'none';
    if (ui.tab === 'day') renderDay();
    else if (ui.tab === 'week') renderWeek();
    else if (ui.tab === 'month') renderMonth();
    else renderBook();
  }

  /* =========================================================
     패널
     ========================================================= */
  function openPanel(html, cls) {
    var p = $('#panel');
    p.className = 'panel' + (cls ? ' ' + cls : '');
    p.innerHTML = '<div class="grabber"></div>' + html;
    $('#panelWrap').classList.add('on');
    document.body.style.overflow = 'hidden';
    p.scrollTop = 0;
    return p;
  }
  var onPanelClose = null;
  function closePanel() {
    $('#panelWrap').classList.remove('on');
    document.body.style.overflow = '';
    $('#panel').innerHTML = '';
    if (onPanelClose) {
      var f = onPanelClose;
      onPanelClose = null;
      try { f(); } catch (e) { }
    }
  }
  $('#panelWrap').addEventListener('click', function (e) {
    if (e.target === $('#panelWrap')) closePanel();
    var x = e.target.closest('[data-x]');
    if (x) closePanel();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePanel();
  });

  function panelHead(title) {
    return '<div class="panel-head"><span class="panel-title">' + title + '</span>' +
      '<button class="panel-close" data-x aria-label="닫기">✕</button></div>';
  }

  /* ---------- 꾸미기 (느낌) ---------- */
  function miniSheet(day, key, themeId) {
    var d2 = {};
    Object.keys(day).forEach(function (k) { d2[k] = day[k]; });
    d2.theme = themeId;
    var L = S.build(d2, key);
    return S.renderDOM(L);
  }

  function openFeel() {
    var day = getDay(ui.date);
    var html = panelHead('꾸미기') +
      '<div class="deco-preview" id="decoPv"><div class="pv" id="decoPvInner"></div></div>' +
      '<div class="reroll-row">' +
      '  <button class="btn ghost" id="btnReroll">다시 꾸미기</button>' +
      '  <button class="btn dark" data-x>완료</button>' +
      '</div>' +
      '<div class="sec-label"><b>느낌</b><span>다섯 가지 분위기</span></div>' +
      '<div class="theme-row" id="themeRow"></div>' +
      '<div class="sec-label"><b>얼마나</b><span>장식의 양</span></div>' +
      '<div class="chips" id="densityRow"></div>' +
      '<div class="toggle-row"><div><div class="tl-main">자동그림</div>' +
      '<div class="tl-sub">글 속 낱말을 읽고 손그림을 붙여요</div></div>' +
      '<div class="switch' + (day.autoDraw !== false ? ' on' : '') + '" id="swAuto" role="switch" aria-checked="' + (day.autoDraw !== false) + '"></div></div>' +
      '<div class="sec-label"><b>작은 인물</b><span>폴라로이드</span></div>' +
      '<div class="avatar-row" id="avatarRow"></div>';

    openPanel(html);
    drawFeel();

    $('#btnReroll').addEventListener('click', function () {
      var d = getDay(ui.date);
      d.reroll = (d.reroll || 0) + 1;
      touch(d);
      renderDay();
      drawFeel(true);
      if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) { } }
    });
  }

  function drawFeel(rebuildThumbs) {
    var day = getDay(ui.date);

    // 미리보기
    var pv = $('#decoPvInner');
    if (pv) {
      pv.innerHTML = '';
      var L = S.build(day, ui.date);
      var sheet = S.renderDOM(L);
      pv.appendChild(sheet);
      var box = $('#decoPv').clientWidth || 320;
      var s = Math.min(1, (box * 0.62) / L.W);
      pv.style.transform = 'scale(' + s + ')';
      sheet.style.boxShadow = '0 8px 22px -14px rgba(74,63,53,.8)';
    }

    // 느낌 카드
    var row = $('#themeRow');
    if (row && (rebuildThumbs || !row.children.length)) {
      row.innerHTML = Object.keys(S.THEMES).map(function (id) {
        return '<button class="theme-card' + (id === day.theme ? ' on' : '') + '" data-theme="' + id + '">' +
          '<span class="th-img"><span class="mini" data-mini="' + id + '"></span></span>' +
          '<span class="th-name">' + S.THEMES[id].name + '</span><span class="th-dot"></span></button>';
      }).join('');
      $all('[data-mini]', row).forEach(function (slot) {
        var id = slot.getAttribute('data-mini');
        var sh = miniSheet(day, ui.date, id);
        slot.appendChild(sh);
        var w = (slot.parentNode && slot.parentNode.clientWidth) || 56;
        sh.style.transformOrigin = 'top left';
        sh.style.transform = 'scale(' + (w / 360) + ')';
      });
      row.onclick = function (e) {
        var b = e.target.closest('[data-theme]');
        if (!b) return;
        var d = getDay(ui.date);
        d.theme = b.getAttribute('data-theme');
        if (!d.font) d.font = '';
        touch(d);
        $all('.theme-card', row).forEach(function (c) { c.classList.toggle('on', c === b); });
        renderDay();
        drawFeel(false);
      };
    } else if (row) {
      $all('.theme-card', row).forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-theme') === day.theme); });
    }

    // 얼마나
    var dens = $('#densityRow');
    var levels = [['none', '없음'], ['clean', '깔끔'], ['normal', '적당히'], ['rich', '화려하게']];
    dens.innerHTML = levels.map(function (l) {
      return '<button class="chip' + (day.density === l[0] ? ' on' : '') + '" data-d="' + l[0] + '">' + l[1] + '</button>';
    }).join('');
    dens.onclick = function (e) {
      var b = e.target.closest('[data-d]');
      if (!b) return;
      var d = getDay(ui.date);
      d.density = b.getAttribute('data-d');
      touch(d);
      $all('.chip', dens).forEach(function (c) { c.classList.toggle('on', c === b); });
      renderDay();
      drawFeel(false);
    };

    // 자동그림
    var sw = $('#swAuto');
    if (sw) sw.onclick = function () {
      var d = getDay(ui.date);
      d.autoDraw = d.autoDraw === false;
      touch(d);
      sw.classList.toggle('on', d.autoDraw !== false);
      sw.setAttribute('aria-checked', d.autoDraw !== false);
      renderDay();
      drawFeel(false);
    };

    // 작은 인물
    var ar = $('#avatarRow');
    ar.innerHTML = Object.keys(K.AVATARS).map(function (id) {
      return '<button class="avatar-btn' + (day.avatar === id ? ' on' : '') + '" data-av="' + id + '">' +
        K.avatarSvg(id, 60) + '<span>' + K.AVATARS[id].label + '</span></button>';
    }).join('');
    ar.onclick = function (e) {
      var b = e.target.closest('[data-av]');
      if (!b) return;
      var d = getDay(ui.date);
      d.avatar = b.getAttribute('data-av');
      touch(d);
      $all('.avatar-btn', ar).forEach(function (c) { c.classList.toggle('on', c === b); });
      renderDay();
      drawFeel(false);
    };
  }

  /* ---------- 오늘 기록 모양 ---------- */
  function openShape() {
    var day = getDay(ui.date);
    var opts = [
      ['receipt', '영수증', '찢어진 종이에 시간과 기록을 차곡차곡'],
      ['row', '가로 줄기', '점선을 따라 옆으로 길게'],
      ['column', '세로 줄기', '세로로 쭉, 시간순으로'],
      ['memo', '메모 목록', '포스트잇에 줄줄이']
    ];
    var html = panelHead('오늘 기록 모양') +
      '<div class="menu-list" id="shapeList">' +
      opts.map(function (o) {
        return '<button class="menu-item' + (day.recStyle === o[0] ? ' on' : '') + '" data-s="' + o[0] + '">' +
          '<span class="mi-ic">' + (o[0] === 'receipt' ? '🧾' : o[0] === 'row' ? '↔' : o[0] === 'column' ? '↕' : '📝') + '</span>' +
          '<span><span class="mi-t">' + o[1] + '</span>' +
          '<div class="mi-s">' + o[2] + '</div></span></button>';
      }).join('') + '</div>' +
      '<p class="panel-note">일기 한 장 아래에 ' + (day.records.length ? day.records.length + '개의 기록이' : '기록이') + ' 붙어요. 기록은 위 버튼으로 언제든 추가할 수 있어.</p>';

    openPanel(html);
    $('#shapeList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]');
      if (!b) return;
      var d = getDay(ui.date);
      d.recStyle = b.getAttribute('data-s');
      touch(d);
      closePanel();
      renderDay();
      toast('모양을 바꿨어');
    });
  }

  /* ---------- 종이 ---------- */
  function openPaper() {
    var day = getDay(ui.date);
    var opts = [['grid', '모눈'], ['dot', '도트'], ['plain', '무지'], ['kraft', '크라프트']];
    var html = panelHead('종이') +
      '<div class="chips" id="paperRow" style="gap:8px">' +
      opts.map(function (o) {
        return '<button class="chip' + (day.paper === o[0] ? ' on' : '') + '" data-p="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="panel-note">종이 질감만 바꿔도 같은 하루가 다른 분위기로 보여요. (몽글·빈티지 느낌은 원래 종이를 써요)</p>';

    openPanel(html);
    $('#paperRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b) return;
      var d = getDay(ui.date);
      d.paper = b.getAttribute('data-p');
      touch(d);
      $all('.chip', $('#paperRow')).forEach(function (c) { c.classList.toggle('on', c === b); });
      renderDay();
    });
  }

  /* ---------- 글씨 ---------- */
  function openFont() {
    var day = getDay(ui.date);
    var opts = [['hand', '손글씨', 'Gaegu'], ['pen', '펜글씨', 'Nanum Pen'], ['round', '둥근글씨', 'Jua'], ['serif', '명조', 'Gowun Batang']];
    var html = panelHead('글씨') +
      '<div class="chips" id="fontRow" style="gap:8px">' +
      opts.map(function (o) {
        return '<button class="chip' + ((day.font || 'hand') === o[0] ? ' on' : '') + '" data-f="' + o[0] + '" style="font-family:' +
          (o[0] === 'serif' ? "'Gowun Batang', serif" : o[0] === 'pen' ? "'Nanum Pen Script', cursive" : o[0] === 'round' ? "'Jua', sans-serif" : "'Gaegu', cursive") +
          ';font-size:14px">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="panel-note">일기 본문 글씨만 바꿔요. 느낌마다 어울리는 기본 글씨가 따로 있어요.</p>';

    openPanel(html);
    $('#fontRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]');
      if (!b) return;
      var d = getDay(ui.date);
      d.font = b.getAttribute('data-f');
      touch(d);
      $all('.chip', $('#fontRow')).forEach(function (c) { c.classList.toggle('on', c === b); });
      renderDay();
    });
  }

  /* ---------- 스티커 ---------- */
  function openSticker() {
    var ids = Object.keys(K.DOODLES);
    var html = panelHead('스티커 붙이기') +
      '<div class="pick-grid" id="stGrid">' +
      ids.map(function (id) { return '<button class="pick" data-st="' + id + '" aria-label="' + K.DOODLES[id].label + '">' + K.svg(id, 44) + '</button>'; }).join('') +
      '</div>' +
      '<p class="panel-note">누르면 일기 한 장에 붙어요. 붙인 스티커는 끌어서 옮기고, 길게 누르면 지울 수 있어.</p>';

    openPanel(html);
    $('#stGrid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-st]');
      if (!b) return;
      var d = getDay(ui.date);
      var id = b.getAttribute('data-st');
      var n = d.manual.length;
      d.manual.push({
        kind: 'sticker', id: id,
        x: 14,
        y: 132 + (n % 4) * 46,
        size: 38,
        rot: Math.round(Math.random() * 20 - 10)
      });
      touch(d);
      closePanel();
      renderDay();
      toast(K.DOODLES[id].label + ' 붙였어');
    });
  }

  /* ---------- 도장 ---------- */
  function openStamp() {
    var texts = ['생존 완료!', '오늘도 수고', '참 잘했어요', 'DONE', '최고!', '해냈다!'];
    var html = panelHead('도장') +
      '<div class="stamp-grid" id="stRow">' +
      texts.map(function (t) { return '<button class="stamp-pick" data-sp="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') +
      '</div><p class="panel-note">한 장에 도장 하나. 다시 누르면 바뀌어요.</p>';
    openPanel(html);
    $('#stRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-sp]');
      if (!b) return;
      var d = getDay(ui.date);
      d.stamp = b.getAttribute('data-sp');
      touch(d);
      closePanel();
      renderDay();
      toast('도장을 찍었어');
    });
  }

  /* ---------- 테이프 ---------- */
  function openTape() {
    var tapes = [
      ['#F3C3C3', 'dot'], ['#CDDCEF', 'dot'], ['#CFE3D4', 'stripe'],
      ['#F6D8A8', 'stripe'], ['#E4D3EA', 'dot'], ['#FBE28E', 'plain']
    ];
    var html = panelHead('테이프') +
      '<div class="tape-grid" id="tpRow">' +
      tapes.map(function (t, i) {
        var style = 'background:' + t[0] + ';';
        if (t[1] === 'dot') style += 'background-image:radial-gradient(rgba(255,255,255,.8) 1.6px,transparent 1.8px);background-size:8px 8px;';
        if (t[1] === 'stripe') style += 'background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.55) 0 4px,transparent 4px 9px);';
        return '<button class="tape-pick" data-tp="' + i + '" style="' + style + '" aria-label="테이프"></button>';
      }).join('') + '</div><p class="panel-note">누르면 위쪽에 테이프가 붙어요. 끌어서 옮길 수 있어.</p>';
    openPanel(html);
    $('#tpRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tp]');
      if (!b) return;
      var t = tapes[Number(b.getAttribute('data-tp'))];
      var d = getDay(ui.date);
      d.manual.push({ kind: 'tape', x: 16 + Math.round(Math.random() * 240), y: 80 + Math.round(Math.random() * 120), w: 62, h: 18, rot: Math.round(Math.random() * 20 - 10), fill: t[0], pattern: t[1] });
      touch(d);
      closePanel();
      renderDay();
      toast('테이프를 붙였어');
    });
  }

  /* ---------- 오늘 날씨 자동 채우기 (기기 위치 → Open-Meteo) ----------
     좌표는 기기에서 받아 그때만 쓰고 어디에도 저장하지 않아요.
     날씨 결과만 1시간 sessionStorage에 두어 매번 위치를 묻지 않게 합니다. */
  var WX_CACHE = 'kkujek.weather.v1';
  var WX_LABEL = { sun: '맑음', cloud: '흐림', rain: '비' };

  function wxFromCode(code) {
    if (code == null || isNaN(code)) return '';
    code = Number(code);
    if (code <= 1) return 'sun';                                              // 0~1 맑음
    if (code === 2 || code === 3 || code === 45 || code === 48) return 'cloud'; // 흐림·안개
    if (code >= 51 && code <= 67) return 'rain';                              // 이슬비·비
    if (code >= 71 && code <= 77) return 'cloud';                             // 눈
    if (code >= 80 && code <= 86) return 'rain';                              // 소나기
    if (code >= 95) return 'rain';                                            // 뇌우
    return 'cloud';
  }

  function readWxCache() {
    try {
      var c = JSON.parse(sessionStorage.getItem(WX_CACHE) || 'null');
      if (c && c.wx && c.t && (Date.now() - c.t) < 3600 * 1000) return c.wx;
    } catch (e) { }
    return '';
  }

  function writeWxCache(wx) {
    try { sessionStorage.setItem(WX_CACHE, JSON.stringify({ t: Date.now(), wx: wx })); } catch (e) { }
  }

  function applyWx(wrow, wx) {
    var btn = $all('.mood-btn', wrow).filter(function (b) { return b.getAttribute('data-wx') === wx; })[0];
    if (!btn) return false;
    $all('.mood-btn', wrow).forEach(function (b) { b.classList.toggle('on', b === btn); });
    return true;
  }

  function autoWeather(wrow, userPicked) {
    var cached = readWxCache();
    if (cached) { applyWx(wrow, cached); return; }
    if (!navigator.geolocation || !window.fetch) return;
    navigator.geolocation.getCurrentPosition(function (pos) {
      var c = pos.coords;
      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + c.latitude.toFixed(2) +
        '&longitude=' + c.longitude.toFixed(2) + '&current=weather_code&timezone=auto';
      fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var wx = wxFromCode(j && j.current ? j.current.weather_code : null);
        if (!wx) return;
        writeWxCache(wx);
        var box = document.getElementById('wWeather');
        if (!box || box !== wrow) return;              // 창을 닫었으면 그대로 둔다
        if (userPicked && userPicked()) return;         // 직접 골랐으면 건드리지 않는다
        if (applyWx(box, wx)) toast('기기 날씨로 ' + WX_LABEL[wx] + ' 채웠어');
      }).catch(function () { });
    }, function () { /* 권한 거부·시간 초과·오프라인은 조용히 무시 */ },
      { timeout: 8000, maximumAge: 30 * 60 * 1000 });
  }

  /* ---------- 쓰기 ---------- */
  function openWrite() {
    var day = getDay(ui.date);
    var dd = parse(ui.date);
    var themeFont = ({ dakku: 'Gaegu', draw: 'Gaegu', mag: 'Gowun Batang', mong: 'Gaegu', vintage: 'Nanum Gothic Coding' })[day.theme] || 'Gaegu';
    var fmap = { hand: 'Gaegu', pen: 'Nanum Pen Script', round: 'Jua', serif: 'Gowun Batang', mono: 'Nanum Gothic Coding' };
    if (day.font && fmap[day.font]) themeFont = fmap[day.font];

    var html = '<div class="write-head">' +
      '<span class="write-date">' + (dd.getMonth() + 1) + '월 ' + dd.getDate() + '일 ' + WEEK[dd.getDay()] + '요일</span>' +
      '<button class="panel-close" data-x aria-label="닫기">✕</button></div>' +
      '<div class="write-moods" id="wMoods"></div>' +
      '<div class="write-moods" id="wWeather"></div>' +
      '<textarea class="write-area" id="wArea" placeholder="오늘은 어땠어?&#10;한 줄만 끄적여도 좋아." style="font-family:\'' + themeFont + '\', Gaegu, sans-serif"></textarea>' +
      '<div class="write-tools"><span class="write-count" id="wCount">0자</span>' +
      '<button class="mic-btn" id="wMic" type="button" aria-pressed="false">🎤 말로 쓰기</button>' +
      '<span class="write-count wt-hint">줄바꿈은 메모 구분</span></div>' +
      '<div class="write-sug" id="wSug"></div>' +
      '<div class="write-actions">' +
      '<button class="btn ghost" data-x>취소</button>' +
      '<button class="btn butter" id="wDone">완료</button></div>';

    openPanel(html, 'write-panel');

    var moods = $('#wMoods');
    moods.innerHTML = S.MOODS.map(function (m) {
      return '<button class="mood-btn' + (day.mood === m.id ? ' on' : '') + '" data-m="' + m.id + '"><span class="e">' + m.e + '</span>' + m.label + '</button>';
    }).join('');
    moods.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]');
      if (!b) return;
      $all('.mood-btn', moods).forEach(function (c) { c.classList.toggle('on', c === b); });
    });

    var wrow = $('#wWeather');
    var wTouched = false;
    var wopts = [['', '날씨 그냥'], ['sun', '☀️ 맑음'], ['cloud', '☁️ 흐림'], ['rain', '☂️ 비']];
    wrow.innerHTML = wopts.map(function (w) {
      return '<button class="mood-btn' + ((day.weather || '') === w[0] ? ' on' : '') + '" data-wx="' + w[0] + '">' + w[1] + '</button>';
    }).join('');
    wrow.addEventListener('click', function (e) {
      var b = e.target.closest('[data-wx]');
      if (!b) return;
      wTouched = true;
      $all('.mood-btn', wrow).forEach(function (c) { c.classList.toggle('on', c === b); });
    });

    // 오늘 일기이고 아직 날씨를 안 골랐으면 기기 위치의 지금 날씨를 조용히 채워 둔다
    if (ui.date === todayKey() && !day.weather) autoWeather(wrow, function () { return wTouched; });

    var sugWords = [
      ['커피', 'coffee'], ['문센', 'culture'], ['트리', 'tree'], ['풍선', 'balloon'],
      ['사진', 'camera'], ['분유', 'bottle'], ['아기', 'baby'], ['버스', 'bus'],
      ['자전거', 'bike'], ['화분', 'plant'], ['알람', 'alarm'], ['빨래', 'laundry'],
      ['청소', 'broom'], ['찌개', 'pot'], ['김밥', 'kimbap'], ['와인', 'wine'],
      ['약', 'pill'], ['동전', 'coin'], ['등산', 'mountain'], ['쿠키', 'cookie'],
      ['운동', 'dumbbell'], ['러닝', 'running'], ['노트북', 'laptop'], ['책', 'book']
    ];
    var sug = $('#wSug');
    var area = $('#wArea');
    area.value = day.body || '';

    /* 글에 들어간 낱말로 지금 잡히는 손그림을 #wSug 맨 앞에 노란 강조로 바로 보여준다 */
    var lastSig = null;
    function paintSug() {
      var hit = K.match(area.value, 6);
      var sig = hit.join(',');
      var keep = sug.scrollLeft;
      var rest = sugWords.filter(function (w) { return hit.indexOf(w[1]) === -1; });
      sug.innerHTML =
        (hit.length ? '<span class="sug-lead">지금 붙는 그림</span>' : '') +
        hit.map(function (id) {
          return '<button class="sug on" data-hit="' + id + '" aria-pressed="true">' +
            '<b class="sug-ck" aria-hidden="true">✓</b>' + K.svg(id, 16) + K.DOODLES[id].label + '</button>';
        }).join('') +
        rest.map(function (w) {
          return '<button class="sug" data-w="' + w[0] + '">' + K.svg(w[1], 16) + w[0] + '</button>';
        }).join('');
      sug.classList.toggle('has-hit', hit.length > 0);
      sug.scrollLeft = sig === lastSig ? keep : 0;
      lastSig = sig;
    }

    var count = $('#wCount');
    function upd() { count.textContent = area.value.replace(/\s/g, '').length + '자'; }
    area.addEventListener('input', function () { upd(); paintSug(); });
    upd();
    paintSug();

    /* ---------- 말로 쓰기 (Web Speech API) ---------- */
    var micBtn = $('#wMic');
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var rec = null, listening = false;
    function micIdle(text) {
      listening = false;
      if (micBtn) {
        micBtn.classList.remove('on');
        micBtn.setAttribute('aria-pressed', 'false');
        micBtn.textContent = '🎤 말로 쓰기';
      }
      if (text) toast(text);
    }
    function stopMic() {
      if (rec) { try { rec.stop(); } catch (e) { } }
      micIdle();
    }
    onPanelClose = stopMic;   /* 창을 닫으면 마이크도 바로 끈다 */

    micBtn.addEventListener('click', function () {
      if (listening) { stopMic(); return; }
      if (!SR) {
        toast('이 브라우저에서는 키보드 마이크 버튼을 눌러 말씀해 주세요');
        return;
      }
      try { rec = new SR(); } catch (e) {
        toast('이 브라우저에서는 키보드 마이크 버튼을 눌러 말씀해 주세요');
        return;
      }
      rec.lang = 'ko-KR';
      rec.continuous = true;
      rec.interimResults = true;

      var base = '', finals = '';

      rec.onstart = function () {
        listening = true;
        base = area.value;
        finals = '';
        micBtn.classList.add('on');
        micBtn.setAttribute('aria-pressed', 'true');
        micBtn.textContent = '🔴 듣는 중…';
      };
      rec.onresult = function (e) {
        var interim = '';
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var txt = e.results[i][0].transcript;
          if (e.results[i].isFinal) finals += ' ' + txt;
          else interim += txt;
        }
        var head = base && !/\s$/.test(base) ? base + ' ' : base;
        area.value = (head + finals + interim).replace(/^\s+/, '');
        upd();
        paintSug();   /* 말하는 순간에도 손그림이 바로 잡힌다 */
      };
      rec.onerror = function (e) {
        var code = e && e.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') micIdle('마이크를 허용하면 말로 쓸 수 있어요');
        else if (code === 'no-speech') micIdle('잘 안 들렸어. 다시 눌러 말해줄래?');
        else if (code === 'aborted') micIdle();
        else micIdle('이 브라우저에서는 키보드 마이크 버튼을 눌러 말씀해 주세요');
        rec = null;
      };
      rec.onend = function () {
        micIdle();
        rec = null;
        try {
          area.focus();
          var len = area.value.length;
          area.setSelectionRange(len, len);
        } catch (e) { }
      };
      try { rec.start(); } catch (e) {
        micIdle('이 브라우저에서는 키보드 마이크 버튼을 눌러 말씀해 주세요');
        rec = null;
      }
    });

    sug.addEventListener('click', function (e) {
      var hitBtn = e.target.closest('[data-hit]');
      if (hitBtn) {
        // 이미 글에서 잡힌 손그림 — 단어를 또 넣지 않고 지금 붙어 있는 상태만 다시 보여줘요
        var hid = hitBtn.getAttribute('data-hit');
        hitBtn.classList.remove('pop');
        void hitBtn.offsetWidth;
        hitBtn.classList.add('pop');
        toast(K.DOODLES[hid].label + ' 손그림이 붙어 있어');
        return;
      }
      var b = e.target.closest('[data-w]');
      if (!b) return;
      var w = b.getAttribute('data-w');
      var pos = area.selectionStart == null ? area.value.length : area.selectionStart;
      var before = area.value.slice(0, pos), after = area.value.slice(pos);
      var add = (before && !/\s$/.test(before) ? ' ' : '') + w + ' ';
      area.value = before + add + after;
      area.focus();
      var np = (before + add).length;
      area.setSelectionRange(np, np);
      upd();
      paintSug();
    });

    setTimeout(function () {
      area.focus();
      var len = area.value.length;
      try { area.setSelectionRange(len, len); } catch (e) { }
    }, 220);

    $('#wDone').addEventListener('click', function () {
      var d = getDay(ui.date);
      d.body = area.value.replace(/\n{3,}/g, '\n\n');
      var on = $('.mood-btn.on', moods);
      if (on) d.mood = on.getAttribute('data-m');
      var wx = $('#wWeather .mood-btn.on');
      d.weather = wx ? wx.getAttribute('data-wx') : '';
      touch(d);
      closePanel();
      renderDay();
      toast(d.body.trim() ? '한 장 남겼어' : '비워 두었어');
    });
  }

  /* ---------- 공유 ---------- */
  function openShare() {
    var day = getDay(ui.date);
    var html = panelHead('공유 · 이미지 저장') +
      '<div class="share-preview" id="sharePv"><span class="share-loading">일기 한 장을 그리고 있어…</span></div>' +
      '<div class="write-actions" style="margin-top:12px">' +
      '<button class="btn ghost" id="shSave" disabled>PNG 저장</button>' +
      '<button class="btn dark" id="shShare" disabled>공유하기</button></div>' +
      '<p class="panel-note">오늘 기록까지 한 장에 담겨요. 저장한 이미지는 사진 앱이나 파일에 들어가요.</p>';
    openPanel(html);

    var layout = S.build(day, ui.date);
    S.drawSheet(layout, 2.4, { margin: true }).then(function (cv) {
      var url = cv.toDataURL('image/png');
      var pv = $('#sharePv');
      if (!pv) return;
      pv.innerHTML = '';
      var img = new Image();
      img.src = url;
      img.alt = '끄적다꾸 일기 미리보기';
      pv.appendChild(img);
      var name = '끄적다꾸_' + ui.date + '.png';
      var saveBtn = $('#shSave'), shareBtn = $('#shShare');
      saveBtn.disabled = false; shareBtn.disabled = false;
      saveBtn.addEventListener('click', function () { downloadURL(url, name); toast('이미지를 저장했어'); });
      shareBtn.addEventListener('click', function () {
        cv.toBlob(function (blob) {
          if (!blob) { downloadURL(url, name); return; }
          var file = null;
          try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { }
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: '끄적다꾸', text: '오늘의 끄적다꾸' }).catch(function () { });
          } else {
            downloadURL(url, name);
            toast('이미지로 저장했어');
          }
        }, 'image/png');
      });
    }).catch(function (err) {
      console.warn(err);
      var pv = $('#sharePv');
      if (pv) pv.innerHTML = '<span class="share-loading">이미지를 만들지 못했어. 다시 시도해줘.</span>';
    });
  }

  function downloadURL(url, name) {
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  /* ---------- 메뉴 ---------- */
  function openMenu() {
    var html = panelHead('더보기') +
      '<div class="menu-list">' +
      '<button class="menu-item" id="mExport"><span class="mi-ic">💾</span><span><span class="mi-t">백업 파일 저장</span><div class="mi-s">기록을 JSON 파일로 내려받아요</div></span></button>' +
      '<button class="menu-item" id="mImport"><span class="mi-ic">📂</span><span><span class="mi-t">백업 불러오기</span><div class="mi-s">다른 기기 기록을 합쳐요</div></span></button>' +
      '<button class="menu-item" id="mGuide"><span class="mi-ic">📔</span><span><span class="mi-t">끄적다꾸 사용법</span><div class="mi-s">한 장에 담기는 것들</div></span></button>' +
      '<button class="menu-item danger" id="mReset"><span class="mi-ic">🧹</span><span><span class="mi-t">모두 지우기</span><div class="mi-s">이 기기의 기록을 전부 지워요</div></span></button>' +
      '</div>' +
      '<p class="panel-note">기록은 이 기기 브라우저에만 저장돼요. 앱을 지우거나 브라우저 데이터를 비우면 사라지니 가끔 백업해두면 마음이 편해요. 홈 화면에 추가하면 앱처럼 열려요.</p>';

    openPanel(html);

    $('#mExport').addEventListener('click', function () {
      var payload = { app: 'kkujek', version: 2, exportedAt: new Date().toISOString(), days: store.days };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      downloadURL(url, '끄적다꾸_백업_' + todayKey() + '.json');
      setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
      toast('백업 파일을 저장했어');
    });
    $('#mImport').addEventListener('click', function () { $('#fileInput').click(); });
    $('#mReset').addEventListener('click', function () {
      if (!confirm('이 기기의 끄적다꾸 기록을 모두 지울까요? 되돌릴 수 없어요.')) return;
      if (!confirm('정말요? 백업하지 않은 기록은 사라져요.')) return;
      store.days = {};
      saveStore(true);
      closePanel();
      render();
      toast('기록을 모두 지웠어');
    });
    $('#mGuide').addEventListener('click', function () {
      closePanel();
      setTimeout(function () {
        openPanel(panelHead('끄적다꾸 사용법') +
          '<div class="menu-list">' +
          '<div class="menu-item"><span class="mi-ic">✏️</span><span><span class="mi-t">쓰기</span><div class="mi-s">일기 본문을 쓰고 기분을 골라요. 🎤 말로 쓰기로 말해서 채울 수도 있어요. 완료를 누르면 한 장이 돼요.</div></span></div>' +
          '<div class="menu-item"><span class="mi-ic">✨</span><span><span class="mi-t">느낌</span><div class="mi-s">다꾸·그림일기·매거진·몽글·빈티지 다섯 가지. 얼마나 장식할지도 고를 수 있어요.</div></span></div>' +
          '<div class="menu-item"><span class="mi-ic">🧾</span><span><span class="mi-t">오늘 기록</span><div class="mi-s">버튼을 누르면 지금 시각과 함께 쌓여요. 모양은 영수증·가로 줄기·세로 줄기·메모 목록.</div></span></div>' +
          '<div class="menu-item"><span class="mi-ic">🎨</span><span><span class="mi-t">자동그림</span><div class="mi-s">글 속 낱말(커피, 문센, 트리…)을 치는 순간 손그림이 붙어요. 지금 붙는 그림은 노란 칩으로 먼저 보여줘요.</div></span></div>' +
          '</div>');
      }, 90);
    });
  }

  $('#fileInput').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || !data.days) throw new Error('형식이 달라요');
        var added = 0;
        Object.keys(data.days).forEach(function (k) {
          var incoming = normalizeDay(data.days[k]);
          var cur = store.days[k];
          if (!cur || (incoming.updatedAt || 0) >= (cur.updatedAt || 0)) {
            store.days[k] = incoming;
            added++;
          }
        });
        saveStore(true);
        closePanel();
        render();
        toast('백업에서 ' + added + '일을 불러왔어');
      } catch (err) {
        console.warn(err);
        toast('백업 파일을 읽지 못했어');
      }
      e.target.value = '';
    };
    reader.readAsText(f);
  });

  /* =========================================================
     시트 위 수동 요소 드래그 / 삭제
     ========================================================= */
  function manualIndexFromTarget(t) {
    var el = t.closest ? t.closest('[data-mi]') : null;
    if (!el) return -1;
    return Number(el.getAttribute('data-mi'));
  }

  var drag = null;
  function sheetPointerDown(e) {
    if (e.target.closest('.toolbar')) return;
    var mi = manualIndexFromTarget(e.target);
    if (mi < 0) return;
    var day = getDay(ui.date);
    if (!day.manual[mi]) return;
    var sheetEl = e.target.closest('.sheet');
    if (!sheetEl) return;
    var scale = sheetEl.getBoundingClientRect().width / 360;
    var el = e.target.closest('[data-mi]');
    drag = { mi: mi, startX: e.clientX, startY: e.clientY, ox: day.manual[mi].x, oy: day.manual[mi].y, scale: scale, moved: false, el: el, timer: 0 };
    try { el.setPointerCapture(e.pointerId); } catch (err) { }
    drag.timer = setTimeout(function () {
      if (!drag || drag.moved) return;
      var dd = getDay(ui.date);
      if (!dd.manual[mi]) return;
      if (confirm('이 스티커를 지울까요?')) {
        dd.manual.splice(mi, 1);
        drag = null;
        touch(dd);
        renderDay();
        toast('스티커를 지웠어');
      }
    }, 650);
    e.preventDefault();
  }
  function sheetPointerMove(e) {
    if (!drag) return;
    var dx = (e.clientX - drag.startX) / drag.scale;
    var dy = (e.clientY - drag.startY) / drag.scale;
    if (Math.abs(dx) + Math.abs(dy) > 2) {
      if (!drag.moved) { clearTimeout(drag.timer); }
      drag.moved = true;
    }
    var day = getDay(ui.date);
    var m = day.manual[drag.mi];
    if (!m) return;
    m.x = Math.round(drag.ox + dx);
    m.y = Math.round(drag.oy + dy);
    drag.el.style.left = m.x + 'px';
    drag.el.style.top = m.y + 'px';
  }
  function sheetPointerUp(e) {
    if (!drag) return;
    clearTimeout(drag.timer);
    var wasMoved = drag.moved;
    drag = null;
    if (wasMoved) touch(getDay(ui.date));
  }

  /* =========================================================
     이벤트
     ========================================================= */
  function bind() {
    $('#btnPrev').addEventListener('click', function () { shift(-1); });
    $('#btnNext').addEventListener('click', function () { shift(1); });
    $('#btnToday').addEventListener('click', function () {
      var t = todayKey();
      if (ui.tab === 'day') ui.date = t;
      else if (ui.tab === 'week') { var d = parse(t); d.setDate(d.getDate() - d.getDay()); ui.week = $k(d); }
      else if (ui.tab === 'month') ui.month = t.slice(0, 7);
      else { ui.tab = 'day'; ui.date = t; }
      render();
      if (ui.tab === 'day') window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $('#segs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (!b) return;
      ui.tab = b.getAttribute('data-tab');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $('#btnMenu').addEventListener('click', openMenu);

    $('#toolbar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tool]');
      if (!b) return;
      var t = b.getAttribute('data-tool');
      if (t === 'feel') openFeel();
      else if (t === 'shape') openShape();
      else if (t === 'paper') openPaper();
      else if (t === 'font') openFont();
      else if (t === 'sticker') openSticker();
      else if (t === 'stamp') openStamp();
      else if (t === 'tape') openTape();
      else if (t === 'share') openShare();
      else if (t === 'write') openWrite();
    });

    $('#btnRecStyle').addEventListener('click', openShape);

    document.addEventListener('click', function (e) {
      var d = e.target.closest('[data-day]');
      if (d) {
        ui.date = d.getAttribute('data-day');
        ui.tab = 'day';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      var mnav = e.target.closest('[data-mnav]');
      if (mnav) {
        var dir = Number(mnav.getAttribute('data-mnav'));
        var y = Number(ui.month.slice(0, 4)), m = Number(ui.month.slice(5, 7)) - 1 + dir;
        var nd = new Date(y, m, 1);
        ui.month = nd.getFullYear() + '-' + pad2(nd.getMonth() + 1);
        render();
      }
    });

    var recInput = $('#recInput');
    if (recInput) {
      recInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); commitCustom(); }
      });
    }
    var recAdd = $('#recAdd');
    if (recAdd) recAdd.addEventListener('click', commitCustom);

    // 커스텀 입력
    function commitCustom() {
      var inp = $('#recInput');
      var v = inp.value.trim();
      if (!v) { inp.focus(); return; }
      addRecord('star', v);
      inp.value = '';
    }

    // 시트 드래그
    var host = $('#v-day');
    host.addEventListener('pointerdown', sheetPointerDown);
    host.addEventListener('pointermove', sheetPointerMove);
    host.addEventListener('pointerup', sheetPointerUp);
    host.addEventListener('pointercancel', function () { drag = null; });

    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (ui.tab === 'day') {
          $all('.sheet-outer').forEach(function (o) { if (o._fit) o._fit(); });
        }
      }, 160);
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        if (ui.tab === 'day' && ui.date === todayKey()) renderDay();
      }
    });
  }

  /* =========================================================
     시작
     ========================================================= */
  function init() {
    loadStore();
    daySkeleton();
    bind();
    render();

    // 폰트 준비 후 다시 그리기 (글자 폭이 달라질 수 있어요)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (ui.tab === 'day') {
          var day = getDay(ui.date);
          var layout = S.build(day, ui.date);
          mountSheet(layout, $('#sheetHost'));
        }
      }).catch(function () { });
    }

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

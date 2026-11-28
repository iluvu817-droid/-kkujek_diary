/* =========================================================
   끄적다꾸 v2 — 일기 한 장 엔진 (sheet.js)
   한 번 계산한 배치(layout)를 DOM과 Canvas가 똑같이 그린다.
   ========================================================= */
(function () {
  'use strict';

  var KD = window.KD;
  var W = 360;

  var FF = {
    hand: "Gaegu, 'Apple SD Gothic Neo', sans-serif",
    pen: "'Nanum Pen Script', Gaegu, sans-serif",
    round: "Jua, Gaegu, 'Apple SD Gothic Neo', sans-serif",
    serif: "'Gowun Batang', 'Nanum Myeongjo', serif",
    mono: "'Nanum Gothic Coding', 'Menlo', monospace",
    display: "'Playfair Display', Georgia, serif"
  };

  var THEMES = {
    dakku: { name: '다꾸', desc: '모눈 위에 테이프와 말풍선' },
    draw: { name: '그림일기', desc: '원고지와 그림칸' },
    mag: { name: '매거진', desc: '큰 날짜와 잡지 타이포' },
    mong: { name: '몽글', desc: '파스텔 그라데이션' },
    vintage: { name: '빈티지', desc: '크라프트와 우표' }
  };

  var MOODS = [
    { id: 'excited', e: '🤩', label: '들뜸' },
    { id: 'happy', e: '😊', label: '행복' },
    { id: 'calm', e: '🙂', label: '평온' },
    { id: 'tired', e: '😴', label: '피곤' },
    { id: 'blue', e: '🥲', label: '울적' },
    { id: 'angry', e: '😤', label: '화남' }
  ];

  var WEATHER = {
    sun: { label: '맑음', icon: 'sun' },
    cloud: { label: '흐림', icon: 'cloud' },
    rain: { label: '비', icon: 'umbrella' }
  };

  function moodOf(id) {
    for (var i = 0; i < MOODS.length; i++) if (MOODS[i].id === id) return MOODS[i];
    return MOODS[1];
  }

  /* ---------- 날짜 ---------- */
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var EN_MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  var pad2 = function (n) { return String(n).padStart(2, '0'); };

  function parseKey(k) {
    var p = String(k).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function keyOf(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function dateBits(key) {
    var d = parseKey(key);
    return {
      d: d, y: d.getFullYear(), m: d.getMonth() + 1, dd: d.getDate(),
      dow: d.getDay(), kor: WEEK[d.getDay()] + '요일',
      en: EN_MONTH[d.getMonth()], mm: pad2(d.getMonth() + 1), ddp: pad2(d.getDate())
    };
  }

  /* ---------- 랜덤 ---------- */
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rngFactory(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var pick = function (rnd, arr) { return arr[Math.floor(rnd() * arr.length) % arr.length]; };

  /* ---------- 텍스트 측정 ---------- */
  var _mc = null;
  function mc() {
    if (!_mc) _mc = document.createElement('canvas').getContext('2d');
    return _mc;
  }
  function fstr(size, font, weight) {
    return (weight || 400) + ' ' + size + 'px ' + (FF[font] || FF.hand);
  }
  function wrapText(text, size, font, weight, maxW) {
    var c = mc();
    c.font = fstr(size, font, weight);
    var out = [];
    String(text == null ? '' : text).split('\n').forEach(function (par) {
      par = par.replace(/\s+$/, '');
      if (!par) { out.push(''); return; }
      var cur = '';
      for (var i = 0; i < par.length; i++) {
        var ch = par.charAt(i);
        var test = cur + ch;
        if (cur && c.measureText(test).width > maxW) {
          out.push(cur.replace(/\s+$/, ''));
          cur = (ch === ' ') ? '' : ch;
        } else {
          cur = test;
        }
      }
      out.push(cur);
    });
    return out.length ? out : [''];
  }

  /* =========================================================
     배치 만들기
     ========================================================= */
  function build(day, key, opts) {
    opts = opts || {};
    day = day || {};
    var theme = day.theme && THEMES[day.theme] ? day.theme : 'dakku';
    var density = day.density || 'normal';
    var paper = day.paper || 'grid';
    var bits = dateBits(key);
    var seed = hashStr(key + '|' + theme + '|' + (day.reroll || 0) + '|' + density);
    var rnd = rngFactory(seed);
    var L = { W: W, H: 0, theme: theme, paper: paper, density: density, items: [], bits: bits, key: key };

    var bodyText = String(day.body || '');
    var records = Array.isArray(day.records) ? day.records.slice(0) : [];
    records.sort(function (a, b) { return String(a.time || '').localeCompare(String(b.time || '')); });
    var recStyle = day.recStyle || 'receipt';

    var defaultFont = { dakku: 'hand', draw: 'hand', mag: 'serif', mong: 'hand', vintage: 'mono' }[theme];
    var ctx = {
      L: L, day: day, bits: bits, rnd: rnd, density: density, theme: theme,
      bodyText: bodyText, records: records, recStyle: recStyle, paper: paper,
      bodyFont: day.font || defaultFont, key: key
    };

    if (theme === 'draw') buildDraw(ctx);
    else if (theme === 'mag') buildMag(ctx);
    else if (theme === 'mong') buildMong(ctx);
    else if (theme === 'vintage') buildVintage(ctx);
    else buildDakku(ctx);

    var stampText = ctx.day.stamp || (density === 'rich' && theme !== 'mong' ? '생존 완료!' : '');
    if (stampText) {
      addStamp(ctx, stampText, W - 62, ctx.bottom + 10, -8);
      ctx.bottom += 30;
    }

    L.H = Math.max(320, Math.ceil(ctx.bottom + 20));
    return L;
  }

  /* ---------- 공통 조각 ---------- */
  function addText(ctx, o) {
    ctx.L.items.push({
      t: 'text', x: o.x, y: o.y, w: o.w || 0,
      lines: o.lines || [''], size: o.size || 15, lh: o.lh || (o.size || 15) * 1.45,
      font: o.font || 'hand', weight: o.weight || 400, color: o.color || '#4A3F35',
      align: o.align || 'left', rot: o.rot || 0, ls: o.ls || 0, op: o.op == null ? 1 : o.op
    });
  }
  function addBox(ctx, o) {
    ctx.L.items.push({
      t: 'box', x: o.x, y: o.y, w: o.w, h: o.h, r: o.r || 4,
      fill: o.fill || 'transparent', stroke: o.stroke || 'none',
      sw: o.sw || 1.4, dash: o.dash || null, rot: o.rot || 0, op: o.op == null ? 1 : o.op,
      shadow: !!o.shadow
    });
  }
  function addPath(ctx, o) {
    ctx.L.items.push({
      t: 'path', x: o.x, y: o.y, w: o.w, h: o.h, d: o.d,
      fill: o.fill || 'none', stroke: o.stroke || 'none', sw: o.sw || 1.2,
      rot: o.rot || 0, op: o.op == null ? 1 : o.op
    });
  }
  function addLine(ctx, o) {
    ctx.L.items.push({
      t: 'line', x1: o.x1, y1: o.y1, x2: o.x2, y2: o.y2,
      color: o.color || '#C9B79B', sw: o.sw || 1.2, dash: o.dash || null, op: o.op == null ? 1 : o.op
    });
  }
  function addDot(ctx, o) {
    ctx.L.items.push({ t: 'dot', x: o.x, y: o.y, r: o.r || 3, color: o.color || '#4A3F35', op: o.op == null ? 1 : o.op });
  }
  function addTape(ctx, o) {
    ctx.L.items.push({
      t: 'tape', x: o.x, y: o.y, w: o.w, h: o.h, rot: o.rot || 0,
      fill: o.fill || '#F3C3C3', pattern: o.pattern || 'plain', op: o.op == null ? 0.9 : o.op
    });
  }
  function addDoodle(ctx, id, x, y, size, rot, op) {
    ctx.L.items.push({ t: 'doodle', id: id, x: x, y: y, size: size, rot: rot || 0, op: op == null ? 1 : op });
  }
  function addEmoji(ctx, e, x, y, size, rot) {
    ctx.L.items.push({ t: 'emoji', e: e, x: x, y: y, size: size || 16, rot: rot || 0 });
  }
  function addStamp(ctx, text, x, y, rot, color) {
    ctx.L.items.push({ t: 'stamp', text: text, x: x, y: y, rot: rot || -8, color: color || '#C2454F' });
  }
  function addBarcode(ctx, x, y, w, h, color) {
    ctx.L.items.push({ t: 'barcode', x: x, y: y, w: w, h: h, color: color || '#4A3F35' });
  }
  function addAvatar(ctx, kind, x, y, w, h, rot, label) {
    ctx.L.items.push({ t: 'avatar', kind: kind || 'bob', x: x, y: y, w: w, h: h, rot: rot || 0, label: label || '' });
  }

  function bodyLinesFor(ctx, size, font, weight, maxW) {
    var txt = ctx.bodyText.trim();
    if (!txt) return null;
    return wrapText(ctx.bodyText, size, font, weight, maxW);
  }

  function emptyHint(ctx, x, y, w, color) {
    addText(ctx, {
      x: x, y: y, w: w, lines: ['오늘 하루를 한 줄만 끄적여 봐'], size: 15, lh: 24,
      font: 'hand', color: color || '#B4A794', op: 0.95
    });
    addText(ctx, {
      x: x, y: y + 24, w: w, lines: ['✏️ 쓰기를 누르면 바로 시작돼'], size: 11, lh: 18,
      font: 'hand', color: color || '#B4A794', op: 0.8
    });
  }

  function emptyBlock(ctx, x, y, w, opts) {
    opts = opts || {};
    var h = 126;
    addBox(ctx, {
      x: x, y: y, w: w, h: h, r: 12, fill: opts.fill || 'rgba(255,255,255,.66)',
      stroke: opts.stroke || '#DCCFB8', dash: [4, 4], sw: 1.3
    });
    addText(ctx, {
      x: x, y: y + 20, w: w, lines: ['오늘의 첫 끄적'], size: 16, lh: 22,
      align: 'center', font: 'round', color: '#8B7A69'
    });
    addText(ctx, {
      x: x, y: y + 46, w: w, lines: ['한 줄만 써도 다꾸가 시작돼요'], size: 12, lh: 18,
      align: 'center', color: '#A79785'
    });
    addText(ctx, {
      x: x, y: y + 66, w: w, lines: ['아래 ✏️ 쓰기를 눌러봐'], size: 11, lh: 18,
      align: 'center', color: '#B4A794', op: 0.95
    });
    addDoodle(ctx, 'pencil', x + 16, y + 56, 36, -10, 0.95);
    addDoodle(ctx, 'rabbit', x + w - 54, y + 52, 38, 8, 0.95);
    return h;
  }

  /* =========================================================
     다꾸
     ========================================================= */
  function buildDakku(ctx) {
    var L = ctx.L, rnd = ctx.rnd, bits = ctx.bits, dense = ctx.density;

    // 테이프 & 날짜
    addTape(ctx, { x: 4, y: 26, w: 76, h: 20, rot: -7, fill: '#F3C3C3', pattern: 'dot' });
    addTape(ctx, { x: 286, y: 22, w: 70, h: 20, rot: 7, fill: '#CDDCEF', pattern: 'dot' });
    addBox(ctx, { x: 18, y: 38, w: 96, h: 25, r: 8, fill: '#FBE28E', rot: -1.2 });
    addText(ctx, {
      x: 18, y: 38, w: 96, lines: [bits.m + '.' + bits.ddp + ' (' + WEEK[bits.dow] + ')'],
      size: 12.5, lh: 25, align: 'center', color: '#5A4B41', weight: 700
    });
    addText(ctx, {
      x: 218, y: 41, w: 126, lines: ['끄적다꾸'], size: 12, lh: 18, align: 'right', color: '#A79785'
    });
    var mood = moodOf(ctx.day.mood);
    addText(ctx, {
      x: 218, y: 58, w: 126, lines: [mood.e + ' ' + mood.label], size: 11.5, lh: 16,
      align: 'right', color: '#8B7A69'
    });

    var y = 78;
    var bodyTop = y;
    var lines = bodyLinesFor(ctx, 15, ctx.bodyFont, 400, 230);

    if (!lines) {
      y += emptyBlock(ctx, 40, y, 280, {}) + 10;
    } else {
      // 1~2줄씩 묶어 블록 만들기
      var blocks = [];
      var i = 0;
      while (i < lines.length) {
        var n = (lines.length - i) === 1 ? 1 : (rnd() < 0.42 ? 2 : 1);
        blocks.push({ start: i, n: n });
        i += n;
      }
      var palette = ['#FBE28E', '#D9E5F3', '#DCEBDC', '#F7DBDE', '#EFE1C9'];
      blocks.forEach(function (b, bi) {
        var bl = lines.slice(b.start, b.start + b.n).filter(function (s) { return s !== ''; });
        if (!bl.length) { y += 8; return; }
        var kind = rnd();
        var lh = 22;
        var h = bl.length * lh + 10;
        var col = palette[Math.floor(rnd() * palette.length)];
        if (kind < 0.5) {
          addBox(ctx, { x: 50, y: y, w: 248, h: h, r: 3, fill: col, op: 0.72, rot: (rnd() * 1.6 - 0.8) });
        } else if (kind < 0.8) {
          addBox(ctx, { x: 50, y: y, w: 248, h: h, r: 3, fill: '#FFFDF7', stroke: '#D9CBB2', sw: 1.4, shadow: true, rot: (rnd() * 1.2 - 0.6) });
          addTape(ctx, { x: 58 + rnd() * 40, y: y - 7, w: 34, h: 12, rot: rnd() * 10 - 5, fill: pick(rnd, ['#F7D6A8', '#CFE3D4', '#E4D3EA']), pattern: 'stripe' });
        } else if (kind < 0.92) {
          addBox(ctx, { x: 50, y: y, w: 248, h: h, r: 4, fill: '#EFE1C9', stroke: '#DCC9A6', sw: 1.2, rot: (rnd() * 1 - 0.5) });
        }
        addText(ctx, {
          x: 58, y: y + 5, w: 232, lines: bl, size: 15, lh: lh, color: '#4A3F35', font: ctx.bodyFont
        });
        y += h + 8;
      });
    }
    var bodyBottom = y;

    // 오늘 기록
    if (ctx.records.length) {
      y += 6;
      y = placeRecords(ctx, 54, y, 252, ctx.recStyle, 'dakku') + 14;
    }

    // 작은 인물 자리 먼저 잡기
    var avatarRect = null, pk = ctx.day.avatar || 'bob';
    if (dense !== 'none' && dense !== 'clean' && lines) {
      avatarRect = { x: 302, y: Math.max(bodyTop + 8, bodyBottom - 86), w: 52, h: 66 };
    }

    // 장식: 자동 그림 (본문이 있을 때만)
    if (dense !== 'none' && lines) {
      var want = { clean: 2, normal: 3, rich: 5 }[dense] || 3;
      var ids = ctx.day.autoDraw === false ? [] : KD.match(ctx.bodyText, 6);
      if (!ids.length && ctx.day.autoDraw !== false) ids = ['star', 'heart'];
      var pool = ids.concat(KD.ORDER);
      var span = Math.max(70, bodyBottom - bodyTop - 12);
      var leftLow = 0;
      var placed = [];
      for (var n = 0; n < want; n++) {
        var id = pool[n % pool.length];
        var size = 36 + Math.floor(rnd() * 14);
        var side = n % 2 === 0 ? 'L' : 'R';
        var yy = bodyTop + 8 + span * (n + 0.5) / want + (rnd() * 14 - 7);
        // 오른쪽 자리가 인물 카드와 겹치면 왼쪽 아래에 차곡차곡 놓는다
        if (side === 'R' && avatarRect) {
          var pad = 6;
          var clashes = !(yy + size + pad <= avatarRect.y || yy >= avatarRect.y + avatarRect.h + pad);
          if (clashes) {
            side = 'L';
            leftLow++;
            yy = bodyTop + 14 + (size + 12) * leftLow;
          }
        }
        var xx = side === 'L' ? (5 + rnd() * 6) : (302 + rnd() * 4);
        // 먼저 놓은 그림과 겹치면 아래로 비켜서 놓는다
        for (var guard = 0; guard < 12 && placed.some(function (r) {
          return xx < r.x + r.w && xx + size > r.x && yy < r.y + r.h && yy + size > r.y;
        }); guard++) {
          yy += Math.round(size * 0.55);
          if (side === 'R') { side = 'L'; xx = 5 + rnd() * 6; }
        }
        placed.push({ x: xx, y: yy, w: size, h: size });
        addDoodle(ctx, id, xx, yy, size, rnd() * 24 - 12, 1);
      }
      if (dense === 'rich') {
        for (var s2 = 0; s2 < 5; s2++) {
          addDot(ctx, {
            x: 46 + rnd() * 250, y: bodyTop + rnd() * span, r: 1.6 + rnd() * 1.4,
            color: pick(rnd, ['#F7D06B', '#E3B7C0', '#A9C6E0']), op: 0.9
          });
        }
      }
    }

    if (avatarRect) addAvatar(ctx, pk, avatarRect.x, avatarRect.y, avatarRect.w, avatarRect.h, 3, bits.m + '.' + bits.dd);

    // 수동 스티커
    addManual(ctx);

    // 푸터
    var fy = Math.max(y + 10, bodyBottom + 18);
    addLine(ctx, { x1: 54, y1: fy, x2: 306, y2: fy, color: '#D9CBB2', dash: [3, 4], sw: 1.2 });
    addText(ctx, {
      x: 54, y: fy + 6, w: 150, lines: ['TOTAL ' + ctx.records.length + ' · ' + (ctx.bodyText.trim() ? '한 장' : '비어 있음')],
      size: 9, lh: 14, font: 'mono', color: '#9C8B78', ls: 0.6
    });
    addText(ctx, { x: 196, y: fy + 6, w: 110, lines: ['끄적다꾸 · No.' + (hashStr(ctx.key) % 900 + 100)], size: 9.5, lh: 14, align: 'right', color: '#B4A794' });
    addBarcode(ctx, 54, fy + 22, 112, 16, '#4A3F35');

    ctx.bottom = fy + 46;
  }

  /* =========================================================
     그림일기
     ========================================================= */
  function buildDraw(ctx) {
    var L = ctx.L, rnd = ctx.rnd, bits = ctx.bits, dense = ctx.density;
    var mood = moodOf(ctx.day.mood);

    addText(ctx, { x: 54, y: 16, w: 200, lines: ['오늘의 그림일기'], size: 17, lh: 24, font: 'round', color: '#4A3F35' });
    addBox(ctx, { x: 258, y: 14, w: 48, h: 26, r: 3, fill: '#FFFDF7', stroke: '#4A3F35', sw: 1.4 });
    addText(ctx, {
      x: 258, y: 14, w: 48, lines: [bits.mm + '.' + bits.ddp], size: 12, lh: 26, font: 'mono', align: 'center', color: '#4A3F35'
    });

    // 날씨 · 기분 바
    var wt = WEATHER[ctx.day.weather];
    addBox(ctx, { x: 54, y: 46, w: 252, h: 24, r: 12, fill: '#EFE7D8' });
    if (wt) {
      addDoodle(ctx, wt.icon, 58, 48, 20, 0, 1);
      addText(ctx, { x: 84, y: 47, w: 200, lines: ['오늘의 날씨 · ' + wt.label + '  |  ' + bits.kor], size: 11.5, lh: 22, color: '#6B5B4C' });
    } else {
      addEmoji(ctx, mood.e, 60, 49, 15);
      addText(ctx, { x: 82, y: 47, w: 200, lines: ['오늘의 기분 · ' + mood.label + '  |  ' + bits.kor], size: 11.5, lh: 22, color: '#6B5B4C' });
    }

    // 그림칸
    var frameY = 76, frameH = 108;
    addBox(ctx, { x: 54, y: frameY, w: 252, h: frameH, r: 4, fill: '#FFFDF8', stroke: '#C9B79B', sw: 1.6 });
    addBox(ctx, { x: 59, y: frameY + 5, w: 242, h: frameH - 10, r: 2, fill: 'none', stroke: '#E2D6C2', sw: 1, dash: [4, 4] });
    var pics = ctx.day.autoDraw === false ? [] : KD.match(ctx.bodyText, 3);
    if (!pics.length) pics = ['house', 'sun', 'rabbit'];
    for (var p = 0; p < pics.length && p < 3; p++) {
      addDoodle(ctx, pics[p], 86 + p * 72, frameY + 22, 58, p === 1 ? -4 : 3, 1);
    }
    addText(ctx, {
      x: 236, y: frameY + frameH - 20, w: 64, lines: ['그림'], size: 9.5, lh: 12, align: 'right', color: '#B4A794'
    });

    // 원고지 격자 + 본문
    var bodyTop = frameY + frameH + 14;
    var lines = bodyLinesFor(ctx, 14.5, ctx.bodyFont, 400, 228);
    var lh = 24;
    if (!lines) {
      ctx.bottom = bodyTop + emptyBlock(ctx, 56, bodyTop, 248, {}) + 6;
    } else {
      var bh = lines.length * lh + 8;
      // 격자
      var gy = bodyTop - 2;
      var gx = 56;
      for (var gyi = 0; gyi <= bh; gyi += lh) addLine(ctx, { x1: 56, y1: gy + gyi, x2: 308, y2: gy + gyi, color: '#E6DECD', sw: 1 });
      for (var gxi = 0; gxi <= 252; gxi += 21) addLine(ctx, { x1: gx + gxi, y1: gy, x2: gx + gxi, y2: gy + bh, color: '#E6DECD', sw: 1 });
      addText(ctx, { x: 62, y: bodyTop, w: 240, lines: lines, size: 14.5, lh: lh, color: '#3F3730', font: ctx.bodyFont });
      ctx.bottom = bodyTop + bh;
    }

    var y = ctx.bottom;

    if (ctx.records.length) {
      y += 14;
      y = placeRecords(ctx, 54, y, 252, ctx.recStyle || 'memo', 'draw') + 12;
      ctx.bottom = y;
    }

    if (dense === 'rich' || dense === 'normal') {
      addDoodle(ctx, 'sun', 10, 30, 34, -8, 1);
      addDoodle(ctx, 'cloud', 300, 96, 36, 6, 1);
      if (dense === 'rich') addDoodle(ctx, 'flower', 8, ctx.bottom - 90, 34, 8, 1);
    }
    addManual(ctx);

    var fy = ctx.bottom + 16;
    addLine(ctx, { x1: 54, y1: fy, x2: 306, y2: fy, color: '#C9B79B', sw: 1.2 });
    addText(ctx, { x: 54, y: fy + 4, w: 160, lines: ['그림일기 · ' + bits.y + '.' + bits.mm + '.' + bits.ddp], size: 9, lh: 14, font: 'mono', color: '#9C8B78' });
    addText(ctx, { x: 214, y: fy + 4, w: 92, lines: ['No.' + (hashStr(ctx.key) % 900 + 100)], size: 9, lh: 14, font: 'mono', align: 'right', color: '#9C8B78' });
    ctx.bottom = fy + 30;
  }

  /* =========================================================
     매거진
     ========================================================= */
  function buildMag(ctx) {
    var L = ctx.L, bits = ctx.bits, dense = ctx.density;
    var mood = moodOf(ctx.day.mood);

    addLine(ctx, { x1: 54, y1: 18, x2: 306, y2: 18, color: '#4A3F35', sw: 1.6 });
    addText(ctx, { x: 54, y: 22, w: 200, lines: ['KKUJEK  DAILY'], size: 8.5, lh: 12, font: 'display', ls: 2.6, color: '#6B5B4C' });
    addText(ctx, { x: 176, y: 22, w: 70, lines: ['NO. ' + (hashStr(ctx.key) % 900 + 100)], size: 8.5, lh: 12, font: 'display', align: 'right', ls: 1.2, color: '#8B7A69' });

    addText(ctx, { x: 50, y: 34, w: 120, lines: [String(bits.dd)], size: 78, lh: 82, font: 'display', weight: 700, color: '#2F2A26' });
    addText(ctx, { x: 152, y: 62, w: 120, lines: [bits.en.toUpperCase()], size: 11, lh: 16, font: 'display', ls: 2.2, color: '#4A3F35' });
    addText(ctx, { x: 152, y: 80, w: 130, lines: [bits.y + ' · ' + bits.kor], size: 9.5, lh: 14, font: 'display', color: '#8B7A69' });
    addText(ctx, { x: 152, y: 94, w: 130, lines: ['오늘의 기분 — ' + mood.label], size: 9.5, lh: 14, font: 'display', color: '#8B7A69' });

    // 세로 일러스트 카드
    var cardX = 268, cardY = 28, cardW = 76, cardH = 106;
    addBox(ctx, { x: cardX, y: cardY, w: cardW, h: cardH, r: 2, fill: '#FFFFFF', stroke: '#D9D2C6', sw: 1, shadow: true, rot: 3 });
    var pics = ctx.day.autoDraw === false ? [] : KD.match(ctx.bodyText, 2);
    if (!pics.length) pics = ['plant'];
    addDoodle(ctx, pics[0], cardX + 14, cardY + 18, 48, 2, 1);
    if (pics[1]) addDoodle(ctx, pics[1], cardX + 20, cardY + 66, 34, -4, 1);
    addText(ctx, { x: cardX + 6, y: cardY + cardH - 14, w: cardW - 12, lines: ['daily sketch'], size: 7, lh: 10, font: 'display', align: 'center', color: '#A79785', ls: 1.2 });

    addLine(ctx, { x1: 54, y1: 146, x2: 306, y2: 146, color: '#4A3F35', sw: 1.2 });
    addText(ctx, { x: 54, y: 150, w: 252, lines: ['TODAY’S PAGE'], size: 8, lh: 12, font: 'display', ls: 2, color: '#8B7A69' });

    var bodyTop = 168;
    var lines = bodyLinesFor(ctx, 13.5, ctx.bodyFont, 400, 244);
    if (!lines) {
      ctx.bottom = bodyTop + emptyBlock(ctx, 54, bodyTop, 252, {}) + 6;
    } else {
      addText(ctx, { x: 54, y: bodyTop, w: 248, lines: lines, size: 13.5, lh: 21.5, font: ctx.bodyFont, color: '#332E29' });
      ctx.bottom = bodyTop + lines.length * 21.5;
    }
    var y = ctx.bottom;

    if (ctx.records.length) {
      y += 16;
      y = placeRecords(ctx, 54, y, 252, ctx.recStyle || 'column', 'mag') + 12;
      ctx.bottom = y;
    }

    if (dense === 'rich') {
      addDoodle(ctx, 'sparkle', 10, 150, 30, 0, 1);
      addDoodle(ctx, 'star', 320, bodyTop + 20, 26, 10, 1);
    }
    addManual(ctx);

    var fy = ctx.bottom + 18;
    addLine(ctx, { x1: 54, y1: fy, x2: 306, y2: fy, color: '#4A3F35', sw: 1.2 });
    addText(ctx, { x: 54, y: fy + 8, w: 252, lines: ['— ' + bits.dd + ' —'], size: 9, lh: 12, font: 'display', align: 'center', color: '#8B7A69', ls: 1.5 });
    addBarcode(ctx, 120, fy + 26, 120, 18, '#2F2A26');
    ctx.bottom = fy + 54;
  }

  /* =========================================================
     몽글
     ========================================================= */
  function buildMong(ctx) {
    var L = ctx.L, rnd = ctx.rnd, bits = ctx.bits, dense = ctx.density;
    var mood = moodOf(ctx.day.mood);

    addDoodle(ctx, 'cloud', 4, 14, 38, -4, 0.85);
    addDoodle(ctx, 'cloud', 300, 120, 40, 4, 0.8);
    addText(ctx, { x: 30, y: 30, w: 200, lines: ['Nov ' + bits.dd], size: 30, lh: 34, font: 'pen', color: '#7E6A8E' });
    addText(ctx, { x: 32, y: 66, w: 220, lines: [bits.kor + ' · ' + mood.e + ' ' + mood.label], size: 11.5, lh: 16, color: '#8C7A96' });
    addDoodle(ctx, 'heart', 316, 42, 24, 12, 0.9);

    var bodyTop = 100;
    var lines = bodyLinesFor(ctx, 14.5, ctx.bodyFont, 400, 230);
    if (!lines) {
      ctx.bottom = bodyTop + emptyBlock(ctx, 30, bodyTop, 300, { fill: 'rgba(255,255,255,0.58)', stroke: '#E3D6E8' }) + 8;
    } else {
      addBox(ctx, { x: 30, y: bodyTop - 6, w: 300, h: lines.length * 23 + 20, r: 16, fill: 'rgba(255,255,255,0.62)' });
      addText(ctx, { x: 44, y: bodyTop + 4, w: 272, lines: lines, size: 14.5, lh: 23, color: '#554766', font: ctx.bodyFont });
      ctx.bottom = bodyTop + lines.length * 23 + 20;
    }
    var y = ctx.bottom;

    if (ctx.records.length) {
      y += 14;
      y = placeRecords(ctx, 30, y, 300, ctx.recStyle || 'memo', 'mong') + 12;
      ctx.bottom = y;
    }

    if (dense !== 'none') {
      addDoodle(ctx, 'rainbow', 40, ctx.bottom + 6, 68, 0, 0.95);
      addDoodle(ctx, 'sparkle', 260, ctx.bottom + 4, 26, 0, 0.9);
      if (dense === 'rich') {
        addDoodle(ctx, 'star', 12, ctx.bottom - 120, 24, -8, 0.9);
        addDoodle(ctx, 'heart', 320, ctx.bottom - 90, 22, 10, 0.9);
      }
    }
    addManual(ctx);

    var fy = ctx.bottom + 78;
    addText(ctx, { x: 30, y: fy, w: 300, lines: ['오늘도 몽글몽글'], size: 12, lh: 16, font: 'pen', align: 'center', color: '#9A86A6' });
    addBarcode(ctx, 120, fy + 22, 120, 14, '#8C7A96');
    ctx.bottom = fy + 46;
  }

  /* =========================================================
     빈티지
     ========================================================= */
  function buildVintage(ctx) {
    var L = ctx.L, rnd = ctx.rnd, bits = ctx.bits, dense = ctx.density;
    var mood = moodOf(ctx.day.mood);

    // 우표
    var sx = 268, sy = 18, sw = 66, sh = 76;
    addBox(ctx, { x: sx, y: sy, w: sw, h: sh, r: 2, fill: '#FBF3E2', stroke: '#B9A184', sw: 1, rot: 4, dash: [1.5, 3] });
    addBox(ctx, { x: sx + 5, y: sy + 5, w: sw - 10, h: sh - 10, r: 1, fill: '#FFFDF8', stroke: '#D9CBB2', sw: 1, rot: 4 });
    var stampPic = ctx.day.autoDraw === false ? 'flower' : (KD.match(ctx.bodyText, 1)[0] || 'flower');
    addDoodle(ctx, stampPic, sx + 16, sy + 16, 34, 4, 1);
    addText(ctx, { x: sx + 6, y: sy + sh - 20, w: sw - 12, lines: ['끄적다꾸 60'], size: 7, lh: 10, align: 'center', color: '#8B7A69', font: 'mono' });

    // 소인
    addBox(ctx, { x: 196, y: 52, w: 58, h: 58, r: 29, fill: 'none', stroke: '#A99374', sw: 1.4, dash: [2, 3], rot: -8 });
    addText(ctx, { x: 196, y: 62, w: 58, lines: [bits.mm + '.' + bits.ddp], size: 13, lh: 16, align: 'center', color: '#8B7A69', font: 'mono', rot: -8 });
    addText(ctx, { x: 196, y: 80, w: 58, lines: ['2026'], size: 8, lh: 10, align: 'center', color: '#A99374', font: 'mono', rot: -8 });

    addText(ctx, { x: 20, y: 22, w: 210, lines: [bits.en], size: 28, lh: 32, font: 'pen', color: '#6B5745' });
    addText(ctx, { x: 22, y: 56, w: 210, lines: [bits.y + '. ' + bits.mm + '. ' + bits.ddp + '  ' + bits.kor], size: 9.5, lh: 14, font: 'mono', color: '#8B7A69' });
    if (ctx.records.length) {
      addText(ctx, { x: 22, y: 68, w: 160, lines: ['CHECK LIST'], size: 8, lh: 11, font: 'mono', color: '#8B7A69', ls: 1.6 });
      ctx.records.slice(0, 2).forEach(function (r, i) {
        var cx = 22 + i * 66;
        addBox(ctx, { x: cx, y: 81, w: 62, h: 15, r: 1, fill: 'none', stroke: '#B9A184', sw: 1 });
        addText(ctx, { x: cx + 3, y: 81, w: 56, lines: ['✓ ' + String(r.label || '').slice(0, 4)], size: 8.5, lh: 15, font: 'mono', color: '#6B5745' });
      });
    } else {
      addText(ctx, { x: 22, y: 72, w: 210, lines: ['오늘의 기분 · ' + mood.label], size: 9.5, lh: 14, font: 'mono', color: '#8B7A69' });
    }
    addLine(ctx, { x1: 20, y1: 106, x2: 340, y2: 106, color: '#B9A184', dash: [2, 3], sw: 1.2 });

    var bodyTop = 118;
    var lines = bodyLinesFor(ctx, 12.5, ctx.bodyFont, 400, 240);
    if (!lines) {
      ctx.bottom = bodyTop + emptyBlock(ctx, 22, bodyTop, 300, { fill: '#F1E5D2', stroke: '#C9B79B' }) + 6;
    } else {
      addText(ctx, { x: 22, y: bodyTop, w: 248, lines: lines, size: 12.5, lh: 20, font: ctx.bodyFont, color: '#4A3F35' });
      ctx.bottom = bodyTop + lines.length * 20;
    }
    var y = ctx.bottom;

    if (ctx.records.length) {
      y += 14;
      y = placeRecords(ctx, 22, y, 250, ctx.recStyle || 'receipt', 'vintage') + 12;
      ctx.bottom = y;
    }

    if (dense === 'rich') {
      addDoodle(ctx, 'leaf', 12, ctx.bottom - 130, 30, -6, 0.9);
      addDoodle(ctx, 'cat', 322, bodyTop + 40, 30, 8, 0.9);
    }
    addManual(ctx);

    var fy = ctx.bottom + 20;
    addLine(ctx, { x1: 22, y1: fy, x2: 338, y2: fy, color: '#B9A184', dash: [2, 3], sw: 1.2 });
    addText(ctx, { x: 22, y: fy + 6, w: 160, lines: ['NO. ' + (hashStr(ctx.key) % 9000 + 1000) + ' / 끄적다꾸'], size: 8, lh: 12, font: 'mono', color: '#8B7A69', ls: 0.8 });
    addBarcode(ctx, 250, fy + 4, 88, 16, '#5A4732');
    ctx.bottom = fy + 34;
  }


  /* ---------- 손으로 붙인 것 ---------- */
  function addManual(ctx) {
    if (!Array.isArray(ctx.day.manual)) return;
    ctx.day.manual.forEach(function (m, i) {
      if (!m) return;
      if (m.kind === 'tape') {
        ctx.L.items.push({ t: 'tape', mi: i, x: m.x, y: m.y, w: m.w || 60, h: m.h || 18, rot: m.rot || 0, fill: m.fill || '#F3C3C3', pattern: m.pattern || 'dot', op: 0.9 });
      } else if (m.kind === 'stamp') {
        ctx.L.items.push({ t: 'stamp', mi: i, text: m.text || '최고!', x: m.x, y: m.y, rot: m.rot || -8, color: '#C2454F', op: 1 });
      } else {
        ctx.L.items.push({ t: 'doodle', mi: i, id: m.id || 'star', x: m.x, y: m.y, size: m.size || 40, rot: m.rot || 0, op: 1 });
      }
    });
  }

  /* =========================================================
     오늘 기록 4가지 모양
     ========================================================= */
  function recIcon(id) { return id || 'star'; }

  function placeRecords(ctx, x, y, w, style, theme) {
    if (!ctx.records.length) return y;
    if (style === 'row') return recRow(ctx, x, y, w);
    if (style === 'column') return recCol(ctx, x, y, w);
    if (style === 'memo') return recMemo(ctx, x, y, w, theme);
    return recReceipt(ctx, x, y, w);
  }

  function recTitle(ctx, x, y, w, text) {
    addText(ctx, { x: x, y: y, w: w, lines: [text || '오늘 기록'], size: 12, lh: 16, color: '#6B5B4C', weight: 700 });
  }

  function recReceipt(ctx, x, y, w) {
    var n = ctx.records.length;
    var rw = Math.min(w, 226);
    x = x + Math.round((w - rw) / 2);
    w = rw;
    var h = 54 + n * 20 + 42;
    var d = receiptPath(w, h);
    var paperFill = ctx.theme === 'mong' ? 'rgba(255,255,255,.82)' : (ctx.theme === 'vintage' ? '#F6ECD9' : '#FBF6EA');
    addPath(ctx, { x: x, y: y, w: w, h: h, d: d, fill: paperFill, stroke: '#D6C4A6', sw: 1.3 });
    addTape(ctx, { x: x + 14, y: y - 7, w: 44, h: 14, rot: -4, fill: '#CFE3D4', pattern: 'stripe' });
    addText(ctx, { x: x, y: y + 14, w: w, lines: ['TODAY RECEIPT'], size: 9.5, lh: 12, font: 'mono', align: 'center', color: '#6B5B4C', ls: 3 });
    var bits = ctx.bits;
    addText(ctx, {
      x: x, y: y + 28, w: w, lines: [bits.y + '.' + bits.mm + '.' + bits.ddp + ' ' + WEEK[bits.dow] + '  ·  ' + n + '건'],
      size: 8.5, lh: 11, font: 'mono', align: 'center', color: '#9C8B78'
    });
    addLine(ctx, { x1: x + 12, y1: y + 44, x2: x + w - 12, y2: y + 44, color: '#C9B79B', dash: [3, 3], sw: 1 });
    ctx.records.forEach(function (r, i) {
      var ry = y + 52 + i * 20;
      addText(ctx, { x: x + 12, y: ry, w: 40, lines: [r.time || '--:--'], size: 9, lh: 14, font: 'mono', color: '#8B7A69' });
      addText(ctx, { x: x + 52, y: ry - 1, w: w - 90, lines: [r.label || '기록'], size: 12, lh: 15, color: '#3B322B' });
      addDoodle(ctx, recIcon(r.tone), x + w - 30, ry - 4, 18, 0, 1);
    });
    addLine(ctx, { x1: x + 12, y1: y + h - 44, x2: x + w - 12, y2: y + h - 44, color: '#C9B79B', dash: [3, 3], sw: 1 });
    addText(ctx, { x: x + 12, y: y + h - 40, w: w - 24, lines: ['TOTAL  ' + n + ' 건'], size: 9, lh: 12, font: 'mono', color: '#6B5B4C', ls: 1.2 });
    addText(ctx, { x: x + 12, y: y + h - 24, w: w - 24, lines: ['오늘도 수고했어요'], size: 8.5, lh: 12, font: 'mono', align: 'center', color: '#A79785' });
    return y + h;
  }

  function recRow(ctx, x, y, w) {
    var n = ctx.records.length;
    var per = 4;
    var rows = Math.ceil(n / per);
    var rowH = 62;
    var h = 22 + rows * rowH;
    addBox(ctx, { x: x, y: y, w: w, h: h, r: 8, fill: '#FFFDF7', stroke: '#E0D3BA', sw: 1.2 });
    addTape(ctx, { x: x + 12, y: y - 6, w: 52, h: 13, rot: -3, fill: '#F7D6A8', pattern: 'dot' });
    addText(ctx, { x: x + 14, y: y + 8, w: w - 28, lines: ['오늘 기록'], size: 11, lh: 14, color: '#6B5B4C', weight: 700 });
    for (var i = 0; i < n; i++) {
      var r = ctx.records[i];
      var rr = Math.floor(i / per);
      var cc = i % per;
      var cw = (w - 28) / per;
      var cx = x + 14 + cc * cw + cw / 2;
      var cy = y + 30 + rr * rowH;
      // 점선 줄기
      if (cc < per - 1 && i < n - 1) addLine(ctx, { x1: cx + 14, y1: cy + 18, x2: cx + cw - 14, y2: cy + 18, color: '#D9CBB2', dash: [2, 3], sw: 1.2 });
      addDoodle(ctx, recIcon(r.tone), cx - 13, cy, 26, 0, 1);
      addText(ctx, { x: cx - 26, y: cy + 28, w: 52, lines: [r.time || ''], size: 8, lh: 10, font: 'mono', align: 'center', color: '#9C8B78' });
      addText(ctx, { x: cx - 30, y: cy + 39, w: 60, lines: [r.label || ''], size: 10, lh: 12, align: 'center', color: '#4A3F35' });
    }
    return y + h;
  }

  function recCol(ctx, x, y, w) {
    var n = ctx.records.length;
    var h = 26 + n * 32;
    var midX = x + 24;
    addBox(ctx, { x: x - 6, y: y - 10, w: w + 12, h: h + 10, r: 8, fill: 'rgba(255,255,255,.62)', stroke: '#E6DCC8', sw: 1.1 });
    addText(ctx, { x: x, y: y, w: w, lines: ['오늘 기록'], size: 11.5, lh: 15, color: '#6B5B4C', weight: 700 });
    addLine(ctx, { x1: midX, y1: y + 22, x2: midX, y2: y + 22 + n * 32 - 10, color: '#D9CBB2', dash: [2, 3], sw: 1.4 });
    ctx.records.forEach(function (r, i) {
      var ry = y + 24 + i * 32;
      addDot(ctx, { x: midX, y: ry + 10, r: 3, color: i % 2 === 0 ? '#F3C3C3' : '#CDDCEF' });
      addDoodle(ctx, recIcon(r.tone), midX + 10, ry, 24, 0, 1);
      addBox(ctx, { x: midX + 40, y: ry + 1, w: 56, h: 15, r: 7, fill: '#F3EFE5' });
      addText(ctx, { x: midX + 40, y: ry + 1, w: 56, lines: [r.time || ''], size: 8, lh: 15, font: 'mono', align: 'center', color: '#8B7A69' });
      addText(ctx, { x: midX + 102, y: ry + 1, w: w - 102 - 10, lines: [r.label || ''], size: 11.5, lh: 16, color: '#4A3F35' });
    });
    return y + h;
  }

  function recMemo(ctx, x, y, w, theme) {
    var n = ctx.records.length;
    var h = 30 + n * 21;
    var fill = theme === 'mong' ? 'rgba(255,255,255,0.7)' : '#FBF0B8';
    addBox(ctx, { x: x, y: y, w: w, h: h, r: 6, fill: fill, stroke: theme === 'mong' ? '#E7D9EA' : '#E7DC9E', sw: 1.1, rot: -0.6 });
    addTape(ctx, { x: x + 16, y: y - 6, w: 46, h: 13, rot: -4, fill: '#CFE3D4', pattern: 'stripe' });
    addText(ctx, { x: x + 14, y: y + 8, w: w - 28, lines: ['오늘 기록 · ' + n + '개'], size: 9.5, lh: 12, font: 'mono', color: '#7E6E5E', ls: 1 });
    ctx.records.forEach(function (r, i) {
      var ry = y + 24 + i * 21;
      addText(ctx, { x: x + 14, y: ry, w: 44, lines: [r.time || ''], size: 9, lh: 14, font: 'mono', color: '#8B7A69' });
      addDoodle(ctx, recIcon(r.tone), x + 58, ry - 3, 16, 0, 1);
      addText(ctx, { x: x + 80, y: ry, w: w - 96, lines: [r.label || ''], size: 11, lh: 15, color: '#4A3F35' });
    });
    return y + h;
  }

  function receiptPath(w, h) {
    var step = 10, d = 'M0 0';
    for (var x = 0; x < w; x += step) d += ' L' + (x + step / 2) + ' 6 L' + (x + step) + ' 0';
    d += ' L' + w + ' ' + h;
    for (var x2 = w; x2 > 0; x2 -= step) d += ' L' + (x2 - step / 2) + ' ' + (h - 6) + ' L' + (x2 - step) + ' ' + h;
    return d + ' Z';
  }

  /* =========================================================
     DOM 렌더
     ========================================================= */
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  function barRand(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function barcodeSVG(w, h, color, seed) {
    var n = Math.max(16, Math.round(w / 2.2));
    var step = w / n;
    var r = barRand(seed);
    var rects = '';
    for (var i = 0; i < n; i++) {
      var rv = r();
      var wide = rv > 0.62;
      if (rv < 0.16) continue;
      var bw = step * (wide ? 0.74 : 0.36);
      rects += '<rect x="' + (i * step).toFixed(2) + '" y="0" width="' + bw.toFixed(2) + '" height="' + h + '" fill="' + color + '"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + rects + '</svg>';
  }

  function itemEl(it) {
    var d;
    switch (it.t) {
      case 'text':
        d = el('div', 'it tx');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;width:' + (it.w || 200) + 'px;' +
          'font-family:' + FF[it.font] + ';font-size:' + it.size + 'px;line-height:' + it.lh + 'px;' +
          'font-weight:' + it.weight + ';color:' + it.color + ';text-align:' + it.align + ';' +
          'letter-spacing:' + (it.ls || 0) + 'px;opacity:' + it.op + ';white-space:pre;';
        if (it.rot) d.style.transform = 'rotate(' + it.rot + 'deg)';
        d.textContent = it.lines.join('\n');
        return d;
      case 'box':
        d = el('div', 'it bx');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;width:' + it.w + 'px;height:' + it.h + 'px;' +
          'border-radius:' + it.r + 'px;background:' + it.fill + ';' +
          (it.stroke !== 'none' ? 'border:' + it.sw + 'px solid ' + it.stroke + ';' : '') +
          'opacity:' + it.op + ';';
        if (it.dash) d.style.borderStyle = 'dashed';
        if (it.rot) d.style.transform = 'rotate(' + it.rot + 'deg)';
        if (it.shadow) d.style.boxShadow = '0 4px 10px -6px rgba(74,63,53,.5)';
        return d;
      case 'path':
        d = el('div', 'it pth');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;width:' + it.w + 'px;height:' + it.h + 'px;opacity:' + it.op + ';';
        if (it.rot) d.style.transform = 'rotate(' + it.rot + 'deg)';
        d.innerHTML = '<svg width="' + it.w + '" height="' + it.h + '" viewBox="0 0 ' + it.w + ' ' + it.h + '">' +
          '<path d="' + it.d + '" fill="' + it.fill + '" stroke="' + it.stroke + '" stroke-width="' + it.sw + '"/></svg>';
        return d;
      case 'line':
        d = el('div', 'it ln');
        var dx = it.x2 - it.x1, dy = it.y2 - it.y1;
        var len = Math.sqrt(dx * dx + dy * dy);
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        d.style.cssText = 'left:' + it.x1 + 'px;top:' + (it.y1 - it.sw / 2) + 'px;width:' + len + 'px;height:' + it.sw + 'px;' +
          'background:' + it.color + ';opacity:' + it.op + ';transform:rotate(' + ang + 'deg);transform-origin:0 50%;' +
          (it.dash ? 'background-image:linear-gradient(90deg,' + it.color + ' 0 55%,transparent 55% 100%);background-size:6px 100%;background-color:transparent;' : '');
        if (it.dash) d.style.height = Math.max(1, it.sw) + 'px';
        return d;
      case 'dot':
        d = el('div', 'it dt');
        d.style.cssText = 'left:' + (it.x - it.r) + 'px;top:' + (it.y - it.r) + 'px;width:' + it.r * 2 + 'px;height:' + it.r * 2 +
          'px;border-radius:50%;background:' + it.color + ';opacity:' + it.op + ';';
        return d;
      case 'doodle':
        d = el('div', 'it dd');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;width:' + it.size + 'px;height:' + it.size + 'px;opacity:' + it.op + ';';
        if (it.rot) d.style.transform = 'rotate(' + it.rot + 'deg)';
        d.innerHTML = KD.svg(it.id, it.size);
        return d;
      case 'emoji':
        d = el('div', 'it em');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;font-size:' + it.size + 'px;line-height:' + (it.size + 4) + 'px;';
        if (it.rot) d.style.transform = 'rotate(' + it.rot + 'deg)';
        d.textContent = it.e;
        return d;
      case 'tape':
        d = el('div', 'it tp');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;width:' + it.w + 'px;height:' + it.h + 'px;' +
          'background:' + it.fill + ';opacity:' + it.op + ';transform:rotate(' + it.rot + 'deg);';
        if (it.pattern === 'dot') d.style.backgroundImage = 'radial-gradient(rgba(255,255,255,.75) 1.4px, transparent 1.6px)';
        else if (it.pattern === 'stripe') d.style.backgroundImage = 'repeating-linear-gradient(45deg, rgba(255,255,255,.5) 0 4px, transparent 4px 8px)';
        if (it.pattern === 'dot') d.style.backgroundSize = '7px 7px';
        return d;
      case 'stamp':
        d = el('div', 'it st');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;border:2.5px solid ' + it.color + ';color:' + it.color +
          ';transform:translate(-50%,-50%) rotate(' + it.rot + 'deg);';
        d.innerHTML = '<span>' + it.text + '</span>';
        return d;
      case 'barcode':
        d = el('div', 'it bc');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;width:' + it.w + 'px;height:' + it.h + 'px;';
        d.innerHTML = barcodeSVG(it.w, it.h, it.color, hashStr(it.x + ':' + it.y + ':' + it.w));
        return d;
      case 'avatar':
        d = el('div', 'it av');
        d.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;width:' + it.w + 'px;height:' + it.h + 'px;transform:rotate(' + it.rot + 'deg);';
        d.innerHTML = '<div class="av-in">' + KD.avatarSvg(it.kind, it.w - 8) + '</div>' +
          '<div class="av-cap">' + (it.label || '') + '</div>';
        return d;
    }
    return null;
  }

  function renderDOM(layout) {
    var sheet = el('div', 'sheet th-' + layout.theme + ' paper-' + layout.paper);
    sheet.style.width = layout.W + 'px';
    sheet.style.height = layout.H + 'px';
    layout.items.forEach(function (it) {
      var e = itemEl(it);
      if (!e) return;
      if (it.mi != null) e.setAttribute('data-mi', it.mi);
      sheet.appendChild(e);
    });
    return sheet;
  }

  /* =========================================================
     CANVAS 렌더
     ========================================================= */
  var imgCache = {};
  function loadImg(key, mk) {
    if (imgCache[key]) return imgCache[key];
    var p = new Promise(function (res) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mk());
    });
    imgCache[key] = p;
    return p;
  }
  function doodleImg(id) { return loadImg('d:' + id, function () { return KD.rawSvg(id); }); }
  function avatarImg(kind) { return loadImg('a:' + kind, function () { return KD.rawAvatar(kind); }); }

  function bgDraw(ctx2d, L) {
    var Wd = L.W, Ht = L.H, theme = L.theme, paper = L.paper;
    if (theme === 'mong') {
      var gr = ctx2d.createLinearGradient(0, 0, 90, Ht);
      gr.addColorStop(0, '#FDE7EF');
      gr.addColorStop(0.45, '#EFE4F7');
      gr.addColorStop(1, '#F6F0FF');
      ctx2d.fillStyle = gr;
      ctx2d.fillRect(0, 0, Wd, Ht);
      return;
    }
    if (theme === 'vintage') {
      ctx2d.fillStyle = '#EADDCA';
      ctx2d.fillRect(0, 0, Wd, Ht);
      // 섬유질
      ctx2d.strokeStyle = 'rgba(150,125,95,.10)';
      ctx2d.lineWidth = 1;
      var r = rngFactory(7);
      for (var i = 0; i < 160; i++) {
        var x = r() * Wd, y = r() * Ht, len = 4 + r() * 12;
        ctx2d.beginPath(); ctx2d.moveTo(x, y); ctx2d.lineTo(x + len, y + (r() * 2 - 1)); ctx2d.stroke();
      }
      return;
    }
    var base = '#FFFDF6';
    if (theme === 'mag') base = '#FBF9F4';
    if (theme === 'draw') base = '#FFFDF8';
    if (paper === 'kraft') base = '#F3E7D2';
    ctx2d.fillStyle = base;
    ctx2d.fillRect(0, 0, Wd, Ht);
    var gridColor = theme === 'draw' ? 'rgba(150,160,180,.18)' : 'rgba(150,160,180,.20)';
    if (paper === 'grid') {
      ctx2d.strokeStyle = gridColor;
      ctx2d.lineWidth = 1;
      for (var gx = 0; gx < Wd; gx += 18) { ctx2d.beginPath(); ctx2d.moveTo(gx + .5, 0); ctx2d.lineTo(gx + .5, Ht); ctx2d.stroke(); }
      for (var gy = 0; gy < Ht; gy += 18) { ctx2d.beginPath(); ctx2d.moveTo(0, gy + .5); ctx2d.lineTo(Wd, gy + .5); ctx2d.stroke(); }
    } else if (paper === 'dot') {
      ctx2d.fillStyle = 'rgba(150,140,125,.30)';
      for (var dx = 9; dx < Wd; dx += 18) for (var dy = 9; dy < Ht; dy += 18) {
        ctx2d.beginPath(); ctx2d.arc(dx, dy, 1.1, 0, Math.PI * 2); ctx2d.fill();
      }
    }
  }

  function roundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawTextItem(c, it) {
    c.save();
    c.font = fstr(it.size, it.font, it.weight);
    c.fillStyle = it.color;
    c.globalAlpha = it.op;
    c.textBaseline = 'middle';
    var cx = it.x + (it.w || 0) / 2, cy = it.y + (it.lines.length * it.lh) / 2;
    if (it.rot) {
      c.translate(cx, cy);
      c.rotate(it.rot * Math.PI / 180);
      c.translate(-cx, -cy);
    }
    it.lines.forEach(function (line, i) {
      var ty = it.y + it.lh * (i + 0.5);
      var tx = it.x;
      if (it.align === 'center') tx = it.x + (it.w || 0) / 2 - c.measureText(line).width / 2;
      else if (it.align === 'right') tx = it.x + (it.w || 0) - c.measureText(line).width;
      if (it.ls) {
        var xx = tx;
        for (var k = 0; k < line.length; k++) {
          c.fillText(line.charAt(k), xx, ty);
          xx += c.measureText(line.charAt(k)).width + it.ls;
        }
      } else {
        c.fillText(line, tx, ty);
      }
    });
    c.restore();
  }

  function drawItem(c, it, loaded) {
    var rot = it.rot || 0;
    var rad = rot * Math.PI / 180;
    c.save();
    c.globalAlpha = it.op == null ? 1 : it.op;

    if (it.t === 'text') { drawTextItem(c, it); c.restore(); return; }

    if (it.t === 'line') {
      c.strokeStyle = it.color; c.lineWidth = it.sw;
      if (it.dash) c.setLineDash(it.dash);
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(it.x1, it.y1); c.lineTo(it.x2, it.y2); c.stroke();
      c.restore(); return;
    }
    if (it.t === 'dot') {
      c.fillStyle = it.color;
      c.beginPath(); c.arc(it.x, it.y, it.r, 0, Math.PI * 2); c.fill();
      c.restore(); return;
    }
    if (it.t === 'stamp') {
      c.translate(it.x, it.y);
      c.rotate(rad);
      c.strokeStyle = it.color; c.lineWidth = 2.4;
      c.font = fstr(11, 'round', 700);
      var tw = c.measureText(it.text).width + 18;
      roundRect(c, -tw / 2, -13, tw, 26, 5); c.stroke();
      roundRect(c, -tw / 2 + 3, -10, tw - 6, 20, 3); c.stroke();
      c.fillStyle = it.color;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(it.text, 0, 1);
      c.restore(); return;
    }
    if (it.t === 'barcode') {
      c.translate(it.x, it.y);
      var n = Math.max(16, Math.round(it.w / 2.2));
      var step = it.w / n;
      var rr = barRand(hashStr(it.x + ':' + it.y + ':' + it.w));
      c.fillStyle = it.color;
      for (var bi = 0; bi < n; bi++) {
        var rv2 = rr();
        if (rv2 < 0.16) continue;
        c.fillRect(bi * step, 0, step * (rv2 > 0.62 ? 0.74 : 0.36), it.h);
      }
      c.restore(); return;
    }
    if (it.t === 'emoji') {
      c.translate(it.x, it.y);
      if (rot) c.rotate(rad);
      c.font = fstr(it.size, 'hand');
      c.textBaseline = 'top';
      c.fillText(it.e, 0, 0);
      c.restore(); return;
    }

    // 박스류는 중심 회전
    var cx = it.x + (it.w || 0) / 2, cy = it.y + (it.h || 0) / 2;
    if (rot) { c.translate(cx, cy); c.rotate(rad); c.translate(-cx, -cy); }

    if (it.t === 'box') {
      if (it.fill !== 'transparent' && it.fill !== 'none') {
        c.fillStyle = it.fill;
        roundRect(c, it.x, it.y, it.w, it.h, it.r); c.fill();
      }
      if (it.stroke !== 'none') {
        c.strokeStyle = it.stroke; c.lineWidth = it.sw;
        if (it.dash) c.setLineDash(it.dash);
        roundRect(c, it.x, it.y, it.w, it.h, it.r); c.stroke();
      }
    } else if (it.t === 'path') {
      c.translate(it.x, it.y);
      var p = new Path2D(it.d);
      if (it.fill !== 'none') { c.fillStyle = it.fill; c.fill(p); }
      if (it.stroke !== 'none') { c.strokeStyle = it.stroke; c.lineWidth = it.sw; c.stroke(p); }
    } else if (it.t === 'doodle') {
      var img = loaded['d:' + it.id];
      if (img) c.drawImage(img, it.x, it.y, it.size, it.size);
    } else if (it.t === 'avatar') {
      c.save();
      c.shadowColor = 'rgba(74,63,53,.30)';
      c.shadowBlur = 6; c.shadowOffsetY = 2;
      c.fillStyle = '#FFFDF8';
      c.fillRect(it.x, it.y, it.w, it.h);
      c.restore();
      var av = loaded['a:' + it.kind];
      if (av) c.drawImage(av, it.x + 4, it.y + 5, it.w - 8, (it.w - 8) * 94 / 80);
      c.fillStyle = '#8B7A69';
      c.font = fstr(8.5, 'mono');
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(it.label || '', it.x + it.w / 2, it.y + it.h - 8);
    } else if (it.t === 'tape') {
      c.fillStyle = it.fill;
      c.fillRect(it.x, it.y, it.w, it.h);
      if (it.pattern === 'dot') {
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (var tx = it.x + 4; tx < it.x + it.w; tx += 7)
          for (var ty = it.y + 4; ty < it.y + it.h; ty += 7) {
            c.beginPath(); c.arc(tx, ty, 1.4, 0, Math.PI * 2); c.fill();
          }
      } else if (it.pattern === 'stripe') {
        c.save();
        c.beginPath(); c.rect(it.x, it.y, it.w, it.h); c.clip();
        c.strokeStyle = 'rgba(255,255,255,.55)';
        c.lineWidth = 3;
        for (var sx2 = it.x - it.h; sx2 < it.x + it.w + it.h; sx2 += 8) {
          c.beginPath(); c.moveTo(sx2, it.y + it.h); c.lineTo(sx2 + it.h, it.y); c.stroke();
        }
        c.restore();
      }
    }
    c.restore();
  }

  async function drawSheet(layout, scale, opts) {
    opts = opts || {};
    var S = scale || 2;
    var margin = opts.margin ? 18 : 0;
    var cv = document.createElement('canvas');
    cv.width = Math.round((layout.W + margin * 2) * S);
    cv.height = Math.round((layout.H + margin * 2) * S);
    var c = cv.getContext('2d');
    c.scale(S, S);
    if (margin) {
      c.fillStyle = '#FAF7F0';
      c.fillRect(0, 0, layout.W + margin * 2, layout.H + margin * 2);
      c.translate(margin, margin);
    }
    var L2 = { W: layout.W, H: layout.H, theme: layout.theme, paper: layout.paper };
    c.save();
    c.beginPath();
    c.rect(0, 0, layout.W, layout.H);
    c.clip();
    bgDraw(c, L2);
    c.restore();

    // 이미지 미리 로드
    var imgs = {};
    layout.items.forEach(function (it) {
      if (it.t === 'doodle') imgs['d:' + it.id] = it.id;
      if (it.t === 'avatar') imgs['a:' + it.kind] = it.kind;
    });
    var loaded = {};
    await Promise.all(Object.keys(imgs).map(function (k) {
      return (k.charAt(0) === 'a' ? avatarImg(imgs[k]) : doodleImg(imgs[k])).then(function (img) { loaded[k] = img; });
    }));

    for (var i = 0; i < layout.items.length; i++) drawItem(c, layout.items[i], loaded);
    return cv;
  }

  window.KDSheet = {
    W: W, FF: FF, THEMES: THEMES, MOODS: MOODS, WEEK: WEEK,
    build: build, renderDOM: renderDOM, drawSheet: drawSheet,
    dateBits: dateBits, parseKey: parseKey, keyOf: keyOf, pad2: pad2, moodOf: moodOf,
    hashStr: hashStr
  };
})();

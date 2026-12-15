/* ============================================================
 * 结算页新增三块可视化（全部由本局真实成绩计算，零写死数字）
 *   ① 六维能力画像  ：六个维度全部来自真实评分项 / 真实间隔
 *   ② 存活率衰减曲线：AHA「每延迟 1 分钟降 7~10%」+ 本局真实判断用时
 *   ③ 按压时间轴回放：真实 intervals 累加成时间轴，按同口径判定着色
 * 只做展示，不碰评分 / 判定 / 游戏状态。
 * 判定口径与 V1 完全一致：500~600ms PERFECT；420~680ms GOOD；其余 MISS
 * ============================================================ */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DATA = null;

  /* 色板：数值与 design.css 的设计变量一一对应（Canvas 无法直接读 CSS 变量） */
  var C = {
    blue: '#4da3ff', green: '#35d07f', greenHi: '#7ff0b3', gold: '#ffd45e',
    red: '#ff6b6b', tx1: '#eef4ff', tx2: '#c2d1e6', tx3: '#94a6c0', tx4: '#6d809c',
    grid: 'rgba(120,160,220,.10)', axis: 'rgba(120,160,220,.32)'
  };

  /* ---------- 画布适配：3 倍采样，避免小字发糊 ---------- */
  function fit(id) {
    var c = $(id), r = c.getBoundingClientRect(), d = Math.max(3, window.devicePixelRatio || 1);
    if (!r.width || !r.height) return null;
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, r.width, r.height);
    return { g: g, w: r.width, h: r.height };
  }
  function text(g, s, x, y, size, color, align, bold) {
    g.font = (bold ? 'bold ' : '') + size + 'px "Microsoft YaHei","PingFang SC",sans-serif';
    g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
    g.fillText(s, x, y);
  }

  /* ---------- 判定口径（与 classifyInterval 一致） ---------- */
  function classify(ms) {
    if (ms >= 500 && ms <= 600) return 'PERFECT';
    if (ms >= 420 && ms <= 680) return 'GOOD';
    return 'MISS';
  }

  /* ============================================================
   * ① 六维能力画像
   * 现场判断 = 前置决策正确率；反应速度 = 评分反应项；
   * 按压节奏 = 评分节奏项；按压稳定 = 间隔变异系数换算；
   * AED 流程 = 评分流程项；吹气操作 = 评分吹气项。
   * ============================================================ */
  function dimsOf(payload) {
    var r = payload.result, sc = r.score, rv = payload.review, dec = window.__DECISION;
    var ivs = payload.intervals || [];

    // 稳定度：间隔标准差 / 平均值 → 变异系数越小越稳
    var stable = 0;
    if (ivs.length > 1) {
      var sum = 0, i, mean, vr = 0;
      for (i = 0; i < ivs.length; i++) sum += ivs[i];
      mean = sum / ivs.length;
      for (i = 0; i < ivs.length; i++) vr += (ivs[i] - mean) * (ivs[i] - mean);
      var cv = Math.sqrt(vr / ivs.length) / mean;
      stable = Math.max(0, Math.min(100, Math.round(100 - cv * 100)));
    }

    var judge = dec && dec.total ? Math.round(dec.correct / dec.total * 100) : 0;
    return [
      { k: '现场判断', v: judge,                              src: dec ? dec.correct + '/' + dec.total + ' 决策正确' : '本局无决策数据' },
      { k: '反应速度', v: Math.round(sc.reaction / 30 * 100), src: '反应得分 ' + sc.reaction + '/30' },
      { k: '按压节奏', v: Math.round(sc.rhythm / 120 * 100),  src: '节奏得分 ' + sc.rhythm + '/120' },
      { k: '按压稳定', v: stable,                             src: ivs.length ? '按真实间隔波动计算' : '无有效间隔' },
      { k: 'AED 流程', v: Math.round(sc.flow / 30 * 100),     src: '流程得分 ' + sc.flow + '/30' },
      { k: '吹气操作', v: Math.round(sc.blow / 20 * 100),     src: '吹气得分 ' + sc.blow + '/20' }
    ];
  }

  function drawRadar(dims) {
    var s = fit('vzRadar'); if (!s) return;
    var g = s.g, w = s.w, h = s.h;
    var cx = w / 2, cy = h / 2 + 4, R = Math.min(w * 0.33, h * 0.36);
    var n = dims.length, start = -Math.PI / 2;

    function pt(i, val) {
      var a = start + i * 2 * Math.PI / n, rr = R * (val / 100);
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
    }
    // 网格 5 层
    for (var lv = 20; lv <= 100; lv += 20) {
      g.beginPath();
      for (var i = 0; i < n; i++) {
        var p = pt(i, lv);
        if (i === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]);
      }
      g.closePath();
      g.strokeStyle = lv === 100 ? C.axis : C.grid; g.lineWidth = 1; g.stroke();
    }
    // 轴线 + 标签
    for (var k = 0; k < n; k++) {
      var e = pt(k, 100);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(e[0], e[1]);
      g.strokeStyle = C.grid; g.stroke();
      var a = start + k * 2 * Math.PI / n;
      var lx = cx + Math.cos(a) * (R + 26), ly = cy + Math.sin(a) * (R + 20);
      var al = Math.abs(Math.cos(a)) < 0.2 ? 'center' : (Math.cos(a) > 0 ? 'left' : 'right');
      text(g, dims[k].k, lx, ly, 13, C.tx2, al);
    }
    // 满分基准（虚线）
    g.setLineDash([4, 4]); g.beginPath();
    for (var b = 0; b < n; b++) {
      var bp = pt(b, 100);
      if (b === 0) g.moveTo(bp[0], bp[1]); else g.lineTo(bp[0], bp[1]);
    }
    g.closePath(); g.strokeStyle = C.tx4; g.stroke(); g.setLineDash([]);
    // 真实数据多边形
    g.beginPath();
    for (var d = 0; d < n; d++) {
      var dp = pt(d, dims[d].v);
      if (d === 0) g.moveTo(dp[0], dp[1]); else g.lineTo(dp[0], dp[1]);
    }
    g.closePath();
    g.fillStyle = 'rgba(77,163,255,.20)'; g.fill();
    g.strokeStyle = C.blue; g.lineWidth = 2.4; g.stroke();
    for (var v = 0; v < n; v++) {
      var vp = pt(v, dims[v].v);
      g.beginPath(); g.arc(vp[0], vp[1], 4, 0, Math.PI * 2);
      g.fillStyle = C.blue; g.fill();
      g.strokeStyle = C.tx1; g.lineWidth = 1.2; g.stroke();
    }
    // 中心说明
    var avg = Math.round(dims.reduce(function (a, x) { return a + x.v; }, 0) / n);
    text(g, String(avg), cx, cy - 6, 26, C.tx1, 'center', true);
    text(g, '综合', cx, cy + 16, 11, C.tx3);

    // 下方分值小表
    $('vzRadarNote').innerHTML =
      '<div class="vz-dims">' + dims.map(function (x) {
        var col = x.v >= 90 ? C.greenHi : x.v >= 60 ? C.gold : C.red;
        return '<div class="vz-dim"><div class="k">' + x.k + '</div>' +
               '<div class="v" style="color:' + col + '">' + x.v + '<small>/100</small></div>' +
               '<div class="src">' + x.src + '</div></div>';
      }).join('') + '</div>' +
      '<div style="margin-top:8px">全部六个维度由本局真实成绩换算，未填任何示例数字。' +
      '<span class="vz-hi">绿色 ≥90</span> · <span class="vz-warn">黄色 60～89</span> · 红色 &lt;60。</div>';
  }

  /* ============================================================
   * ② 存活率衰减曲线
   * AHA：未实施 CPR 时，每延迟 1 分钟存活率降 7~10%。
   * 画 7% / 10% 两条边界的区间带，中间 8.5% 主曲线。
   * 竖线 = 本局 p1Ms（判断 + 呼救真实用时，游戏内计时）。
   * ============================================================ */
  function drawSurv(payload) {
    var s = fit('vzSurv'); if (!s) return;
    var g = s.g, w = s.w, h = s.h;
    var L = 46, Rg = 16, T = 18, B = 34;
    var pw = w - L - Rg, ph = h - T - B;
    var MAXMIN = 4;                       // 黄金四分钟
    var YTOP = 100, YBOT = 60;            // 存活率纵轴范围

    function X(min) { return L + min / MAXMIN * pw; }
    function Y(pct) { return T + (YTOP - pct) / (YTOP - YBOT) * ph; }

    // 网格 + 坐标
    g.lineWidth = 1;
    for (var p = 100; p >= 60; p -= 10) {
      g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(L + pw, Y(p));
      g.strokeStyle = C.grid; g.stroke();
      text(g, p + '%', L - 8, Y(p), 11, C.tx4, 'right');
    }
    for (var m = 0; m <= MAXMIN; m++) {
      g.beginPath(); g.moveTo(X(m), T); g.lineTo(X(m), T + ph);
      g.strokeStyle = C.grid; g.stroke();
      text(g, m + '分', X(m), h - 14, 11, C.tx4);
    }
    // 7%~10% 区间带
    g.beginPath();
    for (var t = 0; t <= MAXMIN; t += 0.05) g.lineTo(X(t), Y(100 * Math.pow(0.93, t)));
    for (var u = MAXMIN; u >= 0; u -= 0.05) g.lineTo(X(u), Y(100 * Math.pow(0.90, u)));
    g.closePath(); g.fillStyle = 'rgba(53,208,127,.10)'; g.fill();
    // 主曲线（8.5%）
    g.beginPath();
    for (var q = 0; q <= MAXMIN; q += 0.05) {
      var yy = Y(100 * Math.pow(0.915, q));
      if (q === 0) g.moveTo(X(q), yy); else g.lineTo(X(q), yy);
    }
    g.strokeStyle = C.green; g.lineWidth = 2.6; g.stroke();

    // 本局真实判断用时
    var p1 = Number(payload.result.p1Ms);
    var sec = isFinite(p1) && p1 > 0 ? p1 / 1000 : 0;
    if (sec > 0) {
      var mm = Math.min(sec / 60, MAXMIN);
      var px = X(mm), py = Y(100 * Math.pow(0.915, mm));
      g.beginPath(); g.moveTo(px, T); g.lineTo(px, T + ph);
      g.strokeStyle = C.gold; g.lineWidth = 2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.arc(px, py, 5.5, 0, Math.PI * 2);
      g.fillStyle = C.gold; g.fill(); g.strokeStyle = C.tx1; g.lineWidth = 1.4; g.stroke();
      var lx = px > L + pw * 0.72 ? px - 10 : px + 10;
      var al = px > L + pw * 0.72 ? 'right' : 'left';
      text(g, '你 ' + sec.toFixed(1) + ' 秒', lx, T + 12, 13, C.gold, al, true);
    }

    $('vzSurvNote').innerHTML =
      '依据 <b>AHA 成人 BLS</b>：未实施 CPR 时，每延迟 1 分钟存活率约降 <b>7～10%</b>（图中绿色区间带）。' +
      '金色竖线是你本局从开始到<b>完成判断、呼救</b>的真实用时 <b class="vz-hi">' + sec.toFixed(1) + ' 秒</b>，' +
      '对应 CAT 目标 ≤10 秒 —— 越靠近左端越好。<br>' +
      '说明：曲线为指南给出的科普规律，不是本作品新发现的医学结论；游戏内计时只覆盖判断呼救环节，' +
      '不等同于真实现场从倒地到开始按压的全部时间。';
  }

  /* ============================================================
   * ③ 按压时间轴回放
   * 真实 intervals 依次累加 = 每次按压的发生时刻。
   * 用与 V1 相同的口径给每次间隔着色；标出两轮分界（第 30 次）。
   * ============================================================ */
  function drawTimeline(payload) {
    var s = fit('vzTimeline'); if (!s) return;
    var g = s.g, w = s.w, h = s.h;
    var ivs = payload.intervals || [];
    var L = 18, Rg = 18, T = 30, B = 40;
    var pw = w - L - Rg, base = h - B;

    if (!ivs.length) {
      text(g, '本局没有有效按压间隔', w / 2, h / 2, 14, C.tx3);
      $('vzTlNote').textContent = '本局没有产生有效按压间隔，时间轴为空。';
      return;
    }
    var times = [0], acc = 0, i;
    for (i = 0; i < ivs.length; i++) { acc += ivs[i]; times.push(acc); }
    var total = Math.max(acc, 1);
    function X(ms) { return L + ms / total * pw; }

    // 基线 + 刻度
    g.beginPath(); g.moveTo(L, base); g.lineTo(L + pw, base);
    g.strokeStyle = C.axis; g.lineWidth = 1.4; g.stroke();
    for (var sec = 0; sec * 1000 <= total; sec += 5) {
      var xx = X(sec * 1000);
      g.beginPath(); g.moveTo(xx, base); g.lineTo(xx, base + 6);
      g.strokeStyle = C.tx4; g.stroke();
      text(g, sec + 's', xx, base + 18, 11, C.tx4);
    }

    // 两轮分界（第 30 次之后）
    var splitIdx = Math.min(30, times.length - 1);
    var sx = X(times[splitIdx]);
    g.beginPath(); g.moveTo(sx, T - 8); g.lineTo(sx, base + 6);
    g.strokeStyle = C.tx4; g.lineWidth = 1; g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]);
    text(g, '第 2 轮', sx + 6, T, 11, C.tx3, 'left');

    // 每次按压：竖线 + 圆点，颜色按真实间隔判定
    var cnt = { PERFECT: 0, GOOD: 0, MISS: 0 }, maxGap = 0;
    for (i = 0; i < times.length; i++) {
      var ms = i === 0 ? 0 : ivs[i - 1];
      if (ms > maxGap) maxGap = ms;
      var cls = i === 0 ? 'PERFECT' : classify(ms);
      cnt[cls]++;
      var col = cls === 'PERFECT' ? C.green : cls === 'GOOD' ? C.gold : C.red;
      var px = X(times[i]);
      g.beginPath(); g.moveTo(px, base); g.lineTo(px, base - 16);
      g.strokeStyle = col; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(px, base - 20, 3.4, 0, Math.PI * 2);
      g.fillStyle = col; g.fill();
    }
    text(g, '共 ' + times.length + ' 次按压 · 用时 ' + (total / 1000).toFixed(1) + ' 秒', L, T, 12, C.tx2, 'left');

    $('vzTlNote').innerHTML =
      '按真实间隔铺开：<span class="vz-hi">PERFECT ' + cnt.PERFECT + ' 次</span> · ' +
      '<span class="vz-warn">可接受 ' + cnt.GOOD + ' 次</span> · 偏了 ' + cnt.MISS + ' 次；' +
      '最长一次间隔 <b>' + Math.round(maxGap) + 'ms</b>。' +
      '间隔越长，两点之间的距离越远 —— 一眼看出哪里手抖、哪里断档。<br>' +
      '着色口径与游戏判定完全一致（500～600ms PERFECT，420～680ms 可接受），' +
      '本图只做回放，不参与评分。';
  }

  /* ---------- 统一重绘 ---------- */
  function redraw() {
    if (!DATA) return;
    drawRadar(dimsOf(DATA));
    drawSurv(DATA);
    drawTimeline(DATA);
  }

  /* ---------- 包装 __onPhase，与 freq-lab.js 同一模式 ---------- */
  var prevPhase = window.__onPhase;
  window.__onPhase = function (payload) {
    if (prevPhase) prevPhase(payload);
    if (payload && payload.phase === 'RESULT' && payload.result && payload.review) {
      DATA = payload;
      redraw();
    } else if (payload && payload.phase !== 'RESULT') {
      DATA = null;
    }
  };

  window.addEventListener('resize', function () {
    if (DATA) redraw();
  });
})();

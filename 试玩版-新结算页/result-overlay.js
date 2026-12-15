/* ============================================================
 * 试玩版 · 新结算覆盖层（真实数据驱动）
 * 只负责展示：所有数字来自 bridge 送来的 game.result / buildReview
 * 历史平均频率用 localStorage 累计本机真实游玩记录，绝不写死
 * ============================================================ */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var overlay = $('resultOverlay');
  var view = 'review';            // review=数据复盘 / detail=成绩明细
  var DATA = null;
  var waveRaf = 0;

  var GRADE_MSG = {
    S: '自主循环恢复（ROSC）· 伤员恢复呼吸！',
    A: '抢救成功 · 伤员恢复了呼吸！',
    B: '抢救有效 · 伤员恢复部分循环，等待专业救援',
    C: '抢救不足 · 伤员仍在危险中，再来一次！'
  };
  var GRADE_COLOR = { S: '#ffd45e', A: '#35d07f', B: '#4da3ff', C: '#ff6b6b' };

  /* ---------- 本机真实历史（平均频率），最多留 8 局 ---------- */
  var LS_KEY = 'golden4min_history_v1';
  function loadHistory() {
    try { var a = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function pushHistory(bpm) {
    if (!bpm) return loadHistory();
    var a = loadHistory();
    a.push(bpm);
    if (a.length > 8) a = a.slice(a.length - 8);
    try { localStorage.setItem(LS_KEY, JSON.stringify(a)); } catch (e) {}
    return a;
  }

  /* ---------- 桥接：阶段切换 ---------- */
  window.__onPhase = function (payload) {
    if (payload.phase === 'RESULT') {
      DATA = payload;
      view = 'review';
      // 只在切换到 RESULT 的那一刻记一次历史，避免重渲染重复记录
      var hist = loadHistory();
      var lastKey = 'golden4min_laststamp';
      var stamp = String(payload.result.total) + '/' + String(payload.review.avgBpm);
      try {
        if (localStorage.getItem(lastKey) !== stamp) {
          hist = pushHistory(payload.review.avgBpm);
          localStorage.setItem(lastKey, stamp);
        }
      } catch (e) {}
      overlay.classList.add('show');
      render();
    } else {
      overlay.classList.remove('show');
      cancelAnimationFrame(waveRaf);
    }
  };

  window.__onResultViewChange = function (v) { view = v; render(); };

  /* ---------- 渲染 ---------- */
  function render() {
    if (!DATA) return;
    var sc = DATA.result.score, rv = DATA.review, gc = GRADE_COLOR[sc.grade] || '#ffd45e';
    $('roGrade').textContent = sc.grade;
    $('roGrade').style.color = gc;
    $('roGrade').style.textShadow = '0 0 26px ' + gc + '99';
    $('roRing').style.stroke = gc;
    $('roRing').style.filter = 'drop-shadow(0 0 9px ' + gc + 'bb)';
    $('roTotal').innerHTML = sc.total + ' <small>/ 200</small>';
    $('roCombo').innerHTML = '最佳连准 <b style="color:#4da3ff">×' + DATA.comboBest + '</b> · 连续 PERFECT';
    $('roStory').textContent = GRADE_MSG[sc.grade] || '';
    $('roStory').style.color = gc;
    $('roStory').style.borderColor = gc + '66';
    $('roStory').style.background = gc + '18';

    $('roAvg').textContent = rv.avgBpm;
    $('roMs').textContent = '次/分 · 间隔 ' + rv.avgMs + 'ms';
    $('roGold').textContent = rv.goldRate + '%';
    $('roGoldSub').textContent = '落在 500～600ms · ' + rv.gold + '/' + rv.count + ' 次';
    $('roStreak').textContent = '×' + DATA.comboBest;

    // 情境决策（来自前置流程的真实作答）
    var dec = window.__DECISION;
    var sp = $('roScenePanel');
    if (dec) {
      sp.style.display = '';
      $('roSceneTitle').textContent = '情境决策 · ' + dec.scene;
      $('roSceneDesc').textContent = '本局现场：' + dec.scene + '　·　' + dec.correct + '/' + dec.total + ' 个决策正确';
      $('roScCorrect').textContent = dec.correct + ' / ' + dec.total;
      $('roScRt').textContent = dec.avgRt.toFixed(1) + ' 秒';
      $('roScCite').textContent = dec.cited;
    } else {
      sp.style.display = 'none';
    }

    // 节奏分布（真实判定数）
    var tot = rv.perfect + rv.good + rv.miss || 1;
    var pw = rv.perfect * 100 / tot, gw = rv.good * 100 / tot, mw = rv.miss * 100 / tot;
    $('roDistP').style.width = pw + '%';
    $('roDistG').style.width = gw + '%';
    $('roDistM').style.width = mw + '%';
    $('roLegend').innerHTML =
      '<span><i style="background:#35d07f"></i>PERFECT ' + rv.perfect + ' 次</span>' +
      '<span><i style="background:#4da3ff"></i>GOOD ' + rv.good + ' 次</span>' +
      '<span><i style="background:#ff6b6b"></i>偏了 ' + rv.miss + ' 次</span>';

    // 两轮趋势
    var trendTxt = '第 1 轮 ' + rv.r1 + '% → 第 2 轮 ' + rv.r2 + '% · ';
    trendTxt += rv.trend === 'up' ? '后半程更稳' : rv.trend === 'down' ? '后半程掉节奏，注意体力' : '两轮节奏稳定';
    $('roTrend').textContent = trendTxt;
    $('roAdvice').textContent = rv.advice;

    // 明细视图四项分数条
    var items = [
      ['节奏', sc.rhythm, 120, '#35d07f'],
      ['流程', sc.flow, 30, '#4da3ff'],
      ['吹气', sc.blow, 20, '#ffd45e'],
      ['反应', sc.reaction, 30, '#ff6b6b']
    ];
    $('roBars').innerHTML = items.map(function (it) {
      var w = Math.max(2, Math.round(it[1] / it[2] * 100));
      return '<div class="srow"><span class="sname">' + it[0] + '</span>' +
             '<div class="strack"><i style="width:' + w + '%;background:' + it[3] + ';box-shadow:0 0 10px ' + it[3] + '88"></i></div>' +
             '<span class="sval">' + it[1] + '/' + it[2] + '</span></div>';
    }).join('');
    $('roDetailStat').textContent = 'PERFECT ' + DATA.result.perfect + ' · GOOD ' + DATA.result.good +
      ' · 偏差 ' + DATA.result.miss + ' · 有效吹气 ' + DATA.result.blowValid + '/4 · AED 错误 ' + DATA.result.aedErrors;

    renderGrowth();
    drawWave();
    $('roViewReview').classList.toggle('on', view === 'review');
    $('roViewDetail').classList.toggle('on', view === 'detail');
    $('roSecReview').style.display = view === 'review' ? '' : 'none';
    $('roSecDetail').style.display = view === 'detail' ? '' : 'none';
    $('roHint').textContent = view === 'review' ? '按 D 看成绩明细' : '按 D 回数据复盘';
  }

  /* ---------- 三局成长曲线：本机真实历史 ---------- */
  function renderGrowth() {
    var hist = loadHistory();
    var box = $('roGrowth');
    if (!hist.length) { box.innerHTML = '<div class="gempty">暂无记录</div>'; return; }
    var shown = hist.slice(-3);
    var maxBpm = 160, minH = 18;
    box.innerHTML = shown.map(function (b, i) {
      var isLast = i === shown.length - 1;
      // 频率越接近 110 越好：柱高按「接近目标」映射
      var good = Math.max(0, 1 - Math.abs(b - 110) / 50);
      var h = minH + Math.round(good * 74);
      var col = good >= 0.8 ? 'now' : '';
      return '<div class="gcol"><div class="gbar ' + col + '" style="height:' + h + 'px"><span>' + b + '</span></div>' +
             '<small>第 ' + (hist.length - shown.length + i + 1) + ' 局</small></div>';
    }).join('');
    $('roGrowthNote').textContent = hist.length >= 3
      ? '本机累计 ' + hist.length + ' 局真实记录 · 越接近 100～120 越好（绿色）'
      : '本机累计 ' + hist.length + ' 局真实记录 · 多玩几局可看成长趋势';
  }

  /* ---------- 真实间隔波形 ---------- */
  function drawWave() {
    var c = $('roWave'), g = c.getContext('2d');
    var r = c.getBoundingClientRect(), d = Math.max(1, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    var w = r.width, h = r.height, base = h - 24, amp = h * 0.5;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#0a1222'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,160,220,.08)'; g.lineWidth = 1;
    for (var y = 20; y < h; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (var x = 26; x < w; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }

    var ivs = (DATA && DATA.intervals) || [];
    g.strokeStyle = '#35d07f'; g.lineWidth = 2.4; g.shadowBlur = 11; g.shadowColor = '#35d07f';
    g.beginPath();
    if (!ivs.length) {
      g.moveTo(0, base); g.lineTo(w, base);
    } else {
      var total = 0, i;
      for (i = 0; i < ivs.length; i++) total += Math.min(ivs[i], 1200);
      var scale = w / total;
      var cx = 0;
      for (i = 0; i < ivs.length; i++) {
        var dur = Math.min(ivs[i], 1200) * scale;
        var gold = ivs[i] >= 500 && ivs[i] <= 600;
        g.strokeStyle = gold ? '#35d07f' : '#ffc857';
        g.shadowColor = g.strokeStyle;
        g.moveTo(cx, base);
        g.bezierCurveTo(cx + dur * 0.30, base - amp, cx + dur * 0.55, base - amp, cx + dur * 0.8, base);
        g.lineTo(cx + dur, base);
        g.stroke();
        g.beginPath();
        cx += dur;
      }
    }
    g.shadowBlur = 0;
    g.fillStyle = '#8ff0bd'; g.font = '11px sans-serif';
    g.fillText('● 绿＝PERFECT 间隔 · 黄＝偏快/偏慢 · 共 ' + ivs.length + ' 次按压', 10, 16);
  }

  /* ---------- 按钮：和键盘 D / R 走同一条分发 ---------- */
  $('roBtnView').addEventListener('click', function () { window.__dispatchKey && window.__dispatchKey('D', true); });
  $('roBtnAgain').addEventListener('click', function () { window.__dispatchKey && window.__dispatchKey('R', true); });
  $('roViewReview').addEventListener('click', function () { if (view !== 'review') window.__dispatchKey && window.__dispatchKey('D', true); });
  $('roViewDetail').addEventListener('click', function () { if (view !== 'detail') window.__dispatchKey && window.__dispatchKey('D', true); });
  window.addEventListener('resize', function () { if (overlay.classList.contains('show')) drawWave(); });
})();

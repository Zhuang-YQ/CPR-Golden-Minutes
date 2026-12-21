/* ============================================================
 * 频率实验台（嵌在结算页）
 * 初始值 = 本局真实平均频率；判定口径与 V1 完全一致：
 *   500~600ms → PERFECT；420~680ms → GOOD(可接受)；其余 → 不计入
 * 只做展示与交互，不碰评分、不碰游戏状态。
 * ============================================================ */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var PERFECT_MIN = 500, PERFECT_MAX = 600, GOOD_MIN = 420, GOOD_MAX = 680;
  var rate = $('flRate');
  var bpm = 110, myBpm = 0, t0 = 0, raf = 0, tone = null, timer = null;
  var waveVisible = false;
  var practice = null;

  function classify(ms) {
    if (ms >= PERFECT_MIN && ms <= PERFECT_MAX) return { cls: 'j-good', txt: 'PERFECT · 黄金区间' };
    if (ms >= GOOD_MIN && ms <= GOOD_MAX) return ms < PERFECT_MIN
      ? { cls: 'j-ok', txt: '偏快 · 还在可接受范围' }
      : { cls: 'j-ok', txt: '偏慢 · 还在可接受范围' };
    return ms < GOOD_MIN ? { cls: 'j-bad', txt: '太快了 · 不计入有效按压' }
                         : { cls: 'j-bad', txt: '太慢了 · 不计入有效按压' };
  }
  function axisPos(v) { return ((v - 60) / 100) * 100; }

  /* 判定徽章的口径也要和真实成绩对照 */
  function myJudge(ms) {
    if (ms >= PERFECT_MIN && ms <= PERFECT_MAX) return { txt: '你的节奏：Perfect 命中', color: 'var(--c-green-hi)' };
    if (ms >= GOOD_MIN && ms <= GOOD_MAX) return ms < PERFECT_MIN
      ? { txt: '你的节奏：偏快一点', color: 'var(--c-gold)' }
      : { txt: '你的节奏：偏慢一点', color: 'var(--c-gold)' };
    return ms < GOOD_MIN ? { txt: '你的节奏：偏快较多', color: 'var(--c-red)' }
                         : { txt: '你的节奏：偏慢较多', color: 'var(--c-red)' };
  }

  function paintMy() {
    if (!myBpm) return;
    var ms = Math.round(60000 / myBpm), j = myJudge(ms);
    var box = $('flYou');
    box.innerHTML = '你本局的平均频率 <b>' + myBpm + '</b> 次/分 · 间隔 ' + ms + 'ms' +
      '<span class="fl-yj" style="color:' + j.color + '">' + j.txt + '</span>';
  }

  function resizeWave() {
    var c = $('flWave'), r = c.getBoundingClientRect(), d = Math.max(1, window.devicePixelRatio || 1);
    if (!r.width || !r.height) return null;
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { w: r.width, h: r.height, g: g };
  }

  function drawWave(ts) {
    var s = resizeWave();
    if (s) {
      var g = s.g, w = s.w, h = s.h;
      var ms = 60000 / bpm, gold = (ms >= PERFECT_MIN && ms <= PERFECT_MAX);
      var color = gold ? '#35d07f' : (ms < PERFECT_MIN ? '#ff6b6b' : '#ffc857');
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#0a1222'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(120,160,220,.08)'; g.lineWidth = 1;
      for (var y = 24; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      for (var x = 24; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      var pxPerMs = w / (ms * 5), scroll = (ts - t0) * pxPerMs;
      g.strokeStyle = color; g.lineWidth = 2.6; g.shadowBlur = 13; g.shadowColor = color;
      g.beginPath();
      var base = h - 30, amp = h * 0.5;
      for (var px = 0; px <= w; px += 2) {
        var ph = ((px + scroll) / pxPerMs) % ms, f = ph / ms;
        var yv = base - amp * Math.exp(-Math.pow((f - 0.10) / 0.075, 2))
                + amp * 0.34 * Math.exp(-Math.pow((f - 0.30) / 0.10, 2))
                - amp * 0.10 * Math.exp(-Math.pow((f - 0.52) / 0.14, 2));
        if (px === 0) g.moveTo(px, yv); else g.lineTo(px, yv);
      }
      g.stroke(); g.shadowBlur = 0;
      g.fillStyle = color; g.shadowBlur = 10; g.shadowColor = color;
      for (var i = -1; i < 6; i++) {
        var ppx = w / (ms * 5), offset = scroll % ppx, xx = i * ppx - offset + ppx * 0.10;
        if (xx < 0 || xx > w) continue;
        g.beginPath(); g.arc(xx, base - amp, 3.6, 0, Math.PI * 2); g.fill();
      }
      g.shadowBlur = 0;
      g.fillStyle = gold ? '#8ff0bd' : '#a9bcd4'; g.font = '12px sans-serif';
      g.fillText(gold ? '● 绿色 = 游戏里的 PERFECT 区间' : '● 当前不在 PERFECT 区间', 12, 19);
    }
    if (waveVisible) raf = requestAnimationFrame(drawWave);
  }

  function beep() {
    if (window.__audioMuted) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!tone) tone = new Ctx();
      if (tone.state === 'suspended') tone.resume();
      var o = tone.createOscillator(), gn = tone.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      gn.gain.setValueAtTime(0.0001, tone.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.22, tone.currentTime + 0.008);
      gn.gain.exponentialRampToValueAtTime(0.0001, tone.currentTime + 0.10);
      o.connect(gn); gn.connect(tone.destination);
      o.start(); o.stop(tone.currentTime + 0.11);
    } catch (e) {}
  }
  function stopTone() { if (timer) { clearInterval(timer); timer = null; } }
  function startTone() { stopTone(); beep(); timer = setInterval(beep, 60000 / bpm); }

  function paintAxis() { if ($('flMark')) $('flMark').style.left = axisPos(bpm) + '%'; }

  function updateRate() {
    bpm = parseInt(rate.value, 10);
    var ms = Math.round(60000 / bpm), j = classify(ms);
    $('flBpm').textContent = bpm;
    $('flMs').textContent = ms;
    if (myBpm) {
      var diffBpm = bpm - myBpm, diffMs = Math.round(60000 / bpm) - Math.round(60000 / myBpm);
      $('flCompare').textContent = '与你本局平均 ' + myBpm + ' 次/分相比：当前' + (diffBpm === 0 ? '相同' : (diffBpm > 0 ? '快 ' : '慢 ') + Math.abs(diffBpm) + ' 次/分') + '；单次间隔相差 ' + (diffMs > 0 ? '+' : '') + diffMs + 'ms。此处是节奏对照，不是额外评分。';
    } else $('flCompare').textContent = '本局没有有效按压频率，滑块仅作节奏演示。';
    var el = $('flJudge'); el.className = 'fl-judge ' + j.cls; el.textContent = j.txt;
    paintAxis();
    var cards = $('flPresets').querySelectorAll('.fl-preset');
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle('on', parseInt(cards[i].getAttribute('data-bpm'), 10) === bpm);
    }
    if (timer) { stopTone(); startTone(); }
  }

  function startWave() {
    if (waveVisible) return;
    waveVisible = true; t0 = performance.now(); raf = requestAnimationFrame(drawWave);
  }
  function stopWave() { waveVisible = false; if (raf) cancelAnimationFrame(raf); stopTone(); }

  /* 包装 __onPhase：进入 RESULT 时拿真实频率初始化，离开时停掉动画/声音 */
  var prevPhase = window.__onPhase;
  window.__onPhase = function (payload) {
    if (prevPhase) prevPhase(payload);
    if (payload && payload.phase === 'RESULT') {
      var avg = payload.review && payload.review.avgBpm;
      myBpm = (typeof avg === 'number' && avg > 0) ? Math.round(avg) : 0;
      paintMy();
      // 只有本局频率有效才用它当初始滑块值，否则留 110
      if (myBpm && myBpm >= 60 && myBpm <= 160) rate.value = myBpm;
      updateRate();
      startWave();
    } else {
      stopWave();
    }
  };

  rate.addEventListener('input', updateRate);
  var cards = $('flPresets').querySelectorAll('.fl-preset');
  for (var i = 0; i < cards.length; i++) {
    cards[i].addEventListener('click', function () { rate.value = this.getAttribute('data-bpm'); updateRate(); });
  }
  $('flMine').addEventListener('click', function () {
    if (!myBpm) { $('flLead').textContent = '本局没有有效按压数据，无法回到我的频率。'; return; }
    rate.value = myBpm; updateRate();
  });
  $('flPlay').addEventListener('click', startTone);
  $('flStop').addEventListener('click', stopTone);
  $('flPractice').addEventListener('click', function () {
    if (practice && practice.active) {
      practice.active = false;
      $('flPractice').textContent = '再练10拍';
      $('flPracticeResult').textContent = '练习结束：PERFECT ' + practice.perfect + ' · GOOD ' + practice.good + ' · 偏差 ' + practice.miss + '。这组练习不计入正式成绩。';
      return;
    }
    practice = { active: true, taps: 0, last: 0, perfect: 0, good: 0, miss: 0 };
    $('flPractice').textContent = '停止练习';
    $('flPracticeResult').textContent = '准备好后按空格或点页面：10次敲击，按真实间隔判定。';
  });
  function practiceTap() {
    if (!practice || !practice.active) return;
    var now = performance.now();
    if (practice.last) {
      var gap = now - practice.last;
      if (gap >= PERFECT_MIN && gap <= PERFECT_MAX) practice.perfect++;
      else if (gap >= GOOD_MIN && gap <= GOOD_MAX) practice.good++;
      else practice.miss++;
    }
    practice.last = now; practice.taps++;
    $('flPracticeResult').textContent = '练习敲击 ' + practice.taps + '/10 · 本次间隔' + (practice.taps > 1 ? ' ' + Math.round(now - (practice.previous || now)) + 'ms' : '已记录基准拍');
    practice.previous = now;
    if (practice.taps >= 10) { practice.active = false; $('flPractice').textContent = '再练10拍'; $('flPracticeResult').textContent = '练习结束：PERFECT ' + practice.perfect + ' · GOOD ' + practice.good + ' · 偏差 ' + practice.miss + '。这组练习不计入正式成绩。'; }
  }
  window.addEventListener('keydown', function (e) {
    if (!practice || !practice.active || e.repeat || e.key !== ' ') return;
    e.preventDefault();
    practiceTap();
  });
  $('flWave').addEventListener('click', practiceTap);
  window.addEventListener('resize', function () { if (!waveVisible) resizeWave(); });
  // 切到后台只停声音；波形 rAF 由浏览器自动暂停/恢复，避免切回来卡住
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopTone(); });

  updateRate();
})();

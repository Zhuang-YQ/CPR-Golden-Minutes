/* 自愿、匿名、本机学习前后自测。记录为空时不显示任何示例数据。 */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var modal = $('evalModal'), box = $('evalQuestion'), status = $('evalStatus');
  var KEY = 'g4m_learning_pairs_v1', PENDING = 'g4m_learning_pending_v1';
  var items = [
    { q: '成人胸外按压的推荐频率是？', a: ['60～80次/分', '100～120次/分', '140～160次/分'], correct: 1 },
    { q: '成人无高级气道时，常用按压与通气比例是？', a: ['15:2', '30:2', '连续按压不通气'], correct: 1 },
    { q: 'AED分析心律或准备电击时，旁人应该？', a: ['继续触碰患者', '所有人离开患者', '关闭AED'], correct: 1 }
  ];
  var run = null, beginMode = 'pre', pendingPost = null;
  function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch (e) { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; } }
  function show() { modal.hidden = false; $('evalBegin').hidden = false; status.textContent = ''; renderSummary(); }
  function renderSummary() {
    var pairs = read(KEY, []), pending = read(PENDING, null);
    if (!box.hasChildNodes()) box.innerHTML = '<p>已完成配对记录：<b>' + pairs.length + '</b> 组。每组为同一浏览器生成的匿名前测/后测，不含身份信息。</p>';
    if (pending) status.textContent = '有一组前测等待后测；完成一次训练后会提示继续。';
  }
  function begin(kind, pending) {
    run = { kind: kind, pending: pending || null, index: 0, score: 0 };
    $('evalBegin').hidden = true;
    ask();
  }
  function ask() {
    var n = run.index, item = items[n];
    box.innerHTML = '<p><b>' + (run.kind === 'pre' ? '前测' : '后测') + ' ' + (n + 1) + '/' + items.length + '</b> · ' + item.q + '</p>' +
      '<div class="eval-options">' + item.a.map(function (a, i) { return '<button type="button" data-answer="' + i + '">' + a + '</button>'; }).join('') + '</div>';
    Array.prototype.forEach.call(box.querySelectorAll('[data-answer]'), function (b) {
      b.addEventListener('click', function () {
        if (Number(b.getAttribute('data-answer')) === item.correct) run.score++;
        run.index++;
        if (run.index < items.length) ask(); else finish();
      });
    });
  }
  function finish() {
    if (run.kind === 'pre') {
      var record = { id: 'S' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), pre: run.score, preAt: new Date().toISOString() };
      if (save(PENDING, record)) status.textContent = '前测已保存在本机。完成一局后将邀请你做后测；现在可以关闭此窗口开始训练。';
      else status.textContent = '浏览器未允许本机保存，无法配对前后测。';
    } else {
      var pairs = read(KEY, []); run.pending.post = run.score; run.pending.postAt = new Date().toISOString();
      pairs.push(run.pending);
      if (save(KEY, pairs)) { try { localStorage.removeItem(PENDING); } catch (e) {} }
      status.textContent = '后测完成。前测 ' + run.pending.pre + '/3 · 后测 ' + run.score + '/3。单次结果不能证明学习效果；请结合更多真实参与者和限制说明。';
    }
    run = null; box.innerHTML = ''; $('evalBegin').hidden = false; beginMode = 'pre'; pendingPost = null; $('evalBegin').textContent = '再做一次前测';
  }
  $('hmEvalOpen').addEventListener('click', show);
  $('evalBegin').addEventListener('click', function () { begin(beginMode, pendingPost); });
  $('evalExport').addEventListener('click', function () {
    var data = read(KEY, []); if (!data.length) { status.textContent = '目前没有已完成的配对记录。'; return; }
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '黄金四分钟-匿名学习前后测.json'; a.click(); URL.revokeObjectURL(a.href);
    status.textContent = '已导出 ' + data.length + ' 组本机记录。';
  });
  $('evalClear').addEventListener('click', function () {
    try { localStorage.removeItem(KEY); localStorage.removeItem(PENDING); } catch (e) {}
    beginMode = 'pre'; pendingPost = null; $('evalBegin').textContent = '开始前测';
    box.innerHTML = ''; renderSummary(); status.textContent = '本机学习自测记录已清除。';
  });
  document.querySelectorAll('[data-close="evalModal"]').forEach(function (b) { b.addEventListener('click', function () { modal.hidden = true; }); });
  document.querySelectorAll('[data-close="guideModal"]').forEach(function (b) { b.addEventListener('click', function () { $('guideModal').hidden = true; }); });
  $('hmGuideOpen').addEventListener('click', function () { $('guideModal').hidden = false; });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') { modal.hidden = true; $('guideModal').hidden = true; } });
  var previous = window.__onPhase;
  window.__onPhase = function (payload) {
    if (previous) previous(payload);
    if (payload && payload.phase === 'RESULT') {
      var pending = read(PENDING, null);
      if (pending) { show(); beginMode = 'post'; pendingPost = pending; $('evalBegin').textContent = '开始后测'; status.textContent = '本局已完成。愿意继续完成后测吗？'; }
    }
  };
})();

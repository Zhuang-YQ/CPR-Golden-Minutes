/* ============================================================
 * 试玩版 · 情境前置流程（场景选择 → 决策 → 反馈 → 解锁游戏）
 * 情境配置与题目沿用 V2 原型 / V2-产品结构PRD.md（真实声明式配置）
 * 决策成绩真实记录，完成后交给游戏与结算页
 * ============================================================ */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var layer = $('scLayer');

  /* ---------- 情境配置（4 个场景，每场景 3 决策节点） ---------- */
  var SCENARIOS = [
    {
      id: 'mall-aed', title: '商场 · 墙上挂着 AED', ico: '商', cited: '2025 AHA 成人 BLS 指南',
      desc: '周末商场三楼，一名中年男子突然倒地。围观者有人拿出手机拍摄，有人喊「快喂点水」。墙上挂着一台 AED。',
      patient: '成人 · 目击倒地', likely: '疑似心源性猝死', resources: 'AED、手机、围观者', distractors: '有人拍视频、有人喊喂水',
      nodes: [
        { q: '你走近后，第一个动作是什么？', opts: [
          { k: 'A', t: '立刻开始胸外按压', ok: false, con: '未确认现场安全与意识。若环境有电击、坠落风险，施救者会成为第二名伤员；心脏骤停判断应在 10 秒内完成。' },
          { k: 'B', t: '确认现场安全，轻拍双肩呼唤，观察呼吸（≤10 秒）', ok: true, basis: 'AHA 2025：施救前先确认现场安全，随后用不超过 10 秒判断意识与呼吸；无正常呼吸即按心脏骤停处理。' },
          { k: 'C', t: '先去墙上取 AED', ok: false, con: '离开前应指定旁人去取并拨 120；无人接替时先离开会中断判断与按压。' }
        ]},
        { q: '确认无呼吸后，你在 10 秒内应该？', opts: [
          { k: 'A', t: '指定一人拨 120、一人取 AED，自己立即按压', ok: true, basis: 'AHA 2025：立即启动应急反应系统、取 AED，同时开始高质量 CPR（按压频率 100～120 次/分、深度 5～6cm）。' },
          { k: 'B', t: '先做 2 分钟人工呼吸再按压', ok: false, con: '成人单人心肺复苏应从按压开始（C-A-B）；延迟按压会降低复苏成功率。' },
          { k: 'C', t: '等 AED 拿来再动手', ok: false, con: '等待设备会延误按压。AED 到达前必须持续高质量 CPR。' }
        ]},
        { q: '【依据题】AED 贴好、提示「分析心律」时，你应？', kind: 'basis', opts: [
          { k: 'A', t: '继续按压，别管提示', ok: false, con: '分析心律时电流判读会被按压动作干扰，可能误判或延迟电击。' },
          { k: 'B', t: '确保所有人不接触患者，待分析完成', ok: true, basis: 'AHA 2025：AED 分析心律及电击时，所有人必须离开患者；电击后立即恢复按压，不间断。' },
          { k: 'C', t: '把 AED 关掉继续按压', ok: false, con: '关闭 AED 等于放弃除颤机会；室颤/无脉性室速的根本治疗是电击。' }
        ]}
      ]
    },
    {
      id: 'dorm-night', title: '宿舍 · 室友夜里叫不醒', ico: '宿', cited: '2025 AHA 成人 BLS 指南',
      desc: '深夜宿舍，室友平躺、呼之不应，呼吸呈叹气样（濒死叹息）。同屋同学慌乱，说「他是不是睡着了，别折腾他」。',
      patient: '成人 · 非目击', likely: '待鉴别：心脏骤停 / 气道问题', resources: '手机、同学、无 AED', distractors: '同学说「别折腾他」',
      nodes: [
        { q: '「叹气样呼吸」提示什么？', opts: [
          { k: 'A', t: '是正常睡眠，先不管', ok: false, con: '濒死叹息（agonal gasping）是心脏骤停的常见表现，不是有效呼吸，误判会错失抢救窗口。' },
          { k: 'B', t: '按心脏骤停处理，立即呼救并判断', ok: true, basis: 'AHA 2025：无正常呼吸（仅有叹息样喘息）视为心脏骤停，立即启动应急系统并开始 CPR。' },
          { k: 'C', t: '先喂水看看反应', ok: false, con: '意识障碍者喂水有误吸与窒息风险；且无效。' }
        ]},
        { q: '非目击倒地、身边无 AED，你优先？', opts: [
          { k: 'A', t: '先做约 2 分钟 CPR，同时让人拨 120 取 AED', ok: true, basis: 'AHA 2025：非目击成人骤停，可先进行约 2 分钟 CPR 再呼救（若独自一人）；有人协助则同时启动。' },
          { k: 'B', t: '先把人搬到床上', ok: false, con: '除非环境危险，不应搬动；移动会中断抢救且可能造成二次伤害。' },
          { k: 'C', t: '掐人中等待醒来', ok: false, con: '掐人中无复苏作用，会延误有效 CPR。' }
        ]},
        { q: '【依据题】高质量 CPR 的按压频率与深度是？', kind: 'basis', opts: [
          { k: 'A', t: '60～80 次/分，浅一点更安全', ok: false, con: '频率过低、深度不足无法建立有效血流，器官灌注不足。' },
          { k: 'B', t: '100～120 次/分，深度 5～6cm，充分回弹', ok: true, basis: 'AHA 2025：成人按压 100～120 次/分、深度 5～6cm、每次充分回弹、尽量减少中断。' },
          { k: 'C', t: '越快越好，越深越好', ok: false, con: '过快（>120）、过深（>6cm）会增加损伤且减少回弹，反而降低效果。' }
        ]}
      ]
    },
    {
      id: 'track-fall', title: '操场 · 跑完步突然倒地', ico: '跑', cited: 'AHA 2025 / 运动性猝死共识',
      desc: '校运会 800 米终点，一名男生冲线后倒地、抽搐随即意识不清。天气炎热，有人说是「中暑」，有人要给他灌水。',
      patient: '青少年 · 目击', likely: '鉴别：心源性猝死 / 热射病', resources: '校医、AED、冰袋、同学', distractors: '「是中暑」、要灌水',
      nodes: [
        { q: '运动后倒地、抽搐后意识不清，首先？', opts: [
          { k: 'A', t: '当热射病处理，先降温灌水', ok: false, con: '运动后猝死最常见是心源性；灌水有误吸风险。降温重要但不能替代 CPR 判断。' },
          { k: 'B', t: '判断意识呼吸，同时让人取 AED 并拨 120', ok: true, basis: '运动相关心脏骤停首要的是立即识别、高质量 CPR 与尽早除颤；热射病需并行降温但不能因此延误。' },
          { k: 'C', t: '等他「缓一缓」', ok: false, con: '心脏骤停每延迟 1 分钟存活率显著下降，等待等于放弃。' }
        ]},
        { q: '校医带来 AED，判断为室颤，应？', opts: [
          { k: 'A', t: '立即开机贴片、按语音电击，电击后马上继续按压', ok: true, basis: 'AHA 2025：室颤/无脉性室速是可电击心律，尽早除颤；电击后立即恢复按压。' },
          { k: 'B', t: '先按满 5 分钟再用电击', ok: false, con: '可电击心律应尽早除颤，延迟电击显著降低存活率。' },
          { k: 'C', t: '人工呼吸优先，暂不用 AED', ok: false, con: '成人心脏骤停按压与除颤优先于通气。' }
        ]},
        { q: '【依据题】若确认为热射病（高热、意识障碍），正确处理是？', kind: 'basis', opts: [
          { k: 'A', t: '快速降温（冰敷大血管处、扇风）+ 拨 120，同时监测呼吸脉搏', ok: true, basis: '热射病核心是快速降温与尽快送医；若合并心脏骤停，仍以 CPR + AED 为首要。' },
          { k: 'B', t: '只喝藿香正气水就行', ok: false, con: '意识障碍者禁口服；热射病是危及生命的急症，需物理降温与医疗救治。' },
          { k: 'C', t: '捂厚衣服「发汗」', ok: false, con: '捂盖会阻碍散热、加重高热，属错误处理。' }
        ]}
      ]
    },
    {
      id: 'pool-child', title: '泳池边 · 小孩呛水后不清醒', ico: '泳', cited: '2025 AHA 儿童 BLS / 溺水急救',
      desc: '泳池边，一名 5 岁儿童呛水后被抱上岸，意识模糊、呼吸微弱、口唇发紫。家长在哭喊，有人说「先把水倒出来」。',
      patient: '儿童 · 疑似溺水', likely: '缺氧性心脏骤停', resources: '手机、毛巾、旁人、无 AED', distractors: '「先倒水」、家长哭喊',
      nodes: [
        { q: '溺水儿童呼吸微弱、发绀，首要？', opts: [
          { k: 'A', t: '倒提双脚控水', ok: false, con: '控水会延误通气、增加误吸；AHA 不推荐溺水者常规控水。' },
          { k: 'B', t: '开放气道、给予人工呼吸，同时呼救', ok: true, basis: '溺水是缺氧性骤停，通气是关键；AHA 建议溺水者在 CPR 中先给 5 次人工呼吸，再按 30:2。' },
          { k: 'C', t: '先打电话，不做任何处理', ok: false, con: '缺氧性骤停对通气需求迫切，应在呼救同时立即开放气道。' }
        ]},
        { q: '儿童无正常呼吸、无脉搏，按压与通气比例？', opts: [
          { k: 'A', t: '单人施救 30:2；两人施救可 15:2', ok: true, basis: 'AHA 2025 儿童 BLS：单人 30:2，双人 15:2；按压深度约为胸廓前后径 1/3（约 5cm）。' },
          { k: 'B', t: '成人一样 30:2，深度 5～6cm 不变', ok: false, con: '儿童按压深度按胸廓比例（约 1/3，约 5cm），与成人固定 5～6cm 不同。' },
          { k: 'C', t: '只按压不通气', ok: false, con: '儿童/溺水多为缺氧性骤停，通气尤其重要。' }
        ]},
        { q: '【依据题】关于控水（倒水）的正确认识是？', kind: 'basis', opts: [
          { k: 'A', t: '所有溺水者都必须先控水', ok: false, con: '控水无证据获益且延误复苏，已被主流指南不建议。' },
          { k: 'B', t: '不推荐常规控水，应立即通气与 CPR', ok: true, basis: 'AHA 2025：不建议对溺水者进行控水或试图排出肺内水分，应即刻开始通气与 CPR。' },
          { k: 'C', t: '控水比人工呼吸更重要', ok: false, con: '缺氧是溺水致死的核心，通气优先于控水。' }
        ]}
      ]
    }
  ];

  /* ---------- 状态 ---------- */
  var S = { si: -1, ni: 0, answers: [], t0: 0, active: true };
  window.__inputLocked = function () { return S.active; };   // 前置流程未走完 → 锁住游戏

  function show(view) {
    ['home', 'scene', 'decision', 'feedback', 'done'].forEach(function (v) {
      $('sc-' + v).style.display = (v === view) ? '' : 'none';
    });
    layer.scrollTop = 0;
  }
  function steps(el, cur, total) {
    var h = '';
    for (var i = 0; i < total; i++) h += '<i class="' + (i < cur ? 'done' : (i === cur ? 'cur' : '')) + '"></i>';
    el.innerHTML = h;
  }

  /* ---------- 情境库 ---------- */
  function renderHome() {
    var h = '';
    SCENARIOS.forEach(function (sc, i) {
      h += '<div class="sc-card" data-i="' + i + '">'
        + '<div class="sc-top"><div class="sc-ico">' + sc.ico + '</div><h3>' + sc.title + '</h3></div>'
        + '<p>' + sc.desc + '</p>'
        + '<div class="sc-meta"><span>' + sc.patient + '</span><span>' + sc.nodes.length + ' 个决策</span><span>' + sc.cited + '</span></div>'
        + '</div>';
    });
    $('scGrid').innerHTML = h;
    Array.prototype.forEach.call($('scGrid').querySelectorAll('.sc-card'), function (card) {
      card.addEventListener('click', function () { openScene(parseInt(card.getAttribute('data-i'), 10)); });
    });
    show('home');
  }

  function openScene(i) {
    S.si = i; S.ni = 0; S.answers = [];
    var sc = SCENARIOS[i];
    $('scdIco').textContent = sc.ico;
    $('scdTitle').textContent = sc.title;
    $('scdCite').textContent = '依据：' + sc.cited;
    $('scdDesc').textContent = sc.desc;
    $('scdInfo').innerHTML = '<div>患者：<b>' + sc.patient + '</b></div><div>可能：<b>' + sc.likely + '</b></div>'
      + '<div>可用资源：<b>' + sc.resources + '</b></div><div>干扰项：<b>' + sc.distractors + '</b></div>';
    steps($('scdSteps'), 0, sc.nodes.length);
    show('scene');
  }

  function beginNode() {
    var sc = SCENARIOS[S.si], node = sc.nodes[S.ni];
    steps($('dcSteps'), S.ni, sc.nodes.length);
    $('dcQ').textContent = node.q;
    $('dcProgress').textContent = '决策 ' + (S.ni + 1) + '/' + sc.nodes.length;
    var h = '';
    node.opts.forEach(function (o) {
      h += '<button class="dc-opt" data-k="' + o.k + '"><span class="dc-k">' + o.k + '</span>' + o.t + '</button>';
    });
    $('dcOpts').innerHTML = h;
    Array.prototype.forEach.call($('dcOpts').querySelectorAll('.dc-opt'), function (b) {
      b.addEventListener('click', function () { choose(b.getAttribute('data-k')); });
    });
    S.t0 = Date.now();
    show('decision');
  }

  function choose(key) {
    var sc = SCENARIOS[S.si], node = sc.nodes[S.ni];
    var o = node.opts.filter(function (x) { return x.k === key; })[0];
    var rt = (Date.now() - S.t0) / 1000;
    S.answers.push({ ni: S.ni, kind: node.kind || 'normal', ok: o.ok, rt: rt, picked: o.t });
    var correctOpt = node.opts.filter(function (x) { return x.ok; })[0];
    $('fbHead').innerHTML = o.ok ? '<span class="fb-ok">✓ 判断正确</span>' : '<span class="fb-bad">✗ 判断有误</span>';
    $('fbBasis').textContent = correctOpt.basis || correctOpt.con || '见正确选项说明。';
    if (o.ok) { $('fbConBox').style.display = 'none'; }
    else {
      $('fbConBox').style.display = 'block';
      $('fbCon').textContent = '你选了「' + o.t + '」。' + o.con + '　正确做法：' + correctOpt.t + '。';
    }
    $('fbNext').textContent = (S.ni < sc.nodes.length - 1) ? '下一节点 →' : '完成决策，进入按压实操 →';
    show('feedback');
  }

  function nextNode() {
    var sc = SCENARIOS[S.si];
    if (S.ni < sc.nodes.length - 1) { S.ni++; beginNode(); }
    else { finishScenario(); }
  }

  /* ---------- 决策完成 → 解锁游戏，成绩交给结算页 ---------- */
  function finishScenario() {
    var correct = S.answers.filter(function (a) { return a.ok; }).length;
    var rt = S.answers.reduce(function (s, a) { return s + a.rt; }, 0) / (S.answers.length || 1);
    window.__DECISION = {
      scene: SCENARIOS[S.si].title,
      sceneId: SCENARIOS[S.si].id,
      cited: SCENARIOS[S.si].cited,
      correct: correct,
      total: S.answers.length,
      avgRt: rt,
      answers: S.answers.slice()
    };
    $('dnScene').textContent = SCENARIOS[S.si].title;
    $('dnStat').textContent = correct + ' / ' + S.answers.length + ' 个决策正确 · 平均反应 ' + rt.toFixed(1) + ' 秒';
    show('done');
  }

  function startGame() {
    S.active = false;                       // 解锁游戏按键
    layer.classList.remove('show');         // 收起前置层
    // 让游戏从 TITLE 开始（game 初始即 TITLE），提示用户按 Enter
  }

  /* ---------- 按钮 ---------- */
  $('scdStart').addEventListener('click', beginNode);
  $('scdBack').addEventListener('click', renderHome);
  $('fbNext').addEventListener('click', nextNode);
  $('dnStart').addEventListener('click', startGame);
  $('dnBack').addEventListener('click', renderHome);

  /* ---------- 结算页 R 重来：回到场景选择 ---------- */
  var prevOnPhase = window.__onPhase;
  window.__onPhase = function (payload) {
    if (payload.phase === 'TITLE' && window.__DECISION) {
      S.active = true;
      layer.classList.add('show');
      window.__DECISION = null;
      renderHome();
    }
    if (prevOnPhase) prevOnPhase(payload);
  };

  renderHome();
  layer.classList.add('show');
})();

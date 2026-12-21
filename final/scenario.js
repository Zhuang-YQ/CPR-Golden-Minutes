(function () {
  var $ = function(id){return document.getElementById(id);};
  var layer = $('scLayer');
  var SCENARIOS = [
  {
    "id": "mall-aed",
    "title": "商场 · 三楼有人倒地",
    "desc": "三楼餐饮区，一名中年男子倒地。有人举手机拍摄，墙上挂着 AED。",
    "resources": "围观者、手机、墙上 AED",
    "distractors": "人群挡路、有人想喂水",
    "ico": "商",
    "patient": "成人",
    "likely": "突然倒地",
    "cited": "AHA 成人 BLS",
    "route": [
      [
        "人群挤在餐饮区门口，先做什么？",
        "查看脚下、电气与人流风险，请旁人让出安全通道",
        "直接挤进去按压",
        "等拍摄结束再靠近",
        "先确保自己能安全接近。",
        "通道已腾出，轻拍双肩并呼唤男子。",
        "人群又挤回来，怎样保持通道畅通？",
        "请一位店员引导围观者后退",
        "自己离开现场去找保安",
        "让大家围得更紧"
      ],
      [
        "你轻拍双肩喊「先生，你听得到吗？」他没回应，怎样判断呼吸？",
        "用不超过10秒观察胸腹，偶尔抽气也算异常",
        "只要有声音就算正常",
        "先摸一分钟脉搏",
        "无反应且没有正常呼吸时按疑似心脏骤停处理。",
        "男子只有断续抽气，立即呼救并安排取 AED。",
        "旁人说「刚才他还喘了一下」，能等吗？",
        "不能，喘息不代表正常呼吸",
        "等他再喘几次",
        "先喂点水试试"
      ],
      [
        "男子无反应、只有喘息，墙上有 AED。你怎样安排？",
        "点名一人拨120、一人取墙上 AED，自己立即按压，不等设备",
        "等 AED 拿来再按",
        "只喊一声救命就离开",
        "呼救、取设备和按压可以同时进行。",
        "你开始施救，同时让拨电话的人报清三楼的位置。",
        "你喊了「快打电话」却没人行动，怎么补救？",
        "指明一位顾客，请他确认正在拨120",
        "等广播通知",
        "自己停下来找经理"
      ]
    ]
  },
  {
    "id": "dorm-night",
    "title": "宿舍 · 插排旁有积水",
    "desc": "室友倒在地上，水杯打翻，插排附近有积水。两名同学在门口。",
    "resources": "同学、宿管、楼内 AED",
    "distractors": "可能带电、同学想拉人",
    "ico": "宿",
    "patient": "成人",
    "likely": "疑似触电",
    "cited": "NHS / AHA",
    "route": [
      [
        "同学伸手要拉室友，你先做什么？",
        "叫停同学，远离积水和电器，从安全处呼救并请人拨120",
        "踩进水里拉室友",
        "徒手拔湿插头",
        "尚未排除带电危险，先保护自己和旁人。",
        "留在干燥安全处，请管理人员处理电源。",
        "同学说穿了拖鞋就能进去，怎么办？",
        "阻止接触，保持距离并求助",
        "让他单手拉人",
        "向插排泼水"
      ],
      [
        "宿管赶到，怎样才能安全接近？",
        "请宿管从安全处切断相关电源，确认无危险后再接近",
        "指示灯灭了就进去",
        "站在水中找开关",
        "无法安全断电时要远离并等专业救援。",
        "宿管已确认断电且接近路线安全，现在检查室友反应。",
        "宿管无法确认电源是否切断，你怎么做？",
        "继续隔离危险区域，向急救人员说明疑似触电并等待专业处置",
        "摸一下插排试电",
        "用湿毛巾拖人"
      ],
      [
        "危险已排除。轻拍双肩喊「XXX，你听得到吗？」室友没回应，10秒内只见叹气样喘息。",
        "让通话中的同学更新120，另一人取 AED，自己立即按压",
        "当成睡着了",
        "重新拨电话，等人到齐",
        "叹息样喘息不算正常呼吸。已经有人报警，及时更新情况即可。",
        "请通话同学补充楼栋、房号和呼吸情况，你同时施救。",
        "同学已出门找 AED，你还要等他回来吗？",
        "立即按压，设备送到就用",
        "先搬上软床",
        "掐人中等他醒来"
      ]
    ]
  },
  {
    "id": "track-fall",
    "title": "操场 · 冲线后倒地",
    "desc": "校运会800米终点，一名成年大学生突然倒地，短暂抽动已停止。后面还有选手冲线。",
    "resources": "裁判、同学、校医、AED",
    "distractors": "跑道冲撞、误认为中暑",
    "ico": "跑",
    "patient": "成人",
    "likely": "运动后倒地",
    "cited": "AHA 成人 BLS",
    "route": [
      [
        "站在跑道外，你怎样避免二次碰撞？",
        "请裁判引导后续选手绕行，确认安全后接近",
        "冲进正在冲刺的人群",
        "先拍下倒地过程",
        "先控制跑道上的冲撞风险。",
        "裁判已分流，靠近后轻拍双肩并大声呼唤。",
        "下一组选手已经进弯道，谁能马上控制通行？",
        "请现场裁判示意绕行",
        "让倒地同学自己躲开",
        "背对选手站在跑道中央"
      ],
      [
        "你喊「同学，你听得到吗？」他没反应，10秒内只见断续喘息。有人说是中暑。",
        "按疑似心脏骤停处理，马上启动急救",
        "先灌水降温",
        "等他缓过来",
        "短暂抽动和炎热天气都不能排除心脏骤停。",
        "让同学呼救并联系校医取 AED，你立即准备按压。",
        "有人把水瓶送到他嘴边，怎么办？",
        "制止喂水，避免误吸并立即开展急救",
        "少量试喂",
        "扶坐起来灌水"
      ],
      [
        "终点有两位志愿者，如何安排？",
        "一人拨120，一人联系校医取 AED，自己马上按压",
        "全员去医务室",
        "等校医诊断后再按",
        "校医支援与现场急救并行。",
        "请通话者报清终点及最近入口。",
        "医务站暂时没人接电话，怎么办？",
        "继续按压，请志愿者就近取 AED，保持120联络",
        "暂停等待回电",
        "把患者背去医务室"
      ]
    ]
  },
  {
    "id": "pool-adult",
    "title": "泳池 · 成人溺水获救",
    "desc": "救生员刚把一名溺水成人救上岸。你受过含人工呼吸的 CPR 训练，旁边有工作人员。",
    "resources": "救生员、工作人员、AED",
    "distractors": "湿滑地面、有人提议控水",
    "ico": "泳",
    "patient": "成人",
    "likely": "溺水获救",
    "cited": "AHA 溺水复苏",
    "route": [
      [
        "游客已在岸上，接近前先看哪里？",
        "确认岸边站稳、远离积水和电气危险",
        "跳入水中拖人",
        "站在湿滑池沿施救",
        "患者已获救上岸，先确认施救位置安全。",
        "安全后轻拍双肩、大声呼唤并迅速观察呼吸。",
        "有人拖来通电的设备，电线经过积水，怎么办？",
        "保持距离，请场馆人员排除危险后再接近",
        "直接拿起湿电线",
        "踩水过去"
      ],
      [
        "呼唤无反应，10秒内未见正常呼吸。旁人提议先倒挂控水。",
        "立即让人拨120、取 AED，开展含通气的 CPR",
        "先倒挂控水",
        "等肺里的水排完",
        "溺水后缺氧风险高，控水会延误复苏。",
        "救生员协助，你和他立即配合通气与按压。",
        "有人坚持先按腹排水，怎样回应？",
        "制止排水，马上开展复苏",
        "试压腹部一分钟",
        "等患者自己咳水"
      ],
      [
        "你受过通气训练且能立即吹气，溺水复苏可以怎样起步？",
        "可先给人工呼吸，随即衔接胸外按压，持续配合通气",
        "只吹气不按压",
        "必须等 AED 分析后再抢救",
        "受训者可先通气。也可从按压开始并尽快配合通气。不能吹气时及时按压，听从调度指导。",
        "立即施救，由通话的工作人员同步报告场馆位置。",
        "一时无法有效吹气，能一直停下等面罩吗？",
        "先按压，请救生员尽快协助通气",
        "等面罩送到再开始",
        "反复长时间尝试吹气"
      ]
    ]
  }
];
  // 每行依次为题目、正确操作、两项干扰、解释、后续动作。场景题另含独立补救题。
  function make(tag, row, pos) {
    var opts = row.slice(1,4).map(function(t,i){
      return {t:t,ok:i===0,basis:row[4],con:i===0?'':row[4]};
    });
    opts.unshift(opts.splice(pos%3,1)[0]);
    if(pos%2)opts.reverse();
    opts.forEach(function(o,i){o.k='ABC'[i];});
    return {flowTag:tag,q:row[0],opts:opts,nextStep:row[5]};
  }
  function nodesFor(sc) {
    var i=SCENARIOS.indexOf(sc);
    var flow=sc.route.map(function(row,j){
      var node=make(['safety','consciousness','aed-help'][j],row,i+j);
      node.repair=make('repair',row.slice(6).concat([row[4],row[5]]),i+j+2);
      return node;
    });
    function add(tag,q,a,b,c,why,next){flow.push(make(tag,[q,a,b,c,why,next],i+flow.length));}
    var place=['商场名称、三楼餐饮区及入口','学校、宿舍楼、楼层和房号，说明疑似触电且已断电','学校、800米终点和最近入口，说明运动后倒地','泳池名称、岸边位置与入口，说明成人溺水已救上岸'][i];
    add('dispatch','施救同时，负责与120通话的人要报哪些信息？',place+'，说明无反应、无正常呼吸','只说有人晕倒就挂断','只报场所名称，不说具体地点和呼吸情况','准确定位并说明患者状态，保持通话，听从调度员指导。','下面拆解同时进行的按压动作，不用等通话结束。');
    if(i!==0) add('prepare','开始按压时，怎样快速摆好体位？','确认仰卧在坚实平面，拉开妨碍定位的外套，不为脱衣耽误按压','挪上软床再按压','翻身搜遍衣袋，摆齐四肢再开始','稳定支撑有利于按压。只处理明显障碍。','跪在患者一侧，找准胸骨下半部。');
    add('hand-position',i===0?'男子已仰卧在坚实地面，移开碍事的外套后怎样定位发力？':'掌根放在哪里，身体怎样发力？','掌根置于胸部中央胸骨下半部，双手叠放，肩在手上方，手臂伸直','左胸靠近腋下，屈肘发力','双手分开按两侧肋骨','正确定位后垂直按压，避免按在肋骨或腹部。','按压后充分放松，让胸廓回弹。');
    add('compression','第一组30次按压怎样保持质量？','每分钟100～120次，深约5～6厘米，充分回弹，可数「01、02……30」','越快越好，一直压住胸部','每分钟60次，轻轻按','频率、深度和回弹都重要。网页只记录节拍。','本轮模拟受过训练且愿意吹气，按满30次后配合通气。');
    if(i===0) add('space','你正在按压，围观者堵住了通道，怎么办？','请一人疏散围观者、留出通道；自己持续按压','停下来亲自疏散人群','请围观者继续拍摄','请旁人保持通道畅通，避免打断按压。','按满30次后，受训且愿意吹气时配合通气。');
    if(i===0) flow[5].nextStep='保持按压，同时请人协助维护现场秩序。';
    add('breaths','完成30次按压后，怎样配合人工呼吸？','仰头抬颏，捏鼻包住口部，吹2次，每次约1秒，观察胸廓抬起','连续快速用力吹到胸部明显鼓起','吹完等一分钟再按压','避免过量通气，尽量减少中断。','立即恢复按压，按30∶2循环。AED 一到就使用，无需等满一轮。');
    add('aed',i===3?'救生员带来 AED，胸前仍有水，如何贴片？':'AED 送到，如何配合贴片？','立即开机，露出并快速擦干贴片处，按图贴片，尽量不中断按压','隔着衣服贴片','等五分钟再开机','电极片要紧贴裸露、干燥的皮肤。','听到分析提示时暂停按压，提醒所有人离开患者。');
    add('analysis','设备正在分析心律，有人仍扶着患者，怎么办？','大声提醒「大家离开」，确认无人接触，按设备提示决定是否电击','继续按压直到放电','不管提示一律按电击键','分析时接触可能影响判断，放电时也要确保无人接触。','电击后或提示无需电击时，若仍无反应、无正常呼吸，马上恢复按压。');
    add('resume','AED 提示无需电击，患者仍无反应且无正常呼吸，下一步呢？','立即恢复 CPR，继续听从 AED 提示，直到专业人员接手或患者出现生命迹象','认为已经恢复，收起设备','反复要求设备电击','无需电击不代表已经恢复正常呼吸。','进入节拍实操，练习两轮按压与吹气，再操作模拟 AED。');
    return flow;
  }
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
        + '<div class="sc-meta"><span>' + sc.patient + '</span><span>' + nodesFor(sc).length + ' 个决策</span><span>' + sc.cited + '</span></div>'
        + '</div>';
    });
    $('scGrid').innerHTML = h;
    Array.prototype.forEach.call($('scGrid').querySelectorAll('.sc-card'), function (card) {
      card.addEventListener('click', function () { openScene(parseInt(card.getAttribute('data-i'), 10)); });
    });
    show('home');
  }

  function openScene(i) {
    S.repair=false; S.si = i; S.ni = 0; S.answers = [];
    var sc = SCENARIOS[i];
    $('scdIco').textContent = sc.ico;
    $('scdTitle').textContent = sc.title;
    $('scdCite').textContent = '依据：' + sc.cited;
    $('scdDesc').textContent = sc.desc;
    $('scdInfo').innerHTML = '<div>患者：<b>' + sc.patient + '</b></div><div>可能：<b>' + sc.likely + '</b></div>'
      + '<div>可用资源：<b>' + sc.resources + '</b></div><div>干扰项：<b>' + sc.distractors + '</b></div>';
    steps($('scdSteps'), 0, nodesFor(sc).length);
    show('scene');
  }

  function beginNode() {
    var sc = SCENARIOS[S.si], nodes = nodesFor(sc), node = S.repair ? nodes[S.ni].repair : nodes[S.ni];
    steps($('dcSteps'), S.ni, nodes.length);
    $('dcQ').textContent = node.q;
    $('dcProgress').textContent = (S.repair ? '纠错 · ' : S.ni<3 ? '情境 · ' : '动作 · ') + (S.ni + 1) + '/' + nodes.length;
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
    var sc = SCENARIOS[S.si], nodes = nodesFor(sc), node = S.repair ? nodes[S.ni].repair : nodes[S.ni];
    var o = node.opts.filter(function (x) { return x.k === key; })[0];
    var rt = (Date.now() - S.t0) / 1000;
    var correctOpt = node.opts.filter(function (x) { return x.ok; })[0];
    if (!S.repair) S.answers.push({ question:node.q, ni: S.ni, kind: node.kind || 'normal', flowTag: node.flowTag || '', ok: o.ok, rt: rt, picked: o.t,
      correct: correctOpt.t, basis: correctOpt.basis || correctOpt.con || '', explanation: o.con || '' });
    $('fbHead').innerHTML = o.ok ? '<span class="fb-ok">✓ 判断正确</span>' : '<span class="fb-bad">✗ 判断有误</span>';
    $('fbBasis').textContent = correctOpt.basis || correctOpt.con || '见正确选项说明。';
    if (o.ok) { $('fbConBox').style.display = 'none'; }
    else {
      $('fbConBox').style.display = 'block';
      $('fbCon').textContent = '你选了「' + o.t + '」。' + '　正确做法：' + correctOpt.t + '。';
    }
    S.retry = !o.ok && (S.repair || !!node.repair);
    $('fbNextStep').textContent = S.retry ? '先执行纠正动作：'+correctOpt.t+'。再完成现场补救判断。' : node.nextStep;
    $('fbNext').textContent = S.retry ? (S.repair?'再次纠错 →':'进入纠错分支 →') : S.ni< nodes.length-1 ? '继续 →' : '查看本轮决策 →';
    show('feedback');
  }

  function nextNode() {
    if(S.retry){ S.repair=true; beginNode(); return; }
    S.repair=false;
    var sc = SCENARIOS[S.si], nodes = nodesFor(sc);
    if (S.ni < nodes.length - 1) { S.ni++; beginNode(); }
    else { finishScenario(); }
  }

  /* ---------- 决策完成 → 解锁游戏，成绩交给结算页 ---------- */
  function finishScenario() {
    var correct = S.answers.filter(function (a) { return a.ok; }).length;
    var rt = S.answers.reduce(function (s, a) { return s + a.rt; }, 0) / (S.answers.length || 1);
    var flowAnswers = S.answers.filter(function (a) { return !!a.flowTag; });
    var dispatchAnswers = flowAnswers.filter(function (a) { return a.flowTag === 'dispatch' || a.flowTag === 'aed-help'; });
    var consciousnessAnswer = flowAnswers[S.si===1 ? 2 : 1];
    var aedAnswer = flowAnswers.filter(function (a) { return ['aed','analysis','resume'].indexOf(a.flowTag)>=0; }).every(function(a){return a.ok;});
    var preCompressionTags = ['safety', 'consciousness', 'dispatch', 'aed-help', 'prepare', 'hand-position', 'compression'];
    var flowSeconds = flowAnswers.reduce(function (sum, a) {
      return sum + (preCompressionTags.indexOf(a.flowTag) !== -1 ? a.rt : 0);
    }, 0);
    window.__DECISION = {
      scene: SCENARIOS[S.si].title,
      sceneId: SCENARIOS[S.si].id,
      cited: SCENARIOS[S.si].cited,
      correct: correct,
      total: S.answers.length,
      avgRt: rt,
      flowCount: flowAnswers.length,
      flowDecisionMs: Math.round(flowSeconds * 1000),
      consciousnessMs: consciousnessAnswer ? Math.round(consciousnessAnswer.rt * 1000) : null,
      dispatchCorrect: dispatchAnswers.length === 2 && dispatchAnswers.every(function (a) { return a.ok; }),
      aedCorrect: aedAnswer,
      answers: S.answers.slice()
    };
    $('dnScene').textContent = SCENARIOS[S.si].title;
    $('dnStat').textContent = correct + ' / ' + S.answers.length + ' 个决策正确 · 平均作答 ' + rt.toFixed(1) + ' 秒';
    show('done');
  }

  function startGame() {
    S.active = false;                       // 解锁游戏按键
    layer.classList.remove('show');         // 收起前置层
    // 让游戏从 TITLE 开始（game 初始即 TITLE），提示用户按 Enter
  }

  window.__retryWrongScenario = function () {
    if (window.__dispatchKey) window.__dispatchKey('R', true);
  };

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
      if (window.__retryWrongPending) {
        window.__retryWrongPending = false;
        openScene(S.si);
        beginNode();
      } else renderHome();
    }
    if (prevOnPhase) prevOnPhase(payload);
  };

  renderHome();
  layer.classList.add('show');
})();

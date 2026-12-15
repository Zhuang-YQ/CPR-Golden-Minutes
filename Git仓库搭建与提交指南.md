# Git 仓库搭建与提交指南（国赛）

> 目标：满足大赛 2.1 条「完整的、细粒度的 Git 提交历史，禁止一次性 initial commit 包含全部功能，每次提交对应一次 AI 核心对话或一个功能模块落地」。

## 一、你的真实底子（这很关键，别浪费）

你**不是从零开始**：省赛期间已经有一个真实仓库，含 5 次真实提交。

- 仓库：`Zhuang-YQ/CPR-Golden-Minutes`（Public）
- 在线试玩：https://zhuang-yq.github.io/CPR-Golden-Minutes/
- 已知真实提交：
  - `docs: PRD`（立项目标固化）
  - `feat: 核心玩法`（6 阶段状态机 + 判定 + 评分）
  - `test+docs: 39 项测试 + README + 截图`（验收驱动）
  - `fix: 重排三步卡…`（试玩反馈修正，commit `6e057d2`）
  - `成绩复盘版`（含 buildReview，commit `d85c315`）

**策略：国赛就在这个仓库上继续提交**，历史自然延续，评委看到的提交链是真实连贯的。

---

## 二、两种方案，选一个

### 方案 A（推荐）：延续省赛仓库，追加国赛提交

**优点**：历史最真实、连贯；省赛 5 次提交是铁证，评委无从质疑。
**做法**：把省赛仓库 clone 下来，把国赛 v10 的**每个功能模块分次提交**上去。

### 方案 B：新建国赛仓库

**优点**：干净、不受省赛历史干扰。
**缺点**：新仓库若一次性塞入全部功能，正好踩"禁止 initial commit 全量"的红线；必须也做分次提交。
**做法**：仅当省赛仓库不方便改（比如评委要求独立作品链接）时用。

> 下面按方案 A 写。方案 B 只需把第 1 步的地址换成新仓库，其余相同。

---

## 三、操作步骤（照着做，不用懂命令原理）

### 第 0 步：准备（一次性）

1. 确认本机有 Git：命令行输入 `git --version`，显示版本号即可。
2. 配置身份（只做一次）：
   ```bash
   git config --global user.name "Zhuang-YQ"
   git config --global user.email "你的GitHub邮箱"
   ```

### 第 1 步：把仓库拉到本地

```bash
cd D:/桌面
git clone https://github.com/Zhuang-YQ/CPR-Golden-Minutes.git
cd CPR-Golden-Minutes
git log --oneline
```

`git log` 应能看到省赛那 5 次提交——这就是你的真实历史起点。

### 第 2 步：分次提交国赛功能（核心！）

**关键原则：一次提交只做一件事，commit message 写明对应哪次 AI 对话/哪个功能落地。**

按下面顺序，**每次只复制一类文件进去，执行一次 add + commit**：

| 次序 | 提交内容（对应文件） | commit message（照抄） | 对应哪次 AI 协作 |
|---|---|---|---|
| 1 | `国赛迭代/V2-产品结构PRD.md` | `docs: 国赛V2产品结构PRD-配置驱动情境引擎` | 立项：把"升级方向"写成 PRD |
| 2 | `国赛迭代/V2-可点原型.html` | `feat: V2可点原型-4情境x3决策与五维画像` | 核心实现：情境决策引擎 |
| 3 | `国赛迭代/频率可视化实验台.html` | `feat: 频率可视化实验台-滑块波形与30比2演示` | 对标第5项：可视化独立验证 |
| 4 | `国赛迭代/试玩版-新结算页/` 中的 `index.html` + 基础 CSS/JS（design/style/home/game/result-overlay/scenario 相关） | `feat: 试玩版-首页场景决策与深色仪表盘结算页` | 整合：把实验台外的链路打通 |
| 5 | 同目录 `freq-lab.css` + `freq-lab.js` | `feat: 结算页嵌入频率实验台-初始值取本局真实频率` | 功能落地：合并实验台与成绩页 |
| 6 | 同目录 `viz-extra.css` + `viz-extra.js` | `feat: 新增六维雷达-存活率曲线-按压时间轴三块可视化` | 功能落地：三块增强可视化 |
| 7 | 同目录 `accessibility.js` + `learning-evaluation.js` + `改进说明.md` | `feat: 无障碍设置与匿名学习前后测-不并入正式成绩` | v10 迭代：无障碍与自测 |
| 8 | 根目录 `README.md`（已写好）+ `AI协同-Prompt链快照-CPR.md` | `docs: 国赛README复现指南与CPR的Prompt链快照` | 材料整理 |

**每步的命令模板**（以第 1 次为例）：

```bash
# 把对应文件复制到仓库（从桌面归档目录）
cp "D:/桌面/黄金四分钟-项目归档/版本迭代/v10-2026-12-15/项目源码/..." 目标路径

# 暂存 + 提交
git add .
git commit -m "docs: 国赛V2产品结构PRD-配置驱动情境引擎"
```

### 第 3 步：推送到线上

```bash
git branch -M main
git push -u origin main
```

推送后打开 https://github.com/Zhuang-YQ/CPR-Golden-Minutes ，点 `Insights` → `Commits`，确认能看到一串提交记录（省赛 5 次 + 国赛 8 次）。

### 第 4 步：设为 Public / 给评审权限

`Settings` → 拉到底 `Danger Zone` → `Change visibility` → `Public`。或按大赛要求把评委账号加为 Collaborator。

---

## 四、诚信口径（README 里已写，这里说明为什么）

**能做**：
- 把真实存在的版本快照按功能模块分次提交。
- commit message 如实对应每次功能/对话。
- README 里写明"国赛迭代为赛前整理阶段按真实留存版本分次提交，非开发当时实时逐次记录"。

**不能做**：
- 编造不存在的提交历史。
- 伪造 commit 日期冒充当时开发。
- 把超级玛丽的提交混进 CPR 仓库充数。

这套做法满足大赛"AIGC 演进真实、可复现"的核心诉求——**提交是真实的、功能是真实的、说明是诚实的**。

---

## 五、如果 Git 命令卡住

| 现象 | 原因 | 解法 |
|---|---|---|
| `fatal: not a git repository` | 不在仓库目录里 | `cd` 到 `CPR-Golden-Minutes` 目录再执行 |
| `Permission denied` | 没登录 GitHub | 用 GitHub Desktop 图形界面登录后再操作 |
| 不想用命令行 | — | 装 **GitHub Desktop**，clone 后每次改文件它会列出变更，写 message 点 Commit 即可 |
| push 要登录弹窗 | 凭证问题 | 用 GitHub Desktop 或装 Git Credential Manager |

**零基础最省事路径**：装 GitHub Desktop → clone 仓库 → 每次复制一类文件进去 → 在界面里填 commit message → 点 Commit → 点 Push。命令行全不用碰。

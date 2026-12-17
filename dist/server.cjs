"use strict";

// server/main.ts
var import_node_http = require("node:http");
var import_node_child_process = require("node:child_process");
var import_node_crypto = require("node:crypto");
var import_node_sqlite = require("node:sqlite");
var import_node_os = require("node:os");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");

// src/core/board.ts
var SIDE = 9;
var N = SIDE * SIDE;
var GATE = 76;
var MAX_AP = 30;
var RARE_LIMIT = 3;
var pieces = {
  ".": { name: "草地", art: -1, price: 0, max: N, help: "通行消耗 1 点行动力。" },
  ":": { name: "石板路", art: -2, price: 0, max: N, help: "用石板标记道路，也可以故意把访客引向假金库。" },
  "#": { name: "石墙", art: -3, price: 4, max: 34, block: true, help: "不能穿越。按住连续划过方格即可画墙。" },
  W: { name: "城垛", art: 15, price: 16, max: 8, block: true, help: "带旗的城楼，能封住一格道路。" },
  G: { name: "城门", art: 1, price: 0, max: 1, help: "攻方从这里出发，拿到二星后回到这里撤离。" },
  V: { name: "真金库", art: 2, price: 0, max: 1, help: "访客到达即获得一星。可移动，不可拆除。" },
  K: { name: "鹅王城堡", art: 0, price: 0, max: 1, help: "攻方开库后，在这里通过两道学科挑战可以夺旗。" },
  L: { name: "皇家学院", art: 3, price: 0, max: 1, block: true, help: "练习已选单元、复习错题，解锁学科限定建筑。" },
  T: { name: "黑心收费站", art: 7, price: 34, max: 3, hazard: true, help: "首次经过多扣 2 点行动力。可用短题免单或绕路。" },
  H: { name: "风车面包房", art: 5, price: 18, max: 4, block: true, help: "面包师把配方写成了联立方程。占用一格。" },
  h: { name: "学生宿舍", art: 4, price: 15, max: 6, block: true, help: "每间都贴着「明天一定早起」。占用一格。" },
  f: { name: "鹅王喷泉", art: 14, price: 35, max: 2, block: true, help: "装饰庭院，挡住一格。可惜不能许愿改成绩。" },
  p: { name: "松树林", art: 12, price: 5, max: 10, block: true, help: "一小片不可通行的树林，可以引导对手走向机关。" },
  a: { name: "枫树", art: 13, price: 7, max: 8, block: true, help: "鹅王最爱的午睡地点。不能从树下穿过。" },
  B: { name: "后勤木料堆", art: 25, price: 2, max: 5, block: true, study: 1, help: "木工社的边角料，能便宜地堵住一格。任意科答对 1 题解锁。" },
  J: { name: "拖延沙漏", art: 39, price: 21, max: 2, hazard: true, study: 5, help: "再睡一分钟！首次经过多耗 1 点，可答题避免。任意科累计答对 5 题解锁。" },
  b: { name: "学院花圃", art: 35, price: 6, max: 7, help: "园艺社种的郁金香。访客可以穿过这里，花朵不会被踩坏。" },
  l: { name: "白蔷薇花坛", art: 43, price: 9, max: 6, block: true, help: "城堡花园的围栏。占用一格，访客需要绕行。" },
  A: { name: "逃课冠军旗", art: 47, price: 0, max: 2, medals: 1, help: "带回 1 枚校徽解锁。旗上印着那只每次都坐最后一排的鹅，可通行。" },
  U: { name: "校长荣誉章", art: 46, price: 0, max: 1, medals: 5, help: "集齐五岛校徽解锁的荣誉装饰。校长终于同意把它挂在你家门口了。可通行。" },
  M: { name: "莫比乌斯塔", art: 6, price: 40, max: 1, rare: "math", hazard: true, help: "未解题会被送回刚走过的两格。再来一次就能识破。" },
  P: { name: "牛顿违章建筑", art: 9, price: 40, max: 1, rare: "physics", hazard: true, help: "未解题会让之后 3 步每步多花 1 点行动力。" },
  C: { name: "过期魔药屋", art: 8, price: 40, max: 1, rare: "chem", hazard: true, help: "未解题会让访客变成小黄鸭，蹒跚 2 步，各多耗 1 点。" },
  F: { name: "双重账本金库", art: 11, price: 40, max: 1, rare: "acc", help: "访客看到两座相同金库。走错损失 2 点行动力，侦察可以验真。" },
  E: { name: "通胀市集", art: 10, price: 40, max: 1, rare: "econ", hazard: true, help: "未解题会让接下来遇到的第一座收费站再涨价 3 点。" },
  D: { name: "全员有贡献碑", art: 36, price: 25, max: 1, rare: "split", hazard: true, help: "三人分工限定。未解题需留下补写小组报告，消耗 2 点。" },
  R: { name: "鸽王钟楼", art: 37, price: 25, max: 1, rare: "relay", hazard: true, help: "三人接力限定。未解题会被放鸽子，绕回上一步并损失 1 点。" },
  Q: { name: "监考鹅", art: 38, price: 25, max: 1, rare: "raid", hazard: true, help: "真人攻城获胜限定。绕路或答题，否则被罚站 2 点行动力。" }
};
var corePieces = ["G", "K", "V", "L"];
var rares = ["M", "P", "C", "F", "E", "D", "R", "Q"];
var isTile = (n) => Number.isInteger(n) && n >= 0 && n < N;
var xOf = (i) => i % SIDE;
function neighbours(i) {
  const out = [];
  if (i >= SIDE) out.push(i - SIDE);
  if (xOf(i) > 0) out.push(i - 1);
  if (xOf(i) < SIDE - 1) out.push(i + 1);
  if (i < N - SIDE) out.push(i + SIDE);
  return out;
}
function path(b, start, goal) {
  if (!isTile(start) || !isTile(goal) || pieces[b[goal]]?.block) return null;
  const prev = Array(N).fill(-1);
  const q = [start];
  prev[start] = start;
  for (let i = 0; i < q.length; i++) {
    const n = q[i];
    if (n === goal) {
      const way = [];
      for (let p = goal; p !== start; p = prev[p]) way.push(p);
      return way.reverse();
    }
    for (const p of neighbours(n)) {
      if (prev[p] === -1 && !pieces[b[p]]?.block) {
        prev[p] = n;
        q.push(p);
      }
    }
  }
  return null;
}
function boardCost(b) {
  return b.split("").reduce((n, t) => n + (pieces[t]?.price || 0), 0);
}
function rareCount(b) {
  return b.split("").filter((t) => pieces[t]?.rare).length;
}
function counts(b, t) {
  return b.split(t).length - 1;
}
function minimum(b, from, to, noQuiz) {
  const dist = Array(N).fill(Infinity), done = /* @__PURE__ */ new Set();
  dist[from] = 0;
  for (let step = 0; step < N; step++) {
    let n = -1;
    for (let i = 0; i < N; i++) if (!done.has(i) && (n < 0 || dist[i] < dist[n])) n = i;
    if (n === to || !Number.isFinite(dist[n])) break;
    done.add(n);
    for (const j of neighbours(n)) {
      const t = b[j];
      if (pieces[t]?.block || done.has(j)) continue;
      let extra = t === "F" ? 2 : 0;
      if (noQuiz && pieces[t].hazard) {
        extra = t === "P" ? 3 : t === "E" ? 3 : 2;
      }
      dist[j] = Math.min(dist[j], dist[n] + 1 + extra);
    }
  }
  return dist[to];
}
function validateBoard(b, unlocked) {
  if (typeof b !== "string" || b.length !== N || b.split("").some((t) => !pieces[t])) return "地图格式不正确";
  if (b[GATE] !== "G") return "主城门必须保留在南岸";
  for (const t of corePieces) if (counts(b, t) !== 1) return "需要且只能有一座" + pieces[t].name;
  for (const t of new Set(b)) {
    const p = pieces[t];
    if ((p.rare || p.study || p.medals) && unlocked && !unlocked.includes(t)) return p.name + "尚未解锁";
    if (counts(b, t) > p.max) return p.name + "最多 " + p.max + " 个";
  }
  if (rareCount(b) > RARE_LIMIT) return "最多装备 " + RARE_LIMIT + " 件稀有建筑";
  const v = b.indexOf("V"), k = b.indexOf("K");
  if (!path(b, GATE, v) || !path(b, GATE, k)) return "要让城门、真金库和城堡之间都能走通";
  if (b.includes("F") && !path(b, GATE, b.indexOf("F"))) return "假金库也要留一条路";
  if (minimum(b, GATE, v, true) > MAX_AP) return "请保留一条不答题也能开库的路线";
  if (!canWinThree(b)) return "路线太长，请留出开库、夺旗、回城的三星路线";
  return "";
}
function canWinThree(b) {
  const v = b.indexOf("V"), k = b.indexOf("K");
  const a = path(b, GATE, v), c = path(b, v, k), d = path(b, k, GATE);
  if (!a || !c || !d) return false;
  const full = [...a, ...c, ...d];
  let cost = full.length, defuses = 2;
  const closed = /* @__PURE__ */ new Set();
  for (const i of full) {
    if (closed.has(i)) continue;
    closed.add(i);
    const t = b[i];
    if (t === "F") cost += 2;
    if (pieces[t].hazard && --defuses < 0) cost += t === "P" || t === "E" ? 3 : 2;
  }
  return cost <= MAX_AP;
}
var layout = (...rows) => {
  if (rows.length !== SIDE || rows.some((row) => row.length !== SIDE)) throw Error("城堡格数有误");
  return rows.join("");
};
var HOME = layout(
  "p......ap",
  "..p...b..",
  ".b..K...p",
  ".L:::::V.",
  "a.:.f.:.a",
  ".H:::::h.",
  "W###T###W",
  ".p..:..p.",
  "...:G:..."
);
var forts = [
  { id: "npc1", name: "早八面包镇", icon: 17, rank: 1, medal: 5, desc: "先找红顶金库，再去蓝顶城堡夺旗。", board: layout(
    "p.a...p..",
    "....:..p.",
    ".L::K::V.",
    "..#.:.#.p",
    "a.H.:.h..",
    ".:::::::.",
    "W#T###:#W",
    ".p..:..p.",
    "...:G:..."
  ) },
  { id: "npc2", name: "会计的两本账", icon: 16, rank: 2, medal: 1, desc: "二选一，先侦察再开箱。", board: layout(
    "p..a:..p.",
    ".p.....p.",
    ".F::K::V.",
    "#:#.:.#:#",
    "a:h...L:p",
    ".:##T##:.",
    ".T:::::T.",
    "W##.:.##W",
    "...:G:..."
  ) },
  { id: "npc3", name: "超长课间走廊", icon: 31, rank: 3, medal: 4, desc: "留意回廊传送。出口可能就在身后。", board: layout(
    "..:::::..",
    "p:##.##:a",
    ".V#.K.#L.",
    "a:#.:.#..",
    ".:##M##..",
    ".:::T::P.",
    "W#####:#W",
    "..p.:::..",
    "...:G:.p."
  ) },
  { id: "npc4", name: "挂科药剂铺", icon: 18, rank: 4, medal: 2, desc: "通胀和收费站连在一起，最好绕行。", board: layout(
    "pa.....pa",
    "...W.W...",
    ".L#.K.#V.",
    "..#.:.#:#",
    "W:::E:T:W",
    ".:###.#:.",
    ".:T::C::.",
    ".h#.:.#H.",
    ".p.:G:.a."
  ) },
  { id: "npc5", name: "期末监考岛", icon: 22, rank: 5, medal: 73, desc: "双库、监考鹅和放鸽子的钟楼。", board: layout(
    "pa..:..pa",
    "...W.W...",
    ".V#.K.#F.",
    "#:#.Q.#:#",
    "W:T:::T:W",
    ".:.#:#.:.",
    ".:##R##:.",
    ".:::::::.",
    "L..:G:..a"
  ) }
];

// src/core/model.ts
var names = ["拿铁鹅", "布丁校长", "卷柏学长", "柠檬伯爵", "奶油骑士", "橙花院长", "银杏教授", "松果社长", "晚霞公爵", "薯条管家", "贝果大王", "荷包蛋", "麦芽侦探", "柚子学姐", "薄荷班长", "吐司队长"];
var portraits = [16, 17, 18, 31];
var teamInfo = {
  split: { name: "小组作业奇观", reward: "D", title: "三人分工", jobs: ["核算预算", "校验图纸", "搭起纪念碑"], desc: "三人各完成一项学科任务，顺序不限。" },
  relay: { name: "校长的私人金库", reward: "R", title: "三人接力", jobs: ["找出入口", "绕过收费站", "接应搬运队"], desc: "三人按入队顺序依次闯关，进度可以跨天保留。" }
};
function level(xp) {
  return Math.floor(Math.sqrt(xp / 80)) + 1;
}
var ruleLabels = ["不当城堡布局", "骚扰或针对", "不当互动", "异常战绩"];
function identity(p) {
  return { id: p.id, name: p.name, icon: p.icon };
}
function dayKey(now) {
  return new Date(now + 8 * 36e5).toISOString().slice(0, 10);
}

// src/bank/math.ts
var math = {
  P1: [
    (s) => {
      const m = 2 + s % 8;
      return "A ramp follows y = x² + " + m + "x. What is its gradient at x = 2? | " + (m + 4) + " | " + (m + 2) + " | " + (2 * m + 4) + " | " + m + " | 对 x 求导得到 2x + " + m + "，再代入 x = 2。";
    },
    "What is the minimum of x² − 6x + 14? | 5 | 3 | 14 | −5 | 配方得 (x − 3)² + 5。当 x = 3 时取最小值 5。",
    "A gate has equation y = 3x − 2. Which line is perpendicular to it? | y = −x/3 | y = x/3 | y = 3x | y = −3x | 两条直线垂直时，非零有限斜率的乘积为 −1。",
    "For positive a, simplify √(16a⁶). | 4a³ | 8a³ | 4a² | 16a³ | 16 的正平方根是 4，a⁶ 的正平方根为 a³。",
    "The gradient of a path is dy/dx = 2x. It passes through (1, 3). Find y at x = 3. | 11 | 8 | 9 | 6 | 积分得 y = x² + C。代入 (1, 3) 得 C = 2，故 x = 3 时 y = 11。",
    "!A rectangular courtyard touches a river on one side. Use 36 m of fence on the other three sides. Find its largest possible area. | 162 m² | 81 m² | 144 m² | 324 m² | 设垂直河岸的两边长为 x，面积 x(36 − 2x)。顶点 x = 9，另一边 18，面积 162。",
    "!A parabola y = x² + kx + 9 touches the x-axis at a positive x. Find k. | −6 | 6 | −3 | 3 | 相切时判别式 k² − 36 = 0。重根 −k/2 要为正，所以 k = −6。"
  ],
  P2: [
    "What is the centre of x² + y² − 4x + 6y = 12? | (2, −3) | (−2, 3) | (4, −6) | (−4, 6) | 配方得到 (x − 2)² + (y + 3)² = 25。",
    (s) => {
      const d = 2 + s % 6;
      return "A sequence starts at 7 and increases by " + d + " every term. Find term 10. | " + (7 + 9 * d) + " | " + (7 + 10 * d) + " | " + (7 + 8 * d) + " | " + (7 + 7 * d) + " | 第 10 项从首项起走 9 步，所以是 7 + 9 × " + d + "。";
    },
    "Find the coefficient of x² in (1 + 2x)⁴. | 24 | 12 | 16 | 6 | 从四个括号选两个 2x，故系数为 6 × 2² = 24。",
    "Which is a factor of x³ − 4x² + x + 6? | x − 2 | x + 2 | x − 1 | x + 3 | 代入 x = 2 得 8 − 16 + 2 + 6 = 0，故 x − 2 是因式。",
    "How many solutions does sin x = 0.5 have for 0° ≤ x < 360°? | 2 | 1 | 3 | 4 | 第一、二象限各有一个解，分别为 30° 和 150°。",
    "!A geometric series has second term 12 and fifth term 1.5. Find its sum to infinity. | 48 | 24 | 36 | 96 | 公比的三次方为 1.5/12 = 1/8，公比 1/2。首项 24，无穷和为 24/(1 − 1/2)。",
    "!The circle x² + y² = 25 touches a line at (3, 4). Find the y-intercept of that line. | 25/4 | 25/3 | 7 | 4 | 半径斜率 4/3，切线斜率 −3/4。代入接触点得截距 4 + 9/4。",
    "What is the area under y = 2x from x = 1 to x = 3? | 8 | 6 | 9 | 4 | 原函数为 x²，代入上下限得到 9 − 1 = 8。"
  ],
  P3: [
    "Differentiate ln(3x + 1). | 3/(3x + 1) | 1/(3x + 1) | 3 ln x | 3/x | 链式法则要乘内层导数 3。",
    "Given f(x) = 2x − 7, find the inverse function. | (x + 7)/2 | x/2 − 7 | 1/(2x − 7) | 2x + 7 | 把 y = 2x − 7 变形为 x = (y + 7)/2，再交换字母。",
    "Find the exact value of cos(π/3 + π/6). | 0 | 1 | 1/2 | √3/2 | 先相加得到 π/2，该角的余弦为 0。",
    "Differentiate x eˣ with respect to x. | (x + 1)eˣ | xeˣ | eˣ | (x − 1)eˣ | 乘积求导，第一项是 eˣ，第二项是 xeˣ。",
    "For x > 0, simplify e^(2 ln x). | x² | 2x | ln(x²) | e²x | 2 ln x = ln(x²)，指数与对数互逆。",
    "!Let f(x) = x²e^(−x), x ≥ 0. Where does its maximum occur? | x = 2 | x = 0 | x = 1 | x = 4 | f′(x) = e^(−x)x(2 − x)，在 2 的左侧为正、右侧为负。",
    "!The curve y = ln(x² + 1) has a tangent at x = 1. Find its y-intercept. | ln 2 − 1 | ln 2 + 1 | 1 − ln 2 | 0 | 切点是 (1, ln 2)。斜率 2x/(x² + 1) 在此为 1，所以截距为 ln 2 − 1。"
  ],
  P4: [
    "Resolve 3/[(x + 1)(x + 4)] into partial fractions. | 1/(x + 1) − 1/(x + 4) | 1/(x + 1) + 1/(x + 4) | 3/(x + 1) | 1/(x + 4) − 1/(x + 1) | 通分后分子为 (x + 4) − (x + 1) = 3。",
    "Find (1, 2, −1) · (3, 1, 5). | 0 | 10 | 1 | −2 | 点积为 3 + 2 − 5 = 0，两向量互相垂直。",
    "If x² + y² = 16 and y ≠ 0, find dy/dx. | −x/y | x/y | −y/x | 2x | 隐式求导得 2x + 2y(dy/dx) = 0。",
    "Find the coefficient of x in (1 + 4x)^(−1/2) near x = 0. | −2 | 2 | −1/2 | −4 | 二项展开的一次项为 (−1/2) × 4x。",
    "Which antiderivative of x cos x is correct? | x sin x + cos x | x sin x − cos x | sin x | x sin x | 分部积分得 x sin x − ∫sin x dx，即 x sin x + cos x。",
    "!For x = t² + 1 and y = t³ − 3t, find d²y/dx² at t = 1. | 3/2 | 3 | 6 | 0 | dy/dx = (3/2)(t − 1/t)，再对 t 求导并除以 2t，在 t = 1 得 3/2。",
    "!The region under y = √(1 + x) from x = 0 to 2 rotates once about the x-axis. Find its volume. | 4π | 2π | 8π | 3π | 旋转体体积是 π ∫(1 + x) dx，代入 0 和 2 得 4π。"
  ],
  M1: [
    "A 5 kg supply cart accelerates at 3 m/s². What is the resultant force? | 15 N | 8 N | 5/3 N | 45 N | 用 F = ma，合力为 5 × 3 = 15 N。",
    "A box is pulled by 24 N to the right against 8 N friction. Its mass is 4 kg. Find its acceleration. | 4 m/s² | 6 m/s² | 8 m/s² | 2 m/s² | 水平合力为 16 N，除以质量 4 kg。",
    "A uniform drawbridge is 8 m long and weighs 300 N. When horizontal, what is the moment of its weight about one end? | 1200 N m | 2400 N m | 75 N m | 600 N m | 均匀桥的重心在中点，力臂为 4 m。",
    "A smooth horizontal floor exerts which force on a resting block? | Vertical normal reaction | Horizontal friction | Weight | Tension | 光滑接触面提供垂直于接触面的支持力。",
    "A cart travels at 6 m/s for 20 s at constant velocity. Find its displacement magnitude. | 120 m | 26 m | 3.33 m | 60 m | 匀速位移大小等于速率乘时间。",
    "!A uniform 6 m plank of weight 180 N rests on supports at its ends. A 120 N goose stands 1 m from the left end. Find the right reaction. | 110 N | 150 N | 190 N | 90 N | 对左端取矩，右端反力乘 6 = 180 × 3 + 120 × 1，得 110 N。",
    "!Two carts of masses 3 kg and 2 kg are joined by a light taut string on smooth level ground. A horizontal 20 N pull on the 3 kg cart moves both. Find the tension. | 8 N | 12 N | 4 N | 20 N | 整体加速度 20/5 = 4。对后方 2 kg 车列式，拉力为 2 × 4 N。"
  ],
  M2: [
    "A 3 kg cart moves at 4 m/s. Find its kinetic energy. | 24 J | 12 J | 48 J | 6 J | 动能为 mv²/2 = 24 J。",
    "A hoist lifts a 50 N load vertically by 3 m in 5 s. Find the average useful power. | 30 W | 150 W | 10 W | 750 W | 有用功 150 J，用时 5 s。",
    "A perfectly elastic direct impact has which coefficient of restitution? | 1 | 0 | 0.5 | −1 | 完全弹性正碰的分离相对速率等于接近相对速率。",
    "For velocity v = 4t² + 3, find the acceleration at t = 2. | 16 | 19 | 8 | 4 | 加速度是速度对时间的导数，即 8t。",
    "A uniform triangular lamina has its centroid how far from the base along a median of length L? | L/3 | L/2 | 2L/3 | L/4 | 重心将中线按从顶点算起 2:1 分割，距底边中点为 L/3。",
    "!A cart enters a rough horizontal track at 10 m/s. A constant 18 N resistance acts for 4 m. Its mass is 4 kg. Find its final speed. | 8 m/s | 6 m/s | 9 m/s | 4 m/s | 初动能 200 J，克服阻力做功 72 J，剩余 128 J。由 2v² = 128 求得 v = 8。",
    "!A 2 kg trolley moving at 6 m/s meets a stationary 4 kg trolley head-on along a line. e = 0.5. Find the speed of the heavier trolley after impact. | 3 m/s | 2 m/s | 4 m/s | 1 m/s | 设两者末速度 u、v，2u + 4v = 12，v − u = 3。联立得 v = 3。"
  ],
  S1: [
    "Two independent shortcuts work with probabilities 0.8 and 0.5. What is the probability both work? | 0.4 | 0.3 | 0.9 | 0.65 | 独立事件同时发生的概率相乘。",
    "Find the median of 2, 5, 9, 10, 20. | 9 | 10 | 9.2 | 5 | 有序样本共 5 个数，中位数为第 3 个。",
    "A discrete variable X has variance 4. What is Var(3X − 1)? | 36 | 12 | 35 | 11 | 加减常数不影响方差，缩放系数要平方，故为 9 × 4。",
    "A normal variable has mean 70 and standard deviation 5. Find the z-score for 80. | 2 | 10 | 0.5 | 3 | 标准化得 (80 − 70)/5 = 2。",
    "Which value of the correlation coefficient shows the strongest linear relationship? | −0.92 | 0.83 | 0.01 | −0.61 | 看相关系数的绝对值，负号表示方向。",
    "!One in five chests is fake. A detector flags 90% of fakes and 10% of real chests. Given a flag, what is the probability of a fake? | 9/13 | 9/10 | 1/5 | 2/5 | 每 100 个约有 18 个假箱、8 个真箱被标记，条件概率为 18/26。",
    "!A random variable takes values 1, 2, 3 with probabilities k, 2k, 2k. Find its variance. | 0.56 | 2.2 | 5.4 | 0.8 | k = 0.2。E(X) = 2.2，E(X²) = 5.4，方差为 5.4 − 2.2²。"
  ],
  S2: [
    "For X ~ B(10, 0.3), find E(X). | 3 | 2.1 | 7 | 0.3 | 二项分布的期望是 np。",
    "A Poisson variable has mean 7. Find its variance. | 7 | 49 | √7 | 14 | 泊松分布的方差和均值均为 λ。",
    "For X uniform on [2, 10], find P(X < 5). | 3/8 | 5/8 | 1/2 | 3/10 | 区间长度之比为 (5 − 2)/(10 − 2)。",
    "Which statement must be true for a continuous probability density f? | Total area is 1 | Each f(x) ≤ 1 | f is strictly increasing | The median equals the mean | 总面积为 1，密度的某些值可以大于 1。",
    "A one-tailed test has p = 0.03 at the 5% level. What should you do? | Reject H₀ | Accept H₀ as proven | Increase the p-value | Divide 0.03 by 2 | p 小于显著性水平 0.05，拒绝原假设。",
    "!Three doors each open independently with probability 0.6. Given that at least one opens, find the probability all three open. | 3/13 | 0.216 | 9/13 | 1/3 | 条件概率等于 0.6³/(1 − 0.4³) = 0.216/0.936 = 3/13。",
    "!For 0 < x < 2 the density is kx², zero elsewhere. Find the median. | ∛4 | √2 | 1 | 1.5 | 归一化得 k = 3/8，累积概率为 x³/8。令其为 1/2，解得 x³ = 4。"
  ],
  D1: [
    "Which algorithm finds shortest paths from one source with non-negative edge weights? | Dijkstra | Prim | Kruskal | Bubble sort | Dijkstra 每步永久标记当前最短的临时距离。",
    "How many edges are in a spanning tree on 9 vertices? | 8 | 9 | 10 | 18 | 连通无环图的边数为顶点数减一。",
    "Which vertex degrees allow a connected graph to have an Euler circuit? | All even | Exactly two odd | All odd | Exactly one odd | 回到原点时每次进入都对应一次离开，各点度数均为偶数。",
    "Which condition holds for an activity on a critical path in a standard project network? | Zero total float | It is the longest single activity | It has no predecessors | It ends first | 关键活动的最迟开始时间与最早开始时间相同。",
    "An undirected graph has 12 edges. What is the sum of its vertex degrees? | 24 | 12 | 6 | 144 | 每条边在端点贡献两次度数。",
    "!Maximise 3x + 2y given x + y ≤ 8, x ≤ 5, y ≤ 6, x,y ≥ 0. What is the maximum? | 21 | 24 | 20 | 18 | 可行域顶点中 (5,3) 取得最大值 15 + 6 = 21。",
    "!A connected route network has length 40. Its only odd vertices are A, B, C, D. Shortest distances are AB=3, CD=7, AC=4, BD=4, AD=6, BC=5. Find the shortest closed inspection tour. | 48 | 50 | 51 | 40 | 三种配对附加长度分别为 10、8、11，取最小值 8，加原长 40。"
  ]
};

// src/bank/physics.ts
var physics = {
  U1: [
    (s) => {
      const n = 3 + s % 10;
      return "A lift travels at " + n + " m/s for 12 s at constant speed. What distance is travelled? | " + 12 * n + " m | " + 6 * n + " m | " + (12 + n) + " m | " + 10 * n + " m | 路程 = 速率 × 时间，所以是 " + n + " × 12 m。";
    },
    "Which quantity equals the gradient of a velocity–time graph? | Acceleration | Displacement | Momentum | Work | 速度的变化量除以对应时间就是加速度。",
    "A spring extends by 0.04 m under a force of 12 N within its elastic linear region. Find k. | 300 N/m | 0.48 N/m | 3 N/m | 48 N/m | F = kx，所以 k = 12/0.04 = 300 N/m。",
    "A wire has a tensile force of 60 N and a cross-sectional area of 2 mm². Find the stress. | 30 MPa | 30 Pa | 120 MPa | 3 kPa | 应力为 60/(2 × 10⁻⁶) Pa，等于 30 MPa。",
    "A goose falls vertically at terminal speed in air. Which is true? | Resultant force is zero | Drag is zero | Acceleration is g | Weight is zero | 终端速度保持不变，所以加速度和合力均为零。",
    "!A hoist lifts a 120 kg statue vertically by 8 m in 24 s. Its efficiency is 75%. Use g = 10 m/s². Find the average input power. | 533 W | 400 W | 300 W | 9600 W | 有用功率为 120 × 10 × 8/24 = 400 W。输入功率为 400/0.75，约 533 W。",
    "!A uniform wire under tension has length L, diameter d and extension x. Another wire of the same material has length 2L and diameter 2d. For the same force in the linear region, find its extension. | x/2 | x | 2x | x/4 | x = FL/(AE)。长度翻倍，面积变为 4 倍，伸长量变为原来的一半。"
  ],
  U2: [
    "A wave travels at 340 m/s with frequency 170 Hz. What is its wavelength? | 2 m | 0.5 m | 170 m | 510 m | 波长为波速除以频率。",
    "Two parallel resistors are 6 Ω and 3 Ω. Find the combined resistance. | 2 Ω | 9 Ω | 3 Ω | 18 Ω | 1/R = 1/6 + 1/3 = 1/2。",
    "A lamp draws 0.5 A at 12 V. What is its power? | 6 W | 24 W | 0.042 W | 12.5 W | 电功率 P = VI = 6 W。",
    "Light enters glass from air. Which quantity stays constant? | Frequency | Speed | Wavelength | Speed divided by frequency | 频率由光源决定，进玻璃后光速和波长减小。",
    "A photon has frequency f. Which expression gives its energy? | hf | h/f | f/h | hc/f | 光子的能量与频率成正比，比例系数为普朗克常量 h。",
    "!A cell has emf 9.0 V and internal resistance 1.0 Ω. Two 8.0 Ω lamps in parallel form its load. Find the terminal voltage. | 7.2 V | 8.0 V | 4.5 V | 1.8 V | 外阻为 4 Ω，总电阻 5 Ω。电流 1.8 A，路端电压为 9 − 1.8 × 1 = 7.2 V。",
    "!A string of length 0.80 m fixed at both ends forms three loops at 150 Hz. Find the wave speed. | 80 m/s | 40 m/s | 120 m/s | 240 m/s | 每个波腹占半波长，故波长为 1.6/3 m，乘以 150 Hz 得 80 m/s。"
  ],
  U3: [
    "Which change most directly reduces random uncertainty in timing one oscillation? | Time 20 cycles and divide by 20 | Round to whole seconds | Start at a different point each time | Use fewer readings | 计时多个周期可减小反应时间引入的相对误差。",
    "A micrometer reads +0.03 mm when closed. It shows 1.18 mm for a wire. Find the corrected reading. | 1.15 mm | 1.21 mm | 1.18 mm | 0.03 mm | 正零误差应从示值中扣除。",
    "What would a fixed zero error mainly affect? | Accuracy | Repeatability only | Number of repeats | Unit of measurement | 固定偏差使平均值偏离真值，多次重复不能消除它。",
    "A length is 40.0 ± 0.5 cm. Find its percentage uncertainty. | 1.25% | 0.5% | 2% | 0.0125% | 相对不确定度 0.5/40 乘 100%。",
    "To measure a wire diameter with a micrometer, why take readings at several positions? | Detect variation along the wire | Change its density | Eliminate all zero errors | Increase the true diameter | 多点取样可发现直径不均，求平均更有代表性。",
    "!For resistivity ρ = πd²R/(4L), the percentage uncertainties in d, R, L are 2%, 3%, 1%. Find the approximate maximum percentage uncertainty in ρ. | 8% | 6% | 5% | 12% | 乘除量按最大不确定度相加，直径有二次方，合计 2 × 2 + 3 + 1 = 8%。",
    "!A graph of force in N against extension in mm is a straight line through (2, 0.8) and (12, 4.8). Find the spring constant in N/m. | 400 | 0.4 | 40 | 2500 | 斜率为 4 N/10 mm = 4 N/0.010 m = 400 N/m。"
  ],
  U4: [
    "A body moves in a circle of radius 2 m at 6 m/s. Find its centripetal acceleration. | 18 m/s² | 12 m/s² | 3 m/s² | 72 m/s² | 向心加速度 v²/r = 36/2。",
    "An isolated system has zero resultant external force. Which quantity must be conserved? | Total momentum | Total kinetic energy | Speed of each body | Temperature | 外力总冲量为零，系统总动量一定不变。",
    "The potential difference across a 4 μF capacitor is 5 V. What charge does it store? | 20 μC | 0.8 μC | 10 μC | 50 μC | Q = CV，代入 4 μF 和 5 V。",
    "An electron and a positron annihilate at rest into two photons. How are their momenta related? | Equal magnitude, opposite direction | Identical non-zero vectors | One must be zero | Both must be zero | 总动量为零，两个光子的动量矢量必须互为相反数。",
    "Which change doubles the electric force between two fixed point charges in vacuum? | Double one charge | Double their separation | Halve their separation | Double both charges | 库仑力与电荷乘积成正比，与距离平方成反比。",
    "!An ideal capacitor stores 36 mJ at 12 V. It discharges to 6 V. How much energy has been transferred out? | 27 mJ | 9 mJ | 18 mJ | 30 mJ | 电容储能与电压平方成正比。剩余 36/4 = 9 mJ，释放 27 mJ。",
    "!A particle moves perpendicular to a uniform magnetic field. At non-relativistic speed its kinetic energy is quadrupled while the field is doubled. How does the path radius change? | Unchanged | Doubles | Halves | Quadruples | r = mv/(qB)。动能变为四倍，速率翻倍，磁场也翻倍，半径不变。"
  ],
  U5: [
    "A gas at fixed volume has absolute temperature doubled. The amount is fixed and it is ideal. What happens to pressure? | Doubles | Halves | Stays the same | Quadruples | pV = nRT，V 与 n 不变，所以 p 与 T 成正比。",
    "How much energy heats 0.5 kg of water by 4 K? Use c = 4200 J kg⁻¹ K⁻¹. | 8400 J | 2100 J | 16800 J | 525 J | ΔE = mcΔT = 0.5 × 4200 × 4。",
    "In simple harmonic motion, which quantity has its maximum magnitude at the equilibrium position? | Velocity | Displacement | Acceleration | Restoring force | 平衡位置速率和动能最大，位移、回复力和加速度均为零。",
    "A sample has half-life 2 h. What fraction of the original nuclei remains after 6 h? | 1/8 | 1/3 | 1/6 | 1/2 | 经过 3 个半衰期，剩余 (1/2)³。",
    "For a star of constant luminosity, what happens to observed flux if distance doubles? | Falls to one quarter | Halves | Doubles | Quadruples | 辐射通量密度为 L/(4πd²)。",
    "!A star has twice the radius but half the absolute surface temperature of a second star. Assume black bodies. What is the ratio of their luminosities, first to second? | 1/4 | 1/2 | 1/8 | 4 | 光度与 R²T⁴ 成正比，因此比值为 2² × (1/2)⁴ = 1/4。",
    "!A detector count falls from 180 to 60 per minute in 8 h. Background is 20 per minute. Find the half-life. | 4 h | 8 h | 2 h | 6 h | 扣除本底后由 160 降到 40，经过两个半衰期，所以每个为 4 小时。"
  ],
  U6: [
    "Which plot should be a straight line for y = axⁿ, with x, y, a > 0? | ln y against ln x | y against ln x | ln y against x | y against n | 取自然对数得 ln y = n ln x + ln a。",
    "When measuring a decaying count rate, which correction is needed before taking logarithms? | Subtract background count rate | Square the total count | Add background | Divide by two | 本底不随样品一起衰减，须先从测量值中扣除。",
    "A best-fit gradient is 4.0. The steepest acceptable gradient is 4.3. Using this line, estimate the absolute uncertainty in gradient. | 0.3 | 4.3 | 0.075 | 8.3 | 用最陡可接受线与最佳拟合线的斜率差。",
    "Which change reduces systematic heat loss in a specific heat capacity measurement? | Add insulation | Use fewer repeats | Round all readings | Start timing later | 隔热可减少传向周围环境的能量。",
    "Small-amplitude pendulum data obey T² = 4π²L/g. Which graph has gradient 4π²/g? | T² against L | L against T² | T against L | T² against 1/L | 将 T² 作为纵坐标，L 作为横坐标。",
    "!An experiment gives T² = 4π²L/g. The gradient on a graph of T² against L is 4.00 s²/m with 2% uncertainty. Find g with absolute uncertainty. | (9.87 ± 0.20) m/s² | (9.87 ± 0.02) m/s² | (4.00 ± 0.08) m/s² | (9.87 ± 2.00) m/s² | g = 4π²/4.00。倒数保留约 2% 的相对不确定度，即约 0.20 m/s²。",
    "!A graph of ln(V / 1 V) against time for an RC discharge has gradient −0.25 s⁻¹. R = 20 kΩ. Find C. | 200 μF | 12.5 μF | 80 μF | 500 μF | 斜率为 −1/(RC)。时间常数 4 s，电容 4/20000 F = 200 μF。"
  ]
};

// src/bank/chem.ts
var chem = {
  U1: [
    "How many electrons are present in a magnesium ion Mg²⁺? Atomic number of Mg = 12. | 10 | 12 | 14 | 2 | 镁原子失去 2 个电子，剩余 10 个。",
    "Which has the highest electronegativity? | F | Li | Na | Mg | 电负性总体上从左到右增大，同族向下减小，氟最高。",
    "What shape does a molecule of methane have? | Tetrahedral | Trigonal planar | Linear | Octahedral | 碳原子上有四对成键电子，无孤电子对，呈正四面体。",
    "Which bond is formed by the sharing of an electron pair? | Covalent | Ionic | Metallic | Hydrogen bond | 以共用电子对形成的键属于共价键。",
    (s) => {
      const n = 1 + s % 9;
      return "Find the mass of " + n + " mol of water. Molar mass = 18 g/mol. | " + 18 * n + " g | " + (18 + n) + " g | " + 36 * n + " g | " + 16 * n + " g | 质量 = 物质的量 × 摩尔质量。";
    },
    "!A compound contains 40.0% C, 6.7% H and 53.3% O by mass. Its molar mass is 180 g/mol. Find its molecular formula. Use C=12, H=1, O=16. | C₆H₁₂O₆ | CH₂O | C₃H₆O₃ | C₆H₆O₆ | 各质量分数除以相对原子质量，得最简比约 1:2:1。实验式量 30，180/30 = 6。",
    "!A fictional element has only two isotopes, masses 62 and 65. Its mean atomic mass is 63.2. What is the percentage abundance of the heavier isotope? | 40% | 60% | 20% | 75% | 令较重同位素占比为 x，62(1 − x) + 65x = 63.2，求得 x = 0.4。"
  ],
  U2: [
    "What is the oxidation number of sulfur in the sulfate ion SO₄²⁻? | +6 | +4 | −2 | +8 | 四个氧合计为 −8，离子总电荷为 −2，故硫为 +6。",
    "Which change is endothermic? | Melting ice | Freezing water | Condensing steam | Forming isolated covalent bonds | 熔化需吸热以克服部分分子间作用力。",
    "Why is water strongly attracted to neighbouring water molecules? | Hydrogen bonding | A lattice of metal ions | Ionic bonding between molecules | Shared protons | 氧的电负性高，O–H 键具有较大极性，水分子间形成氢键。",
    "Which homologous series includes CH₃CH₂OH? | Alcohols | Alkenes | Aldehydes | Carboxylic acids | 乙醇分子具有羟基，且羟基连在饱和碳上。",
    "Which trend is observed down Group 2? | First ionisation energy generally falls | Atomic radius decreases | Shielding decreases | Fewer occupied electron shells | 原子半径和屏蔽效应增大，对外层电子的吸引减弱。",
    "!A temperature change of +5.0 K occurs in 100 g of water as 0.050 mol of a substance dissolves. Assume no heat loss and c = 4.2 J g⁻¹ K⁻¹. Estimate the molar enthalpy change. | −42 kJ/mol | +42 kJ/mol | −2.1 kJ/mol | −420 kJ/mol | 水吸收 2.1 kJ，过程放热，摩尔焓变为 −2.1/0.050 = −42 kJ/mol。",
    "!For A → B, ΔH = +45 kJ/mol. For C → B, ΔH = −70 kJ/mol. Find ΔH for 2A → 2C. | +230 kJ/mol | −50 kJ/mol | +115 kJ/mol | −230 kJ/mol | 第二步反向，A 到 C 共吸收 45 + 70 = 115。方程式系数加倍后焓变也加倍。"
  ],
  U3: [
    "For a colourless aqueous solution in a burette, which reading avoids parallax? | Bottom of the meniscus at eye level | View from above | View from below | Read the top from above | 视线和凹液面最低处保持水平，减小视差。",
    "Which is best for delivering a fixed volume of 25.00 cm³? | Volumetric pipette | Beaker | Test tube | Conical flask | 容量移液管按固定体积校准。",
    "Three accurate titres are 22.40, 22.45 and 23.10 cm³. Use the closest pair. Find their mean to 2 decimal places. | 22.43 cm³ | 22.65 cm³ | 22.48 cm³ | 22.75 cm³ | 最接近的一组是 22.40 和 22.45，均值 22.425，按四舍五入为 22.43。",
    "What does a narrow melting range near the expected value generally suggest? | High purity | A gas | High solubility | A very low density | 纯净晶体通常熔程较窄。仅靠此现象不能确定物质身份。",
    "Repeated measurements are close to one another but far from the accepted value. Which description fits? | Precise but inaccurate | Accurate but imprecise | Accurate and precise | No measurement error | 一致性高说明精密度好，与参考值相差远说明准确度低。",
    "!Each burette reading has uncertainty ±0.05 cm³. A titre is calculated from two readings as 20.00 cm³. Find the maximum percentage uncertainty. | 0.50% | 0.25% | 0.10% | 1.00% | 差值的最大绝对不确定度为 0.10 cm³，再除以 20.00 cm³ 乘 100%。",
    "!A sample mass of 2.50 g was recorded before drying. After drying it is 2.20 g. If all lost mass was water, what percentage of the original mass was water? | 12% | 13.6% | 88% | 0.30% | 减少 0.30 g，按初始质量计算得到 0.30/2.50 = 12%。"
  ],
  U4: [
    "For rate = k[A]²[B], what is the overall reaction order? | 3 | 2 | 1 | 4 | 总级数是速率方程各浓度指数的和。",
    "At dynamic equilibrium in a closed system, which statement is true? | Forward and reverse rates are equal | Both rates are zero | All concentrations are equal | Reactants have run out | 两向反应均持续，速率相同，各物质浓度保持稳定。",
    "For an ideal solution with [H⁺] = 10⁻⁵ mol/dm³, what is the pH? | 5 | −5 | 9 | 10 | pH = −log₁₀[H⁺]，得 5。",
    "Which change can alter the equilibrium constant of a given reaction? | Changing temperature | Adding a catalyst | Adding a reactant at fixed temperature | Reducing particle size | 给定反应的平衡常数取决于温度。",
    "A first-order process has a half-life of 15 min. What fraction remains after 45 min? | 1/8 | 1/3 | 1/4 | 7/8 | 一级过程半衰期恒定，45 分钟经过三个半衰期。",
    "!Doubling [A] alone quadruples the rate. Doubling both [A] and [B] increases the rate eightfold. By what factor does the rate change if [A] is tripled and [B] is halved? | 4.5 | 1.5 | 9 | 18 | A 为二级，B 为一级，倍率为 3² × 0.5。",
    "!A buffer has pKa = 4.80 and the concentration of conjugate base is twice that of acid. Use log₁₀2 = 0.30. Find pH. | 5.10 | 4.50 | 9.60 | 2.40 | pH = pKa + log₁₀([碱]/[酸]) = 4.80 + 0.30。"
  ],
  U5: [
    "Which defines a transition element in the usual A Level definition? | Forms an ion with an incomplete d subshell | Always has a full d subshell | Forms only colourless ions | Is any Group 2 metal | 过渡元素能形成至少一种 d 亚层未填满的稳定离子。",
    "A ligand donates what to a central metal ion? | A lone pair of electrons | A neutron | A pair of protons | A whole atom of metal | 配体给出一对孤电子形成配位键。",
    "What is the coordination number in [Cu(H₂O)₆]²⁺? | 6 | 2 | 8 | 12 | 6 个水配体各以一个氧原子和中心离子配位。",
    "Which link joins amino acid residues in a protein? | Peptide bond | Metallic bond | Glycosidic bond | Alkene double bond | 酰胺连接 −CO−NH− 在多肽中称肽键。",
    "Why can a primary amine act as a base? | The nitrogen lone pair can accept H⁺ | Its carbon has no electrons | It has a carboxyl group | It always contains an aromatic ring | 氮的孤电子对可以和质子形成配位键。",
    "!In [Co(en)₂Cl₂]⁺, en is a neutral bidentate ligand. Find the oxidation state of Co and its coordination number. | +3 and 6 | +1 and 4 | +3 and 4 | +2 and 6 | 两个氯配体总电荷 −2，钴为 +3。两个双齿配体加两个单齿配体，共 6 个配位原子。",
    "!An idealised linear chain contains 8 amino acid residues formed only by peptide linkages. If the free monomers total 944 g/mol, find its molar mass. Water is 18 g/mol. | 818 g/mol | 800 g/mol | 926 g/mol | 1070 g/mol | 8 个残基连成直链形成 7 个肽键，失去 7 个水。944 − 126 = 818。"
  ],
  U6: [
    "A straight calibration line passes through the origin. If concentration doubles in the linear range, what happens to absorbance? | It doubles | It halves | It stays fixed | It quadruples | 在线性范围且截距为零时，吸光度与浓度成正比。",
    "Why use a blank when collecting absorbance data? | Correct for solvent and cell absorption | Change the sample concentration | Remove all random error | Increase the path length | 空白用于扣除溶剂与比色皿的背景吸收。",
    "A spot moves 3.0 cm and the solvent front moves 6.0 cm from the baseline. What is Rf? | 0.50 | 2.0 | 3.0 cm | 9.0 | Rf 为样品斑点移动距离与溶剂前沿移动距离之比，无量纲。",
    "For a rate experiment, what gives the instantaneous rate of product formation on a concentration–time graph? | Gradient of the tangent | Area under the graph | y-intercept | Final concentration | 瞬时生成速率为对应时刻产物浓度曲线的切线斜率。",
    "Which is the most appropriate response to an anomalous measurement? | Investigate and repeat it | Hide the original value | Change it to the mean | Assume the theory is wrong | 先查可能的误差来源、复测并保留记录。",
    "!An instrument gives A = 0.20c + 0.04 with c in mmol/dm³. The measured solution was diluted by a factor of 5 and has A = 0.44. Find the original concentration. | 10 mmol/dm³ | 2 mmol/dm³ | 11 mmol/dm³ | 0.4 mmol/dm³ | 扣除截距后 c = 0.40/0.20 = 2，再乘稀释倍数 5。",
    "!A line of ln k against 1/T has slope −6000 K. Use R = 8.31 J mol⁻¹ K⁻¹. Estimate activation energy in kJ/mol. | 49.9 | 0.72 | 49900 | 721 | 斜率为 −Ea/R，所以 Ea = 6000 × 8.31 J/mol，约 49.9 kJ/mol。"
  ]
};

// src/bank/acc.ts
var acc = {
  U1: [
    (s) => {
      const k = 2 + s % 12;
      return "A gate costs $" + (k * 5 + 1) + "000. Its residual value is $1000 and its useful life is 5 years. Annual straight-line depreciation? | $" + k + "000 | $" + (k * 1e3 + 200) + " | $" + (k * 1e3 - 200) + " | $" + k * 5 + "000 | 直线法按（原价 − 残值）÷ 使用年限计算，每年折旧 $" + k + "000。";
    },
    "A bakery has opening inventory $400, purchases $950 and closing inventory $350. Find cost of sales. | $1000 | $900 | $1700 | $600 | 销售成本 = 期初存货 + 净购货 − 期末存货。",
    "A customer pays a trade receivable by bank transfer. Which entry records it? | Dr Bank, Cr Trade receivables | Dr Sales, Cr Bank | Dr Trade receivables, Cr Sales | Dr Bank, Cr Sales | 银行资产增加记借方，应收账款减少记贷方。收入已在赊销时确认。",
    "Which transaction increases total assets and equity by equal amounts? | Owner contributes cash | Purchase equipment for cash | Pay a supplier | Obtain a bank loan | 业主投入现金，资产和业主资本等额增加。",
    "Revenue is $7500 and gross profit is $1500. Find the gross profit margin. | 20% | 25% | 80% | 5% | 毛利率 = 毛利 ÷ 收入。按销售成本作分母得到的是成本加成率。",
    "Which error would not be revealed by a trial balance? | Complete omission of a transaction | Posting only the debit | Posting both amounts as debits | Adding only one extra credit | 整笔交易遗漏，借贷双方仍然相等。",
    "What is an accrued expense at year end? | Expense incurred but not yet paid | Cash paid for next year | Revenue received in advance | A non-current asset | 应计费用已在本期发生但尚未支付，通常形成流动负债。",
    "A stock item costs $72. Expected selling price is $80 and selling costs are $12. At what value should it be included in inventory? | $68 | $72 | $80 | $60 | 可变现净值为 $68，存货按成本与可变现净值中较低者计量。",
    "!Rent paid this year is $8400. Opening prepaid rent is $300 and closing rent owing is $500, with no other balances. Find rent expense. | $9200 | $7600 | $8200 | $8600 | 上期预付在本期消耗，加 300。本期欠付也属本期费用，加 500。合计 9200。",
    "!A windmill cost $12000 and depreciates at 25% per annum on the reducing balance. It is sold for $7200 after two full years. Find the profit or loss on disposal. | $450 profit | $450 loss | $1200 profit | $1800 loss | 账面净值为 12000 × 0.75² = 6750，售价超过账面价值 450。",
    "!A trader starts with net assets of $18000 and ends with $24500. During the year she adds capital of $2500 and withdraws $1800. Find profit. | $5800 | $2200 | $7200 | $10800 | 期末资本 − 期初资本 − 追加资本 + 提款 = 24500 − 18000 − 2500 + 1800。"
  ],
  U2: [
    "A souvenir sells for $18 and has variable costs of $11. Find contribution per unit. | $7 | $29 | $11 | $18 | 单位贡献 = 单位售价 − 单位变动成本。",
    "Fixed costs are $1800. Contribution is $6 per unit. Find break-even sales in units. | 300 | 10800 | 1806 | 600 | 盈亏平衡销量 = 固定成本 ÷ 单位贡献。",
    "Which budget is designed to adjust for actual activity levels? | Flexible budget | Fixed budget | Opening balance sheet | Statement of changes in equity | 弹性预算按实际业务量调整变动项目，便于考核。",
    "A project costs $4000 now and returns net cash of $1000 evenly each year. Find its payback period. | 4 years | 2 years | 5 years | 0.25 years | 等额现金净流入下，回收期为初始投资除以每年净流入。",
    "What is the share premium per share when a $1 ordinary share is issued at $1.80? | $0.80 | $1.80 | $1.00 | $2.80 | 股份溢价等于发行价超过面值的部分。",
    "Which cash flow is a financing activity for a company? | Cash from issuing shares | Cash from customers | Purchase of a machine | Wages paid | 发行股票改变权益融资规模，计入筹资活动。",
    "Expected sales are 1600 units and break-even sales are 1000. Find the margin of safety in units. | 600 | 1000 | 1600 | 2600 | 安全边际销量为预计销量减去盈亏平衡销量。",
    "When machine hours are the only scarce resource, which product should normally be prioritised? | Highest contribution per machine hour | Highest selling price | Highest profit per unit | Lowest variable cost | 每单位稀缺资源贡献越高，越能充分利用瓶颈资源。",
    "!A bakery has fixed costs of $4800, selling price $24 and variable cost $14 per unit. Variable cost rises by $2. How many units now earn $1600 profit? | 800 | 600 | 640 | 1000 | 新单位贡献为 24 − 16 = 8，所需销量为 (4800 + 1600)/8。",
    "!A project needs $5000 now. It yields $3000 at each of the next two year ends. Discount factors are 0.91 and 0.83. What is its net present value? | $220 | $5220 | $1000 | −$220 | 折现现金流合计 3000 × (0.91 + 0.83) = 5220，再减去初始投资。",
    "!A business needs 2 kg of flour per unit at $3 per kg. For 400 units it uses 870 kg costing $2.80 per kg. Find the material usage variance. | $210 adverse | $210 favourable | $174 favourable | $196 adverse | 标准用量为 800 kg，实际多用 70 kg，按标准单价计算不利差异 $210。"
  ]
};

// src/bank/econ.ts
var econ = {
  U1: [
    "A student spends an hour building a bridge instead of her next best activity, revising physics. What is the opportunity cost? | The value of the revision forgone | The cost of every possible activity | The sunk cost of a textbook | The bridge itself | 机会成本是放弃的最佳替代选择的价值。",
    "A price rises by 10% and quantity demanded falls by 20%. Find the absolute value of PED. | 2 | 0.5 | 10 | 30 | 需求价格弹性绝对值为需求量变动百分比除以价格变动百分比的绝对值。",
    "Which is a positive statement? | The price of bread rose by 4% | Bread should be free | Taxes are unfair | Everyone deserves more leisure | 实证陈述可以用数据检验，其他选项都是价值判断。",
    "An increase in income shifts demand for a normal good in which direction, other things equal? | Right | Left | No change | Along the curve only | 正常品收入弹性大于零，在各价格下的需求量增加。",
    "A binding maximum price set below market equilibrium normally leads to what? | Excess demand | Excess supply | Zero demand | A higher legal price | 低于均衡价的价格上限使需求量大于供给量，产生短缺。",
    "!Demand for tickets is Qd = 180 − 3P and supply is Qs = 20 + P. A maximum price of 30 is imposed. Find the shortage. | 40 | 50 | 90 | 10 | 均衡价为 40，上限有效。P = 30 时需求量 90，供给量 50，缺口 40。",
    "!A bakery sells 500 loaves at $2 each. A 10% price rise causes a 15% fall in sales volume. Find the percentage change in revenue. | −6.5% | −5% | +6.5% | −15% | 收入变为原先的 1.10 × 0.85 = 0.935，即下降 6.5%。"
  ],
  U2: [
    "Which component is an injection into the circular flow of income? | Investment | Saving | Imports | Taxation | 投资、政府支出和出口是注入，储蓄、税收和进口是漏出。",
    "Which change is an example of expansionary fiscal policy? | Higher government spending | Higher policy interest rates | Higher income tax rates | Lower transfer payments | 扩张性财政政策通常提高政府支出或减税。",
    "The inflation rate falls from 6% to 2%. What is happening to the overall price level? | Rising more slowly | Falling by 4% | Unchanged | Rising by 8% | 通胀率仍为正，价格水平继续上升，但增速放缓。",
    "Which expression gives aggregate demand in an open economy? | C + I + G + X − M | C + I − G + X | C + S + T + M | C + I + G − X + M | 消费、投资、政府支出加上净出口。",
    "If a person lacks the skills required by growing industries after a permanent sectoral shift, which unemployment is most likely? | Structural | Seasonal | Cyclical alone | Voluntary alone | 行业结构变化造成技能错配，属于结构性失业。",
    "!In a simple model, marginal propensities to save, tax and import are 0.10, 0.15 and 0.25. Find the final increase in income from a $12m injection. | $24m | $6m | $48m | $120m | 边际漏出倾向共 0.50，乘数为 2，最终收入增加 24 百万。",
    "!Nominal GDP rises from 400 to 462. The GDP deflator rises from 100 to 110. Find real GDP growth. | 5% | 15.5% | 5.5% | 10% | 新实际 GDP 为 462/1.1 = 420，相对 400 增长 5%。"
  ],
  U3: [
    "For a firm with a standard interior profit maximum, what condition holds? | MC = MR with MC crossing from below | AC = 0 | Price = 0 | Total cost is maximised | 边际成本从下方与边际收益相交时，利润由增转减。",
    "What is the marginal cost when total cost rises from $120 to $134 as output increases from 9 to 10 units? | $14 | $13.4 | $134 | $254 | 边际成本 = 总成本增量 ÷ 产量增量。",
    "A flour mill merges with a bakery that buys its flour. What type of integration is this? | Vertical | Horizontal | Conglomerate only | A cartel | 两者位于同一生产链的不同阶段，属于纵向一体化。",
    "Which market structure usually has a few large interdependent firms? | Oligopoly | Perfect competition | Pure monopoly | Monopsony by definition | 寡头市场中企业会考虑其他主要竞争者的反应。",
    "Which factor would make a market more contestable? | Lower sunk entry costs | Exclusive long-term licences | Higher exit barriers | An absolute ban on entry | 沉没成本下降使潜在竞争者更易进入并退出。",
    "!Price is P = 40 − 2Q and total cost is TC = 8Q + 20. At the profit-maximising output, how much profit is earned? | $108 | $128 | $192 | $84 | MR = 40 − 4Q，等于 MC = 8 时 Q = 8。价格 24，总收入 192，总成本 84，利润 108。",
    "!The four largest firms have shares 30%, 20%, 15% and 10%. The second and fourth merge with no sales change. Find the new three-firm concentration ratio. | 75% | 65% | 60% | 85% | 合并后前三名份额为 30%、30%、15%，总和 75%。"
  ],
  U4: [
    "What gives a country a comparative advantage in making a good? | Lower opportunity cost | Larger population | Higher wage rate | Higher absolute output alone | 比较优势取决于相对机会成本，绝对产量高不一定有比较优势。",
    "Which policy directly taxes imported goods? | Tariff | Export subsidy | Import quota | Currency appreciation | 关税直接对进口产品征税，配额则限制数量。",
    "What does a Lorenz curve show? | Distribution of income or wealth | Inflation over time | Interest rates by maturity | Foreign exchange demand | 洛伦兹曲线比较人口累计占比与收入或财富累计占比。",
    "An exchange rate changes from 8 local units per dollar to 10 local units per dollar. What happened to the local currency? | It depreciated | It appreciated | It did not change | It became a reserve currency | 购买同一美元需要更多本币，本币相对美元贬值。",
    "Which is commonly included in the Human Development Index? | Life expectancy | Tariff rates | Annual inflation | Current account balance | 人类发展指数结合健康、教育和收入维度，预期寿命衡量健康。",
    "!With equal resources, island A can make 12 books or 6 cakes. Island B can make 9 books or 3 cakes. Assuming constant costs, which statement is correct? | A has comparative advantage in cakes | B has comparative advantage in cakes | A has no absolute advantage | Both have the same opportunity costs | A 生产一块蛋糕放弃 2 本书，B 放弃 3 本。A 在蛋糕上有比较优势。",
    "!Balance of trade in goods is −30, services +18, net primary income −5 and net secondary income +4. All values are in billions. What is the current account balance? | −13 | −12 | −5 | +13 | 经常项目 = 货物 + 服务 + 初次收入净额 + 二次收入净额，即 −30 + 18 − 5 + 4 = −13。"
  ]
};

// src/bank/campus.ts
var campus = {
  "math-P1": [
    (s) => {
      const a = 2 + s % 8;
      return "A castle arch has height y = " + a * a + " − x² metres. What is its width at ground level? | " + 2 * a + " m | " + a + " m | " + (2 * a + 2) + " m | " + (2 * a - 1) + " m | 令 y = 0，左右端点的横坐标是 −" + a + " 和 " + a + "，宽度为两者之差。";
    },
    "!The bridge follows y = x³ − 6x² + 13x. Its tangent at x = 1 meets the y-axis at A. Find the distance from A to the origin. | 4 | 5 | 8 | 12 | 先求切点 (1, 8)。导函数是 3x² − 12x + 13，切线斜率为 4。切线 y = 4x + 4，故 A 为 (0, 4)。"
  ],
  "math-P2": [
    (s) => {
      const a = 3 + s % 7;
      return "The first tower needs " + a + " flags. Each new tower needs twice as many as the one before it. Find the total for four towers. | " + 15 * a + " | " + 8 * a + " | " + 16 * a + " | " + 12 * a + " | 四项依次为首项的 1、2、4、8 倍，合计为首项的 15 倍。";
    },
    "!A garden lies between the arch y = 8x − x² and a straight path y = 2x. Find the enclosed area. | 36 | 18 | 72 | 48 | 两式相等得 x = 0 或 6。上减下为 6x − x²，原函数 3x² − x³/3。算出 108 − 72 = 36。"
  ],
  "math-P3": [
    "A magical lock maps x to f(x) = ln(x + 4). Which input produces output 0? | −3 | −4 | 1 | 4 | ln 1 = 0，所以 x + 4 = 1，输入为 −3。",
    "!The number of pigeons in a tower is modelled by P(t) = 300/(1 + 9e^(−0.2t)). Find the rate of increase when P = 150. | 15 | 30 | 7.5 | 60 | P = 150 时有 9e^(−0.2t) = 1。求导得 60 × 9e^(−0.2t)/(1 + 9e^(−0.2t))²，代入得到 60/4。"
  ],
  "math-P4": [
    "A patrol follows r = (2, 3, 1) + t(4, −1, 2). Find the position at t = 2. | (10, 1, 5) | (8, −2, 4) | (6, 2, 3) | (10, 5, 5) | 将方向向量乘 2，再加起点向量。",
    "!A fountain edge has coordinates x = t² and y = t³ + t, where t > 0. Where is the tangent parallel to the line y = 2x + 7? Give all t. | 1/3 and 1 | 1 only | 1/3 only | 1 and 3 | dy/dx = (3t² + 1)/(2t)。令斜率为 2，再解 (3t − 1)(t − 1) = 0，两个解都符合定义域。"
  ],
  "math-M1": [
    (s) => {
      const a = 2 + s % 5;
      return "A supply cart starts from rest and accelerates at " + a + " m/s² for 4 s. Find the displacement. | " + 8 * a + " m | " + 4 * a + " m | " + 16 * a + " m | " + 6 * a + " m | 匀加速位移为 ut + at²/2，初速度为零，结果为加速度的数值乘 8。";
    },
    "!A 5 kg chest is pulled up a rough ramp by a 55 N force parallel to the slope. sin θ = 0.6, cos θ = 0.8, μ = 0.25, g = 10 m/s². Find its acceleration. | 3 m/s² | 5 m/s² | 7 m/s² | 2.5 m/s² | 支持力 40 N，滑动摩擦力 10 N。沿斜面向下的重力分量为 30 N。合力 55 − 10 − 30 = 15 N，除以 5 kg 得 3 m/s²。"
  ],
  "math-M2": [
    "The bakery winch applies a constant horizontal force of 25 N to a cart moving at 3 m/s in the same direction. Find its power. | 75 W | 25 W | 8.33 W | 225 W | 力沿运动方向，瞬时功率为 Fv，即 25 × 3 W。",
    "!A parcel of mass 5 kg slides from rest down a slope of length 8 m with a vertical drop of 4 m. A constant resistance of 5 N acts. Use g = 10 m/s². Find its final speed. | 8 m/s | 4 m/s | 6 m/s | 10 m/s | 重力势能减少 200 J，克服阻力消耗 40 J。剩余 160 J 为动能，联立 2.5v² = 160，得 v = 8。"
  ],
  "math-S1": [
    "Two hidden gates open independently with probabilities 0.5 and 0.6. Find the probability that at least one opens. | 0.8 | 0.3 | 0.2 | 0.6 | 反面事件为两门都不开，概率 0.5 × 0.4 = 0.2。用 1 减去它。",
    "!A vault contains 4 gold keys and 3 silver keys. Two are drawn at random without replacement. Given that at least one is gold, find the probability that both are gold. | 1/3 | 2/7 | 4/7 | 1/2 | 总共 21 对，其中全银 3 对，所以条件下有 18 对。全金有 6 对，条件概率 6/18 = 1/3。"
  ],
  "math-S2": [
    (s) => {
      const n = 2 + s % 7;
      return "The number of library visitors per hour follows a Poisson process with mean " + n + " per hour. Find the mean in 30 minutes. | " + n / 2 + " | " + n + " | " + 2 * n + " | " + n / 4 + " | 齐次泊松过程的均值与时间成正比，半小时的均值是每小时的一半。";
    },
    "!Each of 5 hall doors opens independently with probability 0.8. Given that the first door opened, find the probability that at least 4 doors opened in total. | 0.8192 | 0.73728 | 0.4096 | 0.32768 | 剩下四门还需开至少三门。概率为 4 × 0.8³ × 0.2 + 0.8⁴ = 0.8192。"
  ],
  "math-D1": [
    "A tree connects 16 castle rooms. A new passage is added between two rooms not already adjacent. How many cycles now exist? | 1 | 0 | 2 | 16 | 树中两点间原来恰有一条简单路径。新边与该路径恰好构成一个环。",
    "!The gate needs A (4 h) and B (6 h) in parallel. C (5 h) follows A. D (2 h) follows both A and B. E (3 h) follows C and D. Find the total float of B. | 1 h | 2 h | 0 h | 3 h | C 最早在 9 小时完成，D 在 8 小时完成，E 最早第 9 小时开工。D 最迟第 7 小时开工，B 最迟第 7 小时完成，故 B 有 1 小时总浮时。"
  ],
  "physics-U1": [
    "An elastic spring in the gate stretches 0.10 m as the force increases linearly from zero to 40 N. Find the elastic energy stored. | 2 J | 4 J | 40 J | 0.2 J | 力和伸长量图线下的三角形面积为 40 × 0.10 / 2 = 2 J。",
    "!A rope of area 4.0 mm² and original length 2.0 m supports a 200 N load. Its Young modulus is 50 GPa. Find the extension within the linear region. | 2.0 mm | 0.5 mm | 1.0 mm | 4.0 mm | 应力 = 200/(4 × 10⁻⁶) = 5 × 10⁷ Pa。应变为应力除以杨氏模量，得 0.001。乘原长得 0.002 m。"
  ],
  "physics-U2": [
    (s) => {
      const i = 2 + s % 6;
      return "A gate lamp draws " + i + " A from a 12 V supply. How much energy does it transfer in 10 s? | " + 120 * i + " J | " + 12 * i + " J | " + 10 * i + " J | " + 60 * i + " J | 电能 E = VIt，分别代入电压、电流和时间。";
    },
    "!Two 6 Ω lamps are in parallel, in series with a 1 Ω resistor, across an ideal 12 V supply. What is the power in ONE lamp? | 13.5 W | 27 W | 54 W | 24 W | 两灯并联等效 3 Ω，串联总电阻 4 Ω，总电流 3 A。每灯 1.5 A，单灯功率为 1.5² × 6 = 13.5 W。"
  ],
  "physics-U3": [
    "The tower bell makes 20 complete oscillations in 32.0 s. What is its period? | 1.60 s | 0.625 s | 32.0 s | 640 s | 每次完整振动为一个周期。总时间除以周期数，32.0/20 = 1.60 s。",
    "!For a castle wire, voltage is 6.0 ± 0.1 V and current is 0.50 ± 0.02 A. Using the sum of percentage uncertainties, estimate the absolute uncertainty in R = V/I. | 0.68 Ω | 0.28 Ω | 0.06 Ω | 1.20 Ω | R = 12 Ω。相对不确定度约为 0.1/6.0 + 0.02/0.50 = 0.0567，乘以 12 得 0.68 Ω。"
  ],
  "physics-U4": [
    "A rotating display makes 3 complete turns each second. What is its angular speed? | 6π rad/s | 3π rad/s | 2π/3 rad/s | 3 rad/s | 每转经过 2π 弧度，角速度等于 2πf。",
    "!A 3 kg cart moving at 4 m/s sticks to a stationary 1 kg cart on a level frictionless track. How much kinetic energy is lost? | 6 J | 18 J | 24 J | 12 J | 动量守恒给出共同速度为 3 m/s。碰前 24 J，碰后 18 J，减少 6 J。"
  ],
  "physics-U5": [
    "The academy oven holds an ideal gas at constant pressure. The absolute temperature rises from 300 K to 450 K. For fixed gas mass, find the volume ratio V₂/V₁. | 1.5 | 0.67 | 2.25 | 1.0 | 固定压强且物质的量不变时，体积正比于热力学温度。",
    "!Two stars seen from the tower have equal observed flux. Star A is three times as far away as star B and has the same surface temperature. Assuming black bodies, find Rₐ/Rᵦ. | 3 | 9 | √3 | 1/3 | 相同辐射通量下，光度与距离平方成正比，所以 A 的光度为 B 的 9 倍。温度相同，光度比等于半径比的平方。"
  ],
  "physics-U6": [
    "A student tests whether a pendulum obeys T² ∝ L. What feature is required in a graph of T² against L? | Straight line through the origin | Any straight line | Horizontal line | A parabola | 正比要求图线为过原点的直线。要结合测量误差判断是否与原点相容。",
    "!A castle clock capacitor discharges as V = V₀e^(−t/RC). A plot of ln(V/V₀) against t in ms has gradient −0.020 per ms. For C = 10 μF, find R. | 5.0 kΩ | 50 kΩ | 500 Ω | 2.0 kΩ | 斜率大小为 20 s⁻¹，时间常数 RC = 0.05 s。电阻 R = 0.05/(10 × 10⁻⁶) = 5000 Ω。"
  ],
  "chem-U1": [
    "A stone inscription shows an ion with 17 protons, 18 neutrons and 18 electrons. What are its mass number and charge? | 35 and −1 | 35 and +1 | 36 and −1 | 17 and 0 | 质量数为质子数与中子数之和 35。电子比质子多 1 个，所以带一个负电荷。",
    "!The academy finds a mineral with formula M₂O₃. It is 30.0% oxygen by mass. Take Aᵣ(O) = 16.0. Find Aᵣ(M). | 56 | 112 | 80 | 24 | 每摩尔氧化物含 48 g 氧，因此摩尔质量为 48/0.30 = 160 g/mol。剩下的 112 g 来自两个 M，故相对原子质量为 56。"
  ],
  "chem-U2": [
    "Why does the frozen moat float on liquid water? | Ice has a more open hydrogen-bonded structure | Ice contains heavier molecules | Covalent bonds in ice disappear | Ice has no intermolecular forces | 冰中氢键使水分子形成较开放的结构，相同质量体积较大，所以密度较小。",
    "!An academy energy diagram shows reactants at 40, products at 10 and a peak at 125 kJ/mol. Find ΔH for the forward reaction and the reverse activation energy. | −30 and 115 kJ/mol | +30 and 85 kJ/mol | −30 and 85 kJ/mol | +30 and 115 kJ/mol | 正向焓变为 10 − 40 = −30。逆反应从原产物开始，活化能为 125 − 10 = 115 kJ/mol。"
  ],
  "chem-U3": [
    "A castle sample has readings 18.10, 18.15 and 18.80 cm³. What is the range of all three readings? | 0.70 cm³ | 0.05 cm³ | 0.65 cm³ | 0.35 cm³ | 极差取全部数据中的最大值减最小值，得 18.80 − 18.10 = 0.70 cm³。",
    "!A student calculates density from a mass of 25.0 ± 0.1 g and a volume of 20.0 ± 0.2 cm³. Estimate the maximum percentage uncertainty in density. | 1.4% | 0.6% | 0.4% | 1.0% | 质量相对不确定度为 0.4%，体积为 1.0%。对于除法，近似最大百分比不确定度相加，得 1.4%。"
  ],
  "chem-U4": [
    "The archive gives rate = k[A][B]². What happens to the rate if only [B] doubles? | It is multiplied by 4 | It doubles | It is halved | It is unchanged | 保持温度和其他浓度不变，速率与 [B] 的平方成正比。",
    "!A sealed archive model uses A ⇌ 2B. Initially [A] = 0.80 mol/dm³ and [B] = 0. At equilibrium [A] = 0.40 mol/dm³ at constant volume. Find Kc. | 1.6 mol/dm³ | 0.4 mol/dm³ | 2.0 mol/dm³ | 0.8 mol/dm³ | A 的浓度减少 0.40，按系数比 B 的浓度增至 0.80。Kc = [B]²/[A] = 0.80²/0.40 = 1.6。"
  ],
  "chem-U5": [
    "A crown diagram shows a metal ion bonded to three bidentate ligands and no other ligands. What is the coordination number? | 6 | 3 | 2 | 9 | 每个双齿配体通过两个配位原子与中心离子结合，配位数为 3 × 2。",
    "!Two one-electron standard reduction potentials on a classroom card are +0.80 V and +0.34 V. Find E°cell for the feasible direction and identify which couple undergoes reduction. | +0.46 V, the +0.80 V couple | +1.14 V, the +0.34 V couple | −0.46 V, the +0.34 V couple | +0.46 V, the +0.34 V couple | 还原电势较高的一对作还原方向。电池电势为 0.80 − 0.34 = +0.46 V，标准条件下热力学可行。"
  ],
  "chem-U6": [
    "A colour sensor for the royal ink gives absorbances of 0.35 and 0.55 at times 10 s and 30 s. Find the mean rate of increase in absorbance. | 0.010 s⁻¹ | 0.020 s⁻¹ | 0.20 s⁻¹ | 0.045 s⁻¹ | 吸光度变化量为 0.20，时间差为 20 s，平均每秒增加 0.010。",
    "!A calibration graph is linear through (c = 2, A = 0.22) and (c = 6, A = 0.62). Castle ink diluted to one quarter of its initial concentration has A = 0.42. Find the original c. | 16 | 4 | 16.8 | 8 | 斜率为 (0.62 − 0.22)/4 = 0.10，截距 0.02。测得浓度 (0.42 − 0.02)/0.10 = 4。再乘稀释倍数 4。"
  ],
  "acc-U1": [
    (s) => {
      const cost = 100 + 20 * (s % 15);
      return "The goose shop buys a banner for $" + cost + " and uses a 25% mark-up on cost. What is its selling price? | $" + cost * 1.25 + " | $" + cost * 0.25 + " | $" + cost * 0.75 + " | $" + cost * 1.5 + " | 成本加成率以成本为基数。售价 = 成本 × 1.25。";
    },
    "!The canteen recorded $9200 of cash sales. It also received $13400 from credit customers. Trade receivables rose from $1800 to $2400. A $300 debt was written off. No discounts or returns. Find total revenue. | $23500 | $22900 | $23200 | $22600 | 应收账款期末 = 期初 + 赊销 − 收款 − 坏账。赊销为 2400 − 1800 + 13400 + 300 = 14300。加现销 9200 得 23500。"
  ],
  "acc-U2": [
    (s) => {
      const n = 4 + s % 9;
      return "The academy sells a badge for $" + (n + 3) + ". Variable cost is $3. How many badges cover fixed costs of $" + n * 150 + "? | 150 | 100 | 200 | 300 | 单位贡献为 $" + n + "，固定成本除以单位贡献得到盈亏平衡销量。";
    },
    "!A bakery has 120 machine hours. A loaf contributes $6 and takes 0.5 h, with demand capped at 120. A cake contributes $15 and takes 1.5 h, with no demand limit. Find the maximum total contribution. | $1320 | $1200 | $1440 | $1080 | 每小时贡献依次为 12 和 10，先做 120 条面包用 60 小时，余 60 小时做 40 个蛋糕。总贡献 720 + 600 = 1320。"
  ],
  "econ-U1": [
    "The bakery and the jam shop sell complementary goods. If the price of bread rises, what is the likely effect on demand for jam, all else equal? | Demand shifts left | Demand shifts right | Supply shifts left | Only a movement along jam demand | 互补品交叉价格弹性为负。面包变贵，果酱在每个价格下的需求量会减少。",
    "!Demand for bridge passes is Qd = 100 − 2P and supply is Qs = 10 + P. A $6 unit tax is imposed on sellers. How much of the tax per pass is borne by buyers? | $2 | $4 | $6 | $3 | 税前均衡买价 30。税后用买价 P 表示时供给为 10 + P − 6。联立求得新买价 32，买方承担 2，其余由卖方承担。"
  ],
  "econ-U2": [
    "In Goosekeep, 950 people work and 50 are unemployed. Another 200 are economically inactive. Find the unemployment rate. | 5% | 4.17% | 20.83% | 95% | 劳动力为就业人数与失业人数之和 1000。失业率 = 50/1000 × 100%。",
    "!Nominal income in the castle rises 12% and the price index rises from 125 to 140. What is the percentage change in real income? | 0% | +3% | −3% | +12% | 价格指数的增长率为 140/125 − 1 = 12%，与名义收入增速相同。实际收入增长率为 1.12/1.12 − 1 = 0。"
  ],
  "econ-U3": [
    "A single bakery is the only buyer of flour in an isolated castle economy. What is its position in the flour market? | Monopsony | Monopoly seller | Oligopoly seller | Perfectly competitive buyer | 一位买家面对供给方时形成买方垄断。这里考查面粉市场的买方一侧。",
    "!A market stall faces P = 30 − Q and has TC = 6Q + 24. How much higher is profit at the profit-maximising output than at the revenue-maximising output? | $9 | $18 | $24 | $45 | 利润最大时 MR = 30 − 2Q = 6，Q = 12，利润为 120。收入最大时 MR = 0，Q = 15，利润为 111，差 9。"
  ],
  "econ-U4": [
    "A castle buys a foreign book priced at 20 dollars. The rate is 7 local coins per dollar. What is the local cost before fees? | 140 coins | 27 coins | 2.86 coins | 13 coins | 外币价格乘每单位外币对应的本币数，即 20 × 7。",
    "!A kingdom exports only books and imports only ink. Its export price index rises from 100 to 120. The import price index rises from 100 to 150. What happens to its terms of trade? | Deteriorate by 20% | Improve by 25% | Deteriorate by 30% | Improve by 20% | 贸易条件指数为出口价格指数除以进口价格指数再乘 100，由 100 变成 80，恶化了 20%。"
  ]
};

// src/core/questions.ts
function course(id, name, art, relic, as, a2) {
  return { id, name, art, relic, units: [...as, ...a2].map((s, i) => ({
    id: id + "-" + s.split(" ")[0],
    name: s,
    subject: id,
    stage: i < as.length ? "AS" : "A2"
  })) };
}
var courses = [
  course("math", "数学", 6, "M", ["P1 纯数一", "P2 纯数二", "M1 力学一", "S1 统计一", "D1 决策数学"], ["P3 纯数三", "P4 纯数四", "M2 力学二", "S2 统计二"]),
  course("physics", "物理", 9, "P", ["U1 力学与材料", "U2 波与电", "U3 实验技能 I"], ["U4 进阶力学与场", "U5 热学与宇宙", "U6 实验技能 II"]),
  course("chem", "化学", 8, "C", ["U1 结构与成键", "U2 能量与族化学", "U3 实验技能 I"], ["U4 速率与平衡", "U5 过渡元素与有机氮", "U6 实验技能 II"]),
  course("acc", "会计", 11, "F", ["U1 会计系统与成本核算"], ["U2 公司与管理会计"]),
  course("econ", "经济", 10, "E", ["U1 市场运作", "U2 宏观经济与政策"], ["U3 企业行为", "U4 全球经济发展"])
];
var units = courses.reduce((a, c) => a.concat(c.units), []);
var unit = (id) => units.find((u) => u.id === id);
var subject = (id) => courses.find((c) => c.id === id);
var starterUnits = courses.map((c) => c.units[0].id);
var banks = { math, physics, chem, acc, econ };
function mix(n) {
  n = n | 0;
  n = Math.imul(n ^ n >>> 16, 2146121005);
  n = Math.imul(n ^ n >>> 15, 2221713035);
  return (n ^ n >>> 16) >>> 0;
}
function entries(id) {
  const u = unit(id);
  return banks[u.subject][id.split("-")[1]].concat(campus[id] || []);
}
function generate(id, idx, seed) {
  const entry = entries(id)[idx];
  const str = typeof entry === "string" ? entry : entry(mix(seed) % 1e3);
  const [text, ok, b, c, d, why] = str.split("|").map((x) => x.trim());
  const options = [ok, b, c, d];
  for (let i = 3; i > 0; i--) {
    const j = mix(seed + i * 1024 + idx) % (i + 1), v = options[i];
    options[i] = options[j];
    options[j] = v;
  }
  return {
    id: mix(seed + 731).toString(36) + "-" + idx.toString(36),
    unit: id,
    source: id + ":" + idx + ":" + seed,
    level: text.startsWith("!") ? 2 : 1,
    stem: text.replace(/^!/, ""),
    options,
    key: options.indexOf(ok),
    why
  };
}
function review(ref, seed) {
  const [id, i, old] = ref.split(":");
  return generate(id, Number(i), seed === void 0 ? Number(old) : seed);
}
function pick(unitIds, level2, seed, recent = []) {
  const pool = [];
  for (const id of unitIds) entries(id).forEach((e, idx) => {
    const str = typeof e === "string" ? e : e(0);
    if (str.startsWith("!") === (level2 === 2)) pool.push({ id, idx });
  });
  const delay = Math.min(pool.length - 1, 15);
  const fresh = pool.filter((t) => !recent.slice(0, delay).includes(t.id + ":" + t.idx));
  const use = fresh.length ? fresh : pool;
  const chosen = use[mix(seed + 57) % use.length];
  if (!chosen) throw Error("当前单元没有可选题目");
  return generate(chosen.id, chosen.idx, seed);
}
function publicQuestion(q) {
  return { id: q.id, unit: q.unit, stem: q.stem, options: q.options, level: q.level };
}

// src/core/raid.ts
function insist(ok, msg) {
  if (!ok) throw new Error(msg);
}
var pranks = ["不整蛊", "鹅王变小鸭", "屋顶开花", "插上鹅旗"];
function createRaid(id, castle, now, version = 0) {
  const r = {
    id,
    target: castle.id,
    name: castle.name,
    icon: castle.icon,
    board: castle.board,
    pos: GATE,
    ap: MAX_AP,
    stars: 0,
    slow: 0,
    duck: 0,
    inflation: false,
    seen: [],
    scout: false,
    reveal: false,
    trap: null,
    side: 0,
    right: 0,
    attempts: 0,
    events: [],
    end: "",
    started: now,
    version
  };
  event(r, "从城门出发，先找真金库");
  return r;
}
function mask(r) {
  return r.reveal || r.end ? r : { ...r, board: r.board.replace("F", "V") };
}
function event(r, note, kind = "event") {
  r.events.push({ pos: r.pos, ap: r.ap, stars: r.stars, note, kind, duck: r.duck > 0 });
}
function checkEnd(r) {
  if (r.stars >= 3) r.end = "成功带旗撤离";
  else if (r.stars === 1 && r.attempts - r.right >= 2) r.end = "挑战结束，一星已保留";
  else if (r.ap <= 0) r.end = r.stars ? "行动力耗尽，已得星级保留" : "行动力耗尽，未能开库";
  if (r.end) r.trap = null;
}
function onKeep(r) {
  return r.stars === 1 && r.board[r.pos] === "K" && !r.end;
}
function canScout(r) {
  return !r.end && r.stars === 0 && r.trap === null && !r.scout && r.side < 2;
}
function passTrap(r, cleared) {
  insist(r.trap !== null && !r.end, "这里没有待处理的机关");
  const tile = r.board[r.trap];
  r.trap = null;
  if (cleared) {
    event(r, "识破 " + pieces[tile].name + "，免受影响", "quiz");
    return;
  }
  const msg = {
    T: "过桥费里还含了校长的下午茶",
    M: "走回了两格，熟悉的风景",
    P: "重力翻倍，之后 3 步各多耗 1 点",
    C: "嘎！变成小黄鸭，之后 2 步各多耗 1 点",
    E: "通胀生效，下一座收费站涨价 3 点",
    D: "替组员补写了两页报告",
    R: "队友说马上到，倒退一格",
    Q: "监考鹅没收了小纸条",
    J: "说好只睡一分钟的"
  };
  const cost = tile === "T" ? 2 + (r.inflation ? 3 : 0) : ["J", "R"].includes(tile) ? 1 : ["D", "Q"].includes(tile) ? 2 : 0;
  if (tile === "T") r.inflation = false;
  if (tile === "E") r.inflation = true;
  if (tile === "P") r.slow = 3;
  if (tile === "C") r.duck = 2;
  if (tile === "M" || tile === "R") {
    const trail = r.events.filter((s) => s.kind === "move");
    const n = tile === "M" ? 2 : 1, back = trail[trail.length - n - 1]?.pos ?? GATE;
    r.pos = back;
  }
  r.ap = Math.max(0, r.ap - cost);
  event(r, msg[tile] + (cost ? "  −" + cost : ""));
  checkEnd(r);
}
function moveCost(r, length) {
  return length + Math.min(r.duck, length) + Math.min(r.slow, length);
}
function danger(r, i) {
  return !!pieces[r.board[i]].hazard && !r.seen.includes(i);
}
function route(r, target, cautious = false) {
  if (!cautious) return path(r.board, r.pos, target);
  if (!isTile(target) || pieces[r.board[target]].block) return null;
  const score = Array(N).fill(Infinity), closed = /* @__PURE__ */ new Set(), prev = Array(N).fill(-1);
  score[r.pos] = 0;
  for (let count = 0; count < N; count++) {
    let n = -1;
    for (let i = 0; i < N; i++) if (!closed.has(i) && (n < 0 || score[i] < score[n])) n = i;
    if (!Number.isFinite(score[n])) return null;
    if (n === target) {
      const result = [];
      for (let i = n; i !== r.pos; i = prev[i]) result.push(i);
      return result.reverse();
    }
    closed.add(n);
    for (const j of neighbours(n)) {
      if (closed.has(j) || pieces[r.board[j]].block) continue;
      const through = score[n] + 1 + (danger(r, j) ? N : 0);
      if (through < score[j]) {
        prev[j] = n;
        score[j] = through;
      }
    }
  }
  return null;
}
function stepTo(r, target, cautious = false) {
  insist(!r.end && r.trap === null, "请先处理当前事件");
  insist(isTile(target) && target !== r.pos, "点选另一个目标");
  const steps = route(r, target, cautious);
  insist(steps, "这里无法通行，请换一个目标");
  if (cautious) event(r, "选择了避开机关的路线");
  for (const n of steps) {
    const cost = moveCost(r, 1);
    if (cost > r.ap) {
      r.ap = 0;
      event(r, "剩余行动力不足以移动");
      checkEnd(r);
      return;
    }
    r.pos = n;
    r.ap -= cost;
    if (r.duck) r.duck--;
    if (r.slow) r.slow--;
    const tile = r.board[n];
    event(r, "前进 " + (cost > 1 ? "−" + cost : ""), "move");
    if (r.stars >= 1 && r.medalTile === n && !r.carrying) {
      r.carrying = true;
      event(r, "捡到了校徽，三星撤离即可带回！", "star");
    }
    if (tile === "V" && !r.stars) {
      r.stars = 1;
      r.reveal = true;
      event(r, "真金库开启！已保住一星", "star");
      checkEnd(r);
      return;
    }
    if (tile === "F" && !r.seen.includes(n)) {
      r.seen.push(n);
      if (r.reveal) {
        event(r, "看穿了假金库，平安通过");
      } else {
        r.reveal = true;
        r.ap = Math.max(0, r.ap - 2);
        event(r, "假金库！只收到一张食堂欠条  −2");
        checkEnd(r);
        return;
      }
    }
    if (tile === "K" && r.stars === 1) {
      event(r, "抵达鹅王城堡，开始夺旗挑战");
      checkEnd(r);
      return;
    }
    if (tile === "G" && r.stars === 2) {
      r.stars = 3;
      event(r, "带旗返回城门，三星！", "star");
      checkEnd(r);
      return;
    }
    if (pieces[tile].hazard && !r.seen.includes(n) && r.ap > 0) {
      r.seen.push(n);
      r.trap = n;
      event(r, "遇到" + pieces[tile].name);
      if (r.side >= 2) passTrap(r, false);
      return;
    }
    checkEnd(r);
    if (r.end) return;
  }
}
function answerRaid(r, purpose, good) {
  insist(!r.end, "本次冒险已结束");
  if (purpose === "flag") {
    insist(onKeep(r), "到城堡再夺旗");
    r.attempts++;
    if (good) r.right++;
    event(r, good ? "夺旗答对一题" : "鹅王摇了摇头，检查一下思路", "quiz");
    if (r.right >= 2) {
      r.stars = 2;
      event(r, "成功夺旗！两星已保留", "star");
    }
  } else if (purpose === "scout") {
    insist(canScout(r), "本局暂时无法侦察");
    r.scout = true;
    r.side++;
    if (good) {
      r.reveal = true;
      r.ap += 2;
    }
    event(r, good ? "侦察成功，标记金库并补给 2 点" : "没有发现线索，仍可选路", "quiz");
  } else {
    insist(r.side < 2 && r.trap !== null, "已用完应变次数");
    r.side++;
    passTrap(r, good);
  }
  checkEnd(r);
}
function canQuiz(r, purpose) {
  return !r.end && (purpose === "flag" && onKeep(r) || purpose === "scout" && canScout(r) || purpose === "trap" && r.trap !== null && r.side < 2);
}
function drill(board, seed, now) {
  const ai = createRaid("drill" + now, { id: "practice", name: "鹅队试防", icon: 17, board }, now);
  let rand = seed >>> 0;
  const chance = (n) => {
    rand = Math.imul(rand, 1664525) + 1013904223 >>> 0;
    return rand % 100 < n;
  };
  let target = -1;
  for (let turns = 0; turns < 100 && !ai.end; turns++) {
    if (ai.trap !== null) {
      if (ai.side < 2) answerRaid(ai, "trap", chance(66));
      else passTrap(ai, false);
      continue;
    }
    if (onKeep(ai)) {
      answerRaid(ai, "flag", chance(66));
      continue;
    }
    if (canScout(ai) && board.includes("F") && chance(55)) {
      answerRaid(ai, "scout", chance(58));
      continue;
    }
    if (ai.stars === 1) target = board.indexOf("K");
    else if (ai.stars === 2) target = GATE;
    else if (target === -1 || ai.reveal || ai.pos === target) {
      const visible = mask(ai).board;
      const options = [visible.indexOf("V"), visible.lastIndexOf("V")];
      target = options.sort((a, b) => path(visible, ai.pos, a).length - path(visible, ai.pos, b).length)[chance(70) ? 0 : 1];
    }
    stepTo(ai, target);
  }
  return ai;
}

// src/core/game.ts
function emptyRealm() {
  return { schema: 1, players: {}, teams: {}, flags: [] };
}
function nextCode(used, seed) {
  let n = mix(seed) % 9e5 + 1e5;
  while (used[String(n)]) n = n === 999999 ? 1e5 : n + 1;
  return String(n);
}
function register(db2, ctx) {
  const id = nextCode(db2.players, ctx.seed);
  const p = {
    id,
    name: names[(Number(id) + 4) % names.length],
    icon: 16,
    since: ctx.now,
    lastSeen: ctx.now,
    serial: 0,
    board: HOME,
    version: 1,
    gold: 320,
    xp: 0,
    units: starterUnits.slice(),
    open: false,
    allowPrank: true,
    prank: null,
    blocked: [],
    wins: 0,
    perfect: 0,
    attempted: 0,
    solved: 0,
    streak: 0,
    raids: 0,
    best: {},
    daily: { day: dayKey(ctx.now), opening: 320, loss: 0, targets: [], pranked: false },
    raid: null,
    reports: [],
    team: null,
    lastTeam: null,
    unlocked: [],
    medals: [],
    progress: {},
    recent: [],
    wrong: [],
    stats: {},
    quiz: null,
    notices: []
  };
  db2.players[id] = p;
  return p;
}
function clock(p, now) {
  p.medals ??= [];
  if (p.daily.day !== dayKey(now)) p.daily = { day: dayKey(now), opening: p.gold, loss: 0, targets: [], pranked: false };
  if (p.prank && p.prank.time + 6 * 36e5 <= now) p.prank = null;
}
function notify(p, msg) {
  p.notices.unshift(msg);
  p.notices.length = Math.min(p.notices.length, 10);
}
function reportTo(p, r) {
  p.reports.unshift(r);
  p.reports.length = Math.min(20, p.reports.length);
}
function award(p, part) {
  if (p.unlocked.includes(part)) return false;
  p.unlocked.push(part);
  return true;
}
function pairOK(p, other) {
  return other.id !== p.id && !p.blocked.includes(other.id) && !other.blocked.includes(p.id);
}
function teamOf(db2, p) {
  const t = p.team && db2.teams[p.team];
  insist(t, "尚未加入小队");
  const i = t.members.findIndex((o) => o?.id === p.id);
  insist(i >= 0, "小队状态已更新");
  return { t, i };
}
function abandon(db2, t, i) {
  const owner = t.members[i];
  insist(owner && !t.done[i], "已完成的贡献会永久保留");
  const mate = db2.players[owner.id];
  mate.team = null;
  if (mate.quiz?.purpose === "team") mate.quiz = null;
  t.members[i] = null;
  if (t.members.every((m) => !m)) delete db2.teams[t.code];
}
function createTeam(db2, p, mode, bonus, ctx) {
  insist(!p.team, "已有进行中的小队");
  insist(mode === "relay" || mode === "split", "未知副本");
  insist(bonus === "" || ["M", "P", "C", "F", "E"].includes(bonus), "请选择学科图纸");
  const code = nextCode(db2.teams, ctx.seed);
  db2.teams[code] = {
    code,
    mode,
    bonus,
    members: [identity(p), null, null],
    updated: ctx.now,
    done: [false, false, false],
    route: "",
    boost: 0
  };
  p.team = code;
  p.lastTeam = null;
}
function joinTeam(db2, p, code, ctx) {
  insist(!p.team, "已有进行中的小队");
  insist(typeof code === "string" && /^\d{6}$/.test(code), "请输入六位队伍码");
  const t = db2.teams[code];
  insist(t, "小队不存在或已经通关");
  insist(t.members.every((m) => !m || pairOK(p, db2.players[m.id])), "无法加入该队");
  const seat = t.members.indexOf(null);
  insist(seat !== -1, "小队已满");
  t.members[seat] = identity(p);
  t.updated = ctx.now;
  p.team = t.code;
  p.lastTeam = null;
}
function teamPass(db2, p, ctx) {
  const { t, i } = teamOf(db2, p);
  insist(!t.done[i], "你的任务已经完成");
  t.done[i] = true;
  t.updated = ctx.now;
  if (t.mode === "relay") {
    if (i === 0) t.boost = t.route === "short" ? 15 : 5;
    if (i === 1) t.boost += t.route === "long" ? 10 : 20;
  }
  if (!t.done.every(Boolean)) {
    for (const m of t.members) if (m && m.id !== p.id) notify(db2.players[m.id], p.name + " 已完成「" + teamInfo[t.mode].jobs[i] + "」");
    return "你的任务完成，贡献已保留";
  }
  const loot = [teamInfo[t.mode].reward, ...t.bonus ? [t.bonus] : []];
  for (const m of t.members) {
    const mate = db2.players[m.id];
    for (const part of loot) award(mate, part);
    mate.gold += 60 + t.boost;
    mate.xp += 50;
    mate.lastTeam = t;
    if (mate.team === t.code) mate.team = null;
    notify(mate, teamInfo[t.mode].title + "通关！已收到 " + loot.map((x) => pieces[x].name).join("、"));
  }
  delete db2.teams[t.code];
  return "三人通关 · 每人 +" + (60 + t.boost) + " 金币";
}
function openQuestion(db2, p, cmd, ctx) {
  const purpose = cmd.purpose;
  insist(!p.quiz, "先完成当前题目");
  let pool = p.units, hard = false, selected;
  const extra = {};
  if (purpose === "study") {
    insist(!p.raid, "请先结束攻城");
    if (cmd.unit) {
      insist(p.units.includes(cmd.unit), "请在选科中勾选这个单元");
      pool = [cmd.unit];
    }
  } else if (purpose === "review") {
    insist(!p.raid && Number.isInteger(cmd.index), "请先选择错题");
    const item = p.wrong[cmd.index];
    insist(item, "这道题已经掌握");
    selected = review(item.source, ctx.seed);
    extra.ref = item.source;
  } else if (purpose === "challenge") {
    insist(!p.raid, "请先结束攻城");
    const t = cmd.piece;
    insist(typeof t === "string" && rares.slice(0, 5).includes(t), "图纸不可挑战");
    insist(!p.unlocked.includes(t), "这项已经解锁");
    const course2 = subject(pieces[t].rare);
    pool = p.units.filter((x) => unit(x).subject === course2.id);
    if (!pool.length) pool = [course2.units[0].id];
    hard = true;
    extra.piece = t;
  } else if (purpose === "team") {
    insist(!p.raid, "请先结束攻城");
    const { t, i } = teamOf(db2, p);
    insist(!t.done[i], "本棒已完成，等待同伴");
    if (t.mode === "relay") {
      insist(i === 0 || t.done[i - 1], "上一位还没有交棒");
      if (i === 0) {
        insist(cmd.route === "long" || cmd.route === "short", "先选接力路线");
        t.route = cmd.route;
      }
      if (i === 1 && t.route === "short") hard = true;
    }
    if (i === 2 && t.bonus) {
      const course2 = subject(pieces[t.bonus].rare);
      pool = p.units.filter((x) => unit(x).subject === course2.id);
      if (!pool.length) pool = [course2.units[0].id];
      hard = true;
    }
    extra.room = t.code;
  } else {
    insist(p.raid && canQuiz(p.raid, purpose), "当前没有这个挑战");
  }
  const q = selected || pick(pool, hard ? 2 : 1, ctx.seed, p.recent);
  q.id += "-" + p.serial;
  p.recent.unshift(q.source.split(":").slice(0, 2).join(":"));
  p.recent = p.recent.slice(0, 18);
  p.quiz = { purpose, q, ...extra };
}
function respond(db2, p, question, choice, ctx) {
  const session2 = p.quiz;
  insist(session2 && session2.q.id === question, "题目已更新，请刷新");
  const { q, purpose } = session2;
  insist(Number.isInteger(choice) && choice >= 0 && choice <= 3, "请选择有效选项");
  const good = choice === q.key;
  p.quiz = null;
  const stats = p.stats[q.unit] || (p.stats[q.unit] = [0, 0]);
  p.attempted++;
  stats[1]++;
  const reward = [];
  if (good) {
    stats[0]++;
    p.solved++;
    p.streak++;
    for (const t of ["B", "J"]) if (p.solved >= pieces[t].study && award(p, t)) reward.push("解锁" + pieces[t].name);
    const money = purpose === "study" ? 24 : purpose === "review" ? 14 : purpose === "challenge" ? 30 : 0;
    p.xp += q.level === 2 ? 24 : 10;
    p.gold += money;
    if (money) reward.push("+" + money + " 金币");
    if (purpose === "review") {
      p.wrong = p.wrong.filter((w) => w.source !== session2.ref);
      reward.push("移出错题本");
    } else if (purpose === "challenge") {
      const t = session2.piece;
      p.progress[t] = (p.progress[t] || 0) + 1;
      if (p.progress[t] >= 2) {
        award(p, t);
        reward.push("解锁" + pieces[t].name);
      } else reward.push("图纸进度 1/2");
    } else if (purpose === "team") {
      insist(p.team === session2.room, "队伍已经变化");
      reward.push(teamPass(db2, p, ctx));
    }
  } else {
    p.streak = 0;
    const key = q.source.split(":").slice(0, 2).join(":");
    const old = p.wrong.find((w) => w.source.startsWith(key + ":"));
    if (old) old.count++;
    else {
      p.wrong.unshift({ source: q.source, count: 1 });
      p.wrong = p.wrong.slice(0, 100);
    }
    reward.push("已记入错题本");
  }
  if (purpose === "trap" || purpose === "scout" || purpose === "flag") {
    insist(p.raid, "未在攻城中");
    answerRaid(p.raid, purpose, good);
    reward.push(p.raid.events[p.raid.events.length - 1].note);
  }
  return { good, key: q.key, chosen: choice, why: q.why, quiz: publicQuestion(q), reward: reward.join(" · ") };
}
function summary(p, db2, prank, now) {
  const r = p.raid;
  insist(r, "当前没有待结算的冒险");
  insist(Number.isInteger(prank) && prank >= 0 && prank < pranks.length, "整蛊不存在");
  const opponent = db2.players[r.target];
  const npc = forts.find((f) => f.id === r.target);
  insist(npc || opponent, "未找到目标");
  const allowed = opponent && opponent.open && p.open && pairOK(p, opponent);
  const wins = r.stars > 0;
  const practice = !npc && !allowed;
  const repeated = !!opponent && p.daily.targets.includes(opponent.id);
  const first = wins && !p.best[r.target];
  const medal = !!(npc && r.carrying && r.stars === 3 && !p.medals.includes(r.target));
  if (medal) {
    p.medals.push(r.target);
    for (const t of ["A", "U"]) if (p.medals.length >= pieces[t].medals && award(p, t)) notify(p, "校徽奖励 · 已解锁" + pieces[t].name);
  }
  const delta = !wins || practice || repeated ? 0 : [0, 36, 58, 88][r.stars] + (first ? 24 : 0) + (medal ? 30 : 0);
  const taken = () => {
    p.gold += delta;
    p.xp += delta ? 10 * r.stars : 0;
    p.raids++;
    if (wins && !practice) {
      p.wins++;
      if (r.stars === 3) p.perfect++;
      if (allowed) award(p, "Q");
      p.best[r.target] = Math.max(p.best[r.target] || 0, r.stars);
      if (p.prank?.from === r.target) {
        p.prank = null;
        notify(p, "复仇成功！城堡已恢复");
      }
    }
  };
  taken();
  let loss = 0, actualPrank = wins && npc ? prank : 0;
  if (allowed) {
    clock(opponent, now);
    if (wins && !repeated) {
      p.daily.targets.push(opponent.id);
      loss = Math.max(0, Math.min(
        Math.floor(opponent.daily.opening * 0.02),
        Math.floor(opponent.daily.opening * 0.05) - opponent.daily.loss,
        opponent.gold
      ));
      opponent.daily.loss += loss;
      opponent.gold -= loss;
      if (prank && opponent.allowPrank && !opponent.daily.pranked) {
        opponent.prank = { kind: prank, from: p.id, time: now };
        opponent.daily.pranked = true;
        actualPrank = prank;
      }
    }
  }
  const note = practice ? "对方已退出攻防，仅记演练" : repeated ? "今日交手已结赏，本次只记战绩" : r.end || (wins ? "见好就收，带着宝藏回家" : "主动撤退，明天再来");
  event(r, note);
  const report = {
    id: r.id,
    time: now,
    direction: "out",
    target: { id: r.target, name: r.name, icon: r.icon },
    stars: r.stars,
    board: r.board,
    events: r.events,
    prank: actualPrank,
    delta,
    version: r.version,
    note,
    medal
  };
  reportTo(p, report);
  if (allowed) {
    const recent = opponent.reports.some((a) => a.direction === "in" && a.target.id === p.id && dayKey(a.time) === dayKey(now));
    if (!recent || loss || actualPrank) {
      reportTo(opponent, { ...report, direction: "in", target: identity(p), delta: -loss });
      if (!recent) notify(opponent, p.name + (wins ? " 闯入了你的金库" : " 没能通过你的城堡"));
    }
  }
  p.raid = null;
  return report;
}
var replaceAfter = 7 * 864e5;
function peer(db2, id) {
  const p = typeof id === "string" && /^\d{6}$/.test(id) && db2.players[id];
  insist(p, "未找到这位城主");
  return p;
}
function snapshot(db2, p, find) {
  const { recent, quiz, reports, wrong, raid, ...visible } = p;
  const me = {
    ...visible,
    raid: raid ? mask(raid) : null,
    quiz: quiz ? { purpose: quiz.purpose, piece: quiz.piece, room: quiz.room, q: publicQuestion(quiz.q) } : null,
    reports: reports.map(({ board, events, ...info }) => info),
    wrong: wrong.map((w) => {
      const q = review(w.source);
      return { unit: q.unit, stem: q.stem, count: w.count };
    })
  };
  const roster = p.open ? Object.values(db2.players).filter((o) => o.open && pairOK(p, o) && (!find || o.id === find)).map((o) => ({ ...identity(o), level: level(o.xp), version: o.version, available: !p.daily.targets.includes(o.id), stars: p.best[o.id] || 0 })).sort((a, b) => Number(b.available) - Number(a.available) || Math.abs(a.level - level(p.xp)) - Math.abs(b.level - level(p.xp))).slice(0, 24) : [];
  if (find) insist(roster.length, "对方未开放攻防或编号有误");
  return { me, roster, team: p.team ? db2.teams[p.team] : null, availableTeams: [] };
}
function execute(db2, id, cmd, ctx) {
  const p = peer(db2, id);
  const now = ctx.now;
  insist(cmd && typeof cmd.k === "string", "缺少有效指令");
  clock(p, now);
  p.lastSeen = now;
  const info = {};
  let find;
  if (p.quiz) insist(["sync", "read", "replay", "answer", "skip"].includes(cmd.k), "请先处理眼前的题目");
  switch (cmd.k) {
    case "sync":
      break;
    case "setup": {
      const a = cmd.units;
      insist(Array.isArray(a) && a.length > 0 && a.length <= units.length && a.every((x) => typeof x === "string" && unit(x)), "至少勾选一个有效的单元");
      p.units = [...new Set(a)];
      info.notice = "已选择 " + p.units.length + " 个单元";
      break;
    }
    case "icon": {
      insist(portraits.includes(cmd.icon) && Number.isInteger(cmd.nick) && names[cmd.nick], "请选择预设头像和昵称");
      p.icon = cmd.icon;
      p.name = names[cmd.nick];
      if (p.team) {
        const { t, i } = teamOf(db2, p);
        t.members[i] = identity(p);
      }
      break;
    }
    case "protect": {
      insist(typeof cmd.open === "boolean" && typeof cmd.allowPrank === "boolean", "请确认攻防选项");
      p.open = cmd.open;
      p.allowPrank = cmd.allowPrank;
      if (!p.open || !p.allowPrank) p.prank = null;
      info.notice = p.open ? "已开放异步攻防" : "城堡已开启保护";
      break;
    }
    case "clearPrank":
      p.prank = null;
      break;
    case "block": {
      const o = peer(db2, cmd.target);
      insist(o.id !== p.id && typeof cmd.yes === "boolean", "请选择其他城主");
      p.blocked = p.blocked.filter((b) => b !== o.id);
      if (cmd.yes) {
        p.blocked.push(o.id);
        if (p.prank?.from === o.id) p.prank = null;
      }
      info.notice = cmd.yes ? "已屏蔽该城主" : "已解除屏蔽";
      break;
    }
    case "report": {
      const o = peer(db2, cmd.target);
      insist(o.id !== p.id && ruleLabels.includes(cmd.reason), "请选择反馈原因");
      const report = p.reports.find((a) => a.id === cmd.reportId && a.target.id === o.id);
      insist(report, "请从该玩家的战报提交反馈");
      if (!db2.flags.some((f) => f.by === p.id && f.report?.id === report.id)) {
        db2.flags.unshift({ owner: o.id, by: p.id, report, reason: cmd.reason, time: now });
        db2.flags.length = Math.min(150, db2.flags.length);
      }
      if (!p.blocked.includes(o.id)) p.blocked.push(o.id);
      if (p.prank?.from === o.id) p.prank = null;
      info.notice = "已屏蔽并在测试存档内保留反馈";
      break;
    }
    case "layout": {
      insist(cmd.version === p.version, "地图版本已变化，请重新进入建造");
      const err = validateBoard(cmd.board, p.unlocked);
      insist(!err, err);
      const fee = boardCost(cmd.board) - boardCost(p.board);
      insist(fee <= p.gold, "金币不足，到学院答几题吧");
      p.gold -= fee;
      p.board = cmd.board;
      p.version++;
      info.notice = "布局已保存" + (fee ? " · " + (fee < 0 ? "返还 " + -fee : "花费 " + fee) + " 金币" : "");
      break;
    }
    case "start": {
      insist(!p.raid, "先完成当前冒险");
      const npc = forts.find((f) => f.id === cmd.target);
      const dest = npc || peer(db2, cmd.target);
      if ("open" in dest) {
        insist(p.open && dest.open && pairOK(p, dest), "双方需要先开放攻防且未互相屏蔽");
      }
      p.raid = createRaid(p.id + "-" + p.serial + "-" + now, dest, now, "version" in dest ? dest.version : 1);
      if (npc && !p.medals.includes(npc.id)) p.raid.medalTile = npc.medal;
      break;
    }
    case "move":
      insist(p.raid, "当前没有出征");
      stepTo(p.raid, cmd.tile, cmd.cautious === true);
      break;
    case "pass":
      insist(p.raid, "当前没有出征");
      passTrap(p.raid, false);
      break;
    case "ask":
      openQuestion(db2, p, cmd, ctx);
      break;
    case "answer":
      info.verdict = respond(db2, p, cmd.question, cmd.choice, ctx);
      break;
    case "skip": {
      const q = p.quiz;
      insist(q, "没有正在作答的题目");
      if (q.purpose === "trap" || q.purpose === "scout" || q.purpose === "flag") {
        insist(p.raid, "没有正在进行的冒险");
        answerRaid(p.raid, q.purpose, false);
      }
      p.quiz = null;
      break;
    }
    case "finish":
      info.result = summary(p, db2, cmd.prank, now);
      break;
    case "drill": {
      insist(!p.raid, "请先结束攻城");
      const a = drill(p.board, ctx.seed, now);
      const report = {
        id: a.id + "-" + p.serial,
        direction: "drill",
        time: now,
        target: { id: "practice", name: a.name, icon: a.icon },
        stars: a.stars,
        board: p.board,
        events: a.events,
        version: p.version,
        delta: 0,
        prank: 0,
        note: a.end || "试防完成"
      };
      reportTo(p, report);
      info.report = report;
      break;
    }
    case "replay": {
      const r = p.reports.find((o) => o.id === cmd.id);
      insist(r, "没有找到这份战报");
      info.report = r;
      break;
    }
    case "read":
      p.notices = [];
      break;
    case "lookup":
      insist(typeof cmd.target === "string" && /^\d{6}$/.test(cmd.target), "请输入六位城主编号");
      find = cmd.target;
      break;
    case "createTeam":
      createTeam(db2, p, cmd.mode, cmd.bonus, ctx);
      break;
    case "joinTeam":
      joinTeam(db2, p, cmd.code, ctx);
      break;
    case "leaveTeam": {
      const { t, i } = teamOf(db2, p);
      if (t.done[i]) {
        p.team = null;
      } else abandon(db2, t, i);
      t.updated = now;
      break;
    }
    case "replace": {
      const { t } = teamOf(db2, p);
      const owner = t.members[cmd.seat];
      insist(Number.isInteger(cmd.seat) && owner && owner.id !== p.id && !t.done[cmd.seat], "只能替换未完成任务的队友");
      const mate = db2.players[owner.id];
      insist(now - mate.lastSeen >= replaceAfter, "队友可主动让位，离线 7 天后也可替补");
      abandon(db2, t, cmd.seat);
      t.updated = now;
      notify(mate, "你离开了过久，队伍已腾出位置");
      break;
    }
    case "closeTeam":
      p.lastTeam = null;
      break;
    default:
      throw Error("未知操作");
  }
  if (!["sync", "replay", "lookup"].includes(cmd.k)) p.serial++;
  return { ...snapshot(db2, p, find), ...info };
}

// node_modules/.pnpm/qrcode-generator@2.0.4/node_modules/qrcode-generator/dist/qrcode.mjs
var qrcode = function(typeNumber, errorCorrectionLevel) {
  const PAD0 = 236;
  const PAD1 = 17;
  let _typeNumber = typeNumber;
  const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
  let _modules = null;
  let _moduleCount = 0;
  let _dataCache = null;
  const _dataList = [];
  const _this = {};
  const makeImpl = function(test, maskPattern) {
    _moduleCount = _typeNumber * 4 + 17;
    _modules = (function(moduleCount) {
      const modules = new Array(moduleCount);
      for (let row = 0; row < moduleCount; row += 1) {
        modules[row] = new Array(moduleCount);
        for (let col = 0; col < moduleCount; col += 1) {
          modules[row][col] = null;
        }
      }
      return modules;
    })(_moduleCount);
    setupPositionProbePattern(0, 0);
    setupPositionProbePattern(_moduleCount - 7, 0);
    setupPositionProbePattern(0, _moduleCount - 7);
    setupPositionAdjustPattern();
    setupTimingPattern();
    setupTypeInfo(test, maskPattern);
    if (_typeNumber >= 7) {
      setupTypeNumber(test);
    }
    if (_dataCache == null) {
      _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
    }
    mapData(_dataCache, maskPattern);
  };
  const setupPositionProbePattern = function(row, col) {
    for (let r = -1; r <= 7; r += 1) {
      if (row + r <= -1 || _moduleCount <= row + r) continue;
      for (let c = -1; c <= 7; c += 1) {
        if (col + c <= -1 || _moduleCount <= col + c) continue;
        if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
          _modules[row + r][col + c] = true;
        } else {
          _modules[row + r][col + c] = false;
        }
      }
    }
  };
  const getBestMaskPattern = function() {
    let minLostPoint = 0;
    let pattern = 0;
    for (let i = 0; i < 8; i += 1) {
      makeImpl(true, i);
      const lostPoint = QRUtil.getLostPoint(_this);
      if (i == 0 || minLostPoint > lostPoint) {
        minLostPoint = lostPoint;
        pattern = i;
      }
    }
    return pattern;
  };
  const setupTimingPattern = function() {
    for (let r = 8; r < _moduleCount - 8; r += 1) {
      if (_modules[r][6] != null) {
        continue;
      }
      _modules[r][6] = r % 2 == 0;
    }
    for (let c = 8; c < _moduleCount - 8; c += 1) {
      if (_modules[6][c] != null) {
        continue;
      }
      _modules[6][c] = c % 2 == 0;
    }
  };
  const setupPositionAdjustPattern = function() {
    const pos = QRUtil.getPatternPosition(_typeNumber);
    for (let i = 0; i < pos.length; i += 1) {
      for (let j = 0; j < pos.length; j += 1) {
        const row = pos[i];
        const col = pos[j];
        if (_modules[row][col] != null) {
          continue;
        }
        for (let r = -2; r <= 2; r += 1) {
          for (let c = -2; c <= 2; c += 1) {
            if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
              _modules[row + r][col + c] = true;
            } else {
              _modules[row + r][col + c] = false;
            }
          }
        }
      }
    }
  };
  const setupTypeNumber = function(test) {
    const bits = QRUtil.getBCHTypeNumber(_typeNumber);
    for (let i = 0; i < 18; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
    }
    for (let i = 0; i < 18; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
    }
  };
  const setupTypeInfo = function(test, maskPattern) {
    const data2 = _errorCorrectionLevel << 3 | maskPattern;
    const bits = QRUtil.getBCHTypeInfo(data2);
    for (let i = 0; i < 15; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      if (i < 6) {
        _modules[i][8] = mod;
      } else if (i < 8) {
        _modules[i + 1][8] = mod;
      } else {
        _modules[_moduleCount - 15 + i][8] = mod;
      }
    }
    for (let i = 0; i < 15; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      if (i < 8) {
        _modules[8][_moduleCount - i - 1] = mod;
      } else if (i < 9) {
        _modules[8][15 - i - 1 + 1] = mod;
      } else {
        _modules[8][15 - i - 1] = mod;
      }
    }
    _modules[_moduleCount - 8][8] = !test;
  };
  const mapData = function(data2, maskPattern) {
    let inc = -1;
    let row = _moduleCount - 1;
    let bitIndex = 7;
    let byteIndex = 0;
    const maskFunc = QRUtil.getMaskFunction(maskPattern);
    for (let col = _moduleCount - 1; col > 0; col -= 2) {
      if (col == 6) col -= 1;
      while (true) {
        for (let c = 0; c < 2; c += 1) {
          if (_modules[row][col - c] == null) {
            let dark = false;
            if (byteIndex < data2.length) {
              dark = (data2[byteIndex] >>> bitIndex & 1) == 1;
            }
            const mask2 = maskFunc(row, col - c);
            if (mask2) {
              dark = !dark;
            }
            _modules[row][col - c] = dark;
            bitIndex -= 1;
            if (bitIndex == -1) {
              byteIndex += 1;
              bitIndex = 7;
            }
          }
        }
        row += inc;
        if (row < 0 || _moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }
  };
  const createBytes = function(buffer, rsBlocks) {
    let offset = 0;
    let maxDcCount = 0;
    let maxEcCount = 0;
    const dcdata = new Array(rsBlocks.length);
    const ecdata = new Array(rsBlocks.length);
    for (let r = 0; r < rsBlocks.length; r += 1) {
      const dcCount = rsBlocks[r].dataCount;
      const ecCount = rsBlocks[r].totalCount - dcCount;
      maxDcCount = Math.max(maxDcCount, dcCount);
      maxEcCount = Math.max(maxEcCount, ecCount);
      dcdata[r] = new Array(dcCount);
      for (let i = 0; i < dcdata[r].length; i += 1) {
        dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
      }
      offset += dcCount;
      const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
      const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
      const modPoly = rawPoly.mod(rsPoly);
      ecdata[r] = new Array(rsPoly.getLength() - 1);
      for (let i = 0; i < ecdata[r].length; i += 1) {
        const modIndex = i + modPoly.getLength() - ecdata[r].length;
        ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
      }
    }
    let totalCodeCount = 0;
    for (let i = 0; i < rsBlocks.length; i += 1) {
      totalCodeCount += rsBlocks[i].totalCount;
    }
    const data2 = new Array(totalCodeCount);
    let index = 0;
    for (let i = 0; i < maxDcCount; i += 1) {
      for (let r = 0; r < rsBlocks.length; r += 1) {
        if (i < dcdata[r].length) {
          data2[index] = dcdata[r][i];
          index += 1;
        }
      }
    }
    for (let i = 0; i < maxEcCount; i += 1) {
      for (let r = 0; r < rsBlocks.length; r += 1) {
        if (i < ecdata[r].length) {
          data2[index] = ecdata[r][i];
          index += 1;
        }
      }
    }
    return data2;
  };
  const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
    const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
    const buffer = qrBitBuffer();
    for (let i = 0; i < dataList.length; i += 1) {
      const data2 = dataList[i];
      buffer.put(data2.getMode(), 4);
      buffer.put(data2.getLength(), QRUtil.getLengthInBits(data2.getMode(), typeNumber2));
      data2.write(buffer);
    }
    let totalDataCount = 0;
    for (let i = 0; i < rsBlocks.length; i += 1) {
      totalDataCount += rsBlocks[i].dataCount;
    }
    if (buffer.getLengthInBits() > totalDataCount * 8) {
      throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
    }
    if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
      buffer.put(0, 4);
    }
    while (buffer.getLengthInBits() % 8 != 0) {
      buffer.putBit(false);
    }
    while (true) {
      if (buffer.getLengthInBits() >= totalDataCount * 8) {
        break;
      }
      buffer.put(PAD0, 8);
      if (buffer.getLengthInBits() >= totalDataCount * 8) {
        break;
      }
      buffer.put(PAD1, 8);
    }
    return createBytes(buffer, rsBlocks);
  };
  _this.addData = function(data2, mode) {
    mode = mode || "Byte";
    let newData = null;
    switch (mode) {
      case "Numeric":
        newData = qrNumber(data2);
        break;
      case "Alphanumeric":
        newData = qrAlphaNum(data2);
        break;
      case "Byte":
        newData = qr8BitByte(data2);
        break;
      case "Kanji":
        newData = qrKanji(data2);
        break;
      default:
        throw "mode:" + mode;
    }
    _dataList.push(newData);
    _dataCache = null;
  };
  _this.isDark = function(row, col) {
    if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
      throw row + "," + col;
    }
    return _modules[row][col];
  };
  _this.getModuleCount = function() {
    return _moduleCount;
  };
  _this.make = function() {
    if (_typeNumber < 1) {
      let typeNumber2 = 1;
      for (; typeNumber2 < 40; typeNumber2++) {
        const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
        const buffer = qrBitBuffer();
        for (let i = 0; i < _dataList.length; i++) {
          const data2 = _dataList[i];
          buffer.put(data2.getMode(), 4);
          buffer.put(data2.getLength(), QRUtil.getLengthInBits(data2.getMode(), typeNumber2));
          data2.write(buffer);
        }
        let totalDataCount = 0;
        for (let i = 0; i < rsBlocks.length; i++) {
          totalDataCount += rsBlocks[i].dataCount;
        }
        if (buffer.getLengthInBits() <= totalDataCount * 8) {
          break;
        }
      }
      _typeNumber = typeNumber2;
    }
    makeImpl(false, getBestMaskPattern());
  };
  _this.createTableTag = function(cellSize, margin) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    let qrHtml = "";
    qrHtml += '<table style="';
    qrHtml += " border-width: 0px; border-style: none;";
    qrHtml += " border-collapse: collapse;";
    qrHtml += " padding: 0px; margin: " + margin + "px;";
    qrHtml += '">';
    qrHtml += "<tbody>";
    for (let r = 0; r < _this.getModuleCount(); r += 1) {
      qrHtml += "<tr>";
      for (let c = 0; c < _this.getModuleCount(); c += 1) {
        qrHtml += '<td style="';
        qrHtml += " border-width: 0px; border-style: none;";
        qrHtml += " border-collapse: collapse;";
        qrHtml += " padding: 0px; margin: 0px;";
        qrHtml += " width: " + cellSize + "px;";
        qrHtml += " height: " + cellSize + "px;";
        qrHtml += " background-color: ";
        qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
        qrHtml += ";";
        qrHtml += '"/>';
      }
      qrHtml += "</tr>";
    }
    qrHtml += "</tbody>";
    qrHtml += "</table>";
    return qrHtml;
  };
  _this.createSvgTag = function(cellSize, margin, alt, title) {
    let opts = {};
    if (typeof arguments[0] == "object") {
      opts = arguments[0];
      cellSize = opts.cellSize;
      margin = opts.margin;
      alt = opts.alt;
      title = opts.title;
    }
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    alt = typeof alt === "string" ? { text: alt } : alt || {};
    alt.text = alt.text || null;
    alt.id = alt.text ? alt.id || "qrcode-description" : null;
    title = typeof title === "string" ? { text: title } : title || {};
    title.text = title.text || null;
    title.id = title.text ? title.id || "qrcode-title" : null;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    let c, mc, r, mr, qrSvg = "", rect;
    rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
    qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
    qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
    qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
    qrSvg += ' preserveAspectRatio="xMinYMin meet"';
    qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
    qrSvg += ">";
    qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
    qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
    qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
    qrSvg += '<path d="';
    for (r = 0; r < _this.getModuleCount(); r += 1) {
      mr = r * cellSize + margin;
      for (c = 0; c < _this.getModuleCount(); c += 1) {
        if (_this.isDark(r, c)) {
          mc = c * cellSize + margin;
          qrSvg += "M" + mc + "," + mr + rect;
        }
      }
    }
    qrSvg += '" stroke="transparent" fill="black"/>';
    qrSvg += "</svg>";
    return qrSvg;
  };
  _this.createDataURL = function(cellSize, margin) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    return createDataURL(size, size, function(x, y) {
      if (min <= x && x < max && min <= y && y < max) {
        const c = Math.floor((x - min) / cellSize);
        const r = Math.floor((y - min) / cellSize);
        return _this.isDark(r, c) ? 0 : 1;
      } else {
        return 1;
      }
    });
  };
  _this.createImgTag = function(cellSize, margin, alt) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    let img = "";
    img += "<img";
    img += ' src="';
    img += _this.createDataURL(cellSize, margin);
    img += '"';
    img += ' width="';
    img += size;
    img += '"';
    img += ' height="';
    img += size;
    img += '"';
    if (alt) {
      img += ' alt="';
      img += escapeXml(alt);
      img += '"';
    }
    img += "/>";
    return img;
  };
  const escapeXml = function(s) {
    let escaped = "";
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charAt(i);
      switch (c) {
        case "<":
          escaped += "&lt;";
          break;
        case ">":
          escaped += "&gt;";
          break;
        case "&":
          escaped += "&amp;";
          break;
        case '"':
          escaped += "&quot;";
          break;
        default:
          escaped += c;
          break;
      }
    }
    return escaped;
  };
  const _createHalfASCII = function(margin) {
    const cellSize = 1;
    margin = typeof margin == "undefined" ? cellSize * 2 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    let y, x, r1, r2, p;
    const blocks = {
      "██": "█",
      "█ ": "▀",
      " █": "▄",
      "  ": " "
    };
    const blocksLastLineNoMargin = {
      "██": "▀",
      "█ ": "▀",
      " █": " ",
      "  ": " "
    };
    let ascii = "";
    for (y = 0; y < size; y += 2) {
      r1 = Math.floor((y - min) / cellSize);
      r2 = Math.floor((y + 1 - min) / cellSize);
      for (x = 0; x < size; x += 1) {
        p = "█";
        if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
          p = " ";
        }
        if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
          p += " ";
        } else {
          p += "█";
        }
        ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
      }
      ascii += "\n";
    }
    if (size % 2 && margin > 0) {
      return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("▀");
    }
    return ascii.substring(0, ascii.length - 1);
  };
  _this.createASCII = function(cellSize, margin) {
    cellSize = cellSize || 1;
    if (cellSize < 2) {
      return _createHalfASCII(margin);
    }
    cellSize -= 1;
    margin = typeof margin == "undefined" ? cellSize * 2 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    let y, x, r, p;
    const white = Array(cellSize + 1).join("██");
    const black = Array(cellSize + 1).join("  ");
    let ascii = "";
    let line = "";
    for (y = 0; y < size; y += 1) {
      r = Math.floor((y - min) / cellSize);
      line = "";
      for (x = 0; x < size; x += 1) {
        p = 1;
        if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
          p = 0;
        }
        line += p ? white : black;
      }
      for (r = 0; r < cellSize; r += 1) {
        ascii += line + "\n";
      }
    }
    return ascii.substring(0, ascii.length - 1);
  };
  _this.renderTo2dContext = function(context, cellSize) {
    cellSize = cellSize || 2;
    const length = _this.getModuleCount();
    for (let row = 0; row < length; row++) {
      for (let col = 0; col < length; col++) {
        context.fillStyle = _this.isDark(row, col) ? "black" : "white";
        context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
      }
    }
  };
  return _this;
};
qrcode.stringToBytes = function(s) {
  const bytes = [];
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    bytes.push(c & 255);
  }
  return bytes;
};
qrcode.createStringToBytes = function(unicodeData, numChars) {
  const unicodeMap = (function() {
    const bin = base64DecodeInputStream(unicodeData);
    const read = function() {
      const b = bin.read();
      if (b == -1) throw "eof";
      return b;
    };
    let count = 0;
    const unicodeMap2 = {};
    while (true) {
      const b0 = bin.read();
      if (b0 == -1) break;
      const b1 = read();
      const b2 = read();
      const b3 = read();
      const k = String.fromCharCode(b0 << 8 | b1);
      const v = b2 << 8 | b3;
      unicodeMap2[k] = v;
      count += 1;
    }
    if (count != numChars) {
      throw count + " != " + numChars;
    }
    return unicodeMap2;
  })();
  const unknownChar = "?".charCodeAt(0);
  return function(s) {
    const bytes = [];
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charCodeAt(i);
      if (c < 128) {
        bytes.push(c);
      } else {
        const b = unicodeMap[s.charAt(i)];
        if (typeof b == "number") {
          if ((b & 255) == b) {
            bytes.push(b);
          } else {
            bytes.push(b >>> 8);
            bytes.push(b & 255);
          }
        } else {
          bytes.push(unknownChar);
        }
      }
    }
    return bytes;
  };
};
var QRMode = {
  MODE_NUMBER: 1 << 0,
  MODE_ALPHA_NUM: 1 << 1,
  MODE_8BIT_BYTE: 1 << 2,
  MODE_KANJI: 1 << 3
};
var QRErrorCorrectionLevel = {
  L: 1,
  M: 0,
  Q: 3,
  H: 2
};
var QRMaskPattern = {
  PATTERN000: 0,
  PATTERN001: 1,
  PATTERN010: 2,
  PATTERN011: 3,
  PATTERN100: 4,
  PATTERN101: 5,
  PATTERN110: 6,
  PATTERN111: 7
};
var QRUtil = (function() {
  const PATTERN_POSITION_TABLE = [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70],
    [6, 26, 50, 74],
    [6, 30, 54, 78],
    [6, 30, 56, 82],
    [6, 30, 58, 86],
    [6, 34, 62, 90],
    [6, 28, 50, 72, 94],
    [6, 26, 50, 74, 98],
    [6, 30, 54, 78, 102],
    [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110],
    [6, 30, 58, 86, 114],
    [6, 34, 62, 90, 118],
    [6, 26, 50, 74, 98, 122],
    [6, 30, 54, 78, 102, 126],
    [6, 26, 52, 78, 104, 130],
    [6, 30, 56, 82, 108, 134],
    [6, 34, 60, 86, 112, 138],
    [6, 30, 58, 86, 114, 142],
    [6, 34, 62, 90, 118, 146],
    [6, 30, 54, 78, 102, 126, 150],
    [6, 24, 50, 76, 102, 128, 154],
    [6, 28, 54, 80, 106, 132, 158],
    [6, 32, 58, 84, 110, 136, 162],
    [6, 26, 54, 82, 110, 138, 166],
    [6, 30, 58, 86, 114, 142, 170]
  ];
  const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
  const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
  const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
  const _this = {};
  const getBCHDigit = function(data2) {
    let digit = 0;
    while (data2 != 0) {
      digit += 1;
      data2 >>>= 1;
    }
    return digit;
  };
  _this.getBCHTypeInfo = function(data2) {
    let d = data2 << 10;
    while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
      d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
    }
    return (data2 << 10 | d) ^ G15_MASK;
  };
  _this.getBCHTypeNumber = function(data2) {
    let d = data2 << 12;
    while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
      d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
    }
    return data2 << 12 | d;
  };
  _this.getPatternPosition = function(typeNumber) {
    return PATTERN_POSITION_TABLE[typeNumber - 1];
  };
  _this.getMaskFunction = function(maskPattern) {
    switch (maskPattern) {
      case QRMaskPattern.PATTERN000:
        return function(i, j) {
          return (i + j) % 2 == 0;
        };
      case QRMaskPattern.PATTERN001:
        return function(i, j) {
          return i % 2 == 0;
        };
      case QRMaskPattern.PATTERN010:
        return function(i, j) {
          return j % 3 == 0;
        };
      case QRMaskPattern.PATTERN011:
        return function(i, j) {
          return (i + j) % 3 == 0;
        };
      case QRMaskPattern.PATTERN100:
        return function(i, j) {
          return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
        };
      case QRMaskPattern.PATTERN101:
        return function(i, j) {
          return i * j % 2 + i * j % 3 == 0;
        };
      case QRMaskPattern.PATTERN110:
        return function(i, j) {
          return (i * j % 2 + i * j % 3) % 2 == 0;
        };
      case QRMaskPattern.PATTERN111:
        return function(i, j) {
          return (i * j % 3 + (i + j) % 2) % 2 == 0;
        };
      default:
        throw "bad maskPattern:" + maskPattern;
    }
  };
  _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
    let a = qrPolynomial([1], 0);
    for (let i = 0; i < errorCorrectLength; i += 1) {
      a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
    }
    return a;
  };
  _this.getLengthInBits = function(mode, type) {
    if (1 <= type && type < 10) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 10;
        case QRMode.MODE_ALPHA_NUM:
          return 9;
        case QRMode.MODE_8BIT_BYTE:
          return 8;
        case QRMode.MODE_KANJI:
          return 8;
        default:
          throw "mode:" + mode;
      }
    } else if (type < 27) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 12;
        case QRMode.MODE_ALPHA_NUM:
          return 11;
        case QRMode.MODE_8BIT_BYTE:
          return 16;
        case QRMode.MODE_KANJI:
          return 10;
        default:
          throw "mode:" + mode;
      }
    } else if (type < 41) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 14;
        case QRMode.MODE_ALPHA_NUM:
          return 13;
        case QRMode.MODE_8BIT_BYTE:
          return 16;
        case QRMode.MODE_KANJI:
          return 12;
        default:
          throw "mode:" + mode;
      }
    } else {
      throw "type:" + type;
    }
  };
  _this.getLostPoint = function(qrcode2) {
    const moduleCount = qrcode2.getModuleCount();
    let lostPoint = 0;
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        let sameCount = 0;
        const dark = qrcode2.isDark(row, col);
        for (let r = -1; r <= 1; r += 1) {
          if (row + r < 0 || moduleCount <= row + r) {
            continue;
          }
          for (let c = -1; c <= 1; c += 1) {
            if (col + c < 0 || moduleCount <= col + c) {
              continue;
            }
            if (r == 0 && c == 0) {
              continue;
            }
            if (dark == qrcode2.isDark(row + r, col + c)) {
              sameCount += 1;
            }
          }
        }
        if (sameCount > 5) {
          lostPoint += 3 + sameCount - 5;
        }
      }
    }
    ;
    for (let row = 0; row < moduleCount - 1; row += 1) {
      for (let col = 0; col < moduleCount - 1; col += 1) {
        let count = 0;
        if (qrcode2.isDark(row, col)) count += 1;
        if (qrcode2.isDark(row + 1, col)) count += 1;
        if (qrcode2.isDark(row, col + 1)) count += 1;
        if (qrcode2.isDark(row + 1, col + 1)) count += 1;
        if (count == 0 || count == 4) {
          lostPoint += 3;
        }
      }
    }
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount - 6; col += 1) {
        if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
          lostPoint += 40;
        }
      }
    }
    for (let col = 0; col < moduleCount; col += 1) {
      for (let row = 0; row < moduleCount - 6; row += 1) {
        if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
          lostPoint += 40;
        }
      }
    }
    let darkCount = 0;
    for (let col = 0; col < moduleCount; col += 1) {
      for (let row = 0; row < moduleCount; row += 1) {
        if (qrcode2.isDark(row, col)) {
          darkCount += 1;
        }
      }
    }
    const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
    lostPoint += ratio * 10;
    return lostPoint;
  };
  return _this;
})();
var QRMath = (function() {
  const EXP_TABLE = new Array(256);
  const LOG_TABLE = new Array(256);
  for (let i = 0; i < 8; i += 1) {
    EXP_TABLE[i] = 1 << i;
  }
  for (let i = 8; i < 256; i += 1) {
    EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
  }
  for (let i = 0; i < 255; i += 1) {
    LOG_TABLE[EXP_TABLE[i]] = i;
  }
  const _this = {};
  _this.glog = function(n) {
    if (n < 1) {
      throw "glog(" + n + ")";
    }
    return LOG_TABLE[n];
  };
  _this.gexp = function(n) {
    while (n < 0) {
      n += 255;
    }
    while (n >= 256) {
      n -= 255;
    }
    return EXP_TABLE[n];
  };
  return _this;
})();
var qrPolynomial = function(num, shift) {
  if (typeof num.length == "undefined") {
    throw num.length + "/" + shift;
  }
  const _num = (function() {
    let offset = 0;
    while (offset < num.length && num[offset] == 0) {
      offset += 1;
    }
    const _num2 = new Array(num.length - offset + shift);
    for (let i = 0; i < num.length - offset; i += 1) {
      _num2[i] = num[i + offset];
    }
    return _num2;
  })();
  const _this = {};
  _this.getAt = function(index) {
    return _num[index];
  };
  _this.getLength = function() {
    return _num.length;
  };
  _this.multiply = function(e) {
    const num2 = new Array(_this.getLength() + e.getLength() - 1);
    for (let i = 0; i < _this.getLength(); i += 1) {
      for (let j = 0; j < e.getLength(); j += 1) {
        num2[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
      }
    }
    return qrPolynomial(num2, 0);
  };
  _this.mod = function(e) {
    if (_this.getLength() - e.getLength() < 0) {
      return _this;
    }
    const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
    const num2 = new Array(_this.getLength());
    for (let i = 0; i < _this.getLength(); i += 1) {
      num2[i] = _this.getAt(i);
    }
    for (let i = 0; i < e.getLength(); i += 1) {
      num2[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
    }
    return qrPolynomial(num2, 0).mod(e);
  };
  return _this;
};
var QRRSBlock = (function() {
  const RS_BLOCK_TABLE = [
    // L
    // M
    // Q
    // H
    // 1
    [1, 26, 19],
    [1, 26, 16],
    [1, 26, 13],
    [1, 26, 9],
    // 2
    [1, 44, 34],
    [1, 44, 28],
    [1, 44, 22],
    [1, 44, 16],
    // 3
    [1, 70, 55],
    [1, 70, 44],
    [2, 35, 17],
    [2, 35, 13],
    // 4
    [1, 100, 80],
    [2, 50, 32],
    [2, 50, 24],
    [4, 25, 9],
    // 5
    [1, 134, 108],
    [2, 67, 43],
    [2, 33, 15, 2, 34, 16],
    [2, 33, 11, 2, 34, 12],
    // 6
    [2, 86, 68],
    [4, 43, 27],
    [4, 43, 19],
    [4, 43, 15],
    // 7
    [2, 98, 78],
    [4, 49, 31],
    [2, 32, 14, 4, 33, 15],
    [4, 39, 13, 1, 40, 14],
    // 8
    [2, 121, 97],
    [2, 60, 38, 2, 61, 39],
    [4, 40, 18, 2, 41, 19],
    [4, 40, 14, 2, 41, 15],
    // 9
    [2, 146, 116],
    [3, 58, 36, 2, 59, 37],
    [4, 36, 16, 4, 37, 17],
    [4, 36, 12, 4, 37, 13],
    // 10
    [2, 86, 68, 2, 87, 69],
    [4, 69, 43, 1, 70, 44],
    [6, 43, 19, 2, 44, 20],
    [6, 43, 15, 2, 44, 16],
    // 11
    [4, 101, 81],
    [1, 80, 50, 4, 81, 51],
    [4, 50, 22, 4, 51, 23],
    [3, 36, 12, 8, 37, 13],
    // 12
    [2, 116, 92, 2, 117, 93],
    [6, 58, 36, 2, 59, 37],
    [4, 46, 20, 6, 47, 21],
    [7, 42, 14, 4, 43, 15],
    // 13
    [4, 133, 107],
    [8, 59, 37, 1, 60, 38],
    [8, 44, 20, 4, 45, 21],
    [12, 33, 11, 4, 34, 12],
    // 14
    [3, 145, 115, 1, 146, 116],
    [4, 64, 40, 5, 65, 41],
    [11, 36, 16, 5, 37, 17],
    [11, 36, 12, 5, 37, 13],
    // 15
    [5, 109, 87, 1, 110, 88],
    [5, 65, 41, 5, 66, 42],
    [5, 54, 24, 7, 55, 25],
    [11, 36, 12, 7, 37, 13],
    // 16
    [5, 122, 98, 1, 123, 99],
    [7, 73, 45, 3, 74, 46],
    [15, 43, 19, 2, 44, 20],
    [3, 45, 15, 13, 46, 16],
    // 17
    [1, 135, 107, 5, 136, 108],
    [10, 74, 46, 1, 75, 47],
    [1, 50, 22, 15, 51, 23],
    [2, 42, 14, 17, 43, 15],
    // 18
    [5, 150, 120, 1, 151, 121],
    [9, 69, 43, 4, 70, 44],
    [17, 50, 22, 1, 51, 23],
    [2, 42, 14, 19, 43, 15],
    // 19
    [3, 141, 113, 4, 142, 114],
    [3, 70, 44, 11, 71, 45],
    [17, 47, 21, 4, 48, 22],
    [9, 39, 13, 16, 40, 14],
    // 20
    [3, 135, 107, 5, 136, 108],
    [3, 67, 41, 13, 68, 42],
    [15, 54, 24, 5, 55, 25],
    [15, 43, 15, 10, 44, 16],
    // 21
    [4, 144, 116, 4, 145, 117],
    [17, 68, 42],
    [17, 50, 22, 6, 51, 23],
    [19, 46, 16, 6, 47, 17],
    // 22
    [2, 139, 111, 7, 140, 112],
    [17, 74, 46],
    [7, 54, 24, 16, 55, 25],
    [34, 37, 13],
    // 23
    [4, 151, 121, 5, 152, 122],
    [4, 75, 47, 14, 76, 48],
    [11, 54, 24, 14, 55, 25],
    [16, 45, 15, 14, 46, 16],
    // 24
    [6, 147, 117, 4, 148, 118],
    [6, 73, 45, 14, 74, 46],
    [11, 54, 24, 16, 55, 25],
    [30, 46, 16, 2, 47, 17],
    // 25
    [8, 132, 106, 4, 133, 107],
    [8, 75, 47, 13, 76, 48],
    [7, 54, 24, 22, 55, 25],
    [22, 45, 15, 13, 46, 16],
    // 26
    [10, 142, 114, 2, 143, 115],
    [19, 74, 46, 4, 75, 47],
    [28, 50, 22, 6, 51, 23],
    [33, 46, 16, 4, 47, 17],
    // 27
    [8, 152, 122, 4, 153, 123],
    [22, 73, 45, 3, 74, 46],
    [8, 53, 23, 26, 54, 24],
    [12, 45, 15, 28, 46, 16],
    // 28
    [3, 147, 117, 10, 148, 118],
    [3, 73, 45, 23, 74, 46],
    [4, 54, 24, 31, 55, 25],
    [11, 45, 15, 31, 46, 16],
    // 29
    [7, 146, 116, 7, 147, 117],
    [21, 73, 45, 7, 74, 46],
    [1, 53, 23, 37, 54, 24],
    [19, 45, 15, 26, 46, 16],
    // 30
    [5, 145, 115, 10, 146, 116],
    [19, 75, 47, 10, 76, 48],
    [15, 54, 24, 25, 55, 25],
    [23, 45, 15, 25, 46, 16],
    // 31
    [13, 145, 115, 3, 146, 116],
    [2, 74, 46, 29, 75, 47],
    [42, 54, 24, 1, 55, 25],
    [23, 45, 15, 28, 46, 16],
    // 32
    [17, 145, 115],
    [10, 74, 46, 23, 75, 47],
    [10, 54, 24, 35, 55, 25],
    [19, 45, 15, 35, 46, 16],
    // 33
    [17, 145, 115, 1, 146, 116],
    [14, 74, 46, 21, 75, 47],
    [29, 54, 24, 19, 55, 25],
    [11, 45, 15, 46, 46, 16],
    // 34
    [13, 145, 115, 6, 146, 116],
    [14, 74, 46, 23, 75, 47],
    [44, 54, 24, 7, 55, 25],
    [59, 46, 16, 1, 47, 17],
    // 35
    [12, 151, 121, 7, 152, 122],
    [12, 75, 47, 26, 76, 48],
    [39, 54, 24, 14, 55, 25],
    [22, 45, 15, 41, 46, 16],
    // 36
    [6, 151, 121, 14, 152, 122],
    [6, 75, 47, 34, 76, 48],
    [46, 54, 24, 10, 55, 25],
    [2, 45, 15, 64, 46, 16],
    // 37
    [17, 152, 122, 4, 153, 123],
    [29, 74, 46, 14, 75, 47],
    [49, 54, 24, 10, 55, 25],
    [24, 45, 15, 46, 46, 16],
    // 38
    [4, 152, 122, 18, 153, 123],
    [13, 74, 46, 32, 75, 47],
    [48, 54, 24, 14, 55, 25],
    [42, 45, 15, 32, 46, 16],
    // 39
    [20, 147, 117, 4, 148, 118],
    [40, 75, 47, 7, 76, 48],
    [43, 54, 24, 22, 55, 25],
    [10, 45, 15, 67, 46, 16],
    // 40
    [19, 148, 118, 6, 149, 119],
    [18, 75, 47, 31, 76, 48],
    [34, 54, 24, 34, 55, 25],
    [20, 45, 15, 61, 46, 16]
  ];
  const qrRSBlock = function(totalCount, dataCount) {
    const _this2 = {};
    _this2.totalCount = totalCount;
    _this2.dataCount = dataCount;
    return _this2;
  };
  const _this = {};
  const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
    switch (errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default:
        return void 0;
    }
  };
  _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
    const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
    if (typeof rsBlock == "undefined") {
      throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
    }
    const length = rsBlock.length / 3;
    const list = [];
    for (let i = 0; i < length; i += 1) {
      const count = rsBlock[i * 3 + 0];
      const totalCount = rsBlock[i * 3 + 1];
      const dataCount = rsBlock[i * 3 + 2];
      for (let j = 0; j < count; j += 1) {
        list.push(qrRSBlock(totalCount, dataCount));
      }
    }
    return list;
  };
  return _this;
})();
var qrBitBuffer = function() {
  const _buffer = [];
  let _length = 0;
  const _this = {};
  _this.getBuffer = function() {
    return _buffer;
  };
  _this.getAt = function(index) {
    const bufIndex = Math.floor(index / 8);
    return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
  };
  _this.put = function(num, length) {
    for (let i = 0; i < length; i += 1) {
      _this.putBit((num >>> length - i - 1 & 1) == 1);
    }
  };
  _this.getLengthInBits = function() {
    return _length;
  };
  _this.putBit = function(bit) {
    const bufIndex = Math.floor(_length / 8);
    if (_buffer.length <= bufIndex) {
      _buffer.push(0);
    }
    if (bit) {
      _buffer[bufIndex] |= 128 >>> _length % 8;
    }
    _length += 1;
  };
  return _this;
};
var qrNumber = function(data2) {
  const _mode = QRMode.MODE_NUMBER;
  const _data = data2;
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _data.length;
  };
  _this.write = function(buffer) {
    const data3 = _data;
    let i = 0;
    while (i + 2 < data3.length) {
      buffer.put(strToNum(data3.substring(i, i + 3)), 10);
      i += 3;
    }
    if (i < data3.length) {
      if (data3.length - i == 1) {
        buffer.put(strToNum(data3.substring(i, i + 1)), 4);
      } else if (data3.length - i == 2) {
        buffer.put(strToNum(data3.substring(i, i + 2)), 7);
      }
    }
  };
  const strToNum = function(s) {
    let num = 0;
    for (let i = 0; i < s.length; i += 1) {
      num = num * 10 + chatToNum(s.charAt(i));
    }
    return num;
  };
  const chatToNum = function(c) {
    if ("0" <= c && c <= "9") {
      return c.charCodeAt(0) - "0".charCodeAt(0);
    }
    throw "illegal char :" + c;
  };
  return _this;
};
var qrAlphaNum = function(data2) {
  const _mode = QRMode.MODE_ALPHA_NUM;
  const _data = data2;
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _data.length;
  };
  _this.write = function(buffer) {
    const s = _data;
    let i = 0;
    while (i + 1 < s.length) {
      buffer.put(
        getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
        11
      );
      i += 2;
    }
    if (i < s.length) {
      buffer.put(getCode(s.charAt(i)), 6);
    }
  };
  const getCode = function(c) {
    if ("0" <= c && c <= "9") {
      return c.charCodeAt(0) - "0".charCodeAt(0);
    } else if ("A" <= c && c <= "Z") {
      return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
    } else {
      switch (c) {
        case " ":
          return 36;
        case "$":
          return 37;
        case "%":
          return 38;
        case "*":
          return 39;
        case "+":
          return 40;
        case "-":
          return 41;
        case ".":
          return 42;
        case "/":
          return 43;
        case ":":
          return 44;
        default:
          throw "illegal char :" + c;
      }
    }
  };
  return _this;
};
var qr8BitByte = function(data2) {
  const _mode = QRMode.MODE_8BIT_BYTE;
  const _data = data2;
  const _bytes = qrcode.stringToBytes(data2);
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _bytes.length;
  };
  _this.write = function(buffer) {
    for (let i = 0; i < _bytes.length; i += 1) {
      buffer.put(_bytes[i], 8);
    }
  };
  return _this;
};
var qrKanji = function(data2) {
  const _mode = QRMode.MODE_KANJI;
  const _data = data2;
  const stringToBytes2 = qrcode.stringToBytes;
  !(function(c, code) {
    const test = stringToBytes2(c);
    if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
      throw "sjis not supported.";
    }
  })("友", 38726);
  const _bytes = stringToBytes2(data2);
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return ~~(_bytes.length / 2);
  };
  _this.write = function(buffer) {
    const data3 = _bytes;
    let i = 0;
    while (i + 1 < data3.length) {
      let c = (255 & data3[i]) << 8 | 255 & data3[i + 1];
      if (33088 <= c && c <= 40956) {
        c -= 33088;
      } else if (57408 <= c && c <= 60351) {
        c -= 49472;
      } else {
        throw "illegal char at " + (i + 1) + "/" + c;
      }
      c = (c >>> 8 & 255) * 192 + (c & 255);
      buffer.put(c, 13);
      i += 2;
    }
    if (i < data3.length) {
      throw "illegal char at " + (i + 1);
    }
  };
  return _this;
};
var byteArrayOutputStream = function() {
  const _bytes = [];
  const _this = {};
  _this.writeByte = function(b) {
    _bytes.push(b & 255);
  };
  _this.writeShort = function(i) {
    _this.writeByte(i);
    _this.writeByte(i >>> 8);
  };
  _this.writeBytes = function(b, off, len) {
    off = off || 0;
    len = len || b.length;
    for (let i = 0; i < len; i += 1) {
      _this.writeByte(b[i + off]);
    }
  };
  _this.writeString = function(s) {
    for (let i = 0; i < s.length; i += 1) {
      _this.writeByte(s.charCodeAt(i));
    }
  };
  _this.toByteArray = function() {
    return _bytes;
  };
  _this.toString = function() {
    let s = "";
    s += "[";
    for (let i = 0; i < _bytes.length; i += 1) {
      if (i > 0) {
        s += ",";
      }
      s += _bytes[i];
    }
    s += "]";
    return s;
  };
  return _this;
};
var base64EncodeOutputStream = function() {
  let _buffer = 0;
  let _buflen = 0;
  let _length = 0;
  let _base64 = "";
  const _this = {};
  const writeEncoded = function(b) {
    _base64 += String.fromCharCode(encode(b & 63));
  };
  const encode = function(n) {
    if (n < 0) {
      throw "n:" + n;
    } else if (n < 26) {
      return 65 + n;
    } else if (n < 52) {
      return 97 + (n - 26);
    } else if (n < 62) {
      return 48 + (n - 52);
    } else if (n == 62) {
      return 43;
    } else if (n == 63) {
      return 47;
    } else {
      throw "n:" + n;
    }
  };
  _this.writeByte = function(n) {
    _buffer = _buffer << 8 | n & 255;
    _buflen += 8;
    _length += 1;
    while (_buflen >= 6) {
      writeEncoded(_buffer >>> _buflen - 6);
      _buflen -= 6;
    }
  };
  _this.flush = function() {
    if (_buflen > 0) {
      writeEncoded(_buffer << 6 - _buflen);
      _buffer = 0;
      _buflen = 0;
    }
    if (_length % 3 != 0) {
      const padlen = 3 - _length % 3;
      for (let i = 0; i < padlen; i += 1) {
        _base64 += "=";
      }
    }
  };
  _this.toString = function() {
    return _base64;
  };
  return _this;
};
var base64DecodeInputStream = function(str) {
  const _str = str;
  let _pos = 0;
  let _buffer = 0;
  let _buflen = 0;
  const _this = {};
  _this.read = function() {
    while (_buflen < 8) {
      if (_pos >= _str.length) {
        if (_buflen == 0) {
          return -1;
        }
        throw "unexpected end of file./" + _buflen;
      }
      const c = _str.charAt(_pos);
      _pos += 1;
      if (c == "=") {
        _buflen = 0;
        return -1;
      } else if (c.match(/^\s$/)) {
        continue;
      }
      _buffer = _buffer << 6 | decode(c.charCodeAt(0));
      _buflen += 6;
    }
    const n = _buffer >>> _buflen - 8 & 255;
    _buflen -= 8;
    return n;
  };
  const decode = function(c) {
    if (65 <= c && c <= 90) {
      return c - 65;
    } else if (97 <= c && c <= 122) {
      return c - 97 + 26;
    } else if (48 <= c && c <= 57) {
      return c - 48 + 52;
    } else if (c == 43) {
      return 62;
    } else if (c == 47) {
      return 63;
    } else {
      throw "c:" + c;
    }
  };
  return _this;
};
var gifImage = function(width, height) {
  const _width = width;
  const _height = height;
  const _data = new Array(width * height);
  const _this = {};
  _this.setPixel = function(x, y, pixel) {
    _data[y * _width + x] = pixel;
  };
  _this.write = function(out) {
    out.writeString("GIF87a");
    out.writeShort(_width);
    out.writeShort(_height);
    out.writeByte(128);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(255);
    out.writeByte(255);
    out.writeByte(255);
    out.writeString(",");
    out.writeShort(0);
    out.writeShort(0);
    out.writeShort(_width);
    out.writeShort(_height);
    out.writeByte(0);
    const lzwMinCodeSize = 2;
    const raster = getLZWRaster(lzwMinCodeSize);
    out.writeByte(lzwMinCodeSize);
    let offset = 0;
    while (raster.length - offset > 255) {
      out.writeByte(255);
      out.writeBytes(raster, offset, 255);
      offset += 255;
    }
    out.writeByte(raster.length - offset);
    out.writeBytes(raster, offset, raster.length - offset);
    out.writeByte(0);
    out.writeString(";");
  };
  const bitOutputStream = function(out) {
    const _out = out;
    let _bitLength = 0;
    let _bitBuffer = 0;
    const _this2 = {};
    _this2.write = function(data2, length) {
      if (data2 >>> length != 0) {
        throw "length over";
      }
      while (_bitLength + length >= 8) {
        _out.writeByte(255 & (data2 << _bitLength | _bitBuffer));
        length -= 8 - _bitLength;
        data2 >>>= 8 - _bitLength;
        _bitBuffer = 0;
        _bitLength = 0;
      }
      _bitBuffer = data2 << _bitLength | _bitBuffer;
      _bitLength = _bitLength + length;
    };
    _this2.flush = function() {
      if (_bitLength > 0) {
        _out.writeByte(_bitBuffer);
      }
    };
    return _this2;
  };
  const getLZWRaster = function(lzwMinCodeSize) {
    const clearCode = 1 << lzwMinCodeSize;
    const endCode = (1 << lzwMinCodeSize) + 1;
    let bitLength = lzwMinCodeSize + 1;
    const table = lzwTable();
    for (let i = 0; i < clearCode; i += 1) {
      table.add(String.fromCharCode(i));
    }
    table.add(String.fromCharCode(clearCode));
    table.add(String.fromCharCode(endCode));
    const byteOut = byteArrayOutputStream();
    const bitOut = bitOutputStream(byteOut);
    bitOut.write(clearCode, bitLength);
    let dataIndex = 0;
    let s = String.fromCharCode(_data[dataIndex]);
    dataIndex += 1;
    while (dataIndex < _data.length) {
      const c = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      if (table.contains(s + c)) {
        s = s + c;
      } else {
        bitOut.write(table.indexOf(s), bitLength);
        if (table.size() < 4095) {
          if (table.size() == 1 << bitLength) {
            bitLength += 1;
          }
          table.add(s + c);
        }
        s = c;
      }
    }
    bitOut.write(table.indexOf(s), bitLength);
    bitOut.write(endCode, bitLength);
    bitOut.flush();
    return byteOut.toByteArray();
  };
  const lzwTable = function() {
    const _map = {};
    let _size = 0;
    const _this2 = {};
    _this2.add = function(key) {
      if (_this2.contains(key)) {
        throw "dup key:" + key;
      }
      _map[key] = _size;
      _size += 1;
    };
    _this2.size = function() {
      return _size;
    };
    _this2.indexOf = function(key) {
      return _map[key];
    };
    _this2.contains = function(key) {
      return typeof _map[key] != "undefined";
    };
    return _this2;
  };
  return _this;
};
var createDataURL = function(width, height, getPixel) {
  const gif = gifImage(width, height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      gif.setPixel(x, y, getPixel(x, y));
    }
  }
  const b = byteArrayOutputStream();
  gif.write(b);
  const base64 = base64EncodeOutputStream();
  const bytes = b.toByteArray();
  for (let i = 0; i < bytes.length; i += 1) {
    base64.writeByte(bytes[i]);
  }
  base64.flush();
  return "data:image/gif;base64," + base64;
};
var qrcode_default = qrcode;
var stringToBytes = qrcode.stringToBytes;

// server/lobby.ts
function lobby(addresses2, port2, lan2) {
  const links = addresses2.map((addr) => {
    const url = "http://" + addr + "/";
    const qr = qrcode_default(0, "M");
    qr.addData(url);
    qr.make();
    return "<article>" + qr.createSvgTag({ cellSize: 7, margin: 28, scalable: true }) + "<strong>" + url + "</strong></article>";
  }).join("");
  return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>鹅堡学院 · 同网试玩</title><style>body{margin:0;padding:5vh 24px;background:linear-gradient(150deg,#123957,#1e827a);min-height:100vh;box-sizing:border-box;color:#fff9dc;text-align:center;line-height:1.7;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif}main{margin:auto;max-width:840px}h1{font-weight:900;font-size:clamp(27px,5vw,40px);margin:6px}b{color:#ffd372}section{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:20px;margin:24px auto}article{display:grid;gap:10px;max-width:260px;padding:12px 12px 16px;border:3px solid #ffd886;border-radius:22px;background:#fff9ec;color:#123957;box-shadow:0 6px 0 #a26a37;word-break:break-all}svg{width:100%;border-radius:12px}a{display:inline-block;margin-top:20px;padding:12px 36px;border-radius:16px;background:#ffce54;border:2px solid #ffe294;color:#5d2c18;text-decoration:none;font-weight:800;box-shadow:0 4px 0 #bb6329}p{margin:14px auto;max-width:640px}small{color:#c9edeb}</style><main><b>鹅堡学院</b><h1>邀请同学一起试玩</h1>' + (links ? "<p>让手机或平板和这台电脑连上同一个可信 Wi-Fi，用系统相机扫码，或在浏览器输入下方地址。设备较多时，请选择与手机处于同一网段的地址。</p><section>" + links + "</section><p>每位同学在自己的设备上进入「小队」，用六位队伍码合作。想要互相攻城，请双方在「出征 → 玩家攻城」中开启攻防。</p>" : "<p>" + (lan2 ? "没有找到可用的局域网地址。连好 Wi-Fi 后，请重新打开 lan.cmd。" : "当前服务仅限这台电脑使用。若要让手机和平板加入，请先关闭当前服务，再启动 lan.cmd。") + "</p>") + '<a href="http://127.0.0.1:' + port2 + '/">在这台电脑上开始游戏</a><p><small>本地开发测试使用 HTTP。仅在可信的私人网络中试玩。关闭服务窗口即停止连接，存档会保留在电脑上。</small></p></main></html>';
}

// server/main.ts
var flags = process.argv.slice(2);
var lan = flags.includes("--lan");
var root = __dirname;
var data = (0, import_node_path.resolve)(process.env.GOOSE_DATA || (0, import_node_path.join)(root, "..", ".local"));
(0, import_node_fs.mkdirSync)(data, { recursive: true });
var db = new import_node_sqlite.DatabaseSync((0, import_node_path.join)(data, "goosekeep.sqlite"));
db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS realm (slot INTEGER PRIMARY KEY, payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, player TEXT NOT NULL);");
var load = db.prepare("SELECT payload FROM realm WHERE slot=1");
var save = db.prepare("INSERT OR REPLACE INTO realm VALUES (1,?)");
var session = db.prepare("SELECT player FROM sessions WHERE hash=?");
var add = db.prepare("INSERT INTO sessions VALUES (?,?)");
var hash = (s) => (0, import_node_crypto.createHash)("sha256").update(s).digest("hex");
var web = (0, import_node_fs.readFileSync)((0, import_node_path.join)(root, "index.html"));
var port = Number(process.env.PORT || 8787);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error("PORT 无效");
var hosts = /* @__PURE__ */ new Set(["127.0.0.1", "localhost"]);
var addresses = [];
if (lan) {
  for (const list of Object.values((0, import_node_os.networkInterfaces)())) for (const it of list || [])
    if (it.family === "IPv4" && !it.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(it.address)) hosts.add(it.address);
}
function reply(r, status, value) {
  r.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  r.end(JSON.stringify(value));
}
function transact(cmd, serial, auth) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const data2 = load.get();
    const realm = data2 ? JSON.parse(data2.payload) : emptyRealm();
    const ctx = { now: Date.now(), seed: (0, import_node_crypto.randomInt)(4294967296) };
    let id, token;
    if (auth) {
      const key = auth.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      const entry = key && session.get(hash(key));
      if (!entry) throw Error("当前测试身份不在此服务中，请连接原来的测试服");
      id = entry.player;
    } else {
      if (cmd?.k !== "sync") throw Error("请先进入学院");
      if (Object.keys(realm.players).length >= 256) throw Error("测试服已满");
      id = register(realm, ctx).id;
      token = (0, import_node_crypto.randomBytes)(32).toString("hex");
      add.run(hash(token), id);
    }
    if (cmd?.k !== "sync" && serial !== realm.players[id].serial) throw Error("其他窗口更新了存档，请刷新");
    const view = execute(realm, id, cmd, ctx);
    save.run(JSON.stringify(realm));
    db.exec("COMMIT");
    return { token, view };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
async function handle(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self' data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; media-src data:; frame-ancestors 'none'; base-uri 'none'");
  const host = req.headers.host || "";
  if (!hosts.has(host.split(":")[0]) || req.headers.origin && req.headers.origin !== "http://" + host) return reply(res, 403, { error: "限本机或指定局域网地址使用" });
  const url = req.url?.split("?")[0];
  if (req.method === "GET" && url === "/join" && req.socket.remoteAddress === "127.0.0.1") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(lobby(addresses, req.socket.localPort, lan));
    return;
  }
  if (req.method === "GET" && (url === "/" || url === "/index.html")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(web);
    return;
  }
  if (req.method === "GET" && url === "/health") return reply(res, 200, { ok: true });
  if (req.method !== "POST" || url !== "/api") return reply(res, 404, { error: "无此页面" });
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") return reply(res, 415, { error: "请求格式错误" });
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) return reply(res, 413, { error: "请求过长" });
    chunks.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return reply(res, 400, { error: "请求无法解析" });
  }
  try {
    const result = transact(input?.cmd, input?.serial, req.headers.authorization);
    reply(res, 200, result);
  } catch (e) {
    const err = e instanceof Error && /^[\u3400-\u9fff]/.test(e.message) ? e.message : "指令无效，请重新同步";
    reply(res, 400, { error: err });
  }
}
for (const name of hosts) if (name !== "localhost") {
  const server = (0, import_node_http.createServer)((req, res) => {
    handle(req, res).catch(() => {
      if (!res.headersSent) reply(res, 500, { error: "测试服繁忙" });
    });
  });
  server.on("error", (e) => {
    console.error("启动失败", name, e.code);
    if (name === "127.0.0.1") process.exit(1);
  });
  server.listen(port, name, () => {
    const addr = server.address();
    const actualPort = typeof addr === "object" && addr ? addr.port : port;
    if (name !== "127.0.0.1") addresses.push(name + ":" + actualPort);
    console.log("鹅堡学院  http://" + name + ":" + actualPort + "/");
    if (lan && name === "127.0.0.1") console.log("手机扫码入口  http://127.0.0.1:" + actualPort + "/join");
    if (flags.includes("--open") && name === "127.0.0.1" && process.platform === "win32") {
      const address = "http://127.0.0.1:" + actualPort + (lan ? "/join" : "/");
      setTimeout(() => {
        const browser = (0, import_node_child_process.spawn)("explorer.exe", [address], { windowsHide: true, detached: true, stdio: "ignore" });
        browser.on("error", () => console.log("请在浏览器打开 " + address));
        browser.unref();
      }, 250);
    }
  });
}

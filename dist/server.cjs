"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// server/main.ts
var main_exports = {};
__export(main_exports, {
  school: () => school
});
module.exports = __toCommonJS(main_exports);
var import_node_http = require("node:http");
var import_node_child_process = require("node:child_process");
var import_node_crypto2 = require("node:crypto");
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
  N: { name: "花粉迷宫", art: 35, price: 40, max: 1, rare: "bio", hazard: true, help: "访客被花粉迷住，首次经过多耗 2 点行动力。可答题避开。" },
  D: { name: "全员有贡献碑", art: 36, price: 25, max: 1, rare: "split", hazard: true, help: "三人分工限定。未解题需留下补写小组报告，消耗 2 点。" },
  R: { name: "鸽王钟楼", art: 37, price: 25, max: 1, rare: "relay", hazard: true, help: "三人接力限定。未解题会被放鸽子，绕回上一步并损失 1 点。" },
  Q: { name: "监考鹅", art: 38, price: 25, max: 1, rare: "raid", hazard: true, help: "真人攻城获胜限定。绕路或答题，否则被罚站 2 点行动力。" }
};
var corePieces = ["G", "K", "V", "L"];
var studyPieces = ["M", "P", "C", "F", "E", "N"];
var rares = [...studyPieces, "D", "R", "Q"];
var isTile = (n) => Number.isInteger(n) && n >= 0 && n < N;
var xOf = (i) => i % SIDE;
var yOf = (i) => Math.floor(i / SIDE);
function neighbours(i) {
  const out = [];
  if (i >= SIDE) out.push(i - SIDE);
  if (xOf(i) > 0) out.push(i - 1);
  if (xOf(i) < SIDE - 1) out.push(i + 1);
  if (i < N - SIDE) out.push(i + SIDE);
  return out;
}
function place(b, i, t) {
  return b.slice(0, i) + t + b.slice(i + 1);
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

// src/ial-extra.json
var ial_extra_default = [
  {
    id: "math-P1-01",
    unit: "math-P1",
    en: "Simplify √72.",
    zh: "化简根号72。",
    options: [
      "6√2",
      "8√3",
      "3√2",
      "12√2"
    ],
    why: "72等于36乘2，提出完全平方因数36的平方根6。"
  },
  {
    id: "math-P1-02",
    unit: "math-P1",
    en: "Solve 2x − 5 > 7.",
    zh: "解不等式 2x − 5 > 7。",
    options: [
      "x > 6",
      "x < 6",
      "x > 1",
      "x > 12"
    ],
    why: "两边加5再除以正数2，不等号方向保持不变。"
  },
  {
    id: "math-P1-03",
    unit: "math-P1",
    en: "Find the minimum value of x² − 6x + 5.",
    zh: "求 x² − 6x + 5 的最小值。",
    options: [
      "−4",
      "3",
      "5",
      "−9"
    ],
    why: "配方得(x−3)²−4。平方项最小为零，此时函数值为负4。"
  },
  {
    id: "math-P1-04",
    unit: "math-P1",
    en: "Find the gradient through (−1, 4) and (3, 12).",
    zh: "求过点(−1, 4)和(3, 12)的直线斜率。",
    options: [
      "2",
      "4",
      "−2",
      "1/2"
    ],
    why: "纵坐标差8除以横坐标差4，得到2。"
  },
  {
    id: "math-P1-05",
    unit: "math-P1",
    en: "What is the gradient of a line perpendicular to y = 3x + 2?",
    zh: "与 y = 3x + 2 垂直的直线斜率是多少？",
    options: [
      "−1/3",
      "1/3",
      "−3",
      "3"
    ],
    why: "两条非竖直且互相垂直的直线斜率之积为负1。"
  },
  {
    id: "math-P1-06",
    unit: "math-P1",
    en: "Find dy/dx at x = 2 if y = x³ − 4x.",
    zh: "已知 y = x³ − 4x，求 x = 2 处导数。",
    options: [
      "8",
      "0",
      "12",
      "20"
    ],
    why: "导函数为3x²−4，代入2得12−4等于8。"
  },
  {
    id: "math-P1-07",
    unit: "math-P1",
    en: "An antiderivative of 6x² is which expression?",
    zh: "6x² 的一个原函数是什么？",
    options: [
      "2x³",
      "3x³",
      "12x",
      "6x³"
    ],
    why: "幂次加1，再除以新幂次。对2x³求导可验得6x²。"
  },
  {
    id: "math-P1-08",
    unit: "math-P1",
    en: "Two sides are 5 and 8 with included angle 30°. Find the triangle area.",
    zh: "两边长为5和8，夹角30°，求三角形面积。",
    options: [
      "10",
      "20",
      "10√3",
      "40"
    ],
    why: "面积为两边乘积乘夹角正弦的一半，sin30°为0.5。"
  },
  {
    id: "math-P2-01",
    unit: "math-P2",
    en: "What is the remainder when x³ + 2x − 1 is divided by x − 2?",
    zh: "x³ + 2x − 1 除以 x − 2 的余数是多少？",
    options: [
      "11",
      "7",
      "−13",
      "9"
    ],
    why: "由余式定理，代入x等于2得8加4减1等于11。"
  },
  {
    id: "math-P2-02",
    unit: "math-P2",
    en: "Find the coefficient of x² in (1 + 2x)⁵.",
    zh: "求 (1 + 2x)⁵ 中 x² 的系数。",
    options: [
      "40",
      "20",
      "10",
      "80"
    ],
    why: "从5个因式中选2个取2x，有10种选法，再乘2的平方。"
  },
  {
    id: "math-P2-03",
    unit: "math-P2",
    en: "The first term of an arithmetic sequence is 4 and the difference 3. Find term 15.",
    zh: "等差数列首项4、公差3，第15项是多少？",
    options: [
      "46",
      "49",
      "42",
      "45"
    ],
    why: "从首项到第15项增加14次公差，4加14乘3等于46。"
  },
  {
    id: "math-P2-04",
    unit: "math-P2",
    en: "Find the infinite sum 12 + 6 + 3 + … for a geometric series.",
    zh: "求等比级数12 + 6 + 3 + …的无穷和。",
    options: [
      "24",
      "18",
      "36",
      "6"
    ],
    why: "公比为0.5，绝对值小于1，首项除以1减公比得到24。"
  },
  {
    id: "math-P2-05",
    unit: "math-P2",
    en: "Solve log₂ x + log₂ 4 = 5.",
    zh: "解方程 log₂ x + log₂ 4 = 5。",
    options: [
      "8",
      "4",
      "16",
      "32"
    ],
    why: "log₂ 4等于2，因此log₂ x等于3，x为2的三次方。"
  },
  {
    id: "math-P2-06",
    unit: "math-P2",
    en: "Find the centre of x² + y² − 6x + 4y = 12.",
    zh: "求圆 x² + y² − 6x + 4y = 12 的圆心。",
    options: [
      "(3, −2)",
      "(−3, 2)",
      "(6, −4)",
      "(−6, 4)"
    ],
    why: "配方得到(x−3)²+(y+2)²=25，圆心为(3,−2)。"
  },
  {
    id: "math-P2-07",
    unit: "math-P2",
    en: "Solve cos x = −1/2 for 0° < x < 180°.",
    zh: "在0°与180°之间求解 cos x = −1/2。",
    options: [
      "120°",
      "60°",
      "150°",
      "240°"
    ],
    why: "参考角为60°，给定范围内余弦为负时在第二象限。"
  },
  {
    id: "math-P2-08",
    unit: "math-P2",
    en: "Evaluate the integral of 3x² from 1 to 3.",
    zh: "求3x²从1到3的定积分。",
    options: [
      "26",
      "27",
      "24",
      "8"
    ],
    why: "原函数为x³，代入上限和下限后相减得27减1。"
  },
  {
    id: "math-P3-01",
    unit: "math-P3",
    en: "For f(x) = 4x − 7, find f⁻¹(9).",
    zh: "已知 f(x) = 4x − 7，求 f⁻¹(9)。",
    options: [
      "4",
      "29",
      "1/4",
      "1/2"
    ],
    why: "令4x−7等于9，解得x为4。反函数求原来的输入值。"
  },
  {
    id: "math-P3-02",
    unit: "math-P3",
    en: "Let f(x) = x² and g(x) = x + 3. Find f(g(2)).",
    zh: "设 f(x) = x²，g(x) = x + 3，求 f(g(2))。",
    options: [
      "25",
      "7",
      "10",
      "13"
    ],
    why: "先算g(2)等于5，再对5平方，函数复合顺序不能交换。"
  },
  {
    id: "math-P3-03",
    unit: "math-P3",
    en: "Differentiate ln(3x + 1) with respect to x.",
    zh: "对 ln(3x + 1) 关于 x 求导。",
    options: [
      "3/(3x + 1)",
      "1/(3x + 1)",
      "3 ln x",
      "1/x"
    ],
    why: "复合对数函数求导为内层导数除以内层函数，分子为3。"
  },
  {
    id: "math-P3-04",
    unit: "math-P3",
    en: "Differentiate x exp(x).",
    zh: "求 x exp(x) 的导数。",
    options: [
      "(1 + x)exp(x)",
      "x exp(x)",
      "exp(x)",
      "x²exp(x)"
    ],
    why: "用乘积法则，两项分别为exp(x)与x exp(x)。"
  },
  {
    id: "math-P3-05",
    unit: "math-P3",
    en: "What is the maximum value of 3 sin x + 4 cos x?",
    zh: "求 3 sin x + 4 cos x 的最大值。",
    options: [
      "5",
      "7",
      "1",
      "25"
    ],
    why: "化成单个正弦函数，振幅为3和4的平方和开根号，即5。"
  },
  {
    id: "math-P3-06",
    unit: "math-P3",
    en: "Evaluate sin(2θ) when sin θ = 3/5 and θ is acute.",
    zh: "已知锐角θ的正弦为3/5，求 sin(2θ)。",
    options: [
      "24/25",
      "12/25",
      "7/25",
      "6/5"
    ],
    why: "锐角余弦为4/5，用二倍角公式2 sin θ cos θ得到24/25。"
  },
  {
    id: "math-P3-07",
    unit: "math-P3",
    en: "Find the range of y = 2 − exp(x) for real x.",
    zh: "实数 x 上，y = 2 − exp(x) 的值域是什么？",
    options: [
      "y < 2",
      "y ≤ 2",
      "y > 2",
      "0 < y < 2"
    ],
    why: "指数函数严格大于零且无上界，所以结果小于2但取不到2。"
  },
  {
    id: "math-P3-08",
    unit: "math-P3",
    en: "Use xₙ₊₁ = √(6 + xₙ) with x₀ = 3. Find x₁.",
    zh: "迭代式 xₙ₊₁ = √(6 + xₙ)，已知 x₀ = 3，求 x₁。",
    options: [
      "3",
      "9",
      "√6",
      "√3"
    ],
    why: "将3代入得到根号9，正平方根为3，该值是迭代不动点。"
  },
  {
    id: "math-P4-01",
    unit: "math-P4",
    en: "Find dy/dx on x² + y² = 25 at (3,4).",
    zh: "在圆 x² + y² = 25 上求点(3,4)处导数。",
    options: [
      "−3/4",
      "3/4",
      "−4/3",
      "4/3"
    ],
    why: "隐式求导得2x+2y乘dy/dx等于0，故导数为负x除以y。"
  },
  {
    id: "math-P4-02",
    unit: "math-P4",
    en: "If x = t² and y = t³, find dy/dx at t = 2.",
    zh: "参数方程 x = t²，y = t³，求 t = 2 时 dy/dx。",
    options: [
      "3",
      "12",
      "4",
      "2/3"
    ],
    why: "纵坐标对参数的导数除以横坐标对参数的导数，得12除以4。"
  },
  {
    id: "math-P4-03",
    unit: "math-P4",
    en: "Find A if 1/[(x+1)(x+3)] = A/(x+1) + B/(x+3).",
    zh: "分解 1/[(x+1)(x+3)] = A/(x+1) + B/(x+3)，求 A。",
    options: [
      "1/2",
      "−1/2",
      "1",
      "2"
    ],
    why: "去分母得1=A(x+3)+B(x+1)，令x为负1即可求得A。"
  },
  {
    id: "math-P4-04",
    unit: "math-P4",
    en: "Find the x² coefficient in the expansion of (1 + x)⁻² near 0.",
    zh: "求 (1 + x)⁻² 在0附近展开的 x² 系数。",
    options: [
      "3",
      "−2",
      "−3",
      "2"
    ],
    why: "二次项系数为负2乘负3再除以2，即3。"
  },
  {
    id: "math-P4-05",
    unit: "math-P4",
    en: "Which expression is an antiderivative of x cos x in radians?",
    zh: "采用弧度制，哪一个是 x cos x 的原函数？",
    options: [
      "x sin x + cos x",
      "x sin x − cos x",
      "−x sin x",
      "x² sin x / 2"
    ],
    why: "分部积分时对x求导，对cos x积分，得到x sin x减去sin x的积分。"
  },
  {
    id: "math-P4-06",
    unit: "math-P4",
    en: "Rotate the region under y = x from x = 0 to 2 about the x-axis. Find the volume.",
    zh: "将直线 y = x 下方从0到2的区域绕x轴旋转，求体积。",
    options: [
      "8π/3",
      "4π",
      "2π",
      "8π"
    ],
    why: "圆盘截面积为πx²，对x从0积分至2得到8π/3。"
  },
  {
    id: "math-P4-07",
    unit: "math-P4",
    en: "Find the dot product of (1, 2, −3) and (4, −1, 2).",
    zh: "求向量(1, 2, −3)与(4, −1, 2)的点积。",
    options: [
      "−4",
      "8",
      "−2",
      "12"
    ],
    why: "对应分量相乘再相加，4减2减6等于负4。"
  },
  {
    id: "math-P4-08",
    unit: "math-P4",
    en: "Solve dy/dx = 2y with y(0) = 3.",
    zh: "解微分方程 dy/dx = 2y，初始条件 y(0) = 3。",
    options: [
      "y = 3exp(2x)",
      "y = 2exp(3x)",
      "y = 3 + 2x",
      "y = exp(2x) + 2"
    ],
    why: "分离变量积分得y为常数乘exp(2x)，初值确定常数为3。"
  },
  {
    id: "math-S1-01",
    unit: "math-S1",
    en: "Find the median of 3, 9, 4, 12, 8.",
    zh: "求3、9、4、12、8的中位数。",
    options: [
      "8",
      "4",
      "7.2",
      "9"
    ],
    why: "排序后为3、4、8、9、12，中间一项为8。"
  },
  {
    id: "math-S1-02",
    unit: "math-S1",
    en: "Find the interquartile range if Q1 = 13 and Q3 = 27.",
    zh: "已知下四分位数Q1为13、上四分位数Q3为27，求四分位距。",
    options: [
      "14",
      "20",
      "40",
      "7"
    ],
    why: "四分位距等于上四分位数减下四分位数，反映中间一半数据的离散程度。"
  },
  {
    id: "math-S1-03",
    unit: "math-S1",
    en: "A histogram class has width 4 and frequency 18. Find frequency density.",
    zh: "直方图一组的组距为4，频数18，频数密度是多少？",
    options: [
      "4.5",
      "72",
      "14",
      "0.22"
    ],
    why: "直方图矩形面积为频数，因此高度为频数除以组距。"
  },
  {
    id: "math-S1-04",
    unit: "math-S1",
    en: "Independent events A and B have probabilities 0.6 and 0.4. Find P(A and B).",
    zh: "独立事件A、B的概率分别为0.6、0.4，两者同时发生的概率是多少？",
    options: [
      "0.24",
      "1",
      "0.2",
      "0.76"
    ],
    why: "独立事件同时发生的概率等于各自概率相乘。"
  },
  {
    id: "math-S1-05",
    unit: "math-S1",
    en: "P(A and B) = 0.18 and P(B) = 0.6. Find P(A given B).",
    zh: "A与B同时发生的概率为0.18，B的概率为0.6，已知B发生时A的条件概率是多少？",
    options: [
      "0.30",
      "0.108",
      "0.42",
      "0.78"
    ],
    why: "交集概率除以条件事件B的概率，0.18除以0.6为0.3。"
  },
  {
    id: "math-S1-06",
    unit: "math-S1",
    en: "Var(X) = 5. Find Var(3X + 2).",
    zh: "已知 Var(X) = 5，求 Var(3X + 2)。",
    options: [
      "45",
      "17",
      "47",
      "15"
    ],
    why: "加常数不改变方差，乘3使方差乘以9。"
  },
  {
    id: "math-S1-07",
    unit: "math-S1",
    en: "X is normal with mean 50 and standard deviation 8. Find the z-score of 62.",
    zh: "正态变量均值50、标准差8，数值62的标准分数是多少？",
    options: [
      "1.5",
      "−1.5",
      "12",
      "0.1875"
    ],
    why: "观测值减均值再除以标准差，即12除以8。"
  },
  {
    id: "math-S1-08",
    unit: "math-S1",
    en: "A regression line is y = 2.5x + 6. Predict y at x = 8.",
    zh: "回归直线 y = 2.5x + 6，预测 x = 8 时的 y。",
    options: [
      "26",
      "20",
      "14",
      "35"
    ],
    why: "把8代入回归式，斜率乘8再加截距6。"
  },
  {
    id: "math-S2-01",
    unit: "math-S2",
    en: "X is binomial with n = 12 and p = 0.25. Find E(X).",
    zh: "二项分布中 n = 12，p = 0.25，求期望。",
    options: [
      "3",
      "2.25",
      "4",
      "9"
    ],
    why: "二项分布的期望为np，即12乘0.25。"
  },
  {
    id: "math-S2-02",
    unit: "math-S2",
    en: "A fair coin is tossed 4 times. Find the probability of exactly 2 heads.",
    zh: "公平硬币抛4次，恰好出现2次正面的概率是多少？",
    options: [
      "3/8",
      "1/4",
      "1/2",
      "1/16"
    ],
    why: "16种等可能结果中有6种恰有两个正面，概率为6/16。"
  },
  {
    id: "math-S2-03",
    unit: "math-S2",
    en: "Events occur at a constant Poisson rate of 6 per hour. Find the mean in 20 minutes.",
    zh: "泊松过程每小时平均发生6次，20分钟平均发生几次？",
    options: [
      "2",
      "3",
      "6",
      "18"
    ],
    why: "20分钟为一小时的三分之一，均值按时间成比例缩放。"
  },
  {
    id: "math-S2-04",
    unit: "math-S2",
    en: "X has a Poisson distribution with mean 4. What is P(X = 0)?",
    zh: "泊松分布的均值为4，求 P(X = 0)。",
    options: [
      "exp(−4)",
      "4exp(−4)",
      "1 − exp(−4)",
      "1/4"
    ],
    why: "代入泊松公式，4的零次方与零的阶乘都为1。"
  },
  {
    id: "math-S2-05",
    unit: "math-S2",
    en: "X is continuous uniform on [2, 10]. Find P(X > 7).",
    zh: "X在[2,10]上服从连续均匀分布，求X大于7的概率。",
    options: [
      "3/8",
      "7/10",
      "5/8",
      "3/10"
    ],
    why: "区间长度为8，其中大于7的部分长度为3，概率为3/8。"
  },
  {
    id: "math-S2-06",
    unit: "math-S2",
    en: "The density is kx on 0 < x < 2 and zero elsewhere. Find k.",
    zh: "概率密度在0到2之间为kx，其余为零，求k。",
    options: [
      "1/2",
      "1",
      "2",
      "1/4"
    ],
    why: "总概率为1。kx从0到2的积分是2k，故k等于0.5。"
  },
  {
    id: "math-S2-07",
    unit: "math-S2",
    en: "Use a normal approximation for P(X ≥ 9) with integer X. Which lower boundary is used?",
    zh: "用正态近似计算整数变量X至少为9的概率，连续性修正下界是多少？",
    options: [
      "8.5",
      "9",
      "9.5",
      "8"
    ],
    why: "包含整数9的整个区间，应从8.5开始。"
  },
  {
    id: "math-S2-08",
    unit: "math-S2",
    en: "What is a Type I error?",
    zh: "什么是第一类错误？",
    options: [
      "Rejecting a true null",
      "Keeping a false null",
      "Rejecting a false null",
      "Keeping a true null"
    ],
    why: "原假设实际上成立却被拒绝，属于第一类错误。"
  },
  {
    id: "math-M1-01",
    unit: "math-M1",
    en: "A car speeds up uniformly from 4 to 16 m/s in 6 s. Find acceleration.",
    zh: "汽车6秒内从4米每秒匀加速至16米每秒，加速度是多少？",
    options: [
      "2 m/s²",
      "3 m/s²",
      "12 m/s²",
      "72 m/s²"
    ],
    why: "速度变化12米每秒除以6秒。"
  },
  {
    id: "math-M1-02",
    unit: "math-M1",
    en: "A particle starts at rest with constant acceleration 3 m/s². Find distance in 4 s.",
    zh: "质点从静止开始以3米每二次方秒匀加速，4秒内路程是多少？",
    options: [
      "24 m",
      "12 m",
      "48 m",
      "6 m"
    ],
    why: "初速度为零，位移为加速度乘时间平方的一半。"
  },
  {
    id: "math-M1-03",
    unit: "math-M1",
    en: "Opposing forces of 18 N and 6 N act on a 4 kg block. Find its acceleration magnitude.",
    zh: "4千克物块受反向力18牛和6牛，求加速度大小。",
    options: [
      "3 m/s²",
      "6 m/s²",
      "4.5 m/s²",
      "12 m/s²"
    ],
    why: "水平合力为12牛，除以质量4千克得3。"
  },
  {
    id: "math-M1-04",
    unit: "math-M1",
    en: "A normal reaction is 50 N and friction coefficient 0.3. Find limiting friction.",
    zh: "支持力为50牛，摩擦系数0.3，最大静摩擦力是多少？",
    options: [
      "15 N",
      "50 N",
      "0.3 N",
      "150 N"
    ],
    why: "极限摩擦力等于摩擦系数乘支持力。未达极限时可小于此值。"
  },
  {
    id: "math-M1-05",
    unit: "math-M1",
    en: "A 20 N force has a perpendicular lever arm of 0.6 m. Find its moment about the pivot.",
    zh: "20牛的力到支点的垂直力臂为0.6米，力矩大小是多少？",
    options: [
      "12 N m",
      "33.3 N m",
      "20 N m",
      "6 N m"
    ],
    why: "力矩大小等于力乘支点到力作用线的垂直距离。"
  },
  {
    id: "math-M1-06",
    unit: "math-M1",
    en: "A constant force of 7 N acts for 0.4 s. Find its impulse.",
    zh: "恒力7牛作用0.4秒，冲量为多少？",
    options: [
      "2.8 N s",
      "17.5 N s",
      "7.4 N s",
      "1.4 N s"
    ],
    why: "恒力的冲量为力与作用时间的乘积。"
  },
  {
    id: "math-M1-07",
    unit: "math-M1",
    en: "Velocity is (3i − 4j) m/s. Find speed.",
    zh: "速度向量为(3i − 4j)米每秒，求速率。",
    options: [
      "5 m/s",
      "7 m/s",
      "1 m/s",
      "25 m/s"
    ],
    why: "速率是速度向量的模，即3与负4的平方和开根号。"
  },
  {
    id: "math-M1-08",
    unit: "math-M1",
    en: "Blocks of 3 kg and 2 kg move together on smooth ice under a 15 N horizontal force. Find acceleration.",
    zh: "3千克和2千克物块在光滑冰面一起受15牛水平外力运动，求加速度。",
    options: [
      "3 m/s²",
      "5 m/s²",
      "7.5 m/s²",
      "15 m/s²"
    ],
    why: "把两物块视为整体，外力15牛除以总质量5千克。"
  },
  {
    id: "math-M2-01",
    unit: "math-M2",
    en: "A projectile is fired at 20 m/s at 30° above horizontal. Find initial vertical speed.",
    zh: "以20米每秒沿水平上方30°抛出，初始竖直分速度大小是多少？",
    options: [
      "10 m/s",
      "17.3 m/s",
      "20 m/s",
      "5 m/s"
    ],
    why: "角度相对水平，竖直分量为20乘sin30°。"
  },
  {
    id: "math-M2-02",
    unit: "math-M2",
    en: "A horizontal launch is 20 m above ground. Ignore air resistance and take g = 10 m/s². Find flight time.",
    zh: "从20米高处平抛，忽略阻力，g取10，飞行时间多长？",
    options: [
      "2 s",
      "4 s",
      "1 s",
      "0.5 s"
    ],
    why: "竖直方向初速度为零，用20等于5乘时间平方得时间2秒。"
  },
  {
    id: "math-M2-03",
    unit: "math-M2",
    en: "A 40 N pull is 60° above a horizontal displacement of 5 m. Find work done by this pull.",
    zh: "拉力40牛与水平位移成60°，位移5米，拉力做功多少？",
    options: [
      "100 J",
      "200 J",
      "173 J",
      "20 J"
    ],
    why: "功为力乘位移再乘夹角余弦，cos60°等于0.5。"
  },
  {
    id: "math-M2-04",
    unit: "math-M2",
    en: "A vehicle travels at 12 m/s against 500 N resistance at steady speed on level ground. Find driving power.",
    zh: "车辆在水平路面以12米每秒匀速克服500牛阻力，驱动功率是多少？",
    options: [
      "6 kW",
      "600 kW",
      "41.7 kW",
      "0.024 kW"
    ],
    why: "匀速时驱动力等于阻力，功率为500乘12瓦，即6千瓦。"
  },
  {
    id: "math-M2-05",
    unit: "math-M2",
    en: "Velocity is v = 2t² + 3t. Find acceleration at t = 2.",
    zh: "速度 v = 2t² + 3t，求 t = 2 时的加速度。",
    options: [
      "11",
      "14",
      "7",
      "8"
    ],
    why: "速度对时间求导得到4t+3，代入2得11。"
  },
  {
    id: "math-M2-06",
    unit: "math-M2",
    en: "Two spheres approach at relative speed 8 m/s and separate at 6 m/s along the line of centres. Find e.",
    zh: "两球沿连心线相对接近速度8米每秒，分离速度6米每秒，求恢复系数。",
    options: [
      "0.75",
      "1.33",
      "0.25",
      "0.5"
    ],
    why: "恢复系数为相对分离速率除以相对接近速率，即6/8。"
  },
  {
    id: "math-M2-07",
    unit: "math-M2",
    en: "Masses 2 kg and 3 kg are at x = 0 and x = 10 m respectively. Find the centre of mass x.",
    zh: "2千克和3千克质点分别位于0米和10米，求质心坐标。",
    options: [
      "6 m",
      "5 m",
      "4 m",
      "3 m"
    ],
    why: "位置的质量加权平均为(2乘0加3乘10)除以5。"
  },
  {
    id: "math-M2-08",
    unit: "math-M2",
    en: "A uniform triangular lamina has height 12 cm. How far is its centroid from the base?",
    zh: "均匀三角形薄片高12厘米，重心到底边的垂直距离是多少？",
    options: [
      "4 cm",
      "6 cm",
      "8 cm",
      "3 cm"
    ],
    why: "重心在从底边到对顶点的三分之一高度处。"
  },
  {
    id: "math-D1-01",
    unit: "math-D1",
    en: "How many edges does a tree with 9 vertices have?",
    zh: "一棵有9个顶点的树有几条边？",
    options: [
      "8",
      "9",
      "10",
      "18"
    ],
    why: "含n个顶点的树连通且无回路，边数等于n减1。"
  },
  {
    id: "math-D1-02",
    unit: "math-D1",
    en: "Which algorithm finds shortest paths from one vertex with non-negative edge weights?",
    zh: "边权非负时，哪种算法用于求单源最短路径？",
    options: [
      "Dijkstra",
      "Kruskal",
      "Prim",
      "First fit"
    ],
    why: "Dijkstra算法反复永久标记距离当前最小的顶点并更新相邻距离。"
  },
  {
    id: "math-D1-03",
    unit: "math-D1",
    en: "In Kruskal’s algorithm, which edge is added next?",
    zh: "克鲁斯卡尔算法下一步加入哪条边？",
    options: [
      "Lightest edge avoiding cycles",
      "Heaviest available edge",
      "Any edge making a cycle",
      "An edge at a fixed root"
    ],
    why: "按权值从小到大考察边，若连接后会形成回路就跳过。"
  },
  {
    id: "math-D1-04",
    unit: "math-D1",
    en: "A connected graph has exactly two odd vertices. What exists?",
    zh: "连通图恰有两个奇度顶点，存在什么？",
    options: [
      "Open Euler trail",
      "Euler circuit",
      "No Euler trail",
      "Exactly two edges"
    ],
    why: "从一个奇度顶点出发，可经过每条边一次并在另一奇度顶点结束。"
  },
  {
    id: "math-D1-05",
    unit: "math-D1",
    en: "A project has paths of 11, 14 and 16 days. With unlimited resources, find minimum duration.",
    zh: "项目三条完整路径用时11、14、16天，资源不限时最短工期多久？",
    options: [
      "16 days",
      "11 days",
      "14 days",
      "41 days"
    ],
    why: "所有前置任务必须完成，最长路径决定最短总工期。"
  },
  {
    id: "math-D1-06",
    unit: "math-D1",
    en: "An activity lasts 4 days, starts no earlier than day 3 and must finish by day 10. Find total float.",
    zh: "活动用4天，最早时刻3开始、最迟时刻10结束，总时差多少？",
    options: [
      "3 days",
      "7 days",
      "6 days",
      "1 day"
    ],
    why: "总时差等于最迟结束时刻减最早开始时刻，再减活动时长。"
  },
  {
    id: "math-D1-07",
    unit: "math-D1",
    en: "Bins hold 10 units each. For items of total size 42, what is the volume lower bound?",
    zh: "每箱容量10，物品总体积42，按总体积计算的箱数下界是多少？",
    options: [
      "5",
      "4",
      "6",
      "42"
    ],
    why: "总量除以容量得4.2，箱数要向上取整。实际可能需要更多箱。"
  },
  {
    id: "math-D1-08",
    unit: "math-D1",
    en: "Maximise 2x + 3y over a triangle with vertices (0,0), (4,0) and (0,3). Find the maximum.",
    zh: "在顶点为(0,0)、(4,0)、(0,3)的三角形上求2x+3y最大值。",
    options: [
      "9",
      "8",
      "17",
      "12"
    ],
    why: "线性目标可在顶点取得最优值，三个顶点的值依次为0、8和9。"
  },
  {
    id: "physics-U1-01",
    unit: "physics-U1",
    en: "Which quantity is a vector?",
    zh: "哪个物理量是矢量？",
    options: [
      "Displacement",
      "Energy",
      "Speed",
      "Mass"
    ],
    why: "位移需要大小和方向才能完整描述，速率只有大小。"
  },
  {
    id: "physics-U1-02",
    unit: "physics-U1",
    en: "Which quantity is the signed area under a velocity-time graph?",
    zh: "速度与时间图像下方的有向面积表示什么？",
    options: [
      "Displacement",
      "Acceleration",
      "Force",
      "Power"
    ],
    why: "速度对时间的积分给出位移，时间轴下方的面积计负。"
  },
  {
    id: "physics-U1-03",
    unit: "physics-U1",
    en: "A 5 kg box accelerates at 2 m/s². Find the resultant force.",
    zh: "5千克箱子的加速度为2米每二次方秒，求合力。",
    options: [
      "10 N",
      "2.5 N",
      "7 N",
      "0.4 N"
    ],
    why: "质量恒定时，合力等于质量乘加速度，即5乘2牛。"
  },
  {
    id: "physics-U1-04",
    unit: "physics-U1",
    en: "A stone doubles its speed at constant mass. How does kinetic energy change?",
    zh: "石块质量不变，速率加倍，动能如何变化？",
    options: [
      "Multiplies by 4",
      "Doubles",
      "Halves",
      "Stays constant"
    ],
    why: "动能为质量乘速率平方的一半，速率加倍使动能成为四倍。"
  },
  {
    id: "physics-U1-05",
    unit: "physics-U1",
    en: "A wire of area 2 mm² carries tension 80 N. Find tensile stress.",
    zh: "截面积为2平方毫米的金属丝承受80牛拉力，应力是多少？",
    options: [
      "40 MPa",
      "160 MPa",
      "40 Pa",
      "0.04 MPa"
    ],
    why: "2平方毫米等于2乘10的负6次方平方米。应力为力除以面积。"
  },
  {
    id: "physics-U1-06",
    unit: "physics-U1",
    en: "A 2 m wire extends by 1 mm. Find tensile strain.",
    zh: "长2米的金属丝伸长1毫米，拉伸应变是多少？",
    options: [
      "0.0005",
      "0.005",
      "0.5",
      "0.002"
    ],
    why: "应变为伸长量除以原长，先将1毫米换成0.001米。"
  },
  {
    id: "physics-U1-07",
    unit: "physics-U1",
    en: "A spring of stiffness 200 N/m stretches elastically by 0.05 m within its linear range. Find stored energy.",
    zh: "劲度系数200牛每米的弹簧在线性范围拉长0.05米，储能多少？",
    options: [
      "0.25 J",
      "0.5 J",
      "5 J",
      "10 J"
    ],
    why: "弹性势能等于劲度系数乘伸长量平方的一半。"
  },
  {
    id: "physics-U1-08",
    unit: "physics-U1",
    en: "A ball falls at terminal speed in oil. What equals its weight in magnitude?",
    zh: "小球在油中以终端速度下落，什么力的大小等于重力？",
    options: [
      "Drag plus upthrust",
      "Drag alone",
      "Upthrust alone",
      "Resultant force"
    ],
    why: "终端速度时加速度为零，向上的黏滞阻力和浮力之和与重力平衡。"
  },
  {
    id: "physics-U2-01",
    unit: "physics-U2",
    en: "A wave has frequency 50 Hz and wavelength 0.8 m. Find its speed.",
    zh: "波的频率50赫兹，波长0.8米，波速多少？",
    options: [
      "40 m/s",
      "62.5 m/s",
      "50.8 m/s",
      "0.016 m/s"
    ],
    why: "波速等于频率乘波长，每秒传播50个0.8米的波长。"
  },
  {
    id: "physics-U2-02",
    unit: "physics-U2",
    en: "Two points on a progressive wave are a quarter wavelength apart along its path. Find phase difference.",
    zh: "沿行波传播方向相距四分之一波长的两点相位差多少？",
    options: [
      "π/2 rad",
      "π rad",
      "2π rad",
      "π/4 rad"
    ],
    why: "一个波长对应2π弧度，四分之一波长对应π/2。"
  },
  {
    id: "physics-U2-03",
    unit: "physics-U2",
    en: "What does polarisation of light demonstrate?",
    zh: "光的偏振说明什么？",
    options: [
      "Light is transverse",
      "Light is longitudinal",
      "Light has no momentum",
      "Light needs air"
    ],
    why: "偏振限制横波的振动方向，纵波无法这样偏振。"
  },
  {
    id: "physics-U2-04",
    unit: "physics-U2",
    en: "A 1.2 m string fixed at both ends vibrates in its fundamental mode. Find wavelength.",
    zh: "两端固定的1.2米弦作基频振动，波长是多少？",
    options: [
      "2.4 m",
      "1.2 m",
      "0.6 m",
      "4.8 m"
    ],
    why: "基频时两端是相邻波节，弦长等于半个波长。"
  },
  {
    id: "physics-U2-05",
    unit: "physics-U2",
    en: "A charge of 18 C flows in 6 s. Find mean current.",
    zh: "6秒内通过18库仑电荷，平均电流多少？",
    options: [
      "3 A",
      "108 A",
      "0.33 A",
      "12 A"
    ],
    why: "平均电流为通过的电荷量除以用时。"
  },
  {
    id: "physics-U2-06",
    unit: "physics-U2",
    en: "A 12 V supply is across a 6 Ω resistor. Find power.",
    zh: "6欧电阻两端电压12伏，功率多少？",
    options: [
      "24 W",
      "2 W",
      "72 W",
      "12 W"
    ],
    why: "电功率为电压平方除以电阻，即144除以6瓦。"
  },
  {
    id: "physics-U2-07",
    unit: "physics-U2",
    en: "Resistors of 3 Ω and 6 Ω are in parallel. Find total resistance.",
    zh: "3欧和6欧电阻并联，总电阻多少？",
    options: [
      "2 Ω",
      "9 Ω",
      "4.5 Ω",
      "18 Ω"
    ],
    why: "并联电阻的倒数为各电阻倒数之和，即二分之一。"
  },
  {
    id: "physics-U2-08",
    unit: "physics-U2",
    en: "Light frequency doubles. What happens to energy per photon?",
    zh: "光的频率加倍，单个光子的能量怎样变化？",
    options: [
      "Doubles",
      "Halves",
      "Quadruples",
      "Stays constant"
    ],
    why: "光子能量等于普朗克常量乘频率，两者成正比。"
  },
  {
    id: "physics-U3-01",
    unit: "physics-U3",
    en: "A 0.02 mm absolute uncertainty applies to a 2.50 mm diameter. Find percentage uncertainty.",
    zh: "直径2.50毫米，绝对不确定度0.02毫米，百分不确定度多少？",
    options: [
      "0.8%",
      "0.08%",
      "8%",
      "1.25%"
    ],
    why: "绝对不确定度除以测量值再乘100%，即0.02除以2.50乘100%。"
  },
  {
    id: "physics-U3-02",
    unit: "physics-U3",
    en: "Radius has a 3% uncertainty. Estimate the uncertainty in circular area.",
    zh: "半径百分不确定度3%，圆面积的百分不确定度近似多少？",
    options: [
      "6%",
      "3%",
      "9%",
      "1.5%"
    ],
    why: "面积与半径的平方成正比，小相对不确定度近似乘以指数2。"
  },
  {
    id: "physics-U3-03",
    unit: "physics-U3",
    en: "What does the gradient of force against extension give for a Hookean spring?",
    zh: "弹簧遵守胡克定律，力为纵轴、伸长量为横轴时斜率代表什么？",
    options: [
      "Spring constant",
      "Elastic energy",
      "Original length",
      "Elastic limit"
    ],
    why: "在线性范围内F等于k乘x，力的变化除以伸长量变化为劲度系数。"
  },
  {
    id: "physics-U3-04",
    unit: "physics-U3",
    en: "A balance reads +0.03 g when empty. Correct a reading of 5.42 g.",
    zh: "空秤示数为正0.03克，读数5.42克应修正为多少？",
    options: [
      "5.39 g",
      "5.45 g",
      "5.42 g",
      "5.36 g"
    ],
    why: "正零点误差使示数偏大，每次读数减0.03克即可修正。"
  },
  {
    id: "physics-U3-05",
    unit: "physics-U3",
    en: "Why time 20 oscillations instead of one?",
    zh: "为什么测20次振动用时而不只测一次？",
    options: [
      "Lower relative timing uncertainty",
      "Remove all systematic errors",
      "Increase the true period",
      "Reduce amplitude to zero"
    ],
    why: "总时间变长而起停反应误差相近，故计时相对不确定度变小。"
  },
  {
    id: "physics-U3-06",
    unit: "physics-U3",
    en: "Which arrangement measures current and potential difference for a resistor correctly?",
    zh: "怎样连接电表才能正确测电阻中的电流及两端电压？",
    options: [
      "Ammeter series, voltmeter parallel",
      "Both in series",
      "Both in parallel",
      "Ammeter parallel, voltmeter series"
    ],
    why: "电流表串联使待测电流流经它，电压表并联比较电阻两端电势。"
  },
  {
    id: "physics-U3-07",
    unit: "physics-U3",
    en: "Why read a ruler with the line of sight normal to its scale?",
    zh: "读刻度尺时为什么视线要垂直于刻度面？",
    options: [
      "Reduce parallax",
      "Increase resolution",
      "Remove zero error",
      "Stop thermal expansion"
    ],
    why: "斜视会使物体边缘与刻度相对错位，垂直观察可减小视差。"
  },
  {
    id: "physics-U3-08",
    unit: "physics-U3",
    en: "Repeated times are 1.8, 2.0 and 2.2 s. Estimate uncertainty using half the range.",
    zh: "重复计时1.8、2.0、2.2秒，按极差的一半估算不确定度。",
    options: [
      "0.2 s",
      "0.4 s",
      "0.1 s",
      "2.0 s"
    ],
    why: "最大值减最小值得0.4秒，取其一半得到0.2秒。"
  },
  {
    id: "physics-U4-01",
    unit: "physics-U4",
    en: "A 2 kg trolley at 6 m/s sticks to a 1 kg trolley at rest. No external impulse. Find final speed.",
    zh: "2千克小车以6米每秒与静止的1千克小车粘合，外冲量为零，末速率多少？",
    options: [
      "4 m/s",
      "3 m/s",
      "6 m/s",
      "12 m/s"
    ],
    why: "总动量为12千克米每秒，粘合后总质量3千克，故共同速度为4米每秒。"
  },
  {
    id: "physics-U4-02",
    unit: "physics-U4",
    en: "An object moves at 6 m/s in a circle of radius 3 m. Find centripetal acceleration.",
    zh: "物体以6米每秒在半径3米的圆上运动，向心加速度多大？",
    options: [
      "12 m/s²",
      "2 m/s²",
      "18 m/s²",
      "3 m/s²"
    ],
    why: "向心加速度为速率平方除以半径，即36除以3。"
  },
  {
    id: "physics-U4-03",
    unit: "physics-U4",
    en: "An electric field has strength 500 N/C. Find the force magnitude on 4 µC.",
    zh: "电场强度500牛每库，4微库电荷受力多大？",
    options: [
      "2 mN",
      "2 N",
      "125 N",
      "20 mN"
    ],
    why: "电场力大小为场强乘电荷量绝对值，得到0.002牛。"
  },
  {
    id: "physics-U4-04",
    unit: "physics-U4",
    en: "Find energy stored in a 4 µF capacitor charged to 10 V.",
    zh: "4微法电容器充电至10伏，储能多少？",
    options: [
      "200 µJ",
      "400 µJ",
      "40 µJ",
      "20 µJ"
    ],
    why: "电容器储能为电容乘电压平方的一半。"
  },
  {
    id: "physics-U4-05",
    unit: "physics-U4",
    en: "A 2 kΩ resistor and 50 µF capacitor form an RC circuit. Find its time constant.",
    zh: "2千欧电阻与50微法电容组成RC电路，时间常数是多少？",
    options: [
      "0.1 s",
      "100 s",
      "0.01 s",
      "10 s"
    ],
    why: "时间常数为电阻乘电容，2000乘0.00005得0.1秒。"
  },
  {
    id: "physics-U4-06",
    unit: "physics-U4",
    en: "Which motion gives zero magnetic force on a moving proton in a uniform magnetic field?",
    zh: "质子在匀强磁场中沿哪个方向运动时磁力为零？",
    options: [
      "Parallel to the field",
      "At 90° to the field",
      "At 45° to the field",
      "At 30° to the field"
    ],
    why: "磁力大小含速度与磁场夹角的正弦，平行时正弦为零。"
  },
  {
    id: "physics-U4-07",
    unit: "physics-U4",
    en: "Flux linkage changes by 0.24 Wb in 0.08 s. Find mean induced emf magnitude.",
    zh: "磁通匝链数在0.08秒内变化0.24韦伯，平均感应电动势大小为多少？",
    options: [
      "3 V",
      "0.0192 V",
      "0.33 V",
      "30 V"
    ],
    why: "法拉第定律给出电动势大小为磁通匝链数变化量除以对应时间。"
  },
  {
    id: "physics-U4-08",
    unit: "physics-U4",
    en: "Which quarks make up a proton?",
    zh: "质子的夸克组成是什么？",
    options: [
      "uud",
      "udd",
      "uuu",
      "ddd"
    ],
    why: "两个上夸克与一个下夸克的电荷相加为一个正元电荷。"
  },
  {
    id: "physics-U5-01",
    unit: "physics-U5",
    en: "Heat 0.5 kg of water by 10 K with c = 4200 J/(kg K). Find energy supplied without losses.",
    zh: "0.5千克水升温10开尔文，比热容4200焦每千克每开尔文，无损耗需多少热量？",
    options: [
      "21 kJ",
      "42 kJ",
      "2.1 kJ",
      "84 kJ"
    ],
    why: "热量等于质量、比热容与温差的乘积，得到21000焦。"
  },
  {
    id: "physics-U5-02",
    unit: "physics-U5",
    en: "An ideal gas at fixed volume and amount warms from 300 K to 450 K. Find final/initial pressure.",
    zh: "定量理想气体体积不变，从300开尔文升至450开尔文，末压与初压之比是多少？",
    options: [
      "1.5",
      "0.67",
      "2.25",
      "1.15"
    ],
    why: "定容时压强与热力学温度成正比，比例为450除以300。"
  },
  {
    id: "physics-U5-03",
    unit: "physics-U5",
    en: "An isotope has half-life 6 h. What fraction remains after 18 h?",
    zh: "某核素半衰期6小时，18小时后剩下初始核数的几分之几？",
    options: [
      "1/8",
      "1/6",
      "1/3",
      "1/4"
    ],
    why: "18小时包含3个半衰期，未衰变核数变为原来的二分之一的三次方。"
  },
  {
    id: "physics-U5-04",
    unit: "physics-U5",
    en: "Which radiation is a helium nucleus?",
    zh: "哪种辐射粒子是氦原子核？",
    options: [
      "Alpha",
      "Beta minus",
      "Gamma",
      "Beta plus"
    ],
    why: "α粒子含两个质子和两个中子，是氦4原子核。"
  },
  {
    id: "physics-U5-05",
    unit: "physics-U5",
    en: "Which relation defines simple harmonic motion about x = 0?",
    zh: "哪项关系定义了平衡点为 x = 0 的简谐运动？",
    options: [
      "a = −ω²x",
      "a = ω²x",
      "v = −ω²x",
      "a = constant"
    ],
    why: "加速度与位移成正比且方向相反，始终指向平衡位置。"
  },
  {
    id: "physics-U5-06",
    unit: "physics-U5",
    en: "Distance from a point mass doubles. What happens to gravitational field strength?",
    zh: "到质点的距离加倍，引力场强大小如何变化？",
    options: [
      "Falls to one quarter",
      "Halves",
      "Doubles",
      "Quadruples"
    ],
    why: "点质量的引力场强与距离平方成反比。"
  },
  {
    id: "physics-U5-07",
    unit: "physics-U5",
    en: "A star’s observed peak wavelength halves. By Wien’s law, what happens to its temperature, ignoring redshift?",
    zh: "忽略红移，恒星峰值波长减半，据维恩定律其温度怎样变化？",
    options: [
      "Doubles",
      "Halves",
      "Quadruples",
      "Stays constant"
    ],
    why: "峰值波长与绝对温度的乘积为常量，峰值波长减半则温度加倍。"
  },
  {
    id: "physics-U5-08",
    unit: "physics-U5",
    en: "A galaxy’s line shifts from 500 nm to 510 nm. Find redshift z.",
    zh: "星系谱线从静止波长500纳米移至510纳米，红移量z是多少？",
    options: [
      "0.020",
      "0.98",
      "1.02",
      "0.20"
    ],
    why: "红移量为波长增加量除以静止波长，10除以500等于0.02。"
  },
  {
    id: "physics-U6-01",
    unit: "physics-U6",
    en: "A graph of ln V against t is plotted for a discharging capacitor. What is its gradient?",
    zh: "电容放电时，以ln V为纵轴、t为横轴，斜率是什么？",
    options: [
      "−1/(RC)",
      "−RC",
      "1/(RC)",
      "ln V₀"
    ],
    why: "将指数衰减式取自然对数，得到ln V等于ln V₀减t除以RC。"
  },
  {
    id: "physics-U6-02",
    unit: "physics-U6",
    en: "A pendulum follows T = 2π√(L/g). Which plot has gradient 4π²/g?",
    zh: "单摆满足 T = 2π√(L/g)，哪张图的斜率为4π²/g？",
    options: [
      "T² against L",
      "T against L",
      "L against T²",
      "T against L²"
    ],
    why: "周期公式两边平方得T²=(4π²/g)L，故纵轴为周期平方。"
  },
  {
    id: "physics-U6-03",
    unit: "physics-U6",
    en: "Counts with a source are 420 in 60 s. Background is 1.5 counts/s. Find net rate.",
    zh: "带源60秒计数420次，本底每秒1.5次，净计数率为多少？",
    options: [
      "5.5 counts/s",
      "7 counts/s",
      "8.5 counts/s",
      "6.5 counts/s"
    ],
    why: "总计数率为每秒7次，扣除本底得到每秒5.5次。"
  },
  {
    id: "physics-U6-04",
    unit: "physics-U6",
    en: "The uncertainty in N counts is √N. Find percentage uncertainty for 400 counts.",
    zh: "计数N的不确定度为根号N，计数400次的百分不确定度为多少？",
    options: [
      "5%",
      "20%",
      "2%",
      "0.25%"
    ],
    why: "绝对不确定度为20次，除以400再乘100%得到5%。"
  },
  {
    id: "physics-U6-05",
    unit: "physics-U6",
    en: "A quantity obeys y = kxⁿ. On a log y against log x plot, what gives n?",
    zh: "已知 y = kxⁿ，在log y对log x图上，什么量给出n？",
    options: [
      "Gradient",
      "Vertical intercept",
      "Horizontal intercept",
      "Area underneath"
    ],
    why: "两边取相同底数的对数，得到log y等于log k加n乘log x。"
  },
  {
    id: "physics-U6-06",
    unit: "physics-U6",
    en: "A sensor samples every 2 ms. Find sampling frequency.",
    zh: "传感器每2毫秒采样一次，采样频率是多少？",
    options: [
      "500 Hz",
      "2 Hz",
      "50 Hz",
      "2000 Hz"
    ],
    why: "采样频率等于时间间隔的倒数，1除以0.002为500赫兹。"
  },
  {
    id: "physics-U6-07",
    unit: "physics-U6",
    en: "A best-fit gradient is 5.0 and the steepest allowed is 5.4. Use these to estimate percentage uncertainty.",
    zh: "最佳斜率5.0，最大可接受斜率5.4，按这两值估算斜率百分不确定度。",
    options: [
      "8%",
      "4%",
      "0.4%",
      "10%"
    ],
    why: "可接受极端值与最佳值相差0.4，除以最佳值5.0再乘100%。"
  },
  {
    id: "physics-U6-08",
    unit: "physics-U6",
    en: "In a specific heat experiment, heat loss is ignored and all electrical energy is assigned to the block. What bias results?",
    zh: "测比热容时忽略散热，把全部电能当作金属块吸热，会造成什么偏差？",
    options: [
      "Calculated c is too high",
      "Calculated c is too low",
      "No bias",
      "Mass becomes too large"
    ],
    why: "实际被金属块吸收的热量小于输入电能。用偏大的能量除以质量和温升会高估比热容。"
  },
  {
    id: "chem-U1-01",
    unit: "chem-U1",
    en: "How many neutrons are in chlorine-37 if the atomic number is 17?",
    zh: "氯的原子序数为17，氯37含多少中子？",
    options: [
      "20",
      "17",
      "37",
      "54"
    ],
    why: "质量数为质子数与中子数之和，37减17为20。"
  },
  {
    id: "chem-U1-02",
    unit: "chem-U1",
    en: "How many moles are in 11 g of CO₂ with molar mass 44 g/mol?",
    zh: "二氧化碳摩尔质量44克每摩尔，11克含多少摩尔？",
    options: [
      "0.25 mol",
      "4 mol",
      "0.5 mol",
      "2 mol"
    ],
    why: "物质的量等于质量除以摩尔质量，即11除以44。"
  },
  {
    id: "chem-U1-03",
    unit: "chem-U1",
    en: "What is the empirical formula of C₆H₁₂O₆?",
    zh: "C₆H₁₂O₆的最简式是什么？",
    options: [
      "CH₂O",
      "C₂H₄O₂",
      "C₆H₁₂O₆",
      "CHO"
    ],
    why: "把各元素原子数同时除以最大公因数6，比例为1比2比1。"
  },
  {
    id: "chem-U1-04",
    unit: "chem-U1",
    en: "Which ion has the same number of electrons as neon (Z = 10)?",
    zh: "哪个离子和氖原子（原子序数10）电子数相同？",
    options: [
      "Mg²⁺",
      "K⁺",
      "Cl⁻",
      "Li⁺"
    ],
    why: "镁的原子序数为12，失去两个电子后有10个电子。"
  },
  {
    id: "chem-U1-05",
    unit: "chem-U1",
    en: "What is the shape of a methane molecule?",
    zh: "甲烷分子的空间构型是什么？",
    options: [
      "Tetrahedral",
      "Square planar",
      "Trigonal pyramidal",
      "Bent"
    ],
    why: "中心碳原子周围四对成键电子等效，呈正四面体排列。"
  },
  {
    id: "chem-U1-06",
    unit: "chem-U1",
    en: "Why does molten sodium chloride conduct electricity?",
    zh: "熔融氯化钠为何能导电？",
    options: [
      "Ions are mobile",
      "Electrons leave nuclei",
      "Molecules dissociate into atoms",
      "Protons move between atoms"
    ],
    why: "熔化后离子脱离固定晶格，可在电场作用下定向移动。"
  },
  {
    id: "chem-U1-07",
    unit: "chem-U1",
    en: "Which compound shows E/Z isomerism?",
    zh: "哪种化合物存在E/Z异构？",
    options: [
      "But-2-ene",
      "But-1-ene",
      "Ethene",
      "2-Methylpropene"
    ],
    why: "双键两端的每个碳上都必须各连两个不同的基团，2-丁烯符合条件。"
  },
  {
    id: "chem-U1-08",
    unit: "chem-U1",
    en: "Which reaction type describes adding bromine to ethene?",
    zh: "溴与乙烯的加成属于哪类反应？",
    options: [
      "Electrophilic addition",
      "Nucleophilic substitution",
      "Free radical substitution",
      "Elimination"
    ],
    why: "双键的π电子云使溴分子极化并吸引亲电端，随后发生加成。"
  },
  {
    id: "chem-U2-01",
    unit: "chem-U2",
    en: "A reaction releases 85 kJ per mole. What is its molar enthalpy change?",
    zh: "反应每摩尔放热85千焦，摩尔焓变是多少？",
    options: [
      "−85 kJ/mol",
      "+85 kJ/mol",
      "0 kJ/mol",
      "−170 kJ/mol"
    ],
    why: "放热时反应体系焓降低，焓变取负值。"
  },
  {
    id: "chem-U2-02",
    unit: "chem-U2",
    en: "Breaking bonds requires 420 kJ and bond formation releases 510 kJ. Estimate ΔH.",
    zh: "断键吸热420千焦，成键放热510千焦，估算焓变。",
    options: [
      "−90 kJ",
      "+90 kJ",
      "+930 kJ",
      "−930 kJ"
    ],
    why: "反应焓变近似为断键吸收的能量减去成键释放的能量。"
  },
  {
    id: "chem-U2-03",
    unit: "chem-U2",
    en: "Which intermolecular force explains the unusually high boiling point of water?",
    zh: "哪种分子间作用力解释了水异常高的沸点？",
    options: [
      "Hydrogen bonding",
      "Ionic bonding",
      "Metallic bonding",
      "Covalent network"
    ],
    why: "水分子之间形成氢键，分离这些分子需要较多能量。"
  },
  {
    id: "chem-U2-04",
    unit: "chem-U2",
    en: "Which halogen is the strongest oxidising agent listed?",
    zh: "下列卤素单质中氧化性最强的是？",
    options: [
      "Cl₂",
      "Br₂",
      "I₂",
      "At₂"
    ],
    why: "沿第17族向下，原子半径和屏蔽作用增大，卤素得电子能力总体减弱。"
  },
  {
    id: "chem-U2-05",
    unit: "chem-U2",
    en: "What is the oxidation number of sulfur in SO₄²⁻?",
    zh: "硫酸根中硫的氧化数是多少？",
    options: [
      "+6",
      "+4",
      "−2",
      "+8"
    ],
    why: "四个氧的氧化数之和为负8，硫与氧的总和应为负2。"
  },
  {
    id: "chem-U2-06",
    unit: "chem-U2",
    en: "Which compound is a secondary alcohol?",
    zh: "哪一种是仲醇？",
    options: [
      "Propan-2-ol",
      "Propan-1-ol",
      "Methanol",
      "2-Methylpropan-2-ol"
    ],
    why: "2-丙醇中连接羟基的碳还连着两个碳原子和一个氢原子。"
  },
  {
    id: "chem-U2-07",
    unit: "chem-U2",
    en: "What does a catalyst change at fixed temperature?",
    zh: "温度恒定时催化剂改变什么？",
    options: [
      "Effective activation energy",
      "Overall enthalpy change",
      "Equilibrium constant",
      "Equilibrium composition"
    ],
    why: "催化剂提供活化能较低的反应途径，同时加快正逆反应。"
  },
  {
    id: "chem-U2-08",
    unit: "chem-U2",
    en: "For N₂ + 3H₂ ⇌ 2NH₃, which change favours ammonia at fixed temperature?",
    zh: "N₂ + 3H₂ ⇌ 2NH₃，温度恒定时哪个变化有利于生成氨？",
    options: [
      "Decrease container volume",
      "Increase container volume",
      "Add a catalyst",
      "Remove some hydrogen"
    ],
    why: "减小容积提高压强，平衡向气体总物质的量较少的一侧移动。"
  },
  {
    id: "chem-U3-01",
    unit: "chem-U3",
    en: "A burette starts at 1.20 cm³ and ends at 24.65 cm³. Find the titre.",
    zh: "滴定管初读数1.20毫升，末读数24.65毫升，滴定体积多少？",
    options: [
      "23.45 cm³",
      "25.85 cm³",
      "24.65 cm³",
      "23.55 cm³"
    ],
    why: "滴定管刻度自上向下增大，流出体积等于末读数减初读数。"
  },
  {
    id: "chem-U3-02",
    unit: "chem-U3",
    en: "Each of two burette readings has uncertainty ±0.05 cm³. Find maximum absolute uncertainty in the titre.",
    zh: "滴定管两次读数各有正负0.05毫升不确定度，滴定体积的最大绝对不确定度是多少？",
    options: [
      "±0.10 cm³",
      "±0.05 cm³",
      "±0.025 cm³",
      "±0.0025 cm³"
    ],
    why: "两个读数相减时，最大绝对不确定度为两次绝对不确定度之和。"
  },
  {
    id: "chem-U3-03",
    unit: "chem-U3",
    en: "A solution contains 0.020 mol in 250 cm³. Find concentration in mol/dm³.",
    zh: "250毫升溶液含溶质0.020摩尔，求摩尔每立方分米表示的浓度。",
    options: [
      "0.080",
      "0.0050",
      "0.80",
      "0.000080"
    ],
    why: "250毫升等于0.250立方分米，物质的量除以体积得0.080。"
  },
  {
    id: "chem-U3-04",
    unit: "chem-U3",
    en: "A salt gives a lilac flame. Which cation is indicated?",
    zh: "一种盐的焰色为淡紫色，提示含哪种阳离子？",
    options: [
      "K⁺",
      "Na⁺",
      "Ca²⁺",
      "Cu²⁺"
    ],
    why: "钾离子的特征焰色为淡紫色，钠为黄色，钙为砖红色。"
  },
  {
    id: "chem-U3-05",
    unit: "chem-U3",
    en: "Which silver halide is a cream precipitate?",
    zh: "哪种卤化银是奶油色沉淀？",
    options: [
      "AgBr",
      "AgCl",
      "AgI",
      "AgF"
    ],
    why: "溴化银呈奶油色，氯化银白色，碘化银黄色，氟化银易溶。"
  },
  {
    id: "chem-U3-06",
    unit: "chem-U3",
    en: "Which apparatus makes a solution up to an accurate fixed final volume?",
    zh: "配制溶液时，哪种仪器用于准确定容？",
    options: [
      "Volumetric flask",
      "Conical flask",
      "Beaker",
      "Test tube"
    ],
    why: "容量瓶按标线校准，适合配制准确固定体积的溶液。"
  },
  {
    id: "chem-U3-07",
    unit: "chem-U3",
    en: "A product mass is 6.4 g and theoretical yield 8.0 g. Find percentage yield.",
    zh: "实际产物6.4克，理论产量8.0克，百分产率是多少？",
    options: [
      "80%",
      "125%",
      "20%",
      "64%"
    ],
    why: "实际产量除以理论产量，再乘100%，得80%。"
  },
  {
    id: "chem-U3-08",
    unit: "chem-U3",
    en: "A thermometer reads 19.5 °C initially and 26.0 °C finally. Find temperature rise in kelvin.",
    zh: "温度计初读数19.5摄氏度，末读数26.0摄氏度，温升为多少开尔文？",
    options: [
      "6.5 K",
      "−6.5 K",
      "45.5 K",
      "279.65 K"
    ],
    why: "摄氏温差与开尔文温差数值相等，26.0减19.5为6.5。"
  },
  {
    id: "chem-U4-01",
    unit: "chem-U4",
    en: "Rate = k[A]²[B]. What is the overall order?",
    zh: "速率方程为 k[A]²[B]，总反应级数是多少？",
    options: [
      "3",
      "1",
      "2",
      "4"
    ],
    why: "速率方程中各反应物浓度的指数相加，2加1得3。"
  },
  {
    id: "chem-U4-02",
    unit: "chem-U4",
    en: "Doubling [A] alone quadruples the initial rate. What is the order in A?",
    zh: "仅将A浓度加倍，初速率变为四倍，对A的级数是多少？",
    options: [
      "2",
      "0",
      "1",
      "4"
    ],
    why: "若级数为n，则2的n次方等于4，故n等于2。"
  },
  {
    id: "chem-U4-03",
    unit: "chem-U4",
    en: "What is the unit of k for rate = k[A] with rate in mol dm⁻³ s⁻¹?",
    zh: "速率为 k[A]，速率单位为摩尔每立方分米每秒，k的单位是什么？",
    options: [
      "s⁻¹",
      "mol dm⁻³",
      "dm³ mol⁻¹ s⁻¹",
      "s"
    ],
    why: "速率除以浓度后浓度单位约去，只余每秒。"
  },
  {
    id: "chem-U4-04",
    unit: "chem-U4",
    en: "Which change increases the entropy of a pure substance?",
    zh: "哪种变化使纯物质的熵增加？",
    options: [
      "Melting",
      "Freezing",
      "Condensation",
      "Gas to solid"
    ],
    why: "固体熔为液体后粒子可采取的排列和运动状态增多，熵增加。"
  },
  {
    id: "chem-U4-05",
    unit: "chem-U4",
    en: "At 298 K, [H⁺] = 1.0 × 10⁻³ mol/dm³. Find pH.",
    zh: "298开尔文时氢离子浓度为1.0 × 10⁻³ mol/dm³，求pH。",
    options: [
      "3",
      "−3",
      "11",
      "0.003"
    ],
    why: "pH为氢离子浓度数值的常用对数取负，得到3。"
  },
  {
    id: "chem-U4-06",
    unit: "chem-U4",
    en: "Which pair forms an acidic buffer in comparable amounts?",
    zh: "下列哪一对物质以相近物质的量混合形成酸性缓冲液？",
    options: [
      "CH₃COOH and CH₃COONa",
      "HCl and NaCl",
      "NaOH and NaCl",
      "HNO₃ and KNO₃"
    ],
    why: "弱酸及其共轭碱能分别消耗少量加入的碱和酸，抵抗pH变化。"
  },
  {
    id: "chem-U4-07",
    unit: "chem-U4",
    en: "For H₂ + I₂ ⇌ 2HI in the gas phase, write Kc.",
    zh: "对于气相反应 H₂ + I₂ ⇌ 2HI，Kc怎样表示？",
    options: [
      "[HI]²/([H₂][I₂])",
      "[HI]/([H₂][I₂])",
      "[H₂][I₂]/[HI]²",
      "[HI]²/[H₂]"
    ],
    why: "平衡常数以生成物平衡浓度幂的乘积除以反应物的，指数为化学计量数。"
  },
  {
    id: "chem-U4-08",
    unit: "chem-U4",
    en: "Which carbon atom can be a chiral centre in a simple organic molecule?",
    zh: "简单有机分子中的哪种碳原子可以成为手性中心？",
    options: [
      "Four different groups attached",
      "Two identical groups attached",
      "A carbonyl carbon",
      "A carbon in a triple bond"
    ],
    why: "四面体碳连接四种不同基团时，镜像通常不能与原结构重合。"
  },
  {
    id: "chem-U5-01",
    unit: "chem-U5",
    en: "Two standard reduction potentials are +0.80 V and +0.34 V. Find the positive standard cell emf.",
    zh: "两个标准还原电势为正0.80伏和正0.34伏，求正的标准电池电动势。",
    options: [
      "0.46 V",
      "1.14 V",
      "−0.46 V",
      "0.23 V"
    ],
    why: "用阴极较正的还原电势减去阳极的还原电势。"
  },
  {
    id: "chem-U5-02",
    unit: "chem-U5",
    en: "In a galvanic cell, where does oxidation occur?",
    zh: "原电池中氧化反应发生在哪里？",
    options: [
      "Anode",
      "Cathode",
      "Salt bridge",
      "Voltmeter"
    ],
    why: "阳极发生失电子的氧化反应，原电池中阳极为负极。"
  },
  {
    id: "chem-U5-03",
    unit: "chem-U5",
    en: "What is the oxidation state of Fe in [Fe(CN)₆]⁴⁻?",
    zh: "配离子[Fe(CN)₆]⁴⁻中铁的氧化数是多少？",
    options: [
      "+2",
      "+3",
      "+4",
      "+6"
    ],
    why: "六个氰根共带六个负电荷，总电荷为负4，铁应为正2价。"
  },
  {
    id: "chem-U5-04",
    unit: "chem-U5",
    en: "What is the coordination number of cobalt in [Co(NH₃)₆]³⁺?",
    zh: "配离子[Co(NH₃)₆]³⁺中钴的配位数是多少？",
    options: [
      "6",
      "3",
      "9",
      "18"
    ],
    why: "六个单齿氨配体各用一个氮原子与中心金属形成配位键。"
  },
  {
    id: "chem-U5-05",
    unit: "chem-U5",
    en: "Why are many transition-metal complexes coloured?",
    zh: "许多过渡金属配合物为何有颜色？",
    options: [
      "Visible light promotes d electrons",
      "All electrons are paired",
      "Nuclei emit visible light",
      "All wavelengths pass equally"
    ],
    why: "配体使d轨道能级分裂，电子跃迁吸收特定波长可见光。"
  },
  {
    id: "chem-U5-06",
    unit: "chem-U5",
    en: "Which reaction type is typical for benzene with an electrophile?",
    zh: "苯与亲电试剂的典型反应类型是什么？",
    options: [
      "Electrophilic substitution",
      "Nucleophilic addition",
      "Elimination",
      "Addition polymerisation"
    ],
    why: "苯环取代后可恢复离域π电子体系，因而通常倾向于取代。"
  },
  {
    id: "chem-U5-07",
    unit: "chem-U5",
    en: "Why can a simple amine act as a base?",
    zh: "简单胺为什么能作碱？",
    options: [
      "Nitrogen can accept H⁺",
      "Carbon releases electrons freely",
      "Nitrogen always carries charge",
      "It contains an O–H bond"
    ],
    why: "氮原子带有孤电子对，能与质子形成配位键。"
  },
  {
    id: "chem-U5-08",
    unit: "chem-U5",
    en: "Which linkage forms when a diamine reacts with a dicarboxylic acid to form a polymer?",
    zh: "二胺与二羧酸缩聚形成哪种连接基团？",
    options: [
      "–CONH–",
      "–COO–",
      "–O–",
      "–C=C–"
    ],
    why: "羧基与氨基缩合形成酰胺键，相应聚合物为聚酰胺。"
  },
  {
    id: "chem-U6-01",
    unit: "chem-U6",
    en: "Three titres are 22.40, 22.45 and 23.20 cm³. Find the mean of the closest pair before rounding.",
    zh: "三次滴定为22.40、22.45和23.20毫升，最接近两次的未舍入均值是多少？",
    options: [
      "22.425 cm³",
      "22.825 cm³",
      "22.683 cm³",
      "22.800 cm³"
    ],
    why: "最接近的两次相差0.05毫升，取22.40与22.45的平均值。"
  },
  {
    id: "chem-U6-02",
    unit: "chem-U6",
    en: "Why extrapolate a cooling line back to the mixing time in calorimetry?",
    zh: "量热时为什么将冷却曲线外推至混合时刻？",
    options: [
      "Estimate heat loss correction",
      "Find the reactant mass",
      "Increase reaction yield",
      "Change heat capacity"
    ],
    why: "外推能估算若没有向环境散热时应达到的温度。"
  },
  {
    id: "chem-U6-03",
    unit: "chem-U6",
    en: "A chromatogram has Rf = 0.70 with solvent front 80 mm from origin. Find the spot distance.",
    zh: "色谱中Rf为0.70，溶剂前沿距起点80毫米，斑点移动多远？",
    options: [
      "56 mm",
      "114 mm",
      "70 mm",
      "24 mm"
    ],
    why: "斑点移动距离为Rf乘溶剂前沿移动距离，即0.70乘80。"
  },
  {
    id: "chem-U6-04",
    unit: "chem-U6",
    en: "A pure reference melts at 120 °C. Which range suggests the purest matching sample?",
    zh: "纯品参考熔点120摄氏度，哪个区间最符合高纯度同种样品？",
    options: [
      "119.8–120.2 °C",
      "105–116 °C",
      "111–120 °C",
      "115–118 °C"
    ],
    why: "较纯固体通常熔程窄且接近文献熔点，杂质往往降低并拓宽熔程。"
  },
  {
    id: "chem-U6-05",
    unit: "chem-U6",
    en: "A calibration line is A = 0.20c with c in mmol/L. Find c if A = 0.60.",
    zh: "校准直线 A = 0.20c，c单位为毫摩尔每升，A为0.60时c是多少？",
    options: [
      "3 mmol/L",
      "0.12 mmol/L",
      "0.33 mmol/L",
      "1.2 mmol/L"
    ],
    why: "将吸光度0.60除以校准线斜率0.20得到3。"
  },
  {
    id: "chem-U6-06",
    unit: "chem-U6",
    en: "What can be calculated from the gradient of ln k against 1/T in an Arrhenius plot?",
    zh: "按阿伦尼乌斯方程作ln k对1/T的图，能从斜率求出什么？",
    options: [
      "Activation energy",
      "Initial concentration",
      "Product mass",
      "Equilibrium yield"
    ],
    why: "阿伦尼乌斯直线的斜率为负活化能除以气体常量。"
  },
  {
    id: "chem-U6-07",
    unit: "chem-U6",
    en: "Which reading is needed to find the initial rate from a concentration-time curve for a product?",
    zh: "根据生成物浓度随时间的曲线，怎样求初速率？",
    options: [
      "Tangent gradient at t = 0",
      "Area under the curve",
      "Final concentration only",
      "Time to completion only"
    ],
    why: "瞬时速率是曲线切线斜率，初速率应在反应开始时取值。"
  },
  {
    id: "chem-U6-08",
    unit: "chem-U6",
    en: "A sample of mass 2.00 g contains 1.70 g of the desired compound. Find percentage purity.",
    zh: "2.00克样品中目标物质为1.70克，百分纯度是多少？",
    options: [
      "85%",
      "15%",
      "117.6%",
      "58.8%"
    ],
    why: "目标物质量除以样品总质量再乘100%，即1.70除以2.00乘100%。"
  },
  {
    id: "bio-U1-01",
    unit: "bio-U1",
    en: "What links two glucose units in maltose?",
    zh: "麦芽糖中两个葡萄糖由什么键相连？",
    options: [
      "Glycosidic bond",
      "Ester bond",
      "Peptide bond",
      "Phosphodiester bond"
    ],
    why: "两个 α-葡萄糖缩合脱水，形成 α-1,4 糖苷键。"
  },
  {
    id: "bio-U1-02",
    unit: "bio-U1",
    en: "Which element occurs in every amino acid but not in glucose?",
    zh: "所有氨基酸都含有而葡萄糖没有哪种元素？",
    options: [
      "Nitrogen",
      "Sulfur",
      "Carbon",
      "Oxygen"
    ],
    why: "氨基含氮，葡萄糖只含碳、氢和氧。并非所有氨基酸都含硫。"
  },
  {
    id: "bio-U1-03",
    unit: "bio-U1",
    en: "Which vessel normally carries oxygenated blood into the adult human heart?",
    zh: "哪条血管通常将富氧血液送入成人心脏？",
    options: [
      "Pulmonary vein",
      "Pulmonary artery",
      "Aorta",
      "Vena cava"
    ],
    why: "肺静脉将血液从肺送至左心房。静脉按血流方向命名。"
  },
  {
    id: "bio-U1-04",
    unit: "bio-U1",
    en: "A heart pumps 70 cm³ per beat at 80 beats per minute. Find its output.",
    zh: "每搏输出70立方厘米，每分钟80次，心输出量是多少？",
    options: [
      "5.6 L/min",
      "0.56 L/min",
      "56 L/min",
      "1.5 L/min"
    ],
    why: "每搏量乘心率得每分钟5600立方厘米，换算为5.6升。"
  },
  {
    id: "bio-U1-05",
    unit: "bio-U1",
    en: "Which process requires ATP directly?",
    zh: "哪个过程直接消耗ATP？",
    options: [
      "Sodium-potassium pump",
      "Osmosis",
      "Simple diffusion",
      "Channel diffusion"
    ],
    why: "钠钾泵水解ATP，逆电化学梯度转运离子。其余为被动运输。"
  },
  {
    id: "bio-U1-06",
    unit: "bio-U1",
    en: "Which base pairs with guanine in double-stranded DNA?",
    zh: "双链DNA中与鸟嘌呤配对的是？",
    options: [
      "Cytosine",
      "Thymine",
      "Uracil",
      "Adenine"
    ],
    why: "鸟嘌呤与胞嘧啶以三个氢键配对。腺嘌呤与胸腺嘧啶配对。"
  },
  {
    id: "bio-U1-07",
    unit: "bio-U1",
    en: "Two carriers of an autosomal recessive disorder have a child. Risk of disease?",
    zh: "两位常染色体隐性病携带者生育一胎，患病概率多大？",
    options: [
      "25%",
      "0%",
      "50%",
      "75%"
    ],
    why: "Aa与Aa杂交，子代基因型AA、Aa、aa比例为1比2比1，只有aa患病。"
  },
  {
    id: "bio-U1-08",
    unit: "bio-U1",
    en: "What happens when a red blood cell enters pure water?",
    zh: "红细胞进入纯水会怎样？",
    options: [
      "Swells by osmosis",
      "Shrinks by osmosis",
      "Forms a cell wall",
      "Pumps water out"
    ],
    why: "纯水水势较高，水经渗透进入细胞。红细胞没有细胞壁，可能破裂。"
  },
  {
    id: "bio-U1-09",
    unit: "bio-U1",
    en: "What joins glycerol to a fatty acid in a triglyceride?",
    zh: "甘油三酯中甘油和脂肪酸由什么键相连？",
    options: [
      "Ester bond",
      "Hydrogen bond",
      "Peptide bond",
      "Ionic bond"
    ],
    why: "羧基与羟基缩合形成酯键，一个甘油三酯含三个酯键。"
  },
  {
    id: "bio-U1-10",
    unit: "bio-U1",
    en: "Which feature of alveoli shortens the diffusion path?",
    zh: "肺泡的哪一特点缩短气体扩散距离？",
    options: [
      "Thin epithelium",
      "Many alveoli",
      "Rich blood supply",
      "Rapid ventilation"
    ],
    why: "单层薄上皮使扩散距离短。血流和通气主要维持浓度差。"
  },
  {
    id: "bio-U1-11",
    unit: "bio-U1",
    en: "Which molecule carries a codon sequence from nucleus to ribosome?",
    zh: "哪种分子将密码子序列从细胞核带至核糖体？",
    options: [
      "mRNA",
      "tRNA",
      "DNA polymerase",
      "ATP"
    ],
    why: "转录产生信使RNA，经核孔进入细胞质，为翻译提供模板。"
  },
  {
    id: "bio-U1-12",
    unit: "bio-U1",
    en: "How does defective CFTR directly affect airway cells?",
    zh: "CFTR功能缺陷直接影响气道细胞的哪项功能？",
    options: [
      "Chloride transport",
      "Haemoglobin binding",
      "DNA replication",
      "Fat hydrolysis"
    ],
    why: "CFTR是氯离子通道，氯离子分泌减少会影响水的移动，使黏液变稠。"
  },
  {
    id: "bio-U2-01",
    unit: "bio-U2",
    en: "Where are secreted proteins usually synthesised?",
    zh: "分泌蛋白通常在哪里合成？",
    options: [
      "Ribosomes on rough ER",
      "Golgi vesicles",
      "Lysosomes",
      "Centrioles"
    ],
    why: "粗面内质网上的核糖体合成分泌蛋白，高尔基体随后加工和分选。"
  },
  {
    id: "bio-U2-02",
    unit: "bio-U2",
    en: "Which structure is found in bacteria but not animal cells?",
    zh: "哪种结构可见于细菌而动物细胞没有？",
    options: [
      "Peptidoglycan wall",
      "Nuclear envelope",
      "Cell membrane",
      "Mitochondrion"
    ],
    why: "多数细菌具有肽聚糖细胞壁。动物细胞没有细胞壁。"
  },
  {
    id: "bio-U2-03",
    unit: "bio-U2",
    en: "What separates during anaphase I of meiosis?",
    zh: "减数第一次分裂后期分离的是？",
    options: [
      "Homologous chromosomes",
      "Sister chromatids",
      "DNA strands",
      "Ribosomal subunits"
    ],
    why: "同源染色体移向两极，姐妹染色单体在减数第二次分裂才分离。"
  },
  {
    id: "bio-U2-04",
    unit: "bio-U2",
    en: "What does crossing over exchange?",
    zh: "减数分裂的交叉互换交换什么？",
    options: [
      "DNA of non-sister chromatids",
      "Whole nuclei",
      "Ribosomes",
      "Cell membranes"
    ],
    why: "同源染色体的非姐妹染色单体交换对应片段，产生新的等位基因组合。"
  },
  {
    id: "bio-U2-05",
    unit: "bio-U2",
    en: "Which enzyme source helps a sperm penetrate the egg coat?",
    zh: "精子中何处的酶有助于穿透卵细胞外层？",
    options: [
      "Acrosome",
      "Flagellum",
      "Midpiece",
      "Nucleus"
    ],
    why: "精子头部顶体释放水解酶，有助于穿过透明带。"
  },
  {
    id: "bio-U2-06",
    unit: "bio-U2",
    en: "Why do genetically identical cells specialise differently?",
    zh: "基因相同的细胞为何能分化成不同类型？",
    options: [
      "Different gene expression",
      "Different genetic codes",
      "Loss of all introns",
      "Doubling every gene"
    ],
    why: "不同基因被激活或抑制，细胞合成不同的蛋白质而发生分化。"
  },
  {
    id: "bio-U2-07",
    unit: "bio-U2",
    en: "Which polymer forms plant cell wall microfibrils?",
    zh: "植物细胞壁微纤丝由什么聚合物构成？",
    options: [
      "Cellulose",
      "Glycogen",
      "Amylose",
      "Chitin"
    ],
    why: "纤维素直链之间以氢键结合形成微纤丝，提供抗拉强度。"
  },
  {
    id: "bio-U2-08",
    unit: "bio-U2",
    en: "What is the function of lignin in xylem vessels?",
    zh: "木质部导管中的木质素有何作用？",
    options: [
      "Resists collapse",
      "Synthesises sucrose",
      "Opens stomata",
      "Digests starch"
    ],
    why: "木质素强化导管壁，防止导管在运输水分的负压下塌陷。"
  },
  {
    id: "bio-U2-09",
    unit: "bio-U2",
    en: "Which mineral ion is required to make chlorophyll directly?",
    zh: "合成叶绿素直接需要哪种矿物离子？",
    options: [
      "Mg²⁺",
      "Na⁺",
      "K⁺",
      "Cl⁻"
    ],
    why: "镁离子位于叶绿素分子环结构的中央，缺镁使叶片黄化。"
  },
  {
    id: "bio-U2-10",
    unit: "bio-U2",
    en: "Which measure counts different species in a habitat?",
    zh: "什么指标统计生境内不同物种的数量？",
    options: [
      "Species richness",
      "Population density",
      "Allele frequency",
      "Biomass"
    ],
    why: "物种丰富度只数物种种数，不反映各物种的相对数量。"
  },
  {
    id: "bio-U2-11",
    unit: "bio-U2",
    en: "A drought favours plants with waxy leaves. What must be true for evolution?",
    zh: "干旱有利于蜡质叶植物，发生这种适应性进化需要什么条件？",
    options: [
      "The trait is heritable",
      "All plants survive equally",
      "The leaves grow faster",
      "No variation exists"
    ],
    why: "可遗传差异导致繁殖成功率不同，相关等位基因频率才能逐代改变。"
  },
  {
    id: "bio-U2-12",
    unit: "bio-U2",
    en: "Which is an example of ex situ conservation?",
    zh: "哪项属于迁地保护？",
    options: [
      "Seed bank",
      "National park in habitat",
      "Wildlife corridor",
      "Marine reserve"
    ],
    why: "种子库在原生境外保存种质。其他措施在自然生境内实施。"
  },
  {
    id: "bio-U3-01",
    unit: "bio-U3",
    en: "A 4 mm image shows a 20 µm cell. What is the magnification?",
    zh: "细胞实际长20微米，像长4毫米，放大倍数为多少？",
    options: [
      "×200",
      "×5",
      "×20",
      "×800"
    ],
    why: "像长换算为4000微米，再除以20微米，得到200倍。"
  },
  {
    id: "bio-U3-02",
    unit: "bio-U3",
    en: "Which instrument delivers 25.00 cm³ most precisely in one transfer?",
    zh: "一次准确移取25.00毫升液体应选哪种仪器？",
    options: [
      "25 cm³ volumetric pipette",
      "100 cm³ beaker",
      "Measuring cylinder",
      "Dropping pipette"
    ],
    why: "单标线移液管专为准确转移固定体积而校准。"
  },
  {
    id: "bio-U3-03",
    unit: "bio-U3",
    en: "Why use a water bath in an enzyme pH investigation?",
    zh: "研究pH对酶的影响时为什么用水浴？",
    options: [
      "Keep temperature constant",
      "Set the pH",
      "Measure gas volume",
      "Increase substrate mass"
    ],
    why: "保持温度恒定，减少温度对酶活性的干扰。pH由缓冲液调节。"
  },
  {
    id: "bio-U3-04",
    unit: "bio-U3",
    en: "Potato mass changes from 2.50 g to 2.25 g. Find percentage change.",
    zh: "马铃薯质量从2.50克变为2.25克，百分比变化是多少？",
    options: [
      "−10%",
      "−11.1%",
      "+10%",
      "−0.25%"
    ],
    why: "用末值减初值，再除以初值并乘100%，得到负10%。"
  },
  {
    id: "bio-U3-05",
    unit: "bio-U3",
    en: "Why blot potato cylinders before reweighing them?",
    zh: "再次称量马铃薯条前为什么要吸去表面水分？",
    options: [
      "Remove external solution",
      "Stop all respiration",
      "Raise water potential",
      "Destroy cell walls"
    ],
    why: "附着的溶液也会被称量。统一吸干表面，能更准确反映组织质量变化。"
  },
  {
    id: "bio-U3-06",
    unit: "bio-U3",
    en: "Which control tests whether a starch solution breaks down without amylase?",
    zh: "哪个对照可检验淀粉在无淀粉酶时是否分解？",
    options: [
      "Replace enzyme with water",
      "Double the enzyme",
      "Add more starch",
      "Heat the test sample"
    ],
    why: "用等体积水替代酶液，其他条件相同，观察无酶时是否发生分解。"
  },
  {
    id: "bio-U3-07",
    unit: "bio-U3",
    en: "In 240 cells, 36 are dividing. What is the mitotic index as a percentage?",
    zh: "240个细胞中36个正在分裂，有丝分裂指数为百分之几？",
    options: [
      "15%",
      "6.7%",
      "36%",
      "85%"
    ],
    why: "分裂期细胞数除以所有观察到的细胞数，36除以240为0.15。"
  },
  {
    id: "bio-U3-08",
    unit: "bio-U3",
    en: "How does a colorimeter blank improve a reading?",
    zh: "比色计用空白样校零有什么作用？",
    options: [
      "Corrects solvent absorbance",
      "Raises dye concentration",
      "Removes random variation",
      "Changes the wavelength"
    ],
    why: "空白样含相同溶剂和背景试剂，校零可扣除它们对吸光度的贡献。"
  },
  {
    id: "bio-U3-09",
    unit: "bio-U3",
    en: "A dye absorbs green light most strongly. Which filter is best for sensitivity?",
    zh: "染料对绿光吸收最强，选什么滤光片最灵敏？",
    options: [
      "Green",
      "Red",
      "Blue",
      "Violet"
    ],
    why: "吸收最强的波段，对相同浓度变化通常有更大的吸光度变化。"
  },
  {
    id: "bio-U3-10",
    unit: "bio-U3",
    en: "A fixed endpoint takes 40 s. Estimate relative rate using 1/t.",
    zh: "达到固定终点用40秒，以1/t估算相对速率。",
    options: [
      "0.025 s⁻¹",
      "0.04 s⁻¹",
      "2.5 s⁻¹",
      "40 s⁻¹"
    ],
    why: "达到相同终点所需时间越短，速率越高。1除以40等于0.025。"
  },
  {
    id: "bio-U3-11",
    unit: "bio-U3",
    en: "What reduces random error in an estimate of mean cell length?",
    zh: "什么做法能减小平均细胞长度估计中的随机误差？",
    options: [
      "Measure more randomly chosen cells",
      "Round every value",
      "Choose only large cells",
      "Use one sharp image"
    ],
    why: "随机增加样本量可减小均值的抽样误差。只选大细胞会导致偏倚。"
  },
  {
    id: "bio-U3-12",
    unit: "bio-U3",
    en: "Why use a root tip rather than mature root tissue to observe mitosis?",
    zh: "观察有丝分裂为什么选根尖而非成熟区？",
    options: [
      "More cells undergoing mitosis",
      "Larger vacuoles",
      "No cell walls",
      "More chlorophyll"
    ],
    why: "根尖分生区细胞频繁分裂，更容易观察到不同的分裂时期。"
  },
  {
    id: "bio-U4-01",
    unit: "bio-U4",
    en: "Which process releases oxygen during photosynthesis?",
    zh: "光合作用的哪个过程释放氧气？",
    options: [
      "Photolysis of water",
      "Carbon fixation",
      "ATP hydrolysis",
      "Reduction of GP"
    ],
    why: "水在光系统II处被分解，产生氧气、电子和氢离子。"
  },
  {
    id: "bio-U4-02",
    unit: "bio-U4",
    en: "Where does the Calvin cycle occur in a chloroplast?",
    zh: "卡尔文循环在叶绿体的什么部位进行？",
    options: [
      "Stroma",
      "Thylakoid lumen",
      "Outer membrane",
      "Intermembrane space"
    ],
    why: "基质含碳固定所需的酶。类囊体膜主要进行光依赖反应。"
  },
  {
    id: "bio-U4-03",
    unit: "bio-U4",
    en: "Which molecule combines with carbon dioxide in the Calvin cycle?",
    zh: "卡尔文循环中与二氧化碳结合的是哪种分子？",
    options: [
      "RuBP",
      "ATP",
      "NADP",
      "Glucose"
    ],
    why: "Rubisco催化五碳RuBP与二氧化碳结合，产物迅速分为两个三碳GP。"
  },
  {
    id: "bio-U4-04",
    unit: "bio-U4",
    en: "GPP is 950 and plant respiration is 280 in the same units. Find NPP.",
    zh: "同一单位下总初级生产力为950，植物呼吸消耗280，净初级生产力是多少？",
    options: [
      "670",
      "1230",
      "280",
      "950"
    ],
    why: "净初级生产力等于总初级生产力减去植物自身呼吸消耗。"
  },
  {
    id: "bio-U4-05",
    unit: "bio-U4",
    en: "Consumers gain 80 kJ from 1600 kJ in producer biomass. Find efficiency.",
    zh: "生产者生物量含1600千焦，消费者新增80千焦，传递效率是多少？",
    options: [
      "5%",
      "20%",
      "0.05%",
      "95%"
    ],
    why: "新增能量除以上一营养级能量，80除以1600再乘100%为5%。"
  },
  {
    id: "bio-U4-06",
    unit: "bio-U4",
    en: "Why can pioneer species help later plants colonise bare rock?",
    zh: "先锋物种为什么有助于后续植物在裸岩定居？",
    options: [
      "Add organic matter to soil",
      "Eliminate all decomposers",
      "Remove every water source",
      "Stop rock weathering"
    ],
    why: "先锋生物死亡后经分解增加有机质，使新生土壤更能储水并提供矿物质。"
  },
  {
    id: "bio-U4-07",
    unit: "bio-U4",
    en: "Which barrier can initiate allopatric speciation?",
    zh: "哪种变化能引发异域物种形成？",
    options: [
      "A river prevents gene flow",
      "More random mating",
      "Higher migration",
      "Identical selection everywhere"
    ],
    why: "地理隔离阻断基因交流，两群体长期独立演化后可能产生生殖隔离。"
  },
  {
    id: "bio-U4-08",
    unit: "bio-U4",
    en: "Which cells secrete large amounts of specific antibody?",
    zh: "哪种细胞大量分泌特异性抗体？",
    options: [
      "Plasma cells",
      "Cytotoxic T cells",
      "Red blood cells",
      "Platelets"
    ],
    why: "被激活的B细胞克隆增殖并分化为浆细胞，分泌相应抗体。"
  },
  {
    id: "bio-U4-09",
    unit: "bio-U4",
    en: "Why is the secondary antibody response usually faster?",
    zh: "二次免疫应答通常为何更快？",
    options: [
      "Memory cells remain",
      "The pathogen loses DNA",
      "All antigens disappear",
      "Phagocytes stop working"
    ],
    why: "记忆细胞遇到相同抗原后可迅速增殖分化，产生大量效应细胞。"
  },
  {
    id: "bio-U4-10",
    unit: "bio-U4",
    en: "Which enzyme copies HIV RNA into DNA?",
    zh: "哪种酶把HIV的RNA复制为DNA？",
    options: [
      "Reverse transcriptase",
      "DNA ligase",
      "Protease",
      "RNA polymerase"
    ],
    why: "逆转录酶以RNA为模板合成DNA，随后病毒DNA可整合入宿主基因组。"
  },
  {
    id: "bio-U4-11",
    unit: "bio-U4",
    en: "Why do short DNA fragments travel further in an agarose gel?",
    zh: "相同时间内，较短DNA片段为何在琼脂糖凝胶中移动更远？",
    options: [
      "Pass through pores more easily",
      "Carry a positive charge",
      "Bind more primers",
      "Have no phosphate groups"
    ],
    why: "凝胶像分子筛，短片段受阻较小。DNA带负电，移向正极。"
  },
  {
    id: "bio-U4-12",
    unit: "bio-U4",
    en: "Which process removes carbon dioxide from the atmosphere?",
    zh: "哪个过程从大气中吸收二氧化碳？",
    options: [
      "Photosynthesis",
      "Aerobic respiration",
      "Fossil fuel combustion",
      "Forest fires"
    ],
    why: "植物通过光合作用将二氧化碳中的碳固定为有机物，另外三项会释放二氧化碳。"
  },
  {
    id: "bio-U5-01",
    unit: "bio-U5",
    en: "Where does glycolysis take place?",
    zh: "糖酵解在哪里进行？",
    options: [
      "Cytoplasm",
      "Mitochondrial matrix",
      "Cristae",
      "Nucleus"
    ],
    why: "糖酵解在细胞质基质中把葡萄糖分解为丙酮酸。"
  },
  {
    id: "bio-U5-02",
    unit: "bio-U5",
    en: "What is the net ATP yield of glycolysis per glucose molecule?",
    zh: "每个葡萄糖分子经糖酵解净生成多少ATP？",
    options: [
      "2",
      "1",
      "4",
      "6"
    ],
    why: "前期消耗2个ATP，后期产生4个，净生成2个。"
  },
  {
    id: "bio-U5-03",
    unit: "bio-U5",
    en: "What is the final electron acceptor in aerobic respiration?",
    zh: "有氧呼吸的最终电子受体是什么？",
    options: [
      "Oxygen",
      "Carbon dioxide",
      "Pyruvate",
      "ATP"
    ],
    why: "氧在电子传递链末端接受电子并与氢离子结合形成水。"
  },
  {
    id: "bio-U5-04",
    unit: "bio-U5",
    en: "Why is pyruvate reduced to lactate during intense exercise?",
    zh: "剧烈运动时丙酮酸还原为乳酸有何作用？",
    options: [
      "Regenerates NAD",
      "Releases oxygen",
      "Removes all ATP",
      "Starts the Krebs cycle"
    ],
    why: "还原型NAD把氢转移给丙酮酸，再生氧化型NAD让糖酵解继续。"
  },
  {
    id: "bio-U5-05",
    unit: "bio-U5",
    en: "What do calcium ions bind to in contracting skeletal muscle?",
    zh: "骨骼肌收缩时钙离子与什么结合？",
    options: [
      "Troponin",
      "ATP synthase",
      "Haemoglobin",
      "Collagen"
    ],
    why: "钙结合肌钙蛋白，促使原肌球蛋白移动，露出肌动蛋白上的结合位点。"
  },
  {
    id: "bio-U5-06",
    unit: "bio-U5",
    en: "What stays the same length when a sarcomere shortens?",
    zh: "肌节缩短时哪一部分长度不变？",
    options: [
      "A band",
      "I band",
      "H zone",
      "Distance between Z lines"
    ],
    why: "粗细肌丝相对滑行，粗肌丝长度不变，因此暗带长度不变。"
  },
  {
    id: "bio-U5-07",
    unit: "bio-U5",
    en: "Which region of a resting heart normally sets its rhythm?",
    zh: "静息心脏的正常起搏点在哪里？",
    options: [
      "Sinoatrial node",
      "Atrioventricular valve",
      "Septum",
      "Aorta"
    ],
    why: "窦房结自发产生兴奋并传至心房，决定正常心律。"
  },
  {
    id: "bio-U5-08",
    unit: "bio-U5",
    en: "Tidal volume is 0.5 L and breathing rate is 14 per minute. Find minute ventilation.",
    zh: "潮气量为0.5升，每分钟呼吸14次，每分通气量是多少？",
    options: [
      "7 L/min",
      "14 L/min",
      "28 L/min",
      "3.5 L/min"
    ],
    why: "每分通气量等于潮气量乘呼吸频率，即0.5乘14。"
  },
  {
    id: "bio-U5-09",
    unit: "bio-U5",
    en: "What causes rapid depolarisation in a typical axon?",
    zh: "典型轴突快速去极化由什么引起？",
    options: [
      "Na⁺ enters",
      "K⁺ enters",
      "Na⁺ leaves",
      "Cl⁻ enters"
    ],
    why: "电压门控钠通道开放，钠离子内流，使膜内电位升高。"
  },
  {
    id: "bio-U5-10",
    unit: "bio-U5",
    en: "Which ion triggers neurotransmitter release at a chemical synapse?",
    zh: "化学突触中哪种离子触发递质释放？",
    options: [
      "Ca²⁺",
      "Cl⁻",
      "Fe²⁺",
      "Mg²⁺"
    ],
    why: "动作电位引起突触前膜钙通道开放，钙内流促使囊泡与膜融合。"
  },
  {
    id: "bio-U5-11",
    unit: "bio-U5",
    en: "Why does a shoot bend towards light?",
    zh: "植物茎为什么向光弯曲？",
    options: [
      "Shaded side elongates faster",
      "Lit side elongates faster",
      "Shaded side loses all auxin",
      "Both sides stop growing"
    ],
    why: "背光侧生长素较多，促进该侧细胞伸长，使茎弯向光源。"
  },
  {
    id: "bio-U5-12",
    unit: "bio-U5",
    en: "Which response helps cool a person in hot air when sweat can evaporate?",
    zh: "炎热环境下汗液可蒸发时，哪种反应帮助降温？",
    options: [
      "More sweat secretion",
      "Shivering",
      "Less sweating",
      "Higher metabolic rate"
    ],
    why: "汗液蒸发需要吸收热量，能带走皮肤表面的热。"
  },
  {
    id: "bio-U6-01",
    unit: "bio-U6",
    en: "Which variable belongs on the x-axis when changing light intensity to test its effect on photosynthesis?",
    zh: "改变光强研究光合作用，横轴应表示什么？",
    options: [
      "Light intensity",
      "Oxygen production rate",
      "Leaf colour",
      "Carbon uptake rate"
    ],
    why: "自变量为实验者改变的光强，通常标在横轴。"
  },
  {
    id: "bio-U6-02",
    unit: "bio-U6",
    en: "Why measure oxygen volume instead of counting bubbles from pondweed?",
    zh: "水草实验为何测氧气体积优于数气泡？",
    options: [
      "Bubble sizes vary",
      "Volume is always larger",
      "Bubbles contain no gas",
      "It stops respiration"
    ],
    why: "大小不同的气泡含气体体积不同，计数不一定反映总产气量。"
  },
  {
    id: "bio-U6-03",
    unit: "bio-U6",
    en: "Why use an alkali in a respirometer measuring oxygen uptake?",
    zh: "测耗氧量的呼吸计为何使用碱液？",
    options: [
      "Absorb carbon dioxide",
      "Release oxygen",
      "Supply glucose",
      "Increase respiration"
    ],
    why: "吸收呼吸产生的二氧化碳后，气体体积下降才能反映耗氧量。"
  },
  {
    id: "bio-U6-04",
    unit: "bio-U6",
    en: "A marker moves 8 mm along a tube of area 2 mm². Find gas volume change in magnitude.",
    zh: "标记液滴在截面积2平方毫米的管中移动8毫米，气体体积变化量为多少？",
    options: [
      "16 mm³",
      "4 mm³",
      "10 mm³",
      "32 mm³"
    ],
    why: "圆柱形气柱的体积变化量等于横截面积乘移动距离。"
  },
  {
    id: "bio-U6-05",
    unit: "bio-U6",
    en: "Which sampling method tracks plant distribution along a salt gradient?",
    zh: "沿盐度梯度研究植物分布应怎样取样？",
    options: [
      "Quadrats along a transect",
      "One quadrat at the edge",
      "Pick the tallest plants",
      "Collect only flowers"
    ],
    why: "沿样带等距放样方可比较不同盐度下的植物分布。"
  },
  {
    id: "bio-U6-06",
    unit: "bio-U6",
    en: "What does a Spearman coefficient of −0.94 suggest?",
    zh: "斯皮尔曼等级相关系数为负0.94说明什么？",
    options: [
      "Strong negative association",
      "Weak positive association",
      "No association",
      "Proof of causation"
    ],
    why: "接近负1表示较强负向单调关系，相关本身不证明因果。"
  },
  {
    id: "bio-U6-07",
    unit: "bio-U6",
    en: "Which test compares observed and expected phenotype counts?",
    zh: "比较表型观察频数与理论频数可用什么检验？",
    options: [
      "Chi-squared test",
      "Paired t-test",
      "Spearman correlation",
      "A mean only"
    ],
    why: "卡方拟合优度检验比较不同类别中的实际频数与预期频数。"
  },
  {
    id: "bio-U6-08",
    unit: "bio-U6",
    en: "A plant occurs in 9 of 15 quadrats. What is its percentage frequency?",
    zh: "一种植物在15个样方中的9个出现，出现频率百分比为多少？",
    options: [
      "60%",
      "40%",
      "15%",
      "6%"
    ],
    why: "记录到该物种的样方数除以总样方数，再乘100%，得到60%。"
  },
  {
    id: "bio-U6-09",
    unit: "bio-U6",
    en: "A spot moves 21 mm as solvent travels 60 mm. Calculate Rf.",
    zh: "色素斑点移动21毫米，溶剂前沿移动60毫米，Rf为多少？",
    options: [
      "0.35",
      "2.86",
      "0.21",
      "0.60"
    ],
    why: "两段距离都由原点算起。Rf为斑点距离除以溶剂前沿距离，无单位。"
  },
  {
    id: "bio-U6-10",
    unit: "bio-U6",
    en: "In a leaf disc experiment, why match disc diameters?",
    zh: "叶圆片实验为何要统一圆片直径？",
    options: [
      "Control leaf area",
      "Control the light source",
      "Change the species",
      "Stop gas exchange"
    ],
    why: "统一叶片面积可减小组织量差异引起的混杂影响。"
  },
  {
    id: "bio-U6-11",
    unit: "bio-U6",
    en: "The p-value is 0.02 at a 5% significance level. What decision follows?",
    zh: "显著性水平5%，p值为0.02，应作什么判断？",
    options: [
      "Reject the null hypothesis",
      "Prove the null hypothesis",
      "Increase p to 0.05",
      "Accept every prediction"
    ],
    why: "0.02小于预设阈值0.05，有足够统计证据拒绝原假设。"
  },
  {
    id: "bio-U6-12",
    unit: "bio-U6",
    en: "Which graph best shows a relationship between two continuous variables measured in pairs?",
    zh: "成对测得的两个连续变量之间的关系适合用什么图？",
    options: [
      "Scatter graph",
      "Pie chart",
      "Stacked bar chart",
      "Single histogram"
    ],
    why: "散点图把每对测量值作为一个点，可直接观察关系和异常值。"
  },
  {
    id: "econ-U1-01",
    unit: "econ-U1",
    en: "What is the opportunity cost of choosing a degree course?",
    zh: "选择读学位课程的机会成本是什么？",
    options: [
      "Next best alternative forgone",
      "All possible alternatives",
      "Tuition fees alone",
      "Value of the chosen degree"
    ],
    why: "机会成本是决策所放弃的最佳替代选择的价值，例如直接就业的收益。"
  },
  {
    id: "econ-U1-02",
    unit: "econ-U1",
    en: "A 5% price rise cuts quantity demanded by 15%. Calculate signed PED.",
    zh: "价格上涨5%，需求量下降15%，带正负号的需求价格弹性是多少？",
    options: [
      "−3",
      "−0.33",
      "3",
      "−10"
    ],
    why: "需求量变化率除以价格变化率，负15%除以5%得到负3。"
  },
  {
    id: "econ-U1-03",
    unit: "econ-U1",
    en: "Which event shifts demand for tea right if coffee is a substitute?",
    zh: "咖啡是茶的替代品，什么使茶的需求曲线右移？",
    options: [
      "Higher coffee price",
      "Higher tea price",
      "Lower coffee price",
      "Lower tea production cost"
    ],
    why: "咖啡变贵使部分消费者改买茶。茶自身价格变化只导致沿需求曲线移动。"
  },
  {
    id: "econ-U1-04",
    unit: "econ-U1",
    en: "Which price floor is binding in a competitive market?",
    zh: "哪种最低限价会约束竞争市场？",
    options: [
      "Above equilibrium price",
      "Below equilibrium price",
      "At equilibrium price",
      "A zero price floor"
    ],
    why: "有效的最低限价高于均衡价，通常造成供给量大于需求量。"
  },
  {
    id: "econ-U1-05",
    unit: "econ-U1",
    en: "Which good is non-rival and non-excludable?",
    zh: "哪种物品既非竞争又非排他？",
    options: [
      "Pure public good",
      "Private good",
      "Club good",
      "Common resource"
    ],
    why: "纯公共物品可供多人同时享用，也难以排除未付费者。"
  },
  {
    id: "econ-U1-06",
    unit: "econ-U1",
    en: "A factory pollutes a river. How do marginal costs compare?",
    zh: "工厂污染河流，边际成本有何关系？",
    options: [
      "MSC exceeds MPC",
      "MPC exceeds MSC",
      "MSC is zero",
      "MSC equals MPC"
    ],
    why: "社会边际成本包含私人边际成本和第三方承担的额外污染成本。"
  },
  {
    id: "econ-U1-07",
    unit: "econ-U1",
    en: "Supply is perfectly inelastic. Who bears a unit tax?",
    zh: "供给完全无弹性时，谁承担单位税负？",
    options: [
      "Producers",
      "Consumers",
      "Both equally",
      "Neither group"
    ],
    why: "供给量不变，买方价格由需求决定而不变，卖方税后收入减少。"
  },
  {
    id: "econ-U1-08",
    unit: "econ-U1",
    en: "Income rises 8% and demand falls 4%. Classify the good.",
    zh: "收入增加8%，需求减少4%，该商品属于哪类？",
    options: [
      "Inferior good",
      "Luxury good",
      "Normal necessity",
      "Pure public good"
    ],
    why: "收入弹性为负0.5。收入上升而需求减少，符合低档品定义。"
  },
  {
    id: "econ-U2-01",
    unit: "econ-U2",
    en: "Which measure adjusts domestic output for price changes?",
    zh: "哪项国内产出指标剔除了价格变化？",
    options: [
      "Real GDP",
      "Nominal GDP",
      "Current-price GDP",
      "Nominal consumption"
    ],
    why: "实际GDP用不变价格或链式数量指标衡量产出变化。"
  },
  {
    id: "econ-U2-02",
    unit: "econ-U2",
    en: "CPI rises from 125 to 130 in one year. Find inflation.",
    zh: "一年内CPI从125升至130，通胀率是多少？",
    options: [
      "4%",
      "5%",
      "3.85%",
      "25%"
    ],
    why: "指数上升5点，除以上期125并乘100%，得到4%。"
  },
  {
    id: "econ-U2-03",
    unit: "econ-U2",
    en: "Which item is a withdrawal from the circular flow?",
    zh: "哪项是经济循环中的漏出？",
    options: [
      "Imports",
      "Investment",
      "Exports",
      "Government spending"
    ],
    why: "进口支出流向国外，储蓄、税收和进口都属于漏出。"
  },
  {
    id: "econ-U2-04",
    unit: "econ-U2",
    en: "Consumption is 70, investment 20, government spending 25, exports 10 and imports 15. Find AD.",
    zh: "消费70、投资20、政府支出25、出口10、进口15，总需求是多少？",
    options: [
      "110",
      "140",
      "120",
      "100"
    ],
    why: "总需求为消费加投资加政府支出加净出口，净出口为负5。"
  },
  {
    id: "econ-U2-05",
    unit: "econ-U2",
    en: "Which type of unemployment follows a recession-driven drop in demand?",
    zh: "衰退导致总需求减少，由此出现哪类失业？",
    options: [
      "Cyclical",
      "Seasonal",
      "Frictional",
      "Voluntary"
    ],
    why: "总需求不足使企业削减产出，派生的劳动力需求随之下降。"
  },
  {
    id: "econ-U2-06",
    unit: "econ-U2",
    en: "Which policy is expansionary fiscal policy?",
    zh: "哪项属于扩张性财政政策？",
    options: [
      "Higher public spending",
      "Higher income tax",
      "Lower policy rate",
      "Selling central bank assets"
    ],
    why: "增加政府支出直接扩大总需求。调节利率属于货币政策。"
  },
  {
    id: "econ-U2-07",
    unit: "econ-U2",
    en: "What shifts short-run aggregate supply left, other things equal?",
    zh: "其他条件不变，什么使短期总供给左移？",
    options: [
      "Higher energy costs",
      "Lower payroll taxes",
      "Improved productivity",
      "Lower material prices"
    ],
    why: "能源成本上升提高单位生产成本，同一物价水平下企业愿意生产的数量减少。"
  },
  {
    id: "econ-U2-08",
    unit: "econ-U2",
    en: "In a model with only saving as leakage, MPC is 0.75. Find the multiplier.",
    zh: "只有储蓄漏出，边际消费倾向为0.75，乘数是多少？",
    options: [
      "4",
      "1.33",
      "0.25",
      "3"
    ],
    why: "边际储蓄倾向为0.25，简单支出乘数为其倒数4。"
  },
  {
    id: "econ-U3-01",
    unit: "econ-U3",
    en: "Where does a firm normally maximise profit at an interior optimum?",
    zh: "企业在内部最优点实现利润最大化通常满足什么条件？",
    options: [
      "MC crosses MR from below",
      "MR is zero",
      "AC equals AR only",
      "Revenue is greatest"
    ],
    why: "当边际成本从下方穿过边际收益，多生产一单位会从增加利润转为减少利润。"
  },
  {
    id: "econ-U3-02",
    unit: "econ-U3",
    en: "A firm earns £900 with total costs of £720 on 60 units. Find profit per unit.",
    zh: "销售60件收入900英镑，总成本720英镑，每件利润多少？",
    options: [
      "£3",
      "£12",
      "£15",
      "£180"
    ],
    why: "总利润为180英镑，除以60得每件3英镑。"
  },
  {
    id: "econ-U3-03",
    unit: "econ-U3",
    en: "Price is below AVC. What minimises short-run loss for a price taker if this holds at all outputs?",
    zh: "价格在所有正产量下均低于平均可变成本，竞争企业短期如何减少损失？",
    options: [
      "Stop producing",
      "Expand production",
      "Maximise sales",
      "Raise fixed costs"
    ],
    why: "收入不足以覆盖可变成本，停产时企业只承担不可避免的固定成本。"
  },
  {
    id: "econ-U3-04",
    unit: "econ-U3",
    en: "Which is an internal economy of scale?",
    zh: "哪项属于内部规模经济？",
    options: [
      "Bulk input discounts",
      "A regional training hub",
      "Roads built for an industry",
      "Industry-wide research"
    ],
    why: "企业自身规模扩大后能批量采购并取得折扣，从而降低平均成本。"
  },
  {
    id: "econ-U3-05",
    unit: "econ-U3",
    en: "The top three firms have 32%, 24% and 19% market shares. Find CR3.",
    zh: "前三家企业市场份额分别为32%、24%和19%，三企业集中度CR3是多少？",
    options: [
      "75%",
      "25%",
      "56%",
      "81%"
    ],
    why: "把市场份额最大的三家企业的占比相加即可。"
  },
  {
    id: "econ-U3-06",
    unit: "econ-U3",
    en: "Which feature makes a market more contestable?",
    zh: "哪个特点提高市场的可竞争性？",
    options: [
      "Low sunk costs",
      "Exclusive licences",
      "High exit barriers",
      "Permanent patents"
    ],
    why: "沉没成本低，潜在进入者退出时的损失较小，更容易形成进入威胁。"
  },
  {
    id: "econ-U3-07",
    unit: "econ-U3",
    en: "A bakery buys a flour mill. What type of integration is this?",
    zh: "面包厂收购面粉厂属于哪种一体化？",
    options: [
      "Backward vertical",
      "Forward vertical",
      "Horizontal",
      "Conglomerate"
    ],
    why: "面粉是面包的投入品，收购上游供应商属于后向纵向一体化。"
  },
  {
    id: "econ-U3-08",
    unit: "econ-U3",
    en: "Which condition helps sustain third-degree price discrimination?",
    zh: "哪项条件有助于维持三级价格歧视？",
    options: [
      "Limited resale across groups",
      "Free resale across groups",
      "No market power",
      "Identical prices by law"
    ],
    why: "若低价组可自由转售给高价组，套利会削弱市场分割和差别定价。"
  },
  {
    id: "econ-U4-01",
    unit: "econ-U4",
    en: "What gives a country a comparative advantage in cars?",
    zh: "什么使一国在生产汽车上具有比较优势？",
    options: [
      "Lowest opportunity cost",
      "Highest wage",
      "Largest population",
      "Highest total car sales"
    ],
    why: "比较优势取决于生产一辆汽车所放弃的其他产品数量。"
  },
  {
    id: "econ-U4-02",
    unit: "econ-U4",
    en: "Export price index is 120 and import price index is 150. Find terms of trade.",
    zh: "出口价格指数120，进口价格指数150，贸易条件指数是多少？",
    options: [
      "80",
      "125",
      "30",
      "270"
    ],
    why: "出口价格指数除以进口价格指数，再乘100，得到80。"
  },
  {
    id: "econ-U4-03",
    unit: "econ-U4",
    en: "Which transaction is a current account credit?",
    zh: "哪笔交易记入国际收支经常账户贷方？",
    options: [
      "Exporting tourism services",
      "Buying foreign shares",
      "Importing oil",
      "Repaying a loan abroad"
    ],
    why: "外国游客在本国购买服务构成服务出口，带来经常账户收入。"
  },
  {
    id: "econ-U4-04",
    unit: "econ-U4",
    en: "How does a tariff affect import prices if passed on fully?",
    zh: "进口关税完全转嫁给购买者时，进口品国内售价怎样变化？",
    options: [
      "Rises by the tax per unit",
      "Falls by the tax per unit",
      "Always doubles",
      "Remains unchanged"
    ],
    why: "完全转嫁意味着每件商品的税额全部反映在买方支付的价格中。"
  },
  {
    id: "econ-U4-05",
    unit: "econ-U4",
    en: "A currency appreciates. With foreign prices fixed, what happens to import prices in local currency?",
    zh: "本币升值且外币价格不变，进口品本币价格怎样变化？",
    options: [
      "Falls",
      "Rises",
      "Stays constant",
      "Becomes zero"
    ],
    why: "一单位本币可以换取更多外币，购买同一进口品需要的本币减少。"
  },
  {
    id: "econ-U4-06",
    unit: "econ-U4",
    en: "Which dimension is included in the HDI?",
    zh: "人类发展指数包含哪项指标？",
    options: [
      "Life expectancy",
      "Inflation",
      "Trade balance",
      "Exchange rate volatility"
    ],
    why: "人类发展指数综合健康、教育和收入，健康维度用预期寿命衡量。"
  },
  {
    id: "econ-U4-07",
    unit: "econ-U4",
    en: "A Gini coefficient falls from 0.48 to 0.32. What does this show?",
    zh: "基尼系数从0.48降到0.32，说明什么？",
    options: [
      "Less income inequality",
      "Higher mean income",
      "Lower national output",
      "No absolute poverty"
    ],
    why: "收入基尼系数越接近零，分配越均等，但不能据此推断平均收入或绝对贫困。"
  },
  {
    id: "econ-U4-08",
    unit: "econ-U4",
    en: "What distinguishes a customs union from a free trade area?",
    zh: "关税同盟相较自由贸易区多了什么？",
    options: [
      "Common external tariff",
      "A single currency",
      "A common language",
      "One central bank"
    ],
    why: "关税同盟成员在内部自由贸易之外，还对非成员实行统一对外关税。"
  },
  {
    id: "acc-U1-01",
    unit: "acc-U1",
    en: "Goods for resale are bought on credit under periodic inventory. Which account is debited?",
    zh: "采用定期盘存制，赊购待售商品应借记哪个账户？",
    options: [
      "Purchases",
      "Trade payables",
      "Bank",
      "Sales"
    ],
    why: "购货借记采购账户，同时贷记应付账款。赊购时银行存款未变。"
  },
  {
    id: "acc-U1-02",
    unit: "acc-U1",
    en: "Opening inventory £800, purchases £4100, closing inventory £900. Find cost of sales.",
    zh: "期初存货800英镑，购货4100英镑，期末存货900英镑，销售成本多少？",
    options: [
      "£4000",
      "£4200",
      "£4900",
      "£5800"
    ],
    why: "期初存货加购货，再扣除期末尚未售出的存货。"
  },
  {
    id: "acc-U1-03",
    unit: "acc-U1",
    en: "A machine costs £9600, has a £600 residual value and lasts 5 years. Annual straight-line depreciation?",
    zh: "设备成本9600英镑，残值600，使用5年，直线法年折旧是多少？",
    options: [
      "£1800",
      "£1920",
      "£2040",
      "£9000"
    ],
    why: "成本减残值得可折旧金额9000英镑，按五年平均分摊。"
  },
  {
    id: "acc-U1-04",
    unit: "acc-U1",
    en: "Rent paid is £3000 including £400 prepaid for next year. No opening balances. Find rent expense.",
    zh: "已付租金3000英镑中含次年预付400，期初无余额，本年费用多少？",
    options: [
      "£2600",
      "£3400",
      "£3000",
      "£400"
    ],
    why: "按权责发生制，属于次年的400英镑列为预付款，从本年费用中扣除。"
  },
  {
    id: "acc-U1-05",
    unit: "acc-U1",
    en: "What type of item is an accrued electricity expense at year end?",
    zh: "年末应计未付电费在财务状况表上如何分类？",
    options: [
      "Current liability",
      "Current asset",
      "Non-current asset",
      "Drawings"
    ],
    why: "本期已消耗电力，款项尚未支付，企业承担短期偿付义务。"
  },
  {
    id: "acc-U1-06",
    unit: "acc-U1",
    en: "Which error leaves a trial balance in balance?",
    zh: "哪项错误不会造成试算表借贷不平？",
    options: [
      "Complete omission of a sale",
      "Missing the debit only",
      "Posting both sides as debits",
      "Missing the credit only"
    ],
    why: "整笔销售漏记时，借贷双方同时少记相同金额。"
  },
  {
    id: "acc-U1-07",
    unit: "acc-U1",
    en: "Sales £12000 and cost of sales £9000. Find gross profit margin.",
    zh: "销售收入12000英镑，销售成本9000，毛利率是多少？",
    options: [
      "25%",
      "33.3%",
      "75%",
      "20%"
    ],
    why: "毛利为3000，毛利率用毛利除以销售收入。除以销售成本得到的是加成率。"
  },
  {
    id: "acc-U1-08",
    unit: "acc-U1",
    en: "Trade receivables are £5000 after write-offs. What is a 4% closing allowance?",
    zh: "核销后应收账款为5000英镑，按4%计提的期末坏账准备是多少？",
    options: [
      "£200",
      "£4800",
      "£1250",
      "£5200"
    ],
    why: "期末准备余额等于核销后应收款乘预计损失率。"
  },
  {
    id: "acc-U2-01",
    unit: "acc-U2",
    en: "A company issues 1000 £1 shares at £1.40 each. Find the share premium credited.",
    zh: "公司以每股1.40英镑发行1000股面值1英镑的股票，股本溢价贷记多少？",
    options: [
      "£400",
      "£1000",
      "£1400",
      "£2400"
    ],
    why: "每股发行价超过面值0.40英镑，乘发行股数得到400。"
  },
  {
    id: "acc-U2-02",
    unit: "acc-U2",
    en: "Selling price £28 and variable cost £17 per unit. Find unit contribution.",
    zh: "单价28英镑，单位变动成本17，单位边际贡献是多少？",
    options: [
      "£11",
      "£45",
      "£17",
      "£28"
    ],
    why: "单位边际贡献为售价减单位变动成本，可用于弥补固定成本和形成利润。"
  },
  {
    id: "acc-U2-03",
    unit: "acc-U2",
    en: "Fixed costs are £6000 and unit contribution £15. Find break-even output.",
    zh: "固定成本6000英镑，单位边际贡献15英镑，盈亏平衡产量多少？",
    options: [
      "400 units",
      "600 units",
      "90 units",
      "900 units"
    ],
    why: "固定成本除以单位边际贡献得到400件，此时总贡献恰好覆盖固定成本。"
  },
  {
    id: "acc-U2-04",
    unit: "acc-U2",
    en: "Actual sales are 850 units and break-even sales 620. Find margin of safety in units.",
    zh: "实际销量850件，盈亏平衡销量620件，安全边际是多少件？",
    options: [
      "230",
      "1470",
      "620",
      "425"
    ],
    why: "安全边际为实际销量超过盈亏平衡销量的部分。"
  },
  {
    id: "acc-U2-05",
    unit: "acc-U2",
    en: "A project costs £9000 and pays £3000 net cash each year. Simple payback period?",
    zh: "项目投资9000英镑，每年净现金流入3000，静态回收期多久？",
    options: [
      "3 years",
      "6 years",
      "0.33 years",
      "12 years"
    ],
    why: "每年现金流相同，初始投资额除以年净现金流入即得回收期。"
  },
  {
    id: "acc-U2-06",
    unit: "acc-U2",
    en: "Discounted inflows total £15400. The initial outlay is £13200. Find NPV.",
    zh: "未来流入现值共15400英镑，初始支出13200英镑，净现值是多少？",
    options: [
      "£2200",
      "£28600",
      "−£2200",
      "£15400"
    ],
    why: "净现值等于现金流入现值减去现金流出现值，初始支出无需折现。"
  },
  {
    id: "acc-U2-07",
    unit: "acc-U2",
    en: "Which expense is excluded from cash payments in a cash budget?",
    zh: "现金预算的现金支出不包括哪项费用？",
    options: [
      "Depreciation",
      "Wages paid",
      "Rent paid",
      "Interest paid"
    ],
    why: "折旧是对资产成本的分摊，计提时不发生现金流出。"
  },
  {
    id: "acc-U2-08",
    unit: "acc-U2",
    en: "Standard price £6 per kg, actual price £5 per kg, actual usage 200 kg. Find material price variance.",
    zh: "材料标准单价6英镑，实际单价5，实耗200千克，材料价格差异是多少？",
    options: [
      "£200 favourable",
      "£200 adverse",
      "£1000 favourable",
      "£1200 adverse"
    ],
    why: "实际每千克比标准少花1英镑，乘实际数量得200英镑有利差异。"
  },
  {
    id: "math-P3-ln-2",
    unit: "math-P3",
    en: "Find the gradient of y = ln(x² + 2) at x = 1.",
    zh: "求 y = ln(x² + 2) 在 x = 1 处的斜率。",
    options: [
      "2/3",
      "1/3",
      "2/2",
      "1/5"
    ],
    why: "链式法则给出 2x/(x² + 2)，代入 x = 1 得 2/3。"
  },
  {
    id: "math-P3-mod-2",
    unit: "math-P3",
    en: "Find the smaller root of ∣2x − 6∣ = 2.",
    zh: "求 ∣2x − 6∣ = 2 的较小根。",
    options: [
      "2",
      "4",
      "-2",
      "6"
    ],
    why: "令括号内的式子分别等于 ±2，得到 x = 2 或 4。"
  },
  {
    id: "math-P4-param-2",
    unit: "math-P4",
    en: "x = e^t and y = 2t². Find dy/dx at t = 1.",
    zh: "x = e^t，y = 2t²。求 t = 1 时的 dy/dx。",
    options: [
      "4/e",
      "2/e",
      "4e",
      "e/4"
    ],
    why: "dy/dt = 4t，dx/dt = e^t。用前者除以后者，再代入 t = 1。"
  },
  {
    id: "math-P4-parts-2",
    unit: "math-P4",
    en: "Evaluate the integral of 2x e^x from 0 to 1.",
    zh: "求 2x e^x 从 0 到 1 的定积分。",
    options: [
      "2",
      "0",
      "2e",
      "2(e − 1)"
    ],
    why: "分部积分得原函数 2(x − 1)e^x，上限处为 0，下限处为 −2。"
  },
  {
    id: "math-S2-tail-2",
    unit: "math-S2",
    en: "X is Poisson with mean 2. What is P(X ≥ 1)?",
    zh: "X 服从均值为 2 的泊松分布。求 P(X ≥ 1)。",
    options: [
      "1 − exp(−2)",
      "exp(−2)",
      "2 exp(−2)",
      "1 − 2 exp(−2)"
    ],
    why: "余事件为 X = 0，其概率为 exp(−2)。从 1 中减去这个概率。"
  },
  {
    id: "math-S2-var-2",
    unit: "math-S2",
    en: "8 independent trials have success probability 0.5. Find the variance of the number of successes.",
    zh: "8 次独立试验，每次成功概率为 0.5。求成功次数的方差。",
    options: [
      "2",
      "4",
      "8",
      "1.0"
    ],
    why: "二项分布方差 np(1 − p) = 8 × 0.5 × 0.5 = 2。"
  },
  {
    id: "math-M2-power-2",
    unit: "math-M2",
    en: "A motor delivers 24 kW at 4 m/s. Resistance is 200 N. Find the net forward force on a level road.",
    zh: "车辆以 4 m/s 在水平路面行驶，输出功率 24 kW，阻力 200 N。求前进方向的合力。",
    options: [
      "5800 N",
      "6000 N",
      "6200 N",
      "200 N"
    ],
    why: "牵引力 P/v = 24000/4 = 6000 N，再减去 200 N 阻力。"
  },
  {
    id: "math-M2-energy-2",
    unit: "math-M2",
    en: "A 2 kg sled starts from rest. Net work on it is 36 J. What is its speed?",
    zh: "2 kg 雪橇从静止出发，合力做功 36 J。求末速率。",
    options: [
      "6 m/s",
      "36 m/s",
      "18 m/s",
      "3 m/s"
    ],
    why: "合力做功等于动能增量，v² = 2 × 36/2 = 36 m²/s²。"
  },
  {
    id: "physics-U3-gradient-2",
    unit: "physics-U3",
    en: "For a wire, a graph of V against I in mA has slope 0.02 V/mA. Find R.",
    zh: "某导线的 V 对 I 图斜率为 0.02 V/mA。求电阻。",
    options: [
      "20 Ω",
      "200 Ω",
      "2 Ω",
      "0.02 Ω"
    ],
    why: "1 mA = 0.001 A，斜率等于 0.02 ÷ 0.001 = 20 V/A。"
  },
  {
    id: "physics-U4-impulse-2",
    unit: "physics-U4",
    en: "A triangular force–time pulse lasts 2 ms and peaks at 400 N. Find its impulse.",
    zh: "三角形力与时间图的脉冲宽度为 2 ms，峰值为 400 N。求冲量。",
    options: [
      "0.4 N s",
      "0.8 N s",
      "400 N s",
      "800 N s"
    ],
    why: "冲量等于图下的面积，即 0.5 × 400 × 2/1000 = 0.4 N s。"
  },
  {
    id: "physics-U4-field-2",
    unit: "physics-U4",
    en: "A charge of 2 μC moves along a uniform electric field of 300 V/m through 0.20 m. Find work done by the field.",
    zh: "正电荷 2 μC 沿 300 V/m 匀强电场移动 0.20 m。求电场力做功。",
    options: [
      "120 μJ",
      "600 μJ",
      "3000 μJ",
      "60 μJ"
    ],
    why: "电势降为 Ed = 60 V，电场力做功 qEd = 120 μJ。"
  },
  {
    id: "physics-U5-shm-2",
    unit: "physics-U5",
    en: "In SHM, amplitude is 2 cm and angular frequency is 5 rad/s. Find maximum acceleration.",
    zh: "简谐运动振幅为 2 cm，角频率为 5 rad/s。求最大加速度的大小。",
    options: [
      "0.5 m/s²",
      "10 m/s²",
      "50 m/s²",
      "0.1 m/s²"
    ],
    why: "最大加速度大小为 ω²A = 25 × 2/100 = 0.5 m/s²。"
  },
  {
    id: "physics-U5-star-2",
    unit: "physics-U5",
    en: "A black body star keeps the same radius. Its surface temperature in K increases by a factor of 2. Find the luminosity factor.",
    zh: "黑体恒星半径保持不变，表面绝对温度变为原来的 2 倍。光度变为原来的几倍？",
    options: [
      "16",
      "4",
      "2",
      "8"
    ],
    why: "L = 4πR²σT⁴。半径不变，光度比为 2⁴ = 16。"
  },
  {
    id: "physics-U6-log-2",
    unit: "physics-U6",
    en: "An exponential decay gives a slope of −0.02 per second for ln(A/A₀) against t. Find the time constant to 3 s.f.",
    zh: "指数衰减中 ln(A/A₀) 对 t 的斜率为 −0.02 每秒。求时间常数，保留三位有效数字。",
    options: [
      "50.0 s",
      "5.00 s",
      "0.0200 s",
      "500 s"
    ],
    why: "斜率等于 −1/τ，取其负倒数得 τ = 100/2 s。"
  },
  {
    id: "physics-U6-loglog-2",
    unit: "physics-U6",
    en: "A plot of ln y against ln x has slope −2. By what factor does y change when x doubles?",
    zh: "ln y 对 ln x 作图，斜率为 −2。x 加倍时，y 变为原来的几倍？",
    options: [
      "1/4",
      "4",
      "1/2",
      "2"
    ],
    why: "y 与 x 的负 2 次方成正比，故比例为 2^(−2)。"
  },
  {
    id: "chem-U4-buffer-2",
    unit: "chem-U4",
    en: "A buffer has equal concentrations of HA and A⁻. Given Ka = 10^(−2), find pH.",
    zh: "缓冲液中 HA 和 A⁻ 浓度相等，Ka = 10^(−2)。求 pH。",
    options: [
      "2",
      "12",
      "7",
      "3"
    ],
    why: "酸和共轭碱浓度相等，[H⁺] = Ka，pH = pKa = 2。"
  },
  {
    id: "chem-U4-kinetics-2",
    unit: "chem-U4",
    en: "The rate is k[A]²[B]. If [A] is multiplied by 2 and [B] is halved, find the rate factor.",
    zh: "速率为 k[A]²[B]。[A] 变为 2 倍，[B] 减半。速率变为原来的几倍？",
    options: [
      "2.0",
      "4",
      "8",
      "1.0"
    ],
    why: "按反应级数计算倍率，2² × 0.5 = 2。"
  },
  {
    id: "chem-U5-charge-2",
    unit: "chem-U5",
    en: "An ion M has charge +2. It binds six F⁻ ligands. What is the charge of the complex?",
    zh: "金属离子 M 带 +2 电荷，与六个 F⁻ 配位。配离子的电荷数是多少？",
    options: [
      "-4",
      "4",
      "8",
      "-8"
    ],
    why: "六个 F⁻ 合计带 −6 电荷，配离子总电荷数为 2 − 6 = -4。"
  },
  {
    id: "chem-U6-abs-2",
    unit: "chem-U6",
    en: "Calibration gives absorbance A = 0.10c + 0.02, with c in mmol/L. Find c if A = 0.22.",
    zh: "校准关系为 A = 0.10c + 0.02，c 的单位为 mmol/L。A = 0.22 时 c 是多少？",
    options: [
      "2 mmol/L",
      "2.2 mmol/L",
      "2.4 mmol/L",
      "20 mmol/L"
    ],
    why: "先减去截距，再除以斜率，c = (0.22 − 0.02)/0.10。"
  },
  {
    id: "bio-U4-efficiency-2",
    unit: "bio-U4",
    en: "Producers store 8000 kJ. Herbivores gain 800 kJ as new biomass. Find the energy transfer efficiency.",
    zh: "生产者储存 8000 kJ，草食动物新增生物量含 800 kJ。求能量传递效率。",
    options: [
      "10%",
      "90%",
      "20%",
      "2%"
    ],
    why: "传递效率为新增生物量所含能量除以上一营养级能量，即 800/8000 × 100%。"
  },
  {
    id: "bio-U5-heart-2",
    unit: "bio-U5",
    en: "Cardiac output is 4 L/min at 100 beats per minute. Find the stroke volume.",
    zh: "心输出量为 4 L/min，心率为每分钟 100 次。求每搏输出量。",
    options: [
      "40 mL",
      "4 mL",
      "400 mL",
      "2000 mL"
    ],
    why: "每搏量为每分钟输出体积除以心率，即 4000/100 mL。"
  },
  {
    id: "bio-U6-sample-2",
    unit: "bio-U6",
    en: "In 10 quadrats of 0.5 m² each, 40 plants are counted. Estimate the density per m².",
    zh: "在 10 个面积各 0.5 m² 的样方内共数到 40 株植物。估算每平方米的株数。",
    options: [
      "8",
      "4",
      "16",
      "2.0"
    ],
    why: "总株数除以取样总面积，即 40 ÷ (10 × 0.5)。"
  },
  {
    id: "econ-U3-max-2",
    unit: "econ-U3",
    en: "P = 56 − 2Q. Marginal cost is £8. Find the profit-maximising output.",
    zh: "反需求函数为 P = 56 − 2Q，边际成本恒为 £8。求利润最大化产量。",
    options: [
      "12",
      "24",
      "14",
      "28"
    ],
    why: "总收益为 56Q − 2Q²，边际收益为 56 − 4Q。令 MR = MC，得 Q = 12。"
  },
  {
    id: "econ-U3-cost-2",
    unit: "econ-U3",
    en: "Fixed costs are £300. Variable costs are £12 per unit. Find average total cost at 50 units.",
    zh: "固定成本 £300，每件变动成本 £12。产量为 50 时平均总成本是多少？",
    options: [
      "18 GBP",
      "6 GBP",
      "12 GBP",
      "24 GBP"
    ],
    why: "平均总成本为 300 ÷ 50 + 12 = 18 英镑。"
  },
  {
    id: "econ-U4-exchange-2",
    unit: "econ-U4",
    en: "One pound rises from 4 to 5 local coins. How many extra coins does a £90 textbook cost?",
    zh: "每英镑由可兑换 4 枚本币升至 5 枚。一册 £90 的教材需多付多少枚本币？",
    options: [
      "90",
      "360",
      "450",
      "2"
    ],
    why: "每英镑多付 1 枚本币，教材的英镑标价不变，需多付 90 枚。"
  },
  {
    id: "econ-U4-debt-2",
    unit: "econ-U4",
    en: "Nominal GDP grows by 25% and nominal debt is fixed. The initial debt-to-GDP ratio was 30%. Find the new ratio.",
    zh: "名义 GDP 增长 25%，名义债务不变。原债务占 GDP 比例为 30%，新比例是多少？",
    options: [
      "24%",
      "30%",
      "5%",
      "55%"
    ],
    why: "分母变为原来的 1.25 倍，故新比率为 30% ÷ 1.25 = 24%。"
  },
  {
    id: "acc-U2-return-2",
    unit: "acc-U2",
    en: "Capital employed is £20000. Operating profit is £400. Find ROCE.",
    zh: "所用资本为 £20000，营业利润为 £400。求资本回报率 ROCE。",
    options: [
      "2%",
      "20%",
      "0.2%",
      "98%"
    ],
    why: "营业利润除以所用资本，再乘 100%，即 400 ÷ 20000 × 100%。"
  },
  {
    id: "acc-U2-variance-2",
    unit: "acc-U2",
    en: "Standard labour time is 2 h per item at £12 per hour. Making 10 items takes 23 h. Find the labour efficiency variance.",
    zh: "每件标准工时 2 小时，标准工资每小时 £12。生产 10 件用了 23 小时。求人工效率差异。",
    options: [
      "£36 adverse",
      "£36 favourable",
      "£3 adverse",
      "£240 favourable"
    ],
    why: "实际多耗 3 小时，按标准工资率计算，不利差异为 3 × £12 = £36。"
  },
  {
    id: "math-P3-ln-3",
    unit: "math-P3",
    en: "Find the gradient of y = ln(x² + 3) at x = 1.",
    zh: "求 y = ln(x² + 3) 在 x = 1 处的斜率。",
    options: [
      "2/4",
      "1/4",
      "2/3",
      "1/7"
    ],
    why: "链式法则给出 2x/(x² + 3)，代入 x = 1 得 2/4。"
  },
  {
    id: "math-P3-mod-3",
    unit: "math-P3",
    en: "Find the smaller root of ∣2x − 9∣ = 3.",
    zh: "求 ∣2x − 9∣ = 3 的较小根。",
    options: [
      "3",
      "6",
      "-3",
      "9"
    ],
    why: "令括号内的式子分别等于 ±3，得到 x = 3 或 6。"
  },
  {
    id: "math-P4-param-3",
    unit: "math-P4",
    en: "x = e^t and y = 3t². Find dy/dx at t = 1.",
    zh: "x = e^t，y = 3t²。求 t = 1 时的 dy/dx。",
    options: [
      "6/e",
      "3/e",
      "6e",
      "e/6"
    ],
    why: "dy/dt = 6t，dx/dt = e^t。用前者除以后者，再代入 t = 1。"
  },
  {
    id: "math-P4-parts-3",
    unit: "math-P4",
    en: "Evaluate the integral of 3x e^x from 0 to 1.",
    zh: "求 3x e^x 从 0 到 1 的定积分。",
    options: [
      "3",
      "0",
      "3e",
      "3(e − 1)"
    ],
    why: "分部积分得原函数 3(x − 1)e^x，上限处为 0，下限处为 −3。"
  },
  {
    id: "math-S2-tail-3",
    unit: "math-S2",
    en: "X is Poisson with mean 3. What is P(X ≥ 1)?",
    zh: "X 服从均值为 3 的泊松分布。求 P(X ≥ 1)。",
    options: [
      "1 − exp(−3)",
      "exp(−3)",
      "3 exp(−3)",
      "1 − 3 exp(−3)"
    ],
    why: "余事件为 X = 0，其概率为 exp(−3)。从 1 中减去这个概率。"
  },
  {
    id: "math-S2-var-3",
    unit: "math-S2",
    en: "12 independent trials have success probability 0.5. Find the variance of the number of successes.",
    zh: "12 次独立试验，每次成功概率为 0.5。求成功次数的方差。",
    options: [
      "3",
      "6",
      "12",
      "1.5"
    ],
    why: "二项分布方差 np(1 − p) = 12 × 0.5 × 0.5 = 3。"
  },
  {
    id: "math-M2-power-3",
    unit: "math-M2",
    en: "A motor delivers 36 kW at 6 m/s. Resistance is 300 N. Find the net forward force on a level road.",
    zh: "车辆以 6 m/s 在水平路面行驶，输出功率 36 kW，阻力 300 N。求前进方向的合力。",
    options: [
      "5700 N",
      "6000 N",
      "6300 N",
      "300 N"
    ],
    why: "牵引力 P/v = 36000/6 = 6000 N，再减去 300 N 阻力。"
  },
  {
    id: "math-M2-energy-3",
    unit: "math-M2",
    en: "A 3 kg sled starts from rest. Net work on it is 96 J. What is its speed?",
    zh: "3 kg 雪橇从静止出发，合力做功 96 J。求末速率。",
    options: [
      "8 m/s",
      "64 m/s",
      "32 m/s",
      "4 m/s"
    ],
    why: "合力做功等于动能增量，v² = 2 × 96/3 = 64 m²/s²。"
  },
  {
    id: "physics-U3-gradient-3",
    unit: "physics-U3",
    en: "For a wire, a graph of V against I in mA has slope 0.03 V/mA. Find R.",
    zh: "某导线的 V 对 I 图斜率为 0.03 V/mA。求电阻。",
    options: [
      "30 Ω",
      "300 Ω",
      "3 Ω",
      "0.03 Ω"
    ],
    why: "1 mA = 0.001 A，斜率等于 0.03 ÷ 0.001 = 30 V/A。"
  },
  {
    id: "physics-U4-impulse-3",
    unit: "physics-U4",
    en: "A triangular force–time pulse lasts 3 ms and peaks at 400 N. Find its impulse.",
    zh: "三角形力与时间图的脉冲宽度为 3 ms，峰值为 400 N。求冲量。",
    options: [
      "0.6 N s",
      "1.2 N s",
      "600 N s",
      "1200 N s"
    ],
    why: "冲量等于图下的面积，即 0.5 × 400 × 3/1000 = 0.6 N s。"
  },
  {
    id: "physics-U4-field-3",
    unit: "physics-U4",
    en: "A charge of 3 μC moves along a uniform electric field of 300 V/m through 0.20 m. Find work done by the field.",
    zh: "正电荷 3 μC 沿 300 V/m 匀强电场移动 0.20 m。求电场力做功。",
    options: [
      "180 μJ",
      "900 μJ",
      "4500 μJ",
      "90 μJ"
    ],
    why: "电势降为 Ed = 60 V，电场力做功 qEd = 180 μJ。"
  },
  {
    id: "physics-U5-shm-3",
    unit: "physics-U5",
    en: "In SHM, amplitude is 3 cm and angular frequency is 5 rad/s. Find maximum acceleration.",
    zh: "简谐运动振幅为 3 cm，角频率为 5 rad/s。求最大加速度的大小。",
    options: [
      "0.75 m/s²",
      "15 m/s²",
      "75 m/s²",
      "0.15 m/s²"
    ],
    why: "最大加速度大小为 ω²A = 25 × 3/100 = 0.75 m/s²。"
  },
  {
    id: "physics-U5-star-3",
    unit: "physics-U5",
    en: "A black body star keeps the same radius. Its surface temperature in K increases by a factor of 3. Find the luminosity factor.",
    zh: "黑体恒星半径保持不变，表面绝对温度变为原来的 3 倍。光度变为原来的几倍？",
    options: [
      "81",
      "9",
      "3",
      "27"
    ],
    why: "L = 4πR²σT⁴。半径不变，光度比为 3⁴ = 81。"
  },
  {
    id: "physics-U6-log-3",
    unit: "physics-U6",
    en: "An exponential decay gives a slope of −0.03 per second for ln(A/A₀) against t. Find the time constant to 3 s.f.",
    zh: "指数衰减中 ln(A/A₀) 对 t 的斜率为 −0.03 每秒。求时间常数，保留三位有效数字。",
    options: [
      "33.3 s",
      "3.33 s",
      "0.0300 s",
      "333 s"
    ],
    why: "斜率等于 −1/τ，取其负倒数得 τ = 100/3 s。"
  },
  {
    id: "physics-U6-loglog-3",
    unit: "physics-U6",
    en: "A plot of ln y against ln x has slope −3. By what factor does y change when x doubles?",
    zh: "ln y 对 ln x 作图，斜率为 −3。x 加倍时，y 变为原来的几倍？",
    options: [
      "1/8",
      "8",
      "1/3",
      "3"
    ],
    why: "y 与 x 的负 3 次方成正比，故比例为 2^(−3)。"
  },
  {
    id: "chem-U4-buffer-3",
    unit: "chem-U4",
    en: "A buffer has equal concentrations of HA and A⁻. Given Ka = 10^(−3), find pH.",
    zh: "缓冲液中 HA 和 A⁻ 浓度相等，Ka = 10^(−3)。求 pH。",
    options: [
      "3",
      "11",
      "7",
      "4"
    ],
    why: "酸和共轭碱浓度相等，[H⁺] = Ka，pH = pKa = 3。"
  },
  {
    id: "chem-U4-kinetics-3",
    unit: "chem-U4",
    en: "The rate is k[A]²[B]. If [A] is multiplied by 3 and [B] is halved, find the rate factor.",
    zh: "速率为 k[A]²[B]。[A] 变为 3 倍，[B] 减半。速率变为原来的几倍？",
    options: [
      "4.5",
      "9",
      "18",
      "1.5"
    ],
    why: "按反应级数计算倍率，3² × 0.5 = 4.5。"
  },
  {
    id: "chem-U5-charge-3",
    unit: "chem-U5",
    en: "An ion M has charge +3. It binds six F⁻ ligands. What is the charge of the complex?",
    zh: "金属离子 M 带 +3 电荷，与六个 F⁻ 配位。配离子的电荷数是多少？",
    options: [
      "-3",
      "3",
      "9",
      "-9"
    ],
    why: "六个 F⁻ 合计带 −6 电荷，配离子总电荷数为 3 − 6 = -3。"
  },
  {
    id: "chem-U6-abs-3",
    unit: "chem-U6",
    en: "Calibration gives absorbance A = 0.10c + 0.02, with c in mmol/L. Find c if A = 0.32.",
    zh: "校准关系为 A = 0.10c + 0.02，c 的单位为 mmol/L。A = 0.32 时 c 是多少？",
    options: [
      "3 mmol/L",
      "3.2 mmol/L",
      "3.4 mmol/L",
      "30 mmol/L"
    ],
    why: "先减去截距，再除以斜率，c = (0.32 − 0.02)/0.10。"
  },
  {
    id: "bio-U4-efficiency-3",
    unit: "bio-U4",
    en: "Producers store 8000 kJ. Herbivores gain 1200 kJ as new biomass. Find the energy transfer efficiency.",
    zh: "生产者储存 8000 kJ，草食动物新增生物量含 1200 kJ。求能量传递效率。",
    options: [
      "15%",
      "85%",
      "30%",
      "3%"
    ],
    why: "传递效率为新增生物量所含能量除以上一营养级能量，即 1200/8000 × 100%。"
  },
  {
    id: "bio-U5-heart-3",
    unit: "bio-U5",
    en: "Cardiac output is 6 L/min at 100 beats per minute. Find the stroke volume.",
    zh: "心输出量为 6 L/min，心率为每分钟 100 次。求每搏输出量。",
    options: [
      "60 mL",
      "6 mL",
      "600 mL",
      "3000 mL"
    ],
    why: "每搏量为每分钟输出体积除以心率，即 6000/100 mL。"
  },
  {
    id: "bio-U6-sample-3",
    unit: "bio-U6",
    en: "In 15 quadrats of 0.5 m² each, 75 plants are counted. Estimate the density per m².",
    zh: "在 15 个面积各 0.5 m² 的样方内共数到 75 株植物。估算每平方米的株数。",
    options: [
      "10",
      "5",
      "20",
      "2.5"
    ],
    why: "总株数除以取样总面积，即 75 ÷ (15 × 0.5)。"
  },
  {
    id: "econ-U3-max-3",
    unit: "econ-U3",
    en: "P = 64 − 2Q. Marginal cost is £12. Find the profit-maximising output.",
    zh: "反需求函数为 P = 64 − 2Q，边际成本恒为 £12。求利润最大化产量。",
    options: [
      "13",
      "26",
      "16",
      "32"
    ],
    why: "总收益为 64Q − 2Q²，边际收益为 64 − 4Q。令 MR = MC，得 Q = 13。"
  },
  {
    id: "econ-U3-cost-3",
    unit: "econ-U3",
    en: "Fixed costs are £450. Variable costs are £18 per unit. Find average total cost at 50 units.",
    zh: "固定成本 £450，每件变动成本 £18。产量为 50 时平均总成本是多少？",
    options: [
      "27 GBP",
      "9 GBP",
      "18 GBP",
      "36 GBP"
    ],
    why: "平均总成本为 450 ÷ 50 + 18 = 27 英镑。"
  },
  {
    id: "econ-U4-exchange-3",
    unit: "econ-U4",
    en: "One pound rises from 6 to 7 local coins. How many extra coins does a £135 textbook cost?",
    zh: "每英镑由可兑换 6 枚本币升至 7 枚。一册 £135 的教材需多付多少枚本币？",
    options: [
      "135",
      "810",
      "945",
      "3"
    ],
    why: "每英镑多付 1 枚本币，教材的英镑标价不变，需多付 135 枚。"
  },
  {
    id: "econ-U4-debt-3",
    unit: "econ-U4",
    en: "Nominal GDP grows by 25% and nominal debt is fixed. The initial debt-to-GDP ratio was 45%. Find the new ratio.",
    zh: "名义 GDP 增长 25%，名义债务不变。原债务占 GDP 比例为 45%，新比例是多少？",
    options: [
      "36%",
      "45%",
      "20%",
      "70%"
    ],
    why: "分母变为原来的 1.25 倍，故新比率为 45% ÷ 1.25 = 36%。"
  },
  {
    id: "acc-U2-return-3",
    unit: "acc-U2",
    en: "Capital employed is £30000. Operating profit is £900. Find ROCE.",
    zh: "所用资本为 £30000，营业利润为 £900。求资本回报率 ROCE。",
    options: [
      "3%",
      "30%",
      "0.3%",
      "97%"
    ],
    why: "营业利润除以所用资本，再乘 100%，即 900 ÷ 30000 × 100%。"
  },
  {
    id: "acc-U2-variance-3",
    unit: "acc-U2",
    en: "Standard labour time is 3 h per item at £12 per hour. Making 10 items takes 34 h. Find the labour efficiency variance.",
    zh: "每件标准工时 3 小时，标准工资每小时 £12。生产 10 件用了 34 小时。求人工效率差异。",
    options: [
      "£48 adverse",
      "£48 favourable",
      "£4 adverse",
      "£360 favourable"
    ],
    why: "实际多耗 4 小时，按标准工资率计算，不利差异为 4 × £12 = £48。"
  },
  {
    id: "math-P3-ln-4",
    unit: "math-P3",
    en: "Find the gradient of y = ln(x² + 4) at x = 1.",
    zh: "求 y = ln(x² + 4) 在 x = 1 处的斜率。",
    options: [
      "2/5",
      "1/5",
      "2/4",
      "1/9"
    ],
    why: "链式法则给出 2x/(x² + 4)，代入 x = 1 得 2/5。"
  },
  {
    id: "math-P3-mod-4",
    unit: "math-P3",
    en: "Find the smaller root of ∣2x − 12∣ = 4.",
    zh: "求 ∣2x − 12∣ = 4 的较小根。",
    options: [
      "4",
      "8",
      "-4",
      "12"
    ],
    why: "令括号内的式子分别等于 ±4，得到 x = 4 或 8。"
  },
  {
    id: "math-P4-param-4",
    unit: "math-P4",
    en: "x = e^t and y = 4t². Find dy/dx at t = 1.",
    zh: "x = e^t，y = 4t²。求 t = 1 时的 dy/dx。",
    options: [
      "8/e",
      "4/e",
      "8e",
      "e/8"
    ],
    why: "dy/dt = 8t，dx/dt = e^t。用前者除以后者，再代入 t = 1。"
  },
  {
    id: "math-P4-parts-4",
    unit: "math-P4",
    en: "Evaluate the integral of 4x e^x from 0 to 1.",
    zh: "求 4x e^x 从 0 到 1 的定积分。",
    options: [
      "4",
      "0",
      "4e",
      "4(e − 1)"
    ],
    why: "分部积分得原函数 4(x − 1)e^x，上限处为 0，下限处为 −4。"
  },
  {
    id: "math-S2-tail-4",
    unit: "math-S2",
    en: "X is Poisson with mean 4. What is P(X ≥ 1)?",
    zh: "X 服从均值为 4 的泊松分布。求 P(X ≥ 1)。",
    options: [
      "1 − exp(−4)",
      "exp(−4)",
      "4 exp(−4)",
      "1 − 4 exp(−4)"
    ],
    why: "余事件为 X = 0，其概率为 exp(−4)。从 1 中减去这个概率。"
  },
  {
    id: "math-S2-var-4",
    unit: "math-S2",
    en: "16 independent trials have success probability 0.5. Find the variance of the number of successes.",
    zh: "16 次独立试验，每次成功概率为 0.5。求成功次数的方差。",
    options: [
      "4",
      "8",
      "16",
      "2.0"
    ],
    why: "二项分布方差 np(1 − p) = 16 × 0.5 × 0.5 = 4。"
  },
  {
    id: "math-M2-power-4",
    unit: "math-M2",
    en: "A motor delivers 48 kW at 8 m/s. Resistance is 400 N. Find the net forward force on a level road.",
    zh: "车辆以 8 m/s 在水平路面行驶，输出功率 48 kW，阻力 400 N。求前进方向的合力。",
    options: [
      "5600 N",
      "6000 N",
      "6400 N",
      "400 N"
    ],
    why: "牵引力 P/v = 48000/8 = 6000 N，再减去 400 N 阻力。"
  },
  {
    id: "math-M2-energy-4",
    unit: "math-M2",
    en: "A 4 kg sled starts from rest. Net work on it is 200 J. What is its speed?",
    zh: "4 kg 雪橇从静止出发，合力做功 200 J。求末速率。",
    options: [
      "10 m/s",
      "100 m/s",
      "50 m/s",
      "5 m/s"
    ],
    why: "合力做功等于动能增量，v² = 2 × 200/4 = 100 m²/s²。"
  },
  {
    id: "physics-U3-gradient-4",
    unit: "physics-U3",
    en: "For a wire, a graph of V against I in mA has slope 0.04 V/mA. Find R.",
    zh: "某导线的 V 对 I 图斜率为 0.04 V/mA。求电阻。",
    options: [
      "40 Ω",
      "400 Ω",
      "4 Ω",
      "0.04 Ω"
    ],
    why: "1 mA = 0.001 A，斜率等于 0.04 ÷ 0.001 = 40 V/A。"
  },
  {
    id: "physics-U4-impulse-4",
    unit: "physics-U4",
    en: "A triangular force–time pulse lasts 4 ms and peaks at 400 N. Find its impulse.",
    zh: "三角形力与时间图的脉冲宽度为 4 ms，峰值为 400 N。求冲量。",
    options: [
      "0.8 N s",
      "1.6 N s",
      "800 N s",
      "1600 N s"
    ],
    why: "冲量等于图下的面积，即 0.5 × 400 × 4/1000 = 0.8 N s。"
  },
  {
    id: "physics-U4-field-4",
    unit: "physics-U4",
    en: "A charge of 4 μC moves along a uniform electric field of 300 V/m through 0.20 m. Find work done by the field.",
    zh: "正电荷 4 μC 沿 300 V/m 匀强电场移动 0.20 m。求电场力做功。",
    options: [
      "240 μJ",
      "1200 μJ",
      "6000 μJ",
      "120 μJ"
    ],
    why: "电势降为 Ed = 60 V，电场力做功 qEd = 240 μJ。"
  },
  {
    id: "physics-U5-shm-4",
    unit: "physics-U5",
    en: "In SHM, amplitude is 4 cm and angular frequency is 5 rad/s. Find maximum acceleration.",
    zh: "简谐运动振幅为 4 cm，角频率为 5 rad/s。求最大加速度的大小。",
    options: [
      "1.0 m/s²",
      "20 m/s²",
      "100 m/s²",
      "0.2 m/s²"
    ],
    why: "最大加速度大小为 ω²A = 25 × 4/100 = 1 m/s²。"
  },
  {
    id: "physics-U5-star-4",
    unit: "physics-U5",
    en: "A black body star keeps the same radius. Its surface temperature in K increases by a factor of 4. Find the luminosity factor.",
    zh: "黑体恒星半径保持不变，表面绝对温度变为原来的 4 倍。光度变为原来的几倍？",
    options: [
      "256",
      "16",
      "4",
      "64"
    ],
    why: "L = 4πR²σT⁴。半径不变，光度比为 4⁴ = 256。"
  },
  {
    id: "physics-U6-log-4",
    unit: "physics-U6",
    en: "An exponential decay gives a slope of −0.04 per second for ln(A/A₀) against t. Find the time constant to 3 s.f.",
    zh: "指数衰减中 ln(A/A₀) 对 t 的斜率为 −0.04 每秒。求时间常数，保留三位有效数字。",
    options: [
      "25.0 s",
      "2.50 s",
      "0.0400 s",
      "250 s"
    ],
    why: "斜率等于 −1/τ，取其负倒数得 τ = 100/4 s。"
  },
  {
    id: "physics-U6-loglog-4",
    unit: "physics-U6",
    en: "A plot of ln y against ln x has slope −4. By what factor does y change when x doubles?",
    zh: "ln y 对 ln x 作图，斜率为 −4。x 加倍时，y 变为原来的几倍？",
    options: [
      "1/16",
      "16",
      "1/4",
      "4"
    ],
    why: "y 与 x 的负 4 次方成正比，故比例为 2^(−4)。"
  },
  {
    id: "chem-U4-buffer-4",
    unit: "chem-U4",
    en: "A buffer has equal concentrations of HA and A⁻. Given Ka = 10^(−4), find pH.",
    zh: "缓冲液中 HA 和 A⁻ 浓度相等，Ka = 10^(−4)。求 pH。",
    options: [
      "4",
      "10",
      "7",
      "5"
    ],
    why: "酸和共轭碱浓度相等，[H⁺] = Ka，pH = pKa = 4。"
  },
  {
    id: "chem-U4-kinetics-4",
    unit: "chem-U4",
    en: "The rate is k[A]²[B]. If [A] is multiplied by 4 and [B] is halved, find the rate factor.",
    zh: "速率为 k[A]²[B]。[A] 变为 4 倍，[B] 减半。速率变为原来的几倍？",
    options: [
      "8.0",
      "16",
      "32",
      "2.0"
    ],
    why: "按反应级数计算倍率，4² × 0.5 = 8。"
  },
  {
    id: "chem-U5-charge-4",
    unit: "chem-U5",
    en: "An ion M has charge +4. It binds six F⁻ ligands. What is the charge of the complex?",
    zh: "金属离子 M 带 +4 电荷，与六个 F⁻ 配位。配离子的电荷数是多少？",
    options: [
      "-2",
      "2",
      "10",
      "-10"
    ],
    why: "六个 F⁻ 合计带 −6 电荷，配离子总电荷数为 4 − 6 = -2。"
  },
  {
    id: "chem-U6-abs-4",
    unit: "chem-U6",
    en: "Calibration gives absorbance A = 0.10c + 0.02, with c in mmol/L. Find c if A = 0.42.",
    zh: "校准关系为 A = 0.10c + 0.02，c 的单位为 mmol/L。A = 0.42 时 c 是多少？",
    options: [
      "4 mmol/L",
      "4.2 mmol/L",
      "4.4 mmol/L",
      "40 mmol/L"
    ],
    why: "先减去截距，再除以斜率，c = (0.42 − 0.02)/0.10。"
  },
  {
    id: "bio-U4-efficiency-4",
    unit: "bio-U4",
    en: "Producers store 8000 kJ. Herbivores gain 1600 kJ as new biomass. Find the energy transfer efficiency.",
    zh: "生产者储存 8000 kJ，草食动物新增生物量含 1600 kJ。求能量传递效率。",
    options: [
      "20%",
      "80%",
      "40%",
      "4%"
    ],
    why: "传递效率为新增生物量所含能量除以上一营养级能量，即 1600/8000 × 100%。"
  },
  {
    id: "bio-U5-heart-4",
    unit: "bio-U5",
    en: "Cardiac output is 8 L/min at 100 beats per minute. Find the stroke volume.",
    zh: "心输出量为 8 L/min，心率为每分钟 100 次。求每搏输出量。",
    options: [
      "80 mL",
      "8 mL",
      "800 mL",
      "4000 mL"
    ],
    why: "每搏量为每分钟输出体积除以心率，即 8000/100 mL。"
  },
  {
    id: "bio-U6-sample-4",
    unit: "bio-U6",
    en: "In 20 quadrats of 0.5 m² each, 120 plants are counted. Estimate the density per m².",
    zh: "在 20 个面积各 0.5 m² 的样方内共数到 120 株植物。估算每平方米的株数。",
    options: [
      "12",
      "6",
      "24",
      "3.0"
    ],
    why: "总株数除以取样总面积，即 120 ÷ (20 × 0.5)。"
  },
  {
    id: "econ-U3-max-4",
    unit: "econ-U3",
    en: "P = 72 − 2Q. Marginal cost is £16. Find the profit-maximising output.",
    zh: "反需求函数为 P = 72 − 2Q，边际成本恒为 £16。求利润最大化产量。",
    options: [
      "14",
      "28",
      "18",
      "36"
    ],
    why: "总收益为 72Q − 2Q²，边际收益为 72 − 4Q。令 MR = MC，得 Q = 14。"
  },
  {
    id: "econ-U3-cost-4",
    unit: "econ-U3",
    en: "Fixed costs are £600. Variable costs are £24 per unit. Find average total cost at 50 units.",
    zh: "固定成本 £600，每件变动成本 £24。产量为 50 时平均总成本是多少？",
    options: [
      "36 GBP",
      "12 GBP",
      "24 GBP",
      "48 GBP"
    ],
    why: "平均总成本为 600 ÷ 50 + 24 = 36 英镑。"
  },
  {
    id: "econ-U4-exchange-4",
    unit: "econ-U4",
    en: "One pound rises from 8 to 9 local coins. How many extra coins does a £180 textbook cost?",
    zh: "每英镑由可兑换 8 枚本币升至 9 枚。一册 £180 的教材需多付多少枚本币？",
    options: [
      "180",
      "1440",
      "1620",
      "4"
    ],
    why: "每英镑多付 1 枚本币，教材的英镑标价不变，需多付 180 枚。"
  },
  {
    id: "econ-U4-debt-4",
    unit: "econ-U4",
    en: "Nominal GDP grows by 25% and nominal debt is fixed. The initial debt-to-GDP ratio was 60%. Find the new ratio.",
    zh: "名义 GDP 增长 25%，名义债务不变。原债务占 GDP 比例为 60%，新比例是多少？",
    options: [
      "48%",
      "60%",
      "35%",
      "85%"
    ],
    why: "分母变为原来的 1.25 倍，故新比率为 60% ÷ 1.25 = 48%。"
  },
  {
    id: "acc-U2-return-4",
    unit: "acc-U2",
    en: "Capital employed is £40000. Operating profit is £1600. Find ROCE.",
    zh: "所用资本为 £40000，营业利润为 £1600。求资本回报率 ROCE。",
    options: [
      "4%",
      "40%",
      "0.4%",
      "96%"
    ],
    why: "营业利润除以所用资本，再乘 100%，即 1600 ÷ 40000 × 100%。"
  },
  {
    id: "acc-U2-variance-4",
    unit: "acc-U2",
    en: "Standard labour time is 4 h per item at £12 per hour. Making 10 items takes 45 h. Find the labour efficiency variance.",
    zh: "每件标准工时 4 小时，标准工资每小时 £12。生产 10 件用了 45 小时。求人工效率差异。",
    options: [
      "£60 adverse",
      "£60 favourable",
      "£5 adverse",
      "£480 favourable"
    ],
    why: "实际多耗 5 小时，按标准工资率计算，不利差异为 5 × £12 = £60。"
  },
  {
    id: "math-P3-ln-5",
    unit: "math-P3",
    en: "Find the gradient of y = ln(x² + 5) at x = 1.",
    zh: "求 y = ln(x² + 5) 在 x = 1 处的斜率。",
    options: [
      "2/6",
      "1/6",
      "2/5",
      "1/11"
    ],
    why: "链式法则给出 2x/(x² + 5)，代入 x = 1 得 2/6。"
  },
  {
    id: "math-P3-mod-5",
    unit: "math-P3",
    en: "Find the smaller root of ∣2x − 15∣ = 5.",
    zh: "求 ∣2x − 15∣ = 5 的较小根。",
    options: [
      "5",
      "10",
      "-5",
      "15"
    ],
    why: "令括号内的式子分别等于 ±5，得到 x = 5 或 10。"
  },
  {
    id: "math-P4-param-5",
    unit: "math-P4",
    en: "x = e^t and y = 5t². Find dy/dx at t = 1.",
    zh: "x = e^t，y = 5t²。求 t = 1 时的 dy/dx。",
    options: [
      "10/e",
      "5/e",
      "10e",
      "e/10"
    ],
    why: "dy/dt = 10t，dx/dt = e^t。用前者除以后者，再代入 t = 1。"
  },
  {
    id: "math-P4-parts-5",
    unit: "math-P4",
    en: "Evaluate the integral of 5x e^x from 0 to 1.",
    zh: "求 5x e^x 从 0 到 1 的定积分。",
    options: [
      "5",
      "0",
      "5e",
      "5(e − 1)"
    ],
    why: "分部积分得原函数 5(x − 1)e^x，上限处为 0，下限处为 −5。"
  },
  {
    id: "math-S2-tail-5",
    unit: "math-S2",
    en: "X is Poisson with mean 5. What is P(X ≥ 1)?",
    zh: "X 服从均值为 5 的泊松分布。求 P(X ≥ 1)。",
    options: [
      "1 − exp(−5)",
      "exp(−5)",
      "5 exp(−5)",
      "1 − 5 exp(−5)"
    ],
    why: "余事件为 X = 0，其概率为 exp(−5)。从 1 中减去这个概率。"
  },
  {
    id: "math-S2-var-5",
    unit: "math-S2",
    en: "20 independent trials have success probability 0.5. Find the variance of the number of successes.",
    zh: "20 次独立试验，每次成功概率为 0.5。求成功次数的方差。",
    options: [
      "5",
      "10",
      "20",
      "2.5"
    ],
    why: "二项分布方差 np(1 − p) = 20 × 0.5 × 0.5 = 5。"
  },
  {
    id: "math-M2-power-5",
    unit: "math-M2",
    en: "A motor delivers 60 kW at 10 m/s. Resistance is 500 N. Find the net forward force on a level road.",
    zh: "车辆以 10 m/s 在水平路面行驶，输出功率 60 kW，阻力 500 N。求前进方向的合力。",
    options: [
      "5500 N",
      "6000 N",
      "6500 N",
      "500 N"
    ],
    why: "牵引力 P/v = 60000/10 = 6000 N，再减去 500 N 阻力。"
  },
  {
    id: "math-M2-energy-5",
    unit: "math-M2",
    en: "A 5 kg sled starts from rest. Net work on it is 360 J. What is its speed?",
    zh: "5 kg 雪橇从静止出发，合力做功 360 J。求末速率。",
    options: [
      "12 m/s",
      "144 m/s",
      "72 m/s",
      "6 m/s"
    ],
    why: "合力做功等于动能增量，v² = 2 × 360/5 = 144 m²/s²。"
  },
  {
    id: "physics-U3-gradient-5",
    unit: "physics-U3",
    en: "For a wire, a graph of V against I in mA has slope 0.05 V/mA. Find R.",
    zh: "某导线的 V 对 I 图斜率为 0.05 V/mA。求电阻。",
    options: [
      "50 Ω",
      "500 Ω",
      "5 Ω",
      "0.05 Ω"
    ],
    why: "1 mA = 0.001 A，斜率等于 0.05 ÷ 0.001 = 50 V/A。"
  },
  {
    id: "physics-U4-impulse-5",
    unit: "physics-U4",
    en: "A triangular force–time pulse lasts 5 ms and peaks at 400 N. Find its impulse.",
    zh: "三角形力与时间图的脉冲宽度为 5 ms，峰值为 400 N。求冲量。",
    options: [
      "1 N s",
      "2 N s",
      "1000 N s",
      "2000 N s"
    ],
    why: "冲量等于图下的面积，即 0.5 × 400 × 5/1000 = 1 N s。"
  },
  {
    id: "physics-U4-field-5",
    unit: "physics-U4",
    en: "A charge of 5 μC moves along a uniform electric field of 300 V/m through 0.20 m. Find work done by the field.",
    zh: "正电荷 5 μC 沿 300 V/m 匀强电场移动 0.20 m。求电场力做功。",
    options: [
      "300 μJ",
      "1500 μJ",
      "7500 μJ",
      "150 μJ"
    ],
    why: "电势降为 Ed = 60 V，电场力做功 qEd = 300 μJ。"
  },
  {
    id: "physics-U5-shm-5",
    unit: "physics-U5",
    en: "In SHM, amplitude is 5 cm and angular frequency is 5 rad/s. Find maximum acceleration.",
    zh: "简谐运动振幅为 5 cm，角频率为 5 rad/s。求最大加速度的大小。",
    options: [
      "1.25 m/s²",
      "25 m/s²",
      "125 m/s²",
      "0.25 m/s²"
    ],
    why: "最大加速度大小为 ω²A = 25 × 5/100 = 1.25 m/s²。"
  },
  {
    id: "physics-U5-star-5",
    unit: "physics-U5",
    en: "A black body star keeps the same radius. Its surface temperature in K increases by a factor of 5. Find the luminosity factor.",
    zh: "黑体恒星半径保持不变，表面绝对温度变为原来的 5 倍。光度变为原来的几倍？",
    options: [
      "625",
      "25",
      "5",
      "125"
    ],
    why: "L = 4πR²σT⁴。半径不变，光度比为 5⁴ = 625。"
  },
  {
    id: "physics-U6-log-5",
    unit: "physics-U6",
    en: "An exponential decay gives a slope of −0.05 per second for ln(A/A₀) against t. Find the time constant to 3 s.f.",
    zh: "指数衰减中 ln(A/A₀) 对 t 的斜率为 −0.05 每秒。求时间常数，保留三位有效数字。",
    options: [
      "20.0 s",
      "2.00 s",
      "0.0500 s",
      "200 s"
    ],
    why: "斜率等于 −1/τ，取其负倒数得 τ = 100/5 s。"
  },
  {
    id: "physics-U6-loglog-5",
    unit: "physics-U6",
    en: "A plot of ln y against ln x has slope −5. By what factor does y change when x doubles?",
    zh: "ln y 对 ln x 作图，斜率为 −5。x 加倍时，y 变为原来的几倍？",
    options: [
      "1/32",
      "32",
      "1/5",
      "5"
    ],
    why: "y 与 x 的负 5 次方成正比，故比例为 2^(−5)。"
  },
  {
    id: "chem-U4-buffer-5",
    unit: "chem-U4",
    en: "A buffer has equal concentrations of HA and A⁻. Given Ka = 10^(−5), find pH.",
    zh: "缓冲液中 HA 和 A⁻ 浓度相等，Ka = 10^(−5)。求 pH。",
    options: [
      "5",
      "9",
      "7",
      "6"
    ],
    why: "酸和共轭碱浓度相等，[H⁺] = Ka，pH = pKa = 5。"
  },
  {
    id: "chem-U4-kinetics-5",
    unit: "chem-U4",
    en: "The rate is k[A]²[B]. If [A] is multiplied by 5 and [B] is halved, find the rate factor.",
    zh: "速率为 k[A]²[B]。[A] 变为 5 倍，[B] 减半。速率变为原来的几倍？",
    options: [
      "12.5",
      "25",
      "50",
      "2.5"
    ],
    why: "按反应级数计算倍率，5² × 0.5 = 12.5。"
  },
  {
    id: "chem-U5-charge-5",
    unit: "chem-U5",
    en: "An ion M has charge +5. It binds six F⁻ ligands. What is the charge of the complex?",
    zh: "金属离子 M 带 +5 电荷，与六个 F⁻ 配位。配离子的电荷数是多少？",
    options: [
      "-1",
      "1",
      "11",
      "-11"
    ],
    why: "六个 F⁻ 合计带 −6 电荷，配离子总电荷数为 5 − 6 = -1。"
  },
  {
    id: "chem-U6-abs-5",
    unit: "chem-U6",
    en: "Calibration gives absorbance A = 0.10c + 0.02, with c in mmol/L. Find c if A = 0.52.",
    zh: "校准关系为 A = 0.10c + 0.02，c 的单位为 mmol/L。A = 0.52 时 c 是多少？",
    options: [
      "5 mmol/L",
      "5.2 mmol/L",
      "5.4 mmol/L",
      "50 mmol/L"
    ],
    why: "先减去截距，再除以斜率，c = (0.52 − 0.02)/0.10。"
  },
  {
    id: "bio-U4-efficiency-5",
    unit: "bio-U4",
    en: "Producers store 8000 kJ. Herbivores gain 2000 kJ as new biomass. Find the energy transfer efficiency.",
    zh: "生产者储存 8000 kJ，草食动物新增生物量含 2000 kJ。求能量传递效率。",
    options: [
      "25%",
      "75%",
      "50%",
      "5%"
    ],
    why: "传递效率为新增生物量所含能量除以上一营养级能量，即 2000/8000 × 100%。"
  },
  {
    id: "bio-U5-heart-5",
    unit: "bio-U5",
    en: "Cardiac output is 10 L/min at 100 beats per minute. Find the stroke volume.",
    zh: "心输出量为 10 L/min，心率为每分钟 100 次。求每搏输出量。",
    options: [
      "100 mL",
      "10 mL",
      "1000 mL",
      "5000 mL"
    ],
    why: "每搏量为每分钟输出体积除以心率，即 10000/100 mL。"
  },
  {
    id: "bio-U6-sample-5",
    unit: "bio-U6",
    en: "In 25 quadrats of 0.5 m² each, 175 plants are counted. Estimate the density per m².",
    zh: "在 25 个面积各 0.5 m² 的样方内共数到 175 株植物。估算每平方米的株数。",
    options: [
      "14",
      "7",
      "28",
      "3.5"
    ],
    why: "总株数除以取样总面积，即 175 ÷ (25 × 0.5)。"
  },
  {
    id: "econ-U3-max-5",
    unit: "econ-U3",
    en: "P = 80 − 2Q. Marginal cost is £20. Find the profit-maximising output.",
    zh: "反需求函数为 P = 80 − 2Q，边际成本恒为 £20。求利润最大化产量。",
    options: [
      "15",
      "30",
      "20",
      "40"
    ],
    why: "总收益为 80Q − 2Q²，边际收益为 80 − 4Q。令 MR = MC，得 Q = 15。"
  },
  {
    id: "econ-U3-cost-5",
    unit: "econ-U3",
    en: "Fixed costs are £750. Variable costs are £30 per unit. Find average total cost at 50 units.",
    zh: "固定成本 £750，每件变动成本 £30。产量为 50 时平均总成本是多少？",
    options: [
      "45 GBP",
      "15 GBP",
      "30 GBP",
      "60 GBP"
    ],
    why: "平均总成本为 750 ÷ 50 + 30 = 45 英镑。"
  },
  {
    id: "econ-U4-exchange-5",
    unit: "econ-U4",
    en: "One pound rises from 10 to 11 local coins. How many extra coins does a £225 textbook cost?",
    zh: "每英镑由可兑换 10 枚本币升至 11 枚。一册 £225 的教材需多付多少枚本币？",
    options: [
      "225",
      "2250",
      "2475",
      "5"
    ],
    why: "每英镑多付 1 枚本币，教材的英镑标价不变，需多付 225 枚。"
  },
  {
    id: "econ-U4-debt-5",
    unit: "econ-U4",
    en: "Nominal GDP grows by 25% and nominal debt is fixed. The initial debt-to-GDP ratio was 75%. Find the new ratio.",
    zh: "名义 GDP 增长 25%，名义债务不变。原债务占 GDP 比例为 75%，新比例是多少？",
    options: [
      "60%",
      "75%",
      "50%",
      "100%"
    ],
    why: "分母变为原来的 1.25 倍，故新比率为 75% ÷ 1.25 = 60%。"
  },
  {
    id: "acc-U2-return-5",
    unit: "acc-U2",
    en: "Capital employed is £50000. Operating profit is £2500. Find ROCE.",
    zh: "所用资本为 £50000，营业利润为 £2500。求资本回报率 ROCE。",
    options: [
      "5%",
      "50%",
      "0.5%",
      "95%"
    ],
    why: "营业利润除以所用资本，再乘 100%，即 2500 ÷ 50000 × 100%。"
  },
  {
    id: "acc-U2-variance-5",
    unit: "acc-U2",
    en: "Standard labour time is 5 h per item at £12 per hour. Making 10 items takes 56 h. Find the labour efficiency variance.",
    zh: "每件标准工时 5 小时，标准工资每小时 £12。生产 10 件用了 56 小时。求人工效率差异。",
    options: [
      "£72 adverse",
      "£72 favourable",
      "£6 adverse",
      "£600 favourable"
    ],
    why: "实际多耗 6 小时，按标准工资率计算，不利差异为 6 × £12 = £72。"
  }
];

// src/ial-zh.ts
var zhBank = {
  "math-P1:0": (n) => `坡道 y = x² + ${2 + n % 8}x 在 x = 2 处的斜率是多少？`,
  "math-P1:1": "求 x² − 6x + 14 的最小值。",
  "math-P1:2": "门的边线为 y = 3x − 2。哪条直线与它垂直？",
  "math-P1:3": "已知 a > 0，化简 √(16a⁶)。",
  "math-P1:4": "小路经过 (1,3)，且 dy/dx = 2x。求 x = 3 时的 y。",
  "math-P1:5": "矩形庭院一边靠河，其余三边共用 36 m 栅栏。最大面积是多少？",
  "math-P1:6": "抛物线 y = x² + kx + 9 与 x 轴相切于正半轴。求 k。",
  "math-P1:7": (n) => `城堡拱门的高度为 y = ${(2 + n % 8) ** 2} − x² 米。求地面处的宽度。`,
  "math-P1:8": "桥形曲线 y = x³ − 6x² + 13x 在 x = 1 处的切线交 y 轴于 A。求 A 到原点的距离。",
  "math-P2:0": "求圆 x² + y² − 4x + 6y = 12 的圆心。",
  "math-P2:1": (n) => `数列首项为 7，每项比前一项多 ${2 + n % 6}。求第 10 项。`,
  "math-P2:2": "求 (1 + 2x)⁴ 展开式中 x² 的系数。",
  "math-P2:3": "哪一项是 x³ − 4x² + x + 6 的因式？",
  "math-P2:4": "当 0° ≤ x < 360° 时，sin x = 0.5 有几个解？",
  "math-P2:5": "等比数列第 2 项为 12，第 5 项为 1.5。求无穷级数之和。",
  "math-P2:6": "求圆 x² + y² = 25 在 (3,4) 处的切线的纵截距。",
  "math-P2:7": "求 x 从 1 到 3 时 y = 2x 与 x 轴之间的面积。",
  "math-P2:8": (n) => `第一座塔需要 ${3 + n % 7} 面旗，每座新塔都需要前一座的两倍。四座塔共需几面旗？`,
  "math-P2:9": "花园由拱线 y = 8x − x² 与直路 y = 2x 围成。求其面积。",
  "math-M1:0": "质量 5 kg 的补给车以 3 m/s² 加速。求合力大小。",
  "math-M1:1": "质量 4 kg 的箱子受到向右 24 N 的拉力和 8 N 的反向摩擦力。求加速度。",
  "math-M1:2": "均匀吊桥长 8 m、重 300 N。水平时重力对一端的力矩是多大？",
  "math-M1:3": "光滑水平地面对静止物块施加什么力？",
  "math-M1:4": "小车以 6 m/s 匀速直线运动 20 s。求位移大小。",
  "math-M1:5": "长 6 m、重 180 N 的均匀木板两端有支撑。重 120 N 的鹅站在距左端 1 m 处。求右端支持力。",
  "math-M1:6": "光滑水平地面上，3 kg 与 2 kg 小车由绷紧的轻绳相连。水平拉力 20 N 作用于 3 kg 小车并牵引两车。求绳张力。",
  "math-M1:7": (n) => `补给车从静止开始以 ${2 + n % 5} m/s² 匀加速运动 4 s。求位移。`,
  "math-M1:8": "沿粗糙斜面向上用 55 N 的力拉动 5 kg 箱子。sin θ = 0.6，cos θ = 0.8，μ = 0.25，g = 10 m/s²。求加速度。",
  "math-S1:0": "两条捷径可用的概率分别为 0.8 和 0.5，且相互独立。两条都可用的概率是多少？",
  "math-S1:1": "求 2、5、9、10、20 的中位数。",
  "math-S1:2": "离散随机变量 X 的方差为 4。求 Var(3X − 1)。",
  "math-S1:3": "正态变量的均值为 70，标准差为 5。求 80 对应的标准分数。",
  "math-S1:4": "哪个相关系数代表最强的线性关系？",
  "math-S1:5": "宝箱中 1/5 是假的。探测器对假箱和真箱报警的概率分别为 90% 和 10%。已报警时为假箱的概率是多少？",
  "math-S1:6": "随机变量取 1、2、3 的概率分别为 k、2k、2k。求方差。",
  "math-S1:7": "两扇暗门独立打开，概率分别为 0.5 和 0.6。至少一扇打开的概率是多少？",
  "math-S1:8": "金库有 4 把金钥匙和 3 把银钥匙。不放回地随机抽两把，已知至少一把是金钥匙，两把都是金钥匙的概率是多少？",
  "math-D1:0": "边权非负时，哪种算法可以求单源最短路径？",
  "math-D1:1": "9 个顶点的生成树有几条边？",
  "math-D1:2": "连通图各顶点的度数满足什么条件时存在欧拉回路？",
  "math-D1:3": "标准项目网络中，关键路径上的活动满足什么条件？",
  "math-D1:4": "一个无向图有 12 条边。所有顶点的度数之和是多少？",
  "math-D1:5": "已知 x + y ≤ 8，x ≤ 5，y ≤ 6，x,y ≥ 0。求 3x + 2y 的最大值。",
  "math-D1:6": "连通路网总长 40，奇点仅有 A、B、C、D。最短距离 AB=3、CD=7、AC=4、BD=4、AD=6、BC=5。求最短闭合巡查路程。",
  "math-D1:7": "16 间城堡房间以树形通道相连。在原本不相邻的两间房间间加一条通道，现在有几个环？",
  "math-D1:8": "建门时 A(4 h) 和 B(6 h) 并行。C(5 h) 在 A 后，D(2 h) 在 A、B 后，E(3 h) 在 C、D 后。求 B 的总时差。",
  "math-P3:0": "对 ln(3x + 1) 求导。",
  "math-P3:1": "已知 f(x) = 2x − 7，求其反函数。",
  "math-P3:2": "求 cos(π/3 + π/6) 的精确值。",
  "math-P3:3": "对 x eˣ 关于 x 求导。",
  "math-P3:4": "当 x > 0 时，化简 e^(2 ln x)。",
  "math-P3:5": "设 f(x) = x²e^(−x)，x ≥ 0。在哪一点取得最大值？",
  "math-P3:6": "求 y = ln(x² + 1) 在 x = 1 处切线的纵截距。",
  "math-P3:7": "魔法锁将 x 映射到 ln(x + 4)。输入多少时输出为 0？",
  "math-P3:8": "塔中鸽子数量为 P(t) = 300/(1 + 9e^(−0.2t))。当 P = 150 时，求其增长速率。",
  "math-P4:0": "将 3/[(x + 1)(x + 4)] 分解成部分分式。",
  "math-P4:1": "求 (1, 2, −1) · (3, 1, 5)。",
  "math-P4:2": "已知 x² + y² = 16 且 y ≠ 0，求 dy/dx。",
  "math-P4:3": "求 (1 + 4x)^(−1/2) 在 x = 0 附近展开式中 x 的系数。",
  "math-P4:4": "哪一项是 x cos x 的原函数？",
  "math-P4:5": "已知 x = t² + 1，y = t³ − 3t，求 t = 1 时的 d²y/dx²。",
  "math-P4:6": "将 x 从 0 到 2 时 y = √(1 + x) 与 x 轴间的区域绕 x 轴旋转一周。求体积。",
  "math-P4:7": "巡逻队沿 r = (2,3,1) + t(4,−1,2) 行进。求 t = 2 时的位置。",
  "math-P4:8": "喷泉边缘满足 x = t²，y = t³ + t，t > 0。求切线平行于 y = 2x + 7 的所有 t。",
  "math-M2:0": "质量 3 kg 的小车以 4 m/s 运动。求动能。",
  "math-M2:1": "起重机在 5 s 内将重 50 N 的物体竖直提升 3 m。求平均有用功率。",
  "math-M2:2": "完全弹性正碰的恢复系数是多少？",
  "math-M2:3": "已知速度 v = 4t² + 3，求 t = 2 时的加速度。",
  "math-M2:4": "均匀三角形薄板的重心沿长为 L 的中线距底边多远？",
  "math-M2:5": "质量 4 kg 的小车以 10 m/s 驶入粗糙水平轨道，受到 18 N 恒定阻力，行驶 4 m。求末速率。",
  "math-M2:6": "2 kg 小车以 6 m/s 与静止的 4 kg 小车正碰，恢复系数为 0.5。求较重小车碰后的速率。",
  "math-M2:7": "烘焙坊的绞盘对小车施加 25 N 水平恒力，小车沿力的方向以 3 m/s 运动。求功率。",
  "math-M2:8": "质量 5 kg 的包裹从静止沿长 8 m、高差 4 m 的斜坡下滑，受到 5 N 恒定阻力。取 g = 10 m/s²，求末速率。",
  "math-S2:0": "已知 X ~ B(10, 0.3)，求 E(X)。",
  "math-S2:1": "泊松变量的均值为 7，求方差。",
  "math-S2:2": "X 在 [2,10] 上均匀分布，求 P(X < 5)。",
  "math-S2:3": "连续型概率密度函数 f 必须满足哪一条件？",
  "math-S2:4": "单尾检验中 p = 0.03，显著性水平为 5%。应如何决策？",
  "math-S2:5": "三扇门各自独立打开的概率为 0.6。已知至少一扇打开，求三扇全开的概率。",
  "math-S2:6": "在 0 < x < 2 时概率密度为 kx²，其余处为零。求中位数。",
  "math-S2:7": (n) => `图书馆访客到达服从平均每小时 ${2 + n % 7} 人的泊松过程。求半小时内的平均访客数。`,
  "math-S2:8": "大厅 5 扇门各自独立打开的概率为 0.8。已知第一扇已打开，求总共至少 4 扇打开的概率。",
  "physics-U1:0": (n) => `电梯以 ${3 + n % 10} m/s 匀速运行 12 s。求路程。`,
  "physics-U1:1": "速度与时间关系图的斜率表示什么物理量？",
  "physics-U1:2": "弹簧在线性弹性范围内受力 12 N 时伸长 0.04 m。求劲度系数 k。",
  "physics-U1:3": "金属丝受 60 N 拉力，横截面积为 2 mm²。求拉应力。",
  "physics-U1:4": "一只鹅在空气中以终端速率竖直下落。哪项正确？",
  "physics-U1:5": "起重机在 24 s 内将 120 kg 雕像竖直提升 8 m，效率为 75%。取 g = 10 m/s²，求平均输入功率。",
  "physics-U1:6": "均匀金属丝长 L、直径 d，受拉伸长 x。另一根同材质的丝长 2L、直径 2d。在线性范围内施加相同拉力，伸长多少？",
  "physics-U1:7": "门上的弹簧伸长 0.10 m，力从零线性增至 40 N。求储存的弹性势能。",
  "physics-U1:8": "绳截面积 4.0 mm²，原长 2.0 m，悬挂 200 N 重物。杨氏模量为 50 GPa，在线性范围内伸长多少？",
  "physics-U2:0": "波速 340 m/s，频率 170 Hz。求波长。",
  "physics-U2:1": "6 Ω 和 3 Ω 两个电阻并联，求总电阻。",
  "physics-U2:2": "灯泡两端电压为 12 V，电流为 0.5 A。求功率。",
  "physics-U2:3": "光从空气进入玻璃时，哪个量保持不变？",
  "physics-U2:4": "光子的频率为 f。哪个表达式表示它的能量？",
  "physics-U2:5": "电池电动势 9.0 V，内阻 1.0 Ω，外接两盏并联的 8.0 Ω 灯。求路端电压。",
  "physics-U2:6": "长 0.80 m 的弦两端固定，在 150 Hz 下形成三个波腹。求波速。",
  "physics-U2:7": (n) => `城门灯接在 12 V 电源上，电流为 ${2 + n % 6} A。10 s 内转移多少能量？`,
  "physics-U2:8": "两盏 6 Ω 灯并联后与 1 Ω 电阻串联，接在理想 12 V 电源上。求其中一盏灯的功率。",
  "physics-U3:0": "哪项改变最直接地减小测量单次振动时间的随机不确定度？",
  "physics-U3:1": "螺旋测微器闭合时读数为 +0.03 mm，测金属丝时为 1.18 mm。求修正读数。",
  "physics-U3:2": "固定的零点误差主要影响什么？",
  "physics-U3:3": "长度为 40.0 ± 0.5 cm，求百分比不确定度。",
  "physics-U3:4": "用螺旋测微器测金属丝直径时，为什么要在多个位置读数？",
  "physics-U3:5": "电阻率 ρ = πd²R/(4L)。d、R、L 的百分比不确定度分别为 2%、3%、1%。估算 ρ 的最大百分比不确定度。",
  "physics-U3:6": "以伸长量 (mm) 为横轴、力 (N) 为纵轴的直线经过 (2,0.8) 和 (12,4.8)。求劲度系数，单位 N/m。",
  "physics-U3:7": "塔钟在 32.0 s 内完成 20 次全振动。求周期。",
  "physics-U3:8": "金属丝电压为 6.0 ± 0.1 V，电流为 0.50 ± 0.02 A。将百分比不确定度相加，估算 R = V/I 的绝对不确定度。",
  "physics-U4:0": "物体以 6 m/s 做半径为 2 m 的圆周运动。求向心加速度。",
  "physics-U4:1": "孤立系统所受合外力为零。哪个物理量必定守恒？",
  "physics-U4:2": "4 μF 电容器两端电压为 5 V。求电荷量。",
  "physics-U4:3": "静止的电子和正电子湮灭产生两个光子。两光子的动量有何关系？",
  "physics-U4:4": "哪项改变使真空中两个位置固定的点电荷间的静电力加倍？",
  "physics-U4:5": "理想电容器在 12 V 时储能 36 mJ，放电至 6 V 时释放多少能量？",
  "physics-U4:6": "带电粒子垂直于匀强磁场运动。在非相对论条件下，动能变为原来的 4 倍、磁场变为 2 倍。轨道半径如何变化？",
  "physics-U4:7": "旋转展台每秒转 3 圈。求角速度。",
  "physics-U4:8": "水平光滑轨道上，3 kg 小车以 4 m/s 撞上静止的 1 kg 小车并粘在一起。损失多少动能？",
  "physics-U5:0": "一定量理想气体的体积不变，绝对温度加倍。压强如何变化？",
  "physics-U5:1": "将 0.5 kg 水升温 4 K 需要多少能量？取 c = 4200 J kg⁻¹ K⁻¹。",
  "physics-U5:2": "简谐运动中，哪个量的大小在平衡位置达到最大？",
  "physics-U5:3": "样品的半衰期为 2 h。6 h 后原有原子核还剩多大比例？",
  "physics-U5:4": "恒星的光度不变，距离加倍时观测到的辐射通量密度如何变化？",
  "physics-U5:5": "恒星甲的半径是乙的 2 倍，表面绝对温度为乙的一半。视为黑体，求甲与乙的光度比。",
  "physics-U5:6": "探测器计数率在 8 h 内从每分钟 180 次降至 60 次。本底为每分钟 20 次。求半衰期。",
  "physics-U5:7": "学院烤箱中的理想气体质量和压强不变，绝对温度从 300 K 升至 450 K。求体积比 V₂/V₁。",
  "physics-U5:8": "观测到两颗恒星的辐射通量密度相同。A 的距离是 B 的 3 倍，表面温度相同。视为黑体，求 Rₐ/Rᵦ。",
  "physics-U6:0": "已知 y = axⁿ 且 x、y、a 均为正，哪种作图方式得到直线？",
  "physics-U6:1": "测量放射性衰变计数率时，取对数前应做哪项修正？",
  "physics-U6:2": "最佳拟合斜率为 4.0，允许的最大斜率为 4.3。用该直线估算斜率的绝对不确定度。",
  "physics-U6:3": "测比热容时，哪项改变能减小向环境散热造成的系统误差？",
  "physics-U6:4": "小振幅单摆满足 T² = 4π²L/g。哪张图的斜率为 4π²/g？",
  "physics-U6:5": "已知 T² = 4π²L/g。以 L 为横轴、T² 为纵轴作图，斜率为 4.00 s²/m，不确定度为 2%。求 g 及其绝对不确定度。",
  "physics-U6:6": "RC 放电时 ln(V / 1 V) 对时间图的斜率为 −0.25 s⁻¹。R = 20 kΩ，求 C。",
  "physics-U6:7": "检验单摆是否满足 T² ∝ L 时，T² 对 L 的图像应有什么特征？",
  "physics-U6:8": "城堡时钟电容按 V = V₀e^(−t/RC) 放电。ln(V/V₀) 对 t 的斜率为 −0.020 ms⁻¹。C = 10 μF，求 R。",
  "chem-U1:0": "镁的原子序数为 12。Mg²⁺ 有多少个电子？",
  "chem-U1:1": "哪一种的电负性最高？",
  "chem-U1:2": "甲烷分子的空间形状是什么？",
  "chem-U1:3": "由共用一对电子形成的是什么键？",
  "chem-U1:4": (n) => `水的摩尔质量为 18 g/mol，求 ${1 + n % 9} mol 水的质量。`,
  "chem-U1:5": "某化合物中 C、H、O 的质量分数分别为 40.0%、6.7%、53.3%，摩尔质量为 180 g/mol。取 C=12、H=1、O=16，求分子式。",
  "chem-U1:6": "假设某元素只有质量分别为 62 和 65 的两种同位素，平均原子质量为 63.2。较重同位素的丰度是多少？",
  "chem-U1:7": "石碑上一个离子含 17 个质子、18 个中子和 18 个电子。它的质量数和电荷分别是多少？",
  "chem-U1:8": "矿物 M₂O₃ 中氧的质量分数为 30.0%。取 Aᵣ(O) = 16.0，求 Aᵣ(M)。",
  "chem-U2:0": "硫酸根离子 SO₄²⁻ 中硫的氧化数是多少？",
  "chem-U2:1": "哪个变化吸热？",
  "chem-U2:2": "相邻水分子之间为什么有较强的吸引力？",
  "chem-U2:3": "CH₃CH₂OH 属于哪个同系列？",
  "chem-U2:4": "沿第 2 族从上到下可观察到哪个趋势？",
  "chem-U2:5": "0.050 mol 物质溶于 100 g 水中，温度上升 5.0 K。假定无热损失，取 c = 4.2 J g⁻¹ K⁻¹。估算摩尔焓变。",
  "chem-U2:6": "A → B 的 ΔH = +45 kJ/mol，C → B 的 ΔH = −70 kJ/mol。求 2A → 2C 的 ΔH。",
  "chem-U2:7": "为什么护城河上的冰能浮在水面？",
  "chem-U2:8": "能量图中反应物为 40，生成物为 10，峰值为 125 kJ/mol。求正反应焓变和逆反应活化能。",
  "chem-U3:0": "用滴定管读取无色水溶液体积时，如何避免视差？",
  "chem-U3:1": "量取并移出固定的 25.00 cm³ 液体，哪种仪器最合适？",
  "chem-U3:2": "三次滴定体积为 22.40、22.45、23.10 cm³。求最接近两次的平均值，保留两位小数。",
  "chem-U3:3": "熔程窄且接近预期熔点，通常说明什么？",
  "chem-U3:4": "多次测量结果彼此接近，却偏离公认值。哪项描述合适？",
  "chem-U3:5": "滴定管每次读数的不确定度为 ±0.05 cm³。两次读数之差为 20.00 cm³。求最大百分比不确定度。",
  "chem-U3:6": "样品干燥前为 2.50 g，干燥后为 2.20 g。若减少的全是水，原样品含水质量百分比是多少？",
  "chem-U3:7": "样品三次读数为 18.10、18.15 和 18.80 cm³。求极差。",
  "chem-U3:8": "由质量 25.0 ± 0.1 g 和体积 20.0 ± 0.2 cm³ 求密度。估算密度的最大百分比不确定度。",
  "chem-U4:0": "已知速率 = k[A]²[B]，总反应级数是多少？",
  "chem-U4:1": "密闭体系处于动态平衡时，哪项正确？",
  "chem-U4:2": "理想溶液中 [H⁺] = 10⁻⁵ mol/dm³，求 pH。",
  "chem-U4:3": "哪项改变能改变给定反应的平衡常数？",
  "chem-U4:4": "一级反应的半衰期是 15 min。45 min 后还剩多大比例？",
  "chem-U4:5": "仅将 [A] 加倍，速率变为 4 倍。将 [A] 和 [B] 都加倍，速率变为 8 倍。若 [A] 变为 3 倍而 [B] 减半，速率变为几倍？",
  "chem-U4:6": "缓冲液中酸的 pKa = 4.80，共轭碱浓度为酸的两倍。取 log₁₀2 = 0.30，求 pH。",
  "chem-U4:7": "反应速率 = k[A][B]²。仅将 [B] 加倍，速率如何变化？",
  "chem-U4:8": "恒容密闭体系中 A ⇌ 2B。起始 [A] = 0.80 mol/dm³，[B] = 0；平衡时 [A] = 0.40 mol/dm³。求 Kc。",
  "chem-U5:0": "按 A Level 常用定义，哪一项描述过渡元素？",
  "chem-U5:1": "配体向中心金属离子提供什么？",
  "chem-U5:2": "[Cu(H₂O)₆]²⁺ 的配位数是多少？",
  "chem-U5:3": "蛋白质中氨基酸残基之间通过什么键连接？",
  "chem-U5:4": "伯胺为什么能作碱？",
  "chem-U5:5": "[Co(en)₂Cl₂]⁺ 中 en 为中性双齿配体。求 Co 的氧化数及配位数。",
  "chem-U5:6": "直链由 8 个氨基酸残基仅以肽键相连。游离单体摩尔质量之和为 944 g/mol，水为 18 g/mol。求该链的摩尔质量。",
  "chem-U5:7": "图中金属离子只与 3 个双齿配体配位。求配位数。",
  "chem-U5:8": "两个单电子电对的标准还原电势为 +0.80 V 和 +0.34 V。求自发方向的标准电池电动势，并判断哪个电对发生还原。",
  "chem-U6:0": "校准直线经过原点。在线性范围内，浓度加倍时吸光度如何变化？",
  "chem-U6:1": "测吸光度时为什么使用空白样品？",
  "chem-U6:2": "斑点和溶剂前沿距基线分别为 3.0 cm 和 6.0 cm。求 Rf。",
  "chem-U6:3": "如何从浓度与时间关系图上求生成物的瞬时生成速率？",
  "chem-U6:4": "发现异常测量值时，最恰当的处理是什么？",
  "chem-U6:5": "仪器关系式 A = 0.20c + 0.04，c 的单位为 mmol/dm³。原液稀释至 5 倍体积后 A = 0.44。求原液浓度。",
  "chem-U6:6": "ln k 对 1/T 图的斜率为 −6000 K。取 R = 8.31 J mol⁻¹ K⁻¹，估算活化能，单位 kJ/mol。",
  "chem-U6:7": "墨水在 10 s 和 30 s 时的吸光度分别为 0.35 和 0.55。求吸光度的平均增长速率。",
  "chem-U6:8": "校准直线经过 (c=2,A=0.22) 和 (c=6,A=0.62)。墨水稀释至原浓度的四分之一后 A=0.42。求原浓度。",
  "acc-U1:0": (n) => `城门成本为 ${((2 + n % 12) * 5 + 1) * 1e3} 美元，残值 1000 美元，使用年限 5 年。求直线法年折旧额。`,
  "acc-U1:1": "面包店期初存货 400 美元、购货 950 美元、期末存货 350 美元。求销售成本。",
  "acc-U1:2": "客户通过银行转账结清应收账款。应如何记账？",
  "acc-U1:3": "哪笔交易会使总资产和所有者权益等额增加？",
  "acc-U1:4": "销售收入 7500 美元，毛利 1500 美元。求销售毛利率。",
  "acc-U1:5": "试算平衡表无法发现哪项错误？",
  "acc-U1:6": "什么是年末应计未付费用？",
  "acc-U1:7": "某存货成本 72 美元，预计售价 80 美元，销售费用 12 美元。该存货应按多少入账？",
  "acc-U1:8": "本年支付租金 8400 美元，期初预付 300 美元，期末欠付 500 美元，无其他余额。求本年租金费用。",
  "acc-U1:9": "风车成本 12000 美元，按余额递减法每年折旧 25%。满两年后以 7200 美元售出。求处置损益。",
  "acc-U1:10": "某商户期初净资产 18000 美元，期末 24500 美元。年内追加资本 2500 美元，提取 1800 美元。求利润。",
  "acc-U1:11": (n) => `鹅店以 ${100 + 20 * (n % 15)} 美元购入旗帜，按成本加成 25%。售价是多少？`,
  "acc-U1:12": "食堂现销 9200 美元，收回赊销款 13400 美元。应收账款从 1800 增至 2400 美元，核销坏账 300 美元。无折扣或退货。求总收入。",
  "acc-U2:0": "纪念品单价 18 美元，单位变动成本 11 美元。求单位边际贡献。",
  "acc-U2:1": "固定成本 1800 美元，单位边际贡献 6 美元。求盈亏平衡销售量。",
  "acc-U2:2": "哪种预算能根据实际业务量调整？",
  "acc-U2:3": "某项目初始支出 4000 美元，每年均匀产生 1000 美元净现金流入。求投资回收期。",
  "acc-U2:4": "面值 1 美元的普通股以 1.80 美元发行。每股溢价是多少？",
  "acc-U2:5": "哪项现金流属于公司的筹资活动？",
  "acc-U2:6": "预计销量 1600 件，盈亏平衡销量 1000 件。求以件数表示的安全边际。",
  "acc-U2:7": "机器工时是唯一稀缺资源时，通常应优先生产哪种产品？",
  "acc-U2:8": "面包店固定成本 4800 美元，单价 24 美元，单位变动成本 14 美元。单位变动成本上升 2 美元后，要卖多少件才获利 1600 美元？",
  "acc-U2:9": "项目现投入 5000 美元，未来两年各年末流入 3000 美元。折现系数为 0.91 和 0.83。求净现值。",
  "acc-U2:10": "每件标准用量 2 kg 面粉，标准价 3 美元/kg。生产 400 件实际耗用 870 kg，单价 2.80 美元/kg。求材料用量差异。",
  "acc-U2:11": (n) => `学院徽章售价 ${7 + n % 9} 美元，单位变动成本 3 美元。卖几枚能弥补 ${(4 + n % 9) * 150} 美元固定成本？`,
  "acc-U2:12": "面包店有 120 机器工时。每个面包贡献 6 美元、耗时 0.5 h，最多售 120 个。每个蛋糕贡献 15 美元、耗时 1.5 h，需求不限。求最大总边际贡献。",
  "econ-U1:0": "学生用一小时造桥，放弃了次优选择——复习物理。机会成本是什么？",
  "econ-U1:1": "价格上涨 10%，需求量下降 20%。求需求价格弹性绝对值。",
  "econ-U1:2": "哪项是实证陈述？",
  "econ-U1:3": "其他条件不变时，收入增加使正常品需求曲线向哪个方向移动？",
  "econ-U1:4": "低于市场均衡价格的有效最高限价通常会导致什么？",
  "econ-U1:5": "门票需求 Qd = 180 − 3P，供给 Qs = 20 + P。最高限价为 30。求短缺量。",
  "econ-U1:6": "面包店以每个 2 美元卖出 500 个面包。涨价 10% 后销量下降 15%。求销售收入的百分比变化。",
  "econ-U1:7": "面包和果酱互为互补品。其他条件不变时，面包涨价会怎样影响果酱需求？",
  "econ-U1:8": "过桥票需求 Qd = 100 − 2P，供给 Qs = 10 + P。对卖方每张征税 6 美元。买方每张承担多少税？",
  "econ-U2:0": "哪一项属于收入循环中的注入？",
  "econ-U2:1": "哪一变化是扩张性财政政策的例子？",
  "econ-U2:2": "通胀率从 6% 降至 2%。总体价格水平如何变化？",
  "econ-U2:3": "哪个表达式表示开放经济中的总需求？",
  "econ-U2:4": "产业结构永久改变后，某人缺乏新兴行业所需技能。最可能属于哪种失业？",
  "econ-U2:5": "简单模型中，边际储蓄、税收、进口倾向分别为 0.10、0.15、0.25。注入 1200 万美元后，收入最终增加多少？",
  "econ-U2:6": "名义 GDP 从 400 升至 462，GDP 平减指数从 100 升至 110。求实际 GDP 增长率。",
  "econ-U2:7": "鹅堡有 950 人就业、50 人失业，另有 200 人不属于劳动力。求失业率。",
  "econ-U2:8": "城堡名义收入增加 12%，价格指数从 125 升至 140。求实际收入的百分比变化。",
  "econ-U3:0": "企业在常规内部最优点实现利润最大化时，满足什么条件？",
  "econ-U3:1": "产量从 9 件增至 10 件，总成本从 120 美元增至 134 美元。求边际成本。",
  "econ-U3:2": "面粉厂与购买其面粉的面包店合并。这属于哪一类整合？",
  "econ-U3:3": "哪种市场结构通常由少数相互依赖的大企业主导？",
  "econ-U3:4": "哪个因素能提高市场的可竞争性？",
  "econ-U3:5": "价格 P = 40 − 2Q，总成本 TC = 8Q + 20。利润最大化时利润是多少？",
  "econ-U3:6": "前四大企业份额分别为 30%、20%、15% 和 10%。第二与第四合并，销量不变。求新的前三家集中度。",
  "econ-U3:7": "与外界隔绝的城堡里，只有一家面包店购买面粉。它在面粉市场中处于什么地位？",
  "econ-U3:8": "摊位面对 P = 30 − Q，总成本 TC = 6Q + 24。利润最大化时的利润比收入最大化时高多少？",
  "econ-U4:0": "一个国家在生产某商品时具有比较优势的条件是什么？",
  "econ-U4:1": "哪项政策直接对进口商品征税？",
  "econ-U4:2": "洛伦兹曲线表示什么？",
  "econ-U4:3": "每美元从兑换 8 个本币单位变为兑换 10 个。本币发生了什么变化？",
  "econ-U4:4": "哪项通常包含在人类发展指数中？",
  "econ-U4:5": "资源相同时，A 岛可生产 12 本书或 6 个蛋糕，B 岛可生产 9 本书或 3 个蛋糕。假定机会成本不变，哪项正确？",
  "econ-U4:6": "货物贸易差额 −30，服务贸易差额 +18，初次收入净额 −5，二次收入净额 +4，单位均为十亿。求经常账户余额。",
  "econ-U4:7": "城堡购买一本 20 美元的外国书。每美元兑换 7 枚本地硬币，未计手续费时需几枚？",
  "econ-U4:8": "王国只出口书、进口墨水。出口价格指数从 100 升至 120，进口价格指数从 100 升至 150。贸易条件如何变化？"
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
  course("econ", "经济", 10, "E", ["U1 市场运作", "U2 宏观经济与政策"], ["U3 企业行为", "U4 全球经济发展"]),
  course("bio", "生物", 35, "N", ["U1 分子、运输与健康", "U2 细胞、发育与多样性", "U3 实验技能 I"], ["U4 能量与环境", "U5 呼吸、内环境与协调", "U6 实验技能 II"])
];
var units = courses.reduce((a, c) => a.concat(c.units), []);
var unit = (id) => units.find((u) => u.id === id);
var subject = (id) => courses.find((c) => c.id === id);
var starterUnits = courses.map((c) => c.units[0].id);
var banks = { math, physics, chem, acc, econ, bio: {} };
function mix(n) {
  n = n | 0;
  n = Math.imul(n ^ n >>> 16, 2146121005);
  n = Math.imul(n ^ n >>> 15, 2221713035);
  return (n ^ n >>> 16) >>> 0;
}
var advanced = /* @__PURE__ */ new Set([
  "bio-U1-04",
  "bio-U1-07",
  "bio-U1-12",
  "bio-U2-04",
  "bio-U2-06",
  "bio-U2-11",
  "bio-U3-01",
  "bio-U3-04",
  "bio-U3-07",
  "bio-U4-04",
  "bio-U4-05",
  "bio-U4-09",
  "bio-U5-04",
  "bio-U5-06",
  "bio-U5-08",
  "bio-U6-04",
  "bio-U6-09",
  "bio-U6-11"
]);
var library = new Map(units.map((u) => {
  const original = (banks[u.subject][u.id.split("-")[1]] || []).concat(campus[u.id] || []);
  const imported = ial_extra_default.filter((item) => item.unit === u.id);
  const entries2 = original.concat(imported.map((item) => [(advanced.has(item.id) ? "!" : "") + item.en, ...item.options, item.why].join(" | ")));
  return [u.id, { entries: entries2, imported, base: original.length }];
}));
function entries(id) {
  return library.get(id).entries;
}
function token(id, idx) {
  const { base, imported } = library.get(id);
  return idx < base ? String(idx) : "@" + imported[idx - base].id;
}
function generate(id, idx, seed) {
  const { base, imported, entries: entries2 } = library.get(id);
  const entry = entries2[idx], n = mix(seed) % 1e3;
  const data = idx < base ? void 0 : imported[idx - base];
  const str = typeof entry === "string" ? entry : entry(n);
  const [text, ok, b, c, d, why] = data ? [data.en, ...data.options, data.why] : str.split("|").map((x) => x.trim());
  const translation = data?.zh ?? zhBank[id + ":" + idx];
  const zh = typeof translation === "function" ? translation(n) : translation;
  const options = [ok, b, c, d];
  for (let i = 3; i > 0; i--) {
    const j = mix(seed + i * 1024 + idx) % (i + 1), v = options[i];
    options[i] = options[j];
    options[j] = v;
  }
  return {
    id: mix(seed + 731).toString(36) + "-" + idx.toString(36),
    unit: id,
    zh,
    source: id + ":" + token(id, idx) + ":" + seed,
    level: str.startsWith("!") ? 2 : 1,
    stem: text.replace(/^!/, ""),
    options,
    key: options.indexOf(ok),
    why
  };
}
function review(ref, seed, saved) {
  const [id, i, old] = ref.split(":");
  const { imported, base } = library.get(id);
  const pos = i.startsWith("@") ? imported.findIndex((q) => q.id === i.slice(1)) : Number(i);
  if (pos < 0 && saved) return { ...saved, id: mix(seed ?? Number(old)).toString(36) + "-archived" };
  if (pos < 0) throw Error("原题已移出题库");
  return generate(id, i.startsWith("@") ? base + pos : pos, seed === void 0 ? Number(old) : seed);
}
function pick(unitIds, level2, seed, recent = []) {
  const pool = [];
  for (const id of unitIds) entries(id).forEach((e, idx) => {
    const str = typeof e === "string" ? e : e(0);
    if (level2 === "all" || str.startsWith("!") === (level2 === 2)) pool.push({ id, idx });
  });
  const delay = Math.min(pool.length - 1, 48);
  const fresh = pool.filter((t) => !recent.slice(0, delay).includes(t.id + ":" + token(t.id, t.idx)));
  const use = fresh.length ? fresh : pool;
  const chosen = use[mix(seed + 57) % use.length];
  if (!chosen) throw Error("当前单元没有可选题目");
  return generate(chosen.id, chosen.idx, seed);
}
function publicQuestion(q) {
  const zh = q.zh ?? review(q.source).zh;
  return { id: q.id, unit: q.unit, stem: q.stem, zh, options: q.options, level: q.level };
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
    N: "绕过花粉迷宫",
    D: "替组员补写了两页报告",
    R: "队友说马上到，倒退一格",
    Q: "监考鹅没收了小纸条",
    J: "说好只睡一分钟的"
  };
  const cost = tile === "T" ? 2 + (r.inflation ? 3 : 0) : ["J", "R"].includes(tile) ? 1 : ["D", "Q", "N"].includes(tile) ? 2 : 0;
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
function compareRoutes(r, target, cautious) {
  if (target < 0 || target === r.pos) return null;
  const fast = route(r, target);
  if (!fast) return null;
  const count = (way) => way.filter((i) => danger(r, i)).length;
  const dangerCount = count(fast);
  const safer = dangerCount && route(r, target, true) || fast;
  const canAvoid = count(safer) < dangerCount;
  const chosen = cautious && canAvoid ? safer : fast;
  return { chosen, cost: moveCost(r, chosen.length), hazards: count(chosen), canAvoid, extra: safer.length - fast.length };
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
      const options2 = [visible.indexOf("V"), visible.lastIndexOf("V")];
      target = options2.sort((a, b) => path(visible, ai.pos, a).length - path(visible, ai.pos, b).length)[chance(70) ? 0 : 1];
    }
    const options = compareRoutes(ai, target, false);
    const detour = !!(options?.canAvoid && options.extra <= 2 * options.hazards && options.cost + options.extra <= ai.ap);
    stepTo(ai, target, detour);
  }
  return ai;
}
function defenceAdvice(r) {
  const opened = r.events.findIndex((s) => s.stars > 0);
  const walked = r.events.slice(0, opened < 0 ? void 0 : opened).filter((s) => s.kind === "move");
  const triggers = new Set(walked.filter((s) => pieces[r.board[s.pos]].hazard).map((s) => s.pos));
  const intro = (opened < 0 ? "攻方未开库，已走 " : "攻方开库用 ") + walked.length + " 步，途经 " + triggers.size + " 处机关。";
  const vault = r.board.indexOf("V"), dist = path(r.board, GATE, vault).length;
  const coord = (p) => "从左上数第 " + (yOf(p) + 1) + " 行第 " + (xOf(p) + 1) + " 列";
  const cells = [...new Set(walked.map((s) => s.pos))].filter((n) => r.board[n] === "." || r.board[n] === ":");
  let best = -1, extra = 0;
  if (counts(r.board, "#") < pieces["#"].max) {
    for (const n of cells) {
      const edited = place(r.board, n, "#"), route2 = path(edited, GATE, vault);
      if (route2 && route2.length - dist > extra && !validateBoard(edited)) {
        best = n;
        extra = route2.length - dist;
      }
    }
  }
  if (best >= 0) return { suggestion: { tile: best, piece: "#" }, advice: intro + "在" + coord(best) + "加一格城墙，可让开库最短路线增加 " + extra + " 步。" };
  if (counts(r.board, "T") < pieces.T.max) {
    const n = cells.find((n2) => !validateBoard(place(r.board, n2, "T")));
    if (n !== void 0) return { suggestion: { tile: n, piece: "T" }, advice: intro + "可在" + coord(n) + "放收费站，迫使走这条路的对手绕行或答题。" };
  }
  return { advice: intro + "现有最短开库路线为 " + dist + " 步。试着移远红顶金库，保存后再比较路线。" };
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
function register(db, ctx) {
  const id = nextCode(db.players, ctx.seed);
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
  db.players[id] = p;
  return p;
}
function clock(p, now) {
  p.medals ??= [];
  p.savedAt ??= p.lastSeen || p.since;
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
function teamOf(db, p) {
  const t = p.team && db.teams[p.team];
  insist(t, "尚未加入小队");
  const i = t.members.findIndex((o) => o?.id === p.id);
  insist(i >= 0, "小队状态已更新");
  return { t, i };
}
function abandon(db, t, i) {
  const owner = t.members[i];
  insist(owner && !t.done[i], "已完成的贡献会永久保留");
  const mate = db.players[owner.id];
  mate.team = null;
  if (mate.quiz?.purpose === "team") mate.quiz = null;
  t.members[i] = null;
  if (t.members.every((m) => !m)) delete db.teams[t.code];
}
function createTeam(db, p, mode, bonus, ctx) {
  insist(!p.team, "已有进行中的小队");
  insist(mode === "relay" || mode === "split", "未知副本");
  insist(bonus === "" || studyPieces.includes(bonus), "请选择学科图纸");
  const code = nextCode(db.teams, ctx.seed);
  db.teams[code] = {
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
function joinTeam(db, p, code, ctx) {
  insist(!p.team, "已有进行中的小队");
  insist(typeof code === "string" && /^\d{6}$/.test(code), "请输入六位队伍码");
  const t = db.teams[code];
  insist(t, "小队不存在或已经通关");
  insist(t.members.every((m) => !m || pairOK(p, db.players[m.id])), "无法加入该队");
  const seat = t.members.indexOf(null);
  insist(seat !== -1, "小队已满");
  t.members[seat] = identity(p);
  t.updated = ctx.now;
  p.team = t.code;
  p.lastTeam = null;
}
function teamPass(db, p, ctx) {
  const { t, i } = teamOf(db, p);
  insist(!t.done[i], "你的任务已经完成");
  t.done[i] = true;
  t.updated = ctx.now;
  if (t.mode === "relay") {
    if (i === 0) t.boost = t.route === "short" ? 15 : 5;
    if (i === 1) t.boost += t.route === "long" ? 10 : 20;
  }
  if (!t.done.every(Boolean)) {
    for (const m of t.members) if (m && m.id !== p.id) notify(db.players[m.id], p.name + " 已完成「" + teamInfo[t.mode].jobs[i] + "」");
    return "你的任务完成，贡献已保留";
  }
  const loot = [teamInfo[t.mode].reward, ...t.bonus ? [t.bonus] : []];
  for (const m of t.members) {
    const mate = db.players[m.id];
    for (const part of loot) award(mate, part);
    mate.gold += 60 + t.boost;
    mate.xp += 50;
    mate.lastTeam = t;
    if (mate.team === t.code) mate.team = null;
    notify(mate, teamInfo[t.mode].title + "通关！已收到 " + loot.map((x) => pieces[x].name).join("、"));
  }
  delete db.teams[t.code];
  return "三人通关 · 每人 +" + (60 + t.boost) + " 金币";
}
function openQuestion(db, p, cmd, ctx) {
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
    selected = review(item.source, ctx.seed, item.saved);
    extra.ref = item.source;
  } else if (purpose === "challenge") {
    insist(!p.raid, "请先结束攻城");
    const t = cmd.piece;
    insist(typeof t === "string" && studyPieces.includes(t), "图纸不可挑战");
    insist(!p.unlocked.includes(t), "这项已经解锁");
    const course2 = subject(pieces[t].rare);
    pool = p.units.filter((x) => unit(x).subject === course2.id);
    if (!pool.length) pool = [course2.units[0].id];
    hard = true;
    extra.piece = t;
  } else if (purpose === "team") {
    insist(!p.raid, "请先结束攻城");
    const { t, i } = teamOf(db, p);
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
  const q = selected || pick(pool, purpose === "study" ? "all" : hard ? 2 : 1, ctx.seed, p.recent);
  q.id += "-" + p.serial;
  p.recent.unshift(q.source.split(":").slice(0, 2).join(":"));
  p.recent = p.recent.slice(0, 48);
  p.quiz = { purpose, q, ...extra };
}
function respond(db, p, question, choice, ctx, live = false) {
  const session = p.quiz;
  insist(session && session.q.id === question, "题目已更新，请刷新");
  const { q, purpose } = session;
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
      p.wrong = p.wrong.filter((w) => w.source !== session.ref);
      reward.push("移出错题本");
    } else if (purpose === "challenge") {
      const t = session.piece;
      p.progress[t] = (p.progress[t] || 0) + 1;
      if (p.progress[t] >= 2) {
        award(p, t);
        reward.push("解锁" + pieces[t].name);
      } else reward.push("图纸进度 1/2");
    } else if (purpose === "team" && live) {
      reward.push("已提交小队任务");
    } else if (purpose === "team") {
      insist(p.team === session.room, "队伍已经变化");
      reward.push(teamPass(db, p, ctx));
    }
  } else {
    p.streak = 0;
    const key = q.source.split(":").slice(0, 2).join(":");
    const old = p.wrong.find((w) => w.source.startsWith(key + ":"));
    if (old) old.count++;
    else {
      p.wrong.unshift({ source: q.source, count: 1, saved: q.source.includes(":@") ? q : void 0 });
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
function summary(p, db, prank, now) {
  const r = p.raid;
  insist(r, "当前没有待结算的冒险");
  insist(Number.isInteger(prank) && prank >= 0 && prank < pranks.length, "整蛊不存在");
  const opponent = db.players[r.target];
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
function peer(db, id) {
  const p = typeof id === "string" && /^\d{6}$/.test(id) && db.players[id];
  insist(p, "未找到这位城主");
  return p;
}
function snapshot(db, p, find) {
  const { recent, quiz, reports, wrong, raid, ...visible } = p;
  const me = {
    ...visible,
    raid: raid ? mask(raid) : null,
    quiz: quiz ? { purpose: quiz.purpose, piece: quiz.piece, room: quiz.room, q: publicQuestion(quiz.q) } : null,
    reports: reports.map(({ board, events, ...info }) => info),
    wrong: wrong.map((w) => {
      const q = review(w.source, void 0, w.saved);
      return { unit: q.unit, stem: q.stem, count: w.count };
    })
  };
  const roster = p.open ? Object.values(db.players).filter((o) => o.open && pairOK(p, o) && (!find || o.id === find)).map((o) => ({ ...identity(o), level: level(o.xp), version: o.version, available: !p.daily.targets.includes(o.id), stars: p.best[o.id] || 0 })).sort((a, b) => Number(b.available) - Number(a.available) || Math.abs(a.level - level(p.xp)) - Math.abs(b.level - level(p.xp))).slice(0, 24) : [];
  if (find) insist(roster.length, "对方未开放攻防或编号有误");
  return { me, roster, team: p.team ? db.teams[p.team] : null, availableTeams: [] };
}
function execute(db, id, cmd, ctx) {
  const p = peer(db, id);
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
        const { t, i } = teamOf(db, p);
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
      const o = peer(db, cmd.target);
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
      const o = peer(db, cmd.target);
      insist(o.id !== p.id && ruleLabels.includes(cmd.reason), "请选择反馈原因");
      const report = p.reports.find((a) => a.id === cmd.reportId && a.target.id === o.id);
      insist(report, "请从该玩家的战报提交反馈");
      if (!db.flags.some((f) => f.by === p.id && f.report?.id === report.id)) {
        db.flags.unshift({ owner: o.id, by: p.id, report, reason: cmd.reason, time: now });
        db.flags.length = Math.min(150, db.flags.length);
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
      const dest = npc || peer(db, cmd.target);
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
      openQuestion(db, p, cmd, ctx);
      break;
    case "answer":
      info.verdict = respond(db, p, cmd.question, cmd.choice, ctx);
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
      info.result = summary(p, db, cmd.prank, now);
      break;
    case "drill": {
      insist(!p.raid, "请先结束攻城");
      const a = drill(p.board, ctx.seed, now);
      const held = a.stars < 3;
      const delta = held && !p.daily.defended ? 12 : 0;
      if (delta) {
        p.gold += delta;
        p.daily.defended = true;
      }
      const result = ["拦住了进攻", "守住了校旗", "阻止了撤离", "对手带旗撤离"][a.stars];
      const report = {
        id: a.id + "-" + p.serial,
        direction: "drill",
        time: now,
        target: { id: "practice", name: a.name, icon: a.icon },
        stars: a.stars,
        board: p.board,
        events: a.events,
        version: p.version,
        delta,
        prank: 0,
        ...defenceAdvice(a),
        note: result + " · 攻方 " + a.stars + " 星" + (delta ? " · 奖励 +12 金币" : "")
      };
      event(a, report.note);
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
      createTeam(db, p, cmd.mode, cmd.bonus, ctx);
      break;
    case "joinTeam":
      joinTeam(db, p, cmd.code, ctx);
      break;
    case "leaveTeam": {
      const { t, i } = teamOf(db, p);
      if (t.done[i]) {
        p.team = null;
      } else abandon(db, t, i);
      t.updated = now;
      break;
    }
    case "replace": {
      const { t } = teamOf(db, p);
      const owner = t.members[cmd.seat];
      insist(Number.isInteger(cmd.seat) && owner && owner.id !== p.id && !t.done[cmd.seat], "只能替换未完成任务的队友");
      const mate = db.players[owner.id];
      insist(now - mate.lastSeen >= replaceAfter, "队友可主动让位，离线 7 天后也可替补");
      abandon(db, t, cmd.seat);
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
  if (!["sync", "replay", "lookup"].includes(cmd.k)) {
    p.serial++;
    p.savedAt = now;
  }
  return { ...snapshot(db, p, find), ...info };
}

// node_modules/qrcode-generator/dist/qrcode.mjs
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
    const data = _errorCorrectionLevel << 3 | maskPattern;
    const bits = QRUtil.getBCHTypeInfo(data);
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
  const mapData = function(data, maskPattern) {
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
            if (byteIndex < data.length) {
              dark = (data[byteIndex] >>> bitIndex & 1) == 1;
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
    const data = new Array(totalCodeCount);
    let index = 0;
    for (let i = 0; i < maxDcCount; i += 1) {
      for (let r = 0; r < rsBlocks.length; r += 1) {
        if (i < dcdata[r].length) {
          data[index] = dcdata[r][i];
          index += 1;
        }
      }
    }
    for (let i = 0; i < maxEcCount; i += 1) {
      for (let r = 0; r < rsBlocks.length; r += 1) {
        if (i < ecdata[r].length) {
          data[index] = ecdata[r][i];
          index += 1;
        }
      }
    }
    return data;
  };
  const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
    const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
    const buffer = qrBitBuffer();
    for (let i = 0; i < dataList.length; i += 1) {
      const data = dataList[i];
      buffer.put(data.getMode(), 4);
      buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
      data.write(buffer);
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
  _this.addData = function(data, mode) {
    mode = mode || "Byte";
    let newData = null;
    switch (mode) {
      case "Numeric":
        newData = qrNumber(data);
        break;
      case "Alphanumeric":
        newData = qrAlphaNum(data);
        break;
      case "Byte":
        newData = qr8BitByte(data);
        break;
      case "Kanji":
        newData = qrKanji(data);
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
          const data = _dataList[i];
          buffer.put(data.getMode(), 4);
          buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
          data.write(buffer);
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
  const getBCHDigit = function(data) {
    let digit = 0;
    while (data != 0) {
      digit += 1;
      data >>>= 1;
    }
    return digit;
  };
  _this.getBCHTypeInfo = function(data) {
    let d = data << 10;
    while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
      d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
    }
    return (data << 10 | d) ^ G15_MASK;
  };
  _this.getBCHTypeNumber = function(data) {
    let d = data << 12;
    while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
      d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
    }
    return data << 12 | d;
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
var qrNumber = function(data) {
  const _mode = QRMode.MODE_NUMBER;
  const _data = data;
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _data.length;
  };
  _this.write = function(buffer) {
    const data2 = _data;
    let i = 0;
    while (i + 2 < data2.length) {
      buffer.put(strToNum(data2.substring(i, i + 3)), 10);
      i += 3;
    }
    if (i < data2.length) {
      if (data2.length - i == 1) {
        buffer.put(strToNum(data2.substring(i, i + 1)), 4);
      } else if (data2.length - i == 2) {
        buffer.put(strToNum(data2.substring(i, i + 2)), 7);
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
var qrAlphaNum = function(data) {
  const _mode = QRMode.MODE_ALPHA_NUM;
  const _data = data;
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
var qr8BitByte = function(data) {
  const _mode = QRMode.MODE_8BIT_BYTE;
  const _data = data;
  const _bytes = qrcode.stringToBytes(data);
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
var qrKanji = function(data) {
  const _mode = QRMode.MODE_KANJI;
  const _data = data;
  const stringToBytes2 = qrcode.stringToBytes;
  !(function(c, code) {
    const test = stringToBytes2(c);
    if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
      throw "sjis not supported.";
    }
  })("友", 38726);
  const _bytes = stringToBytes2(data);
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return ~~(_bytes.length / 2);
  };
  _this.write = function(buffer) {
    const data2 = _bytes;
    let i = 0;
    while (i + 1 < data2.length) {
      let c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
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
    if (i < data2.length) {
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
    _this2.write = function(data, length) {
      if (data >>> length != 0) {
        throw "length over";
      }
      while (_bitLength + length >= 8) {
        _out.writeByte(255 & (data << _bitLength | _bitBuffer));
        length -= 8 - _bitLength;
        data >>>= 8 - _bitLength;
        _bitBuffer = 0;
        _bitLength = 0;
      }
      _bitBuffer = data << _bitLength | _bitBuffer;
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
function lobby(addresses, port, lan) {
  const links = addresses.map((addr) => {
    const url = "http://" + addr + "/";
    const qr = qrcode_default(0, "M");
    qr.addData(url);
    qr.make();
    return "<article>" + qr.createSvgTag({ cellSize: 7, margin: 28, scalable: true }) + "<strong>" + url + "</strong></article>";
  }).join("");
  return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>鹅堡学院 · 同网试玩</title><style>body{margin:0;padding:5vh 24px;background:linear-gradient(150deg,#123957,#1e827a);min-height:100vh;box-sizing:border-box;color:#fff9dc;text-align:center;line-height:1.7;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif}main{margin:auto;max-width:840px}h1{font-weight:900;font-size:clamp(27px,5vw,40px);margin:6px}b{color:#ffd372}section{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:20px;margin:24px auto}article{display:grid;gap:10px;max-width:260px;padding:12px 12px 16px;border:3px solid #ffd886;border-radius:22px;background:#fff9ec;color:#123957;box-shadow:0 6px 0 #a26a37;word-break:break-all}svg{width:100%;border-radius:12px}a{display:inline-block;margin-top:20px;padding:12px 36px;border-radius:16px;background:#ffce54;border:2px solid #ffe294;color:#5d2c18;text-decoration:none;font-weight:800;box-shadow:0 4px 0 #bb6329}p{margin:14px auto;max-width:640px}small{color:#c9edeb}</style><main><b>鹅堡学院</b><h1>邀请同学一起试玩</h1>' + (links ? "<p>让手机或平板和这台电脑连上同一个可信 Wi-Fi，用系统相机扫码，或在浏览器输入下方地址。设备较多时，请选择与手机处于同一网段的地址。</p><section>" + links + "</section><p>每位同学在自己的设备上进入「小队」，用六位队伍码合作。想要互相攻城，请双方在「出征 → 玩家攻城」中开启攻防。</p>" : "<p>" + (lan ? "没有找到可用的局域网地址。连好 Wi-Fi 后，请重新打开 lan.cmd。" : "当前服务仅限这台电脑使用。若要让手机和平板加入，请先关闭当前服务，再启动 lan.cmd。") + "</p>") + '<a href="http://127.0.0.1:' + port + '/">在这台电脑上开始游戏</a><p><small>本地开发测试使用 HTTP。仅在可信的私人网络中试玩。关闭服务窗口即停止连接，存档会保留在电脑上。</small></p></main></html>';
}

// server/live.ts
var import_node_crypto = require("node:crypto");
function updates() {
  const boot = (0, import_node_crypto.randomBytes)(8).toString("hex");
  const cursors = /* @__PURE__ */ new Map();
  const peers = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Map();
  const cursor = (id) => boot + "." + (cursors.get(id) || 0);
  const active = (id) => seen.set(id, Date.now());
  function wait(id, since, res) {
    active(id);
    const group = peers.get(id) || /* @__PURE__ */ new Set();
    if (group.size >= 5) {
      res.writeHead(429);
      res.end();
      return;
    }
    function finish(stop = false) {
      if (!group.delete(finish)) return;
      if (!group.size) peers.delete(id);
      clearTimeout(timer);
      if (stop || res.destroyed || res.writableEnded) return;
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ changed: since !== cursor(id) }));
    }
    peers.set(id, group);
    group.add(finish);
    const timer = setTimeout(finish, 16e3);
    res.once("close", () => finish(true));
    if (since !== cursor(id)) finish();
  }
  function changed(ids) {
    for (const id of ids) {
      cursors.set(id, (cursors.get(id) || 0) + 1);
      for (const end of peers.get(id) || []) end();
    }
  }
  let rosters = {};
  function remember(teams) {
    rosters = teams;
  }
  function classrooms() {
    return Object.values(rosters).map((t) => {
      const members = t.members.flatMap((m) => m ? [m.id] : []);
      return {
        code: t.code,
        count: members.length,
        online: members.filter((id) => Date.now() - (seen.get(id) || 0) < 45e3).length,
        size: 3,
        playing: members.length === 3,
        ready: t.done.filter(Boolean).length,
        mode: t.mode
      };
    });
  }
  function close() {
    for (const group of peers.values()) for (const end of group) end();
  }
  const occupied = () => Array.from(seen.values()).some((t) => Date.now() - t < 45e3);
  return { changed, wait, cursor, active, remember, classrooms, close, occupied };
}

// server/main.ts
var import_node_zlib = require("node:zlib");
function school(mount = "", folder = "") {
  const live = updates();
  const flags = process.argv.slice(2);
  const lan = !mount && flags.includes("--lan");
  const root = __dirname;
  const data = (0, import_node_path.resolve)(folder || process.env.GOOSE_DATA || (0, import_node_path.join)(root, "..", ".local"));
  (0, import_node_fs.mkdirSync)(data, { recursive: true });
  const db = new import_node_sqlite.DatabaseSync((0, import_node_path.join)(data, "goosekeep.sqlite"));
  db.exec(
    "PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS realm (slot INTEGER PRIMARY KEY, payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, player TEXT NOT NULL);"
  );
  const load = db.prepare("SELECT payload FROM realm WHERE slot=1");
  const save = db.prepare("INSERT OR REPLACE INTO realm VALUES (1,?)");
  const session = db.prepare("SELECT player FROM sessions WHERE hash=?");
  const add = db.prepare("INSERT INTO sessions VALUES (?,?)");
  const hash = (s) => (0, import_node_crypto2.createHash)("sha256").update(s).digest("hex");
  const saved = load.get();
  if (saved) live.remember(JSON.parse(saved.payload).teams);
  const web = Buffer.from(
    (0, import_node_fs.readFileSync)((0, import_node_path.join)(root, "index.html"), "utf8").replace(
      "<head>",
      '<head><meta name="goose-lan" content="1">'
    )
  );
  const zipped = (0, import_node_zlib.gzipSync)(web, { level: 5 });
  const tag = 'W/"' + hash(web.toString()).slice(0, 24) + '"';
  const recent = /* @__PURE__ */ new Map();
  const cleanup = setInterval(() => {
    for (const [k, r] of recent) if (Date.now() > r.until) recent.delete(k);
  }, 15e3);
  cleanup.unref();
  function identify(auth) {
    const key = auth?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    const entry = key && session.get(hash(key));
    if (!entry) throw Error("此身份属于其他教室，请用原来上课的网址进入");
    return entry.player;
  }
  const port = mount ? Number(new URL(mount).port || 80) : Number(process.env.PORT || 8787);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error("PORT 无效");
  const hosts = /* @__PURE__ */ new Set(["127.0.0.1", "localhost"]);
  const addresses = [];
  if (lan) {
    for (const list of Object.values((0, import_node_os.networkInterfaces)()))
      for (const it of list || [])
        if (it.family === "IPv4" && !it.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(it.address))
          hosts.add(it.address);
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
      const ctx = { now: Date.now(), seed: (0, import_node_crypto2.randomInt)(4294967296) };
      let id, token2;
      if (auth) id = identify(auth);
      else {
        if (cmd?.k !== "sync") throw Error("请先进入学院");
        if (Object.keys(realm.players).length >= 256) throw Error("测试服已满");
        id = register(realm, ctx).id;
        token2 = (0, import_node_crypto2.randomBytes)(32).toString("hex");
        add.run(hash(token2), id);
      }
      if (cmd?.k !== "sync" && serial !== realm.players[id].serial) throw Error("其他窗口更新了存档，请刷新");
      const me = realm.players[id];
      const before = me.team ? realm.teams[me.team] : null;
      const snapshot2 = before ? JSON.stringify(before) : "";
      const affected = /* @__PURE__ */ new Set();
      const previous = before?.members.map((m) => m?.id) || [];
      const view = execute(realm, id, cmd, ctx);
      const after = me.team ? realm.teams[me.team] : null;
      if ((after ? JSON.stringify(after) : "") !== snapshot2) {
        for (const mate of previous) if (mate) affected.add(mate);
        for (const mate of after?.members || []) if (mate) affected.add(mate.id);
      }
      if (view.result?.direction === "out") affected.add(view.result.target.id);
      if (cmd.k !== "sync" && cmd.k !== "lookup" && cmd.k !== "replay") affected.add(id);
      save.run(JSON.stringify(realm));
      db.exec("COMMIT");
      live.active(id);
      live.remember(realm.teams);
      live.changed(affected);
      return { token: token2, view, cursor: live.cursor(id) };
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }
  async function handle(req, res) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; img-src 'self' data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; media-src data:; frame-ancestors 'none'; base-uri 'none'"
    );
    const host = req.headers.host || "";
    const valid = mount ? host === new URL(mount).host : hosts.has(host.split(":")[0]) && host.split(":")[1] === String(req.socket.localPort);
    if (!valid || req.headers.origin && req.headers.origin !== "http://" + host)
      return reply(res, 403, { error: "限本机或指定局域网地址使用" });
    const url = req.url?.split("?")[0];
    if (!mount && req.method === "GET" && url === "/join" && req.socket.remoteAddress === "127.0.0.1") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(lobby(addresses, req.socket.localPort, lan));
      return;
    }
    if (req.method === "GET" && (url === "/" || url === "/index.html")) {
      res.setHeader("ETag", tag);
      res.setHeader("Vary", "Accept-Encoding");
      res.setHeader("Cache-Control", "private, no-cache");
      if (req.headers["if-none-match"] === tag) {
        res.writeHead(304);
        res.end();
        return;
      }
      const compress = /(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers["accept-encoding"] || "");
      const body = compress ? zipped : web;
      if (compress) res.setHeader("Content-Encoding", "gzip");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Length": body.length });
      res.end(body);
      return;
    }
    if (req.method === "GET" && url === "/health") return reply(res, 200, { ok: true });
    if (req.method === "GET" && url && /^\/invite\/\d{6}$/.test(url)) {
      const code = url.slice(8);
      const address = mount || "http://" + (req.socket.remoteAddress === "127.0.0.1" && addresses.length ? addresses[0] : host);
      const link = address + "/#team=" + code;
      const qr = qrcode_default(0, "M");
      qr.addData(link);
      qr.make();
      return reply(res, 200, {
        link,
        local: /^http:\/\/(?:127\.0\.0\.1|localhost)(?:[:/]|$)/.test(link),
        qr: "data:image/svg+xml;base64," + Buffer.from(qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true })).toString("base64")
      });
    }
    if (req.method !== "POST" || url !== "/api" && url !== "/events")
      return reply(res, 404, { error: "无此页面" });
    if (req.headers["content-type"]?.split(";")[0] !== "application/json")
      return reply(res, 415, { error: "请求格式错误" });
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
      const auth = req.headers.authorization;
      if (url === "/events") {
        if (!auth) return reply(res, 401, { error: "请先进入学院" });
        return live.wait(identify(auth), input?.since, res);
      }
      const key = typeof input?.receipt === "string" && /^[a-f0-9]{32}$/.test(input.receipt) ? hash((auth || req.socket.remoteAddress || "") + "|" + JSON.stringify(input)) : "";
      const replay = key ? recent.get(key) : null;
      if (replay && replay.until > Date.now()) {
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(replay.body);
        return;
      }
      const result = transact(input?.cmd, input?.serial, auth);
      if (key && (result.token || input.cmd.k !== "sync")) {
        if (recent.size >= 384) recent.delete(recent.keys().next().value);
        recent.set(key, { body: JSON.stringify(result), until: Date.now() + 3e4 });
      }
      reply(res, 200, result);
    } catch (e) {
      const err = e instanceof Error && /^[\u3400-\u9fff]/.test(e.message) ? e.message : "指令无效，请重新同步";
      reply(res, 400, { error: err });
    }
  }
  const serverFor = () => (0, import_node_http.createServer)((req, res) => {
    handle(req, res).catch(() => {
      if (!res.headersSent) reply(res, 500, { error: "联机服务繁忙" });
    });
  });
  if (mount)
    return {
      server: serverFor(),
      classrooms: live.classrooms,
      occupied: live.occupied,
      stop: () => {
        live.close();
        clearInterval(cleanup);
        db.close();
      }
    };
  for (const name of hosts)
    if (name !== "localhost") {
      const server = serverFor();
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
            const browser = (0, import_node_child_process.spawn)("explorer.exe", [address], {
              windowsHide: true,
              detached: true,
              stdio: "ignore"
            });
            browser.on("error", () => console.log("请在浏览器打开 " + address));
            browser.unref();
          }, 250);
        }
      });
    }
}
if (require.main === module) school();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  school
});

import type {Bank} from '../core/questions'
export const math:Bank={
  P1:[
   s=>{const m=2+s%8;return 'A ramp follows y = x² + '+m+'x. What is its gradient at x = 2? | '+(m+4)+' | '+(m+2)+' | '+(2*m+4)+' | '+m+' | 对 x 求导得到 2x + '+m+'，再代入 x = 2。'},
   'What is the minimum of x² − 6x + 14? | 5 | 3 | 14 | −5 | 配方得 (x − 3)² + 5。当 x = 3 时取最小值 5。',
   'A gate has equation y = 3x − 2. Which line is perpendicular to it? | y = −x/3 | y = x/3 | y = 3x | y = −3x | 两条直线垂直时，非零有限斜率的乘积为 −1。',
   'For positive a, simplify √(16a⁶). | 4a³ | 8a³ | 4a² | 16a³ | 16 的正平方根是 4，a⁶ 的正平方根为 a³。',
   'The gradient of a path is dy/dx = 2x. It passes through (1, 3). Find y at x = 3. | 11 | 8 | 9 | 6 | 积分得 y = x² + C。代入 (1, 3) 得 C = 2，故 x = 3 时 y = 11。',
   '!A rectangular courtyard touches a river on one side. Use 36 m of fence on the other three sides. Find its largest possible area. | 162 m² | 81 m² | 144 m² | 324 m² | 设垂直河岸的两边长为 x，面积 x(36 − 2x)。顶点 x = 9，另一边 18，面积 162。',
   '!A parabola y = x² + kx + 9 touches the x-axis at a positive x. Find k. | −6 | 6 | −3 | 3 | 相切时判别式 k² − 36 = 0。重根 −k/2 要为正，所以 k = −6。'
  ],
  P2:[
   'What is the centre of x² + y² − 4x + 6y = 12? | (2, −3) | (−2, 3) | (4, −6) | (−4, 6) | 配方得到 (x − 2)² + (y + 3)² = 25。',
   s=>{const d=2+s%6;return 'A sequence starts at 7 and increases by '+d+' every term. Find term 10. | '+(7+9*d)+' | '+(7+10*d)+' | '+(7+8*d)+' | '+(7+7*d)+' | 第 10 项从首项起走 9 步，所以是 7 + 9 × '+d+'。'},
   'Find the coefficient of x² in (1 + 2x)⁴. | 24 | 12 | 16 | 6 | 从四个括号选两个 2x，故系数为 6 × 2² = 24。',
   'Which is a factor of x³ − 4x² + x + 6? | x − 2 | x + 2 | x − 1 | x + 3 | 代入 x = 2 得 8 − 16 + 2 + 6 = 0，故 x − 2 是因式。',
   'How many solutions does sin x = 0.5 have for 0° ≤ x < 360°? | 2 | 1 | 3 | 4 | 第一、二象限各有一个解，分别为 30° 和 150°。',
   '!A geometric series has second term 12 and fifth term 1.5. Find its sum to infinity. | 48 | 24 | 36 | 96 | 公比的三次方为 1.5/12 = 1/8，公比 1/2。首项 24，无穷和为 24/(1 − 1/2)。',
   '!The circle x² + y² = 25 touches a line at (3, 4). Find the y-intercept of that line. | 25/4 | 25/3 | 7 | 4 | 半径斜率 4/3，切线斜率 −3/4。代入接触点得截距 4 + 9/4。',
   'What is the area under y = 2x from x = 1 to x = 3? | 8 | 6 | 9 | 4 | 原函数为 x²，代入上下限得到 9 − 1 = 8。'
  ],
  P3:[
   'Differentiate ln(3x + 1). | 3/(3x + 1) | 1/(3x + 1) | 3 ln x | 3/x | 链式法则要乘内层导数 3。',
   'Given f(x) = 2x − 7, find the inverse function. | (x + 7)/2 | x/2 − 7 | 1/(2x − 7) | 2x + 7 | 把 y = 2x − 7 变形为 x = (y + 7)/2，再交换字母。',
   'Find the exact value of cos(π/3 + π/6). | 0 | 1 | 1/2 | √3/2 | 先相加得到 π/2，该角的余弦为 0。',
   'Differentiate x eˣ with respect to x. | (x + 1)eˣ | xeˣ | eˣ | (x − 1)eˣ | 乘积求导，第一项是 eˣ，第二项是 xeˣ。',
   'For x > 0, simplify e^(2 ln x). | x² | 2x | ln(x²) | e²x | 2 ln x = ln(x²)，指数与对数互逆。',
   '!Let f(x) = x²e^(−x), x ≥ 0. Where does its maximum occur? | x = 2 | x = 0 | x = 1 | x = 4 | f′(x) = e^(−x)x(2 − x)，在 2 的左侧为正、右侧为负。',
   '!The curve y = ln(x² + 1) has a tangent at x = 1. Find its y-intercept. | ln 2 − 1 | ln 2 + 1 | 1 − ln 2 | 0 | 切点是 (1, ln 2)。斜率 2x/(x² + 1) 在此为 1，所以截距为 ln 2 − 1。'
  ],
  P4:[
   'Resolve 3/[(x + 1)(x + 4)] into partial fractions. | 1/(x + 1) − 1/(x + 4) | 1/(x + 1) + 1/(x + 4) | 3/(x + 1) | 1/(x + 4) − 1/(x + 1) | 通分后分子为 (x + 4) − (x + 1) = 3。',
   'Find (1, 2, −1) · (3, 1, 5). | 0 | 10 | 1 | −2 | 点积为 3 + 2 − 5 = 0，两向量互相垂直。',
   'If x² + y² = 16 and y ≠ 0, find dy/dx. | −x/y | x/y | −y/x | 2x | 隐式求导得 2x + 2y(dy/dx) = 0。',
   'Find the coefficient of x in (1 + 4x)^(−1/2) near x = 0. | −2 | 2 | −1/2 | −4 | 二项展开的一次项为 (−1/2) × 4x。',
   'Which antiderivative of x cos x is correct? | x sin x + cos x | x sin x − cos x | sin x | x sin x | 分部积分得 x sin x − ∫sin x dx，即 x sin x + cos x。',
   '!For x = t² + 1 and y = t³ − 3t, find d²y/dx² at t = 1. | 3/2 | 3 | 6 | 0 | dy/dx = (3/2)(t − 1/t)，再对 t 求导并除以 2t，在 t = 1 得 3/2。',
   '!The region under y = √(1 + x) from x = 0 to 2 rotates once about the x-axis. Find its volume. | 4π | 2π | 8π | 3π | 旋转体体积是 π ∫(1 + x) dx，代入 0 和 2 得 4π。'
  ],
  M1:[
   'A 5 kg supply cart accelerates at 3 m/s². What is the resultant force? | 15 N | 8 N | 5/3 N | 45 N | 用 F = ma，合力为 5 × 3 = 15 N。',
   'A box is pulled by 24 N to the right against 8 N friction. Its mass is 4 kg. Find its acceleration. | 4 m/s² | 6 m/s² | 8 m/s² | 2 m/s² | 水平合力为 16 N，除以质量 4 kg。',
   'A uniform drawbridge is 8 m long and weighs 300 N. When horizontal, what is the moment of its weight about one end? | 1200 N m | 2400 N m | 75 N m | 600 N m | 均匀桥的重心在中点，力臂为 4 m。',
   'A smooth horizontal floor exerts which force on a resting block? | Vertical normal reaction | Horizontal friction | Weight | Tension | 光滑接触面提供垂直于接触面的支持力。',
   'A cart travels at 6 m/s for 20 s at constant velocity. Find its displacement magnitude. | 120 m | 26 m | 3.33 m | 60 m | 匀速位移大小等于速率乘时间。',
   '!A uniform 6 m plank of weight 180 N rests on supports at its ends. A 120 N goose stands 1 m from the left end. Find the right reaction. | 110 N | 150 N | 190 N | 90 N | 对左端取矩，右端反力乘 6 = 180 × 3 + 120 × 1，得 110 N。',
   '!Two carts of masses 3 kg and 2 kg are joined by a light taut string on smooth level ground. A horizontal 20 N pull on the 3 kg cart moves both. Find the tension. | 8 N | 12 N | 4 N | 20 N | 整体加速度 20/5 = 4。对后方 2 kg 车列式，拉力为 2 × 4 N。'
  ],
  M2:[
   'A 3 kg cart moves at 4 m/s. Find its kinetic energy. | 24 J | 12 J | 48 J | 6 J | 动能为 mv²/2 = 24 J。',
   'A hoist lifts a 50 N load vertically by 3 m in 5 s. Find the average useful power. | 30 W | 150 W | 10 W | 750 W | 有用功 150 J，用时 5 s。',
   'A perfectly elastic direct impact has which coefficient of restitution? | 1 | 0 | 0.5 | −1 | 完全弹性正碰的分离相对速率等于接近相对速率。',
   'For velocity v = 4t² + 3, find the acceleration at t = 2. | 16 | 19 | 8 | 4 | 加速度是速度对时间的导数，即 8t。',
   'A uniform triangular lamina has its centroid how far from the base along a median of length L? | L/3 | L/2 | 2L/3 | L/4 | 重心将中线按从顶点算起 2:1 分割，距底边中点为 L/3。',
   '!A cart enters a rough horizontal track at 10 m/s. A constant 18 N resistance acts for 4 m. Its mass is 4 kg. Find its final speed. | 8 m/s | 6 m/s | 9 m/s | 4 m/s | 初动能 200 J，克服阻力做功 72 J，剩余 128 J。由 2v² = 128 求得 v = 8。',
   '!A 2 kg trolley moving at 6 m/s meets a stationary 4 kg trolley head-on along a line. e = 0.5. Find the speed of the heavier trolley after impact. | 3 m/s | 2 m/s | 4 m/s | 1 m/s | 设两者末速度 u、v，2u + 4v = 12，v − u = 3。联立得 v = 3。'
  ],
  S1:[
   'Two independent shortcuts work with probabilities 0.8 and 0.5. What is the probability both work? | 0.4 | 0.3 | 0.9 | 0.65 | 独立事件同时发生的概率相乘。',
   'Find the median of 2, 5, 9, 10, 20. | 9 | 10 | 9.2 | 5 | 有序样本共 5 个数，中位数为第 3 个。',
   'A discrete variable X has variance 4. What is Var(3X − 1)? | 36 | 12 | 35 | 11 | 加减常数不影响方差，缩放系数要平方，故为 9 × 4。',
   'A normal variable has mean 70 and standard deviation 5. Find the z-score for 80. | 2 | 10 | 0.5 | 3 | 标准化得 (80 − 70)/5 = 2。',
   'Which value of the correlation coefficient shows the strongest linear relationship? | −0.92 | 0.83 | 0.01 | −0.61 | 看相关系数的绝对值，负号表示方向。',
   '!One in five chests is fake. A detector flags 90% of fakes and 10% of real chests. Given a flag, what is the probability of a fake? | 9/13 | 9/10 | 1/5 | 2/5 | 每 100 个约有 18 个假箱、8 个真箱被标记，条件概率为 18/26。',
   '!A random variable takes values 1, 2, 3 with probabilities k, 2k, 2k. Find its variance. | 0.56 | 2.2 | 5.4 | 0.8 | k = 0.2。E(X) = 2.2，E(X²) = 5.4，方差为 5.4 − 2.2²。'
  ],
  S2:[
   'For X ~ B(10, 0.3), find E(X). | 3 | 2.1 | 7 | 0.3 | 二项分布的期望是 np。',
   'A Poisson variable has mean 7. Find its variance. | 7 | 49 | √7 | 14 | 泊松分布的方差和均值均为 λ。',
   'For X uniform on [2, 10], find P(X < 5). | 3/8 | 5/8 | 1/2 | 3/10 | 区间长度之比为 (5 − 2)/(10 − 2)。',
   'Which statement must be true for a continuous probability density f? | Total area is 1 | Each f(x) ≤ 1 | f is strictly increasing | The median equals the mean | 总面积为 1，密度的某些值可以大于 1。',
   'A one-tailed test has p = 0.03 at the 5% level. What should you do? | Reject H₀ | Accept H₀ as proven | Increase the p-value | Divide 0.03 by 2 | p 小于显著性水平 0.05，拒绝原假设。',
   '!Three doors each open independently with probability 0.6. Given that at least one opens, find the probability all three open. | 3/13 | 0.216 | 9/13 | 1/3 | 条件概率等于 0.6³/(1 − 0.4³) = 0.216/0.936 = 3/13。',
   '!For 0 < x < 2 the density is kx², zero elsewhere. Find the median. | ∛4 | √2 | 1 | 1.5 | 归一化得 k = 3/8，累积概率为 x³/8。令其为 1/2，解得 x³ = 4。'
  ],
  D1:[
   'Which algorithm finds shortest paths from one source with non-negative edge weights? | Dijkstra | Prim | Kruskal | Bubble sort | Dijkstra 每步永久标记当前最短的临时距离。',
   'How many edges are in a spanning tree on 9 vertices? | 8 | 9 | 10 | 18 | 连通无环图的边数为顶点数减一。',
   'Which vertex degrees allow a connected graph to have an Euler circuit? | All even | Exactly two odd | All odd | Exactly one odd | 回到原点时每次进入都对应一次离开，各点度数均为偶数。',
   'Which condition holds for an activity on a critical path in a standard project network? | Zero total float | It is the longest single activity | It has no predecessors | It ends first | 关键活动的最迟开始时间与最早开始时间相同。',
   'An undirected graph has 12 edges. What is the sum of its vertex degrees? | 24 | 12 | 6 | 144 | 每条边在端点贡献两次度数。',
   '!Maximise 3x + 2y given x + y ≤ 8, x ≤ 5, y ≤ 6, x,y ≥ 0. What is the maximum? | 21 | 24 | 20 | 18 | 可行域顶点中 (5,3) 取得最大值 15 + 6 = 21。',
   '!A connected route network has length 40. Its only odd vertices are A, B, C, D. Shortest distances are AB=3, CD=7, AC=4, BD=4, AD=6, BC=5. Find the shortest closed inspection tour. | 48 | 50 | 51 | 40 | 三种配对附加长度分别为 10、8、11，取最小值 8，加原长 40。'
  ]
}

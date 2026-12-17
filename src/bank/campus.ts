import type {Bank} from '../core/questions'
// Castle scenarios are appended to keep the existing question indices stable.
// First item is a short turn prompt, second is a multi-step blueprint task.
export const campus:Bank={
 'math-P1':[
  s=>{const a=2+s%8;return 'A castle arch has height y = '+(a*a)+' − x² metres. What is its width at ground level? | '+(2*a)+' m | '+a+' m | '+(2*a+2)+' m | '+(2*a-1)+' m | 令 y = 0，左右端点的横坐标是 −'+a+' 和 '+a+'，宽度为两者之差。'},
  '!The bridge follows y = x³ − 6x² + 13x. Its tangent at x = 1 meets the y-axis at A. Find the distance from A to the origin. | 4 | 5 | 8 | 12 | 先求切点 (1, 8)。导函数是 3x² − 12x + 13，切线斜率为 4。切线 y = 4x + 4，故 A 为 (0, 4)。'
 ],
 'math-P2':[
  s=>{const a=3+s%7;return 'The first tower needs '+a+' flags. Each new tower needs twice as many as the one before it. Find the total for four towers. | '+(15*a)+' | '+(8*a)+' | '+(16*a)+' | '+(12*a)+' | 四项依次为首项的 1、2、4、8 倍，合计为首项的 15 倍。'},
  '!A garden lies between the arch y = 8x − x² and a straight path y = 2x. Find the enclosed area. | 36 | 18 | 72 | 48 | 两式相等得 x = 0 或 6。上减下为 6x − x²，原函数 3x² − x³/3。算出 108 − 72 = 36。'
 ],
 'math-P3':[
  'A magical lock maps x to f(x) = ln(x + 4). Which input produces output 0? | −3 | −4 | 1 | 4 | ln 1 = 0，所以 x + 4 = 1，输入为 −3。',
  '!The number of pigeons in a tower is modelled by P(t) = 300/(1 + 9e^(−0.2t)). Find the rate of increase when P = 150. | 15 | 30 | 7.5 | 60 | P = 150 时有 9e^(−0.2t) = 1。求导得 60 × 9e^(−0.2t)/(1 + 9e^(−0.2t))²，代入得到 60/4。'
 ],
 'math-P4':[
  'A patrol follows r = (2, 3, 1) + t(4, −1, 2). Find the position at t = 2. | (10, 1, 5) | (8, −2, 4) | (6, 2, 3) | (10, 5, 5) | 将方向向量乘 2，再加起点向量。',
  '!A fountain edge has coordinates x = t² and y = t³ + t, where t > 0. Where is the tangent parallel to the line y = 2x + 7? Give all t. | 1/3 and 1 | 1 only | 1/3 only | 1 and 3 | dy/dx = (3t² + 1)/(2t)。令斜率为 2，再解 (3t − 1)(t − 1) = 0，两个解都符合定义域。'
 ],
 'math-M1':[
  s=>{const a=2+s%5;return 'A supply cart starts from rest and accelerates at '+a+' m/s² for 4 s. Find the displacement. | '+(8*a)+' m | '+(4*a)+' m | '+(16*a)+' m | '+(6*a)+' m | 匀加速位移为 ut + at²/2，初速度为零，结果为加速度的数值乘 8。'},
  '!A 5 kg chest is pulled up a rough ramp by a 55 N force parallel to the slope. sin θ = 0.6, cos θ = 0.8, μ = 0.25, g = 10 m/s². Find its acceleration. | 3 m/s² | 5 m/s² | 7 m/s² | 2.5 m/s² | 支持力 40 N，滑动摩擦力 10 N。沿斜面向下的重力分量为 30 N。合力 55 − 10 − 30 = 15 N，除以 5 kg 得 3 m/s²。'
 ],
 'math-M2':[
  'The bakery winch applies a constant horizontal force of 25 N to a cart moving at 3 m/s in the same direction. Find its power. | 75 W | 25 W | 8.33 W | 225 W | 力沿运动方向，瞬时功率为 Fv，即 25 × 3 W。',
  '!A parcel of mass 5 kg slides from rest down a slope of length 8 m with a vertical drop of 4 m. A constant resistance of 5 N acts. Use g = 10 m/s². Find its final speed. | 8 m/s | 4 m/s | 6 m/s | 10 m/s | 重力势能减少 200 J，克服阻力消耗 40 J。剩余 160 J 为动能，联立 2.5v² = 160，得 v = 8。'
 ],
 'math-S1':[
  'Two hidden gates open independently with probabilities 0.5 and 0.6. Find the probability that at least one opens. | 0.8 | 0.3 | 0.2 | 0.6 | 反面事件为两门都不开，概率 0.5 × 0.4 = 0.2。用 1 减去它。',
  '!A vault contains 4 gold keys and 3 silver keys. Two are drawn at random without replacement. Given that at least one is gold, find the probability that both are gold. | 1/3 | 2/7 | 4/7 | 1/2 | 总共 21 对，其中全银 3 对，所以条件下有 18 对。全金有 6 对，条件概率 6/18 = 1/3。'
 ],
 'math-S2':[
  s=>{const n=2+s%7;return 'The number of library visitors per hour follows a Poisson process with mean '+n+' per hour. Find the mean in 30 minutes. | '+(n/2)+' | '+n+' | '+(2*n)+' | '+(n/4)+' | 齐次泊松过程的均值与时间成正比，半小时的均值是每小时的一半。'},
  '!Each of 5 hall doors opens independently with probability 0.8. Given that the first door opened, find the probability that at least 4 doors opened in total. | 0.8192 | 0.73728 | 0.4096 | 0.32768 | 剩下四门还需开至少三门。概率为 4 × 0.8³ × 0.2 + 0.8⁴ = 0.8192。'
 ],
 'math-D1':[
  'A tree connects 16 castle rooms. A new passage is added between two rooms not already adjacent. How many cycles now exist? | 1 | 0 | 2 | 16 | 树中两点间原来恰有一条简单路径。新边与该路径恰好构成一个环。',
  '!The gate needs A (4 h) and B (6 h) in parallel. C (5 h) follows A. D (2 h) follows both A and B. E (3 h) follows C and D. Find the total float of B. | 1 h | 2 h | 0 h | 3 h | C 最早在 9 小时完成，D 在 8 小时完成，E 最早第 9 小时开工。D 最迟第 7 小时开工，B 最迟第 7 小时完成，故 B 有 1 小时总浮时。'
 ],
 'physics-U1':[
  'An elastic spring in the gate stretches 0.10 m as the force increases linearly from zero to 40 N. Find the elastic energy stored. | 2 J | 4 J | 40 J | 0.2 J | 力和伸长量图线下的三角形面积为 40 × 0.10 / 2 = 2 J。',
  '!A rope of area 4.0 mm² and original length 2.0 m supports a 200 N load. Its Young modulus is 50 GPa. Find the extension within the linear region. | 2.0 mm | 0.5 mm | 1.0 mm | 4.0 mm | 应力 = 200/(4 × 10⁻⁶) = 5 × 10⁷ Pa。应变为应力除以杨氏模量，得 0.001。乘原长得 0.002 m。'
 ],
 'physics-U2':[
  s=>{const i=2+s%6;return 'A gate lamp draws '+i+' A from a 12 V supply. How much energy does it transfer in 10 s? | '+(120*i)+' J | '+(12*i)+' J | '+(10*i)+' J | '+(60*i)+' J | 电能 E = VIt，分别代入电压、电流和时间。'},
  '!Two 6 Ω lamps are in parallel, in series with a 1 Ω resistor, across an ideal 12 V supply. What is the power in ONE lamp? | 13.5 W | 27 W | 54 W | 24 W | 两灯并联等效 3 Ω，串联总电阻 4 Ω，总电流 3 A。每灯 1.5 A，单灯功率为 1.5² × 6 = 13.5 W。'
 ],
 'physics-U3':[
  'The tower bell makes 20 complete oscillations in 32.0 s. What is its period? | 1.60 s | 0.625 s | 32.0 s | 640 s | 每次完整振动为一个周期。总时间除以周期数，32.0/20 = 1.60 s。',
  '!For a castle wire, voltage is 6.0 ± 0.1 V and current is 0.50 ± 0.02 A. Using the sum of percentage uncertainties, estimate the absolute uncertainty in R = V/I. | 0.68 Ω | 0.28 Ω | 0.06 Ω | 1.20 Ω | R = 12 Ω。相对不确定度约为 0.1/6.0 + 0.02/0.50 = 0.0567，乘以 12 得 0.68 Ω。'
 ],
 'physics-U4':[
  'A rotating display makes 3 complete turns each second. What is its angular speed? | 6π rad/s | 3π rad/s | 2π/3 rad/s | 3 rad/s | 每转经过 2π 弧度，角速度等于 2πf。',
  '!A 3 kg cart moving at 4 m/s sticks to a stationary 1 kg cart on a level frictionless track. How much kinetic energy is lost? | 6 J | 18 J | 24 J | 12 J | 动量守恒给出共同速度为 3 m/s。碰前 24 J，碰后 18 J，减少 6 J。'
 ],
 'physics-U5':[
  'The academy oven holds an ideal gas at constant pressure. The absolute temperature rises from 300 K to 450 K. For fixed gas mass, find the volume ratio V₂/V₁. | 1.5 | 0.67 | 2.25 | 1.0 | 固定压强且物质的量不变时，体积正比于热力学温度。',
  '!Two stars seen from the tower have equal observed flux. Star A is three times as far away as star B and has the same surface temperature. Assuming black bodies, find Rₐ/Rᵦ. | 3 | 9 | √3 | 1/3 | 相同辐射通量下，光度与距离平方成正比，所以 A 的光度为 B 的 9 倍。温度相同，光度比等于半径比的平方。'
 ],
 'physics-U6':[
  'A student tests whether a pendulum obeys T² ∝ L. What feature is required in a graph of T² against L? | Straight line through the origin | Any straight line | Horizontal line | A parabola | 正比要求图线为过原点的直线。要结合测量误差判断是否与原点相容。',
  '!A castle clock capacitor discharges as V = V₀e^(−t/RC). A plot of ln(V/V₀) against t in ms has gradient −0.020 per ms. For C = 10 μF, find R. | 5.0 kΩ | 50 kΩ | 500 Ω | 2.0 kΩ | 斜率大小为 20 s⁻¹，时间常数 RC = 0.05 s。电阻 R = 0.05/(10 × 10⁻⁶) = 5000 Ω。'
 ],

 'chem-U1':[
  'A stone inscription shows an ion with 17 protons, 18 neutrons and 18 electrons. What are its mass number and charge? | 35 and −1 | 35 and +1 | 36 and −1 | 17 and 0 | 质量数为质子数与中子数之和 35。电子比质子多 1 个，所以带一个负电荷。',
  '!The academy finds a mineral with formula M₂O₃. It is 30.0% oxygen by mass. Take Aᵣ(O) = 16.0. Find Aᵣ(M). | 56 | 112 | 80 | 24 | 每摩尔氧化物含 48 g 氧，因此摩尔质量为 48/0.30 = 160 g/mol。剩下的 112 g 来自两个 M，故相对原子质量为 56。'
 ],
 'chem-U2':[
  'Why does the frozen moat float on liquid water? | Ice has a more open hydrogen-bonded structure | Ice contains heavier molecules | Covalent bonds in ice disappear | Ice has no intermolecular forces | 冰中氢键使水分子形成较开放的结构，相同质量体积较大，所以密度较小。',
  '!An academy energy diagram shows reactants at 40, products at 10 and a peak at 125 kJ/mol. Find ΔH for the forward reaction and the reverse activation energy. | −30 and 115 kJ/mol | +30 and 85 kJ/mol | −30 and 85 kJ/mol | +30 and 115 kJ/mol | 正向焓变为 10 − 40 = −30。逆反应从原产物开始，活化能为 125 − 10 = 115 kJ/mol。'
 ],
 'chem-U3':[
  'A castle sample has readings 18.10, 18.15 and 18.80 cm³. What is the range of all three readings? | 0.70 cm³ | 0.05 cm³ | 0.65 cm³ | 0.35 cm³ | 极差取全部数据中的最大值减最小值，得 18.80 − 18.10 = 0.70 cm³。',
  '!A student calculates density from a mass of 25.0 ± 0.1 g and a volume of 20.0 ± 0.2 cm³. Estimate the maximum percentage uncertainty in density. | 1.4% | 0.6% | 0.4% | 1.0% | 质量相对不确定度为 0.4%，体积为 1.0%。对于除法，近似最大百分比不确定度相加，得 1.4%。'
 ],
 'chem-U4':[
  'The archive gives rate = k[A][B]². What happens to the rate if only [B] doubles? | It is multiplied by 4 | It doubles | It is halved | It is unchanged | 保持温度和其他浓度不变，速率与 [B] 的平方成正比。',
  '!A sealed archive model uses A ⇌ 2B. Initially [A] = 0.80 mol/dm³ and [B] = 0. At equilibrium [A] = 0.40 mol/dm³ at constant volume. Find Kc. | 1.6 mol/dm³ | 0.4 mol/dm³ | 2.0 mol/dm³ | 0.8 mol/dm³ | A 的浓度减少 0.40，按系数比 B 的浓度增至 0.80。Kc = [B]²/[A] = 0.80²/0.40 = 1.6。'
 ],
 'chem-U5':[
  'A crown diagram shows a metal ion bonded to three bidentate ligands and no other ligands. What is the coordination number? | 6 | 3 | 2 | 9 | 每个双齿配体通过两个配位原子与中心离子结合，配位数为 3 × 2。',
  '!Two one-electron standard reduction potentials on a classroom card are +0.80 V and +0.34 V. Find E°cell for the feasible direction and identify which couple undergoes reduction. | +0.46 V, the +0.80 V couple | +1.14 V, the +0.34 V couple | −0.46 V, the +0.34 V couple | +0.46 V, the +0.34 V couple | 还原电势较高的一对作还原方向。电池电势为 0.80 − 0.34 = +0.46 V，标准条件下热力学可行。'
 ],
 'chem-U6':[
  'A colour sensor for the royal ink gives absorbances of 0.35 and 0.55 at times 10 s and 30 s. Find the mean rate of increase in absorbance. | 0.010 s⁻¹ | 0.020 s⁻¹ | 0.20 s⁻¹ | 0.045 s⁻¹ | 吸光度变化量为 0.20，时间差为 20 s，平均每秒增加 0.010。',
  '!A calibration graph is linear through (c = 2, A = 0.22) and (c = 6, A = 0.62). Castle ink diluted to one quarter of its initial concentration has A = 0.42. Find the original c. | 16 | 4 | 16.8 | 8 | 斜率为 (0.62 − 0.22)/4 = 0.10，截距 0.02。测得浓度 (0.42 − 0.02)/0.10 = 4。再乘稀释倍数 4。'
 ],
 'acc-U1':[
  s=>{const cost=100+20*(s%15);return 'The goose shop buys a banner for $'+cost+' and uses a 25% mark-up on cost. What is its selling price? | $'+(cost*1.25)+' | $'+(cost*.25)+' | $'+(cost*.75)+' | $'+(cost*1.5)+' | 成本加成率以成本为基数。售价 = 成本 × 1.25。'},
  '!The canteen recorded $9200 of cash sales. It also received $13400 from credit customers. Trade receivables rose from $1800 to $2400. A $300 debt was written off. No discounts or returns. Find total revenue. | $23500 | $22900 | $23200 | $22600 | 应收账款期末 = 期初 + 赊销 − 收款 − 坏账。赊销为 2400 − 1800 + 13400 + 300 = 14300。加现销 9200 得 23500。'
 ],
 'acc-U2':[
  s=>{const n=4+s%9;return 'The academy sells a badge for $'+(n+3)+'. Variable cost is $3. How many badges cover fixed costs of $'+(n*150)+'? | 150 | 100 | 200 | 300 | 单位贡献为 $'+n+'，固定成本除以单位贡献得到盈亏平衡销量。'},
  '!A bakery has 120 machine hours. A loaf contributes $6 and takes 0.5 h, with demand capped at 120. A cake contributes $15 and takes 1.5 h, with no demand limit. Find the maximum total contribution. | $1320 | $1200 | $1440 | $1080 | 每小时贡献依次为 12 和 10，先做 120 条面包用 60 小时，余 60 小时做 40 个蛋糕。总贡献 720 + 600 = 1320。'
 ],
 'econ-U1':[
  'The bakery and the jam shop sell complementary goods. If the price of bread rises, what is the likely effect on demand for jam, all else equal? | Demand shifts left | Demand shifts right | Supply shifts left | Only a movement along jam demand | 互补品交叉价格弹性为负。面包变贵，果酱在每个价格下的需求量会减少。',
  '!Demand for bridge passes is Qd = 100 − 2P and supply is Qs = 10 + P. A $6 unit tax is imposed on sellers. How much of the tax per pass is borne by buyers? | $2 | $4 | $6 | $3 | 税前均衡买价 30。税后用买价 P 表示时供给为 10 + P − 6。联立求得新买价 32，买方承担 2，其余由卖方承担。'
 ],
 'econ-U2':[
  'In Goosekeep, 950 people work and 50 are unemployed. Another 200 are economically inactive. Find the unemployment rate. | 5% | 4.17% | 20.83% | 95% | 劳动力为就业人数与失业人数之和 1000。失业率 = 50/1000 × 100%。',
  '!Nominal income in the castle rises 12% and the price index rises from 125 to 140. What is the percentage change in real income? | 0% | +3% | −3% | +12% | 价格指数的增长率为 140/125 − 1 = 12%，与名义收入增速相同。实际收入增长率为 1.12/1.12 − 1 = 0。'
 ],
 'econ-U3':[
  'A single bakery is the only buyer of flour in an isolated castle economy. What is its position in the flour market? | Monopsony | Monopoly seller | Oligopoly seller | Perfectly competitive buyer | 一位买家面对供给方时形成买方垄断。这里考查面粉市场的买方一侧。',
  '!A market stall faces P = 30 − Q and has TC = 6Q + 24. How much higher is profit at the profit-maximising output than at the revenue-maximising output? | $9 | $18 | $24 | $45 | 利润最大时 MR = 30 − 2Q = 6，Q = 12，利润为 120。收入最大时 MR = 0，Q = 15，利润为 111，差 9。'
 ],
 'econ-U4':[
  'A castle buys a foreign book priced at 20 dollars. The rate is 7 local coins per dollar. What is the local cost before fees? | 140 coins | 27 coins | 2.86 coins | 13 coins | 外币价格乘每单位外币对应的本币数，即 20 × 7。',
  '!A kingdom exports only books and imports only ink. Its export price index rises from 100 to 120. The import price index rises from 100 to 150. What happens to its terms of trade? | Deteriorate by 20% | Improve by 25% | Deteriorate by 30% | Improve by 20% | 贸易条件指数为出口价格指数除以进口价格指数再乘 100，由 100 变成 80，恶化了 20%。'
 ]
}


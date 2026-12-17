import type {Bank} from '../core/questions'
export const physics:Bank={
 U1:[
  s=>{const n=3+s%10;return 'A lift travels at '+n+' m/s for 12 s at constant speed. What distance is travelled? | '+12*n+' m | '+6*n+' m | '+(12+n)+' m | '+10*n+' m | 路程 = 速率 × 时间，所以是 '+n+' × 12 m。'},
  'Which quantity equals the gradient of a velocity–time graph? | Acceleration | Displacement | Momentum | Work | 速度的变化量除以对应时间就是加速度。',
  'A spring extends by 0.04 m under a force of 12 N within its elastic linear region. Find k. | 300 N/m | 0.48 N/m | 3 N/m | 48 N/m | F = kx，所以 k = 12/0.04 = 300 N/m。',
  'A wire has a tensile force of 60 N and a cross-sectional area of 2 mm². Find the stress. | 30 MPa | 30 Pa | 120 MPa | 3 kPa | 应力为 60/(2 × 10⁻⁶) Pa，等于 30 MPa。',
  'A goose falls vertically at terminal speed in air. Which is true? | Resultant force is zero | Drag is zero | Acceleration is g | Weight is zero | 终端速度保持不变，所以加速度和合力均为零。',
  '!A hoist lifts a 120 kg statue vertically by 8 m in 24 s. Its efficiency is 75%. Use g = 10 m/s². Find the average input power. | 533 W | 400 W | 300 W | 9600 W | 有用功率为 120 × 10 × 8/24 = 400 W。输入功率为 400/0.75，约 533 W。',
  '!A uniform wire under tension has length L, diameter d and extension x. Another wire of the same material has length 2L and diameter 2d. For the same force in the linear region, find its extension. | x/2 | x | 2x | x/4 | x = FL/(AE)。长度翻倍，面积变为 4 倍，伸长量变为原来的一半。'
 ],
 U2:[
  'A wave travels at 340 m/s with frequency 170 Hz. What is its wavelength? | 2 m | 0.5 m | 170 m | 510 m | 波长为波速除以频率。',
  'Two parallel resistors are 6 Ω and 3 Ω. Find the combined resistance. | 2 Ω | 9 Ω | 3 Ω | 18 Ω | 1/R = 1/6 + 1/3 = 1/2。',
  'A lamp draws 0.5 A at 12 V. What is its power? | 6 W | 24 W | 0.042 W | 12.5 W | 电功率 P = VI = 6 W。',
  'Light enters glass from air. Which quantity stays constant? | Frequency | Speed | Wavelength | Speed divided by frequency | 频率由光源决定，进玻璃后光速和波长减小。',
  'A photon has frequency f. Which expression gives its energy? | hf | h/f | f/h | hc/f | 光子的能量与频率成正比，比例系数为普朗克常量 h。',
  '!A cell has emf 9.0 V and internal resistance 1.0 Ω. Two 8.0 Ω lamps in parallel form its load. Find the terminal voltage. | 7.2 V | 8.0 V | 4.5 V | 1.8 V | 外阻为 4 Ω，总电阻 5 Ω。电流 1.8 A，路端电压为 9 − 1.8 × 1 = 7.2 V。',
  '!A string of length 0.80 m fixed at both ends forms three loops at 150 Hz. Find the wave speed. | 80 m/s | 40 m/s | 120 m/s | 240 m/s | 每个波腹占半波长，故波长为 1.6/3 m，乘以 150 Hz 得 80 m/s。'
 ],
 U3:[
  'Which change most directly reduces random uncertainty in timing one oscillation? | Time 20 cycles and divide by 20 | Round to whole seconds | Start at a different point each time | Use fewer readings | 计时多个周期可减小反应时间引入的相对误差。',
  'A micrometer reads +0.03 mm when closed. It shows 1.18 mm for a wire. Find the corrected reading. | 1.15 mm | 1.21 mm | 1.18 mm | 0.03 mm | 正零误差应从示值中扣除。',
  'What would a fixed zero error mainly affect? | Accuracy | Repeatability only | Number of repeats | Unit of measurement | 固定偏差使平均值偏离真值，多次重复不能消除它。',
  'A length is 40.0 ± 0.5 cm. Find its percentage uncertainty. | 1.25% | 0.5% | 2% | 0.0125% | 相对不确定度 0.5/40 乘 100%。',
  'To measure a wire diameter with a micrometer, why take readings at several positions? | Detect variation along the wire | Change its density | Eliminate all zero errors | Increase the true diameter | 多点取样可发现直径不均，求平均更有代表性。',
  '!For resistivity ρ = πd²R/(4L), the percentage uncertainties in d, R, L are 2%, 3%, 1%. Find the approximate maximum percentage uncertainty in ρ. | 8% | 6% | 5% | 12% | 乘除量按最大不确定度相加，直径有二次方，合计 2 × 2 + 3 + 1 = 8%。',
  '!A graph of force in N against extension in mm is a straight line through (2, 0.8) and (12, 4.8). Find the spring constant in N/m. | 400 | 0.4 | 40 | 2500 | 斜率为 4 N/10 mm = 4 N/0.010 m = 400 N/m。'
 ],
 U4:[
  'A body moves in a circle of radius 2 m at 6 m/s. Find its centripetal acceleration. | 18 m/s² | 12 m/s² | 3 m/s² | 72 m/s² | 向心加速度 v²/r = 36/2。',
  'An isolated system has zero resultant external force. Which quantity must be conserved? | Total momentum | Total kinetic energy | Speed of each body | Temperature | 外力总冲量为零，系统总动量一定不变。',
  'The potential difference across a 4 μF capacitor is 5 V. What charge does it store? | 20 μC | 0.8 μC | 10 μC | 50 μC | Q = CV，代入 4 μF 和 5 V。',
  'An electron and a positron annihilate at rest into two photons. How are their momenta related? | Equal magnitude, opposite direction | Identical non-zero vectors | One must be zero | Both must be zero | 总动量为零，两个光子的动量矢量必须互为相反数。',
  'Which change doubles the electric force between two fixed point charges in vacuum? | Double one charge | Double their separation | Halve their separation | Double both charges | 库仑力与电荷乘积成正比，与距离平方成反比。',
  '!An ideal capacitor stores 36 mJ at 12 V. It discharges to 6 V. How much energy has been transferred out? | 27 mJ | 9 mJ | 18 mJ | 30 mJ | 电容储能与电压平方成正比。剩余 36/4 = 9 mJ，释放 27 mJ。',
  '!A particle moves perpendicular to a uniform magnetic field. At non-relativistic speed its kinetic energy is quadrupled while the field is doubled. How does the path radius change? | Unchanged | Doubles | Halves | Quadruples | r = mv/(qB)。动能变为四倍，速率翻倍，磁场也翻倍，半径不变。'
 ],
 U5:[
  'A gas at fixed volume has absolute temperature doubled. The amount is fixed and it is ideal. What happens to pressure? | Doubles | Halves | Stays the same | Quadruples | pV = nRT，V 与 n 不变，所以 p 与 T 成正比。',
  'How much energy heats 0.5 kg of water by 4 K? Use c = 4200 J kg⁻¹ K⁻¹. | 8400 J | 2100 J | 16800 J | 525 J | ΔE = mcΔT = 0.5 × 4200 × 4。',
  'In simple harmonic motion, which quantity has its maximum magnitude at the equilibrium position? | Velocity | Displacement | Acceleration | Restoring force | 平衡位置速率和动能最大，位移、回复力和加速度均为零。',
  'A sample has half-life 2 h. What fraction of the original nuclei remains after 6 h? | 1/8 | 1/3 | 1/6 | 1/2 | 经过 3 个半衰期，剩余 (1/2)³。',
  'For a star of constant luminosity, what happens to observed flux if distance doubles? | Falls to one quarter | Halves | Doubles | Quadruples | 辐射通量密度为 L/(4πd²)。',
  '!A star has twice the radius but half the absolute surface temperature of a second star. Assume black bodies. What is the ratio of their luminosities, first to second? | 1/4 | 1/2 | 1/8 | 4 | 光度与 R²T⁴ 成正比，因此比值为 2² × (1/2)⁴ = 1/4。',
  '!A detector count falls from 180 to 60 per minute in 8 h. Background is 20 per minute. Find the half-life. | 4 h | 8 h | 2 h | 6 h | 扣除本底后由 160 降到 40，经过两个半衰期，所以每个为 4 小时。'
 ],
 U6:[
  'Which plot should be a straight line for y = axⁿ, with x, y, a > 0? | ln y against ln x | y against ln x | ln y against x | y against n | 取自然对数得 ln y = n ln x + ln a。',
  'When measuring a decaying count rate, which correction is needed before taking logarithms? | Subtract background count rate | Square the total count | Add background | Divide by two | 本底不随样品一起衰减，须先从测量值中扣除。',
  'A best-fit gradient is 4.0. The steepest acceptable gradient is 4.3. Using this line, estimate the absolute uncertainty in gradient. | 0.3 | 4.3 | 0.075 | 8.3 | 用最陡可接受线与最佳拟合线的斜率差。',
  'Which change reduces systematic heat loss in a specific heat capacity measurement? | Add insulation | Use fewer repeats | Round all readings | Start timing later | 隔热可减少传向周围环境的能量。',
  'Small-amplitude pendulum data obey T² = 4π²L/g. Which graph has gradient 4π²/g? | T² against L | L against T² | T against L | T² against 1/L | 将 T² 作为纵坐标，L 作为横坐标。',
  '!An experiment gives T² = 4π²L/g. The gradient on a graph of T² against L is 4.00 s²/m with 2% uncertainty. Find g with absolute uncertainty. | (9.87 ± 0.20) m/s² | (9.87 ± 0.02) m/s² | (4.00 ± 0.08) m/s² | (9.87 ± 2.00) m/s² | g = 4π²/4.00。倒数保留约 2% 的相对不确定度，即约 0.20 m/s²。',
  '!A graph of ln(V / 1 V) against time for an RC discharge has gradient −0.25 s⁻¹. R = 20 kΩ. Find C. | 200 μF | 12.5 μF | 80 μF | 500 μF | 斜率为 −1/(RC)。时间常数 4 s，电容 4/20000 F = 200 μF。'
 ]
}

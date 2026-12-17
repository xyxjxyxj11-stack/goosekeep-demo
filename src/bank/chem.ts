import type {Bank} from '../core/questions'
export const chem:Bank={
 U1:[
  'How many electrons are present in a magnesium ion Mg²⁺? Atomic number of Mg = 12. | 10 | 12 | 14 | 2 | 镁原子失去 2 个电子，剩余 10 个。',
  'Which has the highest electronegativity? | F | Li | Na | Mg | 电负性总体上从左到右增大，同族向下减小，氟最高。',
  'What shape does a molecule of methane have? | Tetrahedral | Trigonal planar | Linear | Octahedral | 碳原子上有四对成键电子，无孤电子对，呈正四面体。',
  'Which bond is formed by the sharing of an electron pair? | Covalent | Ionic | Metallic | Hydrogen bond | 以共用电子对形成的键属于共价键。',
  s=>{const n=1+s%9;return 'Find the mass of '+n+' mol of water. Molar mass = 18 g/mol. | '+(18*n)+' g | '+(18+n)+' g | '+(36*n)+' g | '+(16*n)+' g | 质量 = 物质的量 × 摩尔质量。'},
  '!A compound contains 40.0% C, 6.7% H and 53.3% O by mass. Its molar mass is 180 g/mol. Find its molecular formula. Use C=12, H=1, O=16. | C₆H₁₂O₆ | CH₂O | C₃H₆O₃ | C₆H₆O₆ | 各质量分数除以相对原子质量，得最简比约 1:2:1。实验式量 30，180/30 = 6。',
  '!A fictional element has only two isotopes, masses 62 and 65. Its mean atomic mass is 63.2. What is the percentage abundance of the heavier isotope? | 40% | 60% | 20% | 75% | 令较重同位素占比为 x，62(1 − x) + 65x = 63.2，求得 x = 0.4。'
 ],
 U2:[
  'What is the oxidation number of sulfur in the sulfate ion SO₄²⁻? | +6 | +4 | −2 | +8 | 四个氧合计为 −8，离子总电荷为 −2，故硫为 +6。',
  'Which change is endothermic? | Melting ice | Freezing water | Condensing steam | Forming isolated covalent bonds | 熔化需吸热以克服部分分子间作用力。',
  'Why is water strongly attracted to neighbouring water molecules? | Hydrogen bonding | A lattice of metal ions | Ionic bonding between molecules | Shared protons | 氧的电负性高，O–H 键具有较大极性，水分子间形成氢键。',
  'Which homologous series includes CH₃CH₂OH? | Alcohols | Alkenes | Aldehydes | Carboxylic acids | 乙醇分子具有羟基，且羟基连在饱和碳上。',
  'Which trend is observed down Group 2? | First ionisation energy generally falls | Atomic radius decreases | Shielding decreases | Fewer occupied electron shells | 原子半径和屏蔽效应增大，对外层电子的吸引减弱。',
  '!A temperature change of +5.0 K occurs in 100 g of water as 0.050 mol of a substance dissolves. Assume no heat loss and c = 4.2 J g⁻¹ K⁻¹. Estimate the molar enthalpy change. | −42 kJ/mol | +42 kJ/mol | −2.1 kJ/mol | −420 kJ/mol | 水吸收 2.1 kJ，过程放热，摩尔焓变为 −2.1/0.050 = −42 kJ/mol。',
  '!For A → B, ΔH = +45 kJ/mol. For C → B, ΔH = −70 kJ/mol. Find ΔH for 2A → 2C. | +230 kJ/mol | −50 kJ/mol | +115 kJ/mol | −230 kJ/mol | 第二步反向，A 到 C 共吸收 45 + 70 = 115。方程式系数加倍后焓变也加倍。'
 ],
 U3:[
  'For a colourless aqueous solution in a burette, which reading avoids parallax? | Bottom of the meniscus at eye level | View from above | View from below | Read the top from above | 视线和凹液面最低处保持水平，减小视差。',
  'Which is best for delivering a fixed volume of 25.00 cm³? | Volumetric pipette | Beaker | Test tube | Conical flask | 容量移液管按固定体积校准。',
  'Three accurate titres are 22.40, 22.45 and 23.10 cm³. Use the closest pair. Find their mean to 2 decimal places. | 22.43 cm³ | 22.65 cm³ | 22.48 cm³ | 22.75 cm³ | 最接近的一组是 22.40 和 22.45，均值 22.425，按四舍五入为 22.43。',
  'What does a narrow melting range near the expected value generally suggest? | High purity | A gas | High solubility | A very low density | 纯净晶体通常熔程较窄。仅靠此现象不能确定物质身份。',
  'Repeated measurements are close to one another but far from the accepted value. Which description fits? | Precise but inaccurate | Accurate but imprecise | Accurate and precise | No measurement error | 一致性高说明精密度好，与参考值相差远说明准确度低。',
  '!Each burette reading has uncertainty ±0.05 cm³. A titre is calculated from two readings as 20.00 cm³. Find the maximum percentage uncertainty. | 0.50% | 0.25% | 0.10% | 1.00% | 差值的最大绝对不确定度为 0.10 cm³，再除以 20.00 cm³ 乘 100%。',
  '!A sample mass of 2.50 g was recorded before drying. After drying it is 2.20 g. If all lost mass was water, what percentage of the original mass was water? | 12% | 13.6% | 88% | 0.30% | 减少 0.30 g，按初始质量计算得到 0.30/2.50 = 12%。'
 ],
 U4:[
  'For rate = k[A]²[B], what is the overall reaction order? | 3 | 2 | 1 | 4 | 总级数是速率方程各浓度指数的和。',
  'At dynamic equilibrium in a closed system, which statement is true? | Forward and reverse rates are equal | Both rates are zero | All concentrations are equal | Reactants have run out | 两向反应均持续，速率相同，各物质浓度保持稳定。',
  'For an ideal solution with [H⁺] = 10⁻⁵ mol/dm³, what is the pH? | 5 | −5 | 9 | 10 | pH = −log₁₀[H⁺]，得 5。',
  'Which change can alter the equilibrium constant of a given reaction? | Changing temperature | Adding a catalyst | Adding a reactant at fixed temperature | Reducing particle size | 给定反应的平衡常数取决于温度。',
  'A first-order process has a half-life of 15 min. What fraction remains after 45 min? | 1/8 | 1/3 | 1/4 | 7/8 | 一级过程半衰期恒定，45 分钟经过三个半衰期。',
  '!Doubling [A] alone quadruples the rate. Doubling both [A] and [B] increases the rate eightfold. By what factor does the rate change if [A] is tripled and [B] is halved? | 4.5 | 1.5 | 9 | 18 | A 为二级，B 为一级，倍率为 3² × 0.5。',
  '!A buffer has pKa = 4.80 and the concentration of conjugate base is twice that of acid. Use log₁₀2 = 0.30. Find pH. | 5.10 | 4.50 | 9.60 | 2.40 | pH = pKa + log₁₀([碱]/[酸]) = 4.80 + 0.30。'
 ],
 U5:[
  'Which defines a transition element in the usual A Level definition? | Forms an ion with an incomplete d subshell | Always has a full d subshell | Forms only colourless ions | Is any Group 2 metal | 过渡元素能形成至少一种 d 亚层未填满的稳定离子。',
  'A ligand donates what to a central metal ion? | A lone pair of electrons | A neutron | A pair of protons | A whole atom of metal | 配体给出一对孤电子形成配位键。',
  'What is the coordination number in [Cu(H₂O)₆]²⁺? | 6 | 2 | 8 | 12 | 6 个水配体各以一个氧原子和中心离子配位。',
  'Which link joins amino acid residues in a protein? | Peptide bond | Metallic bond | Glycosidic bond | Alkene double bond | 酰胺连接 −CO−NH− 在多肽中称肽键。',
  'Why can a primary amine act as a base? | The nitrogen lone pair can accept H⁺ | Its carbon has no electrons | It has a carboxyl group | It always contains an aromatic ring | 氮的孤电子对可以和质子形成配位键。',
  '!In [Co(en)₂Cl₂]⁺, en is a neutral bidentate ligand. Find the oxidation state of Co and its coordination number. | +3 and 6 | +1 and 4 | +3 and 4 | +2 and 6 | 两个氯配体总电荷 −2，钴为 +3。两个双齿配体加两个单齿配体，共 6 个配位原子。',
  '!An idealised linear chain contains 8 amino acid residues formed only by peptide linkages. If the free monomers total 944 g/mol, find its molar mass. Water is 18 g/mol. | 818 g/mol | 800 g/mol | 926 g/mol | 1070 g/mol | 8 个残基连成直链形成 7 个肽键，失去 7 个水。944 − 126 = 818。'
 ],
 U6:[
  'A straight calibration line passes through the origin. If concentration doubles in the linear range, what happens to absorbance? | It doubles | It halves | It stays fixed | It quadruples | 在线性范围且截距为零时，吸光度与浓度成正比。',
  'Why use a blank when collecting absorbance data? | Correct for solvent and cell absorption | Change the sample concentration | Remove all random error | Increase the path length | 空白用于扣除溶剂与比色皿的背景吸收。',
  'A spot moves 3.0 cm and the solvent front moves 6.0 cm from the baseline. What is Rf? | 0.50 | 2.0 | 3.0 cm | 9.0 | Rf 为样品斑点移动距离与溶剂前沿移动距离之比，无量纲。',
  'For a rate experiment, what gives the instantaneous rate of product formation on a concentration–time graph? | Gradient of the tangent | Area under the graph | y-intercept | Final concentration | 瞬时生成速率为对应时刻产物浓度曲线的切线斜率。',
  'Which is the most appropriate response to an anomalous measurement? | Investigate and repeat it | Hide the original value | Change it to the mean | Assume the theory is wrong | 先查可能的误差来源、复测并保留记录。',
  '!An instrument gives A = 0.20c + 0.04 with c in mmol/dm³. The measured solution was diluted by a factor of 5 and has A = 0.44. Find the original concentration. | 10 mmol/dm³ | 2 mmol/dm³ | 11 mmol/dm³ | 0.4 mmol/dm³ | 扣除截距后 c = 0.40/0.20 = 2，再乘稀释倍数 5。',
  '!A line of ln k against 1/T has slope −6000 K. Use R = 8.31 J mol⁻¹ K⁻¹. Estimate activation energy in kJ/mol. | 49.9 | 0.72 | 49900 | 721 | 斜率为 −Ea/R，所以 Ea = 6000 × 8.31 J/mol，约 49.9 kJ/mol。'
 ]
}

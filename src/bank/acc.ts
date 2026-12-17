import type {Bank} from '../core/questions'
export const acc:Bank={
 U1:[
  s=>{const k=2+s%12;return 'A gate costs $'+(k*5+1)+'000. Its residual value is $1000 and its useful life is 5 years. Annual straight-line depreciation? | $'+k+'000 | $'+(k*1000+200)+' | $'+(k*1000-200)+' | $'+(k*5)+'000 | 直线法按（原价 − 残值）÷ 使用年限计算，每年折旧 $'+k+'000。'},
  'A bakery has opening inventory $400, purchases $950 and closing inventory $350. Find cost of sales. | $1000 | $900 | $1700 | $600 | 销售成本 = 期初存货 + 净购货 − 期末存货。',
  'A customer pays a trade receivable by bank transfer. Which entry records it? | Dr Bank, Cr Trade receivables | Dr Sales, Cr Bank | Dr Trade receivables, Cr Sales | Dr Bank, Cr Sales | 银行资产增加记借方，应收账款减少记贷方。收入已在赊销时确认。',
  'Which transaction increases total assets and equity by equal amounts? | Owner contributes cash | Purchase equipment for cash | Pay a supplier | Obtain a bank loan | 业主投入现金，资产和业主资本等额增加。',
  'Revenue is $7500 and gross profit is $1500. Find the gross profit margin. | 20% | 25% | 80% | 5% | 毛利率 = 毛利 ÷ 收入。按销售成本作分母得到的是成本加成率。',
  'Which error would not be revealed by a trial balance? | Complete omission of a transaction | Posting only the debit | Posting both amounts as debits | Adding only one extra credit | 整笔交易遗漏，借贷双方仍然相等。',
  'What is an accrued expense at year end? | Expense incurred but not yet paid | Cash paid for next year | Revenue received in advance | A non-current asset | 应计费用已在本期发生但尚未支付，通常形成流动负债。',
  'A stock item costs $72. Expected selling price is $80 and selling costs are $12. At what value should it be included in inventory? | $68 | $72 | $80 | $60 | 可变现净值为 $68，存货按成本与可变现净值中较低者计量。',
  '!Rent paid this year is $8400. Opening prepaid rent is $300 and closing rent owing is $500, with no other balances. Find rent expense. | $9200 | $7600 | $8200 | $8600 | 上期预付在本期消耗，加 300。本期欠付也属本期费用，加 500。合计 9200。',
  '!A windmill cost $12000 and depreciates at 25% per annum on the reducing balance. It is sold for $7200 after two full years. Find the profit or loss on disposal. | $450 profit | $450 loss | $1200 profit | $1800 loss | 账面净值为 12000 × 0.75² = 6750，售价超过账面价值 450。',
  '!A trader starts with net assets of $18000 and ends with $24500. During the year she adds capital of $2500 and withdraws $1800. Find profit. | $5800 | $2200 | $7200 | $10800 | 期末资本 − 期初资本 − 追加资本 + 提款 = 24500 − 18000 − 2500 + 1800。'
 ],
 U2:[
  'A souvenir sells for $18 and has variable costs of $11. Find contribution per unit. | $7 | $29 | $11 | $18 | 单位贡献 = 单位售价 − 单位变动成本。',
  'Fixed costs are $1800. Contribution is $6 per unit. Find break-even sales in units. | 300 | 10800 | 1806 | 600 | 盈亏平衡销量 = 固定成本 ÷ 单位贡献。',
  'Which budget is designed to adjust for actual activity levels? | Flexible budget | Fixed budget | Opening balance sheet | Statement of changes in equity | 弹性预算按实际业务量调整变动项目，便于考核。',
  'A project costs $4000 now and returns net cash of $1000 evenly each year. Find its payback period. | 4 years | 2 years | 5 years | 0.25 years | 等额现金净流入下，回收期为初始投资除以每年净流入。',
  'What is the share premium per share when a $1 ordinary share is issued at $1.80? | $0.80 | $1.80 | $1.00 | $2.80 | 股份溢价等于发行价超过面值的部分。',
  'Which cash flow is a financing activity for a company? | Cash from issuing shares | Cash from customers | Purchase of a machine | Wages paid | 发行股票改变权益融资规模，计入筹资活动。',
  'Expected sales are 1600 units and break-even sales are 1000. Find the margin of safety in units. | 600 | 1000 | 1600 | 2600 | 安全边际销量为预计销量减去盈亏平衡销量。',
  'When machine hours are the only scarce resource, which product should normally be prioritised? | Highest contribution per machine hour | Highest selling price | Highest profit per unit | Lowest variable cost | 每单位稀缺资源贡献越高，越能充分利用瓶颈资源。',
  '!A bakery has fixed costs of $4800, selling price $24 and variable cost $14 per unit. Variable cost rises by $2. How many units now earn $1600 profit? | 800 | 600 | 640 | 1000 | 新单位贡献为 24 − 16 = 8，所需销量为 (4800 + 1600)/8。',
  '!A project needs $5000 now. It yields $3000 at each of the next two year ends. Discount factors are 0.91 and 0.83. What is its net present value? | $220 | $5220 | $1000 | −$220 | 折现现金流合计 3000 × (0.91 + 0.83) = 5220，再减去初始投资。',
  '!A business needs 2 kg of flour per unit at $3 per kg. For 400 units it uses 870 kg costing $2.80 per kg. Find the material usage variance. | $210 adverse | $210 favourable | $174 favourable | $196 adverse | 标准用量为 800 kg，实际多用 70 kg，按标准单价计算不利差异 $210。'
 ]
}

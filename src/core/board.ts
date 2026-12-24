// Single source of truth for touch previews, construction and server movement.
export const SIDE = 9, N = SIDE * SIDE, GATE = 76, MAX_AP = 30, RARE_LIMIT = 3
export type Subject = 'math' | 'physics' | 'chem' | 'acc' | 'econ' | 'bio'
export type Unlock = Subject | 'raid' | 'split' | 'relay'
export interface Piece {
  name: string; art: number; price: number; max: number; help: string
  block?: boolean; rare?: Unlock; hazard?: boolean; study?:number; medals?:number
}
export const pieces:Record<string,Piece> = {
  '.':{name:'草地',art:-1,price:0,max:N,help:'通行消耗 1 点行动力。'},
  ':':{name:'石板路',art:-2,price:0,max:N,help:'用石板标记道路，也可以故意把访客引向假金库。'},
  '#':{name:'石墙',art:-3,price:4,max:34,block:true,help:'不能穿越。按住连续划过方格即可画墙。'},
  W:{name:'城垛',art:15,price:16,max:8,block:true,help:'带旗的城楼，能封住一格道路。'},
  G:{name:'城门',art:1,price:0,max:1,help:'攻方从这里出发，拿到二星后回到这里撤离。'},
  V:{name:'真金库',art:2,price:0,max:1,help:'访客到达即获得一星。可移动，不可拆除。'},
  K:{name:'鹅王城堡',art:0,price:0,max:1,help:'攻方开库后，在这里通过两道学科挑战可以夺旗。'},
  L:{name:'皇家学院',art:3,price:0,max:1,block:true,help:'练习已选单元、复习错题，解锁学科限定建筑。'},
  T:{name:'黑心收费站',art:7,price:34,max:3,hazard:true,help:'首次经过多扣 2 点行动力。可用短题免单或绕路。'},
  H:{name:'风车面包房',art:5,price:18,max:4,block:true,help:'面包师把配方写成了联立方程。占用一格。'},
  h:{name:'学生宿舍',art:4,price:15,max:6,block:true,help:'每间都贴着「明天一定早起」。占用一格。'},
  f:{name:'鹅王喷泉',art:14,price:35,max:2,block:true,help:'装饰庭院，挡住一格。可惜不能许愿改成绩。'},
  p:{name:'松树林',art:12,price:5,max:10,block:true,help:'一小片不可通行的树林，可以引导对手走向机关。'},
  a:{name:'枫树',art:13,price:7,max:8,block:true,help:'鹅王最爱的午睡地点。不能从树下穿过。'},
  B:{name:'后勤木料堆',art:25,price:2,max:5,block:true,study:1,help:'木工社的边角料，能便宜地堵住一格。任意科答对 1 题解锁。'},
  J:{name:'拖延沙漏',art:39,price:21,max:2,hazard:true,study:5,help:'再睡一分钟！首次经过多耗 1 点，可答题避免。任意科累计答对 5 题解锁。'},
  b:{name:'学院花圃',art:35,price:6,max:7,help:'园艺社种的郁金香。访客可以穿过这里，花朵不会被踩坏。'},
  l:{name:'白蔷薇花坛',art:43,price:9,max:6,block:true,help:'城堡花园的围栏。占用一格，访客需要绕行。'},
  A:{name:'逃课冠军旗',art:47,price:0,max:2,medals:1,help:'带回 1 枚校徽解锁。旗上印着那只每次都坐最后一排的鹅，可通行。'},
  U:{name:'校长荣誉章',art:46,price:0,max:1,medals:5,help:'集齐五岛校徽解锁的荣誉装饰。校长终于同意把它挂在你家门口了。可通行。'},
  M:{name:'莫比乌斯塔',art:6,price:40,max:1,rare:'math',hazard:true,help:'未解题会被送回刚走过的两格。再来一次就能识破。'},
  P:{name:'牛顿违章建筑',art:9,price:40,max:1,rare:'physics',hazard:true,help:'未解题会让之后 3 步每步多花 1 点行动力。'},
  C:{name:'过期魔药屋',art:8,price:40,max:1,rare:'chem',hazard:true,help:'未解题会让访客变成小黄鸭，蹒跚 2 步，各多耗 1 点。'},
  F:{name:'双重账本金库',art:11,price:40,max:1,rare:'acc',help:'访客看到两座相同金库。走错损失 2 点行动力，侦察可以验真。'},
  E:{name:'通胀市集',art:10,price:40,max:1,rare:'econ',hazard:true,help:'未解题会让接下来遇到的第一座收费站再涨价 3 点。'},
  N:{name:'花粉迷宫',art:35,price:40,max:1,rare:'bio',hazard:true,help:'访客被花粉迷住，首次经过多耗 2 点行动力。可答题避开。'},
  D:{name:'全员有贡献碑',art:36,price:25,max:1,rare:'split',hazard:true,help:'三人分工限定。未解题需留下补写小组报告，消耗 2 点。'},
  R:{name:'鸽王钟楼',art:37,price:25,max:1,rare:'relay',hazard:true,help:'三人接力限定。未解题会被放鸽子，绕回上一步并损失 1 点。'},
  Q:{name:'监考鹅',art:38,price:25,max:1,rare:'raid',hazard:true,help:'真人攻城获胜限定。绕路或答题，否则被罚站 2 点行动力。'}
}
export const corePieces=['G','K','V','L']
export const basic=['#','W','T',':','H','h','f','p','a','b','l','B','J','A','U']
export const studyPieces=['M','P','C','F','E','N']
export const rares=[...studyPieces,'D','R','Q']
export const isTile=(n:number)=> Number.isInteger(n)&&n>=0&&n<N
export const xOf=(i:number)=>i%SIDE, yOf=(i:number)=>Math.floor(i/SIDE)
export const at=(x:number,y:number)=>y*SIDE+x
export function neighbours(i:number){
  const out:number[]=[]
  if (i>=SIDE) out.push(i-SIDE)
  if (xOf(i)>0) out.push(i-1)
  if (xOf(i)<SIDE-1) out.push(i+1)
  if (i<N-SIDE) out.push(i+SIDE)
  return out
}
export type Board = string
export function place(b:Board,i:number,t:string){return b.slice(0,i)+t+b.slice(i+1)}
export function swap(b:Board,i:number,j:number){return place(place(b,i,b[j]),j,b[i])}
export function path(b:Board,start:number,goal:number):number[]|null {
  if(!isTile(start)||!isTile(goal)||pieces[b[goal]]?.block)return null
  const prev = Array<number>(N).fill(-1)
  const q=[start]
  prev[start]=start
  for(let i=0;i<q.length;i++){
    const n=q[i]
    if (n===goal){
      const way:number[]=[]
      for(let p=goal;p!==start;p=prev[p])way.push(p)
      return way.reverse()
    }
    for(const p of neighbours(n)){
      if(prev[p]===-1&&!pieces[b[p]]?.block){
        prev[p]=n
        q.push(p)
      }
    }
  }
  return null
}
export function boardCost(b: Board) {return b.split('').reduce((n,t)=>n+(pieces[t]?.price||0),0)}
export function rareCount(b:Board){return b.split('').filter(t=>pieces[t]?.rare).length}
export function counts(b:Board,t:string){return b.split(t).length-1}
// Conservative no-quiz route. A turn-back hazard can always be walked through
// on the second visit, so include the cost of walking those tiles again.
export function minimum(b:Board,from:number,to:number,noQuiz:boolean) {
  const dist=Array<number>(N).fill(Infinity),done=new Set<number>()
  dist[from]=0
  for(let step=0;step<N;step++){
    let n=-1
    for(let i=0;i<N;i++)if(!done.has(i)&&(n<0||dist[i]<dist[n]))n=i
    if(n===to||!Number.isFinite(dist[n])) break
    done.add(n)
    for(const j of neighbours(n)) {
      const t=b[j]
      if(pieces[t]?.block||done.has(j))continue
      let extra=t==='F'?2:0
      if(noQuiz && pieces[t].hazard) {
        extra=t==='P'?3:t==='E'?3:2
      }
      dist[j]=Math.min(dist[j],dist[n]+1+extra)
    }
  }
  return dist[to]
}
export function validateBoard(b:Board,unlocked?:string[]):string {
  if(typeof b!=='string'||b.length!==N||b.split('').some(t=>!pieces[t]))return '地图格式不正确'
  if(b[GATE]!=='G')return '主城门必须保留在南岸'
  for(const t of corePieces)if(counts(b,t)!==1)return '需要且只能有一座'+pieces[t].name
  for(const t of new Set(b)){
    const p=pieces[t]
    if((p.rare||p.study||p.medals)&&unlocked&&!unlocked.includes(t))return p.name+'尚未解锁'
    if(counts(b,t)>p.max)return p.name+'最多 '+p.max+' 个'
  }
  if(rareCount(b)>RARE_LIMIT)return '最多装备 '+RARE_LIMIT+' 件稀有建筑'
  const v=b.indexOf('V'),k=b.indexOf('K')
  if(!path(b,GATE,v)||!path(b,GATE,k))return '要让城门、真金库和城堡之间都能走通'
  if(b.includes('F')&&!path(b,GATE,b.indexOf('F')))return '假金库也要留一条路'
  if(minimum(b,GATE,v,true)>MAX_AP)return '请保留一条不答题也能开库的路线'
  // Two diversions can be defused. Budget any extra hazards conservatively
  // on the three-leg tour, so challenge maps cannot require impossible AP.
  if(!canWinThree(b))return '路线太长，请留出开库、夺旗、回城的三星路线'
  return ''
}
// A concrete witness path, evaluated with exactly the same AP budget as a run.
export function canWinThree(b:Board) {
  const v=b.indexOf('V'),k=b.indexOf('K')
  const a=path(b,GATE,v),c=path(b,v,k),d=path(b,k,GATE)
  if(!a||!c||!d)return false
  const full=[...a,...c,...d]
  let cost=full.length,defuses=2
  const closed=new Set<number>()
  for(const i of full){
    if(closed.has(i))continue
    closed.add(i)
    const t=b[i]
    if (t==='F')cost+=2
    if(pieces[t].hazard && --defuses<0)cost+= t==='P'||t==='E'?3:2
  }
  return cost<=MAX_AP
}
const layout = (...rows:string[])=>{
  if(rows.length!==SIDE||rows.some(row=>row.length!==SIDE))throw Error('城堡格数有误')
  return rows.join('')
}
export const HOME=layout(
 'p......ap',
 '..p...b..',
 '.b..K...p',
 '.L:::::V.',
 'a.:.f.:.a',
 '.H:::::h.',
 'W###T###W',
 '.p..:..p.',
 '...:G:...'
)
export const forts = [
 {id:'npc1',name:'早八面包镇',icon:17,rank:1,medal:5,desc:'先找红顶金库，再去蓝顶城堡夺旗。',board:layout(
 'p.a...p..',
 '....:..p.',
 '.L::K::V.',
 '..#.:.#.p',
 'a.H.:.h..',
 '.:::::::.',
 'W#T###:#W',
 '.p..:..p.',
 '...:G:...')},
 {id:'npc2',name:'会计的两本账',icon:16,rank:2,medal:1,desc:'二选一，先侦察再开箱。',board:layout(
 'p..a:..p.',
 '.p.....p.',
 '.F::K::V.',
 '#:#.:.#:#',
 'a:h...L:p',
 '.:##T##:.',
 '.T:::::T.',
 'W##.:.##W',
 '...:G:...')},
 {id:'npc3',name:'超长课间走廊',icon:31,rank:3,medal:4,desc:'留意回廊传送。出口可能就在身后。',board:layout(
 '..:::::..',
 'p:##.##:a',
 '.V#.K.#L.',
 'a:#.:.#..',
 '.:##M##..',
 '.:::T::P.',
 'W#####:#W',
 '..p.:::..',
 '...:G:.p.')},
 {id:'npc4',name:'挂科药剂铺',icon:18,rank:4,medal:2,desc:'通胀和收费站连在一起，最好绕行。',board:layout(
 'pa.....pa',
 '...W.W...',
 '.L#.K.#V.',
 '..#.:.#:#',
 'W:::E:T:W',
 '.:###.#:.',
 '.:T::C::.',
 '.h#.:.#H.',
 '.p.:G:.a.')},
 {id:'npc5',name:'期末监考岛',icon:22,rank:5,medal:73,desc:'双库、监考鹅和放鸽子的钟楼。',board:layout(
 'pa..:..pa',
 '...W.W...',
 '.V#.K.#F.',
 '#:#.Q.#:#',
 'W:T:::T:W',
 '.:.#:#.:.',
 '.:##R##:.',
 '.:::::::.',
 'L..:G:..a')}
]

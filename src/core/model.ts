import {Board,Subject} from './board'
import {Question,Solution} from './questions'
import {Raid,Step} from './raid'

export const names=['拿铁鹅','布丁校长','卷柏学长','柠檬伯爵','奶油骑士','橙花院长','银杏教授','松果社长','晚霞公爵','薯条管家','贝果大王','荷包蛋','麦芽侦探','柚子学姐','薄荷班长','吐司队长']
export const portraits=[16,17,18,31]
export const teamInfo={
 split:{name:'小组作业奇观',reward:'D',title:'三人分工',jobs:['核算预算','校验图纸','搭起纪念碑'],desc:'三人各完成一项学科任务，顺序不限。'},
 relay:{name:'校长的私人金库',reward:'R',title:'三人接力',jobs:['找出入口','绕过收费站','接应搬运队'],desc:'三人按入队顺序依次闯关，进度可以跨天保留。'}
} as const
export type Mode=keyof typeof teamInfo
export type Person={id:string;name:string;icon:number}
export type Team={code:string;mode:Mode;bonus:string;members:(Person|null)[];done:boolean[];updated:number;route:'short'|'long'|'';boost:number}
export type Mission='study'|'challenge'|'review'|'team'|'trap'|'flag'|'scout'
export type Session={purpose:Mission;q:Solution;ref?:string;room?:string;piece?:string}
export type Verdict={good:boolean;key:number;chosen:number;why:string;quiz:Question;reward:string}
export type Report={
 id:string;target:Person;direction:'out'|'in'|'drill';stars:number;delta:number;prank:number;note:string
 time:number;board:Board;advice?:string;suggestion?:{tile:number;piece:string};events:Step[];version:number;medal?:boolean
}
export type ReviewEntry={source:string;count:number;saved?:Solution}
export type Player=Person & {
  since:number;lastSeen:number;savedAt?:number; board:Board;version:number; gold:number;xp:number;units:string[]
  open:boolean; prank:{kind:number;from:string;time:number}|null;allowPrank:boolean;blocked:string[]
  wins:number;perfect:number;attempted:number;solved:number;streak:number;raids:number;best:Record<string,number>
  daily:{day:string;defended?:boolean;opening:number;loss:number;pranked:boolean;targets:string[]}
  raid:Raid|null; reports:Report[];team:string|null;lastTeam:Team|null
  unlocked:string[];medals:string[];progress:Record<string,number>;recent:string[];wrong:ReviewEntry[]
  stats:Record<string,[number,number]>; quiz:Session|null;notices:string[]; serial:number
}
export type Realm={schema:1;players:Record<string,Player>;teams:Record<string,Team>;
 flags:{owner:string;by:string;reason:string;time:number;report?:Report}[]}
export type OpenQuiz=Omit<Session,'q'|'ref'>&{q:Question}
export type ViewPlayer=Omit<Player,'quiz'|'recent'|'wrong'|'reports'>&{
  quiz:OpenQuiz|null;wrong:{unit:string;count:number;stem:string}[]
  reports:Omit<Report,'board'|'events'>[]
}
export type Match=Person&{level:number;version:number;available:boolean;stars:number}
export type View={
  me:ViewPlayer;roster:Match[]; team:Team|null; availableTeams:Team[];report?:Report
  result?:Report;verdict?:Verdict;notice?:string;offline?:Person[]
}
export type Cmd=
  {k:'sync'|'pass'|'leaveTeam'|'drill'|'clearPrank'|'read'|'closeTeam'|'skip'}|
  {k:'setup';units:string[]}|
  {k:'icon';icon:number;nick:number}|
  {k:'protect';open:boolean;allowPrank:boolean}|
  {k:'block';target:string;yes:boolean}|
  {k:'report';target:string;reason:string;reportId?:string}|
  {k:'layout';board:string;version:number}|
  {k:'start';target:string}|
  {k:'move';tile:number;cautious?:boolean}|
  {k:'ask';purpose:Mission;unit?:string;piece?:string;index?:number;route?:Team['route']}|
  {k:'answer';question:string;choice:number}|
  {k:'finish';prank:number}|
  {k:'replay';id:string}|
  {k:'createTeam';mode:Mode;bonus:string}|
  {k:'joinTeam';code:string}|
  {k:'replace';seat:number}|
  {k:'lookup';target:string}
export type Context={now:number;seed:number}
export interface Client{
  live?:boolean
  invite?:(code:string)=>void
  mode:'offline'|'server'
  send(cmd:Cmd):Promise<View>
  profiles?:()=>Person[]
  switch?:(id?:string)=>Promise<View>
}
export function level(xp:number){return Math.floor(Math.sqrt(xp/80))+1}
export function levelFloor(l:number){return (l-1)**2*80}
export const subjectKeys:Subject[]=['math','physics','chem','acc','econ','bio']
export const ruleLabels=['不当城堡布局','骚扰或针对','不当互动','异常战绩']
export function username(who:Person){return who.name+' · '+who.id.slice(-3)}
export function identity(p:Person):Person{return {id:p.id,name:p.name,icon:p.icon}}
export function dayKey(now:number){return new Date(now+8*3600000).toISOString().slice(0,10)}
export function activePrank(p:{prank:Player['prank']},now=Date.now()){
 return p.prank && now-p.prank.time<6*3600000 ? p.prank.kind:0
}

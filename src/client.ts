import { emptyRealm,execute,register,gradeLive,finishLive } from './core/game'
import { Client, Cmd, identity, Realm, View, Mode, Team } from './core/model'
export interface Storage {
  read(key:string):string
  write(key:string,value:string):void
}
const localKey='goosekeep.v1.local'
type Save={db:Realm;active:string;paid?:string[]}
type Entry={kind:'grade';q:import('./core/questions').Solution;choice:number}|{kind:'clear';ticket:string;mode:Mode;route:Team['route']}
export type LocalClient=Client & {record:(event:Entry)=>View}
function context(){return {now:Date.now(),seed:Math.floor(Math.random()*0x100000000)}}
function read(store:Storage):Save{
  const text=store.read(localKey)
  if(!text)return {db:emptyRealm(),active:''}
  let save:Save
  try{save=JSON.parse(text)}catch{throw Error('存档无法读取，已保留原文件')}
  if(save?.db?.schema!==1||!save.db.players[save.active])throw Error('存档格式无法识别，原数据已保留')
  return save
}
export function offline(store:Storage):LocalClient{
  let id='',serial=-1
  function play(cmd:Cmd,select?:string):View{
    const save=read(store),{db}=save,ctx=context()
    const sync=cmd.k==='sync'
    if(!save.active||select===''){
      if(Object.keys(db.players).length>=8)throw Error('本机最多可以保存 8 位城主')
      save.active=register(db,ctx).id
    }else if(select){
      if(!db.players[select])throw Error('找不到这位城主')
      save.active=select
    }
    if(!sync&&(save.active!==id||db.players[id].serial!==serial))
      throw Error('其他窗口更新了存档，请刷新')
    const v=execute(db,save.active,cmd,ctx)
    v.offline=Object.values(db.players).map(identity)
    v.availableTeams=Object.values(db.teams).filter(t=>t.members.includes(null)&&!t.members.some(m=>m?.id===v.me.id))
    store.write(localKey,JSON.stringify(save))
    id=v.me.id;serial=v.me.serial
    return v
  }
  function record(event:Entry){
    const save=read(store),p=save.db.players[id],ctx=context()
    if(save.active!==id||!p||p.serial!==serial)throw Error('其他窗口更新了存档，请刷新')
    const v=execute(save.db,id,{k:'sync'},ctx)
    if(event.kind==='clear'){
      if(save.paid?.includes(event.ticket))return play({k:'sync'})
      finishLive(p,event.mode,event.route)
      save.paid=[event.ticket,...(save.paid||[])].slice(0,48)
    }else v.verdict=gradeLive(save.db,p,event.q,event.choice,ctx)
    p.serial++;p.savedAt=ctx.now
    const next=execute(save.db,id,{k:'sync'},ctx)
    next.verdict=v.verdict
    next.offline=Object.values(save.db.players).map(identity)
    next.availableTeams=Object.values(save.db.teams).filter(t=>t.members.includes(null)&&!t.members.some(m=>m?.id===id))
    store.write(localKey,JSON.stringify(save))
    serial=p.serial
    return next
  }
  return {mode:'offline',record,send:async cmd=>play(cmd),profiles:()=>Object.values(read(store).db.players).map(identity),
    switch:async (next='')=>play({k:'sync'},next)}
}
type Reply={error?:string;view?:View;token?:string}
export type Sender=(url:string,body:{cmd:Cmd;serial:number},token:string)=>Promise<Reply>
export function remote(store:Storage,url:string,post:Sender):Client{
  const key='goosekeep.v1.network.'+url
  let token='',serial=-1
  return {mode:'server',async send(cmd){
    token=token||store.read(key)
    const data=await post(url,{cmd,serial},token)
    if(data.error||!data.view)throw Error(data.error||'联机数据无法识别')
    if(data.token){token=data.token;store.write(key,token)}
    serial=data.view.me.serial
    return data.view
  }}
}

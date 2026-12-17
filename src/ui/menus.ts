import type {App,Page} from '../app'
import type {Panel} from './panel'
import {account} from './account'
import {acad} from './academy'
import {battle} from './battle'
import {social} from './social'
const pages:Record<Page,(g:App)=>Panel>={...account,...acad,...battle,...social}
export function drawMenu(g:App){
  const q=pages[g.modal!.page](g)
  q.draw(g.modal!)
}

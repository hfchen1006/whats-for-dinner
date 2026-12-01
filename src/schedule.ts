import {type AppStore,type DailyOrder,weekOf,isWeekday,shiftDate,newOrder,putOrder,chooseRestaurant,conflicts} from './daily.ts';
import {type Restaurant,eligibleRestaurant} from './model.ts';
export function weekDates(monday:string):string[]{if(!isWeekday(monday)||weekOf(monday)!==monday)throw Error('請選擇星期一');return Array.from({length:5},(_,i)=>shiftDate(monday,i));}
function planned(store:AppStore,date:string):DailyOrder{return store.orders.find(o=>o.date===date)||{...newOrder(date,[]),rosterPending:true};}
function editable(store:AppStore,date:string,today:string):DailyOrder{if(date<today)throw Error('過去日期不可由排程修改');return planned(store,date);}
export function toggleLock(store:AppStore,date:string,today:string):AppStore{const o=editable(store,date,today);if(!o.restaurant||o.skipped)throw Error('請先選擇餐廳');const {locked,...rest}=o;return putOrder(store,locked?rest:{...rest,locked:true});}
export function toggleSkip(store:AppStore,date:string,today:string):AppStore{const o=editable(store,date,today);if(o.locked)throw Error('請先解除鎖定');const {skipped,...rest}=o;return putOrder(store,skipped?rest:{...rest,skipped:true,restaurant:null,exception:false});}
export function manualPlan(store:AppStore,date:string,id:string,today:string,exception=false):AppStore{return putOrder(store,chooseRestaurant(store,editable(store,date,today),id,exception));}
function shuffle<T>(a:T[],rng:()=>number):T[]{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export type ScheduleResult={store:AppStore;filled:number;total:number;unfilled:string[];limited:boolean;nodes:number};
export function generateWeek(store:AppStore,monday:string,today:string,rng=Math.random,onlyDate?:string,nodeLimit=100000):ScheduleResult{
 const dates=weekDates(monday);if(onlyDate&&!dates.includes(onlyDate))throw Error('日期不在本週');
 const targets=dates.filter(d=>d>=today&&(!onlyDate||d===onlyDate)&&!store.orders.some(o=>o.date===d&&(o.locked||o.skipped)));
 const originals=new Map(targets.map(d=>[d,planned(store,d)]));
 let base={...store,orders:store.orders.map(o=>targets.includes(o.date)?{...o,restaurant:null,exception:false}:o)};
 const options=(s:AppStore,d:string)=>s.restaurants.filter(r=>eligibleRestaurant(r,s.categories,d)&&!conflicts(s,d,r).length);
 let best=base,bestCount=0,nodes=0,limited=false;
 function search(s:AppStore,left:string[],n:number):void{
  if(n>bestCount){best=s;bestCount=n;}
  if(!left.length||n+left.length<=bestCount||bestCount===targets.length)return;
  if(++nodes>nodeLimit){limited=true;return;}
  const sets=left.map(d=>({d,rs:options(s,d)})).sort((a,b)=>a.rs.length-b.rs.length);const {d,rs}=sets[0];const rest=left.filter(x=>x!==d);
  const groups=new Map<string,Restaurant[]>();for(const r of rs)groups.set(r.categoryId,[...(groups.get(r.categoryId)||[]),r]);
  for(const g of shuffle([...groups.values()],rng))for(const r of shuffle(g,rng)){
   const o=chooseRestaurant(s,originals.get(d)!,r.id);search(putOrder(s,o),rest,n+1);if(bestCount===targets.length||limited)return;
  }
  search(s,rest,n);
 }
 search(base,targets,0);
 const unfilled=targets.filter(d=>!best.orders.find(o=>o.date===d)?.restaurant);
 return {store:best,filled:bestCount,total:targets.length,unfilled,limited,nodes};
}

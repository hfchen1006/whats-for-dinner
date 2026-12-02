import {type Store,type Student,type Restaurant,type Category,type StorageLike,KEY,emptyStore,validateStore,validDate,eligibleRestaurant} from './model.ts';
export type Status='yes'|'no'|'pending';
export type DailyStudent={id:string;name:string;note:string;mode:Student['mode'];status:Status;confirmed?:boolean};
export type RestaurantSnapshot={id:string;name:string;categoryId:string;categoryName:string;deliveryMinimum:number|null};
export type DailyOrder={date:string;students:DailyStudent[];restaurant:RestaurantSnapshot|null;exception:boolean;rosterPending?:true;locked?:true;skipped?:true};
export type AppStore=Omit<Store,'version'>&{version:4;orders:DailyOrder[]};
const isObj=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
const text=(v:unknown):v is string=>typeof v==='string';
const nonempty=(v:unknown):v is string=>text(v)&&v.trim().length>0;
const invalid=():never=>{throw Error('每日訂餐紀錄格式不正確')};
export function validateAppStore(raw:unknown):AppStore{
 if(!isObj(raw))return invalid();
 if(raw.version===1)return {...validateStore(raw),version:4,orders:[]};
 if((raw.version!==2&&raw.version!==3&&raw.version!==4)||!Array.isArray(raw.orders))return invalid();
 const base=validateStore({...raw,version:1});
 const orders:DailyOrder[]=raw.orders.map((o:unknown)=>{
  if(!isObj(o)||!validDate(o.date)||!isWeekday(o.date)||!Array.isArray(o.students)||typeof o.exception!=='boolean')return invalid();
  const students:DailyStudent[]=o.students.map((s:unknown)=>{
   if(!isObj(s)||!nonempty(s.id)||!nonempty(s.name)||!text(s.note)||!(s.mode==='fixed'||s.mode==='confirm')||!(s.status==='yes'||s.status==='no'||s.status==='pending')||(s.mode==='fixed'&&s.status==='pending'))return invalid();
   if(raw.version===4&&(s.mode==='fixed'?typeof s.confirmed!=='boolean':s.confirmed!==undefined))return invalid();
   return {id:s.id,name:s.name,note:s.note,mode:s.mode,status:s.status,...(s.mode==='fixed'?{confirmed:raw.version===4?s.confirmed===true:false}:{})};
  });
  if(new Set(students.map(s=>s.id)).size!==students.length)return invalid();
  let restaurant:RestaurantSnapshot|null=null;
  if(o.restaurant!==null){const r=o.restaurant;if(!isObj(r)||!nonempty(r.id)||!nonempty(r.name)||!nonempty(r.categoryId)||!nonempty(r.categoryName)||!(r.deliveryMinimum===null||(typeof r.deliveryMinimum==='number'&&Number.isSafeInteger(r.deliveryMinimum)&&r.deliveryMinimum>=0)))return invalid();restaurant={id:r.id,name:r.name,categoryId:r.categoryId,categoryName:r.categoryName,deliveryMinimum:r.deliveryMinimum};}
  if(o.exception&&!restaurant)return invalid();
  const flags=raw.version===3||raw.version===4?{...o}:{};
  for(const key of ['rosterPending','locked','skipped'])if(flags[key]!==undefined&&flags[key]!==true)return invalid();
  if(flags.rosterPending&&students.length||flags.skipped&&(restaurant||flags.locked)||flags.locked&&!restaurant)return invalid();
  return {date:o.date,students,restaurant,exception:o.exception,...(flags.rosterPending?{rosterPending:true as const}:{}),...(flags.locked?{locked:true as const}:{}),...(flags.skipped?{skipped:true as const}:{})};
 });
 if(new Set(orders.map(o=>o.date)).size!==orders.length)return invalid();
 return {...base,version:4,orders:orders.sort((a,b)=>a.date.localeCompare(b.date))};
}
export const emptyAppStore=():AppStore=>({...emptyStore(),version:4,orders:[]});
export function loadAppStore(storage:StorageLike):AppStore{const raw=storage.getItem(KEY);return raw===null?emptyAppStore():validateAppStore(JSON.parse(raw));}
export function saveAppStore(storage:StorageLike,store:AppStore):AppStore{const clean=validateAppStore(store);storage.setItem(KEY,JSON.stringify(clean));return clean;}
export function todayTaipei(now=new Date()):string{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>parts.find(p=>p.type===k)!.value).join('-');}
export function shiftDate(date:string,n:number):string{if(!validDate(date))throw Error('日期不正確');const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function dayOf(date:string):number{return new Date(date+'T00:00:00Z').getUTCDay();}
export function isWeekday(date:string):boolean{return validDate(date)&&dayOf(date)>=1&&dayOf(date)<=5;}
export function weekOf(date:string):string{return shiftDate(date,-((dayOf(date)+6)%7));}
export function dateDistance(a:string,b:string):number{return Math.abs(Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/86400000;}
export function monthCells(month:string):(string|null)[]{const first=month+'-01';if(!validDate(first))throw Error('月份不正確');const start=dayOf(first);const d=new Date(first+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);d.setUTCDate(0);const count=d.getUTCDate();return Array.from({length:Math.ceil((start+count)/7)*7},(_,i)=>i<start||i>=start+count?null:shiftDate(first,i-start));}
export function shiftMonth(month:string,n:number):string{const first=month+'-01';if(!validDate(first))throw Error('月份不正確');const d=new Date(first+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7);}
function snapshot(s:Student):DailyStudent{return {id:s.id,name:s.name,note:s.note,mode:s.mode,status:s.mode==='fixed'?'yes':'pending',...(s.mode==='fixed'?{confirmed:false}:{})};}
export function newOrder(date:string,students:Student[]):DailyOrder{if(!isWeekday(date))throw Error('週末不訂餐');return {date,students:students.filter(s=>s.active).map(snapshot),restaurant:null,exception:false};}
export function putOrder(store:AppStore,order:DailyOrder):AppStore{return {...store,orders:[...store.orders.filter(o=>o.date!==order.date),order]};}
export function setStatus(order:DailyOrder,id:string,status:Status):DailyOrder{const s=order.students.find(s=>s.id===id);if(!s)throw Error('學生不存在');if(s.mode==='fixed'&&status==='pending')throw Error('固定訂餐不可設為待確認');return {...order,students:order.students.map(s=>s.id===id?{...s,status,...(s.mode==='fixed'&&s.status!==status?{confirmed:false}:{})}:s)};}
export function addMissing(order:DailyOrder,students:Student[]):DailyOrder{return {...order,students:[...order.students,...students.filter(s=>s.active&&!order.students.some(x=>x.id===s.id)).map(snapshot)]};}
export function setConfirmed(order:DailyOrder,id:string,confirmed:boolean):DailyOrder{
 const s=order.students.find(s=>s.id===id);if(!s||s.mode!=='fixed')throw Error('僅固定訂餐學生可獨立確認');
 if(typeof confirmed!=='boolean')throw Error('確認狀態不正確');
 return {...order,students:order.students.map(s=>s.id===id?{...s,confirmed}:s)};
}
export function isConfirmed(s:DailyStudent):boolean{return s.mode==='fixed'?s.confirmed===true:s.status!=='pending';}
export function counts(order:DailyOrder){const students=order.skipped||order.rosterPending?[]:order.students;return {yes:students.filter(s=>s.status==='yes').length,no:students.filter(s=>s.status==='no').length,pending:students.filter(s=>!isConfirmed(s)).length,confirmedYes:students.filter(s=>s.status==='yes'&&isConfirmed(s)).length,confirmedNo:students.filter(s=>s.status==='no'&&isConfirmed(s)).length};}
export function summary(order:DailyOrder):string{const c=counts(order);const students=order.skipped||order.rosterPending?[]:order.students;return [`${order.date} 晚餐`,order.skipped?'當日休息':order.restaurant?`餐廳：${order.restaurant.name}（${order.restaurant.categoryName}）`:'餐廳：尚未選定',`預計訂餐：${c.yes} 人`,`已確認訂餐：${c.confirmedYes} 人`,`預計名單：${students.filter(s=>s.status==='yes').map(s=>s.name).join('、')||'無'}`,`待確認（${c.pending} 人）：${students.filter(s=>!isConfirmed(s)).map(s=>s.name).join('、')||'無'}`].join('\n');}
export function restaurantSnapshot(r:Restaurant,c:Category):RestaurantSnapshot{return {id:r.id,name:r.name,categoryId:c.id,categoryName:c.name,deliveryMinimum:r.deliveryMinimum};}
export function conflicts(store:AppStore,date:string,r:Restaurant):string[]{const issues:string[]=[];for(const o of store.orders){if(o.date===date||!o.restaurant)continue;if(o.restaurant.id===r.id&&dateDistance(o.date,date)<14)issues.push(`${o.date} 已選同一家餐廳（14天限制）`);if(o.restaurant.categoryId===r.categoryId&&weekOf(o.date)===weekOf(date))issues.push(`${o.date} 已選相同分類（同週限制）`);}return issues;}
export function chooseRestaurant(store:AppStore,order:DailyOrder,id:string,allowException=false):DailyOrder{if(order.locked||order.skipped)throw Error('請先解除鎖定或恢復訂餐');if(!id)return {...order,restaurant:null,exception:false};const r=store.restaurants.find(r=>r.id===id);if(!r||!eligibleRestaurant(r,store.categories,order.date))throw Error('餐廳未啟用或當日公休');const c=store.categories.find(c=>c.id===r.categoryId)!;const issues=conflicts(store,order.date,r);if(issues.length&&!allowException)throw Error(issues.join('；'));return {...order,restaurant:restaurantSnapshot(r,c),exception:issues.length>0};}

export function materializeRoster(order:DailyOrder,students:Student[]):DailyOrder{if(!order.rosterPending)return order;const {rosterPending,...rest}=order;return {...rest,students:newOrder(order.date,students).students};}

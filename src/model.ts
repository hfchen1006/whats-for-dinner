import {validColor} from './colors.ts';
export type MealMode = 'fixed' | 'confirm';
export type Student = {id:string; name:string; mode:MealMode; note:string; active:boolean};
export type Category = {id:string; name:string; active:boolean; color?:string};
export type Restaurant = {id:string; name:string; categoryId:string; deliveryMinimum:number|null; closedDays:number[]; closedDates:string[]; phone:string; note:string; active:boolean};
export type Store = {version:1; students:Student[]; categories:Category[]; restaurants:Restaurant[]};
export type StorageLike = Pick<Storage,'getItem'|'setItem'>;
export const KEY = 'whats-for-dinner:store:v1';
export const emptyStore = ():Store => ({version:1,students:[],categories:[],restaurants:[]});
const fail = (s:string):never => {throw new Error(s)};
const obj = (v:unknown): v is Record<string,unknown> => typeof v==='object'&&v!==null&&!Array.isArray(v);
const str = (v:unknown):v is string => typeof v==='string';
const nonempty = (v:unknown):v is string => str(v)&&v.trim().length>0;
const bool = (v:unknown):v is boolean => typeof v==='boolean';
const unique = (xs:string[]) => new Set(xs).size===xs.length;
export function validDate(v:unknown):v is string {
 if(!str(v)||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const d=new Date(v+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;
}
export function validateStore(raw:unknown):Store {
 if(!obj(raw)||raw.version!==1||!Array.isArray(raw.students)||!Array.isArray(raw.categories)||!Array.isArray(raw.restaurants))return fail('資料格式或版本不正確');
 const students:Student[]=raw.students.map((s:unknown)=>{
  if(!obj(s)||!nonempty(s.id)||!nonempty(s.name)||!(s.mode==='fixed'||s.mode==='confirm')||!str(s.note)||!bool(s.active))return fail('學生資料不正確');
  return {id:s.id,name:s.name.trim(),mode:s.mode,note:s.note,active:s.active};
 });
 const categories:Category[]=raw.categories.map((c:unknown)=>{
  if(!obj(c)||!nonempty(c.id)||!nonempty(c.name)||!bool(c.active)||(c.color!==undefined&&!validColor(c.color)))return fail('分類資料不正確');
  return {id:c.id,name:c.name.trim(),active:c.active,...(validColor(c.color)?{color:c.color.toUpperCase()}: {})};
 });
 const restaurants:Restaurant[]=raw.restaurants.map((r:unknown)=>{
  if(!obj(r)||!nonempty(r.id)||!nonempty(r.name)||!nonempty(r.categoryId)||!(r.deliveryMinimum===null||(typeof r.deliveryMinimum==='number'&&Number.isSafeInteger(r.deliveryMinimum)&&r.deliveryMinimum>=0))||!Array.isArray(r.closedDays)||!r.closedDays.every((d:unknown)=>typeof d==='number'&&Number.isInteger(d)&&d>=0&&d<=6)||new Set(r.closedDays).size!==r.closedDays.length||!Array.isArray(r.closedDates)||!r.closedDates.every(validDate)||!unique(r.closedDates)||!str(r.phone)||!str(r.note)||!bool(r.active))return fail('餐廳資料不正確');
  if(!categories.some(c=>c.id===r.categoryId))return fail('餐廳所屬分類不存在');
  return {id:r.id,name:r.name.trim(),categoryId:r.categoryId,deliveryMinimum:r.deliveryMinimum,closedDays:r.closedDays.slice().sort(),closedDates:r.closedDates.slice().sort(),phone:r.phone,note:r.note,active:r.active};
 });
 for(const rows of [students,categories,restaurants])if(!unique(rows.map(x=>x.id)))return fail('資料識別碼重複');
 if(!unique(categories.map(c=>c.name.toLocaleLowerCase('zh-Hant'))))return fail('分類名稱重複');
 if(!unique(restaurants.map(r=>r.name.toLocaleLowerCase('zh-Hant'))))return fail('餐廳名稱重複，分店請加上分店名稱');
 return {version:1,students,categories,restaurants};
}
export function loadStore(storage:StorageLike):Store {const raw=storage.getItem(KEY);return raw===null?emptyStore():validateStore(JSON.parse(raw));}
export function saveStore(storage:StorageLike,store:Store):Store {const clean=validateStore(store);storage.setItem(KEY,JSON.stringify(clean));return clean;}
export function upsert<T extends {id:string}>(rows:T[],row:T):T[]{return rows.some(r=>r.id===row.id)?rows.map(r=>r.id===row.id?row:r):[...rows,row];}
export function newId():string {return globalThis.crypto.randomUUID();}
export function parseMinimum(raw:string):number|null {if(!raw.trim())return null;if(!/^\d+$/.test(raw.trim())||!Number.isSafeInteger(Number(raw)))return fail('外送門檻請輸入非負整數');return Number(raw);}
export function parseDates(raw:string):string[]{const dates=raw.split(/[\s,，]+/).filter(Boolean);if(!dates.every(validDate))return fail('臨時公休請輸入有效日期 YYYY-MM-DD');return [...new Set(dates)].sort();}
export function eligibleRestaurant(r:Restaurant,categories:Category[],date:string):boolean {if(!validDate(date))return false;return r.active&&categories.some(c=>c.id===r.categoryId&&c.active)&&!r.closedDays.includes(new Date(date+'T00:00:00Z').getUTCDay())&&!r.closedDates.includes(date);}

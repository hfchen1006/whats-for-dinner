import {type AppStore,validateAppStore} from './daily.ts';
export function encodeBackup(store:AppStore):string {return JSON.stringify(validateAppStore(store),null,2);}
export function decodeBackup(raw:string):AppStore {try{return validateAppStore(JSON.parse(raw));}catch{throw Error('備份檔案格式不正確或版本不支援，原有資料未變更。');}}

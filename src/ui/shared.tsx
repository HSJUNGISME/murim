import type {ReactNode} from 'react';
import {dateText,DAY,type selectPlayerView} from '../engine/game';
import type {Offer} from '../engine/actions';
export type View=ReturnType<typeof selectPlayerView>;
export type Act=(action:string,target?:string,amount?:number)=>void;
export type Tab='강호'|'인물'|'인연'|'무학'|'천하'|'기록'|'시스템';
export type Navigate=(tab:Tab)=>void;
export const rank=(n:number)=>['범인','삼류','이류','일류','절정','초절정','화경','현경','생사경'][n]??'무인';
export const money=(n:number)=>String(n/100)+'량';
export const moment=(n:number)=>dateText(n)+' '+Math.floor(n%DAY/60)+'시 '+n%60+'분';
export const duration=(n:number)=>n===0?'시간 소모 없음':n%DAY===0?n/DAY+'일':n%60===0?n/60+'시간':n+'분';
function detail(q:Offer){return [duration(q.minutes),q.fee?money(q.fee):'',q.detail].filter(Boolean).join(' · ')}
export function Action({q,act,amount,label}:{q:Offer;act:Act;amount?:number;label?:string}){
 return <button className="action-row" disabled={!!q.reason} onClick={()=>act(q.action,q.target,amount)}><span>{label??q.label}</span><small>{q.reason||detail(q)}</small></button>
}
export function Facts({values}:{values:[string,ReactNode][]}){
 return <dl className="facts">{values.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
}

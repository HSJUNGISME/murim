import {nextRandomWord} from './random';

export const starts={
 birth:{label:'성도의 출생 가정',place:'성도',ages:[0],money:0,skill:'보호자와 함께 성장'},
 commoner:{label:'성도의 약방 보조',place:'성도',ages:[16,17,18,19,20],money:20,skill:'의술 1'},
 aspirant:{label:'청성 입문 지망',place:'청성',ages:[16,17,18,19,20],money:15,skill:'무공 미습득'}
} as const;
export type Start=keyof typeof starts;
export function seedWord(seed:string){
 let h=2166136261;
 for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 return h>>>0||1;
}
export function initialChoices(seed:string){
 let word=seedWord(seed);
 const pick=<T,>(values:readonly T[])=>{word=nextRandomWord(word);return values[word%values.length]};
 const scenario=pick(['commoner','aspirant'] as const);
 const name=pick(['윤','백','서','한','이','강'])+pick(['지안','소운','연후','시온','도하','서율','우진','정원']);
 return {scenario,name,age:pick(starts[scenario].ages),insight:pick([3,4,5,6,7,8])};
}

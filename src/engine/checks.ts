import {nextRandomWord} from './random';
import type {State} from './game';
export type Outcome = 'critical_success'|'success'|'partial'|'failure'|'critical_failure';
export const classify=(m:number):Outcome=>m>=5?'critical_success':m>=0?'success':m>=-3?'partial':m>=-7?'failure':'critical_failure';
export function attackOutcome(die:number,ownAttribute:number,ownSkill:number,ownRealm:number,targetAttribute:number,targetSkill:number,targetRealm:number):Outcome|'impossible'{if(ownRealm-targetRealm<=-3)return 'impossible';return classify(die+ownAttribute+ownSkill+4*(ownRealm-targetRealm)-(11+targetAttribute+targetSkill))}

export function roll(s:State){s.rng=nextRandomWord(s.rng);return 1+(s.rng%20)}

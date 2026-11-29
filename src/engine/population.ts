import {initializePotentials} from './characterPotential';
import type {State} from './game';
import {profileFor} from './characters';
import {seedWord} from './creation';
import {initializeLifecycle} from './lifecycle';
export {isDynamicId} from './identity';
export function addPerson(s:State,id:string,name:string,age:number,location:State['player']['location'],sex:'male'|'female'|'unknown',contact:string,birthMinute?:number){
 if(s.npcs[id]||s.player.id===id)throw Error('중복 인물 ID');
 const profile=profileFor(s.seed,id,location,age<18?'가족의 돌봄 속에서 자신의 관심사를 찾는다':'생계와 가족의 일상을 함께 지킨다',age);
 profile.contact=contact;profile.values=['가족','자유','재산'];profile.shortGoal=age<18?'social':'wealth';profile.longGoal=age<18?'배움과 놀이에서 자기 길을 찾는다':'가족과 자신의 생계를 지킨다';
 if(age<13)for(const key of Object.keys(profile.attributes) as (keyof typeof profile.attributes)[])profile.attributes[key]=1+seedWord(s.seed+id+key)%3;
 const p:State['player']={id,name,age,sex,education:{reading:0,trade:0},location,alive:true,affiliation:'성도 주민',profession:age<6?'어린아이':age<18?'배우는 아이':'일꾼',goal:profile.longGoal,money:age<18?0:500,herbs:0,hp:100,insight:age<13?2:5,medicine:0,realm:0,qi:age<6?0:3,maxQi:age<6?0:3,martial:{},profile};
 s.npcs[id]=p;initializeLifecycle(s);initializePotentials(s,!s.characterRules.contextual);
 if(birthMinute!==undefined)s.characterDefinitions[id].birth={minute:birthMinute,provenance:'observed_birth'};
 if(s.autonomy)s.autonomy.schedules[id]={next:s.now+1440,task:null,serial:0,lastAction:'',goal:profile.shortGoal,cooldown:s.now,cycles:0};return p;
}

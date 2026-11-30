import {nextG3,processG3} from './g3';
import {nextStoryBoundary,reconcileStory} from './storyDirector';
import {practice} from './characterPotential';
import {reconcileCombats,nextCombat,processNPCCombats} from './combat';
import {processMortality} from './mortality';
import {controlled,personal} from './control';
import {nextFamily,processFamily} from './family';
import {processSocial} from './social';
import {nextBirthday,processLifecycle} from './lifecycle';
import {nextEncounter,processEncounters} from './encounters';
import {nextCampaign,expireCampaign,processCampaign} from './campaign';
import {nextAutonomy,processAutonomy} from './autonomy';
import type {State} from './game';
import {nextScheduled,processScheduled} from './events';
export const DAY=1440;
export function advance(s:State,minutes:number,training?:string,destination?:State['player']['location'],actor=controlled(s)){
 const target=s.now+minutes;
 while(s.now<target){const storyBoundary=nextStoryBoundary(s);const nextDay=(Math.floor(s.now/DAY)+1)*DAY;const scheduled=nextScheduled(s);const next=Math.min(target,nextDay,scheduled??Infinity,Math.max(s.now,nextAutonomy(s,actor.id)),nextCampaign(s),nextEncounter(s),nextBirthday(s),nextFamily(s),nextCombat(s),nextG3(s),nextStoryBoundary(s));s.now=next;
  if(training&&next===nextDay){practice(s,actor,training)}
  if(destination&&s.now===target)actor.location=destination;
  const before=personal(s).claims.length;expireCampaign(s,destination&&s.now<target?actor.id:undefined);processEncounters(s,destination&&s.now<target?actor.id:undefined);processSocial(s);const news=processScheduled(s,destination&&s.now<target?actor.id:undefined);processLifecycle(s);processAutonomy(s,actor.id,destination&&s.now<target?actor.id:undefined);processCampaign(s,destination&&s.now<target?actor.id:undefined);processEncounters(s,destination&&s.now<target?actor.id:undefined);
  processFamily(s);processLifecycle(s);processMortality(s);reconcileCombats(s);processNPCCombats(s);processG3(s);reconcileStory(s);
  if(!actor.alive||actor.hp<=0){if(actor===controlled(s))personal(s).activity=null;return}
  if(training&&actor===controlled(s)&&s.now===storyBoundary&&s.now<target){personal(s).activity={remaining:target-s.now,martial:training};return}
  if((news||personal(s).claims.length>before)&&actor===controlled(s)&&training&&s.stopOnNews&&s.now<target){personal(s).activity={remaining:target-s.now,martial:training};return}
 }
 if(actor.id!==s.playerCharacterId&&s.autonomy&&s.autonomy.schedules[actor.id].next<s.now)s.autonomy.schedules[actor.id].next=s.now+1440;
 if(actor===controlled(s))personal(s).activity=null;
}


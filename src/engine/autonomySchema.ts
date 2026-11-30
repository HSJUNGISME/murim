import {g3Ids} from './g3Schema';
import {isDynamicId} from './identity';
import {z} from 'zod';
import {motive,personIds,npcIds} from './characters';
const minute=z.number().int().nonnegative();
export const npcAction=z.enum(['character','bout','wuxia','social','work','rest','wait','talk','aid','gift','buy','learn','train','travel','explore','persuade','deceive','hostile','spar','threaten','breakthrough']);
const task=z.object({
 action:npcAction,target:z.string().optional(),amount:z.number().int().optional(),
 started:minute,at:minute,origin:z.enum(['chengdu','tang','qingcheng']),fee:minute,
});
export const autonomySchema=z.object({
 version:z.literal(1),completed:z.record(z.string(),minute).default({}),nextHookAt:minute.default(0),schedules:z.record(z.string(),z.object({
 next:minute,task:task.nullable(),serial:minute,lastAction:z.string(),lastTarget:z.string().optional(),
 goal:motive,cooldown:minute,cycles:minute
 })),decisions:minute,failures:minute
}).superRefine((a,ctx)=>{
 if(npcIds.some(id=>!a.schedules[id]))ctx.addIssue({code:'custom',message:'NPC 일정 목록 오류'});
 for(const [id,s] of Object.entries(a.schedules)){
  if(s.task?.action==='character'&&!['body','memory','compare','opportunity'].includes(s.task.target??''))ctx.addIssue({code:'custom',message:'자질 활동 일정 오류'});
  if(s.task&&s.task.action==='train'&&s.task.amount!==1)ctx.addIssue({code:'custom',message:'수련 일정 기간 오류'});
  if((!personIds.has(id)&&!g3Ids.includes(id as typeof g3Ids[number])&&!isDynamicId(id))||id==='player'||s.task&&(s.task.at<=s.task.started||s.task.at!==s.next))ctx.addIssue({code:'custom',message:'NPC 일정 참조 오류'});
 }
});

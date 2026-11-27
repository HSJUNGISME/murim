import {z} from 'zod';
const minute=z.number().int().nonnegative();
export const campaignSchema=z.object({
 version:z.literal(1),id:z.literal('sichuan_fracture'),started:minute,deadline:minute,
 phase:z.enum(['open','shipping','settled','fractured','cancelled']),
 balanceDue:z.number().int().nonnegative().default(50),pressure:z.number().int().min(0).max(2),progress:z.number().int().min(0).max(3),
 focus:z.string().nullable(),heard:z.array(z.string()),clues:z.record(z.string(),z.string()),
 attempts:z.array(z.enum(['mediate','supply','pledge'])),receipts:z.array(z.string()),
 runId:z.string().optional(),reportId:z.string().optional(),resultFact:z.string().optional(),
 method:z.enum(['mediate','supply','pledge','independent']).optional(),
 outcome:z.enum(['critical_success','success','partial','failure','critical_failure','refused']).optional(),
 dismissed:z.boolean().default(false),declined:z.boolean(),
}).strict().superRefine((c,ctx)=>{
 if(c.deadline<=c.started||[c.heard,c.attempts,c.receipts].some(a=>new Set(a).size!==a.length))ctx.addIssue({code:'custom',message:'캠페인 상태 오류'});
});

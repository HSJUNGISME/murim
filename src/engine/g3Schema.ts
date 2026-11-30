import {z} from 'zod';
export const g3Ids=['yu_jin','baek_seol','hong_mae','tang_munhyeok','yun_sobaek','jang_sebok'] as const;
const minute=z.number().int().nonnegative();
export const g3Schema=z.object({version:z.literal(1),started:minute,entry:z.string(),reservations:z.record(z.string(),minute).default({}),
 scene:z.object({id:z.string(),entry:z.string(),at:minute}).nullable(),
 scenes:z.array(z.object({id:z.string(),entry:z.string(),result:z.string(),choice:z.string()})),
 tournament:z.object({announced:minute,entry:z.string(),deadline:minute,phase:z.enum(['registration','matches','ended','cancelled']),registered:z.array(z.string()),matches:z.array(z.object({id:z.string(),actors:z.array(z.string()).length(2),at:minute,draw:z.string().optional(),combat:z.string().optional(),result:z.string().optional(),winner:z.string().optional(),status:z.enum(['pending','active','ended','cancelled'])})),result:z.string().optional()}).nullable(),
 rain:z.object({entry:z.string(),started:minute,deadline:minute,phase:z.enum(['open','closed']),need:minute,route:z.enum(['limited','surveyed']),knownBy:z.array(z.string()),inquiry:z.string().optional(),followup:z.string().optional(),
  contracts:z.array(z.object({id:z.string(),supplier:z.string(),receiver:z.string(),amount:minute.positive(),reserved:minute,at:minute,arrival:minute,fee:minute,condition:z.enum(['independent','restricted']),status:z.enum(['transit','received','failed']),fact:z.string(),receipt:z.string().optional(),allocated:minute})),
  attempts:z.array(z.string()),result:z.string().optional(),outcome:z.enum(['E01','E02','E03','E04','E05']).optional(),allocatedAtClose:minute.optional()
 }).nullable()
}).strict();

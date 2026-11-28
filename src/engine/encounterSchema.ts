import {z} from 'zod';
const minute=z.number().int().nonnegative();
const instanceSchema=z.object({
 owner:z.string().optional(),id:z.string(),template:z.string(),bindings:z.record(z.string(),z.string()),location:z.enum(['chengdu','tang','qingcheng']),
 started:minute,deadline:minute,sign:z.string(),source:z.string().optional(),status:z.enum(['active','resolved','failed','cancelled','expired']),
 progress:minute,clues:z.record(z.string(),z.string()),done:z.array(z.string()),attempts:z.array(z.string()),
 intent:z.string().nullable(),snoozedUntil:minute,hidden:z.boolean(),participation:z.enum(['offered','involved','declined','left']),
 result:z.string().optional(),outcome:z.enum(['critical_success','success','partial','failure','critical_failure','refused']).optional()
}).strict();
export const encounterStateSchema=z.object({dismissed:z.array(z.string()).default([]),deferred:z.record(z.string(),minute).default({}),focus:z.string().nullable(),instances:z.array(instanceSchema),episodes:z.array(instanceSchema).default([]),retired:z.array(z.string()).default([])}).strict();

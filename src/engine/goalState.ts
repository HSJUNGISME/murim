import {z} from 'zod';
export const ids=['realm','learning','practice','medicine','work','wealth','bonds','campaign'] as const;
export const goalId=z.enum(ids),minute=z.number().int().nonnegative();
export const goalsSchema=z.object({active:z.object({id:goalId,started:minute,baseline:minute}).nullable(),records:z.array(z.object({id:goalId,started:minute,ended:minute,status:z.enum(['completed','abandoned']),factId:z.string()}))}).strict();
export const initialGoals=()=>({active:null,records:[]});

import {z} from 'zod';
const minute=z.number().int().nonnegative();
export const dialogueSchema=z.object({version:z.literal(1),session:z.object({id:z.string(),speaker:z.string(),location:z.enum(['chengdu','tang','qingcheng']),openedAt:minute,topic:z.string().nullable(),node:z.string().nullable(),speech:z.string(),result:z.string(),closed:z.string().nullable()}).nullable(),receipts:z.array(z.object({actor:z.string(),speaker:z.string(),topic:z.string(),choice:z.string(),at:minute,factId:z.string()})),encounters:z.record(z.string(),minute)}).strict();
export const initialDialogue=()=>({version:1 as const,session:null,receipts:[],encounters:{}});

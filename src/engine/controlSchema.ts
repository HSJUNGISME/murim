import {z} from 'zod';
import {goalsSchema} from './goalState';
const minute=z.number().int().nonnegative();
export const activitySchema=z.object({remaining:minute.positive(),martial:z.string(),action:z.enum(['work','rest']).optional()});
export const personalSchema=z.object({claims:z.array(z.object({factId:z.string(),at:minute,text:z.string(),source:z.string()})),goals:goalsSchema,activity:activitySchema.nullable(),seen:z.record(z.string(),z.object({affiliation:z.string(),location:z.enum(['chengdu','tang','qingcheng']).optional(),at:minute})),newsSummary:z.array(z.string()),lastResult:z.string()});
export const mortalitySchema=z.object({checked:z.record(z.string(),minute),records:z.array(z.object({person:z.string(),at:minute,source:z.string().optional(),cause:z.string(),worldFacts:z.array(z.string()),knownFacts:z.array(z.string())})),estates:z.array(z.object({id:z.string(),person:z.string(),at:minute,allocations:z.array(z.object({to:z.string(),money:minute,herbs:minute,receipt:z.string().optional()})),plannedAt:minute.optional()})),successions:z.array(z.object({from:z.string(),to:z.string(),at:minute,factId:z.string()})),reactions:z.array(z.string()),ended:z.boolean()});
export const initialMortality=()=>({checked:{},records:[],estates:[],successions:[],reactions:[],ended:false});

import {z} from 'zod';
import {personIds} from './characters';
const key=z.string().regex(/^[a-z][a-z0-9_]*$/),minute=z.number().int().nonnegative();
const hub=z.enum(['chengdu','qingcheng','tang']);
const personId=z.string().refine(id=>personIds.has(id));
export const roleRule = z.object({
  name:key,idle:z.boolean().default(false),hook:z.enum(['obligation','apprentice','exile','loss']).optional(),excludePlayer:z.boolean().default(false),person: personId.optional(), affiliation: z.string().optional(),
  nearby: z.boolean().default(false), minHP: minute.default(1), minTrust: minute.default(0), trustToward:key.optional(),
  location: hub.optional(), atRole: key.optional(), remembers: z.string().min(1).optional(),
  knows: key.optional(),sharedWith:key.optional(),sharedKind:key.optional(),receivedFrom:key.optional(),maxHerbs:minute.optional(), minHerbs: minute.default(0)
}).strict();

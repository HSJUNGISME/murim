import {z} from 'zod';
const minute=z.number().int().nonnegative(),score=z.number().int().min(0).max(100);
export const relationType=z.enum(['acquaintance','friend','colleague','rival','enemy','mentor','disciple','lover','spouse','parent','child','sibling','guardian']);
export const feelingSchema=z.object({affection:score.default(0),respect:score.default(0),liking:score.default(0),fear:score.default(0),resentment:score.default(0),types:z.array(relationType).default([]),sources:z.array(z.string()).default([]),lastAt:minute.default(0)});
export const obligationSchema=z.object({id:z.string(),from:z.string(),to:z.string(),cause:z.string(),at:minute,kind:z.enum(['gratitude','promise','grudge']),resource:z.enum(['money','herbs']).optional(),amount:minute,deadline:minute.optional(),knownBy:z.array(z.string()),status:z.enum(['open','fulfilled','disputed','declined','forgiven']),resolution:z.string().optional()});
export const socialSchema=z.object({version:z.literal(1),initialized:z.boolean().default(false),edges:z.record(z.string(),feelingSchema),receipts:z.array(z.string()),obligations:z.array(obligationSchema)});
export const initialSocial=()=>({version:1 as const,initialized:false,edges:{},receipts:[],obligations:[]});

import {z} from 'zod';
const minute=z.number().int().nonnegative(),score=z.number().int().min(0).max(100);
export const relationType=z.enum(['acquaintance','friend','colleague','rival','enemy','mentor','disciple','lover','spouse','parent','child','sibling','guardian','bereaved']);
export const feelingSchema=z.object({affection:score.default(0),respect:score.default(0),liking:score.default(0),fear:score.default(0),resentment:score.default(0),types:z.array(relationType).default([]),sources:z.array(z.string()).default([]),lastAt:minute.default(0)});
export const obligationSchema=z.object({id:z.string(),from:z.string(),to:z.string(),cause:z.string(),at:minute,kind:z.enum(['gratitude','promise','grudge']),resource:z.enum(['money','herbs']).optional(),amount:minute,deadline:minute.optional(),knownBy:z.array(z.string()),status:z.enum(['open','fulfilled','disputed','declined','forgiven']),resolution:z.string().optional()});
export const proposalSchema=z.object({id:z.string(),from:z.string(),to:z.string(),kind:z.enum(['friend','mentor','lover','spouse','family']),at:minute,expires:minute,status:z.enum(['pending','accepted','conditional','refused','cancelled','expired']),factId:z.string(),reason:z.string(),closedAt:minute.optional()});
export const socialSchema=z.object({version:z.literal(1),initialized:z.boolean().default(false),edges:z.record(z.string(),feelingSchema),receipts:z.array(z.string()),obligations:z.array(obligationSchema),proposals:z.array(proposalSchema).default([]),boundaries:z.record(z.string(),z.string()).default({}),sceneReceipts:z.array(z.string()).default([])});
export const initialSocial=()=>({version:1 as const,initialized:false,edges:{},receipts:[],obligations:[],proposals:[],boundaries:{},sceneReceipts:[]});

export const socialFee=(target?:string)=>['educate','protect'].includes(target?.split(':')[0]??'')?50:target?.startsWith('household:')?100:0;

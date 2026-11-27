import {z} from 'zod';
import raw from '../data/campaign.json';
import {personIds} from './characters';
const key=z.string().regex(/^[a-z][a-z0-9_]*$/);
const person=key.refine(id=>personIds.has(id));
const node=z.object({id:key,title:z.string(),type:z.enum(['free','dialogue','encounter','challenge','conflict','long_activity']),person:person.optional(),text:z.string()}).strict();
const choice=z.object({id:key,label:z.string(),intent:z.string(),approach:z.string(),
 kind:z.enum(['discover','dialogue','plan','resolve','decline','leave','wait','review','report','continue','inquire']),
 cost:z.number().int().nonnegative().default(0),minutes:z.number().int().nonnegative(),node:key.optional(),next:key.optional(),person:person.optional(),clue:key.optional(),requires:z.array(key).default([]),
 requestOpen:z.boolean().default(false),knownKind:key.optional(),method:z.enum(['mediate','supply','pledge']).optional(),action:z.enum(['persuade','gift']).optional(),risk:z.string().optional(),effect:z.string().optional()
}).strict();
const schema=z.object({id:z.literal('sichuan_fracture'),title:z.string(),status:z.literal('DRAFT'),settlementCost:z.number().int().positive(),duration:z.number().int().positive(),warnings:z.array(z.number().int().positive()),
 fronts:z.array(z.object({id:key,parent:key.optional(),scope:z.enum(['world','region','person','personal']),title:z.string(),simulation:z.enum(['PLANNED','IMPLEMENTED'])}).strict()),
 nodes:z.array(node),choices:z.array(choice),outcomes:z.record(z.string(),z.string())
}).strict().superRefine((d,ctx)=>{
 const error=()=>ctx.addIssue({code:'custom',message:'캠페인 원고 참조 오류'});
 for(const rows of [d.nodes,d.choices,d.fronts])if(new Set(rows.map(x=>x.id)).size!==rows.length)error();
 const ns=new Set(d.nodes.map(n=>n.id)),fs=new Set(d.fronts.map(f=>f.id));
 if(d.fronts.some(f=>f.parent&&!fs.has(f.parent))||d.choices.some(c=>[c.node,c.next,...c.requires].some(n=>n&&!ns.has(n))||c.kind==='resolve'&&!c.method))error();
 if(d.warnings.some((t,i)=>t>=d.duration||(i>0&&t<=d.warnings[i-1])))error();
 if(d.choices.some(c=>c.method==='pledge'&&c.cost<=0))error();
 for(const outcome of ['critical_success','success','partial','failure','critical_failure','supply','pledge','refused','expired','independent','fractured','cancelled'])if(!d.outcomes[outcome])error();
});
export const validateCampaignContent=(value:unknown)=>schema.parse(value);
export const campaignContent=validateCampaignContent(raw);
export type CampaignChoice=z.infer<typeof choice>;

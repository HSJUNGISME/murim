import {z} from 'zod';
import raw from '../data/character_voices.json';
const voice=z.object({first:z.string().min(1),conflict:z.string().min(1),hurt:z.string().min(1),busy:z.string().min(1),helped:z.string().min(1),reunion:z.string().min(1),return:z.string().min(1)}).strict();
const fixedIds=z.enum(['tang_soyeon','jin_mugyeol','qing_mu','seo_yeon','han_seok']);
export const characterVoices:Record<string,z.infer<typeof voice>|undefined>=z.record(fixedIds,voice).parse(raw);
export type GreetingSituation=keyof z.infer<typeof voice>;

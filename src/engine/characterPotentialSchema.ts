import {z} from 'zod';
import raw from '../data/character_traits.json';
import {traits} from './characters';
const int=z.number().int().safe().nonnegative();
export const attributeIds=['strength','insight','agility','perception','strategy','speech','will'] as const;
export type Attribute=typeof attributeIds[number];
export const attributeNames:Record<Attribute,string>={strength:'근골',insight:'오성',agility:'민첩',perception:'감각',strategy:'지략',speech:'화술',will:'정신'};
export const aptitudeIds=['sword','blade','fist','movement','internal','medicine','strategy','trade','literature','perception','social'] as const;
export type Aptitude=typeof aptitudeIds[number];
export const aptitudeNames:Record<Aptitude,string>={sword:'검',blade:'도',fist:'권장',movement:'신법',internal:'심법',medicine:'의술',strategy:'책략',trade:'상업',literature:'문학',perception:'감각',social:'사교'};
export const extraTraits=z.array(z.object({id:z.string(),name:z.string(),type:z.enum(['constitution','temperament','martial']),innate:z.boolean(),description:z.string(),action:z.enum(['work','rest','train','spar','persuade','deceive']),effect:z.enum(['fatigue','health','practice','money','utility']),amount:z.number().int(),rarity:z.enum(['C','U']),acquisition:z.enum(['initial','initial_or_sustained_work']),revealAfter:int.positive(),incompatible:z.array(z.string()),socialPenalty:z.number().int().optional(),checkBonus:z.number().int().optional()})).parse(raw);
export const extraIds=new Set(extraTraits.map(t=>t.id));
const traitId=z.string().refine(id=>extraIds.has(id)||traits.some(t=>t.id===id));
export const specialIds=['none','fat_blocked','fat_heaven_body','fat_regression','fat_possession','fat_reincarnation'] as const;
export type Special=typeof specialIds[number];
export const specialNames:Record<Special,string>={none:'없음',fat_blocked:'절맥',fat_heaven_body:'천무지체',fat_regression:'회귀',fat_possession:'빙의',fat_reincarnation:'환생'};
export const backgroundIds=['ordinary','regressor','possessed','reincarnated'] as const;
export const backgroundNames={ordinary:'일반인',regressor:'회귀자',possessed:'빙의자',reincarnated:'환생자'};
export const backgroundTraits={ordinary:null,regressor:'mar_matchup',possessed:'tem_flexible',reincarnated:'tem_curious'} as const;
export const origins={alley:'성도 골목',medicine:'성도 약방 주변',mountain:'청성 산기슭'} as const;
export const upbringings={livelihood:'생업을 곁에서 배움',reading:'읽기와 문답',outdoors:'산길과 바깥일'} as const;
export const settingsSchema=z.object({generation:z.enum(['random','custom']).default('custom'),fate:z.enum(['ordinary','blessed','chaos']).default('ordinary'),difficulty:z.enum(['easy','normal','hard']).default('normal'),saveMode:z.enum(['normal','iron']).default('normal'),contextual:z.boolean().default(false)});
export const creationOptionsSchema=settingsSchema.omit({contextual:true}).extend({origin:z.enum(['alley','medicine','mountain']).optional(),upbringing:z.enum(['livelihood','reading','outdoors']).optional(),attributes:z.partialRecord(z.enum(attributeIds),z.number().int().min(1).max(10)).optional(),special:z.enum(specialIds).optional(),background:z.enum(backgroundIds).optional()}).strict();
export type CreationOptions=z.input<typeof creationOptionsSchema>;
const discovery=z.object({id:z.string(),factId:z.string(),at:int});
export const potentialSchema=z.object({version:z.literal(1),provenance:z.enum(['generated','legacy_neutral']),
 origin:z.string(),upbringing:z.string(),experiences:z.array(z.object({text:z.string(),at:z.number().int(),source:z.enum(['authored_background','experienced']),factId:z.string().optional()})),preferences:z.array(z.enum(['reading','practice','company','livelihood'])),
 aptitudes:z.record(z.enum(aptitudeIds),z.number().int().min(1).max(5)),identity:z.object({desire:z.enum(['wealth','study','aid','social','travel','survival']),fear:z.enum(['autonomy','harm','dishonor','poverty','teaching','isolation']),need:z.enum(['agency','rest','company','security','learning']),contradiction:z.enum(['duty_freedom','pride_learning','care_livelihood','safety_curiosity'])}).optional(),traits:z.array(z.object({id:traitId,active:z.boolean(),acquiredAt:int,source:z.string().optional()})),
 discoveries:z.array(discovery),evidence:z.record(z.string(),int),progress:z.record(z.string(),int),changes:z.array(z.object({factId:z.string(),at:int,text:z.string()})),
 background:z.enum(backgroundIds).default('ordinary'),backgroundApplied:z.boolean().default(false),fate:z.enum(['ordinary','blessed','chaos']),special:z.enum(specialIds),specialKnown:z.boolean(),resolved:z.array(z.string()),
 previous:z.object({kind:z.enum(['fat_regression','fat_possession','fat_reincarnation']),source:z.literal('authored_limited_memory_v1'),text:z.string(),bodyAdapted:z.boolean()}).optional()
}).strict();
export type Potential=z.infer<typeof potentialSchema>;

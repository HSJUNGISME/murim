import {z} from 'zod';
const minute=z.number().int().nonnegative();
export const storyRoutes=['medicine','martial','wander','declined'] as const;
export const storyStateSchema=z.object({
 version:z.literal(1),chapter:z.enum(['sichuan_01','sichuan_02']),owner:z.string(),enteredAt:minute,anchor:minute,
 phase:z.enum(['prologue','story','development','conclusion','aftermath']),
 window:z.number().int().min(0).max(6),
 entry:z.string(),choices:z.array(z.object({beat:z.enum(['prologue','window:0','window:1','window:2','window:3','window:4','window:5','window:6']),choice:z.enum([...storyRoutes,'development']),factId:z.string()})),
 conclusion:z.string().optional(),
 history:z.array(z.object({chapter:z.enum(['sichuan_01','sichuan_02']),entry:z.string(),conclusion:z.string(),at:minute})).optional()
}).strict();
export type StoryState=z.infer<typeof storyStateSchema>;

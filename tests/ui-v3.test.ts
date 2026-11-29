import {it,expect} from 'vitest';
import {createGame,selectPlayerView,dispatch} from '../src/engine/game';
import {recordWorldFact,informPlayer} from '../src/engine/effects';
it('UV3-01 공개 인물/기록 연결은 인지 범위·실제 ID만 사용하며 반복 조회는 무효과',()=>{
 const s=createGame('v3-projection','commoner','관찰자',18,5),v=selectPlayerView(s);
 const visible=new Set([v.selfId,...v.people.map(p=>p.id),...v.relationships.map(p=>p.id),...v.family.map(p=>p.personId)]);
 const hidden=Object.keys(s.npcs).find(id=>!visible.has(id))!;expect(hidden).toBeTruthy();
 const f=recordWorldFact(s,{kind:'note',text:'이름 모를 먼 곳의 물건이 이동했다.',actorIds:[hidden]});informPlayer(s,f.id,f.text);
 const before=structuredClone(s),view=selectPlayerView(s);expect(view.chronicle.find(c=>c.id===f.id)!.actors).toEqual([]);expect(view.selfId).toBe(s.playerCharacterId);
 for(const p of view.people){expect(p).not.toHaveProperty('profile');expect(p).not.toHaveProperty('goal');expect(p).not.toHaveProperty('qi');expect(p).not.toHaveProperty('money')}
 selectPlayerView(s);expect(s).toEqual(before);
});
it('UV3-02 공방의 선택 안내·기록은 자기 초식과 공개 판정만, NPC 확정 의도 비노출',()=>{
 const s=createGame('v3-combat','commoner','관찰자',18,5);s.player.martial.fist=7;
 const result=dispatch(s,{id:'v3-bout',expectedRevision:0,action:'bout',target:'spar:han_seok'});expect(result.ok).toBe(true);if(!result.ok)return;
 const before=structuredClone(result.state),v=selectPlayerView(result.state),c=v.combat!;expect(c.opponentId).toBe('han_seok');expect(c.options.every(q=>q.name&&q.description&&q.range.length===2)).toBe(true);expect(c).not.toHaveProperty('committed');expect(c).not.toHaveProperty('publicModifiers');expect(c).not.toHaveProperty('postures');selectPlayerView(result.state);expect(result.state).toEqual(before);
});

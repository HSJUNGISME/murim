import {it,expect} from 'vitest';
import {createGame,dispatch,migrateState,selectPlayerView,type State} from '../src/engine/game';
import {relationship,changeFeeling,observeRelationship,performSocial} from '../src/engine/social';
import {recordWorldFact,learnFact} from '../src/engine/effects';
const fresh=()=>createGame('social','commoner','운',18,5);
const act=(s:State,target:string)=>{const r=dispatch(s,{id:'bond-'+s.revision,expectedRevision:s.revision,action:'social',target});if(!r.ok)throw Error(r.error);return r.state};
it('B21-01 기존 trust의 단일 원본·방향성6축·다른 축 중립 이관',()=>{
 const s=fresh();s.relations.han_seok=61;s.eventSystem.bonds['han_seok>tang_soyeon']=42;const raw=JSON.parse(JSON.stringify(s));delete raw.social;const loaded=migrateState(raw);
 expect(relationship(loaded,'han_seok','player').trust).toBe(61);expect(relationship(loaded,'han_seok','tang_soyeon').trust).toBe(42);expect(relationship(loaded,'han_seok','player').affection).toBe(0);
 changeFeeling(loaded,'han_seok','player',{respect:20,resentment:25,trust:2});expect(loaded.relations.han_seok).toBe(63);expect(relationship(loaded,'player','han_seok').respect).toBe(0);expect(relationship(loaded,'han_seok','player').resentment).toBe(25);
});
it('B21-02 실제 인지 후 변화·동일 fact 중복 방지·반복 선물 감소',()=>{
 const s=fresh();const f=recordWorldFact(s,{kind:'gift',text:'약초를 받았다',actorIds:['player','han_seok']});expect(relationship(s,'han_seok','player').liking).toBe(0);learnFact(s,'han_seok',f.id,f.text);const before=structuredClone(s.social);observeRelationship(s,'han_seok',f.id);expect(s.social).toEqual(before);
 const second=recordWorldFact(s,{kind:'gift',text:'또 받았다',actorIds:['player','han_seok']});learnFact(s,'han_seok',second.id,second.text);expect(relationship(s,'han_seok','player').liking).toBe(2);expect(s.social.obligations.filter(o=>o.kind==='gratitude')).toHaveLength(1);
});
it('B21-03 약속·실제 지급·해소와 감정 분리·중복 지급 거부·저장',()=>{
 let s=act(fresh(),'promise:han_seok');const o=s.social.obligations[0],cash=s.player.money;s=act(s,'repay:'+o.id);expect(s.player.money).toBe(cash-100);expect(s.npcs.han_seok.money).toBe(600);expect(s.social.obligations[0].status).toBe('fulfilled');expect(dispatch(s,{id:'twice',expectedRevision:s.revision,action:'social',target:'repay:'+o.id}).ok).toBe(false);expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
it('B21-04 미인지 상대방 감정/은원 UI 비노출·비무 성격 반응 차이',()=>{
 const a=fresh();a.npcs.han_seok.profile!.personality.pride=90;a.npcs.tang_soyeon.profile!.personality.pride=20;const f=recordWorldFact(a,{kind:'spar',text:'비무',actorIds:['han_seok','tang_soyeon'],outcome:'success'});learnFact(a,'han_seok',f.id,f.text);learnFact(a,'tang_soyeon',f.id,f.text);expect(relationship(a,'han_seok','tang_soyeon').resentment).toBeGreaterThan(0);expect(relationship(a,'tang_soyeon','han_seok').resentment).toBe(0);const view=JSON.stringify(selectPlayerView(a));expect(view).not.toContain('resentment');expect(selectPlayerView(a).obligations).toHaveLength(0);
});
it('B21-05 성공한 기만은 상대에게 교환 경험만 알려지고 숨은 거짓에 원한을 만들지 않는다',()=>{
 let checked=false;for(let i=0;i<40;i++){const s=createGame('deceit-'+i,'commoner','운',18,8);const r=dispatch(s,{id:'deceive',expectedRevision:0,action:'deceive',target:'han_seok'});if(!r.ok)throw Error(r.error);const f=r.state.facts.find(f=>f.kind==='deceive');if(!['success','critical_success'].includes(f?.outcome??''))continue;expect(r.state.eventSystem.knowledge.some(k=>k.owner==='han_seok'&&k.factId===f!.id)).toBe(false);expect(r.state.eventSystem.knowledge.some(k=>k.owner==='han_seok'&&r.state.facts.some(f=>f.id===k.factId&&f.kind==='exchange'))).toBe(true);expect(relationship(r.state,'han_seok','player').resentment).toBe(0);checked=true;break}expect(checked).toBe(true);
});

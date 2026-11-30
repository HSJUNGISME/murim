import type {FolioProject} from '../engine/folio';
import {useEffect,useState,type ReactNode} from 'react';
import {GameShell} from './GameShell';
import {NarrativeWorkspace} from './NarrativeWorkspace';
import {CharacterWorkspace,RelationshipWorkspace} from './PeopleWorkspace';
import {MartialWorkspace,type MartialSection} from './MartialWorkspace';
import {ContextPanel,WorldWorkspace} from './WorldWorkspace';
import {ChronicleWorkspace} from './ChronicleWorkspace';
import {type View,type Act,type Tab} from './shared';
export type {View,Act,Tab} from './shared';
/** Routes keep browsing context, never a second copy of the world or pending command. */
export function Play({v,act,save,newLife,folioProject}:{folioProject:FolioProject;v:View;act:Act;save:ReactNode;newLife:()=>void}){
 const [tab,setTab]=useState<Tab>('강호'),[personId,setPerson]=useState(v.selfId),[interactId,setInteract]=useState(''),[artId,setArt]=useState(''),[martialSection,setMartialSection]=useState<MartialSection>('도감'),[days,setDays]=useState(7),[card,setCard]=useState(''),[recordSection,setRecordSection]=useState('전체');
 const person=(id:string)=>{setPerson(id);setTab('인물')};const art=(id:string)=>{setArt(id);setMartialSection(v.martial.created.some(c=>c.id===id)?'창안·전승':'도감');setTab('무학')};
 const perform:Act=(action,target,amount)=>{if(tab==='인물'||tab==='인연'||['talk','dialogue','bout','exchange','campaign','encounter','director','story','succeed','life_end','resume','cancel','travel','visit'].includes(action))setTab('강호');act(action,target,amount)};
 useEffect(()=>{setPerson(v.selfId);setInteract('');setArt('');setCard('')},[v.selfId]);
 useEffect(()=>{setCard('')},[v.combat?.id,v.combat?.round]);
 useEffect(()=>{if(v.story.mode==='story'||v.story.mode==='conclusion')setTab('강호')},[v.story.mode]);
 const context=(close:()=>void)=><ContextPanel v={v} person={id=>{close();person(id)}} go={t=>{close();setTab(t)}} act={(a,t,n)=>{close();perform(a,t,n)}}/>;
 return <GameShell v={v} tab={tab} go={setTab} self={()=>person(v.selfId)} context={context}>
 {tab==='강호'&&<NarrativeWorkspace goFolio={()=>{setRecordSection('견문첩');setTab('기록')}} newLife={newLife} v={v} act={perform} go={setTab} person={person} interactId={interactId} remember={setInteract} card={card} setCard={setCard}/>}
 {tab==='인물'&&<CharacterWorkspace v={v} id={personId} select={setPerson} act={perform} go={setTab} person={person} art={art}/>}
 {tab==='인연'&&<RelationshipWorkspace v={v} id={personId===v.selfId?'':personId} select={setPerson} act={perform} go={setTab} person={person} art={art}/>}
 {tab==='무학'&&<MartialWorkspace v={v} act={perform} id={artId} select={setArt} section={martialSection} setSection={setMartialSection} days={days} setDays={setDays} person={person}/>}
 {tab==='천하'&&<WorldWorkspace v={v} act={perform} person={person}/>}
 {tab==='기록'&&<ChronicleWorkspace scope={recordSection} setScope={setRecordSection} v={v} person={person} act={perform} folioProject={folioProject}/>}
 {tab==='시스템'&&<div className="system-workspace">{save}</div>}
 </GameShell>;
}

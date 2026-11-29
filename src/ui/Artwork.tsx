import {useState} from 'react';
/** Absent and failed illustrations leave the text and choices available. */
export function Artwork({art,variant='scene',decorative=false,priority=false}:{art:{id:string;path:string;alt:string}|null;variant?:'portrait'|'character'|'location'|'scene'|'key_visual'|'martial_card';decorative?:boolean;priority?:boolean}){
 const [failed,setFailed]=useState(''),[loaded,setLoaded]=useState('');
 return art&&failed!==art.path?<figure className={'artwork '+variant+'-artwork'} aria-busy={loaded!==art.path}><img key={art.path} data-asset={art.id} src={art.path} alt={decorative?'':art.alt} loading={priority||variant==='portrait'||variant==='character'?'eager':'lazy'} decoding="async" style={{visibility:loaded===art.path?'visible':'hidden'}} onLoad={()=>setLoaded(art.path)} onError={()=>setFailed(art.path)}/></figure>:null;
}

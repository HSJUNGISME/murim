import {useState} from 'react';
/** Absent and failed illustrations leave the text and choices available. */
export function Artwork({art,variant='scene',decorative=false}:{art:{id:string;path:string;alt:string}|null;variant?:'portrait'|'character'|'location'|'scene'|'key_visual'|'martial_card';decorative?:boolean}){
 const [failed,setFailed]=useState('');
 return art&&failed!==art.path?<figure className={'artwork '+variant+'-artwork'}><img key={art.path} data-asset={art.id} src={art.path} alt={decorative?'':art.alt} loading="lazy" decoding="async" onError={()=>setFailed(art.path)}/></figure>:null;
}

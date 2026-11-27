import {useState} from 'react';
/** Absent and failed illustrations leave the text and choices available. */
export function Artwork({art}:{art:{id:string;path:string;alt:string}|null}){
 const [failed,setFailed]=useState('');
 return art&&failed!==art.path?<figure className="scene-artwork"><img key={art.path} src={art.path} alt={art.alt} loading="lazy" decoding="async" onError={()=>setFailed(art.path)}/></figure>:null;
}

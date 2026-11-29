import {useId} from 'react';
import {routes} from '../engine/actions';

type Hub='chengdu'|'tang'|'qingcheng';
const places:Record<Hub,{x:number;y:number;name:string}>={
 chengdu:{x:321,y:179,name:'성도'},qingcheng:{x:120,y:95,name:'청성'},tang:{x:229,y:265,name:'당가'}
};
// Trace equal elevations on a shared height field so adjacent hills join at saddles.
function elevation(x:number,y:number){
 const u=x+12*Math.sin(y/36)+6*Math.sin((x+y)/23);
 const v=y+10*Math.sin(x/45)+3*Math.cos((x-y)/14);
 const ridge=(cx:number,cy:number,rx:number,ry:number)=>
   Math.exp(-(((u-cx)/rx)**2+((v-cy)/ry)**2));
 return 1.55*ridge(35,25,92,138)+.95*ridge(132,39,83,66)
   +1.18*ridge(68,308,81,156)+.96*ridge(500,38,88,90)+.83*ridge(468,330,111,70);
}
function contourLines(){
 const spacing=8, columns=64,rows=41;
 const heights=Array.from({length:rows},(_,y)=>
   Array.from({length:columns},(_,x)=>elevation(x*spacing,y*spacing)));
 const lines:string[]=[];
 for(let level=.14;level<2;level+=.065){
  const segments:string[]=[];
  for(let y=0;y<rows-1;y++)for(let x=0;x<columns-1;x++){
   const h=[heights[y][x],heights[y][x+1],heights[y+1][x+1],heights[y+1][x]];
   const dx=[0,1,1,0],dy=[0,0,1,1],crossings:string[]=[];
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    if((h[i]>=level)===(h[j]>=level))continue;
    const t=(level-h[i])/(h[j]-h[i]);
    crossings.push(((x+dx[i]+t*(dx[j]-dx[i]))*spacing).toFixed(1)+','+
      ((y+dy[i]+t*(dy[j]-dy[i]))*spacing).toFixed(1));
   }
   for(let i=1;i<crossings.length;i+=2)segments.push('M'+crossings[i-1]+'L'+crossings[i]);
  }
  lines.push(segments.join(' '));
 }
 return lines;
}
const lines=contourLines();
const river='M206 -12 Q179 43 219 56 T249 109 Q237 145 285 148 T334 208 Q319 240 365 249 T397 320';
const trails:Record<string,string>={qingcheng:'M321 179 Q295 158 267 163 T214 141 Q196 130 176 130 T120 95',tang:'M321 179 Q303 206 282 210 T247 240 L229 265'};
export function Atlas({current,compact=false,selected,select}:{current:Hub;compact?:boolean;selected?:Hub;select?:(id:Hub)=>void}){
 const titleId=useId();
 return <svg className={'atlas'+(compact?' compact':'')} viewBox="0 0 500 320" role="img" aria-labelledby={titleId}>
  <title id={titleId}>사천 거점도. 현재 {places[current].name}. 성도에서 청성, 당가로 이어지는 길.</title>
  <rect width="500" height="320" className="land"/>
  <g className="grid">{[80,160,240,320,400,480].map(x=><path key={x} d={`M${x} 0v320`}/>)}{[80,160,240].map(y=><path key={y} d={`M0 ${y}h500`}/>)}</g>
  <g className="contours">{lines.map((d,i)=><path key={i} d={d}/>)}</g>
  <path className="riverbank" d={river}/><path className="river" d={river}/>
  <g className="trails">{routes.map(r=><path key={r.ends[1]} d={trails[r.ends[1]]}/>)}</g>
  <g className="carto-type"><text x="54" y="198" transform="rotate(-22 54 198)">산 지</text><text x="368" y="122">성도 분지</text></g>
  {(Object.keys(places) as Hub[]).map(id=>{const p=places[id];return <g key={id} transform={`translate(${p.x} ${p.y})`} className={'site'+(id===current?' active':'')+(id===selected?' selected':'')} role={select?'button':undefined} aria-label={select?p.name+' 거점 살펴보기':undefined} aria-pressed={select?selected===id:undefined} tabIndex={select?0:undefined} onClick={()=>select?.(id)} onKeyDown={e=>{if(select&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(id)}}}>
   {id===current&&<circle r="12" className="halo"/>}<circle r="5"/><text x="13" y="-9">{p.name}</text></g>})}
  <g className="compass" transform="translate(463 41)"><path d="M0 -12L4 5L0 2L-4 5Z"/><text y="-16" textAnchor="middle">북</text></g>
 </svg>;
}

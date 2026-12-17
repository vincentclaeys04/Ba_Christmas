"use client";
import {useState,useEffect} from "react";
const shuf=<T,>(a:T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
// Nordic-cross flags look alike on purpose, so there is room for doubt. Stripe flags are kept for older questions.
const CR:Record<string,{bg:string;cs:[string,number][]}>={SE:{bg:"#006AA7",cs:[["#FECC02",12]]},FI:{bg:"#FFFFFF",cs:[["#003580",12]]},DK:{bg:"#C8102E",cs:[["#FFFFFF",12]]},NO:{bg:"#BA0C2F",cs:[["#FFFFFF",16],["#00205B",8]]},IS:{bg:"#02529C",cs:[["#FFFFFF",16],["#DC1E35",8]]},FO:{bg:"#FFFFFF",cs:[["#005EB8",16],["#EF303E",8]]}};
const ST:Record<string,[string,string[]]>={FR:["v",["#0055A4","#FFFFFF","#EF4135"]],IT:["v",["#009246","#FFFFFF","#CE2B37"]],IE:["v",["#169B62","#FFFFFF","#FF883E"]],BE:["v",["#000000","#FFD90C","#EF3340"]],DE:["h",["#000000","#DD0000","#FFCE00"]],NL:["h",["#AE1C28","#FFFFFF","#21468B"]]};
// pieces that look identical share a signature, so any visually correct flag counts as solved
const sig=(f:string,i:number)=>{if(CR[f])return(Math.floor(i/3)===1?"m":"e")+(i%3);const [d,c]=ST[f]||ST.IT;return c[d==="v"?i%3:Math.floor(i/3)]};
function Shapes({f}:{f:string}){
 if(CR[f]){const {bg,cs}=CR[f];return <><rect width="90" height="60" fill={bg}/>{cs.map(([c,w],i)=><g key={i}><rect x={31-w/2} y="0" width={w} height="60" fill={c}/><rect x="0" y={30-w/2} width="90" height={w} fill={c}/></g>)}</>}
 const [d,c]=ST[f]||ST.IT;return <>{c.map((col,i)=>d==="v"?<rect key={i} x={i*30} y={0} width={30} height={60} fill={col}/>:<rect key={i} x={0} y={i*20} width={90} height={20} fill={col}/>)}</>}
// Flags available for the puzzle question (shown as a dropdown in the question editor)
export const FLAG_NAMES:Record<string,string>={NO:"Norway",IS:"Iceland",SE:"Sweden",DK:"Denmark",FI:"Finland",FO:"Faroe Islands",FR:"France",IT:"Italy",IE:"Ireland",BE:"Belgium",DE:"Germany",NL:"Netherlands"};
export function FlagPreview({f}:{f:string}){return <svg viewBox="0 0 90 60" width="90" style={{verticalAlign:"middle",border:"1px solid #BFE0F5"}}><Shapes f={f}/></svg>}
function Tile({f,t}:{f:string;t:number}){return <svg viewBox={`${(t%3)*30} ${Math.floor(t/3)*20} 30 20`} style={{width:"100%",display:"block"}}><Shapes f={f}/></svg>}
// Every player gets an own random shuffle. Tap two pieces to swap; when solved the finished flag stays visible and the answers appear.
export function Puzzle({flag,opts,onPick}:{flag:string;opts:string[];onPick:(i:number)=>void}){
 const ok=(p:number[])=>p.every((t,i)=>sig(flag,t)===sig(flag,i));
 const [perm,setPerm]=useState<number[]>(()=>{let p:number[];do{p=shuf([0,1,2,3,4,5,6,7,8])}while(ok(p));return p});
 const [sel,setSel]=useState<number|null>(null),solved=ok(perm);
 const tap=(i:number)=>{if(sel===null)return setSel(i);const p=[...perm];[p[sel],p[i]]=[p[i],p[sel]];setPerm(p);setSel(null)};
 if(solved)return(<div><p><b>🎉 Flag complete! Which country is it?</b></p>
  <div style={{maxWidth:"min(300px,34dvh)",margin:"0 auto 10px",border:"3px solid var(--ice)",borderRadius:8,overflow:"hidden"}}><svg viewBox="0 0 90 60" style={{display:"block",width:"100%"}}><Shapes f={flag}/></svg></div>
  <div className="pa">{opts.map((o,i)=><button key={i} className={"ans a"+(i%4)} onClick={()=>onPick(i)}><b>{"ABCD"[i]}</b>{o}</button>)}</div></div>);
 return(<div><p>Tap two pieces to swap them and rebuild the flag!</p><div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:4,maxWidth:"min(360px,56dvh)",margin:"0 auto"}}>
  {perm.map((t,i)=><div key={i} onClick={()=>tap(i)} style={{cursor:"pointer",border:sel===i?"4px solid var(--gold)":"2px solid var(--ice)"}}><Tile f={flag} t={t}/></div>)}</div></div>)}
// 16 cards = 8 pairs (country + capital)
export function Memory({pairs,onDone}:{pairs:string[][];onDone:()=>void}){
 const [cards]=useState(()=>shuf(pairs.flatMap((p,i)=>[{id:i,t:p[0]},{id:i,t:p[1]}])));
 const [open,setOpen]=useState<number[]>([]),[hit,setHit]=useState<number[]>([]);
 useEffect(()=>{if(hit.length===cards.length)onDone()},[hit]);
 const flip=(i:number)=>{if(open.length>=2||open.includes(i)||hit.includes(i))return;const o=[...open,i];setOpen(o);
  if(o.length===2){if(cards[o[0]].id===cards[o[1]].id){setHit(h=>[...h,...o]);setOpen([])}else setTimeout(()=>setOpen([]),800)}};
 return <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,maxWidth:480,margin:"0 auto"}}>{cards.map((c,i)=>{const m=hit.includes(i),up=m||open.includes(i);
  return <button key={i} onClick={()=>flip(i)} style={{height:"clamp(52px,10dvh,80px)",fontSize:"clamp(13px,2.2dvh,16px)",fontWeight:700,borderRadius:12,border:"3px solid var(--ice)",background:m?"var(--pine)":up?"#fff":"var(--blue)",color:m?"#fff":up?"var(--night)":"#fff"}}>{up?c.t:"🎄"}</button>})}</div>}
// Sort items: top = newest, bottom = oldest. Move with the arrows, then lock in.
// The answer is sent as one number: the option indexes from oldest to newest, 2 bits each.
export function Order({opts,onDone}:{opts:string[];onDone:(code:number)=>void}){
 const [ord,setOrd]=useState<number[]>(()=>opts.map((_,i)=>i));
 const mv=(p:number,d:number)=>{const q=p+d;if(q<0||q>=ord.length)return;const o=[...ord];[o[p],o[q]]=[o[q],o[p]];setOrd(o)};
 return(<div><p>Sort the films by release date. Use the arrows to move them, then lock in your order.</p><p className="ol">▲ NEWEST</p>
  {ord.map((o,p)=><div key={o} className="ocard"><span>{opts[o]}</span><button aria-label={`Move ${opts[o]} up`} disabled={p===0} onClick={()=>mv(p,-1)}>▲</button><button aria-label={`Move ${opts[o]} down`} disabled={p===ord.length-1} onClick={()=>mv(p,1)}>▼</button></div>)}
  <p className="ol">▼ OLDEST</p><button className="btn btn-red" onClick={()=>onDone([...ord].reverse().reduce((a,v)=>a*4+v,0))}>Lock in my order</button></div>)}

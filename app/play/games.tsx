"use client";
import {useState,useEffect} from "react";
const COL=["#B83235","#E6B85C","#2e7d5b","#3b5ba9"];
// 3-stripe flags: [direction, colours]
const FL:Record<string,[string,string[]]>={FR:["v",["#0055A4","#FFFFFF","#EF4135"]],IT:["v",["#009246","#FFFFFF","#CE2B37"]],IE:["v",["#169B62","#FFFFFF","#FF883E"]],BE:["v",["#000000","#FFD90C","#EF3340"]],DE:["h",["#000000","#DD0000","#FFCE00"]],NL:["h",["#AE1C28","#FFFFFF","#21468B"]]};
const sig=(f:string,i:number)=>{const [d,c]=FL[f]||FL.IT;return c[d==="v"?i%3:Math.floor(i/3)]};
const shuf=<T,>(a:T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function Tile({f,t}:{f:string;t:number}){const [d,c]=FL[f]||FL.IT,r=Math.floor(t/3),k=t%3;
 return <svg viewBox={`${k*30} ${r*20} 30 20`} style={{width:"100%",display:"block"}}>{c.map((col,i)=>d==="v"?<rect key={i} x={i*30} y={0} width={30} height={60} fill={col}/>:<rect key={i} x={0} y={i*20} width={90} height={20} fill={col}/>)}</svg>}
// Every player gets their own random shuffle. Tap two pieces to swap; when solved, pick the country.
export function Puzzle({flag,opts,onPick}:{flag:string;opts:string[];onPick:(i:number)=>void}){
 const ok=(p:number[])=>p.every((t,i)=>sig(flag,t)===sig(flag,i));
 const [perm,setPerm]=useState<number[]>(()=>{let p:number[];do{p=shuf([0,1,2,3,4,5,6,7,8])}while(ok(p));return p});
 const [sel,setSel]=useState<number|null>(null),solved=ok(perm);
 const tap=(i:number)=>{if(solved)return;if(sel===null)return setSel(i);const p=[...perm];[p[sel],p[i]]=[p[i],p[sel]];setPerm(p);setSel(null)};
 if(solved)return <div><p>🎉 Flag complete! Which country is it?</p>{opts.map((o,i)=><button key={i} onClick={()=>onPick(i)} style={{display:"block",width:"100%",margin:"10px 0",padding:20,fontSize:22,borderRadius:14,border:0,background:COL[i%4],color:"#fff"}}>{o}</button>)}</div>;
 return <div><p>Tap two pieces to swap them and rebuild the flag!</p><div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:4,maxWidth:360,margin:"0 auto"}}>
  {perm.map((t,i)=><div key={i} onClick={()=>tap(i)} style={{cursor:"pointer",border:sel===i?"4px solid #E6B85C":"2px solid #FFF9EF"}}><Tile f={flag} t={t}/></div>)}</div></div>}
// 16 cards = 8 pairs (e.g. country + capital)
export function Memory({pairs,onDone}:{pairs:string[][];onDone:()=>void}){
 const [cards]=useState(()=>shuf(pairs.flatMap((p,i)=>[{id:i,t:p[0]},{id:i,t:p[1]}])));
 const [open,setOpen]=useState<number[]>([]),[hit,setHit]=useState<number[]>([]);
 useEffect(()=>{if(hit.length===cards.length)onDone()},[hit]);
 const flip=(i:number)=>{if(open.length>=2||open.includes(i)||hit.includes(i))return;const o=[...open,i];setOpen(o);
  if(o.length===2){if(cards[o[0]].id===cards[o[1]].id){setHit(h=>[...h,...o]);setOpen([])}else setTimeout(()=>setOpen([]),800)}};
 return <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,maxWidth:480,margin:"0 auto"}}>{cards.map((c,i)=>{const m=hit.includes(i),up=m||open.includes(i);
  return <button key={i} onClick={()=>flip(i)} style={{height:80,fontSize:15,fontWeight:700,borderRadius:12,border:0,background:m?"#2f7d5b":up?"#FFF9EF":"#B83235",color:m?"#fff":up?"#123C32":"#fff"}}>{up?c.t:"🎄"}</button>})}</div>}

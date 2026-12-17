"use client";
import {useEffect,useState,ReactNode} from "react";
const rnd=(i:number,m:number)=>{const x=Math.sin(i*127.1+m*311.7)*43758.5453;return x-Math.floor(x)};
export function Snow({n=60}:{n?:number}){return <div className="snow" aria-hidden="true">{Array.from({length:n},(_,i)=><i key={i} className="flake" style={{"--x":`${rnd(i,1)*100}%`,"--s":`${6+rnd(i,2)*10}px`,"--d":`${8+rnd(i,3)*6}s`,"--dl":`${-rnd(i,4)*14}s`} as any}/>)}</div>}
export function Confetti(){const c=["#C8352E","#F4B942","#2E7D4F","#2A78AE","#FFFFFF"];return <div className="snow" aria-hidden="true">{Array.from({length:70},(_,i)=><i key={i} className="conf" style={{left:`${rnd(i,5)*100}%`,background:c[i%5],animationDuration:`${3+rnd(i,6)*3}s`,animationDelay:`${-rnd(i,7)*5}s`}}/>)}</div>}
export function Tree({x,y,s=1}:{x:number;y:number;s?:number}){return <g transform={`translate(${x} ${y}) scale(${s})`} className="sway"><rect x="-12" y="-14" width="24" height="30" fill="#8A5A3C"/>
 <path d="M0-140L100-10H-100Z" fill="#2E7D4F"/><path d="M0-200L80-80H-80Z" fill="#2E7D4F"/><path d="M0-250L60-150H-60Z" fill="#2E7D4F"/>
 <path d="M0-140L38-98Q0-84-38-98Z M0-200L30-160Q0-146-30-160Z M0-250L24-212Q0-200-24-212Z" fill="#fff"/><circle cx="0" cy="-256" r="9" fill="#F4B942"/></g>}
export function Snowman({x,y}:{x:number;y:number}){return <g transform={`translate(${x} ${y})`}><circle cy="-48" r="50" fill="#fff" stroke="#BFE0F5" strokeWidth="3"/><circle cy="-120" r="38" fill="#fff" stroke="#BFE0F5" strokeWidth="3"/><circle cy="-176" r="28" fill="#fff" stroke="#BFE0F5" strokeWidth="3"/>
 <circle cx="-9" cy="-182" r="3.5" fill="#1F4E79"/><circle cx="9" cy="-182" r="3.5" fill="#1F4E79"/><path d="M0-174L26-169L0-165Z" fill="#F08A24"/><rect x="-30" y="-152" width="60" height="10" rx="5" fill="#C8352E"/><circle cy="-120" r="4" fill="#1F4E79"/><circle cy="-98" r="4" fill="#1F4E79"/></g>}
export function Scene(){return(<svg className="scene" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE0F5"/><stop offset=".55" stopColor="#EAF4FB"/><stop offset=".88" stopColor="#FFD3B0"/></linearGradient>
 <radialGradient id="sun"><stop offset="0" stopColor="#FFD3B0"/><stop offset="1" stopColor="#FFD3B0" stopOpacity="0"/></radialGradient></defs>
 <rect width="1920" height="1080" fill="url(#sk)"/><circle cx="1450" cy="800" r="440" fill="url(#sun)"/>
 <path d="M0 820L260 560L460 740L720 480L1010 780L1260 560L1560 800L1750 640L1920 760V1080H0Z" fill="#CFE6F6"/>
 <path d="M0 900L220 720L420 860L700 660L980 880L1280 700L1560 900L1800 760L1920 840V1080H0Z" fill="#A9D0EC"/>
 <path d="M0 970Q480 910 960 955T1920 935V1080H0Z" fill="#fff"/>
 <Tree x={110} y={1030} s={.9}/><Tree x={250} y={1050} s={.6}/><Tree x={1840} y={1030} s={1}/><Tree x={1690} y={1052} s={.62}/><Snowman x={1560} y={1060}/></svg>)}
const AVS=["🎅","🤶","🧝","🦌","⛄","🎄","🐧","🍪","🎁","🔔","⭐","🧦","🍭","🥛","🛷","🧣","🧤","🎿","🥕","🌟"],AVB=["#FFD3B0","#BFE0F5","#EAF4FB","#FFE7B0","#D6EFD8"];
const hash=(s:string)=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
// Every player has an own Christmas character (n = number assigned by the database at join time; falls back to the id for old rows)
export function Avatar({id,n,size=48}:{id:string;n?:number|null;size?:number}){const k=n!=null?n:hash(id)>>>3;
 return <span className="av" aria-hidden="true" style={{width:size,height:size,fontSize:size*.6,background:AVB[(k+Math.floor(k/AVS.length))%AVB.length]}}>{AVS[k%AVS.length]}</span>}
export function Santa({cheer}:{cheer?:boolean}){return(<svg viewBox="0 0 120 130" width="150" className={cheer?"nod":""} aria-hidden="true"><circle cx="60" cy="72" r="34" fill="#FFD9B8"/><path d="M20 78Q60 150 100 78Q60 100 20 78Z" fill="#fff"/><path d="M24 54Q60 6 98 54Z" fill="#C8352E"/><rect x="22" y="48" width="78" height="16" rx="8" fill="#fff"/><circle cx="60" cy="12" r="9" fill="#fff"/><circle cx="48" cy="70" r="4" fill="#1F4E79"/><circle cx="72" cy="70" r="4" fill="#1F4E79"/><circle cx="60" cy="80" r="6" fill="#F0A58E"/></svg>)}
export function Ring({rem,limit}:{rem:number;limit:number}){const C=2*Math.PI*48,r=Math.max(0,Math.ceil(rem)),col=r<=5?"var(--red)":r<=10?"var(--gold)":"var(--blue)";
 return(<div className={"ring"+(r>0&&r<=5?" pulse":"")} role="timer" aria-label={`${r} seconds left`}><svg width="100%" height="100%" viewBox="0 0 110 110"><circle cx="55" cy="55" r="48" fill="#fff" stroke="#BFE0F5" strokeWidth="10"/>
 <circle cx="55" cy="55" r="48" fill="none" stroke={col} strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C*(1-Math.max(0,Math.min(1,rem/limit)))} style={{transition:"stroke-dashoffset .25s linear"}}/></svg><span>{r}</span></div>)}
export function Podium({top}:{top:{id:string;av?:number|null;name:string;score:number}[]}){const h=[340,250,190];
 return(<div className="pod">{[1,0,2].map(i=>top[i]?<div key={i} className={"pc p"+(i+1)}>{i===0&&<Santa cheer/>}<div className="pn"><Avatar id={top[i].id} n={top[i].av} size={56}/><span>{top[i].name}</span></div><div className="bar" style={{height:h[i]}}><span>{i+1}</span><em>{top[i].score}</em></div></div>:<div key={i} className="pc"/>)}</div>)}
export function Stage({children}:{children:ReactNode}){const [s,setS]=useState(1);
 useEffect(()=>{const f=()=>setS(Math.min(window.innerWidth/1920,window.innerHeight/1080));f();window.addEventListener("resize",f);return()=>window.removeEventListener("resize",f)},[]);
 return <div className="vp"><Scene/><Snow/><div className="stage" style={{transform:`translate(-50%,-50%) scale(${s})`}}>{children}</div></div>}

"use client";
import {useEffect,useState} from "react"; import {sb} from "@/lib/supabase"; import {FLAG_NAMES,FlagPreview} from "../../play/games";
const toTxt=(r:any)=>r.kind==="memory"?r.options.map((p:string[])=>p.join(":")).join(" | "):r.options.join(" | ");
const fromTxt=(r:any,t:string)=>r.kind==="memory"?t.split("|").map(x=>x.split(":").map(y=>y.trim())):t.split("|").map(x=>x.trim());
const inp={width:"100%",padding:8,margin:"4px 0",fontSize:15,boxSizing:"border-box"} as const;
export default function Qs(){const [rows,setRows]=useState<any[]>([]),[msg,setMsg]=useState("");
 useEffect(()=>{sb.from("question_bank").select("*").order("idx").then(({data,error})=>error?setMsg(error.message):setRows(data||[]))},[]);
 const set=(i:number,k:string,v:any)=>setRows(rs=>rs.map((r,j)=>j===i?{...r,[k]:v}:r));
 const save=async(r:any)=>{const {error}=await sb.from("question_bank").update({round:r.round,text:r.text,options:r.ot!==undefined?fromTxt(r,r.ot):r.options,correct:+r.correct,explanation:r.explanation,time_limit:+r.time_limit,points:+r.points,extra:r.extra}).eq("id",r.id);setMsg(error?error.message:`Question ${r.idx} saved ✓ (applies to NEW games)`)};
 return(<main style={{maxWidth:760,margin:"0 auto",padding:20}}><a href="/host" style={{color:"var(--blue)"}}>← Back to host</a><h1>Edit questions</h1><p>Log in on /host first. Options separated by | . Correct = number of the right option, starting at 0. Memory pairs: Country:Capital | ... Puzzle flag codes: FR IT IE BE DE NL.</p><p style={{color:"var(--blue)"}}>{msg}</p>
 {rows.map((r,i)=><div key={r.id} style={{background:"#fff",borderRadius:12,padding:12,margin:"12px 0",textAlign:"left"}}><b>#{r.idx} · {r.kind}</b>{r.kind==="order"&&<div style={{fontSize:14}}>List the 4 films oldest → newest (shuffled automatically every game). "Correct" is ignored.</div>}
  <input style={inp} value={r.round||""} onChange={e=>set(i,"round",e.target.value)} placeholder="Round"/>
  <input style={inp} value={r.text||""} onChange={e=>set(i,"text",e.target.value)} placeholder="Question"/>
  <input style={inp} value={r.ot??toTxt(r)} onChange={e=>set(i,"ot",e.target.value)} placeholder="Options"/>
  <input style={inp} value={r.explanation||""} onChange={e=>set(i,"explanation",e.target.value)} placeholder="Explanation"/>
  Correct #<input style={{...inp,width:60}} value={r.correct} onChange={e=>set(i,"correct",e.target.value)}/> Time(s)<input style={{...inp,width:70}} value={r.time_limit} onChange={e=>set(i,"time_limit",e.target.value)}/> Points<input style={{...inp,width:80}} value={r.points} onChange={e=>set(i,"points",e.target.value)}/>
  {r.kind==="puzzle"&&<div style={{margin:"8px 0"}}>Flag: <select value={r.extra||""} onChange={e=>set(i,"extra",e.target.value)} style={{padding:6,fontSize:15}}>{Object.entries(FLAG_NAMES).map(([c,n])=><option key={c} value={c}>{n}</option>)}</select> <FlagPreview f={r.extra||""}/><div style={{fontSize:14}}>Pick the flag, then set Options and "Correct #" so the right country is the correct answer (0 = first option).</div></div>}
  <button onClick={()=>save(r)} style={{display:"block",marginTop:8,padding:"8px 20px"}}>Save</button></div>)}</main>)}

"use client";
import {useEffect,useState} from "react"; import {sb} from "@/lib/supabase"; import {Puzzle,Memory} from "./games";
export default function Play(){
 const [pin,setPin]=useState(""),[nick,setNick]=useState(""),[g,setG]=useState<any>(null),[q,setQ]=useState<any>(null),
 [players,setP]=useState<any[]>([]),[err,setErr]=useState(""),[done,setDone]=useState<number|null>(null),[left,setLeft]=useState(0);
 const gid=g?.id;
 async function join(){ setErr("");
  const {data:s}=await sb.auth.getSession(); if(!s.session){const r=await sb.auth.signInAnonymously(); if(r.error) return setErr(r.error.message);}
  const {error}=await sb.rpc("join_game",{p_pin:pin,p_nick:nick}); if(error) return setErr(error.message);
  const {data}=await sb.from("games").select("*").eq("pin",pin).single(); setG(data);}
 useEffect(()=>{ if(!gid) return;
  const load=async()=>{const {data:gm}=await sb.from("games").select("*").eq("id",gid).single(); setG(gm);
   const {data:pl}=await sb.from("players").select("*").eq("game_id",gid).order("score",{ascending:false}); setP(pl||[]);
   const {data:qs}=await sb.from("questions").select("*").eq("game_id",gid).eq("idx",gm.current_q).maybeSingle(); setQ(qs);};
  load(); const ch=sb.channel("g"+gid).on("postgres_changes",{event:"*",schema:"public",table:"games",filter:`id=eq.${gid}`},()=>{setDone(null);load();})
   .on("postgres_changes",{event:"*",schema:"public",table:"players",filter:`game_id=eq.${gid}`},load).subscribe();
  const poll=setInterval(load,5000); // reconnect safety net
  return()=>{sb.removeChannel(ch);clearInterval(poll)};},[gid]);
 useEffect(()=>{ if(g?.state!=="question"||!q) return; const t=setInterval(()=>setLeft(Math.max(0,Math.ceil(q.time_limit-(Date.now()-new Date(g.q_started_at).getTime())/1000))),250); return()=>clearInterval(t)},[g,q]);
 const me=players.findIndex(p=>p.user_id===undefined?false:true);
 async function answer(i:number){ setDone(i); const {error}=await sb.rpc("submit_answer",{p_game:gid,p_choice:i}); if(error) setErr(error.message);}
 const box={maxWidth:520,margin:"0 auto",padding:24,textAlign:"center"} as const;
 if(!g) return(<main style={box}><h1>Join a Game</h1>
  <input placeholder="6-digit PIN" value={pin} onChange={e=>setPin(e.target.value)} maxLength={6} style={{fontSize:28,padding:12,width:"100%",boxSizing:"border-box"}}/><br/><br/>
  <input placeholder="Nickname" value={nick} onChange={e=>setNick(e.target.value)} style={{fontSize:28,padding:12,width:"100%",boxSizing:"border-box"}}/><br/><br/>
  <button onClick={join} style={{fontSize:24,padding:"14px 40px",background:"#B83235",color:"#fff",border:0,borderRadius:12}}>Join</button><p style={{color:"#ffb4b4"}}>{err}</p></main>);
 if(g.state==="lobby") return(<main style={box}><h2>You're in! 🎅 Waiting for the host…</h2>{players.map(p=><div key={p.id}>{p.nickname}</div>)}</main>);
 if(g.state==="question") return(<main style={box}><h3>{q?.round} · {g.current_q}/15 · ⏱ {left}s</h3><h2>{q?.text}</h2>
  {done!==null?<p>Answer locked in ✅ Waiting for the others…</p>:q?.kind==="memory"?<Memory key={q.id} pairs={q.options} onDone={()=>answer(0)}/>:q?.kind==="puzzle"?<Puzzle key={q.id} flag={q.extra} opts={q.options} onPick={answer}/>:(q?.options||[]).map((o:string,i:number)=>
   <button key={i} onClick={()=>answer(i)} style={{display:"block",width:"100%",margin:"10px 0",padding:20,fontSize:22,borderRadius:14,border:0,background:["#B83235","#E6B85C","#2e7d5b","#3b5ba9"][i%4],color:"#fff"}}>{o}</button>)}<p>{err}</p></main>);
 if(g.state==="reveal") return(<main style={box}><h2>{q?.kind==="memory"?"Memory complete":q?.options?.[g.revealed?.correct]} ✅</h2><p>{g.revealed?.explanation}</p></main>);
 return(<main style={box}><h2>{g.state==="finished"?"🏆 Final results":"Leaderboard"}</h2>
  {players.slice(0,g.state==="finished"?3:10).map((p,i)=><div key={p.id} style={{fontSize:i<3?26:18,color:["#E6B85C","#ccc","#cd7f32"][i]}}>{i+1}. {p.nickname} — {p.score} (+{p.last_points})</div>)}</main>);
}

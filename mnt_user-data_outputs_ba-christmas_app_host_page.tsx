"use client";
import {useEffect,useState} from "react"; import {sb} from "@/lib/supabase";
export default function Host(){
 const [email,setE]=useState(""),[pw,setPw]=useState(""),[ok,setOk]=useState(false),[g,setG]=useState<any>(null),[pl,setPl]=useState<any[]>([]),[ans,setAns]=useState(0),[err,setErr]=useState("");
 useEffect(()=>{sb.auth.getSession().then(({data})=>setOk(!!data.session&&!data.session.user.is_anonymous))},[]);
 const gid=g?.id;
 useEffect(()=>{ if(!gid) return; const load=async()=>{
   const {data:gm}=await sb.from("games").select("*").eq("id",gid).single(); setG(gm);
   const {data:p}=await sb.from("players").select("*").eq("game_id",gid).order("score",{ascending:false}); setPl(p||[]);
   const {data:q}=await sb.from("questions").select("id").eq("game_id",gid).eq("idx",gm.current_q).maybeSingle();
   if(q){const {count}=await sb.from("answers").select("*",{count:"exact",head:true}).eq("question_id",q.id); setAns(count||0);} };
  load(); const t=setInterval(load,1500); return()=>clearInterval(t)},[gid]);
 const act=async(a:string)=>{const {error}=await sb.rpc("host_advance",{p_game:gid,p_action:a}); if(error) setErr(error.message)};
 const box={maxWidth:640,margin:"0 auto",padding:24,textAlign:"center"} as const;
 if(!ok) return(<main style={box}><h1>Host login</h1><input placeholder="Email" onChange={e=>setE(e.target.value)} style={{padding:12,fontSize:18}}/><br/><br/>
  <input type="password" placeholder="Password" onChange={e=>setPw(e.target.value)} style={{padding:12,fontSize:18}}/><br/><br/>
  <button onClick={async()=>{const {error}=await sb.auth.signInWithPassword({email,password:pw}); error?setErr(error.message):setOk(true)}}>Sign in</button><p>{err}</p></main>);
 if(!g) return(<main style={box}><button style={{fontSize:24,padding:20}} onClick={async()=>{const {data,error}=await sb.rpc("create_game"); if(error) return setErr(error.message);
  const {data:gm}=await sb.from("games").select("*").eq("id",data).single(); setG(gm)}}>Create New Game</button><br/><a href="/host/questions" style={{color:"#E6B85C"}}>✏️ Edit questions</a><p>{err}</p></main>);
 const btn={margin:6,padding:"12px 24px",fontSize:18,borderRadius:10,border:0,background:"#E6B85C"} as const;
 return(<main style={box}><div style={{fontSize:20}}>Game PIN</div><div style={{fontSize:96,fontWeight:900,letterSpacing:8,color:"#E6B85C"}}>{g.pin}</div>
  <p>State: {g.state} · Question {g.current_q}/15 · Answered {ans}/{pl.length}</p>
  <button style={btn} onClick={()=>act("next")}>{g.state==="lobby"?"Start Quiz":"Next Question"}</button>
  <button style={btn} onClick={()=>act("reveal")}>Reveal Answer</button><button style={btn} onClick={()=>act("leaderboard")}>Show Leaderboard</button>
  <button style={btn} onClick={()=>act("end")}>End Game</button><p style={{color:"#ffb4b4"}}>{err}</p>
  {pl.map((p,i)=><div key={p.id}>{i+1}. {p.nickname} — {p.score} <button onClick={async()=>{await sb.from("players").delete().eq("id",p.id)}}>Remove</button></div>)}</main>);
}

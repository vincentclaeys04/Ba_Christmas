"use client";
import {useEffect,useRef,useState} from "react";
import {sb} from "@/lib/supabase";import {useClock} from "@/lib/hooks";
import {Scene,Snow,Ring,Confetti,Avatar} from "@/lib/ui";import {Puzzle,Memory,Order} from "./games";
const LET=["A","B","C","D"],TITLE="BA Quiz - Around the team 🌍";
export default function Play(){
 const [pin,setPin]=useState(""),[nick,setNick]=useState(""),[gid,setGid]=useState<string|null>(null),[snap,setSnap]=useState<any>(null),[uid,setUid]=useState(""),[err,setErr]=useState(""),[sent,setSent]=useState<number|null>(null);
 const now=useClock(),loadRef=useRef<()=>Promise<void>>(),seen=useRef(false);
 useEffect(()=>{sb.auth.getSession().then(({data})=>{if(data.session){setUid(data.session.user.id);if(localStorage.bg)setGid(localStorage.bg)}})},[]);
 // leaving always clears the saved game, so the next visit starts at the PIN screen
 const leave=async(rpc=true)=>{const id=gid;localStorage.removeItem("bg");seen.current=false;setGid(null);setSnap(null);setSent(null);setErr("");if(rpc&&id)await sb.rpc("leave_game",{p_game:id})};
 const join=async()=>{setErr("");if(!/^\d{6}$/.test(pin)||!nick.trim())return setErr("Enter a 6-digit PIN and a nickname");
  let {data:s}=await sb.auth.getSession();if(!s.session){const r=await sb.auth.signInAnonymously();if(r.error)return setErr(r.error.message);s={session:r.data.session} as any}
  setUid(s.session!.user.id);const j=await sb.rpc("join_game",{p_pin:pin,p_nick:nick});if(j.error){const m=j.error.message;return setErr(m.includes("duplicate")?"That nickname is taken, pick another one":m)}
  const {data}=await sb.from("games").select("id").eq("pin",pin).single();if(data){seen.current=true;localStorage.bg=data.id;setGid(data.id)}};
 // one atomic refresh: game, current question, players and my answer are set together => no flashing of stale screens
 const load=async()=>{if(!gid)return;const {data:g}=await sb.from("games").select("*").eq("id",gid).single();
  if(!g||(g.state==="finished"&&!seen.current)){leave(false);return} // a game from an earlier session is never shown again
  if(g.state!=="finished")seen.current=true;
  const [{data:q},{data:pl}]=await Promise.all([sb.from("questions").select("*").eq("game_id",gid).eq("idx",g.current_q).maybeSingle(),sb.from("players").select("*").eq("game_id",gid).order("score",{ascending:false})]);
  let mine:number|null=null;if(q){const {data:a}=await sb.from("answers").select("choice").eq("question_id",q.id).maybeSingle();mine=a?a.choice:null}
  setSnap({g,q,pl:pl||[],mine})};
 loadRef.current=load;
 useEffect(()=>{if(!gid)return;load();const ch=sb.channel("p"+gid).on("postgres_changes",{event:"*",schema:"public",table:"games",filter:`id=eq.${gid}`},()=>loadRef.current?.()).subscribe();
  const t=setInterval(()=>loadRef.current?.(),2000);return()=>{sb.removeChannel(ch);clearInterval(t)}},[gid]);
 const answer=async(i:number)=>{if(!snap)return;setErr("");setSent(snap.g.current_q);const {error}=await sb.rpc("submit_answer",{p_game:gid,p_choice:i});if(error){setErr(error.message);setSent(null)}loadRef.current?.()};
 const wrap=(c:any,conf?:boolean,bar?:any)=><div className="vp2"><Scene/><Snow/>{conf&&<Confetti/>}<main className="phone">{bar}<div className="pbody">{c}</div></main></div>;

 if(!gid)return wrap(<><h1>{TITLE}</h1><div className="pcard"><input className="in" inputMode="numeric" maxLength={6} placeholder="PIN (6 digits)" value={pin} onChange={e=>setPin(e.target.value)}/><input className="in" maxLength={20} placeholder="Your nickname" value={nick} onChange={e=>setNick(e.target.value)}/><br/><button className="btn btn-red" onClick={join}>Join</button><p className="er">{err}</p></div></>);
 if(!snap)return wrap(<h2>Loading…</h2>);
 const {g,q,pl,mine}=snap,me=pl.find((p:any)=>p.user_id===uid),idx=g.current_q;
 if(!me)return wrap(<div className="pcard"><h2>You are not in this game (anymore)</h2><button className="btn btn-red" onClick={()=>leave(false)}>Join another game</button></div>);
 const rank=pl.findIndex((p:any)=>p.id===me.id)+1,done=mine!==null||sent===idx;
 // points of the question being answered stay hidden until the host reveals the answer
 const shown=g.state==="question"&&done?me.score-me.last_points:me.score;
 const bar=<div className="pbar"><button className="lv" aria-label="Leave the quiz" onClick={()=>window.confirm("Leave the quiz?")&&leave()}>✕ Leave</button><span className="pn2"><Avatar id={me.id} n={me.avatar} size={40}/><span>{me.nickname}</span></span><span className="sc">⭐ {shown}</span></div>;
 const W=(c:any,conf?:boolean)=>wrap(c,conf,bar);
 const board=(n:number)=>pl.slice(0,n).map((p:any,i:number)=><div key={p.id} className={"row"+(p.id===me.id?" me":"")}><span>{i+1}</span><Avatar id={p.id} n={p.avatar} size={40}/><span className="nm">{p.nickname}</span><span className="pt">{p.score}</span></div>);

 if(g.state==="lobby")return W(<div className="pcard"><Avatar id={me.id} n={me.avatar} size={96}/><h2>You are in, {me.nickname}! 🎅</h2><p>Waiting for the quiz to start…</p><p>{pl.length} player(s) in the lobby</p></div>);
 if(g.state==="finished"&&idx===0)return W(<div className="pcard"><h2>This game was cancelled</h2><p>The host ended the game before it started.</p><button className="btn btn-red" onClick={()=>leave()}>Join another game</button></div>);
 if(g.state==="finished")return W(<><h1>🏆 Final results</h1><div className="pcard"><h2>You are #{rank}</h2><p>{me.score} points</p></div>{board(5)}<br/><button className="btn btn-white" onClick={()=>leave()}>Leave quiz</button></>,rank===1);
 if(g.state==="leaderboard")return W(<><h1>Leaderboard</h1><div className="pcard"><h2>You are #{rank}</h2><p>{me.score} points (+{me.last_points})</p></div>{board(5)}<p>Waiting for the next question…</p></>);
 if(g.state==="reveal"&&q){const good=me.last_points>0;return W(<div className="pcard"><h1>{good?"✅ Correct!":done?"❌ Not quite":"⏰ No answer"}</h1><h2>+{me.last_points} points</h2>
  {q.kind==="order"?<p>Correct order, oldest first:<br/>{[6,4,2,0].map(s=>q.options[(g.revealed?.correct>>s)&3]).map((t:string,i:number)=><span key={i}><b>{i+1}. {t}</b><br/></span>)}</p>:<p>Correct answer: <b>{q.kind==="memory"?"all pairs":q.options[g.revealed?.correct]}</b></p>}
  <p>{g.revealed?.explanation}</p><p>Total: {me.score} · Rank #{rank}</p></div>)}
 if(!q)return W(<h2>Loading…</h2>);
 const rem=q.time_limit-(now-new Date(g.q_started_at).getTime())/1000;
 return W(<div className="qv" key={q.id}><div className="meta"><span className="pill">{q.round} · question {idx}</span><Ring rem={rem} limit={q.time_limit}/></div><h2 className="qt">{q.text}</h2>
  <div className="qa">{done?<div className="pcard"><h2>✅ Answer submitted</h2><p>Waiting for the others…</p></div>
  :rem<=0?<div className="pcard"><h2>⏰ Time&apos;s up!</h2><p>The answer is coming up…</p></div>
  :q.kind==="memory"?<Memory key={q.id} pairs={q.options} onDone={()=>answer(0)}/>
  :q.kind==="puzzle"?<Puzzle key={q.id} flag={q.extra} opts={q.options} onPick={answer}/>:q.kind==="order"?<Order key={q.id} opts={q.options} onDone={answer}/>
  :<div className="pa">{q.options.map((o:string,i:number)=><button key={i} className={"ans a"+(i%4)} onClick={()=>answer(i)}><b>{LET[i]}</b>{o}</button>)}</div>}</div><p className="er">{err}</p></div>);
}

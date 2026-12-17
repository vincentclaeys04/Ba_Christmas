"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {sb} from "@/lib/supabase";import {useClock} from "@/lib/hooks";
import {Stage,Ring,Podium,Confetti,Avatar} from "@/lib/ui";
const LET=["A","B","C","D"],TITLE="BA Quiz - Around the team 🌍",QCOLS="id,idx,round,kind,text,options,time_limit,extra",REVEAL_MS=6000;
export default function Host(){
 const [email,setE]=useState(""),[pw,setPw]=useState(""),[ok,setOk]=useState(false),[g,setG]=useState<any>(null),[pl,setPl]=useState<any[]>([]),[qs,setQs]=useState<any[]>([]),[ans,setAns]=useState<any[]>([]),[err,setErr]=useState(""),[delta,setDelta]=useState<Record<string,number>>({});
 const now=useClock(),busy=useRef(false),fired=useRef(""),revAt=useRef(0),last=useRef<Record<string,number>>({}),loadRef=useRef<()=>Promise<void>>();
 const gid=g?.id as string|undefined;
 const open=async(id:string)=>{const {data:gm}=await sb.from("games").select("*").eq("id",id).single();if(!gm||gm.state==="finished"){localStorage.removeItem("hg");return}
  const {data:q}=await sb.from("questions").select(QCOLS).eq("game_id",id).order("idx");setQs(q||[]);setG(gm);localStorage.hg=id};
 useEffect(()=>{sb.auth.getSession().then(({data})=>{const u=data.session?.user,good=!!u&&!u.is_anonymous;setOk(good);if(good&&localStorage.hg)open(localStorage.hg)})},[]);
 // one atomic refresh: game + players + answers are set together, so the screen never shows a mixed state
 const load=async()=>{if(!gid)return;const {data:gm}=await sb.from("games").select("*").eq("id",gid).single();const {data:p}=await sb.from("players").select("*").eq("game_id",gid).order("score",{ascending:false});if(!gm)return;
  const q=qs.find(x=>x.idx===gm.current_q);let a:any[]=[];if(q&&gm.state!=="lobby"){const r=await sb.from("answers").select("player_id,choice").eq("question_id",q.id);a=r.data||[]}
  setG(gm);setPl(p||[]);setAns(a)};
 loadRef.current=load;
 useEffect(()=>{if(!gid)return;load();const t=setInterval(()=>loadRef.current?.(),1000);return()=>clearInterval(t)},[gid,qs.length]);
 const act=async(a:string)=>{if(busy.current||!gid)return;busy.current=true;const {error}=await sb.rpc("host_advance",{p_game:gid,p_action:a});busy.current=false;if(error){setErr(error.message);fired.current=""}await load()};
 const login=async()=>{const {error}=await sb.auth.signInWithPassword({email,password:pw});if(error)setErr(error.message);else{setErr("");setOk(true);if(localStorage.hg)open(localStorage.hg)}};
 const create=async()=>{const {data,error}=await sb.rpc("create_game");if(error)return setErr(error.message);last.current={};fired.current="";await open(data)};
 const q=qs.find(x=>x.idx===g?.current_q),total=qs.length,rem=g&&q&&g.q_started_at?q.time_limit-(now-new Date(g.q_started_at).getTime())/1000:0;
 // ---- automatic flow: question -> (time up / everyone answered) -> answer -> (6 s) -> leaderboard -> host presses "Next question"
 useEffect(()=>{if(!g)return;const key=`${g.id}-${g.current_q}-${g.state}`;
  if(g.state==="question"&&q){const all=pl.length>0&&ans.length>=pl.length;if((rem<=0||all)&&fired.current!==key){fired.current=key;act("reveal")}}
  if(g.state==="reveal"){if(!revAt.current)revAt.current=Date.now();if(Date.now()-revAt.current>=REVEAL_MS&&fired.current!==key){fired.current=key;act("leaderboard")}}else revAt.current=0;
 },[now,g?.state,g?.current_q,ans.length,pl.length]);
 useEffect(()=>{if(g?.state!=="leaderboard")return;const cur:Record<string,number>={},d:Record<string,number>={};
  pl.forEach((p,i)=>{cur[p.id]=i;d[p.id]=p.id in last.current?last.current[p.id]-i:0});setDelta(d);last.current=cur},[g?.state,g?.current_q]);
 const rounds=useMemo(()=>Array.from(new Set(qs.map(x=>x.round))),[qs]);
 const kick=async(id:string)=>{await sb.from("players").delete().eq("id",id);load()};
 const top=pl.slice(0,3).map(p=>({id:p.id,av:p.avatar,name:p.nickname,score:p.score}));
 const cancel=async()=>{if(!gid)return;await sb.rpc("host_advance",{p_game:gid,p_action:"end"});localStorage.removeItem("hg");setG(null);setPl([]);setAns([]);setQs([]);last.current={};fired.current=""};

 if(!ok)return(<Stage><div className="center"><h1>{TITLE}</h1><div className="pcard wide"><h2 style={{fontSize:48}}>Host login</h2>
  <input className="in" placeholder="E-mail" onChange={e=>setE(e.target.value)}/><input className="in" type="password" placeholder="Password" onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()}/>
  <br/><button className="btn btn-red" onClick={login}>Log in</button><p className="er">{err}</p></div></div></Stage>);
 if(!g)return(<Stage><div className="center"><h1>{TITLE}</h1><button className="btn btn-red" onClick={create}>Create new game</button><a className="btn btn-white" href="/host/questions">Edit questions</a><p className="er">{err}</p></div></Stage>);

 if(g.state==="lobby")return(<Stage><div className="center"><h1 style={{fontSize:80}}>{TITLE}</h1><div className="pcard wide" style={{width:1000}}><div>Go to <b>{typeof location!=="undefined"?location.host:""}/play</b> and enter the PIN</div><div className="pin">{g.pin}</div></div>
  <div style={{maxWidth:1400}}>{pl.length===0?<span className="chip">Waiting for players…</span>:pl.map(p=><span key={p.id} className="chip"><Avatar id={p.id} n={p.avatar} size={36}/> {p.nickname}<a href="#" aria-label={`Remove ${p.nickname}`} onClick={e=>{e.preventDefault();kick(p.id)}}>✕</a></span>)}</div>
  <div style={{display:"flex",gap:16}}><button className="btn btn-red" disabled={!pl.length||!total} onClick={()=>act("next")}>Start the quiz</button><button className="btn btn-white" onClick={()=>window.confirm("Cancel this game and go back?")&&cancel()}>Cancel game</button></div><p className="er">{err}</p></div></Stage>);

 if(g.state==="finished")return(<Stage><Confetti/><div className="board" style={{paddingTop:48}}><h1>🏆 BA Quiz Champion!</h1><p style={{fontSize:44}}>{top[0]?`${top[0].name} wins with ${top[0].score} points`:"No players"}</p>
  <div style={{marginTop:40}}><Podium top={top}/></div></div><div className="ctl"><button className="btn btn-red" onClick={()=>{localStorage.removeItem("hg");setG(null);last.current={};fired.current=""}}>New game</button></div></Stage>);

 const counts=[0,0,0,0];ans.forEach(a=>{if(a.choice>=0&&a.choice<4)counts[a.choice]++});
 const dots=<div className="dots">{qs.map(x=><i key={x.id} className={x.idx<g.current_q||(x.idx===g.current_q&&g.state!=="question")?"d":x.idx===g.current_q?"c":""}/>)}</div>;
 const lastQ=g.current_q>=total;

 if(g.state==="leaderboard")return(<Stage><div className="board"><h1>The leaderboard</h1><p>After question {g.current_q} of {total}</p></div>
  <div className={"bw"+(pl.length>3?"":" solo")}><Podium top={top}/>{pl.length>3&&<div className="list">{pl.slice(3,9).map((p,i)=><div key={p.id} className="row"><span>{i+4}</span><Avatar id={p.id} n={p.avatar} size={56}/><span className="nm">{p.nickname}</span><span className={delta[p.id]>0?"up":delta[p.id]<0?"dn":""}>{delta[p.id]>0?"▲":delta[p.id]<0?"▼":""}</span><span className="pt">{p.score}</span></div>)}</div>}</div>
  {dots}<div className="ctl"><button className="btn btn-white" onClick={()=>act("next")}>{lastQ?"To the finale":"Next question"}</button></div></Stage>);

 if(!q)return(<Stage><div className="center"><h2>Loading…</h2></div></Stage>);
 const isRev=g.state==="reveal",right=g.revealed?.correct,opts:string[]=q.kind==="memory"?[]:q.options,ordIdx=q.kind==="order"&&right!=null?[(right>>6)&3,(right>>4)&3,(right>>2)&3,right&3]:[];
 return(<Stage><div className="top"><div className="tl"><span className="pill">Round {rounds.indexOf(q.round)+1} · {q.round}</span><span className="pill r">Question {g.current_q} / {total}</span></div><h2>{TITLE}</h2><Ring rem={isRev?0:rem} limit={q.time_limit}/></div>
  <div className="mid" key={q.id}><div className="qcard">{q.text}
   {q.kind==="puzzle"&&!isRev&&<small>🧩 Rebuild the flag on your phone, then pick the country!</small>}{q.kind==="memory"&&<small>🧠 Play the memory game on your phone: find all 8 pairs!</small>}{q.kind==="order"&&!isRev&&<small>🎬 Sort the films from oldest to newest on your phone!</small>}{isRev&&g.revealed?.explanation&&<small>💡 {g.revealed.explanation}</small>}</div>
   {q.kind==="order"&&isRev?<div className="ordrow">{ordIdx.map((j,i)=><div key={i} className="oc"><em>{i===0?"OLDEST":i===3?"NEWEST":"\u00a0"}</em>{opts[j]}</div>)}</div>:opts.length>0&&<div className="grid">{opts.slice(0,4).map((o,i)=><div key={i} className={"ans a"+i+(isRev&&q.kind!=="order"?(i===right?" ok":" bad"):"")}><b>{LET[i]}</b>{o}{isRev&&q.kind!=="order"&&<small>{counts[i]}×</small>}</div>)}</div>}</div>
  <div className="cnt pill">✋ {ans.length}/{pl.length} answered</div>{dots}
  <div className="ctl">{g.state==="question"?<button className="btn btn-gold" onClick={()=>act("reveal")}>Reveal answer</button>:<button className="btn btn-white" onClick={()=>act("leaderboard")}>To leaderboard</button>}<button className="btn btn-white sm" onClick={()=>confirm("End the quiz now?")&&act("end")}>Stop</button></div></Stage>);
}

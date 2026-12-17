import Link from "next/link";
import {Scene,Snow} from "@/lib/ui";
export default function Home(){return(<div className="vp2"><Scene/><Snow/><main className="phone"><div className="pbody">
 <h1>BA Quiz - Around the team 🌍</h1><p style={{fontSize:26}}>The ultimate festive quiz for our team</p><br/>
 <Link href="/play" className="btn btn-red" style={{width:"100%"}}>Join a game</Link><br/><br/>
 <Link href="/host" className="btn btn-white" style={{width:"100%"}}>Host a game</Link></div></main></div>)}

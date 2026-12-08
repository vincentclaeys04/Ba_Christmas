import Link from "next/link";
import {Scene,Snow} from "@/lib/ui";
export default function Home(){return(<div className="vp2"><Scene/><Snow/><main className="phone" style={{paddingTop:"12vh"}}>
 <h1>🎄 BA Huis Christmas Quiz</h1><p style={{fontSize:26}}>De ultieme feestelijke quiz voor ons team</p><br/>
 <Link href="/play" className="btn btn-red" style={{width:"100%"}}>Meedoen</Link><br/><br/>
 <Link href="/host" className="btn btn-white" style={{width:"100%"}}>Een spel hosten</Link></main></div>)}

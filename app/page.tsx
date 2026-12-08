import Link from "next/link";
const b={display:"block",padding:"20px 40px",borderRadius:16,fontSize:24,fontWeight:800,textDecoration:"none",margin:12} as const;
export default function Home(){return(<main style={{textAlign:"center",paddingTop:"15vh"}}>
<h1 style={{fontSize:56,color:"#E6B85C"}}>🎄 BA CHRISTMAS CHALLENGE</h1><p>The Ultimate Holiday Showdown</p>
<Link href="/host" style={{...b,background:"#B83235",color:"#fff"}}>Host a Game</Link>
<Link href="/play" style={{...b,background:"#E6B85C",color:"#123C32"}}>Join a Game</Link></main>)}

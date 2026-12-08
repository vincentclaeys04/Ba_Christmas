"use client";
import {useEffect,useState} from "react";
import {sb} from "./supabase";
// Server-synchronised clock (ms). Needs the server_now() function from supabase/update.sql; falls back to the local clock.
export function useClock(){
 const [off,setOff]=useState(0),[n,setN]=useState(Date.now());
 useEffect(()=>{let live=true;const t0=Date.now();
  sb.rpc("server_now").then(({data})=>{if(live&&data)setOff(new Date(data).getTime()-(t0+Date.now())/2)});
  const i=setInterval(()=>setN(Date.now()),200);return()=>{live=false;clearInterval(i)}},[]);
 return n+off;
}

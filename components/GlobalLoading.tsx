'use client'

import {useEffect,useRef,useState} from 'react'

export default function GlobalLoading(){
 const [loading,setLoading]=useState(false)
 const active=useRef(0)
 const hideTimer=useRef<ReturnType<typeof setTimeout>|null>(null)

 useEffect(()=>{
  const originalFetch=window.fetch.bind(window)

  const start=()=>{
   active.current+=1
   if(hideTimer.current){clearTimeout(hideTimer.current);hideTimer.current=null}
   setLoading(true)
  }
  const finish=()=>{
   active.current=Math.max(0,active.current-1)
   if(active.current===0){
    hideTimer.current=setTimeout(()=>setLoading(false),180)
   }
  }

  window.fetch=async (...args:Parameters<typeof fetch>)=>{
   start()
   try{return await originalFetch(...args)}finally{finish()}
  }

  return ()=>{
   window.fetch=originalFetch
   if(hideTimer.current)clearTimeout(hideTimer.current)
  }
 },[])

 if(!loading)return null
 // Slim, non-blocking progress bar instead of a full-screen overlay.
 return <div className="top-progress" role="status" aria-live="polite"><span className="sr-only">Loading</span><i/></div>
}

"use client";

import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {preload} from "react-dom";
import preview from "./desk-preview.webp";
import compactPreview from "./desk-preview-mobile.webp";
import board from "./board.webp";
import webcam from "./camera.webp";
import crew from "./crew.webp";
import display from "./display.webp";
import mouse from "./mouse.webp";
import puzzle from "./puzzle.webp";
import walnut from "@/components/games/walnut-unit.webp";
import grille from "./grille.webp";
import meshSkin from "./mesh.webp";
import vents from "./vents.webp";
import exhaust from "./exhaust.webp";
import weave from "./weave.webp";
import {ArrowLeft, ArrowRight, RotateCcw, X} from "lucide-react";
import type {mount} from "./viewer";
import type {DeskState} from "./motion";
import "./studio.css";

const objects=[
  {label:"Monitor",brand:"Acer",name:"24″ curved monitor",line:"Probably the thing I spend the most time looking at."},
  {label:"Webcam",brand:"EMEET",name:"HD 1080p",line:"Just here in case someone says, ‘Can you turn on your camera?’"},
  {label:"Cube",brand:"Puzzle",name:"3 × 3 cube",line:"My alternative to scrolling through my phone."},
  {label:"Keyboard",brand:"Ant Esports",name:"KM540 keyboard",line:"A few more months and I'll have a completely unlabelled keyboard."},
  {label:"Mouse",brand:"Ant Esports",name:"KM540 mouse",line:"My right-hand man. Literally."},
  {label:"Cabinet",brand:"Ant Esports",name:"Black cabinet",line:"More RGB, more productivity. That's how it works, right?"},
  {label:"Luffy",brand:"One Piece",name:"Monkey D. Luffy",line:"A little reminder to keep chasing my dreams."},
  {label:"Mousepad",brand:"Amazon Basics",name:"Mousepad",line:"Keeping my right-hand man comfortable."},
  {label:"Headset",brand:"Cosmic Byte",name:"GS430 headset",line:"The reason I don't hear my mom calling me."},
];

// Start fetching the viewer during route evaluation, before hydration finishes.
const viewerModule=typeof window==="undefined"?null:import("./viewer").catch(()=>null);

function Model({active,pick,dark}:{active:number;pick:(id:number)=>void;dark:boolean}){
  preload("/assets/desk/luffy.glb",{as:"fetch",crossOrigin:"anonymous"});
  for(const image of [board,webcam,crew,display,mouse,puzzle,walnut,grille,meshSkin,vents,exhaust,weave]){
    preload(image.src,{as:"image",crossOrigin:"anonymous"});
  }
  const [status,setStatus]=useState("Loading 3D…");
  const [state,update]=useState<DeskState|null>(null);
  const label=objects[active]?.label;
  const canvas=useRef<HTMLCanvasElement>(null);
  const tip=useRef<HTMLOutputElement>(null);
  const viewer=useRef<ReturnType<typeof mount>|null>(null);
  useEffect(()=>{
    let cancelled=false;
    let failed=false;
    viewerModule?.then(module=>{
      if(cancelled||!canvas.current)return;
      if(!module)throw new Error("Desk viewer unavailable");
      viewer.current=module.mount(canvas.current,pick,()=>{
        if(!cancelled&&!failed)setStatus("");
      },(i,x,y)=>{
        const el=tip.current;
        if(!el)return;
        el.hidden=i===-1;
        if(i===-1)return;
        el.textContent=i==="tray"?"Slide tray":objects[i].label;
        el.style.left=Math.max(5,Math.min(x+13,canvas.current!.clientWidth-el.offsetWidth-6))+"px";
        el.style.top=Math.max(6,y-40)+"px";
      },()=>{
        failed=true;
        if(!cancelled)setStatus("A desk asset failed to load. Reload to try again.");
      },update);
    }).catch(()=>{
      if(!cancelled)setStatus("3D could not start. Check WebGL 2 support and reload.");
    });
    return ()=>{cancelled=true;viewer.current?.dispose();viewer.current=null};
  },[pick]);
  useEffect(()=>{viewer.current?.setFinish(dark,"grey")},[dark,status]);
  useEffect(()=>{viewer.current?.view(active)},[active,status]);
  return <>
    <canvas ref={canvas} aria-label="3D computer desk. Drag to rotate, select an object or use the arrow keys."/>
    <output ref={tip} hidden aria-hidden="true"/>
    {status==="Loading 3D…" ? <picture className="studio-preview">
      <source media="(max-width: 600px)" srcSet={compactPreview.src}/>
      <Image unoptimized loading="eager" fetchPriority="high" src={preview} alt="Computer desk with a curved monitor and accessories" />
      <span role="status">{status}</span>
    </picture> : status ? <span role="status">{status}</span> : <>
      <button className="studio-reset" onClick={()=>viewer.current?.reset()} aria-label="Reset view" title="Reset view"><RotateCcw size={16}/></button>
      {label==="Cube"&&state?.message&&<div className="studio-solve" role="status">{state.message}</div>}
      {state&&label==="Cube"&&<div className="studio-tools">
          <button disabled={!state.turns&&!state.solving} onClick={()=>viewer.current?.act("solve")}>
            {state.solving?"Stop":"Solve"}
          </button>
      </div>}
    </>}
  </>;
}

const number=(n:number)=>String(n).padStart(2,"0");
export default function Desk({initialItem,initialDark}:{initialItem?:string;initialDark?:boolean}){
  const [active,pick]=useState(()=>objects.findIndex(obj=>obj.label===initialItem));
  const dark=initialDark??true;
  const item=objects[active];
  function step(n:number){
    pick(active<0?(n>0?0:objects.length-1):(active+n+objects.length)%objects.length);
  }
  return <main className="studio proj-page-main" data-theme={initialDark===undefined?undefined:initialDark?"dark":"light"} onKeyDown={e=>{
    if(e.key==="Escape")pick(-1);
    if(e.key==="ArrowRight")step(1);
    if(e.key==="ArrowLeft")step(-1);
  }}>
    <div className="wrap">
      <div className="proj-detail-back-wrap a0">
        <Link href="/#my-desk" className="proj-detail-back" prefetch={false}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 3L5 8l5 5"/>
          </svg>
          <span className="btn-label">Back to Home</span>
        </Link>
      </div>
      <header className="proj-page-header a1">
        <div className="section-head section-head-split"><h1 className="section-title">My Desk</h1></div>
      </header>
    </div>
    <div className="studio-layout">
      <div className="studio-stage"><Model active={active} pick={pick} dark={dark}/></div>
      <aside>
        <div key={active} aria-live="polite">
          <small>{item?number(active+1)+" / "+number(objects.length)+"　·　"+item.brand:"Beyond Code　 /　 Studio"}</small>
          <h2>{item?item.name:<>On my <em>desk</em></>}</h2>
          <p>{item?item.line:"Drag to look around. Select an object to inspect it from every angle."}</p>
        </div>
        {item ? <div className="studio-actions">
          <button aria-label="Previous" onClick={()=>step(-1)}><ArrowLeft size={17}/></button>
          <button aria-label="Next" onClick={()=>step(1)}><ArrowRight size={17}/></button>
          <button onClick={()=>pick(-1)}><X size={15}/> Back to desk</button>
        </div> : <p className="measure">
          <span className="pointer-tip">Drag to rotate · Scroll to zoom</span>
          <span className="touch-tip">Drag to rotate · Pinch to zoom</span>
        </p>}
      </aside>
    </div>
  </main>;
}

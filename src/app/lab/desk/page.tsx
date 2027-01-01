"use client";

import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import {ArrowLeft, ArrowRight, Moon, Sun, RotateCcw, X} from "lucide-react";
import type {mount} from "./viewer";
import "./studio.css";

const objects=[
  {label:"Monitor",brand:"Acer",name:"24″ curved monitor",line:"A curved widescreen on a silver crescent stand, with the crew on my desktop.",size:"54.5 × 19 × 40 cm"},
  {label:"Webcam",brand:"EMEET",name:"HD 1080p",line:"A full HD webcam with a hinged clip, right in front of the monitor stand.",size:"11 × 4 × 4.5 cm"},
  {label:"Cube",brand:"Puzzle",name:"3 × 3 cube",line:"A stickerless speed cube. A little break from staring at the screen.",size:"5.6 cm per side"},
  {label:"Keyboard",brand:"Ant Esports",name:"KM540 keyboard",line:"Full layout, rainbow backlighting and a wrist rest on the sliding tray.",size:"47 × 19 × 2.7 cm"},
  {label:"Mouse",brand:"Ant Esports",name:"KM540 mouse",line:"Wired optical mouse with four sensitivity settings from 800 to 3,200 DPI.",size:"7 × 12.5 × 4 cm"},
  {label:"Cabinet",brand:"Ant Esports",name:"Black cabinet",line:"Three illuminated fans behind a mesh front, tucked into the bottom left of the desk.",size:"20 × 40 × 45 cm"},
  {label:"Luffy",brand:"One Piece",name:"Monkey D. Luffy",line:"My Luffy figurine, straw hat in hand.",size:"17.9 cm tall including the base"},
  {label:"Headset",brand:"Cosmic Byte",name:"GS430 headset",line:"My over-ear headphones with a flexible boom mic and blue lighting behind the grilles.",size:"22 cm tall"},
  {label:"Desk",brand:"Furniture",name:"Computer desk",line:"Grey crosshatch laminate, a sliding keyboard tray and an open lower shelf on casters.",size:"80 × 45 × 74 cm"},
];

function Model({active,pick}:{active:number;pick:(id:number)=>void}){
  const [status,setStatus]=useState("Loading 3D…");
  const canvas=useRef<HTMLCanvasElement>(null);
  const tip=useRef<HTMLOutputElement>(null);
  const viewer=useRef<ReturnType<typeof mount>|null>(null);
  useEffect(()=>{
    let cancelled=false;
    let failed=false;
    import("./viewer").then(({mount})=>{
      if(cancelled||!canvas.current)return;
      viewer.current=mount(canvas.current,pick,()=>{
        if(!cancelled&&!failed)setStatus("");
      },(i,x,y)=>{
        const el=tip.current;
        if(!el)return;
        el.hidden=i<0;
        if(i<0)return;
        el.textContent=objects[i].label;
        el.style.left=Math.max(5,Math.min(x+13,canvas.current!.clientWidth-el.offsetWidth-6))+"px";
        el.style.top=Math.max(6,y-40)+"px";
      },()=>{
        failed=true;
        if(!cancelled)setStatus("A desk asset failed to load. Reload to try again.");
      });
    }).catch(()=>{
      if(!cancelled)setStatus("3D could not start. Check WebGL 2 support and reload.");
    });
    return ()=>{cancelled=true;viewer.current?.dispose();viewer.current=null};
  },[pick]);
  useEffect(()=>{viewer.current?.view(active)},[active,status]);
  return <>
    <canvas ref={canvas} aria-label="3D computer desk. Drag to rotate or select an object below."/>
    <output ref={tip} hidden aria-hidden="true"/>
    {status ? <span role="status">{status}</span> :
      <button className="studio-reset" onClick={()=>viewer.current?.reset()} aria-label="Reset view" title="Reset view"><RotateCcw size={16}/></button>}
  </>;
}

const number=(n:number)=>String(n).padStart(2,"0");
export default function Desk(){
  const [active,pick]=useState(-1);
  const [dark,theme]=useState(true);
  const item=objects[active];
  function step(n:number){
    pick(active<0?(n>0?0:objects.length-1):(active+n+objects.length)%objects.length);
  }
  return <main className="studio" data-dark={dark} onKeyDown={e=>{
    if(e.key==="Escape")pick(-1);
    if(e.key==="ArrowRight")step(1);
    if(e.key==="ArrowLeft")step(-1);
  }}>
    <header>
      <Link href="/"><ArrowLeft size={15}/> Back to portfolio</Link>
      <button onClick={()=>theme(!dark)} aria-label="Switch theme" aria-pressed={dark}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
    </header>
    <div className="studio-layout">
      <div className="studio-stage"><Model active={active} pick={pick}/></div>
      <aside>
        <div key={active} aria-live="polite">
          <small>{item?number(active+1)+" / "+number(objects.length)+"　·　"+item.brand:"Beyond Code　 /　 Studio"}</small>
          <h1>{item?item.name:<>On my <em>desk</em></>}</h1>
          <p>{item?item.line:"Drag to look around. Select an object to inspect it from every angle."}</p>
          {item&&<p className="measure">Approx. {item.size}</p>}
        </div>
        {item ? <div className="studio-actions">
          <button aria-label="Previous" onClick={()=>step(-1)}><ArrowLeft size={17}/></button>
          <button aria-label="Next" onClick={()=>step(1)}><ArrowRight size={17}/></button>
          <button onClick={()=>pick(-1)}><X size={15}/> Back to desk</button>
        </div> : <p className="measure">
          <span className="pointer-tip">Scroll to zoom · Right drag to pan</span>
          <span className="touch-tip">Pinch to zoom · Two fingers to pan</span>
        </p>}
      </aside>
    </div>
    <nav aria-label="Desk items">{objects.map(({label},i)=>
      <button key={label} aria-pressed={active===i} onClick={()=>pick(active===i?-1:i)}><small>{number(i+1)}</small>{label}</button>)}</nav>
  </main>;
}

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
import {ArrowLeft, ArrowRight, Fan, Moon, PanelBottomClose, PanelBottomOpen, RotateCcw, RotateCw, Sun, Undo2, X} from "lucide-react";
import type {mount} from "./viewer";
import type {DeskState} from "./motion";
import "./studio.css";

const objects=[
  {label:"Monitor",brand:"Acer",name:"24″ curved monitor",line:"A curved display with the Straw Hats on my wallpaper.",size:"54.5 × 19 × 40 cm"},
  {label:"Webcam",brand:"EMEET",name:"HD 1080p",line:"A full HD webcam with a hinged clip, right in front of the monitor stand.",size:"11 × 4 × 4.5 cm"},
  {label:"Cube",brand:"Puzzle",name:"3 × 3 cube",line:"Drag a row or column to turn it. Drag outside the cube to look around.",size:"5.6 cm per side"},
  {label:"Keyboard",brand:"Ant Esports",name:"KM540 keyboard",line:"Full layout, rainbow backlighting and a wrist rest on the sliding tray.",size:"47 × 19 × 2.7 cm"},
  {label:"Mouse",brand:"Ant Esports",name:"KM540 mouse",line:"Scroll or drag the wheel to spin it. Press either button or the DPI switch.",size:"7 × 12.5 × 4 cm"},
  {label:"Cabinet",brand:"Ant Esports",name:"Black cabinet",line:"Three illuminated fans behind a mesh front, tucked into the bottom left of the desk.",size:"20 × 40 × 45 cm"},
  {label:"Luffy",brand:"One Piece",name:"Monkey D. Luffy",line:"My Luffy figurine, straw hat in hand.",size:"17.9 cm tall including the base"},
  {label:"Mousepad",brand:"Amazon Basics",name:"Mousepad",line:"A black cloth pad with a cushioned rest, tucked beside the keyboard.",size:"26 × 22.8 cm"},
  {label:"Headset",brand:"Cosmic Byte",name:"GS430 headset",line:"My over-ear headphones with a flexible boom mic and blue lighting behind the grilles.",size:"22 cm tall"},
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
  const [finish,setFinish]=useState<"grey"|"walnut">("grey");
  const alternate=finish==="grey"?"walnut":"grey";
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
  useEffect(()=>{viewer.current?.setFinish(dark,finish)},[dark,finish,status]);
  useEffect(()=>{viewer.current?.view(active)},[active,status]);
  return <>
    <canvas ref={canvas} aria-label="3D computer desk. Drag to rotate or select an object below."/>
    <output ref={tip} hidden aria-hidden="true"/>
    {status==="Loading 3D…" ? <picture className="studio-preview">
      <source media="(max-width: 600px)" srcSet={compactPreview.src}/>
      <Image unoptimized loading="eager" fetchPriority="high" src={preview} alt="Computer desk with a curved monitor and accessories" />
      <span role="status">{status}</span>
    </picture> : status ? <span role="status">{status}</span> : <>
      <button className="studio-reset" onClick={()=>viewer.current?.reset()} aria-label="Reset view" title="Reset view"><RotateCcw size={16}/></button>
      {label==="Cube"&&state?.message&&<div className="studio-solve" role="status">{state.message}</div>}
      {state&&<div className="studio-tools">
        {active<0&&<>
          <button onClick={()=>viewer.current?.act("tray")}>
            {state.trayOpen?<PanelBottomClose/>:<PanelBottomOpen/>}
            {state.trayOpen?"Slide tray in":"Slide tray out"}
          </button>
          <button data-finish={alternate} onClick={()=>setFinish(alternate)}>Use {alternate}</button>
        </>}
        {label==="Cube"&&<>
          <button disabled={state.solving} onClick={()=>viewer.current?.act("turn")}><RotateCw/>Turn top</button>
          <button disabled={!state.turns||state.solving} onClick={()=>viewer.current?.act("undo")}><Undo2/>Undo</button>
          <button disabled={!state.turns&&!state.solving} onClick={()=>viewer.current?.act("solve")}>
            {state.solving?"Stop":"Solve"}
          </button>
        </>}
        {label==="Cabinet"&&<button onClick={()=>viewer.current?.act("fans")}>
          <Fan/>{state.fans?"Pause fans":"Start fans"}
        </button>}
      </div>}
    </>}
  </>;
}

const number=(n:number)=>String(n).padStart(2,"0");
export default function Desk({initialItem,initialDark=true}:{initialItem?:string;initialDark?:boolean}){
  const [active,pick]=useState(()=>objects.findIndex(obj=>obj.label===initialItem));
  const [dark,theme]=useState(initialDark);
  const item=objects[active];
  function step(n:number){
    pick(active<0?(n>0?0:objects.length-1):(active+n+objects.length)%objects.length);
  }
  return <main className="studio proj-page-main" data-theme={dark?"dark":"light"} onKeyDown={e=>{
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
      <button onClick={()=>theme(!dark)} aria-label="Switch theme" aria-pressed={dark}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
      </header>
    </div>
    <div className="studio-layout">
      <div className="studio-stage"><Model active={active} pick={pick} dark={dark}/></div>
      <aside>
        <div key={active} aria-live="polite">
          <small>{item?number(active+1)+" / "+number(objects.length)+"　·　"+item.brand:"Beyond Code　 /　 Studio"}</small>
          <h2>{item?item.name:<>On my <em>desk</em></>}</h2>
          <p>{item?item.line:"Drag to look around. Select an object to inspect it from every angle."}</p>
          {item&&<p className="measure">Approx. {item.size}</p>}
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
    <nav aria-label="Desk items">{objects.map(({label},i)=>
      <button key={label} aria-pressed={active===i} onClick={()=>pick(active===i?-1:i)}><small>{number(i+1)}</small>{label}</button>)}</nav>
  </main>;
}

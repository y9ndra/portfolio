"use client";

import Image from "next/image";
import Link from "next/link";
import {useEffect, useRef, useState, type PointerEvent} from "react";
import {ArrowRight, ChevronDown, Columns2, Moon, Sun} from "lucide-react";
import "@/components/BeyondCode.css";
import {manga} from "@/data/anime";
import {edges,sheetHeight} from "@/components/bookshelf/spines";
import front from "./front.webp";
import iso from "@/components/desk-miniature.webp";
import teaser from "@/components/DeskTeaser.module.css";
import angle from "./angle.webp";
import monitor from "./monitor.webp";
import tray from "./tray.webp";
import headset from "./headset.webp";
import keyboard from "./keyboard.webp";
import mouse from "./mouse.webp";
import cube from "./cube.webp";
import figure from "./figure.webp";
import "./studies.css";

const concepts=["Miniature desk","Floating accessories","Architectural sketch","Compact preview","Interactive monitor","Beyond Code extension","Pull-out drawer","Isometric miniature","Miniature + compact + isometric"];
const modes=[["Compare",Columns2],["Light",Sun],["Dark",Moon]] as const;
const gear=[["Headset",headset],["Keyboard",keyboard],["Mouse",mouse],["Cube",cube],["Luffy",figure]] as const;
const number=(i:number)=>String(i).padStart(2,"0");

function tilt(e:PointerEvent<HTMLAnchorElement>){
  if(e.pointerType!=="mouse")return;
  const node=e.currentTarget, rect=node.getBoundingClientRect();
  node.style.setProperty("--yaw",((e.clientX-rect.left)/rect.width-.5)*15+"deg");
  node.style.setProperty("--pitch",(.5-(e.clientY-rect.top)/rect.height)*9+"deg");
}

function Drawing(){
  const plan=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    const drawing=plan.current;
    if(!drawing)return;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      drawing.classList.add("dh-drawn");
      observer.disconnect();
    },{threshold:.25});
    observer.observe(drawing);
    return ()=>observer.disconnect();
  },[]);
  return <svg ref={plan} className="dh-plan" viewBox="0 0 480 296" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true">
    <g opacity=".36" strokeDasharray="2 4"><path d="M145 12v275M335 12v275M240 6v284M65 122h346M65 263h346M104 87h274"/></g>
    <g strokeWidth="1.25">
      <path d="M142 120h196v5H142zM145 125v130h5V125m180 0v130h5V125M143 255h194v6H143zM150 143h180v4H150zM219 251v-58h111v4H223v54z"/>
      <path d="M177 32q63 3 126 0v69q-63 3-126 0zM180 35q60 3 120 0v62q-60 3-120 0zM236 103l-2 11-32 3v2h76v-2l-32-3-2-11M158 153h50v101h-50z"/>
      {[172,203,234].map(y=><g key={y} transform={'translate(183 '+y+')'}><circle r="14"/><circle r="4"/>{Array.from({length:8},(_,i)=><path key={i} d="M4 0Q11 0 10-8" transform={'rotate('+45*i+')'}/>)}</g>)}
      {[156,324].map(x=><path key={x} d={'M'+(x-6)+' 261v4q6 12 12 0v-4'}/>)}
      <path d="M162 142l3-7h99l3 7M278 142q10-13 20 0M312 104h16v16h-16zM317 104v16m6 0v-16m-11 5h16m0 6h-16M272 187c-16-36 43-36 28 0M267 176l8-2 5 15-8 2zM297 174l8 2-5 15-8-2z"/>
      <path d="M224 79l18-26 8 12 7-6 11 20zm8 0 11-14 5 6 4-3 8 11" opacity=".45"/>
    </g>
    <g opacity=".65" strokeWidth=".9"><path d="M145 15h74m42 0h74m-194 4 8-8m182 8 8-8M109 122v59m0 24v58m-4-137 8-8m-8 149 8-8M303 49l29-14h45M335 195l20-16h31"/></g>
    <g fill="currentColor" stroke="none" fontFamily="monospace" fontSize="10">
      <text x="225" y="18">80 cm</text><text transform="translate(112 208) rotate(-90)">74 cm</text>
      <text x="342" y="30">24″ Acer</text><text x="354" y="174">GS430</text><text x="194" y="289" letterSpacing="1.6">FRONT VIEW</text>
    </g>
  </svg>
}

function Shelf(){
  return <div className="media-shelf">
    <div className="shelf-objects">
      <div className="shelf-manga"><span className="shelf-bookend"/>
        {manga.map(([slug,name],i)=>{
          const w=edges[i+1]-edges[i],total=edges[manga.length];
          return <a key={slug} href={"/beyond-code?tab=anime&title="+slug} className="shelf-volume" aria-label={name} style={{aspectRatio:w/sheetHeight}}>
            <span className="shelf-jacket" style={{backgroundSize:100*total/w+"% 100%",backgroundPositionX:100*edges[i]/(total-w)+"%"}}/>
          </a>})}
      </div>
      <a href="/beyond-code?tab=games" className="shelf-handheld"><Image src="/assets/shelf/sekiro.webp" width={780} height={391} unoptimized alt="Games"/></a>
      <a href="/beyond-code?tab=games" className="shelf-controller"><Image src="/assets/shelf/controller.webp" width={400} height={226} unoptimized alt="Controller"/></a>
    </div>
    <div className="shelf-plank"/>
    <div className="proj-view-all-wrap"><a className="btn btn-line proj-view-all-btn" href="/beyond-code">View collection <ArrowRight size={13}/></a></div>
  </div>
}

const effects = [
  ["power", "Power on"],
  ["colour", "Colour reveal"],
  ["sweep", "Light sweep"],
  ["turn", "Subtle rotation"],
  ["sequence", "Individual awakening"],
  ["combined", "Power on + colour"],
] as const;

function HoverStudies({mode}:{mode:string}) {
  const [effect, setEffect] = useState(5);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function preview(index:number) {
    clearTimeout(timer.current);
    setPlaying(false);
    setEffect(index);
    timer.current = window.setTimeout(() => {
      setPlaying(true);
      timer.current = window.setTimeout(() => setPlaying(false), 2200);
    }, 320);
  }
  return <>
    <div className="dh-effects" role="group" aria-label="Desk hover effects">
      {effects.map(([key,label],index)=>
        <button key={key} aria-pressed={effect===index} onClick={()=>preview(index)}>
          {number(index+1)} · {label}
        </button>)}
      <button onClick={()=>preview(effect)}>↻ Replay</button>
    </div>
    <div className="dh-pair" data-effect={effects[effect][0]} data-playing={playing} key={effect}>
      {mode!=="Dark"&&<Sample id={9} theme="light"/>}
      {mode!=="Light"&&<Sample id={9} theme="dark"/>}
    </div>
  </>;
}

function Sample({id,theme}:{id:number;theme:"light"|"dark"}){
  const url="/lab/desk?theme="+theme;
  const action=<span className="btn btn-line proj-view-all-btn"><span className="btn-label">{id===3?"View in 3D":id===1?"Explore setup":"View my desk"}</span><ArrowRight size={13}/></span>;
  const art=id===1?front:id===5?monitor:id===8?iso:angle;
  const picture=<Image className="dh-art" src={art} alt="" draggable={false} unoptimized/>;
  return <div data-theme={theme} className={"dh-paper dh-"+id} aria-label={theme+" preview"}>
    <div className="dh-sample">
      <div className="section-head"><span className="section-title">{id===6?"Beyond Code":"My Desk"}</span></div>
      {id===2?<><div className="dh-gear">{gear.map(([name,img])=>
        <Link key={name} href={url+"&item="+name} prefetch={false} aria-label={"Inspect "+name}>
          <Image className="dh-art" src={img} alt="" unoptimized/><span>{name}</span>
        </Link>)}</div><Link className="dh-action" href={url} prefetch={false}>{action}</Link></>
      :id===6?<><Shelf/><Link href={url} prefetch={false} className="dh-strip">{picture}<span><b>My Desk</b><small>Where I spend my time.</small></span><ArrowRight size={17}/></Link></>
      :id===9?<Link href={url} prefetch={false} className={teaser.setup}>
        <div><h3>Where I build things.</h3><p>A little look at my everyday setup.</p>{action}</div>
        <span className="dh-model" aria-hidden="true">
          <Image src={iso} alt="" unoptimized draggable={false}/>
          {["screen","figure","cube","keys","fans"].map(part=>
            <span key={part} className={"dh-part dh-"+part} style={{backgroundImage:"url("+iso.src+")"}}/>)}
        </span>
      </Link>
      :id===4?<Link className="dh-split" href={url} prefetch={false} onPointerMove={tilt}>
        <div><h3>Where I build things.</h3>{action}</div>{picture}
      </Link>
      :id===7?<Link href={url} prefetch={false} className="dh-drawer">
        <div className="dh-slot"><Image unoptimized src={tray} alt="" className="dh-art"/></div>
        <div className="dh-handle"><span>Open drawer</span><i/><ArrowRight size={16}/></div>
      </Link>
      :<Link href={url} prefetch={false} className="dh-hero" onPointerMove={tilt}>
        {id===3?<Drawing/>:<div className="dh-stage">{picture}</div>}
        <div className="dh-action">{action}</div>
      </Link>}
    </div>
  </div>
}

export default function Studies(){
  const [mode,setMode]=useState<typeof modes[number][0]>("Compare");
  const [selected,select]=useState(9);
  return <main className="dh-lab">
    <header><span>Lab &nbsp;/&nbsp; Homepage</span><h1>My Desk</h1><p>Eight ideas and one combination. Hover to preview, or select a setup to explore it in 3D.</p></header>
    <div className="dh-toolbar">
      <label><select aria-label="Choose concept" value={selected} onChange={e=>{select(Number(e.target.value));window.scrollTo({top:0,behavior:"instant"})}}>
        <option value={0}>All concepts</option>{concepts.map((name,i)=><option key={name} value={i+1}>{number(i+1)} · {name}</option>)}
      </select><ChevronDown size={14}/></label>
      <div>{modes.map(([name,Icon])=><button type="button" key={name} aria-label={name} title={name} aria-pressed={mode===name} onClick={()=>setMode(name)}><Icon size={15}/><span>{name}</span></button>)}</div>
    </div>
    {concepts.map((name,i)=>selected&&selected!==i+1?null:<section key={name}>
      <h2><span>{number(i+1)}</span>{name}{i===8&&<small>01 + 04 + 08</small>}</h2>
      {i===8?<HoverStudies mode={mode}/>:
      <div className="dh-pair">{mode!=="Dark"&&<Sample id={i+1} theme="light"/>}{mode!=="Light"&&<Sample id={i+1} theme="dark"/>}</div>}
    </section>)}
  </main>
}

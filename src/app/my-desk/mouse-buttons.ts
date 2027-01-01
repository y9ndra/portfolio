import * as T from "three";
import type {buildDesk} from "./model";

type Model=ReturnType<typeof buildDesk>;
type Button="Left"|"Right"|"DPI";

// Follow the diagonal hinges and centre strip in the shell's 1024 × 1536 UV map.
const hinge=(x:number)=>685+.58*(Math.abs(x)-85);
export function mouseButtons({mouseShell:shell,wheel,dpi,mouse}:Model,reduce:MediaQueryList,invalidate:()=>void){
  const geo=shell.geometry;
  const {position,uv}=geo.attributes;
  // Each plate flexes down at the front while the palm and base stay fixed.
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[-1,1].map(side=>{
    const offsets=new T.BufferAttribute(new Float32Array(position.count*3),3);
    for(let i=0;i<position.count;i++){
      const x=uv.getX(i)*1024-512,y=(1-uv.getY(i))*1536;
      const free=T.MathUtils.smoothstep(x*side,64,100)*T.MathUtils.smoothstep(position.getY(i),.52,1.22);
      const depth=.32*free*Math.max(0,1-y/hinge(x));
      offsets.setXYZ(i,0,-depth,depth*.24);
    }
    return offsets;
  });
  shell.updateMorphTargets();

  function hit(ray:T.Raycaster):Button|"Wheel"|null{
    const first=ray.intersectObject(mouse,true)[0];
    if(!first)return null;
    if(first.object.parent===wheel)return "Wheel";
    if(first.object.parent===dpi)return "DPI";
    if(first.object!==shell||!first.uv)return null;
    const x=first.uv.x*1024-512,y=(1-first.uv.y)*1536;
    if(Math.abs(x)<80){
      if(y>198&&y<505)return "Wheel";
      if(y>560&&y<785)return "DPI";
      return null;
    }
    if(y>hinge(x)||first.point.y-mouse.position.y<1)return null;
    return x<0?"Left":"Right";
  }

  let pressed:{button:Button;held:boolean;start:number|null;release:number}|null=null;
  function apply(button:Button,amount:number){
    if(button==="DPI")dpi.position.y=-.16*amount;
    else shell.morphTargetInfluences![button==="Left"?0:1]=amount;
  }
  function reset(){
    if(pressed)apply(pressed.button,0);
    pressed=null;
    invalidate();
  }
  function press(button:Button){
    reset();
    pressed={button,held:true,start:null,release:0};
    apply(button,1);
  }
  function release(){
    if(!pressed||!pressed.held)return;
    pressed.held=false;
    pressed.release=performance.now();
    invalidate();
  }
  let pending=0,lastFrame=0;
  function roll(angle:number,direct=false){
    if(direct||reduce.matches){
      wheel.rotation.x+=angle;
      pending=0;
    }else{
      pending=T.MathUtils.clamp(pending+angle,-Math.PI,Math.PI);
    }
    invalidate();
  }
  function update(now:number){
    if(pending){
      const elapsed=lastFrame?Math.min(24,now-lastFrame):16;
      const step=Math.abs(pending)<.002?pending:pending*(1-Math.exp(-elapsed/68));
      wheel.rotation.x+=step;
      pending-=step;
      lastFrame=pending?now:0;
      if(pending)invalidate();
    }
    if(!pressed)return;
    pressed.start??=now;
    if(pressed.held)return;
    // Keep quick taps visible even if press and release land in the same frame.
    const elapsed=now-Math.max(pressed.start+85,pressed.release);
    const t=reduce.matches?Number(elapsed>=0):T.MathUtils.smoothstep(elapsed,0,105);
    if(t===1)reset();
    else{
      apply(pressed.button,1-t);
      invalidate();
    }
  }
  return {hit,press,release,reset,roll,update};
}

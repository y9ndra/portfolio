import * as T from "three";
import type {buildDesk} from "./model";
import {puzzle} from "./puzzle";
import {mouseButtons} from "./mouse-buttons";

type Model=ReturnType<typeof buildDesk>;
export type DeskState={trayOpen:boolean;fans:boolean;turns:number;solving:boolean;message:string};
export type DeskAction="tray"|"fans"|"turn"|"undo"|"solve";

export function deskMotion(model:Model,reduce:MediaQueryList,invalidate:()=>void,
  changed:(state:DeskState)=>void,translate:(piece:T.Group,dz:number)=>void,refreshShadows:()=>void){
  const {fans,tray,passengers}=model;
  const cube=puzzle(model,reduce,invalidate,refreshShadows);
  const buttons=mouseButtons(model,reduce,invalidate);
  const state={trayOpen:true,fans:!reduce.matches,turns:0,solving:false,message:""};
  changed({...state});
  let slide:{from:number;to:number;start:number}|null=null;
  let lastSpin=0,seconds=0;
  function slideTo(z:number){
    const delta=z-tray.position.z;
    tray.position.z=z;
    for(const item of passengers)translate(item,delta);
  }
  function settleTray(){
    if(!slide)return;
    slideTo(slide.to);
    slide=null;
    refreshShadows();
  }
  function syncCube(){
    if(cube.turns!==state.turns||cube.solving!==state.solving||cube.message!==state.message){
      state.message=cube.message;
      state.turns=cube.turns;
      state.solving=cube.solving;
      changed({...state});
    }
  }
  function releaseSlice(cancel:boolean){
    cube.release(cancel);
    syncCube();
  }
  function act(action:DeskAction){
    const now=performance.now();
    if(action==="tray"){
      state.trayOpen=!state.trayOpen;
      slide={from:tray.position.z,to:state.trayOpen?0:-10.9,start:now};
    }else if(action==="fans"){
      state.fans=!state.fans;
      lastSpin=0;
    }else{
      cube.turn(action);
      syncCube();
      invalidate();
      return;
    }
    changed({...state});
    invalidate();
  }
  function preference(){
    state.fans=!reduce.matches;
    changed({...state});
    invalidate();
  }
  reduce.addEventListener("change",preference);
  const spinning=()=>state.fans&&fans.cabinet.visible;
  function update(now:number){
    const progress=(start:number,ms:number)=>reduce.matches?1:T.MathUtils.smoothstep(now-start,0,ms);
    if(slide){
      const t=progress(slide.start,610);
      if(t===1)settleTray();
      else slideTo(T.MathUtils.lerp(slide.from,slide.to,t));
    }
    cube.update(now);
    syncCube();
    buttons.update(now);
    if(spinning()){
      const dt=lastSpin?Math.min(.1,(now-lastSpin)/1000):0;
      seconds+=dt;lastSpin=now;
      for(const rotor of fans.rotors)rotor.rotateZ(-dt*1.4);
      const light=1+.18*Math.sin(seconds*1.37);
      fans.blades.emissiveIntensity=2.45*light;
      fans.hub.emissiveIntensity=2*light;
    }else lastSpin=0;
    if(slide)invalidate();
  }
  return {act,update,spinning,settleTray,cube,releaseSlice,buttons,dispose(){
    reduce.removeEventListener("change",preference);
    cube.dispose();
  }};
}

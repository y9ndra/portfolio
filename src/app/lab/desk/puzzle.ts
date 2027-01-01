import * as T from "three";
import type {Sticker,Turn} from "./cube-search";
import type {buildDesk} from "./model";

type Model=ReturnType<typeof buildDesk>;
type Slice={axis:T.Vector3;layer:number};
type Move=Slice & {angle:number};
const quarter=Math.PI/2;
const pitch=1.88;
const face=1.5*pitch;
const bounds=new T.Box3(new T.Vector3().setScalar(-face),new T.Vector3().setScalar(face));

// Pick against the whole puzzle, including the narrow seams between tiles.
// Work in the puzzle's coordinate system even after the camera has orbited.
export function pickFace(cube:T.Group,ray:T.Ray){
  const local=ray.clone().applyMatrix4(cube.matrixWorld.clone().invert());
  return local.intersectBox(bounds,new T.Vector3());
}

export function sliceDrag(cube:T.Group,camera:T.Camera,canvas:HTMLCanvasElement,point:T.Vector3){
  const normal=new T.Vector3();
  const depth=point.toArray().map(Math.abs);
  const side=depth.indexOf(Math.max(...depth));
  normal.setComponent(side,Math.sign(point.getComponent(side)));
  const project=(v:T.Vector3)=>{
    const p=v.applyMatrix4(cube.matrixWorld).project(camera);
    return new T.Vector2(p.x*canvas.clientWidth/2,-p.y*canvas.clientHeight/2);
  };
  const origin=project(point.clone());
  // Compare the drag with the two visible grid directions, not the screen axes.
  const options=[1,2].map(offset=>{
    const tangent=new T.Vector3().setComponent((side+offset)%3,1);
    const axis=normal.clone().cross(tangent);
    const layer=T.MathUtils.clamp(Math.round(point.dot(axis)/pitch),-1,1);
    const step=project(point.clone().addScaledVector(tangent,pitch)).sub(origin);
    const travel=Math.max(40,step.length()*1.65);
    return {axis,layer,direction:step.normalize(),travel};
  });
  let lock:typeof options[number]|undefined;
  return (dx:number,dy:number):Move|null=>{
    const delta=new T.Vector2(dx,dy);
    if(!lock){
      if(delta.length()<6)return null;
      const [a,b]=options;
      const diff=Math.abs(delta.dot(a.direction))-Math.abs(delta.dot(b.direction));
      if(Math.abs(diff)<2&&delta.length()<14)return null;
      lock=diff>0?a:b;
    }
    const {axis,layer,direction,travel}=lock;
    const angle=quarter*T.MathUtils.clamp(delta.dot(direction)/travel,-1,1);
    return {axis,layer,angle};
  };
}

export function puzzle({cubies}:Model,reduce:MediaQueryList,invalidate:()=>void,refreshShadows:()=>void){
  const history:Move[]=[];
  const centres=[0,1,2].map(i=>cubies.find(({home})=>home.lengthSq()===1&&home.getComponent(i)===1)!.cell);
  let worker:Worker|null=null;
  let solving=false;
  let message="";
  let solution:Turn[]=[];
  let index=0;
  let active:ReturnType<typeof select>|null=null;
  let snap:{start:number|null;from:number;to:number;ms:number}|null=null;

  function select({axis,layer}:Slice){
    const parts=cubies.filter(({cell})=>cell.dot(axis)===layer)
      .map(({part,cell})=>({part,cell,initial:part.quaternion.clone()}));
    const rotation=new T.Quaternion();
    return {axis,layer,angle:0,rotate(angle:number,finish=false){
      this.angle=angle;
      rotation.setFromAxisAngle(axis,angle);
      for(const {cell,part,initial} of parts){
        part.quaternion.multiplyQuaternions(rotation,initial).normalize();
        if(finish)cell.applyQuaternion(rotation).round();
      }
    }};
  }
  function settle(){
    if(!active)return;
    active.rotate(snap?.to??0,true);
    active=null;
    snap=null;
    refreshShadows();
    invalidate();
  }
  function animate(to:number,duration?:number){
    if(!active)return;
    const from=active.angle;
    // A worker can return between frames. Start playback on the first visible frame.
    snap={start:solving?null:performance.now(),from,to,ms:duration??(100+180*Math.abs(to-from)/quarter)};
    if((reduce.matches&&!solving)||from===to)settle();
    else invalidate();
  }
  function preview(move:Move){
    if(solving)return;
    message="";
    if(snap)settle();
    active??=select(move);
    active.rotate(move.angle);
    invalidate();
  }
  function release(cancel:boolean){
    if(!active||snap)return;
    const {axis,layer,angle}=active;
    const to=cancel||Math.abs(angle)<quarter*.2?0:Math.sign(angle)*quarter;
    if(to)history.push({axis,layer,angle:to});
    animate(to);
    return history.length;
  }
  function stickers():Sticker[]{
    return cubies.filter(({home})=>home.lengthSq()>1).map(({home,part})=>{
      const mark=home.clone();
      const axis=mark.toArray().findIndex(n=>n!==0);
      mark.setComponent(axis,2*mark.getComponent(axis));
      const current=mark.clone().applyQuaternion(part.quaternion);
      return {home:mark.toArray(),current:centres.map(v=>Math.round(current.dot(v)))};
    });
  }
  function stop(cancelSearch=false){
    if(cancelSearch&&!solution.length){
      worker?.terminate();
      worker=null;
    }
    if(solution.length&&index===solution.length)history.length=0;
    solving=false;
    message="";
    solution=[];
    invalidate();
  }
  function nextStep(){
    if(index===solution.length){
      history.length=0;
      stop();
      return;
    }
    const {axis,layer,direction}=solution[index++];
    // Middle turns move the centres, so resolve each axis at playback time.
    const move={axis:centres[axis].clone(),layer,angle:direction*quarter};
    history.push(move);
    active=select(move);
    message="Turn "+index+" of "+solution.length;
    const remaining=solution.length-index;
    animate(move.angle,remaining===0?420:Math.max(150,315-remaining*10));
  }
  function failed(){
    stop(true);
    message="Couldn’t calculate a solution. Try again.";
  }
  function solve(){
    solving=true;
    index=0;
    message="Finding the shortest solution…";
    try{
      const task=worker??=new Worker(new URL("./cube.worker.ts",import.meta.url));
      task.onerror=()=>{if(worker===task)failed()};
      task.onmessage=(event:MessageEvent<Turn[]|number>)=>{
        if(worker!==task||!solving)return;
        if(typeof event.data==="number"){
          message="Checking "+event.data+" turns…";
          invalidate();
          return;
        }
        solution=event.data;
        nextStep();
      };
      task.postMessage(stickers());
    }catch{failed()}
  }
  function turn(action:"turn"|"undo"|"solve"){
    if(solving){
      if(action==="solve")stop(true);
      return history.length;
    }
    message="";
    settle();
    if(action==="solve"){
      if(history.length)solve();
    }else if(action==="undo"){
      const last=history.pop();
      if(last){
        active=select(last);
        animate(-last.angle);
      }
    }else{
      const top={axis:new T.Vector3(0,1,0),layer:1,angle:-quarter};
      history.push(top);
      active=select(top);
      animate(top.angle);
    }
    return history.length;
  }
  function update(now:number){
    if(!snap)return;
    snap.start??=now;
    const t=reduce.matches?1:T.MathUtils.smoothstep(now-snap.start,0,snap.ms);
    if(t===1){
      settle();
      while(solving&&index>0){
        nextStep();
        if(!reduce.matches)break;
        settle();
      }
    }else{
      active?.rotate(T.MathUtils.lerp(snap.from,snap.to,t));
      invalidate();
    }
  }
  return {turn,preview,release,update,settle,
    dispose(){worker?.terminate();worker=null},
    get message(){return message},
    get solving(){return solving},
    get turns(){return history.length}
  };
}

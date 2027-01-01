import * as T from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js";
import {buildDesk} from "./model";
import {lightStudio,recessLight} from "./lighting";
import {deskMotion,type DeskAction,type DeskState} from "./motion";
import {pickFace,sliceDrag} from "./puzzle";

type Pose={eye:T.Vector3;target:T.Vector3};
const angles=[
  [-.18,.12],[.27,.22],[0,.5],[-.12,1.19],[-.28,1.19],[-.62,.22],
  [.04,.18],[-.12,1.17],[.18,.13]
];
function disposeMeshes(root:T.Object3D){
  const materials=new Set<T.Material>();
  const textures=new Set<T.Texture>();
  root.traverse(m=>{
    if(m instanceof T.Mesh){
      m.geometry.dispose();materials.add(m.material);
    }
  });
  for(const m of materials){
    for(const t of Object.values(m))if(t instanceof T.Texture)textures.add(t);
    m.dispose();
  }
  for(const t of textures){
    t.dispose();
    if(typeof ImageBitmap!=="undefined"&&t.image instanceof ImageBitmap)t.image.close();
  }
}
export function mount(canvas:HTMLCanvasElement,pick:(id:number)=>void,ready:()=>void,
  hover:(id:number|"tray",x:number,y:number)=>void,fail:()=>void,changed:(state:DeskState)=>void){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(38.5,1,.1,820);
  const controls=new OrbitControls(camera,canvas);
  const manager=new T.LoadingManager();
  let loaded=false,shown=false,disposed=false,frame=0;
  manager.onError=()=>{if(!disposed)fail()};
  const figureLoader=new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  figureLoader.load("/assets/desk/luffy.glb",({scene:model})=>{
    if(disposed){disposeMeshes(model);return}
    // The GLB uses metres with its origin under the stand. Desk units are centimetres.
    model.scale.setScalar(100);
    model.traverse(node=>{
      if(node instanceof T.Mesh)node.castShadow=node.receiveShadow=true;
    });
    recessLight(model,lights.assembled);
    figure.add(model);
  });
  const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory;
  const constrained=(memory!==undefined&&memory<=4)||navigator.hardwareConcurrency<=4;
  const lights=lightStudio(scene,renderer,constrained);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  controls.enableDamping=!reduce.matches;
  controls.dampingFactor=.14;
  controls.rotateSpeed=.62;
  controls.zoomSpeed=.85;
  // Keep the orbit pivot fixed during mouse drags and two-finger gestures.
  controls.enablePan=false;
  const model=buildDesk(manager);
  const {root,pieces,figure,wood,finishes,desk,cube,mouse}=model;
  // Linear multipliers temper the red in the walnut under the warm key light.
  const smoked=new T.Color(.71,1.24,2.08),natural=new T.Color(1.64,2.78,4.25);
  const grey=wood.color.clone();
  let finish:{from:T.Color;to:T.Color;start:number}|null=null;
  function setFinish(dark:boolean,style:keyof typeof finishes){
    const to=style==="grey"?grey:dark?smoked:natural;
    const preset=finishes[style];
    if(wood.map!==preset.map){
      if(desk.visible&&!transition)dissolve();
      finish=null;
      wood.setValues(preset);
      wood.needsUpdate=true;
      wood.color.copy(to);
      invalidate();
      return;
    }
    if(finish?.to===to||(!finish&&wood.color.equals(to)))return;
    if(!shown||!desk.visible||reduce.matches){
      finish=null;
      wood.color.copy(to);
    }else finish={from:wood.color.clone(),to,start:performance.now()};
    if(desk.visible)invalidate();
  }
  scene.add(root);
  function measure(piece:T.Group){
    const box=new T.Box3();
    for(const m of piece.children)if(!m.userData.contact)box.expandByObject(m,true);
    return {box,center:box.getCenter(new T.Vector3()),size:box.getSize(new T.Vector3())};
  }
  let bounds:ReturnType<typeof measure>[]=[];
  const motion=deskMotion(model,reduce,invalidate,changed,(piece,dz)=>{
    piece.position.z+=dz;
    const {box,center}=bounds[pieces.indexOf(piece)];
    box.min.z+=dz;box.max.z+=dz;center.z+=dz;
  },()=>{renderer.shadowMap.needsUpdate=true});
  let inView=true,fanTimer=0;
  function syncVisibility(){
    clearTimeout(fanTimer);
    if(inView&&!document.hidden)invalidate();
    else { cancelAnimationFrame(frame); frame=0; }
  }
  document.addEventListener("visibilitychange",syncVisibility);
  const visibility=new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    syncVisibility();
  });
  visibility.observe(canvas);
  manager.onLoad=()=>{
    if(disposed||loaded)return;
    root.updateMatrixWorld(true);
    bounds=pieces.map(measure);
    loaded=true;
    invalidate();
  };
  let id=-1,custom=false;
  let saved:Pose|null=null;
  let savedCustom=false;
  let transition:{start:number;from:Pose;to:Pose;duration:number}|null=null;
  let snapshot:HTMLCanvasElement|null=null;
  const pose=()=>({target:controls.target.clone(),eye:camera.position.clone()});
  function fit(index:number):Pose{
    if(index<0){
      // The default view leaves about 9% above the monitor. On short canvases
      // reserve the rest of the toolbar height without changing the viewing angle.
      const height=Math.max(canvas.clientHeight,240);
      const extra=Math.max(0,60/height-.09);
      const target=new T.Vector3(0,56+75*extra,1.7);
      const offset=new T.Vector3(46,55,Math.max(198,154/camera.aspect));
      return {target,eye:target.clone().addScaledVector(offset,1+1.25*extra)};
    }
    const [yaw,pitch]=angles[index];
    const {center,size}=bounds[index];
    const q=new T.Quaternion().setFromEuler(new T.Euler(-pitch,yaw,0,"YXZ"));
    const inv=q.clone().invert();
    const fy=Math.tan(T.MathUtils.degToRad(camera.fov*.5))*.85;
    let d=0;
    for(let i=0;i<8;i++){
      const p=new T.Vector3(i&1?.5:-.5,i&2?.5:-.5,i&4?.5:-.5).multiply(size).applyQuaternion(inv);
      d=Math.max(d,p.z+Math.max(Math.abs(p.x)/camera.aspect,Math.abs(p.y))/fy);
    }
    return {target:center.clone(),eye:center.clone().add(new T.Vector3(0,0,d).applyQuaternion(q))};
  }
  function place(p:Pose){
    controls.target.copy(p.target);camera.position.copy(p.eye);camera.lookAt(p.target);
  }
  function configure(){
    desk.visible=id<0;
    pieces.forEach((g,index)=>{
      g.visible=id<0||index===id;
      g.traverse(m=>{if(m.userData.contact)m.visible=id<0});
    });
    const radius=id<0?84:bounds[id].size.length()*.58;
    lights.aim(id<0?new T.Vector3(0,57,0):bounds[id].center,radius,id>=0);
    controls.minDistance=radius*.19;
    controls.maxDistance=Math.max(radius*5,fit(id).eye.distanceTo(fit(id).target)*2);
    controls.maxPolarAngle=id<0?Math.PI*.49:Math.PI;
  }
  function updateDepthRange(){
    // Keep enough depth precision to separate the LCD from its curved backing.
    const distance=camera.position.distanceTo(controls.target);
    const radius=id<0?100:bounds[id].size.length()*.6;
    const near=Math.max(id<0?.24:Math.min(radius*.006,.15),distance-radius);
    const far=Math.max(820,distance+radius);
    if(camera.near===near&&camera.far===far)return;
    camera.near=near;
    camera.far=far;
    camera.updateProjectionMatrix();
  }
  function invalidate(){if(!disposed&&inView&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
  function draw(now:number){
    frame=0;
    clearTimeout(fanTimer);
    if(!loaded||!inView||!canvas.clientWidth||!canvas.clientHeight)return;
    motion.update(now);
    if(finish){
      const k=T.MathUtils.smoothstep(now-finish.start,0,400);
      if(k<1){
        wood.color.lerpColors(finish.from,finish.to,k);
        invalidate();
      }else{
        wood.color.copy(finish.to);
        finish=null;
      }
    }
    if(transition){
      const {start,from,to,duration}=transition;
      const t=T.MathUtils.clamp((now-start)/duration,0,1);
      const k=t*t*(3-2*t);
      const a=from.eye.clone().sub(from.target),b=to.eye.clone().sub(to.target);
      const distance=Math.exp(T.MathUtils.lerp(Math.log(a.length()),Math.log(b.length()),k));
      const turn=new T.Quaternion().setFromUnitVectors(a.normalize(),b.normalize());
      const direction=a.applyQuaternion(new T.Quaternion().slerp(turn,k));
      controls.target.lerpVectors(from.target,to.target,k);
      camera.position.copy(controls.target).addScaledVector(direction,distance);
      camera.lookAt(controls.target);
      if(t===1){transition=null;controls.enabled=true}
      else invalidate();
    }else controls.update();
    updateDepthRange();
    renderer.render(scene,camera);
    if(!shown){ready();shown=true}
    // Keep orbit controls at display speed. Only idle fan motion uses a slower clock.
    if(!frame&&motion.spinning())fanTimer=window.setTimeout(invalidate,33);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    // Avoid supersampling past native resolution on low-memory devices.
    const ratio=constrained?Math.min(2.5,devicePixelRatio):Math.min(2.5,Math.max(1.65,devicePixelRatio));
    renderer.setPixelRatio(Math.min(ratio,2200/Math.max(w,h)));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    if(id>=0&&saved&&!savedCustom)saved=fit(-1);
    if(!custom){
      if(transition)transition.to=fit(id);else place(fit(id));
    }
    invalidate();
  }
  function cancelMomentum(){
    controls.enableDamping=false;
    controls.update();controls.enableDamping=!reduce.matches;
  }
  function fly(to:Pose,duration:number){
    if(reduce.matches||!shown){place(to);transition=null;controls.enabled=true}
    else{
      transition={start:performance.now(),from:pose(),to,duration};
      controls.enabled=false;
    }
    invalidate();
  }
  // Fade the previous render across the isolation boundary. The camera then
  // finishes its dolly in actual scene units.
  function dissolve(){
    snapshot?.remove();
    if(!shown||reduce.matches)return;
    const copy=document.createElement("canvas");
    copy.width=canvas.width;copy.height=canvas.height;
    renderer.render(scene,camera);
    copy.getContext("2d")?.drawImage(canvas,0,0);
    copy.className="studio-still";
    copy.setAttribute("aria-hidden","true");
    canvas.after(copy);snapshot=copy;
    const fade=copy.animate([{opacity:1},{opacity:0}],{duration:350,easing:"ease-in-out"});
    fade.onfinish=()=>{copy.remove();if(snapshot===copy)snapshot=null};
  }
  function view(next:number){
    if(!loaded||next===id||next>=pieces.length)return;
    cancelInput();
    // Flushing orbit damping moves the camera. Remember the visible pose first.
    if(id===-1){saved=transition?.to??pose();savedCustom=custom}
    dissolve();cancelMomentum();
    motion.settleTray();
    const previous=id;
    id=next;
    configure();
    const to=id<0&&saved?saved:fit(id);
    custom=id<0&&savedCustom;
    if(previous<0&&id>=0){
      const offset=camera.position.clone().sub(to.target);
      if(offset.lengthSq()<.01)offset.copy(to.eye).sub(to.target);
      offset.setLength(Math.min(offset.length(),to.eye.distanceTo(to.target)*2.7));
      place({target:to.target,eye:offset.add(to.target)});
    }else if(previous>=0&&id>=0){
      // Cross the room out of view for switches between isolated products.
      place({target:to.target,eye:to.eye.clone().lerp(to.target,-.23)});
    }else if(id<0){
      place({target:to.target,eye:to.eye.clone().lerp(to.target,.21)});
    }
    fly(to,previous<0?720:520);
  }
  function reset(){
    cancelInput();
    cancelMomentum();custom=false;
    fly(fit(id),540);
  }
  const ray=new T.Raycaster();
  let down:{x:number;y:number;pointer:number;drag?:ReturnType<typeof sliceDrag>;wheelY?:number}|null=null;
  let wheelGrab=false;
  function aimRay(e:MouseEvent){
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
  }
  function hit(e:PointerEvent):number|"tray"{
    if(!loaded)return -1;
    aimRay(e);
    const candidates=pieces.filter((_,i)=>ray.ray.intersectsBox(bounds[i].box));
    candidates.push(desk);
    let first:T.Object3D|null=ray.intersectObjects(candidates,true)[0]?.object??null;
    if(first?.parent===model.tray)return "tray";
    while(first&&first.parent!==root)first=first.parent;
    return pieces.findIndex(g=>g===first);
  }
  function leave(){
    hover(-1,0,0);canvas.style.cursor="grab";
  }
  function cancelInput(){
    if(down?.drag)motion.releaseSlice(true);
    if(down&&pieces[id]===mouse)motion.buttons.reset();
    controls.enableRotate=true;
    down=null;
    leave();
  }
  // Reserve a one-finger drag before OrbitControls decides whether to rotate.
  // It still tracks both pointers so a second finger can take over for a pinch.
  function start(e:PointerEvent){
    cancelInput();
    wheelGrab=false;
    if(!loaded||!e.isPrimary||e.button!==0||transition||e.ctrlKey||e.metaKey||e.shiftKey)return;
    down={x:e.clientX,y:e.clientY,pointer:e.pointerId};
    if(pieces[id]!==cube&&pieces[id]!==mouse)return;
    aimRay(e);
    if(pieces[id]===cube){
      if(motion.cube.solving)return;
      const point=pickFace(cube,ray.ray);
      if(!point)return;
      motion.cube.settle();
      down.drag=sliceDrag(cube,camera,canvas,point);
      canvas.style.cursor="grabbing";
    }else{
      const button=motion.buttons.hit(ray);
      if(!button)return;
      if(button==="Wheel"){
        wheelGrab=true;
        down.wheelY=e.clientY;
        canvas.style.cursor="ns-resize";
      }else{
        motion.buttons.press(button);
        canvas.style.cursor="pointer";
      }
    }
    controls.enableRotate=false;
  }
  function preview(e:PointerEvent){
    if(!down?.drag)return;
    const move=down.drag(e.clientX-down.x,e.clientY-down.y);
    if(move)motion.cube.preview(move);
  }
  function move(e:PointerEvent){
    if(down?.pointer===e.pointerId){
      if(down.wheelY!==undefined){
        motion.buttons.roll((e.clientY-down.wheelY)*.035,true);
        down.wheelY=e.clientY;
        return;
      }
      if(down.drag){preview(e);return}
      if(!controls.enableRotate)return;
    }
    if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)down=null;
    if(e.buttons){canvas.style.cursor="grabbing";return}
    if(e.pointerType!=="mouse"||transition)return;
    if(pieces[id]===mouse){
      aimRay(e);
      const button=motion.buttons.hit(ray);
      canvas.style.cursor=button==="Wheel"?"ns-resize":button?"pointer":"grab";
      return;
    }
    if(id>=0)return;
    const index=hit(e);
    const rect=canvas.getBoundingClientRect();
    hover(index,e.clientX-rect.left,e.clientY-rect.top);
    canvas.style.cursor=index===-1?"grab":"pointer";
  }
  function end(e:PointerEvent){
    if(!down){leave();return}
    if(down.pointer!==e.pointerId)return;
    if(e.type!=="pointerup"||transition){cancelInput();return}
    if(down.drag){
      preview(e);
      motion.releaseSlice(false);
    }else if(pieces[id]===mouse){
      motion.buttons.release();
    }else if(id<0&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=5){
      const index=hit(e);
      if(index==="tray")motion.act("tray");
      else if(index>=0)pick(index);
    }
    controls.enableRotate=true;
    down=null;
    leave();
  }
  function scroll(e:WheelEvent){
    if(pieces[id]!==mouse||transition||e.ctrlKey||!e.deltaY)return;
    aimRay(e);
    if(!ray.intersectObject(mouse,true).length)return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
    motion.buttons.roll(T.MathUtils.clamp(pixels*.006,-.85,.85));
  }
  function silenceWheelClick(e:MouseEvent){
    if(wheelGrab)e.stopPropagation();
  }
  const watcher=new ResizeObserver(resize);
  watcher.observe(canvas);resize();configure();
  // Queue the desk shaders while the figurine and textures are decoding.
  recessLight(root,lights.assembled);
  renderer.compile(scene,camera);
  controls.addEventListener("change",invalidate);
  controls.addEventListener("start",leave);
  controls.addEventListener("end",()=>{
    const home=fit(id);
    custom=camera.position.distanceToSquared(home.eye)>.001||controls.target.distanceToSquared(home.target)>.001;
  });
  canvas.addEventListener("pointerdown",start,true);
  canvas.addEventListener("wheel",scroll,{capture:true,passive:false});
  canvas.addEventListener("click",silenceWheelClick);
  canvas.addEventListener("pointermove",move);
  canvas.addEventListener("pointerup",end);
  canvas.addEventListener("pointercancel",end,true);
  canvas.addEventListener("lostpointercapture",end);
  window.addEventListener("blur",cancelInput);
  canvas.addEventListener("pointerleave",leave);
  return {view,reset,setFinish,act(action:DeskAction){cancelInput();motion.act(action)},dispose(){
    disposed=true;cancelAnimationFrame(frame);watcher.disconnect();
    clearTimeout(fanTimer);visibility.disconnect();motion.dispose();
    document.removeEventListener("visibilitychange",syncVisibility);
    snapshot?.remove();controls.dispose();
    canvas.removeEventListener("pointerdown",start,true);
    canvas.removeEventListener("wheel",scroll,true);
    canvas.removeEventListener("click",silenceWheelClick);
    canvas.removeEventListener("pointermove",move);
    canvas.removeEventListener("pointerup",end);
    canvas.removeEventListener("pointercancel",end,true);
    canvas.removeEventListener("lostpointercapture",end);
    window.removeEventListener("blur",cancelInput);
    canvas.removeEventListener("pointerleave",leave);
    for(const {map} of Object.values(finishes))if(map!==wood.map)map.dispose();
    disposeMeshes(root);
    lights.dispose();renderer.dispose();
  }};
}

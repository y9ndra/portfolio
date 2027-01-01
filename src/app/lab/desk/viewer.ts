import * as T from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {buildDesk} from "./model";
import {lightStudio,recessLight} from "./lighting";

type Pose={eye:T.Vector3;target:T.Vector3};
const angles=[
  [-.18,.12],[.27,.22],[0,.5],[-.12,1.19],[-.59,.85],[-.62,.22],
  [.04,.18],[.18,.13],[-.37,.25]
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
  hover:(id:number,x:number,y:number)=>void,fail:()=>void){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(38.5,1,.1,820);
  const controls=new OrbitControls(camera,canvas);
  const lights=lightStudio(scene,renderer);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  controls.enableDamping=!reduce.matches;
  controls.dampingFactor=.14;
  controls.rotateSpeed=.62;
  controls.zoomSpeed=.85;
  // Keep the orbit pivot fixed during mouse drags and two-finger gestures.
  controls.enablePan=false;
  const manager=new T.LoadingManager();
  let loaded=false,shown=false,disposed=false,frame=0;
  manager.onError=()=>{if(!disposed)fail()};
  const {root,pieces,figure}=buildDesk(manager);
  scene.add(root);
  function measure(piece:T.Group){
    const box=new T.Box3();
    for(const m of piece.children)if(!m.userData.contact)box.expandByObject(m,true);
    return {box,center:box.getCenter(new T.Vector3()),size:box.getSize(new T.Vector3())};
  }
  let bounds:ReturnType<typeof measure>[]=[];
  manager.onLoad=()=>{
    if(disposed||loaded)return;
    root.updateMatrixWorld(true);
    bounds=pieces.map(measure);
    recessLight(root,lights.assembled);
    loaded=true;
    invalidate();
  };
  new GLTFLoader(manager).load("/lab/desk/luffy.glb",({scene:model})=>{
    if(disposed){disposeMeshes(model);return}
    // The GLB uses metres with its origin under the stand. Desk units are centimetres.
    model.scale.setScalar(100);
    model.traverse(node=>{
      if(node instanceof T.Mesh)node.castShadow=node.receiveShadow=true;
    });
    figure.add(model);
  });
  let id=-1,custom=false;
  let saved:Pose|null=null;
  let savedCustom=false;
  let transition:{start:number;from:Pose;to:Pose;duration:number}|null=null;
  let snapshot:HTMLCanvasElement|null=null;
  const pose=()=>({target:controls.target.clone(),eye:camera.position.clone()});
  function fit(index:number):Pose{
    if(index<0){
      const target=new T.Vector3(0,57.8,1.7);
      return {target,eye:target.clone().add(new T.Vector3(13,35,Math.max(198,154/camera.aspect)))};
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
    pieces.forEach((g,index)=>{
      g.visible=id<0||index===id;
      for(const m of g.children)if(m.userData.contact)m.visible=id<0;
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
  function invalidate(){if(!disposed&&!frame)frame=requestAnimationFrame(draw)}
  function draw(now:number){
    frame=0;
    if(!loaded||!canvas.clientWidth||!canvas.clientHeight)return;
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
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(2.5,Math.max(1.65,devicePixelRatio),2200/Math.max(w,h)));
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
  // finishes its dolly in actual scene units. No product transforms change.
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
    leave();
    // Flushing orbit damping moves the camera. Remember the visible pose first.
    if(id===-1){saved=transition?.to??pose();savedCustom=custom}
    dissolve();cancelMomentum();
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
    cancelMomentum();custom=false;
    fly(fit(id),540);
  }
  const ray=new T.Raycaster();
  let down:{x:number;y:number}|null=null;
  function hit(e:PointerEvent){
    if(!loaded)return -1;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
    const candidates=pieces.filter((_,i)=>ray.ray.intersectsBox(bounds[i].box));
    let first:T.Object3D|null=ray.intersectObjects(candidates,true)[0]?.object??null;
    while(first&&first.parent!==root)first=first.parent;
    return pieces.findIndex(g=>g===first);
  }
  function leave(){
    hover(-1,0,0);canvas.style.cursor="grab";
  }
  function start(e:PointerEvent){
    leave();
    down=e.isPrimary&&e.button===0&&!transition?{x:e.clientX,y:e.clientY}:null;
  }
  function move(e:PointerEvent){
    if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)down=null;
    if(e.buttons){canvas.style.cursor="grabbing";return}
    if(e.pointerType!=="mouse"||id>=0||transition)return;
    const index=hit(e);
    const rect=canvas.getBoundingClientRect();
    hover(index,e.clientX-rect.left,e.clientY-rect.top);
    canvas.style.cursor=index>=0?"pointer":"grab";
  }
  function end(e:PointerEvent){
    leave();
    if(down&&e.type==="pointerup"&&id<0&&!transition&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=5){
      const index=hit(e);
      if(index>=0)pick(index);
    }
    down=null;
  }
  const watcher=new ResizeObserver(resize);
  watcher.observe(canvas);resize();configure();
  controls.addEventListener("change",invalidate);
  controls.addEventListener("start",leave);
  controls.addEventListener("end",()=>{
    const home=fit(id);
    custom=camera.position.distanceToSquared(home.eye)>.001||controls.target.distanceToSquared(home.target)>.001;
  });
  canvas.addEventListener("pointerdown",start);
  canvas.addEventListener("pointermove",move);
  canvas.addEventListener("pointerup",end);
  canvas.addEventListener("pointercancel",end);
  canvas.addEventListener("pointerleave",leave);
  return {view,reset,dispose(){
    disposed=true;cancelAnimationFrame(frame);watcher.disconnect();
    snapshot?.remove();controls.dispose();
    canvas.removeEventListener("pointerdown",start);
    canvas.removeEventListener("pointermove",move);
    canvas.removeEventListener("pointerup",end);
    canvas.removeEventListener("pointercancel",end);
    canvas.removeEventListener("pointerleave",leave);
    disposeMeshes(root);
    lights.dispose();renderer.dispose();
  }};
}

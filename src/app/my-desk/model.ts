import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import webcamPhoto from "./camera.webp";
import { workstation } from "./workstation";
import { cabinet } from "./cabinet";
import keyboardPhoto from "./board.webp";
import cubePhoto from "./puzzle.webp";

import mousePhoto from "./mouse.webp";
import crew from "./crew.webp";
import displayPhoto from "./display.webp";
import {mousepad} from "./accessories";
import {headphones} from "./headphones";

type Point = [number,number,number];
type Finish = string | T.Material;
function makeTools(manager:T.LoadingManager) {
  const loader=new T.TextureLoader(manager);
  const root=new T.Group();
  const pieces:T.Group[]=[];
  // Batch rigid assemblies separately, then attach them at their local pivots.
  const joints:{parent:T.Group;part:T.Group}[]=[];
  function joint(parent:T.Group){
    const part=new T.Group();
    joints.push({parent,part});
    return part;
  }
  const materials=new Map<string,T.Material>();
  const ink="#141619", edge="#303237", silver="#bfc1c5";
  const v=(p:Point)=>new T.Vector3(...p);
  function group(parent:T.Group,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function item(x:number,y:number,z:number){
    const g=group(root,x,y,z);pieces.push(g);return g;
  }
  function mesh(g:T.Group,shape:T.BufferGeometry,finish:Finish,x:number,y:number,z:number){
    if(typeof finish==="string"&&!materials.has(finish))
      materials.set(finish,new T.MeshStandardMaterial({color:finish,roughness:.64,metalness:.12}));
    const m=new T.Mesh(shape,typeof finish==="string"?materials.get(finish)!:finish);
    m.position.set(x,y,z);g.add(m);return m;
  }
  function box(g:T.Group,c:Finish,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
    return mesh(g,r?new RoundedBoxGeometry(w,h,d,r>.3?4:1,r):new T.BoxGeometry(w,h,d),c,x,y,z);
  }
  function ball(g:T.Group,c:Finish,x:number,y:number,z:number,a:number,b=a,d=a){
    const m=mesh(g,new T.SphereGeometry(1,20,14),c,x,y,z);m.scale.set(a,b,d);return m;
  }
  function rod(g:T.Group,c:Finish,a:Point,b:Point,r:number,end=r,n=24){
    const dir=v(b).sub(v(a)),mid=v(a).lerp(v(b),.5);
    const m=mesh(g,new T.CylinderGeometry(end,r,dir.length(),n),c,mid.x,mid.y,mid.z);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m;
  }
  function wire(g:T.Group,c:Finish,r:number,...points:Point[]){
    mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v)),32,r,8),c,0,0,0);
  }
  function paint(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void){
    const el=document.createElement("canvas");el.width=w;el.height=h;
    draw(el.getContext("2d")!);
    const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function texture(url:string) {
    const t=loader.load(url);
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  // Corner coordinates in the source photograph, clockwise from top left.
  function project(geometry:T.BufferGeometry, photo:{width:number;height:number}, q:Quad,
    local?:(x:number,y:number,z:number)=>[number,number]){
    const {position:p,uv}=geometry.attributes;
    const mix=T.MathUtils.lerp;
    for(let i=0;i<p.count;i++){
      const [u,v]=local?local(p.getX(i),p.getY(i),p.getZ(i)):[uv.getX(i),1-uv.getY(i)];
      uv.setXY(i,mix(mix(q[0],q[2],u),mix(q[6],q[4],u),v)/photo.width,
        1-mix(mix(q[1],q[3],u),mix(q[7],q[5],u),v)/photo.height);
    }
  }
  // Reference colour maps retain a small fill term for legibility in shadow.
  function finish(map:T.Texture,roughness:number,exposure=.65){
    return new T.MeshStandardMaterial({map,color:0xf8f8f8,emissiveMap:map,
      emissive:0xffffff,emissiveIntensity:exposure*.07,roughness,envMapIntensity:.22});
  }
  const satin=new T.MeshStandardMaterial({color:"#202126",roughness:.38,metalness:.24});
  const glass=new T.MeshStandardMaterial({color:"#070810",roughness:.13,metalness:.52});
  const rubber=new T.MeshStandardMaterial({color:"#17181b",roughness:.85});
  const luminous=(color:string)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.5});
  function print(g:T.Group,text:string,x:number,y:number,z:number,w:number,h:number,top=false){
    const map=paint(512,96,c=>{c.fillStyle="#ddd";c.font="italic bold 68px Arial";c.textAlign="center";c.fillText(text,256,74,490)});
    const m=mesh(g,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.62}),x,y,z);
    if(top)m.rotation.x=-Math.PI/2;
  }
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,c=>{
    const grad=c.createRadialGradient(64,64,4,64,64,64);
    grad.addColorStop(0,"#000b");grad.addColorStop(.58,"#0005");grad.addColorStop(1,"#0000");
    c.fillStyle=grad;c.fillRect(0,0,128,128);
  })});
  function shadow(g:T.Group,x:number,y:number,z:number,w:number,h:number){
    mesh(g,new T.PlaneGeometry(w,h),shade,x,y,z).rotation.x=-Math.PI/2;
  }
  const metal=new T.MeshStandardMaterial({color:silver,roughness:.29,metalness:.75});
  return {mesh,group,joint,joints,box,ball,rod,wire,paint,texture,project,finish,print,shadow,item,root,pieces,ink,edge,satin,rubber,glass,luminous,metal,shade};
}
export type Kit=ReturnType<typeof makeTools>;
type Quad = [number,number,number,number,number,number,number,number];
export function buildDesk(manager:T.LoadingManager){
  const kit=makeTools(manager);
  const {mesh,box,ball,rod,texture,project,finish,print,shadow,item,root,pieces,ink,edge,satin,rubber,glass,luminous,metal}=kit;
  const {frame,wood,finishes,tray}=workstation(kit);

  const monitor=item(2.4,74,-4.4);
  const rise=(x:number)=>x*x/340;
  function curved(w:number,h:number,y:number,z:number,c:Finish,mode:"panel"|"chin"|"bar"){
    const geo=new T.PlaneGeometry(w,h,80,2);
    const {position,uv}=geo.attributes;
    for(let i=0;i<position.count;i++){
      position.setZ(i,rise(position.getX(i)));
      if(mode==="panel")continue;
      const u=uv.getX(i),v=1-uv.getY(i),bow=4*u*(1-u);
      const top=mode==="chin"?446-8*u-5*bow:418-6*u-4*bow;
      const bottom=mode==="chin"?464-10*u-6*bow:442-8*u-4*bow;
      uv.setXY(i,(40+637*u)/displayPhoto.width,1-T.MathUtils.lerp(top,bottom,v)/displayPhoto.height);
    }
    geo.computeVertexNormals();mesh(monitor,geo,c,0,y,z);
  }
  const body=new T.BoxGeometry(54.4,31.8,2.3,56);
  const pos=body.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+rise(pos.getX(i)));
  body.computeVertexNormals();mesh(monitor,body,ink,0,24,0);
  const displayMap=texture(displayPhoto.src);
  const screen=(map:T.Texture,intensity:number)=>new T.MeshPhysicalMaterial({
    color:0x0b1016,emissive:0xd4edff,emissiveMap:map,emissiveIntensity:intensity,roughness:.36,clearcoat:.24,clearcoatRoughness:.21,
  });
  const wallpaper=texture(crew.src);
  // Keep the top of the 16:9 wallpaper visible above the taskbar.
  wallpaper.repeat.y=28.38*crew.width/(53.35*crew.height);
  wallpaper.offset.y=1-wallpaper.repeat.y;
  curved(53.35,28.38,25.15,1.18,screen(wallpaper,.95),"panel");
  curved(53.35,1.62,10.16,1.18,screen(displayMap,.82),"bar");
  curved(54.3,1.17,8.71,1.19,finish(displayMap,.38),"chin");
  ball(monitor,luminous("#4aaaff"),25.1,8.6,rise(25.1)+1.26,.1);
  // Die-cast crescent with a flat underside and radiused ends, swept across the desk.
  const stand=new T.Shape();
  stand.moveTo(-17.45,-7.6);
  stand.quadraticCurveTo(0,11.7,17.45,-7.6);
  stand.quadraticCurveTo(17.96,-9.46,16.28,-9.16);
  stand.quadraticCurveTo(0,6.85,-16.28,-9.16);
  stand.quadraticCurveTo(-17.96,-9.46,-17.45,-7.6);
  const crescent=new T.ExtrudeGeometry(stand,{depth:1.03,bevelSize:.17,bevelThickness:.17,bevelSegments:5,curveSegments:70});
  mesh(monitor,crescent,metal,0,.4,0).rotation.x=-Math.PI/2;
  for(const s of [-1,1]){
    box(monitor,metal,s*1.28,6.5,-1.8,1.31,10.92,1.4,.16).rotation.set(-.14,0,-s*.08);
    box(monitor,rubber,s*16.64,.127,8.37,1.28,.25,1.5,.09).rotation.y=-s*.64;
    shadow(monitor,s*15,.03,7.4,6,5);
    shadow(monitor,s*9,.025,1.49,19,6);
  }
  box(monitor,satin,0,18,-1.42,38,15,2.7,1.32);
  for(let i=0;i<62;i++)box(monitor,ink,i*.49-15,23,-2.79,.2,2,.15,.055);
  box(monitor,edge,0,14,-2.84,8,6,.48,.17);
  for(const x of [-3.2,3.2])for(const y of [12,16]){
    rod(monitor,ink,[x,y,-3.08],[x,y,-3.15],.28);
    box(monitor,edge,x,y,-3.16,.39,.069,.013).rotation.z=.6;
  }
  rod(monitor,satin,[-2.7,11.3,-2.83],[2.7,11.3,-2.83],.85);
  for(let i=0;i<2;i++){
    const x=6+i*2.4;
    box(monitor,metal,x,13,-2.81,1.76,.8,.15,.055);
    box(monitor,ink,x,13,-2.91,1.54,.63,.09,.04);
    box(monitor,edge,x,13,-2.963,1.13,.13,.026);
  }
  rod(monitor,ink,[10.8,13,-2.73],[10.8,13,-2.96],.42);
  rod(monitor,metal,[10.8,13,-2.83],[10.8,13,-2.99],.13);
  for(let i=0;i<5;i++)rod(monitor,satin,[20+i,8,.7],[20+i,8.18,.7],.26);
  print(monitor,"acer",0,30,-1.22,6.2,2.2);
  monitor.children.at(-1)!.rotation.y=Math.PI;
  box(monitor,metal,0,1,-4.2,3.54,1.6,9,.36);
  box(monitor,rubber,0,.12,-7.5,2.8,.24,1.22,.09);
  shadow(monitor,0,.03,0,53,21);

  const cam=item(3.6,74.06,5);
  box(cam,rubber,0,.28,-.35,4.12,.54,3.9,.23);
  box(cam,satin,0,.89,.76,3.74,1.27,1.17,.32);
  rod(cam,ink,[-1.66,1.25,.03],[1.66,1.25,.03],.61);
  for(const side of [-1,1]){
    rod(cam,satin,[side*1.02,1.25,.03],[side*2.01,1.25,.03],.65);
    rod(cam,rubber,[side*2.01,1.25,.03],[side*2.04,1.25,.03],.25);
    box(cam,edge,side*1.46,1,.05,.94,1.23,1.76,.15);
    rod(cam,ink,[side*3.8,2.9,-1.07],[side*3.8,2.9,-1.11],.14);
    box(cam,edge,side*3.8,2.9,-1.12,.17,.031,.01).rotation.z=.57;
  }
  rod(cam,rubber,[0,2.9,-1.06],[0,2.9,-1.97],.31,.17);
  rod(cam,satin,[0,-.02,-.45],[0,.06,-.45],.44);
  rod(cam,metal,[0,-.04,-.45],[0,-.02,-.45],.34);
  rod(cam,ink,[0,-.06,-.45],[0,-.04,-.45],.25);
  const faceplate=new T.Shape();
  faceplate.moveTo(-4,1.39);faceplate.lineTo(4,1.39);
  faceplate.absarc(4,0,1.39,Math.PI/2,-Math.PI/2,true);
  faceplate.lineTo(-4,-1.39);faceplate.absarc(-4,0,1.39,-Math.PI/2,Math.PI/2,true);
  mesh(cam,new T.ExtrudeGeometry(faceplate,{depth:1.77,bevelSegments:5,bevelSize:.11,bevelThickness:.14}),satin,0,2.9,-.94);
  // Project only the front shell of the product photo, keeping the hinge and lens three-dimensional.
  const shell=new T.ShapeGeometry(faceplate,40);
  const coords=shell.attributes.position;
  for(let i=0;i<coords.count;i++){
    shell.attributes.uv.setXY(i,.5+coords.getX(i)*.087,.69+coords.getY(i)*.179);
  }
  mesh(cam,shell,new T.MeshStandardMaterial({map:texture(webcamPhoto.src),roughness:.45}),0,2.9,.982);
  rod(cam,glass,[0,2.9,.98],[0,2.9,1.11],.65,.6,64);
  const lens=new T.MeshPhysicalMaterial({color:"#0c1628",roughness:.15,metalness:.6,clearcoat:1});
  ball(cam,lens,0,2.9,1.105,.55,.55,.14);
  ball(cam,luminous("#c6d7ed"),-.12,3.07,1.236,.064,.037,.019);
  ball(cam,luminous("#4492b9"),.12,2.71,1.236,.082,.022,.014);
  shadow(cam,0,-.04,0,15,7);

  const cube=item(28,76.83,8);
  cube.rotation.y=.77;
  const tileMap=texture(cubePhoto.src);
  const enamel=finish(tileMap,.45,.62);
  const faces:[Quad|null,string][]=[
    [null,"#f38610"],[[31,133,341,248,341,696,31,558],"#005cd9"],
    [[355,27,667,128,345,241,37,124],"#ffdc00"],[null,"#fffce7"],
    [[350,247,668,134,668,560,350,694],"#db1d19"],[null,"#139454"]
  ];
  const tileMaterials=faces.map(([q,color])=>q?enamel:new T.MeshStandardMaterial({color,roughness:.34}));
  // Split a single rounded shell at the six face boundaries. Adjacent colours
  // share an edge even at the corners, including while a layer is turning.
  const shellBlock=new RoundedBoxGeometry(1.846,1.846,1.846,3,.17);
  const vertices=shellBlock.attributes.position.count/6;
  const sides=faces.map((_,face)=>{
    const side=new T.BufferGeometry();
    for(const name of ["position","normal","uv"]){
      const {array,itemSize}=shellBlock.attributes[name];
      const length=vertices*itemSize;
      side.setAttribute(name,new T.BufferAttribute(array.slice(face*length,(face+1)*length),itemSize));
    }
    return side;
  });
  const cubies=[];
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    if(!x&&!y&&!z)continue;
    const part=kit.joint(cube);
    const cell=new T.Vector3(x,y,z);
    cubies.push({part,cell,home:cell.clone()});
    faces.forEach(([q],face)=>{
      const axis=Math.floor(face/2),side=face%2?-1:1;
      const exterior=cell.getComponent(axis)===side;
      const tile=mesh(part,sides[face].clone(),exterior?tileMaterials[face]:ink,x*1.88,y*1.88,z*1.88);
      const col=axis===0?z:x,row=axis===1?z:-y;
      if(exterior&&q)project(tile.geometry,cubePhoto,q,(a,b,c)=>[
        (col+1.5+(axis===0?c:a)*.38)/3,(row+1.5+(axis===1?c:-b)*.38)/3
      ]);
    });
  }
  shadow(cube,0,-2.82,0,11,11);

  const keys=item(-13.5,64.84,21);
  box(keys,ink,0,.76,0,47,1.5,19,.55);
  const boardMap=texture(keyboardPhoto.src);
  const deck=finish(boardMap,.49,.74);
  deck.metalness=.46;
  // Keep the light in the switch wells visible under the tray.
  deck.emissiveIntensity=.42;
  const lightWells=kit.paint(1024,256,c=>{
    const grad=c.createLinearGradient(0,0,1024,0);
    ["#0d6637","#2ddd61","#df4024","#ed1426","#6939d6","#1366fe"].forEach((color,i)=>grad.addColorStop(i/5,color));
    c.fillStyle=grad;c.fillRect(0,0,1024,256);
  });
  const switches=new T.MeshStandardMaterial({color:"#161418",emissiveMap:lightWells,emissive:0xffffff,emissiveIntensity:1.26});
  const capFinish=finish(boardMap,.63,.69);
  const wrist=finish(boardMap,.71,.55);
  const plate=box(keys,deck,0,1.43,-2.65,46.85,.52,13.6,.22);
  project(plate.geometry,keyboardPhoto,[34,19,714,21,731,226,16,224],
    (x,_,z)=>[x/46.85+.5,z/13.6+.5]);
  const rest=new T.Shape();
  rest.moveTo(-22.7,-4);rest.lineTo(-15,-4);rest.lineTo(-14,-4.65);
  rest.lineTo(-4,-4.65);rest.lineTo(-3,-4);rest.lineTo(22.7,-4);
  rest.quadraticCurveTo(23.26,-4,23.26,-4.6);rest.lineTo(23.26,-8.68);
  rest.quadraticCurveTo(23.26,-9.42,22.62,-9.42);rest.lineTo(-22.62,-9.42);
  rest.quadraticCurveTo(-23.26,-9.42,-23.26,-8.68);rest.lineTo(-23.26,-4.6);
  rest.quadraticCurveTo(-23.26,-4,-22.7,-4);
  const palm=new T.ExtrudeGeometry(rest,{depth:.26,bevelSize:.11,bevelThickness:.1,bevelSegments:5});
  project(palm,keyboardPhoto,[18,231,728,231,732,321,15,321],(x,y)=>[x/47+.5,(-y-4)/5.55]);
  mesh(keys,palm,wrist,0,1.42,0).rotation.x=-Math.PI/2;

  // Trace each key in the reference, undo the taper of the keyboard, and
  // carry the key legend on its sculpted top so it stays aligned in profile.
  function key(l:number,r:number,t:number,b:number){
    const v=(t+b)/2;
    const factor=46.85/(680+(v-20)*.17);
    const cx=((l+r)/2-374)*factor;
    const cz=(v-18)*.065-9.45;
    const w=(r-l)*factor-.065,d=(b-t)*.065-.075;
    const socket=box(keys,switches,cx,1.75,cz,w-.064,.179,d-.08,.065);
    const verts=socket.geometry.attributes;
    for(let i=0;i<verts.uv.count;i++)verts.uv.setX(i,(cx+verts.position.getX(i))/47+.5);
    const cap=new RoundedBoxGeometry(w,.89,d,2,.117);
    const p=cap.attributes.position;
    for(let i=0;i<p.count;i++){
      const f=p.getY(i)+.445;
      const x=p.getX(i)*(1-.21*f/w),z=p.getZ(i)*(1-.19*f/d);
      p.setXYZ(i,x,p.getY(i),z);
      const u=x/w+.5;
      const a=T.MathUtils.clamp(z/d+.5+(1-f)*.10,.02,.98);
      cap.attributes.uv.setXY(i,(l+1+u*(r-l-2))/keyboardPhoto.width,1-(t+a*(b-t))/keyboardPhoto.height);
    }
    cap.computeVertexNormals();
    mesh(keys,cap,capFinish,cx,2.235,cz);
  }
  function bank(t:number,b:number,l:number,r:number,n:number){
    const unit=(r-l)/n;
    for(let k=0;k<n;k++)key(l+k*unit,l+(k+1)*unit,t,b);
  }
  key(37,68,20,53);
  for(const x of [96,229,362])bank(21,53,x,x+120,4);
  bank(22,54,492,582,3);
  bank(60,90,34,424,13);key(424,480,60,90);
  key(32,74,90,120);bank(90,120,74,441,12);key(441,481,90,150);
  key(30,81,120,150);bank(120,150,81,441,12);
  key(27,95,150,181);bank(150,181,95,399,10);key(399,481,150,181);
  bank(181,215,23,147,3);key(147,322,181,222);bank(181,215,322,482,4);
  bank(61,92,492,582,3);bank(92,123,492,582,3);
  key(523,555,151,181);bank(181,216,493,586,3);
  bank(62,93,593,717,4);bank(93,123,594,689,3);key(689,720,93,154);
  bank(123,154,595,690,3);bank(154,183,597,692,3);key(692,724,154,216);
  key(599,660,183,216);key(660,692,183,216);
  shadow(keys,0,-.015,0,47.6,22);
  const mouse=item(25.5,65.325,21);
  // Vary the shell width and palm height along the mouse, wrapping the print over both flanks.
  const shellMap=texture(mousePhoto.src);
  const profile=[
    [12,92,1.38],[170,320,1.98],[320,366,2.39],[445,389,2.91],
    [680,362,3.52],[850,351,3.94],[1020,404,4.11],[1160,372,3.83],
    [1320,299,3.23],[1450,206,2.35],[1500,110,1.5],[1525,8,.54]
  ];
  const path=new T.CatmullRomCurve3(profile.map(([a,b,c])=>new T.Vector3(a,b,c)));
  const sections=path.getPoints(88).map(p=>p.toArray());
  const lid=new T.PlaneGeometry(1,1,48,sections.length-1);
  for(let j=0;j<sections.length;j++){
    const [y,w,h]=sections[j];
    for(let i=0;i<=48;i++){
      const k=j*49+i, t=i/24-1, u=Math.sin(t*Math.PI/2);
      const split=Math.max(0,1-y/195)*Math.max(0,1-Math.abs(u)*2.5);
      const yy=y+142*split;
      lid.attributes.position.setXYZ(k,w*u*.0087,.52+(h-.52)*Math.pow(Math.cos(t*Math.PI/2),.66),(yy-760)*.0081);
      lid.attributes.uv.setXY(k,(512+w*u*.989)/1024,1-yy/1536);
    }
  }
  lid.computeVertexNormals();
  const shellFinish=finish(shellMap,.46,.65);
  shellFinish.side=T.DoubleSide;
  const outline=new T.Shape();
  for(const side of [1,-1])for(const [y,w] of side===1?sections:[...sections].reverse()){
    const x=side*w*.0087,z=(760-y)*.0081;
    if(side===1&&y===sections[0][0])outline.moveTo(x,z);else outline.lineTo(x,z);
  }
  outline.closePath();
  mesh(mouse,new T.ExtrudeGeometry(outline,{depth:.42,bevelSize:.055,bevelThickness:.07,bevelSegments:3}),rubber,0,.08,0).rotation.x=-Math.PI/2;
  const wheel=kit.joint(mouse),dpi=kit.joint(mouse);
  wheel.position.set(0,2.3,-3.28);
  rod(wheel,rubber,[-.46,0,0],[.46,0,0],.92,.92,36);
  for(const sign of [-1,1]){
    rod(wheel,luminous("#22e058"),[sign*.37,0,0],[sign*.4,0,0],.93);
    box(mouse,edge,sign*3.13,1.14,.26,.16,.38,1.6,.07);
  }
  for(let k=0;k<24;k++){
    const t=k*Math.PI/12;
    box(wheel,ink,0,.92*Math.sin(t),.92*Math.cos(t),.69,.076,.076).rotation.x=-t;
  }
  box(dpi,satin,0,3.71,-.68,.87,.31,1.03,.09).rotation.x=-.26;
  print(dpi,"DPI",0,3.88,-.68,.88,.54,true);
  rod(mouse,rubber,[0,1,-4],[0,1,-6.45],.24);
  for(const side of [-1,1]){
    for(const z of [-3.76,3.58])box(mouse,edge,side*1.57,.025,z,1.1,.073,1.4,.035);
    box(keys,rubber,side*21.4,.02,6.84,2.34,.067,1.04,.032);
    box(keys,rubber,side*21.4,.02,-6.84,2.34,.067,1.04,.032);
    box(keys,satin,side*16,.015,-7.2,3.9,.076,2.18,.036);
    for(const x of [2.5,13,20]){
      rod(keys,ink,[side*x,-.035,1],[side*x,.028,1],.22);
      box(keys,edge,side*x,-.04,1,.28,.012,.064).rotation.y=.63;
    }
  }
  for(const sign of [-1,1])for(const end of [-1,1])
    box(mouse,rubber,sign*1.56,-.046,end*3.57,1.08,.155,1.32,.07);
  box(mouse,ink,0,.013,0,1.65,.067,2.42,.03);
  ball(mouse,glass,0,-.016,0,.45,.08,.81);
  box(mouse,"#ab3432",0,-.112,0,.15,.01,.34);
  rod(keys,rubber,[13.65,1.11,-9.47],[13.65,1.11,-10.41],.31,.18);
  shadow(mouse,0,-.107,0,10,16);
  const fans=cabinet(kit);
  const figure=item(-29,74,8);
  figure.rotation.y=.1;
  shadow(figure,0,.025,.18,15,12);
  const pad=mousepad(kit);
  headphones(kit);
  // Merge only within an item. This keeps the 104 separate key tops and
  // individual fan blades cheap to draw without losing per-object picking.
  for(const obj of [frame,...pieces,...kit.joints.map(j=>j.part)]){
    obj.updateWorldMatrix(true,true);
    const inverse=obj.matrixWorld.clone().invert();
    const batches=new Map<T.Material,T.BufferGeometry[]>();
    obj.traverse(m=>{
      if(!(m instanceof T.Mesh))return;
      const geo=m.geometry;
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));

      if(!batches.has(m.material))batches.set(m.material,[]);
      batches.get(m.material)!.push(geo);
    });
    obj.clear();
    for(const [mat,geos] of batches){
      // Preserve shared vertices for indexed batches, especially the cushions
      // and curved display. Only mixed batches need a common representation.
      const mixed=geos.some(g=>!!g.index!==!!geos[0].index);
      const geometry=geos.length===1?geos[0]:mergeGeometries(
        mixed?geos.map(g=>g.index?g.toNonIndexed():g):geos
      );
      geometry.computeBoundingBox();
      const part=mesh(obj,geometry,mat,0,0,0);
      if(mat instanceof T.MeshBasicMaterial && mat.transparent){part.raycast=()=>{};part.userData.contact=true;}
      if(mat instanceof T.MeshStandardMaterial){
        part.castShadow=!mat.transparent;
        part.receiveShadow=true;
      }
      if(geos.length>1)geos.forEach(g=>g.dispose());
    }
  }
  for(const {parent,part} of kit.joints)parent.add(part);
  // The shell flexes independently of the fixed lower housing.
  const mouseShell=mesh(mouse,lid,shellFinish,0,0,0);
  mouseShell.castShadow=mouseShell.receiveShadow=true;
  return {root,pieces,figure,wood,finishes,desk:frame,fans,cube,cubies,
    mouse,mouseShell,wheel,dpi,tray,passengers:[keys,mouse,pad]};
}

import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import webcamPhoto from "./camera.webp";
import { workstation } from "./workstation";
import cubePhoto from "./puzzle.webp";

import crew from "./crew.webp";
import displayPhoto from "./display.webp";

type Point = [number,number,number];
type Finish = string | T.Material;
function makeTools(manager:T.LoadingManager) {
  const loader=new T.TextureLoader(manager);
  const root=new T.Group();
  const pieces:T.Group[]=[];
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
  return {mesh,group,box,ball,rod,wire,paint,texture,project,finish,print,shadow,item,root,pieces,ink,edge,satin,rubber,glass,luminous,metal,shade};
}
export type Kit=ReturnType<typeof makeTools>;
type Quad = [number,number,number,number,number,number,number,number];
export function buildDesk(manager:T.LoadingManager){
  const kit=makeTools(manager);
  const {mesh,box,ball,rod,texture,project,finish,print,shadow,item,root,pieces,ink,edge,satin,rubber,glass,luminous,metal}=kit;
  const frame=workstation(kit);

  const monitor=item(2.4,74,-4.4);
  const rise=(x:number)=>x*x/340;
  function curved(w:number,h:number,y:number,z:number,c:Finish,mode:"panel"|"chin"|"bar"){
    const geo=new T.PlaneGeometry(w,h,80,2);
    const {position,uv}=geo.attributes;
    for(let i=0;i<position.count;i++){
      position.setZ(i,rise(position.getX(i)));
      if(mode==="panel")continue;
      const u=uv.getX(i),v=1-uv.getY(i),bow=4*u*(1-u);
      const top=mode==="chin"?446-8*u-5*bow:416-6*u-7*bow;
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
  const lcd=texture(crew.src);
  const screen=(map:T.Texture,intensity:number)=>new T.MeshPhysicalMaterial({
    color:0x0b1016,emissive:0xd4edff,emissiveMap:map,emissiveIntensity:intensity,roughness:.36,clearcoat:.24,clearcoatRoughness:.21,
  });
  curved(53.35,28.38,25.15,1.18,screen(lcd,.95),"panel");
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
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    if(!x&&!y&&!z)continue;
    box(cube,ink,x*1.88,y*1.88,z*1.88,1.78,1.78,1.78,.27);
    faces.forEach(([q],face)=>{
      const axis=Math.floor(face/2),side=face%2?-1:1;
      if([x,y,z][axis]!==side)return;
      const center:Point=[x*1.88,y*1.88,z*1.88];center[axis]+=side*.697;
      const tile=box(cube,tileMaterials[face],...center,1.859,1.859,.49,.204);
      if(axis===0)tile.rotation.y=side*Math.PI/2;
      if(axis===1)tile.rotation.x=-side*Math.PI/2;
      const col=axis===0?z:x,row=axis===1?z:-y;
      if(q)project(tile.geometry,cubePhoto,q,(a,b)=>[(col+1.5+a*.40)/3,(row+1.5-b*.40)/3]);
    });
  }
  shadow(cube,0,-2.82,0,11,11);

  pieces.push(frame);
  // Merge only within an item. This keeps the 104 separate key tops and
  // individual fan blades cheap to draw without losing per-object picking.
  for(const obj of pieces){
    obj.updateWorldMatrix(true,true);
    const inverse=obj.matrixWorld.clone().invert();
    const batches=new Map<T.Material,T.BufferGeometry[]>();
    obj.traverse(m=>{
      if(!(m instanceof T.Mesh))return;
      const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));

      if(!batches.has(m.material))batches.set(m.material,[]);
      batches.get(m.material)!.push(geo);
    });
    obj.clear();
    for(const [mat,geos] of batches){
      const geometry=mergeGeometries(geos);
      geometry.computeBoundingBox();
      const part=mesh(obj,geometry,mat,0,0,0);
      if(mat instanceof T.MeshBasicMaterial && mat.transparent){part.raycast=()=>{};part.userData.contact=true;}
      if(mat instanceof T.MeshStandardMaterial){
        part.castShadow=!mat.transparent;
        part.receiveShadow=true;
      }
      geos.forEach(g=>g.dispose());
    }
  }
  return {root,pieces};
}
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { workstation } from "./workstation";

import crew from "./crew.webp";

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
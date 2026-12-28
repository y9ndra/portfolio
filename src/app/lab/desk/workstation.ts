import * as T from "three";
import type {Kit} from "./model";

// Texture frequencies are in cm so that end panels and edge banding read at the same scale.
function weave({paint}:Kit){
  let seed=771;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const cloth=paint(768,768,c=>{
    c.fillStyle="#939497"; c.fillRect(0,0,768,768);
    for(let i=0;i<54000;i++){
      const l=2+random()**2*74;
      c.fillStyle=random()>.5?"#11121b28":"#fdfbf832";
      c.fillRect(random()*768,random()*768,i%2?1:l,i%2?l:1);
    }
  });
  cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.anisotropy=8;
  return cloth;
}

export function workstation(kit:Kit){
  const {root,group,box,rod,shadow,mesh,paint,metal,ink,satin,rubber}=kit;
  const g=group(root);
  const map=weave(kit);
  const laminate=new T.MeshStandardMaterial({map,color:"#878a8e",bumpMap:map,bumpScale:.026,roughness:.62});
  function panel(x:number,y:number,z:number,w:number,h:number,d:number){
    const geo=box(g,laminate,x,y,z,w,h,d,.105).geometry;
    const {position:p,normal:n,uv}=geo.attributes;
    for(let i=0;i<p.count;i++){
      const u=Math.abs(n.getX(i))>.6?p.getZ(i):p.getX(i);
      const v=Math.abs(n.getY(i))>.6?p.getZ(i):p.getY(i);
      uv.setXY(i,(u+x+y)/21,(v+z)/21);
    }
  }
  panel(0,73.1,0,80,1.8,45);
  panel(0,6,0,79,2,43);
  panel(0,64,15.5,74.8,1.6,34);
  panel(13,32,-7.5,49.6,1.6,27);
  panel(-11,19.1,-7.5,1.6,24.2,27);
  panel(0,67,-20,75.6,10.4,1.6);
  for(const s of [-1,1]){
    panel(38.6*s,39.6,0,1.6,65.2,42);
    box(g,metal,37.72*s,64.15,0,.15,2.1,37,.04);
    box(g,ink,37.6*s,64.1,0,.1,1.72,37);
    box(g,metal,37.49*s,64,15.3,.18,1.32,34,.04);
    for(const z of [-16,16]){
      const x=s*35.5;
      // Twin rubber wheels on a recessed metal swivel.
      rod(g,satin,[x,3.5,z],[x,4.97,z],1.37,1.56);
      box(g,metal,x,4.9,z,4,.2,4,.06);
      for(const sign of [-1,1]){
        rod(g,rubber,[x+.18*sign,2,z],[x+1.37*sign,2,z],2,1.98,40);
        rod(g,satin,[x+1.37*sign,2,z],[x+1.46*sign,2,z],1.58,1.45,40);
        rod(g,ink,[x+1.46*sign,2,z],[x+1.5*sign,2,z],.48);
      }
      shadow(g,x,.012,z,11,9);
      for(const y of [8.6,70.2]){
        rod(g,satin,[s*39.39,y,z],[s*39.45,y,z],.39);
        box(g,ink,s*39.46,y,z,.025,.085,.58).rotation.x=.7;
      }
    }
  }
  const fade=paint(256,256,c=>{
    const a=c.createLinearGradient(0,0,0,256);
    a.addColorStop(0,"#10090abb");a.addColorStop(.54,"#110c0e75");a.addColorStop(1,"#14100d00");
    c.fillStyle=a;c.fillRect(0,0,256,256);
    const b=c.createLinearGradient(0,0,256,0);
    b.addColorStop(0,"#110a0999");b.addColorStop(.13,"#110a0900");
    b.addColorStop(.88,"#110a0900");b.addColorStop(1,"#110a0999");
    c.fillStyle=b;c.fillRect(0,0,256,256);
  });
  const ao=new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false});
  for(const [x,y,z,w,d] of [[13.8,7.015,0,48,42],[13,32.815,-7.5,49.45,26.9],[0,64.815,11,74.6,25]]){
    mesh(g,new T.PlaneGeometry(w,d),ao,x,y,z).rotation.x=-Math.PI/2;
  }
  shadow(g,0,.01,0,99,66);
  shadow(g,0,.024,4,93,51);
  shadow(g,0,64.818,13,74,28);
  return g;
}
import * as T from "three";
import type {Kit} from "./model";

export function cabinet(kit:Kit){
  const {item,mesh,box,group,rod,paint,ink,satin,edge,metal,rubber,shadow,luminous,print,wire}=kit;
  const g=item(-26.7,7,8.5);
  const steel=new T.MeshStandardMaterial({color:"#202126",roughness:.48,metalness:.64});
  const black=new T.MeshStandardMaterial({color:"#090a0d",roughness:.73});
  // A perforated skin in front of a second, load-bearing honeycomb. At distance
  // the mip levels converge to the open-area fraction instead of moiré bands.
  function perforation(w:number,h:number,step:number,lit=false){
    const map=paint(1024,1024,c=>{
      c.fillStyle="white";c.fillRect(0,0,1024,1024);
      c.globalCompositeOperation="destination-out";
      const cols=Math.round(w/step),rows=Math.round(h/step/2)*2;
      for(let j=0;j<=rows;j++)for(let i=-1;i<=cols;i++){
        const x=(i+(j%2)*.5)/cols*1024,y=j/rows*1024;
        c.beginPath();
        if(step<.5)c.ellipse(x,y,440/cols,440/rows,0,0,Math.PI*2);
        else for(let k=0;k<6;k++)c.lineTo(x+Math.sin(k*Math.PI/3)*509/cols,y+Math.cos(k*Math.PI/3)*509/rows);
        c.fill();
      }
    });
    return new T.MeshStandardMaterial({map,color:"#1e2023",roughness:.57,metalness:.48,
      transparent:lit,depthWrite:!lit,alphaTest:lit?0:.38,side:T.DoubleSide});
  }
  // Folded chassis, recessed back and separate removable side skins.
  for(const y of [1.65,44.75])box(g,steel,0,y,-.8,19.95,.48,38.2,.09);
  for(const s of [-1,1]){
    for(const z of [-19.24,16.93]){
      box(g,steel,9.27*s,23.18,z,1,43,1.29,.06);
      const footZ=z>0?11.2:-16.5;
      rod(g,black,[s*8.1,0,footZ],[s*8.1,1.45,footZ],1.36,1.57);
      rod(g,rubber,[s*8.1,0,footZ],[s*8.1,.31,footZ],1.4);
    }
    box(g,satin,s*9.67,23.2,18.83,.56,43.55,2.23,.14);
    for(const y of [3.1,43.1]){
      rod(g,satin,[-9.91,y,17.7*s],[-10.22,y,17.7*s],.43);
      box(g,rubber,-10.23,y,17.7*s,.025,.084,.58);
    }
  }
  box(g,black,0,23,16.35,19.2,43,.28);
  box(g,steel,9.83,23.1,-.78,.34,42.5,38.3,.12);
  box(g,steel,0,23.1,-19.82,19.6,42.8,.28,.05);
  const smoked=new T.MeshPhysicalMaterial({color:"#171820",transparent:true,opacity:.61,
    roughness:.1,metalness:.16,clearcoat:1,depthWrite:false,side:T.DoubleSide});
  box(g,smoked,-9.83,23.1,-.82,.28,42.45,38.3,.1);
  for(const z of [-19.25,17.51])box(g,black,-9.92,23.1,z,.07,42.5,1.37);
  box(g,black,0,6.2,-4,18.3,8.63,30,.09);
  box(g,steel,6.86,26,-4,.27,30,27);
  box(g,"#15201f",6.57,26,-6,.36,28,24);
  for(let k=0;k<2;k++)box(g,ink,5,31,k*1.6,3.25,12,.9,.1);
  for(let j=0;j<24;j++)box(g,metal,4,30,-12.4+j*.24,4.6,9.8,.085);
  box(g,satin,0,20,-6.4,15.36,3.55,24,.2);
  for(let j=0;j<46;j++)box(g,edge,-7.72,20,-17+j*.46,.13,1.3,.16);
  wire(g,rubber,.62,[-4,9,8],[-4,13,9],[-6,17,7],[-6,20,4]);
  wire(g,ink,.65,[4,11,10],[3,23,11],[3,29,7],[6,29,4]);
  const glow=paint(512,512,c=>{
    const a=c.createConicGradient(-1.31,256,256);
    ["#37be7d","#45b4fa","#c768e3","#f44351","#f5422c","#f4851c","#37be7d"].forEach((col,i)=>a.addColorStop(i/6,col));
    c.fillStyle=a;c.fillRect(0,0,512,512);
    const falloff=c.createRadialGradient(256,256,0,256,256,256);
    falloff.addColorStop(0,"#0002");falloff.addColorStop(.41,"#0001");falloff.addColorStop(.7,"#000b");falloff.addColorStop(1,"#000e");
    c.fillStyle=falloff;c.fillRect(0,0,512,512);
  });
  const blades=new T.MeshStandardMaterial({map:glow,emissiveMap:glow,emissive:0xffffff,emissiveIntensity:2.45,roughness:.45,side:T.DoubleSide});
  const hub=new T.MeshStandardMaterial({map:glow,emissiveMap:glow,emissive:0xffffff,emissiveIntensity:2});
  const rotors:T.Group[]=[];
  function fan(parent:T.Group){
    const rotor=kit.joint(g);
    rotor.position.copy(parent.position);
    rotor.quaternion.copy(parent.quaternion);
    rotor.scale.copy(parent.scale);
    rotors.push(rotor);
    rod(parent,black,[0,0,-1.1],[0,0,-.67],6,6,68);
    mesh(parent,new T.TorusGeometry(5.86,.29,10,64),satin,0,0,0);
    for(let j=0;j<9;j++){
      const blade=new T.PlaneGeometry(1,1,12,18);
      const {position,uv}=blade.attributes;
      for(let i=0;i<uv.count;i++){
        const t=uv.getY(i),u=uv.getX(i);
        const r=1.2+4.37*t-.4*u**5*t**4;
        const a=j*Math.PI*2/9+u*(.58+.17*(1-t))-.6*t*t;
        const x=r*Math.cos(a),y=r*Math.sin(a);
        position.setXYZ(i,x,y,(u-.5)*.85+.15*Math.sin(Math.PI*t));
        uv.setXY(i,x/11.6+.5,y/11.6+.5);
      }
      blade.computeVertexNormals();mesh(rotor,blade,blades,0,0,0);
    }
    rod(parent,black,[0,0,0],[0,0,.56],1.74,1.63,52);
    const ring=new T.RingGeometry(1.25,1.66,64);
    const pos=ring.attributes.position;
    for(let i=0;i<pos.count;i++)ring.attributes.uv.setXY(i,.5+pos.getX(i)*.13,.5+pos.getY(i)*.13);
    mesh(rotor,ring,hub,0,0,.62);
    rod(parent,satin,[0,0,.55],[0,0,.59],1.36,1.35,48);
  }
  [9,22.1,35.2].forEach((y,i)=>{
    const f=group(g,0,y,18.04);f.rotation.z=i*1.61-.27;fan(f);
  });
  const cooler=group(g,1,30,-9.7);cooler.rotation.y=-Math.PI/2;cooler.scale.setScalar(.81);fan(cooler);
  mesh(g,new T.PlaneGeometry(18.82,42.56),perforation(19,43,1.29,true),0,23.2,19.08);
  const front=new T.PlaneGeometry(19.04,43.1,72,1);
  const p=front.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,-.61*Math.pow(Math.abs(p.getX(i))/9.52,18));
  front.computeVertexNormals();
  mesh(g,front,perforation(19,43,.192,true),0,23.2,20.02);
  box(g,black,0,3.45,20.05,6.45,1.5,.12,.045);
  print(g,"ANT ESPORTS",0,3.45,20.13,6.21,1.59);
  mesh(g,new T.PlaneGeometry(15,25),perforation(15,25,.33),0,45.02,-4.71).rotation.x=-Math.PI/2;
  box(g,satin,0,45.07,13,17.5,.15,3.22,.06);
  for(const x of [-6.4,-4,-1.6]){
    box(g,metal,x,45.17,13,1.68,.06,.78,.026);
    box(g,black,x,45.21,13,1.55,.06,.69);
    box(g,x===-1.6?"#17478d":edge,x,45.25,13,1.21,.04,.25);
  }
  for(const x of [.6,2.2])rod(g,black,[x,45.1,13],[x,45.22,13],.31);
  rod(g,metal,[5.76,45.1,13],[5.76,45.25,13],1.08);
  rod(g,ink,[5.76,45.26,13],[5.76,45.29,13],1);
  rod(g,luminous("#71b8d4"),[5.76,45.29,13],[5.76,45.32,13],.14);
  mesh(g,new T.PlaneGeometry(11.8,12.3),perforation(12,12,.7),-2.48,36.5,-20.01).rotation.y=Math.PI;
  box(g,metal,6.16,35.5,-20.06,4.2,15,.26,.05);
  for(let i=0;i<6;i++){
    for(const dx of [-.8,.8])box(g,black,6.16+dx,30.7+i*2,-20.25,.94,1.62,.16,.04);
  }
  for(let i=0;i<7;i++){
    box(g,black,0,13+i*2,-20.03,15.7,1.58,.24,.05);
    for(let j=0;j<12;j++)box(g,edge,-6.9+j*.91,13+i*2,-20.19,.61,.96,.13,.04);
  }
  box(g,black,0,6,-20,16,7,.27,.08);
  box(g,edge,2.64,6,-20.2,3.74,2.2,.4,.15);
  box(g,rubber,2.64,6,-20.46,3.21,1.66,.21,.08);
  shadow(g,0,.025,-5,21.8,33.7);
  return {cabinet:g,rotors,blades,hub};
}

import * as T from "three";
import type {Kit} from "./model";

export function mousepad({item,paint,mesh,box,shadow,rubber}:Kit){
  const pad=item(23.6,64.81,20);
  const cloth=paint(768,672,c=>{
    c.fillStyle="#222225";
    c.fillRect(0,0,768,672);
    for(let i=-672;i<768;i+=4){
      c.strokeStyle=i%8?"#ffffff0c":"#00000036";
      c.beginPath();c.moveTo(i,0);c.lineTo(i+672,672);c.stroke();
    }
    c.strokeStyle="#66666a";
    c.setLineDash([4,3]);
    c.beginPath();c.roundRect(6,6,756,660,31);c.stroke();
    c.translate(703,336);c.rotate(Math.PI/2);
    c.fillStyle="#aaa9a6";c.textAlign="center";c.font="bold 21px Arial";
    c.fillText("amazon basics",0,0);
  });
  const fabric=new T.MeshStandardMaterial({map:cloth,bumpMap:cloth,bumpScale:.009,roughness:.91});
  function mat(material:T.Material,y:number,depth:number,inset:number){
    const shape=new T.Shape();
    const w=13-inset,d=11.4-inset,r=1.08-inset;
    shape.moveTo(-w+r,-d);
    shape.lineTo(w-r,-d);shape.quadraticCurveTo(w,-d,w,-d+r);
    shape.lineTo(w,d-r);shape.quadraticCurveTo(w,d,w-r,d);
    shape.lineTo(-w+r,d);shape.quadraticCurveTo(-w,d,-w,d-r);
    shape.lineTo(-w,-d+r);shape.quadraticCurveTo(-w,-d,-w+r,-d);
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelSize:.035,bevelThickness:.035,bevelSegments:2});
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/26,.5+p.getY(i)/22.8);
    mesh(pad,geo,material,0,y,0).rotation.x=-Math.PI/2;
  }
  mat(rubber,.035,.23,0);
  mat(fabric,.30,.055,.08);
  const cushion=box(pad,rubber,-10,.77,0,5.6,1.15,22.2,.56);
  const pos=cushion.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const crown=1-(pos.getX(i)/2.8)**2;
    pos.setY(i,pos.getY(i)+Math.max(0,pos.getY(i))*.72*crown);
  }
  cushion.geometry.computeVertexNormals();
  shadow(pad,0,.014,0,29,26);
  return pad;
}

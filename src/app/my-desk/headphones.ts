import * as T from "three";
import type {Kit} from "./model";

type Point = [number, number, number];
type Profile = [number, number][];
const tau = 2 * Math.PI;

// Connect successive cross sections, sharing the seam normals all the way around.
function loft(rings: Point[][]) {
  const count = rings[0].length;
  const index: number[] = [];
  for (let row = 1; row < rings.length; row++) {
    const start = (row - 1) * count;
    for (let i = 0; i < count; i++) {
      const a = start + i, b = start + (i + 1) % count;
      index.push(a, b, a + count, b, b + count, a + count);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(rings.flat(2), 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(2 * rings.length * count), 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function contour(corners: Profile, radius: number): Profile {
  const points = corners.map(([x, y]) => new T.Vector2(x, y));
  return points.flatMap((p, i) => {
    const offset = (q: T.Vector2) => p.clone().lerp(q, Math.min(.43, radius / p.distanceTo(q)));
    const a = offset(points[(i + points.length - 1) % points.length]);
    const b = offset(points[(i + 1) % points.length]);
    return new T.QuadraticBezierCurve(a, p, b).getPoints(5).map(v => v.toArray());
  });
}

function band({mesh, paint, rod, rubber, satin}: Kit, parent: T.Group, graphite: T.Material, leather: T.Material) {
  // The side rails flare into the cups. Keep a separate soft pad under the crown.
  const arch = new T.CatmullRomCurve3([
    [-7.25, 7.4], [-7.86, 10.7], [-7.96, 14.2], [-7.12, 17.4], [-5.28, 19.6],
    [-2.9, 20.8], [0, 21.17], [2.9, 20.8], [5.28, 19.6], [7.12, 17.4],
    [7.96, 14.2], [7.86, 10.7], [7.25, 7.4]
  ].map(([x,y]) => new T.Vector3(x,y,0)));
  function point(t: number, depth: number, z: number): Point {
    const p = arch.getPointAt(t), v = arch.getTangentAt(t);
    return [p.x - v.y * depth, p.y + v.x * depth, z];
  }
  function width(t: number) {
    return 1.7 + .95 * Math.exp(-Math.min(t, 1 - t) * 15);
  }
  function strip(start: number, end: number, n: number, profile: Profile, mat: T.Material, padded = false) {
    const sections = Array.from({length:n + 1}, (_, i) => {
      const t = T.MathUtils.lerp(start, end, i / n);
      const blend = padded ? Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - Math.min(i, n-i)/6)**2)) : 1;
      return profile.map(([d,z]) => point(t, padded ? -.32 + d * blend : d, z * width(t) * blend));
    });
    mesh(parent, loft(sections), mat, 0, 0, 0);
  }
  const rail: Profile = [[-.37,-.95],[-.32,-1],[.09,-1],[.32,-.8],[.41,-.66],
    [.49,-.28],[.5,0],[.49,.28],[.41,.66],[.32,.8],[.09,1],[-.32,1],[-.37,.95],[-.37,-.95]];
  strip(0, 1, 76, rail, graphite);
  strip(.265, .735, 48, Array.from({length:25}, (_,i) => {
    const a = tau * i / 24;
    return [-.62 + .76 * Math.cos(a), .91 * Math.sin(a)];
  }), leather, true);
  for (const s of [-1,1]) {
    strip(.025, .975, 56, [[.406, s*.685-.013],[.422,s*.685+.013],[.406,s*.685-.013]], rubber);
  }
  const mark = paint(512, 100, c => {
    c.fillStyle = "#62cfe8";
    c.font = "italic 900 76px Arial";
    c.textAlign = "center";
    c.fillText("Cosmic Byte", 256, 78, 498);
  });
  const lettering = new T.MeshStandardMaterial({map:mark,alphaTest:.42,emissiveMap:mark,emissive:0x667777});
  for (const side of [-1, 1]) {
    const at = (t: number) => side < 0 ? t : 1-t;
    for (const t of [.19, .218, .255]) {
      strip(at(t)-.0012, at(t)+.0012, 1, rail.map(([d,z]) => [d*1.038,z*1.012]), satin);
    }
    for (const z of [-1.2,1.2]) {
      rod(parent, satin, point(at(.235),-.36,z), point(at(.235),-.44,z), .14, .115);
      rod(parent, rubber, point(at(.235),-.44,z), point(at(.235),-.46,z), .057, .057, 6);
    }
    const decal = new T.PlaneGeometry(1,1,24,4);
    const {position:p,uv} = decal.attributes;
    for (let i=0; i<p.count; i++) {
      const t = at(.133 + (uv.getX(i)-.5)*.104);
      const z = (uv.getY(i)-.5)*.88*side;
      p.setXYZ(i, ...point(t,.513-.029*z*z,z));
    }
    decal.computeVertexNormals();
    mesh(parent,decal,lettering,0,0,0);
  }
}

function cushion({mesh, paint, rubber}: Kit, cup: T.Group, leather: T.Material) {
  // Cross section from the clamped leather hem over the padded lip into the ear well.
  const sections: Point[] = [
    [4.04,4.94,-.22], [4.22,5.13,-.35], [4.28,5.19,-.51], [4.2,5.1,-.58],
    [4.32,5.22,-.68], [4.4,5.27,-.95], [4.42,5.28,-1.21], [4.38,5.23,-1.52],
    [4.26,5.1,-1.91], [4.05,4.91,-2.23], [3.76,4.63,-2.46], [3.43,4.28,-2.58],
    [3.08,3.94,-2.61], [2.75,3.62,-2.53], [2.5,3.39,-2.34], [2.29,3.2,-2.02],
    [2.22,3.12,-1.58], [2.25,3.14,-1.06], [2.37,3.23,-.46], [2.46,3.32,-.26]
  ];
  const pad = loft(sections.map(([w,h,z]) => Array.from({length:192}, (_,i): Point => {
    const a = -tau*i/192;
    const fold = Math.cos(a*39 + 2.4*Math.sin(a*7) + z*Math.sin(a*3));
    const crease = (.03 - .135 * ((1+fold)*.5)**4) * Math.exp(-(((z+1.07)/.68)**2));
    return [(w+crease)*Math.cos(a), (h+crease)*Math.sin(a), z];
  })));
  mesh(cup, pad, leather, 0, 0, 0);
  const grille = paint(256,256,c => {
    c.fillStyle = "#0e1015";
    c.fillRect(0,0,256,256);
    for (let j = 0; j < 32; j++) for (let i = 0; i < 26; i++) {
      c.beginPath();
      c.ellipse(10*i+5*(j%2),8*j,2.55,2.1,0,0,tau);
      c.fillStyle = "#399ac9";
      c.fill();
    }
  });
  const fabric = new T.MeshStandardMaterial({map:grille,emissiveMap:grille,emissive:0x283344,roughness:.9});
  const speaker = mesh(cup,new T.CircleGeometry(1,48),fabric,0,0,-.33);
  speaker.scale.set(2.6,3.48,1);
  speaker.rotation.y = Math.PI;
  mesh(cup,new T.TorusGeometry(1,.012,6,80),rubber,0,0,-.56).scale.set(4.24,5.14,1);
}

// Local +Z points out of the earcup. The two moulded wings frame a recessed
// light diffuser, so the louvres actually occlude it as the view turns.
function shell({mesh,paint,satin,rubber}: Kit, cup: T.Group, graphite: T.Material) {
  const cover = new T.Group();
  cup.add(cover);
  cover.rotation.z = -.2;
  const rim = contour([[-1.55,-5.2],[1.6,-4.55],[4.12,-2.3],[4.32,2.35],
    [1.55,5.2],[-1.6,4.55],[-4.12,2.3],[-4.32,-2.35]], 1.45);
  function mould(outline: Profile, levels: Point[], mat: T.Material) {
    const g = loft(levels.map(([sx,sy,z]) => outline.map(([x,y]): Point => [x*sx,y*sy,z])));
    mesh(cover, g, mat, 0, 0, 0);
  }
  mould(rim, [[0,0,-.25],[.94,.94,-.25],[.98,.98,-.22],[1,1,-.08],
    [1,1,.6],[.99,.99,.72],[.94,.95,.87],[0,0,.87]], graphite);
  mould(rim, [[1.002,1.002,.06],[1.002,1.002,.14]], rubber);
  mould(rim, [[.963,.972,.77],[.973,.975,.98],[.946,.963,1.12],[0,0,1.12]], satin);
  mould(rim, [[.941,.953,1.04],[.949,.964,1.23],[.916,.942,1.39],
    [.73,.852,2.14],[.66,.81,2.26],[.6,.78,2.28],[0,0,2.28]], graphite);

  const wing = contour([[-1.13,-3.76],[-1.08,2.73],[1.16,4.53],[-1.26,4.01],
    [-3.74,2.03],[-3.77,-2.01]],.37);
  for (const side of [-1,1]) {
    const sections = [[1,1.28],[1,1.48],[.93,1.8],[.67,2.42],[.48,2.73],[.42,2.78],[.38,2.79],[.38,2.26]];
    mesh(cover, loft(sections.map(([k,z]) => wing.map(([x,y]): Point =>
      [side*((x+1.09)*k-1.09),side*(y*(.83+.17*k)-.33*(1-k)),z]))), graphite, 0,0,0);
  }
  const light = paint(128,384,c => {
    c.fillStyle="#090914";
    c.fillRect(0,0,128,384);
    for (let i=0; i<5; i++) {
      const y = 54+i*69;
      const g=c.createRadialGradient(66,y,1,66,y,59);
      g.addColorStop(0,"#ddfaff");g.addColorStop(.19,"#53dfff");
      g.addColorStop(.43,"#0973ff");g.addColorStop(.74,"#241695");g.addColorStop(1,"#17156800");
      c.fillStyle=g;c.fillRect(0,y-59,128,118);
    }
  });
  const glow = new T.MeshStandardMaterial({map:light,emissiveMap:light,emissive:0xffffff,emissiveIntensity:1.45});
  const diffuser = new T.PlaneGeometry(2.21,6.9);
  const p=diffuser.attributes.position;
  for (let i=0; i<p.count; i++) p.setY(i,p.getY(i)-.64*p.getX(i));
  diffuser.computeVertexNormals();
  mesh(cover,diffuser,glow,0,0,2.31);
  for (let i=0; i<=5; i++) {
    const y=(i-2.5)*1.24;
    const blade = contour([[-1.16,-.17],[1.16,-.17],[1.16,.17],[-1.16,.17]],.048);
    const ribs = [[2.3,1.3],[2.66,1.3],[2.84,1.09],[2.87,.96],[2.87,0]];
    mesh(cover,loft(ribs.map(([z,w]) => blade.map(([u,v]): Point =>
      [u,y + v*w - .64*u + .18*(z-2.87),z]))),graphite,0,0,0);
  }
}

function microphone({mesh,box,rod,satin,rubber}: Kit, set: T.Group, graphite: T.Material) {
  rod(set,rubber,[5.99,3.98,3.57],[7.39,3.98,3.57],.86);
  rod(set,satin,[6.86,3.98,3.57],[7.46,3.98,3.57],.7,.58);
  const path = new T.CatmullRomCurve3([
    new T.Vector3(6.86,3.98,3.57), new T.Vector3(6.64,3.53,5.72),
    new T.Vector3(5.16,3.28,8.79), new T.Vector3(2.44,3.59,11.36),
    new T.Vector3(.4,3.88,12.87)
  ]);
  const profile = contour([[-.23,-.41],[.23,-.41],[.23,.41],[-.23,.41]],.15);
  const boom = loft(path.getSpacedPoints(28).map((p,i) => {
    const v=path.getTangentAt(i/28);
    return profile.map(([w,h]): Point => [p.x + w*v.z,p.y + h,p.z - w*v.x]);
  }));
  // Fold the microphone back around its hinge for storage.
  const hinge = new T.Group();
  hinge.position.set(6.86,3.98,3.57);
  hinge.rotation.x = -1.28;
  set.add(hinge);
  const arm = new T.Group();
  arm.position.copy(hinge.position).negate();
  hinge.add(arm);
  mesh(arm,boom,graphite,0,0,0);
  const tip = new T.Group();
  arm.add(tip);
  tip.position.set(.16,3.92,13.03);
  tip.rotation.order="YXZ";
  tip.rotation.set(-.12,-.956,0);
  box(tip,graphite,0,0,0,.84,1.11,2.92,.26);
  for (const s of [-1,1]) {
    box(tip,rubber,s*.42,0,0,.05,.64,2.04,.024);
    for (let i=-1; i<=1; i++) {
      box(tip,graphite,s*.46,0,i*.53,.14,.79,.24,.052).rotation.x=.49;
    }
  }
}

export function headphones(kit: Kit) {
  const {item,group,shadow,rod,wire,rubber} = kit;
  const headset = item(12,32.81,-7.5);
  headset.rotation.y = -.26;
  const set = new T.Group();
  const graphite = new T.MeshStandardMaterial({color:"#36393e",roughness:.38,metalness:.26});
  const leather = new T.MeshStandardMaterial({color:"#232428",roughness:.53});
  band(kit,set,graphite,leather);
  for (const side of [-1,1]) {
    const cup=group(set,side*6.36,5.14,0);
    cup.rotation.order="ZYX";
    cup.rotation.set(0,side*Math.PI/2,-side*.115);
    shell(kit,cup,graphite);
    cushion(kit,cup,leather);
    shadow(headset,side*5.5,.025,6,11,12);
  }
  microphone(kit,set,graphite);
  rod(set,rubber,[7.58,2.36,-3.04],[7.77,1.04,-3.67],.43,.29);
  // The deeper ear pads lift the front slightly above the headband.
  set.rotation.set(-Math.PI/2 - .1786,0,.0078,"ZXY");
  set.position.z = 10;
  set.position.y = -new T.Box3().setFromObject(set,true).min.y;
  headset.add(set);
  set.updateMatrix();
  const plug = new T.Vector3(7.77,1.04,-3.67).applyMatrix4(set.matrix);
  wire(headset,rubber,.145,plug.toArray(),[8.1,.68,10.15],[9.6,.22,10.35],
    [12,.17,7.4],[13,.17,-1],[16,.17,-5],[19,.17,-2],[17,.17,3],[14,.17,4]);
  shadow(headset,0,.022,-9,14,5);
  shadow(headset,0,.016,0,26,26);
}

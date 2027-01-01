// Track one labelled sticker per edge or corner. Its face and position uniquely
// identify the piece's orientation. The sticker normal has magnitude 2.
export type Sticker={home:number[];current:number[]};
export type Turn={axis:number;layer:number;direction:number};

const moves:Turn[]=[];
for(let axis=0;axis<3;axis++)for(const layer of [-1,0,1])for(const direction of [1,-1]){
  moves.push({axis,layer,direction});
}

// Work relative to the centres. Turning the middle is equivalent to turning
// both outer slices the other way, with a free change of viewing orientation.
function rotate(point:number[],{axis,layer,direction}:Turn){
  if(Math.sign(point[axis])!==layer && layer!==0)return point;
  if(layer===0 && point[axis]===0)return point;
  const result=point.slice(),i=(axis+1)%3,j=(axis+2)%3;
  const sign=layer===0?-direction:direction;
  result[i]=-sign*point[j];
  result[j]=sign*point[i];
  return result;
}

// Each kind has 24 sticker slots. Two slots fit in 576 states, so the
// transition tables can be shared across every four-piece pattern.
const pair=24*24;
function slots(corners:boolean){
  const keys=new Map<string,number>();
  const positions:number[][]=[];
  for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){
    const v=[x,y,z];
    if(x*x+y*y+z*z!==(corners?6:5))continue;
    keys.set(v.join(),positions.length);
    positions.push(v);
  }
  function id(v:number[]){
    const index=keys.get(v.join());
    if(index===undefined)throw Error("Invalid cube sticker");
    return index;
  }
  const steps=moves.map(move=>{
    const one=positions.map(p=>id(rotate(p,move)));
    return Uint16Array.from({length:pair},(_,i)=>one[Math.floor(i/24)]*24+one[i%24]);
  });
  return {id,steps};
}
const corner=slots(true),edge=slots(false);
const tables=new Map<number,Uint8Array>();

// Breadth-first distances to each solved pattern are lower bounds on the
// full solution. Taking their maximum never discards a shorter solution.
function pattern(pieces:Sticker[],kind:typeof corner){
  const {id,steps}=kind;
  const pack=(key:keyof Sticker)=>pieces.reduce((n,p)=>n*24+id(p[key]),0);
  const goal=pack("home"),key=goal+(kind===edge?pair*pair:0);
  let distance=tables.get(key);
  if(!distance){
    distance=new Uint8Array(pair*pair).fill(255);
    const queue=new Uint32Array(pair*pair);
    queue[0]=goal;
    distance[goal]=0;
    let end=1;
    for(let i=0;i<end;i++){
      const at=queue[i],a=Math.floor(at/pair),b=at%pair;
      for(const step of steps){
        const next=step[a]*pair+step[b];
        if(distance[next]!==255)continue;
        distance[next]=distance[at]+1;
        queue[end++]=next;
      }
    }
    tables.set(key,distance);
  }
  return {start:pack("current"),distance,steps};
}

// Parallel slices commute. Three equal turns reduce to one inverse turn,
// and two different slices in the same direction reduce to the third's inverse.
const followers=moves.map(a=>moves.flatMap((b,index)=>{
  if(a.axis!==b.axis)return [index];
  if(a.layer===b.layer)return a.direction===1&&b.direction===1?[index]:[];
  return a.layer<b.layer&&a.direction!==b.direction?[index]:[];
}));
const all=moves.map((_,i)=>i);
const otherAxes=[0,1,2].map(axis=>all.filter(i=>moves[i].axis!==axis));

export function shortestTurns(stickers:Sticker[],progress?:(depth:number)=>void):Turn[]{
  if(stickers.every(s=>s.home.join()===s.current.join()))return [];
  const corners=stickers.filter(p=>!p.home.includes(0));
  const groups=[
    ...[0,1,2].map(i=>pattern(stickers.filter(p=>p.home[i]===0),edge)),
    ...[-1,1].map(sign=>pattern(corners.filter(p=>Math.sign(p.home[0])===sign),corner))
  ];
  const states=[groups.map(g=>g.start)];
  const path:Turn[]=[];
  function search(depth:number,left:number,allowed:number[]):boolean{
    if(!left)return true;
    const state=states[depth];
    const next=states[depth+1]??=new Array<number>(groups.length);
    candidates:for(const m of allowed){
      for(let i=0;i<groups.length;i++){
        const {steps,distance}=groups[i],step=steps[m],p=state[i];
        const to=step[Math.floor(p/pair)]*pair+step[p%pair];
        if(distance[to]>=left)continue candidates;
        next[i]=to;
      }
      const turn=moves[m];
      const choices=depth&&path[depth-1].axis===turn.axis?otherAxes[turn.axis]:followers[m];
      path[depth]=turn;
      if(search(depth+1,left-1,choices))return true;
    }
    return false;
  }
  // Iterative deepening proves that no shorter path exists before returning.
  for(let limit=Math.max(...groups.map(g=>g.distance[g.start]));;limit++){
    // Only deeper searches benefit enough to justify building more tables.
    // Check the edges around each face and the two tetrahedra of corners.
    if(limit>=11&&groups.length===5){
      const edges=stickers.filter(p=>p.home.includes(0));
      for(const sign of [-1,1]){
        for(const axis of [0,1,2]){
          groups.push(pattern(edges.filter(p=>Math.sign(p.home[axis])===sign),edge));
        }
        groups.push(pattern(corners.filter(({home:[x,y,z]})=>Math.sign(x*y*z)===sign),corner));
      }
      states[0]=groups.map(g=>g.start);
    }
    if(limit>=11)progress?.(limit);
    if(search(0,limit,all))return path.slice(0,limit);
  }
}

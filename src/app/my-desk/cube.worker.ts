import {shortestTurns,type Sticker} from "./cube-search";

self.onmessage=(event:MessageEvent<Sticker[]>)=>{
  self.postMessage(shortestTurns(event.data,depth=>self.postMessage(depth)));
};

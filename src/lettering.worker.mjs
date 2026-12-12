import {sampleMask} from './lettering-engine.mjs';
self.onmessage=({data:{mask,width,height,diameter,gap}})=>{try{self.postMessage({points:sampleMask(mask,width,height,diameter,gap)})}catch(e){self.postMessage({error:String(e)})}};

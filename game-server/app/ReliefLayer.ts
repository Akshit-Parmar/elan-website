import {gamePath} from './gamePath';
import L from 'leaflet';
import {DEM_URL,TERRAIN_CREDIT,shadeTerrain} from '../lib/terrain';
export function createReliefLayer(onError:()=>void,onLoaded:()=>void){
 const pending=new Set<AbortController>();const controllers=new WeakMap<HTMLElement,AbortController>();const discarded=new WeakSet<HTMLElement>();let active=0;const queue:(()=>void)[]=[];let stopped=false;
 const pump=()=>{while(active<4&&queue.length&&!stopped){active++;queue.shift()!()}};
 const layer=new L.GridLayer({tileSize:256,maxNativeZoom:12,maxZoom:19,minZoom:2,opacity:.85,updateWhenIdle:true,updateWhenZooming:false,keepBuffer:1,pane:'terrainRelief',attribution:TERRAIN_CREDIT});
 (layer as L.GridLayer & {createTile:(coords:L.Coords,done:L.DoneCallback)=>HTMLElement}).createTile=(coords:L.Coords,done:L.DoneCallback)=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  queue.push(()=>{if(discarded.has(canvas)){active--;pump();return}const controller=new AbortController();pending.add(controller);controllers.set(canvas,controller);const timer=setTimeout(()=>controller.abort(),15000);
   (async()=>{try{
    const url=gamePath('/map/elevation/{z}/{x}/{y}.png').replace('{z}',String(coords.z)).replace('{x}',String(coords.x)).replace('{y}',String(coords.y));
    const response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error('Elevation unavailable');
    const bitmap=await createImageBitmap(await response.blob());if(stopped||discarded.has(canvas)){bitmap.close();return}
    const ctx=canvas.getContext('2d',{willReadFrequently:true})!;ctx.drawImage(bitmap,0,0,256,256);bitmap.close();
    const image=ctx.getImageData(0,0,256,256);const lat=Math.atan(Math.sinh(Math.PI*(1-2*(coords.y+.5)/2**coords.z)));
    image.data.set(shadeTerrain(image.data,256,256,156543.03392*Math.cos(lat)/2**coords.z));ctx.putImageData(image,0,0);onLoaded();done(undefined,canvas);
   }catch(e){if(!stopped&&!discarded.has(canvas)){onError();done(e as Error,canvas)}}finally{clearTimeout(timer);pending.delete(controller);active--;pump()}})();
  });pump();return canvas;
 };
 layer.on('tileunload',(event:L.TileEvent)=>{discarded.add(event.tile);controllers.get(event.tile)?.abort()});
 layer.on('remove',()=>{stopped=true;queue.length=0;pending.forEach(c=>c.abort())});
 return layer;
}

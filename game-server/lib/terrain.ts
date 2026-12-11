export const DEM_URL='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
export const TERRAIN_CREDIT='Elevation: Mapzen / AWS Terrain Tiles · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">USGS, SRTM & other sources</a>';
export function decodeElevation(r:number,g:number,b:number){return r*256+g+b/256-32768}
// Transparent hillshade: derive slope from actual elevations, accounting for latitude.
export function shadeTerrain(rgba:Uint8ClampedArray,width:number,height:number,metresPerPixel:number){
 const elevations=new Float32Array(width*height),out=new Uint8ClampedArray(rgba.length);
 for(let i=0;i<elevations.length;i++)elevations[i]=decodeElevation(rgba[i*4],rgba[i*4+1],rgba[i*4+2]);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x;if(elevations[i]<=0)continue;
  const dx=(elevations[y*width+Math.min(width-1,x+1)]-elevations[y*width+Math.max(0,x-1)])/(2*metresPerPixel);
  const dy=(elevations[Math.min(height-1,y+1)*width+x]-elevations[Math.max(0,y-1)*width+x])/(2*metresPerPixel);
  const light=Math.max(0,(-dx*-.5-dy*-.5+.7071)/Math.sqrt(dx*dx+dy*dy+1));
  const darkness=Math.max(0,Math.min(1,(.83-light)*1.35));
  out[i*4]=48;out[i*4+1]=61;out[i*4+2]=52;out[i*4+3]=Math.round(darkness*190);
 }
 return out;
}

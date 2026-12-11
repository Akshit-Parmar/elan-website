// Geographic hit testing includes holes and normalizes wrapped world longitudes.
export type Geometry={type:string;coordinates:any};
function ringContains(ring:number[][],lon:number,lat:number){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [x,y]=ring[i],[a,b]=ring[j];if((y>lat)!==(b>lat)&&lon<(a-x)*(lat-y)/(b-y)+x)inside=!inside}return inside}
export function containsPoint(geometry:Geometry,longitude:number,lat:number){const lon=((longitude+180)%360+360)%360-180;const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.type==='MultiPolygon'?geometry.coordinates:[];return polygons.some((rings:number[][][])=>ringContains(rings[0],lon,lat)&&!rings.slice(1).some(r=>ringContains(r,lon,lat)))}

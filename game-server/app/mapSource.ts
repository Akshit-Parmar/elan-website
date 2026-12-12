import {gamePath} from './gamePath.ts';
// Versioned, verified OpenFreeMap snapshot. Both renderers start tiles immediately,
// without waiting for the remote TileJSON discovery request. Update with the
// reviewed map snapshot when upgrading geographic data; old URLs stay cacheable.
export const MAP_SNAPSHOT='20261122_124456_pt';
export function vectorTileURL(origin=window.location.origin){
 return origin+gamePath('/map/vector/planet/'+MAP_SNAPSHOT+'/{z}/{x}/{y}.pbf');
}

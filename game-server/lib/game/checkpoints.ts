import {parseSave} from './save.ts';
import type {World} from './engine.ts';
export const saveKey='elan-offline-world-v1';
export const backupKey=saveKey+'-checkpoints';
type Store=Pick<Storage,'getItem'|'setItem'>;
export function checkpoints(storage:Store):World[]{try{const rows=JSON.parse(storage.getItem(backupKey)||'[]');if(!Array.isArray(rows))return [];return rows.slice(0,3).flatMap((r:unknown)=>{try{return [parseSave(JSON.stringify(r))]}catch{return []}})}catch{return []}}
export function persistWithCheckpoint(storage:Store,next:World){
 const previous=storage.getItem(saveKey);let valid:World|undefined;
 if(previous){try{valid=parseSave(previous)}catch{/* Keep malformed primary data out of recovery slots. */}}
 if(valid){const backups=[valid,...checkpoints(storage)].slice(0,3);storage.setItem(backupKey,JSON.stringify(backups))}
 // A failed write propagates: callers must show a visible warning and allow export.
 storage.setItem(saveKey,JSON.stringify(next));
}

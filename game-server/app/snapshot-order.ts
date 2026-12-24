// An earlier poll can finish after a decision response. Never roll the same
// authorized view backwards, but always accept a changed role or country.
export function acceptsSnapshot(current:any, next:any):boolean {
  if(!current || current.room!==next.room || current.country!==next.country ||
    current.admin!==next.admin || JSON.stringify(current.access)!==JSON.stringify(next.access))return true;
  return !(Number.isFinite(current.state?.version) && Number.isFinite(next.state?.version) && next.state.version<current.state.version);
}

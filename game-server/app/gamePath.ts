// Keep the downloadable offline build usable while hosting production under the summit.
export function gamePath(path:string){return (typeof location!=='undefined'&&(location.pathname==='/crisis-command'||location.pathname.startsWith('/crisis-command/'))?'/crisis-command':'')+path;}

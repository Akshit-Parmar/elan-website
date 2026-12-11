import {regionAt,type RegionData} from '../lib/localPlaces';
export const regionSnapshots=new Map<string,RegionData>();
// A coastal anchor may be identified by loaded administrative geometry only.
export function coastalCountry(lon:number,lat:number){for(const [code,data]of regionSnapshots)if(regionAt(data,lon,lat))return code;return ''}

import snapshots from '../data/admin1.json';
import {regionAt,type RegionData} from '../lib/localPlaces';
// Resolve coastal settlement anchors against more detailed administrative
// geometry before leaving the country unknown. Never infer it from the cabinet.
export function coastalCountry(lon:number,lat:number){for(const [code,data]of Object.entries(snapshots))if(regionAt(data as RegionData,lon,lat))return code;return ''}

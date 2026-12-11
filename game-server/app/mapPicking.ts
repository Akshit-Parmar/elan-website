import {rulesFor,type MapLayers} from './mapStyle';
import {placeKinds} from '../lib/localPlaces';
// Index only labels actually accepted by the renderer's collision layout.
// Weak keys allow old tile labels to be collected when tiles leave the cache.
export const labelPlaces=new WeakMap<Function,{name:string;kind:string;facility?:boolean}>();
export function pickableRulesFor(layers:MapLayers){const rules=rulesFor(layers);return {...rules,labelRules:rules.labelRules.map(rule=>!['place','poi'].includes(rule.dataLayer)?rule:{...rule,symbolizer:{place(layout:any,geom:any,feature:any){const labels=rule.symbolizer.place(layout,geom,feature);const p=feature.props,name=p['name:en']||p['name:latin']||p.name;if(typeof name==='string'&&(rule.dataLayer==='poi'||placeKinds.has(String(p.class))))for(const label of labels||[])labelPlaces.set(label.draw,{name,kind:String(p.subclass||p.class),facility:rule.dataLayer==='poi'});return labels}}})}}

import {PolygonSymbolizer,LineSymbolizer,CenteredTextSymbolizer,LineLabelSymbolizer,Padding,type PaintRule,type LabelRule} from 'protomaps-leaflet';
// Reveal geographic detail progressively; label padding reserves breathing room.
export const paintRules:PaintRule[]=[
 {dataLayer:'landcover',minzoom:7,symbolizer:new PolygonSymbolizer({fill:(_z,f)=>f?.props.class==='ice'?'#f4f4ed':f?.props.class==='sand'?'#e7d9b7':'#e8eddf'})},
 {dataLayer:'landuse',minzoom:10,symbolizer:new PolygonSymbolizer({fill:'#eeece5'})},
 {dataLayer:'park',minzoom:10,symbolizer:new PolygonSymbolizer({fill:'#dce9d2'})},
 {dataLayer:'water',symbolizer:new PolygonSymbolizer({fill:'#bcdce9'})},
 {dataLayer:'waterway',minzoom:4,symbolizer:new LineSymbolizer({color:'#75b3cd',width:z=>z<8?.8:1.5})},
 {dataLayer:'building',minzoom:14,symbolizer:new PolygonSymbolizer({fill:'#e1ddd5',stroke:'#d2cdc3',width:.4})},
 {dataLayer:'boundary',filter:(z,f)=>Number(f.props.admin_level)===2||(z>=4&&Number(f.props.admin_level)===4),symbolizer:new LineSymbolizer({color:'#899697',width:.9,dash:[3,3]})},
 {dataLayer:'transportation',minzoom:12,filter:(_z,f)=>!['rail','path','track'].includes(String(f.props.class)),symbolizer:new LineSymbolizer({color:'#ddd9cf',width:z=>z<15?2:4.5})},
 {dataLayer:'transportation',minzoom:12,filter:(_z,f)=>!['rail','path','track'].includes(String(f.props.class)),symbolizer:new LineSymbolizer({color:'#ffffff',width:z=>z<15?1.3:3.3})},
 {dataLayer:'transportation',minzoom:7,filter:(z,f)=>['motorway','trunk',...(z>=10?['primary']:[])].includes(String(f.props.class)),symbolizer:new LineSymbolizer({color:'#efcd91',width:z=>z<10?.8:z<14?2:4})},
 {dataLayer:'transportation',minzoom:14,filter:(_z,f)=>f.props.class==='rail',symbolizer:new LineSymbolizer({color:'#c2c4c2',width:.7,dash:[3,3]})},
 {dataLayer:'transportation',minzoom:14,filter:(_z,f)=>['path','track'].includes(String(f.props.class)),symbolizer:new LineSymbolizer({color:'#a29379',width:1,dash:[2,2]})},
 {dataLayer:'aeroway',minzoom:11,symbolizer:new LineSymbolizer({color:'#aaaeb4',width:3})},
 {dataLayer:'mountain_peak',minzoom:8,filter:(z,f)=>z>=11||Number(f.props.rank??99)<=2,symbolizer:{draw(ctx,geom){ctx.fillStyle='#806d51';for(const part of geom)for(const p of part){ctx.beginPath();ctx.moveTo(p.x,p.y-7);ctx.lineTo(p.x-4,p.y);ctx.lineTo(p.x+4,p.y);ctx.closePath();ctx.fill()}}}},
];
const text=(font:string,fill:string,pad:number)=>new Padding(pad,new CenteredTextSymbolizer({labelProps:['name:en','name:latin','name'],font,fill,stroke:'#faf9f5',width:1.5}));
const rank=(a:any,b:any)=>Number(a.rank??99)-Number(b.rank??99);
export const labelRules:LabelRule[]=[
 {dataLayer:'water_name',minzoom:5,symbolizer:text('italic 11px Arial','#347e9c',20)},
 {dataLayer:'waterway',minzoom:8,symbolizer:new LineLabelSymbolizer({labelProps:['name:en','name:latin','name'],font:'italic 11px Arial',fill:'#347e9c',stroke:'#eef7f9',width:2})},
 {dataLayer:'mountain_peak',minzoom:8,sort:rank,filter:(z,f)=>z>=11||Number(f.props.rank??99)<=2,symbolizer:text('11px Arial','#78664e',18)},
 {dataLayer:'place',maxzoom:7,sort:rank,filter:(_z,f)=>f.props.class==='country',symbolizer:text('500 12px Arial','#52636c',16)},
 {dataLayer:'place',minzoom:5,maxzoom:10,sort:rank,filter:(_z,f)=>f.props.class==='state',symbolizer:text('11px Arial','#7a8083',18)},
 {dataLayer:'place',minzoom:5,sort:rank,filter:(z,f)=>f.props.class==='city'&&(z>=8||Number(f.props.rank??99)<=2),symbolizer:text('12px Arial','#425862',14)},
 {dataLayer:'place',minzoom:10,sort:rank,filter:(_z,f)=>f.props.class==='town',symbolizer:text('11px Arial','#53656a',12)},
 {dataLayer:'place',minzoom:13,sort:rank,filter:(_z,f)=>['village','hamlet','locality','suburb','quarter','neighbourhood'].includes(String(f.props.class)),symbolizer:text('11px Arial','#71807f',10)},
 {dataLayer:'transportation_name',minzoom:15,symbolizer:new LineLabelSymbolizer({labelProps:['name:en','name:latin','name'],font:'10px Arial',fill:'#7b817f',stroke:'#ffffff',width:1.5})},
 {dataLayer:'poi',minzoom:15,sort:rank,symbolizer:text('10px Arial','#74816c',14)}
];

export type MapLayers={borders:boolean;water:boolean;roads:boolean;terrain:boolean};
export const defaultLayers:MapLayers={borders:true,water:true,roads:true,terrain:true};
export function rulesFor(layers:MapLayers){
 const enabled=(name:string)=>name==='boundary'?layers.borders:['waterway','water_name'].includes(name)?layers.water:['transportation','transportation_name','aeroway'].includes(name)?layers.roads:['mountain_peak','landcover','landuse','park'].includes(name)?layers.terrain:true;
 return {paintRules:paintRules.filter(r=>enabled(r.dataLayer)),labelRules:labelRules.filter(r=>enabled(r.dataLayer)&&(r.dataLayer!=='place'||layers.borders||r.minzoom!==5||r.maxzoom!==10))};
}

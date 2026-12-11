import { css, js } from "./map-assets";
import type { Point } from "./engine";
export type MapProps = {
  center: Point;
  radius: number;
  markers?: { id: number; lat: number; lon: number; done?: boolean }[];
  player?: Point;
  selectable?: boolean;
  onPin?: (p: Point) => void;
  onMarker?: (id: number) => void;
};
export function documentFor({
  center,
  radius,
  markers = [],
  player,
  selectable,
}: MapProps) {
  const config = JSON.stringify({
    center,
    radius,
    markers,
    player,
    selectable,
  }).replace(/</g, "\\u003c");
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}body,#map{margin:0;height:100vh;background:#202621}.leaflet-tile-pane{filter:grayscale(.88) invert(.94) hue-rotate(145deg) brightness(.78) contrast(.9)}.pin{background:#c2ff4d;color:#171d14;border:2px solid #222;border-radius:12px 12px 12px 2px;font:bold 15px system-ui;display:grid;place-items:center}.done{background:white}.leaflet-control-attribution{font:10px system-ui}.error{position:absolute;top:8px;left:50px;background:#161b16;color:white;z-index:900;font:12px system-ui}</style><div id="map"></div><span class="error"></span><script>${js}</script><script>
 const c=${config}, xy=p=>[p.lat,p.lon], m=L.map('map',{zoomControl:true,attributionControl:true}).setView(xy(c.center),16);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a target="_blank" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m);
 tiles.on('tileerror',()=>document.querySelector('.error').textContent='Map tiles unavailable');
 const send=v=>{if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(v));else parent.postMessage(v,'*')};
 const circle=L.circle(xy(c.center),{radius:c.radius,color:'#bdff51',weight:2,dashArray:'5 7',fillOpacity:.05}).addTo(m);m.fitBounds(circle.getBounds(),{padding:[8,8]});
 if(c.selectable){L.circleMarker(xy(c.center),{radius:6,color:'#c2ff4d',fillOpacity:1}).addTo(m);m.on('click',e=>send({pin:{lat:e.latlng.lat,lon:e.latlng.lng}}))}
 c.markers.forEach((p,i)=>L.marker(xy(p),{icon:L.divIcon({className:'pin'+(p.done?' done':''),html:p.done?'✓':String(i+1),iconSize:[30,30]})}).addTo(m).on('click',()=>send({id:p.id})));
 if(c.player)L.circleMarker(xy(c.player),{radius:7,color:'white',fillColor:'#5299ff',fillOpacity:1}).addTo(m);
 </script>`;
}
export function receive(data: { pin?: Point; id?: number }, props: MapProps) {
  if (
    data?.pin &&
    Number.isFinite(data.pin.lat) &&
    Number.isFinite(data.pin.lon)
  )
    props.onPin?.(data.pin);
  if (typeof data?.id === "number") props.onMarker?.(data.id);
}

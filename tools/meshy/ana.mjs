import { NodeIO } from '@gltf-transform/core';
const io = new NodeIO(); const d = await io.read(process.argv[2]);
const p = d.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('POSITION');
const v=[0,0,0]; const bins={};
for (let i=0;i<p.getCount();i++){ p.getElement(i,v); const b=Math.round(v[1]*20)/20; const o=bins[b]||(bins[b]={rmax:0,zc:-9,xmin:9,n:0}); const r=Math.hypot(v[0],v[2]); if(v[0]>-0.5) o.rmax=Math.max(o.rmax,r); if(Math.abs(v[0])<0.2) o.zc=Math.max(o.zc,v[2]); o.xmin=Math.min(o.xmin,v[0]); o.n++; }
for (const k of Object.keys(bins).map(Number).sort((a,b)=>a-b)) { const o=bins[k]; console.log(k.toFixed(2), 'rmax', o.rmax.toFixed(2), 'zfront', o.zc.toFixed(2), 'xmin', o.xmin.toFixed(2), o.n); }

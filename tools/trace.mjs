import {LEVELS} from '../src/levels.js';
import {createWorld,createPlayer,step} from '../src/sim.js';
import fs from 'fs';
const i=+process.argv[2];
const s=JSON.parse(fs.readFileSync(new URL('./solutions.json',import.meta.url)));
const L=LEVELS[i];const w=createWorld(L),p=createPlayer(L);
let n=0;
for(const a of s[i].path){for(let k=0;k<12;k++){const ev=[];const inp={lx:a.lx,ly:a.ly||0,jumpP:k==0&&!!a.jumpP,jumpH:!!a.jumpH,grabP:k==0&&!!a.grabP,grabH:!!a.grabH,ax:p.x,ay:p.y+1,target:a.target,burstDir:a.burstDir};step(w,p,inp,ev);n++;
if(ev.length||n%24==0)console.log(n,'in',a.lx,a.ly||0,a.grabH?'H':'',p.x.toFixed(1),p.y.toFixed(1),'v',p.vx.toFixed(1),p.vy.toFixed(1),p.att,p.sparks,ev.map(e=>e.e+(e.dx!==undefined?'('+e.dx.toFixed(1)+','+e.dy.toFixed(1)+')':'')).join(','));}}

(()=>{var Lt={dt:.008333333333333333,g:34,r:.32,runAcc:80,airAcc:34,maxRun:7.5,groundFric:18,jumpV:12.6,jumpCut:2,range:11.5,minRope:1.4,reel:8,softRope:7.5,pump:11,pumpMax:12,maxSpeed:28,airDrag:7,burst:13.5,coyote:.1,buffer:.13,fragileHold:.9,fragileRespawn:2.6,respawnDelay:.75,bpm:78,beatWin:.06,beatBoost:3.4},ui=60/Lt.bpm/2;function qp(i){let t=(i%ui+ui)%ui;return Math.min(t,ui-t)}function Wh(i){return qp(i)<=Lt.beatWin}function br(i,t={}){let e=i.lanterns.map((r,s)=>{let a=r[2]||{};return{i:s,bx:r[0],by:r[1],x:r[0],y:r[1],vx:0,vy:0,type:a.t||"lamp",cp:!!a.cp,mx:a.mx||0,my:a.my||0,per:a.per||4,ph:a.ph||0,lit:!1,broken:0,hold:0}}),n=(i.shades||[]).map(r=>{let s=r[3]||{};return{bx:r[0],by:r[1],x:r[0],y:r[1],r:r[2],mx:s.mx||0,my:s.my||0,per:s.per||4,ph:s.ph||0}});return{L:i,solids:i.solids.map(r=>({x:r[0],y:r[1],w:r[2],h:r[3]})),lanterns:e,shades:n,winds:(i.winds||[]).map(r=>({x:r[0],y:r[1],w:r[2],h:r[3],fx:r[4],fy:r[5]})),killY:i.killY??-12,rise:i.rise||0,chase:i.chase||null,chaseX:i.chase?i.start[0]-i.chase.gap:-1e9,riseDelay:i.riseDelay??2,t:0,finished:!1,strict:!!t.strict}}function Mr(i){return{x:i.start[0],y:i.start[1],vx:0,vy:0,ground:!1,coyote:0,buffer:0,att:-1,rope:0,sparks:1,maxSparks:1,alive:!0,deadT:0,facing:1,cpx:i.start[0],cpy:i.start[1],cpKill:i.killY??-12,cpT:0,time:0,deaths:0,wind:0,attT:0,burstT:0,lastRefill:-1,cpL:-1,hang:!1}}function Vh(i,t){if(!i.mx&&!i.my)return;let e=Math.PI*2/i.per,n=Math.sin(t*e+i.ph),r=Math.cos(t*e+i.ph);i.x=i.bx+i.mx*n,i.y=i.by+i.my*n,i.vx=i.mx*r*e,i.vy=i.my*r*e}function Yp(i,t,e,n,r){let a=r.x+.05,o=r.x+r.w-.05,l=r.y+.05,u=r.y+r.h-.05,c=0,f=1,h=e-i,d=n-t,p=[-h,h,-d,d],x=[i-a,o-i,t-l,u-t];for(let g=0;g<4;g++){if(p[g]===0){if(x[g]<0)return!1;continue}let m=x[g]/p[g];if(p[g]<0){if(m>f)return!1;m>c&&(c=m)}else{if(m<c)return!1;m<f&&(f=m)}}return!0}function Xh(i,t,e,n,r){for(let s of i.solids)if(Yp(t,e,n,r,s))return!1;return!0}function Hu(i,t,e){if(e.broken>0)return!1;let n=e.x-t.x,r=e.y-t.y;return n*n+r*r>Lt.range*Lt.range?!1:Xh(i,t.x,t.y,e.x,e.y)}function Sr(i,t,e,n){let r=e-t.x,s=n-t.y,a=Math.hypot(r,s)||1;r/=a,s/=a;let o=-1,l=1/0;for(let u of i.lanterns){if(!Hu(i,t,u))continue;let c=u.x-t.x,f=u.y-t.y,h=Math.hypot(c,f)||1;if(h<.6)continue;let d=(c*r+f*s)/h;if(d<.2)continue;let p=Math.hypot(u.x-e,u.y-n),x=(1-d)*6+h*.05-(f>0?.15:0);p<1.6&&(x-=5),x<l&&(l=x,o=u.i)}return o}function $p(i,t){let e=Math.max(t.x,Math.min(i.x,t.x+t.w)),n=Math.max(t.y,Math.min(i.y,t.y+t.h)),r=i.x-e,s=i.y-n,a=r*r+s*s;if(a>=Lt.r*Lt.r)return null;if(a>1e-9){let h=Math.sqrt(a);return{nx:r/h,ny:s/h,pen:Lt.r-h}}let o=i.x-t.x,l=t.x+t.w-i.x,u=i.y-t.y,c=t.y+t.h-i.y,f=Math.min(o,l,u,c);return f===c?{nx:0,ny:1,pen:c+Lt.r}:f===u?{nx:0,ny:-1,pen:u+Lt.r}:f===o?{nx:-1,ny:0,pen:o+Lt.r}:{nx:1,ny:0,pen:l+Lt.r}}function Lu(i,t,e,n){t.alive&&(t.alive=!1,t.deadT=Lt.respawnDelay,t.deaths++,t.att=-1,e.push({e:"death",x:t.x,y:t.y,cause:n}))}function jh(i,t,e,n){let r=i.lanterns[e];t.att=e,t.attT=0,t.rope=Math.max(Lt.minRope,Math.hypot(t.x-r.x,t.y-r.y)),t.lastRefill!==e&&(t.sparks=Math.max(t.sparks,t.maxSparks),t.lastRefill=e),r.hold=0;let s=Wh(i.t);if(n.push({e:"attach",i:e,beat:s}),s){let a=t.x-r.x,o=t.y-r.y,l=Math.hypot(a,o)||1,u=-o/l,c=a/l,f=t.vx*u+t.vy*c;Math.abs(f)<.5&&(f=u*t.facing>=0?1:-1),f<0&&(u=-u,c=-c),t.vx+=u*Lt.beatBoost,t.vy+=c*Lt.beatBoost,t.sparks=Math.max(t.sparks,t.maxSparks+1),t.beatN=(t.beatN||0)+1,n.push({e:"beat",i:e,x:r.x,y:r.y})}else i.strict&&(t.sparks=0,n.push({e:"offbeat",i:e,x:r.x,y:r.y}));r.lit||(r.lit=!0,n.push({e:"ignite",i:e,x:r.x,y:r.y,beat:s})),r.cp&&(t.cpx=r.x,t.cpy=r.y-2,t.cpKill=i.killY,t.cpT=i.t,t.cpL=e,n.push({e:"checkpoint",i:e})),r.type==="beacon"&&!i.finished&&(i.finished=!0,n.push({e:"finish"}))}function Qa(i,t,e){if(i.att<0)return;i.att=-1;let n=Math.hypot(i.vx,i.vy);n>3&&n<16&&i.attT>.35&&(i.vx*=1.1,i.vy*=1.1),i.vy>0&&(i.vy+=1.5),e&&(i.vy=Math.max(i.vy+2,4)),t.push({e:"release",hop:!!e})}function nr(i,t,e,n=[]){let r=Lt.dt;i.t+=r;for(let c of i.lanterns)Vh(c,i.t),c.broken>0&&(c.broken=Math.max(0,c.broken-r));for(let c of i.shades)Vh(c,i.t);if(i.rise&&i.t>i.riseDelay&&(i.killY+=i.rise*r),i.chase&&i.t>i.chase.delay&&t.alive&&!i.finished){let c=Math.min(i.chase.max,i.chase.v0+(i.t-i.chase.delay)*i.chase.acc);i.chaseX=Math.max(i.chaseX+c*r,t.x-i.chase.lag)}if(!t.alive)return t.deadT-=r,t.deadT<=0&&(t.alive=!0,t.x=t.cpx,t.y=t.cpy,t.vx=0,t.vy=0,t.att=-1,t.sparks=t.maxSparks,t.cpL>=0&&(t.att=t.cpL,t.rope=2,t.hang=!0,t.attT=0,i.lanterns[t.cpL].hold=0),i.rise&&(i.killY=Math.min(i.killY,t.cpKill,t.cpy-9)),n.push({e:"respawn"})),n;if(i.finished)return t.vx*=.9,t.vy*=.9,n;if(t.time+=r,e.grabP&&(t.att<0||t.hang)){let c=e.target??Sr(i,t,e.ax,e.ay);t.hang?(t.hang=!1,c>=0&&c!==t.att&&Hu(i,t,i.lanterns[c])&&(t.att=-1,jh(i,t,c,n))):c>=0&&Hu(i,t,i.lanterns[c])?jh(i,t,c,n):n.push({e:"miss"})}if(t.hang&&(e.grabP||e.jumpP||t.att<0)&&(t.hang=!1),t.att>=0&&!e.grabH&&!t.hang&&Qa(t,n,!1),t.att>=0){let c=i.lanterns[t.att];t.attT+=r,Xh(i,t.x,t.y,c.x,c.y)?t.blockT=0:t.blockT=(t.blockT||0)+r,t.blockT>.15&&!t.hang&&(t.blockT=0,Qa(t,n,!1),n.push({e:"cut",x:t.x,y:t.y})),t.att>=0&&c.type==="fragile"&&(c.hold+=r,c.hold>=Lt.fragileHold&&(c.broken=Lt.fragileRespawn,Qa(t,n,!1),n.push({e:"snap",i:c.i,x:c.x,y:c.y})))}if(e.jumpP?t.buffer=Lt.buffer:t.buffer=Math.max(0,t.buffer-r),t.ground?t.coyote=Lt.coyote:t.coyote=Math.max(0,t.coyote-r),t.buffer>0){if(t.att>=0)Qa(t,n,!0),t.buffer=0;else if(t.coyote>0)t.vy=Lt.jumpV,t.ground=!1,t.coyote=0,t.buffer=0,n.push({e:"jump"});else if(e.jumpP&&t.sparks>0){let c,f;e.burstDir?(c=e.burstDir[0],f=e.burstDir[1]):(c=e.ax-t.x,f=e.ay-t.y);let h=Math.hypot(c,f)||1;c/=h,f/=h,t.vx=t.vx*.25+c*Lt.burst,t.vy=Math.max(t.vy,0)*.25+f*Lt.burst,t.sparks--,t.burstT=.3,t.buffer=0,n.push({e:"burst",x:t.x,y:t.y,dx:c,dy:f})}}let s=-Lt.g;t.att<0&&t.vy>0&&!e.jumpH&&!(t.burstT>0)&&(s*=Lt.jumpCut),t.burstT>0&&(t.burstT-=r),t.vy+=s*r,t.wind=0;for(let c of i.winds)t.x>c.x&&t.x<c.x+c.w&&t.y>c.y&&t.y<c.y+c.h&&(t.vx+=c.fx*r,t.vy+=c.fy*r,t.wind=1);let a=e.lx||0;if(a&&(t.facing=a>0?1:-1),t.att>=0){let c=i.lanterns[t.att],f=t.x-c.x,h=t.y-c.y,d=Math.hypot(f,h)||1,p=-h/d,x=f/d;p<0&&(p=-p,x=-x);let g=(t.vx-c.vx)*p+(t.vy-c.vy)*x;a&&g*a<Lt.pumpMax&&(t.vx+=p*a*Lt.pump*r,t.vy+=x*a*Lt.pump*r);let m=e.ly||0;m>.3?t.rope=Math.max(Lt.minRope,t.rope-Lt.reel*r):m<-.3?t.rope=Math.min(Lt.range,t.rope+Lt.reel*r):t.rope>Lt.softRope&&(t.rope=Math.max(Lt.softRope,t.rope-Lt.reel*.9*r))}else if(t.ground)if(a)if(t.vx*a>Lt.maxRun)t.vx-=a*Math.min(t.vx*a-Lt.maxRun,Lt.groundFric*r);else{let c=t.vx*a<0?Lt.runAcc*1.6:Lt.runAcc;t.vx+=a*c*r,t.vx*a>Lt.maxRun&&(t.vx=a*Lt.maxRun)}else{let c=Lt.groundFric*r;t.vx=Math.abs(t.vx)<=c?0:t.vx-Math.sign(t.vx)*c}else{a&&t.vx*a<Lt.maxRun&&(t.vx+=a*Lt.airAcc*r);let c=Math.abs(t.vx);c>Lt.maxRun+2&&(t.vx-=Math.sign(t.vx)*Math.min(c-Lt.maxRun-2,Lt.airDrag*r))}let o=Math.hypot(t.vx,t.vy);if(o>Lt.maxSpeed&&(t.vx*=Lt.maxSpeed/o,t.vy*=Lt.maxSpeed/o),t.x+=t.vx*r,t.y+=t.vy*r,t.att>=0){let c=i.lanterns[t.att],f=t.x-c.x,h=t.y-c.y,d=Math.hypot(f,h)||1;if(d>t.rope){let p=f/d,x=h/d;t.x=c.x+p*t.rope,t.y=c.y+x*t.rope;let g=t.vx-c.vx,m=t.vy-c.vy,y=g*p+m*x;y>0&&(t.vx-=p*y,t.vy-=x*y)}}let l=t.ground;t.ground=!1;for(let c=0;c<2;c++)for(let f of i.solids){if(t.x+Lt.r<f.x||t.x-Lt.r>f.x+f.w||t.y+Lt.r<f.y||t.y-Lt.r>f.y+f.h)continue;let h=$p(t,f);if(!h)continue;t.x+=h.nx*h.pen,t.y+=h.ny*h.pen;let d=t.vx*h.nx+t.vy*h.ny;d<0&&(t.vx-=h.nx*d,t.vy-=h.ny*d),h.ny>.6&&(t.ground=!0)}t.ground&&(t.sparks=Math.max(t.sparks,t.maxSparks),t.lastRefill=-1,!l&&t.att<0&&n.push({e:"land",v:-Math.min(0,t.vy)}));for(let c of i.shades){let f=t.x-c.x,h=t.y-c.y,d=c.r+Lt.r*.6;if(f*f+h*h<d*d)return Lu(i,t,n,"shade"),n}if(t.y<i.killY)return Lu(i,t,n,"fall"),n;if(t.x<i.chaseX)return Lu(i,t,n,"dark"),n;let u=i.lanterns.find(c=>c.type==="beacon");return u&&!i.finished&&Math.hypot(t.x-u.x,t.y-u.y)<1.2&&(u.lit||(u.lit=!0,n.push({e:"ignite",i:u.i,x:u.x,y:u.y,beat:Wh(i.t)})),i.finished=!0,n.push({e:"finish"})),n}function qh(i,t,e){let n=t.lanterns.length,r=t.lanterns.filter(s=>s.lit).length;return{done:!0,all:r>=n,par:e.time<=i.par,lit:r,total:n}}var Yh=[[0,3,5,7,10],[0,2,3,7,10],[0,1,5,7,8]],As=[{head:[3,5,4,3,2,3,1,2,3,5,4,3],tail:[2,4]},{head:[7,6,5,3,4,3,2,0,2,3,4,5],tail:[4,6]},{head:[3,3,4,3,1,2,3,3,4,6,4,3],tail:[4,6]}],Zp=5,Tr=(i,t)=>(Yh[i]||Yh[0])[(t%5+5)%5]+12*Math.floor(t/5);function $h(i,t=0){let e=i.d||0,n=As[e]||As[0],r=i.lanterns.length,s=i.lanterns.findIndex(u=>(u[2]||{}).t==="beacon"),a=new Array(r),o=[];for(let u=0;u<r;u++)u!==s&&o.push(u);let l=o.length;return o.forEach((u,c)=>{let f;l>=3&&c>=l-2?f=n.tail[c-(l-2)]:f=n.head[c%n.head.length]+(t+(i.endless?Math.floor(c/n.head.length):0))%3,a[u]=Tr(e,f)}),s>=0&&(a[s]=Tr(e,Zp)),a}function Zh(){let i=As[0];return[...i.head.slice(0,8),...i.tail].map(t=>Tr(0,t))}function Jh(i,t){for(let e=-5;e<20;e++)if(Tr(i,e)===t)return e;return null}function Jp(i){let t=As[i]||As[0],e=[...t.head,...t.tail],n={};for(let r=1;r<e.length;r++){let s=e[r-1],a=e[r]-e[r-1];(n[s]||(n[s]=[])).push(a)}return n}var ws=i=>Math.max(0,Math.min(9,i));function Kp(i){let t=i*2654435761>>>0;return()=>(t=(t^t<<13)>>>0,t=(t^t>>>17)>>>0,(t=(t^t<<5)>>>0)%1e3/1e3)}function Kh(i,t,e){let n=Jp(i),r=t.reduce((d,p)=>d*31+p.deg*2+(p.hit?1:0),7),s=Kp(r),a=d=>{let p=n[d]||n[ws(d)]||[1,-1];return ws(d+p[Math.floor(s()*p.length)])};if(!t.length)return{degs:null,how:""};let o=t.filter(d=>d.hit).length,l=o/t.length,u=t.slice(1).map((d,p)=>d.deg-t[p].deg),c=t[t.length-1].deg,f=[],h;if(l===1){h="your phrase, turned around";let d=ws(c+1);f.push(d);for(let p=1;p<e;p++)d=p-1<u.length?ws(d-u[p-1]):a(d),f.push(d)}else if(l>=.5){h="your phrase, up a step";for(let d=0;d<e;d++)f.push(d<t.length?ws(t[d].deg+1):a(f[d-1]))}else{h="your phrase again";for(let d=0;d<e;d++)f.push(d===e-1?5:d<t.length?t[d].deg:a(f[d-1]))}return{degs:f,how:h}}var to=i=>+(+i).toFixed(4);function Qh(i){return i.burstDir&&(i.burstDir=[to(i.burstDir[0]),to(i.burstDir[1])]),i}function tf(){return{v:2,s:"",x:{},n:0,assist:!1}}function ef(i,t){let e=t.lx+1&3|(t.ly+1&3)<<2|(t.jumpP?16:0)|(t.jumpH?32:0)|(t.grabP?64:0)|(t.grabH?128:0);(t.grabP||t.jumpP)&&(i.x[i.n]=[t.target??-1,t.burstDir?to(t.burstDir[0]):0,t.burstDir?to(t.burstDir[1]):0]),i.s+=String.fromCharCode(e+32),i.n++}function nf(i,t){let e=i.s.charCodeAt(t)-32;if(!(e>=0))return{lx:0,ly:0};let n=i.x[t];return{lx:(e&3)-1,ly:(e>>2&3)-1,jumpP:!!(e&16),jumpH:!!(e&32),grabP:!!(e&64),grabH:!!(e&128),ax:0,ay:0,target:n?n[0]:void 0,burstDir:n?[n[1],n[2]]:[0,1]}}var be=(i,t,e)=>[i,e-40,t-i,40],Ie=(i,t,e,n)=>[i,t,e-i,n-t],On={t:"beacon"},on={cp:!0},Ge={t:"fragile"},ci=[{name:"The Rooftops",sub:"Where the lamps went out",theme:0,story:["The lamps went out, and the city forgot its song. Wick still remembers how it starts.","The rooftops hum again. The rest of the song is somewhere past the storm."]},{name:"The Storm",sub:"Wind, glass and soot",theme:1,story:["The wind tears the tune apart. Hold on to it, one note at a time.","The storm blows itself out. It kept your time."]},{name:"The Clockworks",sub:"The dark is rising",theme:2,story:["Under the clocks the dark is rising. One beacon left, and the whole song.","Wick remembers the whole song now. So does the city."]}],tn=[{id:"1-1",name:"First Light",d:0,start:[0,.4],killY:-7,solids:[be(-10,5,0),be(12.5,22,-1.8),be(24.5,32,-.6),be(42,50,.5),be(67,78,1),Ie(73,1,77,2.2)],lanterns:[[9.5,7.5,on],[37,9],[55,8.5],[63,9.5],[69,10],[75.5,4,On]],signs:[[0,3.2,"grab","Aim at the lantern and hold {click} to swing on it. Let go to fly."],[16,1.5,"move","Run with {left} {right}. Jump with {jump}."],[45,4,"chain","Let go near the top of a swing. Keep the button held and you catch the next lantern."],[70.5,4.5,"goal","Light the beacon to wake the street."]],route:[[0,1],[9.5,2],[16,2],[28,2.5],[37,3],[46,2],[55,3],[63,3],[69,4],[75.5,4]],par:22},{id:"1-2",name:"Lamplighter's Round",d:0,start:[0,.4],killY:-7,solids:[be(-6,4,0),be(38,46,0),Ie(49,-40,51,1),Ie(55,-40,57,2),be(74,84,2)],lanterns:[[9,7],[17,8],[25,6],[29,13],[33,8,on],[62,9],[70,10],[81,5,On]],signs:[[0,3.5,"chain","Every lantern you light plays a note. Light them all for a star."]],route:[[0,1],[9,1],[17,2],[25,0],[33,2],[42,1],[50,2],[56,3],[62,3],[70,4],[81,5]],par:22},{id:"1-3",name:"The Spire",d:0,start:[3,.4],killY:-7,solids:[Ie(-12,-40,22,0),Ie(-4,0,-1,30),Ie(12,0,16,33),Ie(16,-40,26,33)],lanterns:[[5,9.5,on],[1.5,17],[9,23.5],[3,30],[11,36.5],[23,38,On]],signs:[[5,3,"reel","While swinging, hold {up} to climb your line. {down} lets it out."]],route:[[3,1],[5,6],[2,13],[9,20],[3,27],[8,34],[16,35],[23,38]],par:20},{id:"1-4",name:"Spark",d:0,start:[0,.4],killY:-7,solids:[be(-6,4,0),be(36,42,1),be(86,96,0)],lanterns:[[8,8],[31,10],[39,9,on],[61,12],[81,13],[92,4,On]],signs:[[0,3.5,"burst","In the air, press {jump} to burst toward your aim. Grabbing a new lantern gives the spark back."],[14,3,"burst2","Too far? Let go at the top, then burst."]],route:[[0,1],[8,2],[20,6],[31,4],[39,3],[50,6],[61,6],[70,8],[81,7],[88,3],[92,4]],par:20},{id:"2-1",name:"Gale",d:1,start:[0,.4],killY:-7,solids:[be(-6,6,0),Ie(15,12,23,13),be(46,54,6),be(76,86,3)],lanterns:[[18,19,on],[29,18],[38,17],[58,14],[66,15],[72,14],[83,6,On]],winds:[[7.5,-12,5,30,0,52],[25,4,20,22,-12,0],[56,-10,18,34,0,-10]],signs:[[0,3.5,"wind","Updrafts lift you. Ride the column to the ledge."]],route:[[0,1],[10,2],[10,16],[19,14],[29,12],[38,11],[48,7],[58,9],[66,9],[74,8],[83,6]],par:24},{id:"2-2",name:"Brittle Glass",d:1,start:[0,.4],killY:-7,solids:[be(-6,4,0),be(33,40,1),Ie(52,-40,60,18),be(72,80,18)],lanterns:[[8,6,Ge],[14.5,7,Ge],[21,6,Ge],[27.5,7,Ge],[37,8,on],[44,9,Ge],[47,16,Ge],[52,23,Ge],[62,24,Ge],[68,25],[77,21,On]],signs:[[0,3.5,"glass","Blue glass lanterns crack under you. Keep moving."]],route:[[0,1],[8,1],[14,2],[21,1],[27,2],[36,2],[44,4],[47,11],[52,19],[62,19],[68,20],[77,21]],par:24},{id:"2-3",name:"Soot",d:1,start:[0,.4],killY:-7,solids:[be(-6,4,0),be(34,42,1),be(74,84,1)],lanterns:[[9,8],[18,9],[26,8],[38,9,on],[47,9],[55,10],[63,9],[80,4,On]],shades:[[13.5,1,1.1,{my:3.5,per:3}],[22,4,1.1,{my:-3.5,per:3}],[51,3,1.2,{mx:3,per:2.6}],[59,6,1,{my:4,per:2.2,ph:1.5}],[69,4,1.2,{my:3,per:3}]],signs:[[0,3.5,"soot","Soot wraiths snuff your flame. Time your swings."]],route:[[0,1],[9,2],[18,3],[26,2],[38,3],[47,3],[55,4],[63,3],[72,3],[80,4]],par:22},{id:"2-4",name:"Thunderhead",d:1,start:[0,.4],killY:-7,solids:[be(-6,4,0),be(30,36,2),Ie(48,16,56,17),be(80,90,6)],lanterns:[[9,7,Ge],[16,9],[24,8,Ge],[33,10,on],[42,9],[52,24],[62,22,Ge],[69,21],[76,18,Ge],[86,9,On]],winds:[[38,-12,6,30,0,50],[58,8,20,22,10,0]],shades:[[20,3,1.1,{my:3,per:2.4}],[46,5,1.2,{mx:2.5,per:3}],[66,14,1.1,{my:3,per:2.6}]],signs:[[0,3.5,"storm","Everything at once. Breathe."]],route:[[0,1],[9,1],[16,3],[24,2],[33,4],[41,6],[42,16],[52,19],[62,16],[69,15],[76,12],[86,9]],par:26},{id:"3-1",name:"Gearworks",d:2,start:[0,.4],killY:-7,solids:[be(-6,4,0),be(36,42,2),be(76,86,3)],lanterns:[[11,8,{mx:3,per:3.2}],[21,9,{my:3,per:2.8}],[30,8,{mx:3,per:3,ph:1}],[39,10,on],[49,10,{mx:4,per:3.4}],[59,11,{my:3.5,per:2.6}],[68,10,{mx:3,per:2.8,ph:2}],[82,6,On]],signs:[[0,3.5,"gear","Some lanterns ride the clockwork. Read their rhythm."]],route:[[0,1],[11,2],[21,3],[30,2],[39,4],[49,4],[59,5],[68,4],[78,4],[82,6]],par:24},{id:"3-2",name:"Rising Dark",d:2,start:[6,.4],killY:-8,rise:.75,riseDelay:3,solids:[Ie(-6,-40,22,0),Ie(-6,0,-2,74),Ie(18,0,22,62),Ie(-2,14,4,15),Ie(12,30,18,31),Ie(-2,47,5,48),Ie(18,62,32,63)],lanterns:[[9,9],[3,18,on],[12,24],[6,33],[14,36,on],[8,43],[13,52,on],[5,58],[12,64],[28,66,On]],signs:[[6,3.5,"rise","The dark is rising. Climb."]],route:[[6,1],[9,5],[3,15],[12,20],[6,29],[14,32],[8,39],[13,48],[5,54],[12,60],[20,65],[28,66]],par:30},{id:"3-3",name:"Midnight Line",d:2,start:[0,.4],killY:-7,solids:[be(-6,4,0),be(28,34,2),be(60,66,3),be(98,108,4)],lanterns:[[9,8],[18,10,{my:3,per:2.6}],[25,9,Ge],[31,11,on],[41,12,{mx:3.5,per:3}],[50,11,Ge],[57,13],[63,12,on],[73,12,Ge],[80,14,{my:3,per:2.4}],[88,13],[95,12,Ge],[104,8,On]],winds:[[66,-12,6,26,0,46],[84,0,12,24,-8,0]],shades:[[14,3,1.1,{my:3,per:2.4}],[37,5,1.2,{mx:2.5,per:2.8}],[54,4,1.1,{my:3.5,per:2.2}],[77,6,1.1,{mx:3,per:2.6}],[92,5,1.2,{my:3,per:2.4}]],signs:[[0,3.5,"line","One long line across the city."]],route:[[0,1],[9,2],[18,4],[25,3],[31,4],[41,6],[50,5],[57,7],[63,6],[73,6],[80,8],[88,7],[95,6],[104,8]],par:34},{id:"3-4",name:"The Great Beacon",d:2,finale:!0,start:[8,.4],killY:-8,rise:.85,riseDelay:4,solids:[Ie(-8,-40,26,0),Ie(-8,0,-3,100),Ie(23,0,28,88),Ie(-3,20,5,21),Ie(14,44,23,45),Ie(-3,70,6,71),Ie(23,88,40,89)],lanterns:[[10,9,Ge],[4,15],[14,22,{mx:3,per:2.8}],[6,29,on],[16,35,Ge],[9,41],[16,49,on],[7,55,{my:2.5,per:2.4}],[15,62,Ge],[7,67],[3,75,on],[12,80,{mx:3.5,per:3}],[19,87],[33,92,On]],winds:[[-3,22,6,10,0,40]],shades:[[12,28,1.1,{mx:5,per:3.2}],[9,60,1.1,{mx:4,per:2.6}],[11,76,1.1,{my:2,per:2.2}]],signs:[[8,3.5,"final","The great beacon is at the top. Bring the city home."]],route:[[8,1],[10,5],[4,11],[14,18],[6,25],[16,31],[9,37],[16,46],[7,51],[15,58],[7,63],[3,71],[12,77],[19,83],[25,91],[33,92]],par:40}];var Vf=0,yc=1,jf=2;var Sa=1,Wf=2,os=3,Wi=0,rn=1,Gn=2,Mi=0,Xi=1,Fe=2,vc=3,bc=4,Xf=5;var hr=100,qf=101,Yf=102,$f=103,Zf=104,Jf=200,Kf=201,Qf=202,td=203,Mc=204,Sc=205,ed=206,nd=207,id=208,rd=209,sd=210,ad=211,od=212,ld=213,ud=214,Lo=0,Ho=1,No=2,Vr=3,Uo=4,Fo=5,Oo=6,Bo=7,Tc=0,cd=1,hd=2,ri=0,Ta=1,Ea=2,wa=3,fr=4,Aa=5,Pa=6,Ra=7;var Ec=300,dr=301,ls=302,xl=303,_l=304,jr=1e3,ei=1001,ko=1002,nn=1003,fd=1004;var Ca=1005;var An=1006,yl=1007;var Si=1008;var Dn=1009,wc=1010,Ac=1011,us=1012,vl=1013,$n=1014,Zn=1015,un=1016,bl=1017,Ml=1018,pr=1020,Pc=35902,Rc=35899,Cc=1021,Ic=1022,Jn=1023,_i=1026,Ti=1027,Dc=1028,Sl=1029,qi=1030,Tl=1031;var El=1033,Ia=33776,Da=33777,La=33778,Ha=33779,wl=35840,Al=35841,Pl=35842,Rl=35843,Cl=36196,Il=37492,Dl=37496,Ll=37488,Hl=37489,Na=37490,Nl=37491,Ul=37808,Fl=37809,Ol=37810,Bl=37811,kl=37812,zl=37813,Gl=37814,Vl=37815,jl=37816,Wl=37817,Xl=37818,ql=37819,Yl=37820,$l=37821,Zl=36492,Jl=36494,Kl=36495,Ql=36283,tu=36284,Ua=36285,eu=36286;var Gs=2300,zo=2301,Io=2302,ac=2303,oc=2400,lc=2401,uc=2402;var dd=3200;var nu=0,pd=1,Ei="",_n="srgb",Vs="srgb-linear",js="linear",_e="srgb";var Do=7680;var md=519,gd=512,xd=513,_d=514,Lc=515,yd=516,vd=517,Hc=518,Nc=519,Uc=35044,mr=35048;var Fc="300 es",kn=2e3,Wr=2001;function Qp(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function tm(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ws(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function bd(){let i=Ws("canvas");return i.style.display="block",i}var rf={},Xr=null;function Xs(...i){let t="THREE."+i.shift();Xr?Xr("log",t,...i):console.log(t,...i)}function Md(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function jt(...i){i=Md(i);let t="THREE."+i.shift();if(Xr)Xr("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function qt(...i){i=Md(i);let t="THREE."+i.shift();if(Xr)Xr("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Fs(...i){let t=i.join(" ");t in rf||(rf[t]=!0,jt(...i))}function Sd(i,t,e){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}var Td={[Lo]:Lo,[No]:Oo,[Uo]:Uo,[Vr]:Fo,[Ho]:Ho,[Oo]:No,[Bo]:Bo,[Fo]:Vr},ni=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let r=n[t];if(r!==void 0){let s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let r=n.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,t);t.target=null}}},gn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],sf=1234567,Os=Math.PI/180,qr=180/Math.PI;function wi(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(gn[i&255]+gn[i>>8&255]+gn[i>>16&255]+gn[i>>24&255]+"-"+gn[t&255]+gn[t>>8&255]+"-"+gn[t>>16&15|64]+gn[t>>24&255]+"-"+gn[e&63|128]+gn[e>>8&255]+"-"+gn[e>>16&255]+gn[e>>24&255]+gn[n&255]+gn[n>>8&255]+gn[n>>16&255]+gn[n>>24&255]).toLowerCase()}function ue(i,t,e){return Math.max(t,Math.min(e,i))}function Oc(i,t){return(i%t+t)%t}function em(i,t,e,n,r){return n+(i-t)*(r-n)/(e-t)}function nm(i,t,e){return i!==t?(e-i)/(t-i):0}function Bs(i,t,e){return(1-e)*i+e*t}function im(i,t,e,n){return Bs(i,t,1-Math.exp(-e*n))}function rm(i,t=1){return t-Math.abs(Oc(i,t*2)-t)}function sm(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function am(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function om(i,t){return i+Math.floor(Math.random()*(t-i+1))}function lm(i,t){return i+Math.random()*(t-i)}function um(i){return i*(.5-Math.random())}function cm(i){i!==void 0&&(sf=i);let t=sf+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function hm(i){return i*Os}function fm(i){return i*qr}function dm(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function pm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Bc(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function mm(i,t,e,n,r){let s=Math.cos,a=Math.sin,o=s(e/2),l=a(e/2),u=s((t+n)/2),c=a((t+n)/2),f=s((t-n)/2),h=a((t-n)/2),d=s((n-t)/2),p=a((n-t)/2);switch(r){case"XYX":i.set(o*c,l*f,l*h,o*u);break;case"YZY":i.set(l*h,o*c,l*f,o*u);break;case"ZXZ":i.set(l*f,l*h,o*c,o*u);break;case"XZX":i.set(o*c,l*p,l*d,o*u);break;case"YXY":i.set(l*d,o*c,l*p,o*u);break;case"ZYZ":i.set(l*p,l*d,o*c,o*u);break;default:jt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function iu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function kc(i,t){if(t.constructor===Float32Array)return i;let e=iu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function zc(i,t){if(t.constructor===Float32Array)return i;let e=iu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Yi={DEG2RAD:Os,RAD2DEG:qr,generateUUID:wi,clamp:ue,euclideanModulo:Oc,mapLinear:em,inverseLerp:nm,lerp:Bs,damp:im,pingpong:rm,smoothstep:sm,smootherstep:am,randInt:om,randFloat:lm,randFloatSpread:um,seededRandom:cm,degToRad:hm,radToDeg:fm,isPowerOfTwo:dm,ceilPowerOfTwo:pm,floorPowerOfTwo:Bc,setQuaternionFromProperEuler:mm,normalize:zc,denormalize:kc},qc=class qc{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6],this.y=r[1]*e+r[4]*n+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ue(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ue(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),r=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*n-a*r+t.x,this.y=s*r+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};qc.prototype.isVector2=!0;var nt=qc,ii=class{constructor(t=0,e=0,n=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=r}static slerpFlat(t,e,n,r,s,a,o){let l=n[r+0],u=n[r+1],c=n[r+2],f=n[r+3],h=s[a+0],d=s[a+1],p=s[a+2],x=s[a+3];if(f!==x||l!==h||u!==d||c!==p){let g=l*h+u*d+c*p+f*x;g<0&&(h=-h,d=-d,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),T=Math.sin(y);m=Math.sin(m*y)/T,o=Math.sin(o*y)/T,l=l*m+h*o,u=u*m+d*o,c=c*m+p*o,f=f*m+x*o}else{l=l*m+h*o,u=u*m+d*o,c=c*m+p*o,f=f*m+x*o;let y=1/Math.sqrt(l*l+u*u+c*c+f*f);l*=y,u*=y,c*=y,f*=y}}t[e]=l,t[e+1]=u,t[e+2]=c,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,r,s,a){let o=n[r],l=n[r+1],u=n[r+2],c=n[r+3],f=s[a],h=s[a+1],d=s[a+2],p=s[a+3];return t[e]=o*p+c*f+l*d-u*h,t[e+1]=l*p+c*h+u*f-o*d,t[e+2]=u*p+c*d+o*h-l*f,t[e+3]=c*p-o*f-l*h-u*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,r){return this._x=t,this._y=e,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,r=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,u=o(n/2),c=o(r/2),f=o(s/2),h=l(n/2),d=l(r/2),p=l(s/2);switch(a){case"XYZ":this._x=h*c*f+u*d*p,this._y=u*d*f-h*c*p,this._z=u*c*p+h*d*f,this._w=u*c*f-h*d*p;break;case"YXZ":this._x=h*c*f+u*d*p,this._y=u*d*f-h*c*p,this._z=u*c*p-h*d*f,this._w=u*c*f+h*d*p;break;case"ZXY":this._x=h*c*f-u*d*p,this._y=u*d*f+h*c*p,this._z=u*c*p+h*d*f,this._w=u*c*f-h*d*p;break;case"ZYX":this._x=h*c*f-u*d*p,this._y=u*d*f+h*c*p,this._z=u*c*p-h*d*f,this._w=u*c*f+h*d*p;break;case"YZX":this._x=h*c*f+u*d*p,this._y=u*d*f+h*c*p,this._z=u*c*p-h*d*f,this._w=u*c*f-h*d*p;break;case"XZY":this._x=h*c*f-u*d*p,this._y=u*d*f-h*c*p,this._z=u*c*p+h*d*f,this._w=u*c*f+h*d*p;break;default:jt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,r=Math.sin(n);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],r=e[4],s=e[8],a=e[1],o=e[5],l=e[9],u=e[2],c=e[6],f=e[10],h=n+o+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(c-l)*d,this._y=(s-u)*d,this._z=(a-r)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(c-l)/d,this._x=.25*d,this._y=(r+a)/d,this._z=(s+u)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(s-u)/d,this._x=(r+a)/d,this._y=.25*d,this._z=(l+c)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-r)/d,this._x=(s+u)/d,this._y=(l+c)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ue(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let r=Math.min(1,e/n);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,r=t._y,s=t._z,a=t._w,o=e._x,l=e._y,u=e._z,c=e._w;return this._x=n*c+a*o+r*u-s*l,this._y=r*c+a*l+s*o-n*u,this._z=s*c+a*u+n*l-r*o,this._w=a*c-n*o-r*l-s*u,this._onChangeCallback(),this}slerp(t,e){let n=t._x,r=t._y,s=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,r=-r,s=-s,a=-a,o=-o);let l=1-e;if(o<.9995){let u=Math.acos(o),c=Math.sin(u);l=Math.sin(l*u)/c,e=Math.sin(e*u)/c,this._x=this._x*l+n*e,this._y=this._y*l+r*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+r*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Yc=class Yc{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(af.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(af.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*r,this.y=s[1]*e+s[4]*n+s[7]*r,this.z=s[2]*e+s[5]*n+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,r=this.z,s=t.elements,a=1/(s[3]*e+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*r+s[12])*a,this.y=(s[1]*e+s[5]*n+s[9]*r+s[13])*a,this.z=(s[2]*e+s[6]*n+s[10]*r+s[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,r=this.z,s=t.x,a=t.y,o=t.z,l=t.w,u=2*(a*r-o*n),c=2*(o*e-s*r),f=2*(s*n-a*e);return this.x=e+l*u+a*f-o*c,this.y=n+l*c+o*u-s*f,this.z=r+l*f+s*c-a*u,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*r,this.y=s[1]*e+s[5]*n+s[9]*r,this.z=s[2]*e+s[6]*n+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this.z=ue(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this.z=ue(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ue(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,r=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=r*l-s*o,this.y=s*a-n*l,this.z=n*o-r*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Nu.copy(this).projectOnVector(t),this.sub(Nu)}reflect(t){return this.sub(Nu.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ue(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,r=this.z-t.z;return e*e+n*n+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let r=Math.sin(e)*t;return this.x=r*Math.sin(n),this.y=Math.cos(e)*t,this.z=r*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Yc.prototype.isVector3=!0;var D=Yc,Nu=new D,af=new ii,$c=class $c{constructor(t,e,n,r,s,a,o,l,u){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,a,o,l,u)}set(t,e,n,r,s,a,o,l,u){let c=this.elements;return c[0]=t,c[1]=r,c[2]=o,c[3]=e,c[4]=s,c[5]=l,c[6]=n,c[7]=a,c[8]=u,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,r=e.elements,s=this.elements,a=n[0],o=n[3],l=n[6],u=n[1],c=n[4],f=n[7],h=n[2],d=n[5],p=n[8],x=r[0],g=r[3],m=r[6],y=r[1],T=r[4],b=r[7],w=r[2],E=r[5],_=r[8];return s[0]=a*x+o*y+l*w,s[3]=a*g+o*T+l*E,s[6]=a*m+o*b+l*_,s[1]=u*x+c*y+f*w,s[4]=u*g+c*T+f*E,s[7]=u*m+c*b+f*_,s[2]=h*x+d*y+p*w,s[5]=h*g+d*T+p*E,s[8]=h*m+d*b+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],u=t[7],c=t[8];return e*a*c-e*o*u-n*s*c+n*o*l+r*s*u-r*a*l}invert(){let t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],u=t[7],c=t[8],f=c*a-o*u,h=o*l-c*s,d=u*s-a*l,p=e*f+n*h+r*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=f*x,t[1]=(r*u-c*n)*x,t[2]=(o*n-r*a)*x,t[3]=h*x,t[4]=(c*e-r*l)*x,t[5]=(r*s-o*e)*x,t[6]=d*x,t[7]=(n*l-u*e)*x,t[8]=(a*e-n*s)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,r,s,a,o){let l=Math.cos(s),u=Math.sin(s);return this.set(n*l,n*u,-n*(l*a+u*o)+a+t,-r*u,r*l,-r*(-u*a+l*o)+o+e,0,0,1),this}scale(t,e){return Fs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Uu.makeScale(t,e)),this}rotate(t){return Fs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Uu.makeRotation(-t)),this}translate(t,e){return Fs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Uu.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let r=0;r<9;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};$c.prototype.isMatrix3=!0;var $t=$c,Uu=new $t,of=new $t().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),lf=new $t().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gm(){let i={enabled:!0,workingColorSpace:Vs,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===_e&&(r.r=xi(r.r),r.g=xi(r.g),r.b=xi(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===_e&&(r.r=Gr(r.r),r.g=Gr(r.g),r.b=Gr(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Ei?js:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Vs]:{primaries:t,whitePoint:n,transfer:js,toXYZ:of,fromXYZ:lf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:_n},outputColorSpaceConfig:{drawingBufferColorSpace:_n}},[_n]:{primaries:t,whitePoint:n,transfer:_e,toXYZ:of,fromXYZ:lf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:_n}}}),i}var le=gm();function xi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Gr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Er,Go=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Er===void 0&&(Er=Ws("canvas")),Er.width=t.width,Er.height=t.height;let r=Er.getContext("2d");t instanceof ImageData?r.putImageData(t,0,0):r.drawImage(t,0,0,t.width,t.height),n=Er}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ws("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let r=n.getImageData(0,0,t.width,t.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=xi(s[a]/255)*255;return n.putImageData(r,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(xi(e[n]/255)*255):e[n]=xi(e[n]);return{data:e,width:t.width,height:t.height}}else return jt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},xm=0,Yr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xm++}),this.uuid=wi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(Fu(r[a].image)):s.push(Fu(r[a]))}else s=Fu(r);n.url=s}return e||(t.images[this.uuid]=n),n}};function Fu(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Go.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(jt("Texture: Unable to serialize Texture."),{})}var _m=0,Ou=new D,Pn=class i extends ni{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ei,r=ei,s=An,a=Si,o=Jn,l=Dn,u=i.DEFAULT_ANISOTROPY,c=Ei){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=wi(),this.name="",this.source=new Yr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=u,this.format=o,this.internalFormat=null,this.type=l,this.offset=new nt(0,0),this.repeat=new nt(1,1),this.center=new nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $t,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ou).x}get height(){return this.source.getSize(Ou).y}get depth(){return this.source.getSize(Ou).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){jt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let r=this[e];if(r===void 0){jt(`Texture.setValues(): property '${e}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ec)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case jr:t.x=t.x-Math.floor(t.x);break;case ei:t.x=t.x<0?0:1;break;case ko:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case jr:t.y=t.y-Math.floor(t.y);break;case ei:t.y=t.y<0?0:1;break;case ko:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Pn.DEFAULT_IMAGE=null;Pn.DEFAULT_MAPPING=Ec;Pn.DEFAULT_ANISOTROPY=1;var Zc=class Zc{constructor(t=0,e=0,n=0,r=1){this.x=t,this.y=e,this.z=n,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,r){return this.x=t,this.y=e,this.z=n,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,r=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*r+a[12]*s,this.y=a[1]*e+a[5]*n+a[9]*r+a[13]*s,this.z=a[2]*e+a[6]*n+a[10]*r+a[14]*s,this.w=a[3]*e+a[7]*n+a[11]*r+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,r,s,l=t.elements,u=l[0],c=l[4],f=l[8],h=l[1],d=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(c-h)<.01&&Math.abs(f-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(c+h)<.1&&Math.abs(f+x)<.1&&Math.abs(p+g)<.1&&Math.abs(u+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let T=(u+1)/2,b=(d+1)/2,w=(m+1)/2,E=(c+h)/4,_=(f+x)/4,S=(p+g)/4;return T>b&&T>w?T<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(T),r=E/n,s=_/n):b>w?b<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(b),n=E/r,s=S/r):w<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(w),n=_/s,r=S/s),this.set(n,r,s,e),this}let y=Math.sqrt((g-p)*(g-p)+(f-x)*(f-x)+(h-c)*(h-c));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(f-x)/y,this.z=(h-c)/y,this.w=Math.acos((u+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this.z=ue(this.z,t.z,e.z),this.w=ue(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this.z=ue(this.z,t,e),this.w=ue(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ue(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Zc.prototype.isVector4=!0;var De=Zc,Vo=class extends ni{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new De(0,0,t,e),this.scissorTest=!1,this.viewport=new De(0,0,t,e),this.textures=[];let r=n.count;for(let s=0;s<r;s++)this.textures[s]=new Pn({width:t,height:e,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:An,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let r=Object.assign({},t.textures[e].image);this.textures[e].source=new Yr(r)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},je=class extends Vo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},qs=class extends Pn{constructor(t=null,e=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=nn,this.minFilter=nn,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var jo=class extends Pn{constructor(t=null,e=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=nn,this.minFilter=nn,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var gl=class gl{constructor(t,e,n,r,s,a,o,l,u,c,f,h,d,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,a,o,l,u,c,f,h,d,p,x,g)}set(t,e,n,r,s,a,o,l,u,c,f,h,d,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=r,m[1]=s,m[5]=a,m[9]=o,m[13]=l,m[2]=u,m[6]=c,m[10]=f,m[14]=h,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new gl().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,r=1/wr.setFromMatrixColumn(t,0).length(),s=1/wr.setFromMatrixColumn(t,1).length(),a=1/wr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*r,e[1]=n[1]*r,e[2]=n[2]*r,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,r=t.y,s=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(r),u=Math.sin(r),c=Math.cos(s),f=Math.sin(s);if(t.order==="XYZ"){let h=a*c,d=a*f,p=o*c,x=o*f;e[0]=l*c,e[4]=-l*f,e[8]=u,e[1]=d+p*u,e[5]=h-x*u,e[9]=-o*l,e[2]=x-h*u,e[6]=p+d*u,e[10]=a*l}else if(t.order==="YXZ"){let h=l*c,d=l*f,p=u*c,x=u*f;e[0]=h+x*o,e[4]=p*o-d,e[8]=a*u,e[1]=a*f,e[5]=a*c,e[9]=-o,e[2]=d*o-p,e[6]=x+h*o,e[10]=a*l}else if(t.order==="ZXY"){let h=l*c,d=l*f,p=u*c,x=u*f;e[0]=h-x*o,e[4]=-a*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*c,e[9]=x-h*o,e[2]=-a*u,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let h=a*c,d=a*f,p=o*c,x=o*f;e[0]=l*c,e[4]=p*u-d,e[8]=h*u+x,e[1]=l*f,e[5]=x*u+h,e[9]=d*u-p,e[2]=-u,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let h=a*l,d=a*u,p=o*l,x=o*u;e[0]=l*c,e[4]=x-h*f,e[8]=p*f+d,e[1]=f,e[5]=a*c,e[9]=-o*c,e[2]=-u*c,e[6]=d*f+p,e[10]=h-x*f}else if(t.order==="XZY"){let h=a*l,d=a*u,p=o*l,x=o*u;e[0]=l*c,e[4]=-f,e[8]=u*c,e[1]=h*f+x,e[5]=a*c,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*c,e[10]=x*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ym,t,vm)}lookAt(t,e,n){let r=this.elements;return Ln.subVectors(t,e),Ln.lengthSq()===0&&(Ln.z=1),Ln.normalize(),Li.crossVectors(n,Ln),Li.lengthSq()===0&&(Math.abs(n.z)===1?Ln.x+=1e-4:Ln.z+=1e-4,Ln.normalize(),Li.crossVectors(n,Ln)),Li.normalize(),eo.crossVectors(Ln,Li),r[0]=Li.x,r[4]=eo.x,r[8]=Ln.x,r[1]=Li.y,r[5]=eo.y,r[9]=Ln.y,r[2]=Li.z,r[6]=eo.z,r[10]=Ln.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,r=e.elements,s=this.elements,a=n[0],o=n[4],l=n[8],u=n[12],c=n[1],f=n[5],h=n[9],d=n[13],p=n[2],x=n[6],g=n[10],m=n[14],y=n[3],T=n[7],b=n[11],w=n[15],E=r[0],_=r[4],S=r[8],N=r[12],C=r[1],L=r[5],R=r[9],F=r[13],P=r[2],B=r[6],V=r[10],O=r[14],et=r[3],j=r[7],Y=r[11],K=r[15];return s[0]=a*E+o*C+l*P+u*et,s[4]=a*_+o*L+l*B+u*j,s[8]=a*S+o*R+l*V+u*Y,s[12]=a*N+o*F+l*O+u*K,s[1]=c*E+f*C+h*P+d*et,s[5]=c*_+f*L+h*B+d*j,s[9]=c*S+f*R+h*V+d*Y,s[13]=c*N+f*F+h*O+d*K,s[2]=p*E+x*C+g*P+m*et,s[6]=p*_+x*L+g*B+m*j,s[10]=p*S+x*R+g*V+m*Y,s[14]=p*N+x*F+g*O+m*K,s[3]=y*E+T*C+b*P+w*et,s[7]=y*_+T*L+b*B+w*j,s[11]=y*S+T*R+b*V+w*Y,s[15]=y*N+T*F+b*O+w*K,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],r=t[8],s=t[12],a=t[1],o=t[5],l=t[9],u=t[13],c=t[2],f=t[6],h=t[10],d=t[14],p=t[3],x=t[7],g=t[11],m=t[15],y=l*d-u*h,T=o*d-u*f,b=o*h-l*f,w=a*d-u*c,E=a*h-l*c,_=a*f-o*c;return e*(x*y-g*T+m*b)-n*(p*y-g*w+m*E)+r*(p*T-x*w+m*_)-s*(p*b-x*E+g*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],r=t[8],s=t[1],a=t[5],o=t[9],l=t[2],u=t[6],c=t[10];return e*(a*c-o*u)-n*(s*c-o*l)+r*(s*u-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],u=t[7],c=t[8],f=t[9],h=t[10],d=t[11],p=t[12],x=t[13],g=t[14],m=t[15],y=e*o-n*a,T=e*l-r*a,b=e*u-s*a,w=n*l-r*o,E=n*u-s*o,_=r*u-s*l,S=c*x-f*p,N=c*g-h*p,C=c*m-d*p,L=f*g-h*x,R=f*m-d*x,F=h*m-d*g,P=y*F-T*R+b*L+w*C-E*N+_*S;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/P;return t[0]=(o*F-l*R+u*L)*B,t[1]=(r*R-n*F-s*L)*B,t[2]=(x*_-g*E+m*w)*B,t[3]=(h*E-f*_-d*w)*B,t[4]=(l*C-a*F-u*N)*B,t[5]=(e*F-r*C+s*N)*B,t[6]=(g*b-p*_-m*T)*B,t[7]=(c*_-h*b+d*T)*B,t[8]=(a*R-o*C+u*S)*B,t[9]=(n*C-e*R-s*S)*B,t[10]=(p*E-x*b+m*y)*B,t[11]=(f*b-c*E-d*y)*B,t[12]=(o*N-a*L-l*S)*B,t[13]=(e*L-n*N+r*S)*B,t[14]=(x*T-p*w-g*y)*B,t[15]=(c*w-f*T+h*y)*B,this}scale(t){let e=this.elements,n=t.x,r=t.y,s=t.z;return e[0]*=n,e[4]*=r,e[8]*=s,e[1]*=n,e[5]*=r,e[9]*=s,e[2]*=n,e[6]*=r,e[10]*=s,e[3]*=n,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,r))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),r=Math.sin(e),s=1-n,a=t.x,o=t.y,l=t.z,u=s*a,c=s*o;return this.set(u*a+n,u*o-r*l,u*l+r*o,0,u*o+r*l,c*o+n,c*l-r*a,0,u*l-r*o,c*l+r*a,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,r,s,a){return this.set(1,n,s,0,t,1,a,0,e,r,1,0,0,0,0,1),this}compose(t,e,n){let r=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,u=s+s,c=a+a,f=o+o,h=s*u,d=s*c,p=s*f,x=a*c,g=a*f,m=o*f,y=l*u,T=l*c,b=l*f,w=n.x,E=n.y,_=n.z;return r[0]=(1-(x+m))*w,r[1]=(d+b)*w,r[2]=(p-T)*w,r[3]=0,r[4]=(d-b)*E,r[5]=(1-(h+m))*E,r[6]=(g+y)*E,r[7]=0,r[8]=(p+T)*_,r[9]=(g-y)*_,r[10]=(1-(h+x))*_,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,n){let r=this.elements;t.x=r[12],t.y=r[13],t.z=r[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),e.identity(),this;let a=wr.set(r[0],r[1],r[2]).length(),o=wr.set(r[4],r[5],r[6]).length(),l=wr.set(r[8],r[9],r[10]).length();s<0&&(a=-a),jn.copy(this);let u=1/a,c=1/o,f=1/l;return jn.elements[0]*=u,jn.elements[1]*=u,jn.elements[2]*=u,jn.elements[4]*=c,jn.elements[5]*=c,jn.elements[6]*=c,jn.elements[8]*=f,jn.elements[9]*=f,jn.elements[10]*=f,e.setFromRotationMatrix(jn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,r,s,a,o=kn,l=!1){let u=this.elements,c=2*s/(e-t),f=2*s/(n-r),h=(e+t)/(e-t),d=(n+r)/(n-r),p,x;if(l)p=s/(a-s),x=a*s/(a-s);else if(o===kn)p=-(a+s)/(a-s),x=-2*a*s/(a-s);else if(o===Wr)p=-a/(a-s),x=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return u[0]=c,u[4]=0,u[8]=h,u[12]=0,u[1]=0,u[5]=f,u[9]=d,u[13]=0,u[2]=0,u[6]=0,u[10]=p,u[14]=x,u[3]=0,u[7]=0,u[11]=-1,u[15]=0,this}makeOrthographic(t,e,n,r,s,a,o=kn,l=!1){let u=this.elements,c=2/(e-t),f=2/(n-r),h=-(e+t)/(e-t),d=-(n+r)/(n-r),p,x;if(l)p=1/(a-s),x=a/(a-s);else if(o===kn)p=-2/(a-s),x=-(a+s)/(a-s);else if(o===Wr)p=-1/(a-s),x=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return u[0]=c,u[4]=0,u[8]=0,u[12]=h,u[1]=0,u[5]=f,u[9]=0,u[13]=d,u[2]=0,u[6]=0,u[10]=p,u[14]=x,u[3]=0,u[7]=0,u[11]=0,u[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let r=0;r<16;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};gl.prototype.isMatrix4=!0;var Te=gl,wr=new D,jn=new Te,ym=new D(0,0,0),vm=new D(1,1,1),Li=new D,eo=new D,Ln=new D,uf=new Te,cf=new ii,yi=class i{constructor(t=0,e=0,n=0,r=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,r=this._order){return this._x=t,this._y=e,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let r=t.elements,s=r[0],a=r[4],o=r[8],l=r[1],u=r[5],c=r[9],f=r[2],h=r[6],d=r[10];switch(e){case"XYZ":this._y=Math.asin(ue(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-c,d),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(h,u),this._z=0);break;case"YXZ":this._x=Math.asin(-ue(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,u)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(ue(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,u)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-ue(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,u));break;case"YZX":this._z=Math.asin(ue(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-c,u),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ue(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,u),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-c,d),this._y=0);break;default:jt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return uf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(uf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return cf.setFromEuler(this),this.setFromQuaternion(cf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yi.DEFAULT_ORDER="XYZ";var Ys=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},bm=0,hf=new D,Ar=new ii,hi=new Te,no=new D,Ps=new D,Mm=new D,Sm=new ii,ff=new D(1,0,0),df=new D(0,1,0),pf=new D(0,0,1),mf={type:"added"},Tm={type:"removed"},Pr={type:"childadded",child:null},Bu={type:"childremoved",child:null},We=class i extends ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:bm++}),this.uuid=wi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new D,e=new yi,n=new ii,r=new D(1,1,1);function s(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Te},normalMatrix:{value:new $t}}),this.matrix=new Te,this.matrixWorld=new Te,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ys,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ar.setFromAxisAngle(t,e),this.quaternion.multiply(Ar),this}rotateOnWorldAxis(t,e){return Ar.setFromAxisAngle(t,e),this.quaternion.premultiply(Ar),this}rotateX(t){return this.rotateOnAxis(ff,t)}rotateY(t){return this.rotateOnAxis(df,t)}rotateZ(t){return this.rotateOnAxis(pf,t)}translateOnAxis(t,e){return hf.copy(t).applyQuaternion(this.quaternion),this.position.add(hf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ff,t)}translateY(t){return this.translateOnAxis(df,t)}translateZ(t){return this.translateOnAxis(pf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?no.copy(t):no.set(t,e,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ps.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hi.lookAt(Ps,no,this.up):hi.lookAt(no,Ps,this.up),this.quaternion.setFromRotationMatrix(hi),r&&(hi.extractRotation(r.matrixWorld),Ar.setFromRotationMatrix(hi),this.quaternion.premultiply(Ar.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(qt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(mf),Pr.child=t,this.dispatchEvent(Pr),Pr.child=null):qt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Tm),Bu.child=t,this.dispatchEvent(Bu),Bu.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hi.multiply(t.parent.matrixWorld)),t.applyMatrix4(hi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(mf),Pr.child=t,this.dispatchEvent(Pr),Pr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,r=this.children.length;n<r;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ps,t,Mm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ps,Sm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,r=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*n-s[8]*r,s[13]+=n-s[1]*e-s[5]*n-s[9]*r,s[14]+=r-s[2]*e-s[6]*n-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let r=this.parent;if(t===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(t),r.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let u=0,c=l.length;u<c;u++){let f=l[u];s(t.shapes,f)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,u=this.material.length;l<u;l++)o.push(s(t.materials,this.material[l]));r.material=o}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];r.animations.push(s(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),u=a(t.textures),c=a(t.images),f=a(t.shapes),h=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),u.length>0&&(n.textures=u),c.length>0&&(n.images=c),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=r,n;function a(o){let l=[];for(let u in o){let c=o[u];delete c.metadata,l.push(c)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let r=t.children[n];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};We.DEFAULT_UP=new D(0,1,0);We.DEFAULT_MATRIX_AUTO_UPDATE=!0;We.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ln=class extends We{constructor(){super(),this.isGroup=!0,this.type="Group"}},Em={type:"move"},$r=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ln,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ln,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ln,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let r=null,s=null,a=null,o=this._targetRay,l=this._grip,u=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(u&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(u,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let c=u.joints["index-finger-tip"],f=u.joints["thumb-tip"],h=c.position.distanceTo(f.position),d=.02,p=.005;u.inputState.pinching&&h>d+p?(u.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!u.inputState.pinching&&h<=d-p&&(u.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(r=e.getPose(t.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Em)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),u!==null&&(u.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ln;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Ed={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hi={h:0,s:0,l:0},io={h:0,s:0,l:0};function ku(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var zt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=_n){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,le.colorSpaceToWorking(this,e),this}setRGB(t,e,n,r=le.workingColorSpace){return this.r=t,this.g=e,this.b=n,le.colorSpaceToWorking(this,r),this}setHSL(t,e,n,r=le.workingColorSpace){if(t=Oc(t,1),e=ue(e,0,1),n=ue(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,a=2*n-s;this.r=ku(a,s,t+1/3),this.g=ku(a,s,t),this.b=ku(a,s,t-1/3)}return le.colorSpaceToWorking(this,r),this}setStyle(t,e=_n){function n(s){s!==void 0&&parseFloat(s)<1&&jt("Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:jt("Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);jt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=_n){let n=Ed[t.toLowerCase()];return n!==void 0?this.setHex(n,e):jt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xi(t.r),this.g=xi(t.g),this.b=xi(t.b),this}copyLinearToSRGB(t){return this.r=Gr(t.r),this.g=Gr(t.g),this.b=Gr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=_n){return le.workingToColorSpace(xn.copy(this),t),Math.round(ue(xn.r*255,0,255))*65536+Math.round(ue(xn.g*255,0,255))*256+Math.round(ue(xn.b*255,0,255))}getHexString(t=_n){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=le.workingColorSpace){le.workingToColorSpace(xn.copy(this),e);let n=xn.r,r=xn.g,s=xn.b,a=Math.max(n,r,s),o=Math.min(n,r,s),l,u,c=(o+a)/2;if(o===a)l=0,u=0;else{let f=a-o;switch(u=c<=.5?f/(a+o):f/(2-a-o),a){case n:l=(r-s)/f+(r<s?6:0);break;case r:l=(s-n)/f+2;break;case s:l=(n-r)/f+4;break}l/=6}return t.h=l,t.s=u,t.l=c,t}getRGB(t,e=le.workingColorSpace){return le.workingToColorSpace(xn.copy(this),e),t.r=xn.r,t.g=xn.g,t.b=xn.b,t}getStyle(t=_n){le.workingToColorSpace(xn.copy(this),t);let e=xn.r,n=xn.g,r=xn.b;return t!==_n?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(t,e,n){return this.getHSL(Hi),this.setHSL(Hi.h+t,Hi.s+e,Hi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Hi),t.getHSL(io);let n=Bs(Hi.h,io.h,e),r=Bs(Hi.s,io.s,e),s=Bs(Hi.l,io.l,e);return this.setHSL(n,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*r,this.g=s[1]*e+s[4]*n+s[7]*r,this.b=s[2]*e+s[5]*n+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},xn=new zt;zt.NAMES=Ed;var $s=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new zt(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Zs=class extends We{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yi,this.environmentIntensity=1,this.environmentRotation=new yi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Wn=new D,fi=new D,zu=new D,di=new D,Rr=new D,Cr=new D,gf=new D,Gu=new D,Vu=new D,ju=new D,Wu=new De,Xu=new De,qu=new De,gi=class i{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,r){r.subVectors(n,e),Wn.subVectors(t,e),r.cross(Wn);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,n,r,s){Wn.subVectors(r,e),fi.subVectors(n,e),zu.subVectors(t,e);let a=Wn.dot(Wn),o=Wn.dot(fi),l=Wn.dot(zu),u=fi.dot(fi),c=fi.dot(zu),f=a*u-o*o;if(f===0)return s.set(0,0,0),null;let h=1/f,d=(u*l-o*c)*h,p=(a*c-o*l)*h;return s.set(1-d-p,p,d)}static containsPoint(t,e,n,r){return this.getBarycoord(t,e,n,r,di)===null?!1:di.x>=0&&di.y>=0&&di.x+di.y<=1}static getInterpolation(t,e,n,r,s,a,o,l){return this.getBarycoord(t,e,n,r,di)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,di.x),l.addScaledVector(a,di.y),l.addScaledVector(o,di.z),l)}static getInterpolatedAttribute(t,e,n,r,s,a){return Wu.setScalar(0),Xu.setScalar(0),qu.setScalar(0),Wu.fromBufferAttribute(t,e),Xu.fromBufferAttribute(t,n),qu.fromBufferAttribute(t,r),a.setScalar(0),a.addScaledVector(Wu,s.x),a.addScaledVector(Xu,s.y),a.addScaledVector(qu,s.z),a}static isFrontFacing(t,e,n,r){return Wn.subVectors(n,e),fi.subVectors(t,e),Wn.cross(fi).dot(r)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,r){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,n,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Wn.subVectors(this.c,this.b),fi.subVectors(this.a,this.b),Wn.cross(fi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,r,s){return i.getInterpolation(t,this.a,this.b,this.c,e,n,r,s)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,r=this.b,s=this.c,a,o;Rr.subVectors(r,n),Cr.subVectors(s,n),Gu.subVectors(t,n);let l=Rr.dot(Gu),u=Cr.dot(Gu);if(l<=0&&u<=0)return e.copy(n);Vu.subVectors(t,r);let c=Rr.dot(Vu),f=Cr.dot(Vu);if(c>=0&&f<=c)return e.copy(r);let h=l*f-c*u;if(h<=0&&l>=0&&c<=0&&l-c>0)return a=l/(l-c),e.copy(n).addScaledVector(Rr,a);ju.subVectors(t,s);let d=Rr.dot(ju),p=Cr.dot(ju);if(p>=0&&d<=p)return e.copy(s);let x=d*u-l*p;if(x<=0&&u>=0&&p<=0)return o=u/(u-p),e.copy(n).addScaledVector(Cr,o);let g=c*p-d*f;if(g<=0&&f-c>=0&&d-p>=0)return gf.subVectors(s,r),o=(f-c)/(f-c+(d-p)),e.copy(r).addScaledVector(gf,o);let m=1/(g+x+h);return a=x*m,o=h*m,e.copy(n).addScaledVector(Rr,a).addScaledVector(Cr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Oi=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Xn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Xn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Xn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Xn):Xn.fromBufferAttribute(s,a),Xn.applyMatrix4(t.matrixWorld),this.expandByPoint(Xn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ro.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ro.copy(n.boundingBox)),ro.applyMatrix4(t.matrixWorld),this.union(ro)}let r=t.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Xn),Xn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Rs),so.subVectors(this.max,Rs),Ir.subVectors(t.a,Rs),Dr.subVectors(t.b,Rs),Lr.subVectors(t.c,Rs),Ni.subVectors(Dr,Ir),Ui.subVectors(Lr,Dr),ir.subVectors(Ir,Lr);let e=[0,-Ni.z,Ni.y,0,-Ui.z,Ui.y,0,-ir.z,ir.y,Ni.z,0,-Ni.x,Ui.z,0,-Ui.x,ir.z,0,-ir.x,-Ni.y,Ni.x,0,-Ui.y,Ui.x,0,-ir.y,ir.x,0];return!Yu(e,Ir,Dr,Lr,so)||(e=[1,0,0,0,1,0,0,0,1],!Yu(e,Ir,Dr,Lr,so))?!1:(ao.crossVectors(Ni,Ui),e=[ao.x,ao.y,ao.z],Yu(e,Ir,Dr,Lr,so))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Xn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Xn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(pi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),pi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),pi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),pi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),pi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),pi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),pi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),pi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(pi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},pi=[new D,new D,new D,new D,new D,new D,new D,new D],Xn=new D,ro=new Oi,Ir=new D,Dr=new D,Lr=new D,Ni=new D,Ui=new D,ir=new D,Rs=new D,so=new D,ao=new D,rr=new D;function Yu(i,t,e,n,r){for(let s=0,a=i.length-3;s<=a;s+=3){rr.fromArray(i,s);let o=r.x*Math.abs(rr.x)+r.y*Math.abs(rr.y)+r.z*Math.abs(rr.z),l=t.dot(rr),u=e.dot(rr),c=n.dot(rr);if(Math.max(-Math.max(l,u,c),Math.min(l,u,c))>o)return!1}return!0}var ke=new D,oo=new nt,wm=0,Ve=class extends ni{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:wm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Uc,this.updateRanges=[],this.gpuType=Zn,this.version=0,this._normalizationScale=t!==void 0?iu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[n+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)oo.fromBufferAttribute(this,e),oo.applyMatrix3(t),this.setXY(e,oo.x,oo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix3(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix4(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyNormalMatrix(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.transformDirection(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this}setXYZW(t,e,n,r,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),r=this._normalize(r),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):kc(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):zc(t,this.array)}};var Js=class extends Ve{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ks=class extends Ve{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ye=class extends Ve{constructor(t,e,n){super(new Float32Array(t),e,n)}},Am=new Oi,Cs=new D,$u=new D,Bi=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Am.setFromPoints(t).getCenter(n);let r=0;for(let s=0,a=t.length;s<a;s++)r=Math.max(r,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Cs.subVectors(t,this.center);let e=Cs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),r=(n-this.radius)*.5;this.center.addScaledVector(Cs,r/n),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):($u.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Cs.copy(t.center).add($u)),this.expandByPoint(Cs.copy(t.center).sub($u))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Pm=0,Bn=new Te,Zu=new We,Hr=new D,Hn=new Oi,Is=new Oi,en=new D,Ae=class i extends ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pm++}),this.uuid=wi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Qp(t)?Ks:Js)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new $t().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Bn.makeRotationFromQuaternion(t),this.applyMatrix4(Bn),this}rotateX(t){return Bn.makeRotationX(t),this.applyMatrix4(Bn),this}rotateY(t){return Bn.makeRotationY(t),this.applyMatrix4(Bn),this}rotateZ(t){return Bn.makeRotationZ(t),this.applyMatrix4(Bn),this}translate(t,e,n){return Bn.makeTranslation(t,e,n),this.applyMatrix4(Bn),this}scale(t,e,n){return Bn.makeScale(t,e,n),this.applyMatrix4(Bn),this}lookAt(t){return Zu.lookAt(t),Zu.updateMatrix(),this.applyMatrix4(Zu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Hr).negate(),this.translate(Hr.x,Hr.y,Hr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let r=0,s=t.length;r<s;r++){let a=t[r];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ye(n,3))}else{let n=Math.min(t.length,e.count);for(let r=0;r<n;r++){let s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&jt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Oi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){qt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,r=e.length;n<r;n++){let s=e[n];Hn.setFromBufferAttribute(s),this.morphTargetsRelative?(en.addVectors(this.boundingBox.min,Hn.min),this.boundingBox.expandByPoint(en),en.addVectors(this.boundingBox.max,Hn.max),this.boundingBox.expandByPoint(en)):(this.boundingBox.expandByPoint(Hn.min),this.boundingBox.expandByPoint(Hn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&qt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Bi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){qt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(Hn.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){let o=e[s];Is.setFromBufferAttribute(o),this.morphTargetsRelative?(en.addVectors(Hn.min,Is.min),Hn.expandByPoint(en),en.addVectors(Hn.max,Is.max),Hn.expandByPoint(en)):(Hn.expandByPoint(Is.min),Hn.expandByPoint(Is.max))}Hn.getCenter(n);let r=0;for(let s=0,a=t.count;s<a;s++)en.fromBufferAttribute(t,s),r=Math.max(r,n.distanceToSquared(en));if(e)for(let s=0,a=e.length;s<a;s++){let o=e[s],l=this.morphTargetsRelative;for(let u=0,c=o.count;u<c;u++)en.fromBufferAttribute(o,u),l&&(Hr.fromBufferAttribute(t,u),en.add(Hr)),r=Math.max(r,n.distanceToSquared(en))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&qt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){qt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,r=e.normal,s=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Ve(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],u=new Uint8Array(n.count);for(let N=0;N<n.count;N++)o[N]=new D,l[N]=new D;let c=new D,f=new D,h=new D,d=new nt,p=new nt,x=new nt,g=new D,m=new D;function y(N,C,L){u[N]=u[C]=u[L]=1,c.fromBufferAttribute(n,N),f.fromBufferAttribute(n,C),h.fromBufferAttribute(n,L),d.fromBufferAttribute(s,N),p.fromBufferAttribute(s,C),x.fromBufferAttribute(s,L),f.sub(c),h.sub(c),p.sub(d),x.sub(d);let R=1/(p.x*x.y-x.x*p.y);isFinite(R)&&(g.copy(f).multiplyScalar(x.y).addScaledVector(h,-p.y).multiplyScalar(R),m.copy(h).multiplyScalar(p.x).addScaledVector(f,-x.x).multiplyScalar(R),o[N].add(g),o[C].add(g),o[L].add(g),l[N].add(m),l[C].add(m),l[L].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let N=0,C=T.length;N<C;++N){let L=T[N],R=L.start,F=L.count;for(let P=R,B=R+F;P<B;P+=3)y(t.getX(P+0),t.getX(P+1),t.getX(P+2))}let b=new D,w=new D,E=new D,_=new D;function S(N){E.fromBufferAttribute(r,N),_.copy(E);let C=o[N];b.copy(C),b.sub(E.multiplyScalar(E.dot(C))).normalize(),w.crossVectors(_,C);let R=w.dot(l[N])<0?-1:1;a.setXYZW(N,b.x,b.y,b.z,R)}for(let N=0,C=n.count;N<C;++N)u[N]&&S(N);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ve(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);let r=new D,s=new D,a=new D,o=new D,l=new D,u=new D,c=new D,f=new D;if(t)for(let h=0,d=t.count;h<d;h+=3){let p=t.getX(h+0),x=t.getX(h+1),g=t.getX(h+2);r.fromBufferAttribute(e,p),s.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),c.subVectors(a,s),f.subVectors(r,s),c.cross(f),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),u.fromBufferAttribute(n,g),o.add(c),l.add(c),u.add(c),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,u.x,u.y,u.z)}else for(let h=0,d=e.count;h<d;h+=3)r.fromBufferAttribute(e,h+0),s.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),c.subVectors(a,s),f.subVectors(r,s),c.cross(f),n.setXYZ(h+0,c.x,c.y,c.z),n.setXYZ(h+1,c.x,c.y,c.z),n.setXYZ(h+2,c.x,c.y,c.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)en.fromBufferAttribute(t,e),en.normalize(),t.setXYZ(e,en.x,en.y,en.z)}toNonIndexed(){function t(o,l){let u=o.array,c=o.itemSize,f=o.normalized,h=new u.constructor(l.length*c),d=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*c;for(let m=0;m<c;m++)h[p++]=u[d++]}return new Ve(h,c,f)}if(this.index===null)return jt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,r=this.attributes;for(let o in r){let l=r[o],u=t(l,n);e.setAttribute(o,u)}let s=this.morphAttributes;for(let o in s){let l=[],u=s[o];for(let c=0,f=u.length;c<f;c++){let h=u[c],d=t(h,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let u=a[o];e.addGroup(u.start,u.count,u.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let u in l)l[u]!==void 0&&(t[u]=l[u]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let u=n[l];t.data.attributes[l]=u.toJSON(t.data)}let r={},s=!1;for(let l in this.morphAttributes){let u=this.morphAttributes[l],c=[];for(let f=0,h=u.length;f<h;f++){let d=u[f];c.push(d.toJSON(t.data))}c.length>0&&(r[l]=c,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let r=t.attributes;for(let u in r){let c=r[u];this.setAttribute(u,c.clone(e))}let s=t.morphAttributes;for(let u in s){let c=[],f=s[u];for(let h=0,d=f.length;h<d;h++)c.push(f[h].clone(e));this.morphAttributes[u]=c}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let u=0,c=a.length;u<c;u++){let f=a[u];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Qs=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Uc,this.updateRanges=[],this.version=0,this.uuid=wi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let r=0,s=this.stride;r<s;r++)this.array[t+r]=e.array[n+r];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=xf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=xf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function xf(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=wi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var wn=new D,Zr=class i{constructor(t,e,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=r,this._normalizationScale=t!==void 0?iu(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)wn.fromBufferAttribute(this,e),wn.applyMatrix4(t),this.setXYZ(e,wn.x,wn.y,wn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)wn.fromBufferAttribute(this,e),wn.applyNormalMatrix(t),this.setXYZ(e,wn.x,wn.y,wn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)wn.fromBufferAttribute(this,e),wn.transformDirection(t),this.setXYZ(e,wn.x,wn.y,wn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=r,this}setXYZW(t,e,n,r,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),r=this._normalize(r),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=r,this.data.array[t+3]=s,this}clone(t){if(t===void 0){Xs("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return new Ve(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Xs("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):kc(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):zc(t,this.data.array)}},Ju=new D,Rm=new D,Cm=new $t,qn=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,r){return this.normal.set(t,e,n),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let r=Ju.subVectors(n,e).cross(Rm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let r=t.delta(Ju),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/s;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(r,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Cm.getNormalMatrix(t),r=this.coplanarPoint(Ju).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Im=0,Yn=class extends ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Im++}),this.uuid=wi(),this.name="",this.type="Material",this.blending=Xi,this.side=Wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mc,this.blendDst=Sc,this.blendEquation=hr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new zt(0,0,0),this.blendAlpha=0,this.depthFunc=Vr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=md,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Do,this.stencilZFail=Do,this.stencilZPass=Do,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){jt(`Material: parameter '${e}' has value of undefined.`);continue}let r=this[e];if(r===void 0){jt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(e){let s=r(t.textures),a=r(t.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new zt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new qn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new nt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new nt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let r=e.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Xe=class extends Yn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new zt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Nr,Ds=new D,Ur=new D,Fr=new D,Or=new nt,Ls=new nt,wd=new Te,lo=new D,Hs=new D,uo=new D,_f=new nt,Ku=new nt,yf=new nt,qe=class extends We{constructor(t=new Xe){if(super(),this.isSprite=!0,this.type="Sprite",Nr===void 0){Nr=new Ae;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Qs(e,5);Nr.setIndex([0,1,2,0,2,3]),Nr.setAttribute("position",new Zr(n,3,0,!1)),Nr.setAttribute("uv",new Zr(n,2,3,!1))}this.geometry=Nr,this.material=t,this.center=new nt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&qt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ur.setFromMatrixScale(this.matrixWorld),wd.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Fr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ur.multiplyScalar(-Fr.z);let n=this.material.rotation,r,s;n!==0&&(s=Math.cos(n),r=Math.sin(n));let a=this.center;co(lo.set(-.5,-.5,0),Fr,a,Ur,r,s),co(Hs.set(.5,-.5,0),Fr,a,Ur,r,s),co(uo.set(.5,.5,0),Fr,a,Ur,r,s),_f.set(0,0),Ku.set(1,0),yf.set(1,1);let o=t.ray.intersectTriangle(lo,Hs,uo,!1,Ds);if(o===null&&(co(Hs.set(-.5,.5,0),Fr,a,Ur,r,s),Ku.set(0,1),o=t.ray.intersectTriangle(lo,uo,Hs,!1,Ds),o===null))return;let l=t.ray.origin.distanceTo(Ds);l<t.near||l>t.far||e.push({distance:l,point:Ds.clone(),uv:gi.getInterpolation(Ds,lo,Hs,uo,_f,Ku,yf,new nt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e}};function co(i,t,e,n,r,s){Or.subVectors(i,e).addScalar(.5).multiply(n),r!==void 0?(Ls.x=s*Or.x-r*Or.y,Ls.y=r*Or.x+s*Or.y):Ls.copy(Or),i.copy(t),i.x+=Ls.x,i.y+=Ls.y,i.applyMatrix4(wd)}var mi=new D,Qu=new D,ho=new D,fo=new D,Jr=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,mi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=mi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(mi.copy(this.origin).addScaledVector(this.direction,e),mi.distanceToSquared(t))}distanceSqToSegment(t,e,n,r){Qu.copy(t).add(e).multiplyScalar(.5),ho.copy(e).sub(t).normalize(),fo.copy(this.origin).sub(Qu);let s=t.distanceTo(e)*.5,a=-this.direction.dot(ho),o=fo.dot(this.direction),l=-fo.dot(ho),u=fo.lengthSq(),c=Math.abs(1-a*a),f,h,d,p;if(c>0)if(f=a*l-o,h=a*o-l,p=s*c,f>=0)if(h>=-p)if(h<=p){let x=1/c;f*=x,h*=x,d=f*(f+a*h+2*o)+h*(a*f+h+2*l)+u}else h=s,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+u;else h=-s,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+u;else h<=-p?(f=Math.max(0,-(-a*s+o)),h=f>0?-s:Math.min(Math.max(-s,-l),s),d=-f*f+h*(h+2*l)+u):h<=p?(f=0,h=Math.min(Math.max(-s,-l),s),d=h*(h+2*l)+u):(f=Math.max(0,-(a*s+o)),h=f>0?s:Math.min(Math.max(-s,-l),s),d=-f*f+h*(h+2*l)+u);else h=a>0?-s:s,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+u;return n&&n.copy(this.origin).addScaledVector(this.direction,f),r&&r.copy(Qu).addScaledVector(ho,h),d}intersectSphere(t,e){if(t.radius<0)return null;mi.subVectors(t.center,this.origin);let n=mi.dot(this.direction),r=mi.dot(mi)-n*n,s=t.radius*t.radius;if(r>s)return null;let a=Math.sqrt(s-r),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,r,s,a,o,l,u=1/this.direction.x,c=1/this.direction.y,f=1/this.direction.z,h=this.origin;return u>=0?(n=(t.min.x-h.x)*u,r=(t.max.x-h.x)*u):(n=(t.max.x-h.x)*u,r=(t.min.x-h.x)*u),c>=0?(s=(t.min.y-h.y)*c,a=(t.max.y-h.y)*c):(s=(t.max.y-h.y)*c,a=(t.min.y-h.y)*c),n>a||s>r||((s>n||isNaN(n))&&(n=s),(a<r||isNaN(r))&&(r=a),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),n>l||o>r)||((o>n||n!==n)&&(n=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,e)}intersectsBox(t){return this.intersectBox(t,mi)!==null}intersectTriangle(t,e,n,r,s){let a=this.origin,o=this.direction,l=o.x,u=o.y,c=o.z,f=t.x-a.x,h=t.y-a.y,d=t.z-a.z,p=e.x-a.x,x=e.y-a.y,g=e.z-a.z,m=n.x-a.x,y=n.y-a.y,T=n.z-a.z,b=Math.abs(l),w=Math.abs(u),E=Math.abs(c),_,S,N,C,L,R,F,P,B,V,O,et;if(b>=w&&b>=E?(N=l,R=f,B=p,et=m,l>=0?(_=u,S=c,C=h,L=d,F=x,P=g,V=y,O=T):(_=c,S=u,C=d,L=h,F=g,P=x,V=T,O=y)):w>=E?(N=u,R=h,B=x,et=y,u>=0?(_=c,S=l,C=d,L=f,F=g,P=p,V=T,O=m):(_=l,S=c,C=f,L=d,F=p,P=g,V=m,O=T)):(N=c,R=d,B=g,et=T,c>=0?(_=l,S=u,C=f,L=h,F=p,P=x,V=m,O=y):(_=u,S=l,C=h,L=f,F=x,P=p,V=y,O=m)),N===0)return null;let j=_/N,Y=S/N,K=1/N,Tt=C-j*R,Ut=L-Y*R,q=F-j*B,ot=P-Y*B,wt=V-j*et,kt=O-Y*et,vt=wt*ot-kt*q,Bt=Tt*kt-Ut*wt,Se=q*Ut-ot*Tt;if(r){if(vt<0||Bt<0||Se<0)return null}else if((vt<0||Bt<0||Se<0)&&(vt>0||Bt>0||Se>0))return null;let Xt=vt+Bt+Se;if(Xt===0)return null;let ae=K*(vt*R+Bt*B+Se*et);return(Xt>0?ae<0:ae>0)?null:this.at(ae/Xt,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},vn=class extends Yn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new zt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.combine=Tc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},vf=new Te,sr=new Jr,po=new Bi,bf=new D,mo=new D,go=new D,xo=new D,tc=new D,_o=new D,Mf=new D,yo=new D,Zt=class extends We{constructor(t=new Ae,e=new vn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){let o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){let n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(r,t);let o=this.morphTargetInfluences;if(s&&o){_o.set(0,0,0);for(let l=0,u=s.length;l<u;l++){let c=o[l],f=s[l];c!==0&&(tc.fromBufferAttribute(f,t),a?_o.addScaledVector(tc,c):_o.addScaledVector(tc.sub(e),c))}e.add(_o)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),po.copy(n.boundingSphere),po.applyMatrix4(s),sr.copy(t.ray).recast(t.near),!(po.containsPoint(sr.origin)===!1&&(sr.intersectSphere(po,bf)===null||sr.origin.distanceToSquared(bf)>(t.far-t.near)**2))&&(vf.copy(s).invert(),sr.copy(t.ray).applyMatrix4(vf),!(n.boundingBox!==null&&sr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,sr)))}_computeIntersections(t,e,n){let r,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,u=s.attributes.uv,c=s.attributes.uv1,f=s.attributes.normal,h=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=h.length;p<x;p++){let g=h[p],m=a[g.materialIndex],y=Math.max(g.start,d.start),T=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let b=y,w=T;b<w;b+=3){let E=o.getX(b),_=o.getX(b+1),S=o.getX(b+2);r=vo(this,m,t,n,u,c,f,E,_,S),r&&(r.faceIndex=Math.floor(b/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{let p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=o.getX(g),T=o.getX(g+1),b=o.getX(g+2);r=vo(this,a,t,n,u,c,f,y,T,b),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=h.length;p<x;p++){let g=h[p],m=a[g.materialIndex],y=Math.max(g.start,d.start),T=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let b=y,w=T;b<w;b+=3){let E=b,_=b+1,S=b+2;r=vo(this,m,t,n,u,c,f,E,_,S),r&&(r.faceIndex=Math.floor(b/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=g,T=g+1,b=g+2;r=vo(this,a,t,n,u,c,f,y,T,b),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}}};function Dm(i,t,e,n,r,s,a,o){let l;if(t.side===rn?l=n.intersectTriangle(a,s,r,!0,o):l=n.intersectTriangle(r,s,a,t.side===Wi,o),l===null)return null;yo.copy(o),yo.applyMatrix4(i.matrixWorld);let u=e.ray.origin.distanceTo(yo);return u<e.near||u>e.far?null:{distance:u,point:yo.clone(),object:i}}function vo(i,t,e,n,r,s,a,o,l,u){i.getVertexPosition(o,mo),i.getVertexPosition(l,go),i.getVertexPosition(u,xo);let c=Dm(i,t,e,n,mo,go,xo,Mf);if(c){let f=new D;gi.getBarycoord(Mf,mo,go,xo,f),r&&(c.uv=gi.getInterpolatedAttribute(r,o,l,u,f,new nt)),s&&(c.uv1=gi.getInterpolatedAttribute(s,o,l,u,f,new nt)),a&&(c.normal=gi.getInterpolatedAttribute(a,o,l,u,f,new D),c.normal.dot(n.direction)>0&&c.normal.multiplyScalar(-1));let h={a:o,b:l,c:u,normal:new D,materialIndex:0};gi.getNormal(mo,go,xo,h.normal),c.face=h,c.barycoord=f}return c}var Wo=class extends Pn{constructor(t=null,e=1,n=1,r,s,a,o,l,u=nn,c=nn,f,h){super(null,a,o,l,u,c,r,s,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ar=new Bi,Lm=new nt(.5,.5),bo=new D,ki=class{constructor(t=new qn,e=new qn,n=new qn,r=new qn,s=new qn,a=new qn){this.planes=[t,e,n,r,s,a]}set(t,e,n,r,s,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=kn,n=!1){let r=this.planes,s=t.elements,a=s[0],o=s[1],l=s[2],u=s[3],c=s[4],f=s[5],h=s[6],d=s[7],p=s[8],x=s[9],g=s[10],m=s[11],y=s[12],T=s[13],b=s[14],w=s[15];if(r[0].setComponents(u-a,d-c,m-p,w-y).normalize(),r[1].setComponents(u+a,d+c,m+p,w+y).normalize(),r[2].setComponents(u+o,d+f,m+x,w+T).normalize(),r[3].setComponents(u-o,d-f,m-x,w-T).normalize(),n)r[4].setComponents(l,h,g,b).normalize(),r[5].setComponents(u-l,d-h,m-g,w-b).normalize();else if(r[4].setComponents(u-l,d-h,m-g,w-b).normalize(),e===kn)r[5].setComponents(u+l,d+h,m+g,w+b).normalize();else if(e===Wr)r[5].setComponents(l,h,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ar.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ar.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ar)}intersectsSprite(t){ar.center.set(0,0,0);let e=Lm.distanceTo(t.center);return ar.radius=.7071067811865476+e,ar.applyMatrix4(t.matrixWorld),this.intersectsSphere(ar)}intersectsSphere(t){let e=this.planes,n=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let r=e[n];if(bo.x=r.normal.x>0?t.max.x:t.min.x,bo.y=r.normal.y>0?t.max.y:t.min.y,bo.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(bo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Sf=new Te,Xo=class i{constructor(){this.coordinateSystem=kn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let r=0;r<e.length;r++){let s=e[r];Sf.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[r]===void 0&&(n[r]=new ki),n[r].setFromProjectionMatrix(Sf,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let r=0;r<t._count;r++)e[r]===void 0&&(e[r]=new ki),e[r].copy(n[r]);return this._count=t._count,this}clone(){return new i().copy(this)}};var vi=class extends Yn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new zt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},qo=new D,Yo=new D,Tf=new Te,Ns=new Jr,Mo=new Bi,ec=new D,Ef=new D,zi=class extends We{constructor(t=new Ae,e=new vi){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let r=1,s=e.count;r<s;r++)qo.fromBufferAttribute(e,r-1),Yo.fromBufferAttribute(e,r),n[r]=n[r-1],n[r]+=qo.distanceTo(Yo);t.setAttribute("lineDistance",new ye(n,1))}else jt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,r=this.matrixWorld,s=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Mo.copy(n.boundingSphere),Mo.applyMatrix4(r),Mo.radius+=s,t.ray.intersectsSphere(Mo)===!1)return;Tf.copy(r).invert(),Ns.copy(t.ray).applyMatrix4(Tf);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,u=this.isLineSegments?2:1,c=n.index,h=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let x=d,g=p-1;x<g;x+=u){let m=c.getX(x),y=c.getX(x+1),T=So(this,t,Ns,l,m,y,x);T&&e.push(T)}if(this.isLineLoop){let x=c.getX(p-1),g=c.getX(d),m=So(this,t,Ns,l,x,g,p-1);m&&e.push(m)}}else{let d=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let x=d,g=p-1;x<g;x+=u){let m=So(this,t,Ns,l,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){let x=So(this,t,Ns,l,p-1,d,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){let o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function So(i,t,e,n,r,s,a){let o=i.geometry.attributes.position;if(qo.fromBufferAttribute(o,r),Yo.fromBufferAttribute(o,s),e.distanceSqToSegment(qo,Yo,ec,Ef)>n)return;ec.applyMatrix4(i.matrixWorld);let u=t.ray.origin.distanceTo(ec);if(!(u<t.near||u>t.far))return{distance:u,point:Ef.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var wf=new D,Af=new D,ta=class extends zi{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let r=0,s=e.count;r<s;r+=2)wf.fromBufferAttribute(e,r),Af.fromBufferAttribute(e,r+1),n[r]=r===0?0:n[r-1],n[r+1]=n[r]+wf.distanceTo(Af);t.setAttribute("lineDistance",new ye(n,1))}else jt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var $o=class extends Yn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new zt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Pf=new Te,cc=new Jr,To=new Bi,Eo=new D,ea=class extends We{constructor(t=new Ae,e=new $o){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),To.copy(n.boundingSphere),To.applyMatrix4(r),To.radius+=s,t.ray.intersectsSphere(To)===!1)return;Pf.copy(r).invert(),cc.copy(t.ray).applyMatrix4(Pf);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,u=n.index,f=n.attributes.position;if(u!==null){let h=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let p=h,x=d;p<x;p++){let g=u.getX(p);Eo.fromBufferAttribute(f,g),Rf(Eo,g,l,r,t,e,this)}}else{let h=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let p=h,x=d;p<x;p++)Eo.fromBufferAttribute(f,p),Rf(Eo,p,l,r,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){let o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Rf(i,t,e,n,r,s,a){let o=cc.distanceSqToPoint(i);if(o<e){let l=new D;cc.closestPointToPoint(i,l),l.applyMatrix4(n);let u=r.ray.origin.distanceTo(l);if(u<r.near||u>r.far)return;s.push({distance:u,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var na=class extends Pn{constructor(t=[],e=dr,n,r,s,a,o,l,u,c){super(t,e,n,r,s,a,o,l,u,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ia=class extends Pn{constructor(t,e,n,r,s,a,o,l,u){super(t,e,n,r,s,a,o,l,u),this.isCanvasTexture=!0,this.needsUpdate=!0}};var bi=class extends Pn{constructor(t,e,n=$n,r,s,a,o=nn,l=nn,u,c=_i,f=1){if(c!==_i&&c!==Ti)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:f};super(h,r,s,a,o,l,c,n,u),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Yr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ra=class extends bi{constructor(t,e=$n,n=dr,r,s,a=nn,o=nn,l,u=_i){let c={width:t,height:t,depth:1},f=[c,c,c,c,c,c];super(t,t,e,n,r,s,a,o,l,u),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},sa=class extends Pn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Rn=class i extends Ae{constructor(t=1,e=1,n=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:r,heightSegments:s,depthSegments:a};let o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);let l=[],u=[],c=[],f=[],h=0,d=0;p("z","y","x",-1,-1,n,e,t,a,s,0),p("z","y","x",1,-1,n,e,-t,a,s,1),p("x","z","y",1,1,t,n,e,r,a,2),p("x","z","y",1,-1,t,n,-e,r,a,3),p("x","y","z",1,-1,t,e,n,r,s,4),p("x","y","z",-1,-1,t,e,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new ye(u,3)),this.setAttribute("normal",new ye(c,3)),this.setAttribute("uv",new ye(f,2));function p(x,g,m,y,T,b,w,E,_,S,N){let C=b/_,L=w/S,R=b/2,F=w/2,P=E/2,B=_+1,V=S+1,O=0,et=0,j=new D;for(let Y=0;Y<V;Y++){let K=Y*L-F;for(let Tt=0;Tt<B;Tt++){let Ut=Tt*C-R;j[x]=Ut*y,j[g]=K*T,j[m]=P,u.push(j.x,j.y,j.z),j[x]=0,j[g]=0,j[m]=E>0?1:-1,c.push(j.x,j.y,j.z),f.push(Tt/_),f.push(1-Y/S),O+=1}}for(let Y=0;Y<S;Y++)for(let K=0;K<_;K++){let Tt=h+K+B*Y,Ut=h+K+B*(Y+1),q=h+(K+1)+B*(Y+1),ot=h+(K+1)+B*Y;l.push(Tt,Ut,ot),l.push(Ut,q,ot),et+=6}o.addGroup(d,et,N),d+=et,h+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Cn=class i extends Ae{constructor(t=1,e=1,n=1,r=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let u=this;r=Math.floor(r),s=Math.floor(s);let c=[],f=[],h=[],d=[],p=0,x=[],g=n/2,m=0;y(),a===!1&&(t>0&&T(!0),e>0&&T(!1)),this.setIndex(c),this.setAttribute("position",new ye(f,3)),this.setAttribute("normal",new ye(h,3)),this.setAttribute("uv",new ye(d,2));function y(){let b=new D,w=new D,E=0,_=(e-t)/n;for(let S=0;S<=s;S++){let N=[],C=S/s,L=C*(e-t)+t;for(let R=0;R<=r;R++){let F=R/r,P=F*l+o,B=Math.sin(P),V=Math.cos(P);w.x=L*B,w.y=-C*n+g,w.z=L*V,f.push(w.x,w.y,w.z),b.set(B,_,V).normalize(),h.push(b.x,b.y,b.z),d.push(F,1-C),N.push(p++)}x.push(N)}for(let S=0;S<r;S++)for(let N=0;N<s;N++){let C=x[N][S],L=x[N+1][S],R=x[N+1][S+1],F=x[N][S+1];(t>0||N!==0)&&(c.push(C,L,F),E+=3),(e>0||N!==s-1)&&(c.push(L,R,F),E+=3)}u.addGroup(m,E,0),m+=E}function T(b){let w=p,E=new nt,_=new D,S=0,N=b===!0?t:e,C=b===!0?1:-1;for(let R=1;R<=r;R++)f.push(0,g*C,0),h.push(0,C,0),d.push(.5,.5),p++;let L=p;for(let R=0;R<=r;R++){let P=R/r*l+o,B=Math.cos(P),V=Math.sin(P);_.x=N*V,_.y=g*C,_.z=N*B,f.push(_.x,_.y,_.z),h.push(0,C,0),E.x=B*.5+.5,E.y=V*.5*C+.5,d.push(E.x,E.y),p++}for(let R=0;R<r;R++){let F=w+R,P=L+R;b===!0?c.push(P,P+1,F):c.push(P+1,P,F),S+=3}u.addGroup(m,S,b===!0?1:2),m+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},aa=class i extends Cn{constructor(t=1,e=1,n=32,r=1,s=!1,a=0,o=Math.PI*2){super(0,t,e,n,r,s,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Zo=class i extends Ae{constructor(t=[],e=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:r};let s=[],a=[];o(r),u(n),c(),this.setAttribute("position",new ye(s,3)),this.setAttribute("normal",new ye(s.slice(),3)),this.setAttribute("uv",new ye(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let T=new D,b=new D,w=new D;for(let E=0;E<e.length;E+=3)d(e[E+0],T),d(e[E+1],b),d(e[E+2],w),l(T,b,w,y)}function l(y,T,b,w){let E=w+1,_=[];for(let S=0;S<=E;S++){_[S]=[];let N=y.clone().lerp(b,S/E),C=T.clone().lerp(b,S/E),L=E-S;for(let R=0;R<=L;R++)R===0&&S===E?_[S][R]=N:_[S][R]=N.clone().lerp(C,R/L)}for(let S=0;S<E;S++)for(let N=0;N<2*(E-S)-1;N++){let C=Math.floor(N/2);N%2===0?(h(_[S][C+1]),h(_[S+1][C]),h(_[S][C])):(h(_[S][C+1]),h(_[S+1][C+1]),h(_[S+1][C]))}}function u(y){let T=new D;for(let b=0;b<s.length;b+=3)T.x=s[b+0],T.y=s[b+1],T.z=s[b+2],T.normalize().multiplyScalar(y),s[b+0]=T.x,s[b+1]=T.y,s[b+2]=T.z}function c(){let y=new D;for(let T=0;T<s.length;T+=3){y.x=s[T+0],y.y=s[T+1],y.z=s[T+2];let b=g(y)/2/Math.PI+.5,w=m(y)/Math.PI+.5;a.push(b,1-w)}p(),f()}function f(){for(let y=0;y<a.length;y+=6){let T=a[y+0],b=a[y+2],w=a[y+4],E=Math.max(T,b,w),_=Math.min(T,b,w);E>.9&&_<.1&&(T<.2&&(a[y+0]+=1),b<.2&&(a[y+2]+=1),w<.2&&(a[y+4]+=1))}}function h(y){s.push(y.x,y.y,y.z)}function d(y,T){let b=y*3;T.x=t[b+0],T.y=t[b+1],T.z=t[b+2]}function p(){let y=new D,T=new D,b=new D,w=new D,E=new nt,_=new nt,S=new nt;for(let N=0,C=0;N<s.length;N+=9,C+=6){y.set(s[N+0],s[N+1],s[N+2]),T.set(s[N+3],s[N+4],s[N+5]),b.set(s[N+6],s[N+7],s[N+8]),E.set(a[C+0],a[C+1]),_.set(a[C+2],a[C+3]),S.set(a[C+4],a[C+5]),w.copy(y).add(T).add(b).divideScalar(3);let L=g(w);x(E,C+0,y,L),x(_,C+2,T,L),x(S,C+4,b,L)}}function x(y,T,b,w){w<0&&y.x===1&&(a[T]=y.x-1),b.x===0&&b.z===0&&(a[T]=w/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Nn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){jt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,r=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),s+=n.distanceTo(r),e.push(s),r=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),r=0,s=n.length,a;e?a=e:a=t*n[s-1];let o=0,l=s-1,u;for(;o<=l;)if(r=Math.floor(o+(l-o)/2),u=n[r]-a,u<0)o=r+1;else if(u>0)l=r-1;else{l=r;break}if(r=l,n[r]===a)return r/(s-1);let c=n[r],h=n[r+1]-c,d=(a-c)/h;return(r+d)/(s-1)}getTangent(t,e){let r=t-1e-4,s=t+1e-4;r<0&&(r=0),s>1&&(s=1);let a=this.getPoint(r),o=this.getPoint(s),l=e||(a.isVector2?new nt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new D,r=[],s=[],a=[],o=new D,l=new Te;for(let d=0;d<=t;d++){let p=d/t;r[d]=this.getTangentAt(p,new D)}s[0]=new D,a[0]=new D;let u=Number.MAX_VALUE,c=Math.abs(r[0].x),f=Math.abs(r[0].y),h=Math.abs(r[0].z);c<=u&&(u=c,n.set(1,0,0)),f<=u&&(u=f,n.set(0,1,0)),h<=u&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(r[d-1],r[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ue(r[d-1].dot(r[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(r[d],s[d])}if(e===!0){let d=Math.acos(ue(s[0].dot(s[t]),-1,1));d/=t,r[0].dot(o.crossVectors(s[0],s[t]))>0&&(d=-d);for(let p=1;p<=t;p++)s[p].applyMatrix4(l.makeRotationAxis(r[p],d*p)),a[p].crossVectors(r[p],s[p])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Kr=class extends Nn{constructor(t=0,e=0,n=1,r=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new nt){let n=e,r=Math.PI*2,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(a?s=0:s=r),this.aClockwise===!0&&!a&&(s===r?s=-r:s=s-r);let o=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(o),u=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let c=Math.cos(this.aRotation),f=Math.sin(this.aRotation),h=l-this.aX,d=u-this.aY;l=h*c-d*f+this.aX,u=h*f+d*c+this.aY}return n.set(l,u)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Jo=class extends Kr{constructor(t,e,n,r,s,a){super(t,e,n,n,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Gc(){let i=0,t=0,e=0,n=0;function r(s,a,o,l){i=s,t=o,e=-3*s+3*a-2*o-l,n=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,u){r(a,o,u*(o-s),u*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,u,c,f){let h=(a-s)/u-(o-s)/(u+c)+(o-a)/c,d=(o-a)/c-(l-a)/(c+f)+(l-o)/f;h*=c,d*=c,r(a,o,h,d)},calc:function(s){let a=s*s,o=a*s;return i+t*s+e*a+n*o}}}var Cf=new D,If=new D,nc=new Gc,ic=new Gc,rc=new Gc,Ko=class extends Nn{constructor(t=[],e=!1,n="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=r}getPoint(t,e=new D){let n=e,r=this.points,s=r.length,a=(s-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let u,c;this.closed||o>0?u=r[(o-1)%s]:(If.subVectors(r[0],r[1]).add(r[0]),u=If);let f=r[o%s],h=r[(o+1)%s];if(this.closed||o+2<s?c=r[(o+2)%s]:(Cf.subVectors(r[s-1],r[s-2]).add(r[s-1]),c=Cf),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(u.distanceToSquared(f),d),x=Math.pow(f.distanceToSquared(h),d),g=Math.pow(h.distanceToSquared(c),d);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),nc.initNonuniformCatmullRom(u.x,f.x,h.x,c.x,p,x,g),ic.initNonuniformCatmullRom(u.y,f.y,h.y,c.y,p,x,g),rc.initNonuniformCatmullRom(u.z,f.z,h.z,c.z,p,x,g)}else this.curveType==="catmullrom"&&(nc.initCatmullRom(u.x,f.x,h.x,c.x,this.tension),ic.initCatmullRom(u.y,f.y,h.y,c.y,this.tension),rc.initCatmullRom(u.z,f.z,h.z,c.z,this.tension));return n.set(nc.calc(l),ic.calc(l),rc.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let r=t.points[e];this.points.push(r.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let r=this.points[e];t.points.push(r.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let r=t.points[e];this.points.push(new D().fromArray(r))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Df(i,t,e,n,r){let s=(n-t)*.5,a=(r-e)*.5,o=i*i,l=i*o;return(2*e-2*n+s+a)*l+(-3*e+3*n-2*s-a)*o+s*i+e}function Hm(i,t){let e=1-i;return e*e*t}function Nm(i,t){return 2*(1-i)*i*t}function Um(i,t){return i*i*t}function ks(i,t,e,n){return Hm(i,t)+Nm(i,e)+Um(i,n)}function Fm(i,t){let e=1-i;return e*e*e*t}function Om(i,t){let e=1-i;return 3*e*e*i*t}function Bm(i,t){return 3*(1-i)*i*i*t}function km(i,t){return i*i*i*t}function zs(i,t,e,n,r){return Fm(i,t)+Om(i,e)+Bm(i,n)+km(i,r)}var oa=class extends Nn{constructor(t=new nt,e=new nt,n=new nt,r=new nt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=r}getPoint(t,e=new nt){let n=e,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(zs(t,r.x,s.x,a.x,o.x),zs(t,r.y,s.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Qo=class extends Nn{constructor(t=new D,e=new D,n=new D,r=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=r}getPoint(t,e=new D){let n=e,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(zs(t,r.x,s.x,a.x,o.x),zs(t,r.y,s.y,a.y,o.y),zs(t,r.z,s.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},la=class extends Nn{constructor(t=new nt,e=new nt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new nt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new nt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},tl=class extends Nn{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ua=class extends Nn{constructor(t=new nt,e=new nt,n=new nt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new nt){let n=e,r=this.v0,s=this.v1,a=this.v2;return n.set(ks(t,r.x,s.x,a.x),ks(t,r.y,s.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},el=class extends Nn{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){let n=e,r=this.v0,s=this.v1,a=this.v2;return n.set(ks(t,r.x,s.x,a.x),ks(t,r.y,s.y,a.y),ks(t,r.z,s.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ca=class extends Nn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new nt){let n=e,r=this.points,s=(r.length-1)*t,a=Math.floor(s),o=s-a,l=r[a===0?a:a-1],u=r[a],c=r[a>r.length-2?r.length-1:a+1],f=r[a>r.length-3?r.length-1:a+2];return n.set(Df(o,l.x,u.x,c.x,f.x),Df(o,l.y,u.y,c.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let r=t.points[e];this.points.push(r.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let r=this.points[e];t.points.push(r.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let r=t.points[e];this.points.push(new nt().fromArray(r))}return this}},hc=Object.freeze({__proto__:null,ArcCurve:Jo,CatmullRomCurve3:Ko,CubicBezierCurve:oa,CubicBezierCurve3:Qo,EllipseCurve:Kr,LineCurve:la,LineCurve3:tl,QuadraticBezierCurve:ua,QuadraticBezierCurve3:el,SplineCurve:ca}),nl=class extends Nn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new hc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),r=this.getCurveLengths(),s=0;for(;s<r.length;){if(r[s]>=n){let a=r[s]-n,o=this.curves[s],l=o.getLength(),u=l===0?0:1-a/l;return o.getPointAt(u,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,r=this.curves.length;n<r;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let r=0,s=this.curves;r<s.length;r++){let a=s[r],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let u=0;u<l.length;u++){let c=l[u];n&&n.equals(c)||(e.push(c),n=c)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let r=t.curves[e];this.curves.push(r.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let r=this.curves[e];t.curves.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let r=t.curves[e];this.curves.push(new hc[r.type]().fromJSON(r))}return this.cacheLengths=null,this}},lr=class extends nl{constructor(t){super(),this.type="Path",this.currentPoint=new nt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new la(this.currentPoint.clone(),new nt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,r){let s=new ua(this.currentPoint.clone(),new nt(t,e),new nt(n,r));return this.curves.push(s),this.currentPoint.set(n,r),this}bezierCurveTo(t,e,n,r,s,a){let o=new oa(this.currentPoint.clone(),new nt(t,e),new nt(n,r),new nt(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new ca(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,r,s,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,r,s,a),this}absarc(t,e,n,r,s,a){return this.absellipse(t,e,n,n,r,s,a),this}ellipse(t,e,n,r,s,a,o,l){let u=this.currentPoint.x,c=this.currentPoint.y;return this.absellipse(t+u,e+c,n,r,s,a,o,l),this}absellipse(t,e,n,r,s,a,o,l){let u=new Kr(t,e,n,r,s,a,o,l);if(this.curves.length>0){let f=u.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(u);let c=u.getPoint(1);return this.currentPoint.copy(c),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Qr=class extends lr{constructor(t){super(t),this.uuid=wi(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,r=this.holes.length;n<r;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let r=t.holes[e];this.holes.push(r.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let r=this.holes[e];t.holes.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let r=t.holes[e];this.holes.push(new lr().fromJSON(r))}return this}};function zm(i,t,e=2){let n=t&&t.length,r=n?t[0]*e:i.length,s=Ad(i,0,r,e,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,u;if(n&&(s=Xm(i,t,s,e)),i.length>80*e){o=i[0],l=i[1];let c=o,f=l;for(let h=e;h<r;h+=e){let d=i[h],p=i[h+1];d<o&&(o=d),p<l&&(l=p),d>c&&(c=d),p>f&&(f=p)}u=Math.max(c-o,f-l),u=u!==0?32767/u:0}return ha(s,a,e,o,l,u,0),a}function Ad(i,t,e,n,r){let s;if(r===i0(i,t,e,n)>0)for(let a=t;a<e;a+=n)s=Lf(a/n|0,i[a],i[a+1],s);else for(let a=e-n;a>=t;a-=n)s=Lf(a/n|0,i[a],i[a+1],s);return s&&ts(s,s.next)&&(da(s),s=s.next),s}function ur(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(ts(e,e.next)||He(e.prev,e,e.next)===0)){if(da(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ha(i,t,e,n,r,s,a){if(!i)return;!a&&s&&Jm(i,n,r,s);let o=i;for(;i.prev!==i.next;){let l=i.prev,u=i.next;if(s?Vm(i,n,r,s):Gm(i)){t.push(l.i,i.i,u.i),da(i),i=u.next,o=u.next;continue}if(i=u,i===o){a?a===1?(i=jm(ur(i),t),ha(i,t,e,n,r,s,2)):a===2&&Wm(i,t,e,n,r,s):ha(ur(i),t,e,n,r,s,1);break}}}function Gm(i){let t=i.prev,e=i,n=i.next;if(He(t,e,n)>=0)return!1;let r=t.x,s=e.x,a=n.x,o=t.y,l=e.y,u=n.y,c=Math.min(r,s,a),f=Math.min(o,l,u),h=Math.max(r,s,a),d=Math.max(o,l,u),p=n.next;for(;p!==t;){if(p.x>=c&&p.x<=h&&p.y>=f&&p.y<=d&&Us(r,o,s,l,a,u,p.x,p.y)&&He(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Vm(i,t,e,n){let r=i.prev,s=i,a=i.next;if(He(r,s,a)>=0)return!1;let o=r.x,l=s.x,u=a.x,c=r.y,f=s.y,h=a.y,d=Math.min(o,l,u),p=Math.min(c,f,h),x=Math.max(o,l,u),g=Math.max(c,f,h),m=fc(d,p,t,e,n),y=fc(x,g,t,e,n),T=i.prevZ,b=i.nextZ;for(;T&&T.z>=m&&b&&b.z<=y;){if(T.x>=d&&T.x<=x&&T.y>=p&&T.y<=g&&T!==r&&T!==a&&Us(o,c,l,f,u,h,T.x,T.y)&&He(T.prev,T,T.next)>=0||(T=T.prevZ,b.x>=d&&b.x<=x&&b.y>=p&&b.y<=g&&b!==r&&b!==a&&Us(o,c,l,f,u,h,b.x,b.y)&&He(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;T&&T.z>=m;){if(T.x>=d&&T.x<=x&&T.y>=p&&T.y<=g&&T!==r&&T!==a&&Us(o,c,l,f,u,h,T.x,T.y)&&He(T.prev,T,T.next)>=0)return!1;T=T.prevZ}for(;b&&b.z<=y;){if(b.x>=d&&b.x<=x&&b.y>=p&&b.y<=g&&b!==r&&b!==a&&Us(o,c,l,f,u,h,b.x,b.y)&&He(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function jm(i,t){let e=i;do{let n=e.prev,r=e.next.next;!ts(n,r)&&Rd(n,e,e.next,r)&&fa(n,r)&&fa(r,n)&&(t.push(n.i,e.i,r.i),da(e),da(e.next),e=i=r),e=e.next}while(e!==i);return ur(e)}function Wm(i,t,e,n,r,s){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&t0(a,o)){let l=Cd(a,o);a=ur(a,a.next),l=ur(l,l.next),ha(a,t,e,n,r,s,0),ha(l,t,e,n,r,s,0);return}o=o.next}a=a.next}while(a!==i)}function Xm(i,t,e,n){let r=[];for(let s=0,a=t.length;s<a;s++){let o=t[s]*n,l=s<a-1?t[s+1]*n:i.length,u=Ad(i,o,l,n,!1);u===u.next&&(u.steiner=!0),r.push(Qm(u))}r.sort(qm);for(let s=0;s<r.length;s++)e=Ym(r[s],e);return e}function qm(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),r=(t.next.y-t.y)/(t.next.x-t.x);e=n-r}return e}function Ym(i,t){let e=$m(i,t);if(!e)return t;let n=Cd(e,i);return ur(n,n.next),ur(e,e.next)}function $m(i,t){let e=t,n=i.x,r=i.y,s=-1/0,a;if(ts(i,e))return e;do{if(ts(i,e.next))return e.next;if(r<=e.y&&r>=e.next.y&&e.next.y!==e.y){let f=e.x+(r-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>s&&(s=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,u=a.y,c=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Pd(r<u?n:s,r,l,u,r<u?s:n,r,e.x,e.y)){let f=Math.abs(r-e.y)/(n-e.x);fa(e,i)&&(f<c||f===c&&(e.x>a.x||e.x===a.x&&Zm(a,e)))&&(a=e,c=f)}e=e.next}while(e!==o);return a}function Zm(i,t){return He(i.prev,i,t.prev)<0&&He(t.next,i,i.next)<0}function Jm(i,t,e,n){let r=i;do r.z===0&&(r.z=fc(r.x,r.y,t,e,n)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==i);r.prevZ.nextZ=null,r.prevZ=null,Km(r)}function Km(i){let t,e=1;do{let n=i,r;i=null;let s=null;for(t=0;n;){t++;let a=n,o=0;for(let u=0;u<e&&(o++,a=a.nextZ,!!a);u++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(r=n,n=n.nextZ,o--):(r=a,a=a.nextZ,l--),s?s.nextZ=r:i=r,r.prevZ=s,s=r;n=a}s.nextZ=null,e*=2}while(t>1);return i}function fc(i,t,e,n,r){return i=(i-e)*r|0,t=(t-n)*r|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Qm(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Pd(i,t,e,n,r,s,a,o){return(r-a)*(t-o)>=(i-a)*(s-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(s-o)>=(r-a)*(n-o)}function Us(i,t,e,n,r,s,a,o){return!(i===a&&t===o)&&Pd(i,t,e,n,r,s,a,o)}function t0(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!e0(i,t)&&(fa(i,t)&&fa(t,i)&&n0(i,t)&&(He(i.prev,i,t.prev)||He(i,t.prev,t))||ts(i,t)&&He(i.prev,i,i.next)>0&&He(t.prev,t,t.next)>0)}function He(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function ts(i,t){return i.x===t.x&&i.y===t.y}function Rd(i,t,e,n){let r=Ao(He(i,t,e)),s=Ao(He(i,t,n)),a=Ao(He(e,n,i)),o=Ao(He(e,n,t));return!!(r!==s&&a!==o||r===0&&wo(i,e,t)||s===0&&wo(i,n,t)||a===0&&wo(e,i,n)||o===0&&wo(e,t,n))}function wo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Ao(i){return i>0?1:i<0?-1:0}function e0(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Rd(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function fa(i,t){return He(i.prev,i,i.next)<0?He(i,t,i.next)>=0&&He(i,i.prev,t)>=0:He(i,t,i.prev)<0||He(i,i.next,t)<0}function n0(i,t){let e=i,n=!1,r=(i.x+t.x)/2,s=(i.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&r<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Cd(i,t){let e=dc(i.i,i.x,i.y),n=dc(t.i,t.x,t.y),r=i.next,s=t.prev;return i.next=t,t.prev=i,e.next=r,r.prev=e,n.next=e,e.prev=n,s.next=n,n.prev=s,n}function Lf(i,t,e,n){let r=dc(i,t,e);return n?(r.next=n.next,r.prev=n,n.next.prev=r,n.next=r):(r.prev=r,r.next=r),r}function da(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function dc(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function i0(i,t,e,n){let r=0;for(let s=t,a=e-n;s<e;s+=n)r+=(i[a]-i[s])*(i[s+1]+i[a+1]),a=s;return r}var pc=class{static triangulate(t,e,n=2){return zm(t,e,n)}},or=class i{static area(t){let e=t.length,n=0;for(let r=e-1,s=0;s<e;r=s++)n+=t[r].x*t[s].y-t[s].x*t[r].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],r=[],s=[];Hf(t),Nf(n,t);let a=t.length;e.forEach(Hf);for(let l=0;l<e.length;l++)r.push(a),a+=e[l].length,Nf(n,e[l]);let o=pc.triangulate(n,r);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function Hf(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Nf(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var pa=class i extends Ae{constructor(t=new Qr([new nt(.5,.5),new nt(-.5,.5),new nt(-.5,-.5),new nt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,r=[],s=[];for(let o=0,l=t.length;o<l;o++){let u=t[o];a(u)}this.setAttribute("position",new ye(r,3)),this.setAttribute("uv",new ye(s,2)),this.computeVertexNormals();function a(o){let l=[],u=e.curveSegments!==void 0?e.curveSegments:12,c=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,h=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:r0,T,b=!1,w,E,_,S;if(m){T=m.getSpacedPoints(c),b=!0,h=!1;let tt=m.isCatmullRomCurve3?m.closed:!1;w=m.computeFrenetFrames(c,tt),E=new D,_=new D,S=new D}h||(g=0,d=0,p=0,x=0);let N=o.extractPoints(u),C=N.shape,L=N.holes;if(!or.isClockWise(C)){C=C.reverse();for(let tt=0,ht=L.length;tt<ht;tt++){let lt=L[tt];or.isClockWise(lt)&&(L[tt]=lt.reverse())}}function F(tt){let lt=10000000000000001e-36,At=tt[0];for(let _t=1;_t<=tt.length;_t++){let Qt=_t%tt.length,Ft=tt[Qt],he=Ft.x-At.x,fe=Ft.y-At.y,xe=he*he+fe*fe,U=Math.max(Math.abs(Ft.x),Math.abs(Ft.y),Math.abs(At.x),Math.abs(At.y)),Oe=lt*U*U;if(xe<=Oe){tt.splice(Qt,1),_t--;continue}At=Ft}}F(C),L.forEach(F);let P=L.length,B=C;for(let tt=0;tt<P;tt++){let ht=L[tt];C=C.concat(ht)}function V(tt,ht,lt){return ht||qt("ExtrudeGeometry: vec does not exist"),tt.clone().addScaledVector(ht,lt)}let O=C.length;function et(tt,ht,lt){let At,_t,Qt,Ft=tt.x-ht.x,he=tt.y-ht.y,fe=lt.x-tt.x,xe=lt.y-tt.y,U=Ft*Ft+he*he,Oe=Ft*xe-he*fe;if(Math.abs(Oe)>Number.EPSILON){let oe=Math.sqrt(U),Ee=Math.sqrt(fe*fe+xe*xe),mt=ht.x-he/oe,Ue=ht.y+Ft/oe,Vt=lt.x-xe/Ee,Yt=lt.y+fe/Ee,A=((Vt-mt)*xe-(Yt-Ue)*fe)/(Ft*xe-he*fe);At=mt+Ft*A-tt.x,_t=Ue+he*A-tt.y;let v=At*At+_t*_t;if(v<=2)return new nt(At,_t);Qt=Math.sqrt(v/2)}else{let oe=!1;Ft>Number.EPSILON?fe>Number.EPSILON&&(oe=!0):Ft<-Number.EPSILON?fe<-Number.EPSILON&&(oe=!0):Math.sign(he)===Math.sign(xe)&&(oe=!0),oe?(At=-he,_t=Ft,Qt=Math.sqrt(U)):(At=Ft,_t=he,Qt=Math.sqrt(U/2))}return new nt(At/Qt,_t/Qt)}let j=[];for(let tt=0,ht=B.length,lt=ht-1,At=tt+1;tt<ht;tt++,lt++,At++)lt===ht&&(lt=0),At===ht&&(At=0),j[tt]=et(B[tt],B[lt],B[At]);let Y=[],K,Tt=j.concat();for(let tt=0,ht=P;tt<ht;tt++){let lt=L[tt];K=[];for(let At=0,_t=lt.length,Qt=_t-1,Ft=At+1;At<_t;At++,Qt++,Ft++)Qt===_t&&(Qt=0),Ft===_t&&(Ft=0),K[At]=et(lt[At],lt[Qt],lt[Ft]);Y.push(K),Tt=Tt.concat(K)}let Ut;if(g===0)Ut=or.triangulateShape(B,L);else{let tt=[],ht=[];for(let lt=0;lt<g;lt++){let At=lt/g,_t=d*Math.cos(At*Math.PI/2),Qt=p*Math.sin(At*Math.PI/2)+x;for(let Ft=0,he=B.length;Ft<he;Ft++){let fe=V(B[Ft],j[Ft],Qt);Bt(fe.x,fe.y,-_t),At===0&&tt.push(fe)}for(let Ft=0,he=P;Ft<he;Ft++){let fe=L[Ft];K=Y[Ft];let xe=[];for(let U=0,Oe=fe.length;U<Oe;U++){let oe=V(fe[U],K[U],Qt);Bt(oe.x,oe.y,-_t),At===0&&xe.push(oe)}At===0&&ht.push(xe)}}Ut=or.triangulateShape(tt,ht)}let q=Ut.length,ot=p+x;for(let tt=0;tt<O;tt++){let ht=h?V(C[tt],Tt[tt],ot):C[tt];b?(_.copy(w.normals[0]).multiplyScalar(ht.x),E.copy(w.binormals[0]).multiplyScalar(ht.y),S.copy(T[0]).add(_).add(E),Bt(S.x,S.y,S.z)):Bt(ht.x,ht.y,0)}for(let tt=1;tt<=c;tt++)for(let ht=0;ht<O;ht++){let lt=h?V(C[ht],Tt[ht],ot):C[ht];b?(_.copy(w.normals[tt]).multiplyScalar(lt.x),E.copy(w.binormals[tt]).multiplyScalar(lt.y),S.copy(T[tt]).add(_).add(E),Bt(S.x,S.y,S.z)):Bt(lt.x,lt.y,f/c*tt)}for(let tt=g-1;tt>=0;tt--){let ht=tt/g,lt=d*Math.cos(ht*Math.PI/2),At=p*Math.sin(ht*Math.PI/2)+x;for(let _t=0,Qt=B.length;_t<Qt;_t++){let Ft=V(B[_t],j[_t],At);Bt(Ft.x,Ft.y,f+lt)}for(let _t=0,Qt=L.length;_t<Qt;_t++){let Ft=L[_t];K=Y[_t];for(let he=0,fe=Ft.length;he<fe;he++){let xe=V(Ft[he],K[he],At);b?Bt(xe.x,xe.y+T[c-1].y,T[c-1].x+lt):Bt(xe.x,xe.y,f+lt)}}}wt(),kt();function wt(){let tt=r.length/3;if(h){let ht=0,lt=O*ht;for(let At=0;At<q;At++){let _t=Ut[At];Se(_t[2]+lt,_t[1]+lt,_t[0]+lt)}ht=c+g*2,lt=O*ht;for(let At=0;At<q;At++){let _t=Ut[At];Se(_t[0]+lt,_t[1]+lt,_t[2]+lt)}}else{for(let ht=0;ht<q;ht++){let lt=Ut[ht];Se(lt[2],lt[1],lt[0])}for(let ht=0;ht<q;ht++){let lt=Ut[ht];Se(lt[0]+O*c,lt[1]+O*c,lt[2]+O*c)}}n.addGroup(tt,r.length/3-tt,0)}function kt(){let tt=r.length/3,ht=0;vt(B,ht),ht+=B.length;for(let lt=0,At=L.length;lt<At;lt++){let _t=L[lt];vt(_t,ht),ht+=_t.length}n.addGroup(tt,r.length/3-tt,1)}function vt(tt,ht){let lt=tt.length;for(;--lt>=0;){let At=lt,_t=lt-1;_t<0&&(_t=tt.length-1);for(let Qt=0,Ft=c+g*2;Qt<Ft;Qt++){let he=O*Qt,fe=O*(Qt+1),xe=ht+At+he,U=ht+_t+he,Oe=ht+_t+fe,oe=ht+At+fe;Xt(xe,U,Oe,oe)}}}function Bt(tt,ht,lt){l.push(tt),l.push(ht),l.push(lt)}function Se(tt,ht,lt){ae(tt),ae(ht),ae(lt);let At=r.length/3,_t=y.generateTopUV(n,r,At-3,At-2,At-1);ce(_t[0]),ce(_t[1]),ce(_t[2])}function Xt(tt,ht,lt,At){ae(tt),ae(ht),ae(At),ae(ht),ae(lt),ae(At);let _t=r.length/3,Qt=y.generateSideWallUV(n,r,_t-6,_t-3,_t-2,_t-1);ce(Qt[0]),ce(Qt[1]),ce(Qt[3]),ce(Qt[1]),ce(Qt[2]),ce(Qt[3])}function ae(tt){r.push(l[tt*3+0]),r.push(l[tt*3+1]),r.push(l[tt*3+2])}function ce(tt){s.push(tt.x),s.push(tt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return s0(e,n,t)}static fromJSON(t,e){let n=[];for(let s=0,a=t.shapes.length;s<a;s++){let o=e[t.shapes[s]];n.push(o)}let r=t.options.extrudePath;return r!==void 0&&(t.options.extrudePath=new hc[r.type]().fromJSON(r)),new i(n,t.options)}},r0={generateTopUV:function(i,t,e,n,r){let s=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],u=t[r*3],c=t[r*3+1];return[new nt(s,a),new nt(o,l),new nt(u,c)]},generateSideWallUV:function(i,t,e,n,r,s){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],u=t[n*3],c=t[n*3+1],f=t[n*3+2],h=t[r*3],d=t[r*3+1],p=t[r*3+2],x=t[s*3],g=t[s*3+1],m=t[s*3+2];return Math.abs(o-c)<Math.abs(a-u)?[new nt(a,1-l),new nt(u,1-f),new nt(h,1-p),new nt(x,1-m)]:[new nt(o,1-l),new nt(c,1-f),new nt(d,1-p),new nt(g,1-m)]}};function s0(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,r=i.length;n<r;n++){let s=i[n];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var ma=class i extends Zo{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],r=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,r,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},zn=class i extends Ae{constructor(t=1,e=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:r};let s=t/2,a=e/2,o=Math.floor(n),l=Math.floor(r),u=o+1,c=l+1,f=t/o,h=e/l,d=[],p=[],x=[],g=[];for(let m=0;m<c;m++){let y=m*h-a;for(let T=0;T<u;T++){let b=T*f-s;p.push(b,-y,0),x.push(0,0,1),g.push(T/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let T=y+u*m,b=y+u*(m+1),w=y+1+u*(m+1),E=y+1+u*m;d.push(T,b,E),d.push(b,w,E)}this.setIndex(d),this.setAttribute("position",new ye(p,3)),this.setAttribute("normal",new ye(x,3)),this.setAttribute("uv",new ye(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var es=class i extends Ae{constructor(t=1,e=32,n=16,r=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),u=0,c=[],f=new D,h=new D,d=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let y=[],T=m/n,b=a+T*o,w=t*Math.cos(b),E=Math.sqrt(t*t-w*w),_=0;m===0&&a===0?_=.5/e:m===n&&l===Math.PI&&(_=-.5/e);for(let S=0;S<=e;S++){let N=S/e,C=r+N*s;f.x=-E*Math.cos(C),f.y=w,f.z=E*Math.sin(C),p.push(f.x,f.y,f.z),h.copy(f).normalize(),x.push(h.x,h.y,h.z),g.push(N+_,1-T),y.push(u++)}c.push(y)}for(let m=0;m<n;m++)for(let y=0;y<e;y++){let T=c[m][y+1],b=c[m][y],w=c[m+1][y],E=c[m+1][y+1];(m!==0||a>0)&&d.push(T,b,E),(m!==n-1||l<Math.PI)&&d.push(b,w,E)}this.setIndex(d),this.setAttribute("position",new ye(p,3)),this.setAttribute("normal",new ye(x,3)),this.setAttribute("uv",new ye(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ns=class i extends Ae{constructor(t=1,e=.4,n=12,r=48,s=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:r,arc:s,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let l=[],u=[],c=[],f=[],h=new D,d=new D,p=new D;for(let x=0;x<=n;x++){let g=a+x/n*o;for(let m=0;m<=r;m++){let y=m/r*s;d.x=(t+e*Math.cos(g))*Math.cos(y),d.y=(t+e*Math.cos(g))*Math.sin(y),d.z=e*Math.sin(g),u.push(d.x,d.y,d.z),h.x=t*Math.cos(y),h.y=t*Math.sin(y),p.subVectors(d,h).normalize(),c.push(p.x,p.y,p.z),f.push(m/r),f.push(x/n)}}for(let x=1;x<=n;x++)for(let g=1;g<=r;g++){let m=(r+1)*x+g-1,y=(r+1)*(x-1)+g-1,T=(r+1)*(x-1)+g,b=(r+1)*x+g;l.push(m,y,b),l.push(y,T,b)}this.setIndex(l),this.setAttribute("position",new ye(u,3)),this.setAttribute("normal",new ye(c,3)),this.setAttribute("uv",new ye(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function gr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let r=i[e][n];if(Uf(r))r.isRenderTargetTexture?(jt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=r.clone();else if(Array.isArray(r))if(Uf(r[0])){let s=[];for(let a=0,o=r.length;a<o;a++)s[a]=r[a].clone();t[e][n]=s}else t[e][n]=r.slice();else t[e][n]=r}}return t}function bn(i){let t={};for(let e=0;e<i.length;e++){let n=gr(i[e]);for(let r in n)t[r]=n[r]}return t}function Uf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function a0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Vc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:le.workingColorSpace}var Ai={clone:gr,merge:bn},o0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,l0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ne=class extends Yn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=o0,this.fragmentShader=l0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=gr(t.uniforms),this.uniformsGroups=a0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let r in this.uniforms){let a=this.uniforms[r].value;a&&a.isTexture?e.uniforms[r]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[r]={type:"m4",value:a.toArray()}:e.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let r=t.uniforms[n];switch(this.uniforms[n]={},r.type){case"t":this.uniforms[n].value=e[r.value]||null;break;case"c":this.uniforms[n].value=new zt().setHex(r.value);break;case"v2":this.uniforms[n].value=new nt().fromArray(r.value);break;case"v3":this.uniforms[n].value=new D().fromArray(r.value);break;case"v4":this.uniforms[n].value=new De().fromArray(r.value);break;case"m3":this.uniforms[n].value=new $t().fromArray(r.value);break;case"m4":this.uniforms[n].value=new Te().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},is=class extends Ne{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},In=class extends Yn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new zt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new zt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=nu,this.normalScale=new nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var il=class extends Yn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=dd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},rl=class extends Yn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};var ga=class extends vi{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function Br(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Po(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Gi=class{constructor(t,e,n,r){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,r=e[n],s=e[n-1];n:{t:{let a;e:{i:if(!(t<r)){for(let o=n+2;;){if(r===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=r,r=e[++n],t<r)break t}a=e.length;break e}if(!(t>=s)){let o=e[1];t<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(r=s,s=e[--n-1],t>=s)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(r=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,t,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=t*r;for(let a=0;a!==r;++a)e[a]=n[s+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},sl=class extends Gi{constructor(t,e,n,r){super(t,e,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:oc,endingEnd:oc}}intervalChanged_(t,e,n){let r=this.parameterPositions,s=t-2,a=t+1,o=r[s],l=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case lc:s=t,o=2*e-n;break;case uc:s=r.length-2,o=e+r[s]-r[s+1];break;default:s=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case lc:a=t,l=2*n-e;break;case uc:a=1,l=n+r[1]-r[0];break;default:a=t-1,l=e}let u=(n-e)*.5,c=this.valueSize;this._weightPrev=u/(e-o),this._weightNext=u/(l-n),this._offsetPrev=s*c,this._offsetNext=a*c}interpolate_(t,e,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,u=l-o,c=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,p=(n-e)/(r-e),x=p*p,g=x*p,m=-h*g+2*h*x-h*p,y=(1+h)*g+(-1.5-2*h)*x+(-.5+h)*p+1,T=(-1-d)*g+(1.5+d)*x+.5*p,b=d*g-d*x;for(let w=0;w!==o;++w)s[w]=m*a[c+w]+y*a[u+w]+T*a[l+w]+b*a[f+w];return s}},al=class extends Gi{constructor(t,e,n,r){super(t,e,n,r)}interpolate_(t,e,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,u=l-o,c=(n-e)/(r-e),f=1-c;for(let h=0;h!==o;++h)s[h]=a[u+h]*f+a[l+h]*c;return s}},ol=class extends Gi{constructor(t,e,n,r){super(t,e,n,r)}interpolate_(t){return this.copySampleValue_(t-1)}},ll=class extends Gi{interpolate_(t,e,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,u=l-o,c=this.inTangents,f=this.outTangents;if(!c||!f){let p=(n-e)/(r-e),x=1-p;for(let g=0;g!==o;++g)s[g]=a[u+g]*x+a[l+g]*p;return s}let h=o*2,d=t-1;for(let p=0;p!==o;++p){let x=a[u+p],g=a[l+p],m=d*h+p*2,y=f[m],T=f[m+1],b=t*h+p*2,w=c[b],E=c[b+1],_=c0(n,e,y,w,r);s[p]=Id(_,x,T,E,g)}return s}};function Id(i,t,e,n,r){let s=1-i;return s*s*s*t+3*s*s*i*e+3*s*i*i*n+i*i*i*r}function u0(i,t,e,n,r){let s=1-i;return 3*s*s*(e-t)+6*s*i*(n-e)+3*i*i*(r-n)}function c0(i,t,e,n,r){let s=(i-t)/(r-t);for(let a=0;a<8;a++){let o=Id(s,t,e,n,r)-i;if(Math.abs(o)<1e-10)break;let l=u0(s,t,e,n,r);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-o/l))}return s}var Un=class{constructor(t,e,n,r){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Br(e,this.TimeBufferType),this.values=Br(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Br(t.times,Array),values:Br(t.values,Array)};let r=t.getInterpolation();r!==t.DefaultInterpolation&&(n.interpolation=r),Po(t.settings)&&(n.settings={inTangents:Br(t.settings.inTangents,Array),outTangents:Br(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ol(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new al(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new sl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ll(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Gs:e=this.InterpolantFactoryMethodDiscrete;break;case zo:e=this.InterpolantFactoryMethodLinear;break;case Io:e=this.InterpolantFactoryMethodSmooth;break;case ac:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return jt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Gs;case this.InterpolantFactoryMethodLinear:return zo;case this.InterpolantFactoryMethodSmooth:return Io;case this.InterpolantFactoryMethodBezier:return ac}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,r=e.length;n!==r;++n)e[n]+=t;Po(this.settings)&&(Ff(this.settings.inTangents,t),Ff(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,r=e.length;n!==r;++n)e[n]*=t;Po(this.settings)&&(Of(this.settings.inTangents,t),Of(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,r=n.length,s=0,a=r-1;for(;s!==r&&n[s]<t;)++s;for(;a!==-1&&n[a]>e;)--a;if(++a,s!==0||a!==r){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(qt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,r=this.values,s=n.length;s===0&&(qt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){qt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){qt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(r!==void 0&&tm(r))for(let o=0,l=r.length;o!==l;++o){let u=r[o];if(isNaN(u)){qt("KeyframeTrack: Value is not a valid number.",this,o,u),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Io,s=t.length-1,a=1;for(let o=1;o<s;++o){let l=!1,u=t[o],c=t[o+1];if(u!==c&&(o!==1||u!==t[0]))if(r)l=!0;else{let f=o*n,h=f-n,d=f+n;for(let p=0;p!==n;++p){let x=e[f+p];if(x!==e[h+p]||x!==e[d+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,h=a*n;for(let d=0;d!==n;++d)e[h+d]=e[f+d]}++a}}if(s>0){t[a]=t[s];for(let o=s*n,l=a*n,u=0;u!==n;++u)e[l+u]=e[o+u];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,r=new n(this.name,t,e);return r.createInterpolant=this.createInterpolant,Po(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Ff(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Of(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Un.prototype.ValueTypeName="";Un.prototype.TimeBufferType=Float32Array;Un.prototype.ValueBufferType=Float32Array;Un.prototype.DefaultInterpolation=zo;var Vi=class extends Un{constructor(t,e,n){super(t,e,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=Gs;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var ul=class extends Un{constructor(t,e,n,r){super(t,e,n,r)}};ul.prototype.ValueTypeName="color";var cl=class extends Un{constructor(t,e,n,r){super(t,e,n,r)}};cl.prototype.ValueTypeName="number";var hl=class extends Gi{constructor(t,e,n,r){super(t,e,n,r)}interpolate_(t,e,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(r-e),u=t*o;for(let c=u+o;u!==c;u+=4)ii.slerpFlat(s,0,a,u-o,a,u,l);return s}},xa=class extends Un{constructor(t,e,n,r){super(t,e,n,r)}InterpolantFactoryMethodLinear(t){return new hl(this.times,this.values,this.getValueSize(),t)}};xa.prototype.ValueTypeName="quaternion";xa.prototype.InterpolantFactoryMethodSmooth=void 0;var ji=class extends Un{constructor(t,e,n){super(t,e,n)}};ji.prototype.ValueTypeName="string";ji.prototype.ValueBufferType=Array;ji.prototype.DefaultInterpolation=Gs;ji.prototype.InterpolantFactoryMethodLinear=void 0;ji.prototype.InterpolantFactoryMethodSmooth=void 0;var fl=class extends Un{constructor(t,e,n,r){super(t,e,n,r)}};fl.prototype.ValueTypeName="vector";var dl=class{constructor(t,e,n){let r=this,s=!1,a=0,o=0,l,u=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(c){o++,s===!1&&r.onStart!==void 0&&r.onStart(c,a,o),s=!0},this.itemEnd=function(c){a++,r.onProgress!==void 0&&r.onProgress(c,a,o),a===o&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(c){r.onError!==void 0&&r.onError(c)},this.resolveURL=function(c){return c=c.normalize("NFC"),l?l(c):c},this.setURLModifier=function(c){return l=c,this},this.addHandler=function(c,f){return u.push(c,f),this},this.removeHandler=function(c){let f=u.indexOf(c);return f!==-1&&u.splice(f,2),this},this.getHandler=function(c){for(let f=0,h=u.length;f<h;f+=2){let d=u[f],p=u[f+1];if(d.global&&(d.lastIndex=0),d.test(c))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Dd=new dl,pl=class{constructor(t){this.manager=t!==void 0?t:Dd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(r,s){n.load(t,r,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};pl.DEFAULT_MATERIAL_NAME="__DEFAULT";var rs=class extends We{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new zt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},_a=class extends rs{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(We.DEFAULT_UP),this.updateMatrix(),this.groundColor=new zt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},sc=new Te,Bf=new D,kf=new D,ya=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new nt(512,512),this.mapType=Dn,this.map=null,this.mapPass=null,this.matrix=new Te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ki,this._frameExtents=new nt(1,1),this._viewportCount=1,this._viewports=[new De(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Bf.setFromMatrixPosition(t.matrixWorld),e.position.copy(Bf),kf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(kf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,r){sc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(sc,t.coordinateSystem,t.reversedDepth);let s=this._frameExtents,a=r?r.z/s.x:1,o=r?r.w/s.y:1,l=r?r.x/s.x:0,u=r?r.y/s.y:0;t.coordinateSystem===Wr||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+u,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+u,0,0,.5,.5,0,0,0,1),e.multiply(sc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ro=new D,Co=new ii,ti=new D,va=class extends We{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Te,this.projectionMatrix=new Te,this.projectionMatrixInverse=new Te,this.coordinateSystem=kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ro,Co,ti),ti.x===1&&ti.y===1&&ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ro,Co,ti.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(Ro,Co,ti),ti.x===1&&ti.y===1&&ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ro,Co,ti.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Fi=new D,zf=new nt,Gf=new nt,yn=class extends va{constructor(t=50,e=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=qr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Os*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return qr*2*Math.atan(Math.tan(Os*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Fi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Fi.x,Fi.y).multiplyScalar(-t/Fi.z),Fi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Fi.x,Fi.y).multiplyScalar(-t/Fi.z)}getViewSize(t,e){return this.getViewBounds(t,zf,Gf),e.subVectors(Gf,zf)}setViewOffset(t,e,n,r,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Os*.5*this.fov)/this.zoom,n=2*e,r=this.aspect*n,s=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,u=a.fullHeight;s+=a.offsetX*r/l,e-=a.offsetY*n/u,r*=a.width/l,n*=a.height/u}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var mc=class extends ya{constructor(){super(new yn(90,1,.5,500)),this.isPointLightShadow=!0}},ss=class extends rs{constructor(t,e,n=0,r=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=r,this.shadow=new mc}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},cr=class extends va{constructor(t=-1,e=1,n=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=n-t,a=n+t,o=r+e,l=r-e;if(this.view!==null&&this.view.enabled){let u=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=u*this.view.offsetX,a=s+u*this.view.width,o-=c*this.view.offsetY,l=o-c*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},gc=class extends ya{constructor(){super(new cr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ba=class extends rs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(We.DEFAULT_UP),this.updateMatrix(),this.target=new We,this.shadow=new gc}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var kr=-90,zr=1,as=class extends We{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new yn(kr,zr,t,e);r.layers=this.layers,this.add(r);let s=new yn(kr,zr,t,e);s.layers=this.layers,this.add(s);let a=new yn(kr,zr,t,e);a.layers=this.layers,this.add(a);let o=new yn(kr,zr,t,e);o.layers=this.layers,this.add(o);let l=new yn(kr,zr,t,e);l.layers=this.layers,this.add(l);let u=new yn(kr,zr,t,e);u.layers=this.layers,this.add(u)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,r,s,a,o,l]=e;for(let u of e)this.remove(u);if(t===kn)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Wr)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let u of e)this.add(u),u.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,u,c]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(n,1,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(f,h,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ml=class extends yn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},Ma=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=h0.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function h0(){this._document.hidden===!1&&this.reset()}var jc="\\[\\]\\.:\\/",f0=new RegExp("["+jc+"]","g"),Wc="[^"+jc+"]",d0="[^"+jc.replace("\\.","")+"]",p0=/((?:WC+[\/:])*)/.source.replace("WC",Wc),m0=/(WCOD+)?/.source.replace("WCOD",d0),g0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Wc),x0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Wc),_0=new RegExp("^"+p0+m0+g0+x0+"$"),y0=["material","materials","bones","map"],xc=class{constructor(t,e,n){let r=n||Re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,r)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=n.length;r!==s;++r)n[r].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Re=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(f0,"")}static parseTrackName(t){let e=_0.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=n.nodeName.substring(r+1);y0.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},r=n(t.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)t[e++]=n[r]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,r=e.propertyName,s=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){jt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let u=e.objectIndex;switch(n){case"materials":if(!t.material){qt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){qt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){qt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let c=0;c<t.length;c++)if(t[c].name===u){u=c;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){qt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){qt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){qt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(u!==void 0){if(t[u]===void 0){qt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[u]}}let a=t[r];if(a===void 0){let u=e.nodeName;qt("PropertyBinding: Trying to update property for track: "+u+"."+r+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!t.geometry){qt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){qt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Re.Composite=xc;Re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Re.prototype.GetterByBindingType=[Re.prototype._getValue_direct,Re.prototype._getValue_array,Re.prototype._getValue_arrayElement,Re.prototype._getValue_toArray];Re.prototype.SetterByBindingTypeAndVersioning=[[Re.prototype._setValue_direct,Re.prototype._setValue_direct_setNeedsUpdate,Re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_array,Re.prototype._setValue_array_setNeedsUpdate,Re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_arrayElement,Re.prototype._setValue_arrayElement_setNeedsUpdate,Re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_fromArray,Re.prototype._setValue_fromArray_setNeedsUpdate,Re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var lb=new Float32Array(1);var Jc=class Jc{constructor(t,e,n,r){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,r){let s=this.elements;return s[0]=t,s[2]=e,s[1]=n,s[3]=r,this}};Jc.prototype.isMatrix2=!0;var _c=Jc;function Xc(i,t,e,n){let r=v0(n);switch(e){case Cc:return i*t;case Dc:return i*t/r.components*r.byteLength;case Sl:return i*t/r.components*r.byteLength;case qi:return i*t*2/r.components*r.byteLength;case Tl:return i*t*2/r.components*r.byteLength;case Ic:return i*t*3/r.components*r.byteLength;case Jn:return i*t*4/r.components*r.byteLength;case El:return i*t*4/r.components*r.byteLength;case Ia:case Da:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case La:case Ha:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Al:case Rl:return Math.max(i,16)*Math.max(t,8)/4;case wl:case Pl:return Math.max(i,8)*Math.max(t,8)/2;case Cl:case Il:case Ll:case Hl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Dl:case Na:case Nl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ul:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Fl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ol:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Bl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case kl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case zl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Gl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Vl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case jl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Wl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Xl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ql:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Yl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case $l:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Zl:case Jl:case Kl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Ql:case tu:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ua:case eu:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function v0(i){switch(i){case Dn:case wc:return{byteLength:1,components:1};case us:case Ac:case un:return{byteLength:2,components:1};case bl:case Ml:return{byteLength:2,components:4};case $n:case vl:case Zn:return{byteLength:4,components:1};case Pc:case Rc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?jt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function tp(){let i=null,t=!1,e=null,n=null;function r(s,a){n=i.requestAnimationFrame(r),e(s,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(r),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){i=s}}}function w0(i){let t=new WeakMap;function e(o,l){let u=o.array,c=o.usage,f=u.byteLength,h=i.createBuffer();i.bindBuffer(l,h),i.bufferData(l,u,c),o.onUploadCallback();let d;if(u instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)d=i.HALF_FLOAT;else if(u instanceof Uint16Array)o.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)d=i.SHORT;else if(u instanceof Uint32Array)d=i.UNSIGNED_INT;else if(u instanceof Int32Array)d=i.INT;else if(u instanceof Int8Array)d=i.BYTE;else if(u instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:h,type:d,bytesPerElement:u.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,u){let c=l.array,f=l.updateRanges;if(i.bindBuffer(u,o),f.length===0)i.bufferSubData(u,0,c);else{f.sort((d,p)=>d.start-p.start);let h=0;for(let d=1;d<f.length;d++){let p=f[h],x=f[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++h,f[h]=x)}f.length=h+1;for(let d=0,p=f.length;d<p;d++){let x=f[d];i.bufferSubData(u,x.start*c.BYTES_PER_ELEMENT,c,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let c=t.get(o);(!c||c.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let u=t.get(o);if(u===void 0)t.set(o,e(o,l));else if(u.version<o.version){if(u.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,o,l),u.version=o.version}}return{get:r,remove:s,update:a}}var A0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,P0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,R0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,C0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,I0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,D0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,L0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,H0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,N0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,U0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,F0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,O0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,B0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,k0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,z0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,G0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,V0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,j0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,W0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,X0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,q0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Y0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,$0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Z0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,J0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,K0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Q0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,tg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,eg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ng="gl_FragColor = linearToOutputTexel( gl_FragColor );",ig=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,rg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,sg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ag=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,og=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,lg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ug=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,cg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,dg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,pg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,mg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,_g=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,yg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,vg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,bg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Mg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Sg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Tg=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Eg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,wg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ag=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Rg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Cg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ig=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Hg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ng=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ug=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Fg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Og=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Bg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,kg=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,zg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Vg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Wg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Xg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,$g=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Zg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Jg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Kg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ex=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,nx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ix=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,sx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ax=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ox=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,ux=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,cx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,hx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,fx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,dx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,px=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,mx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,gx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,xx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_x=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,yx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,bx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Mx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Sx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ex=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,wx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ax=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Px=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ix=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Lx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Hx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Nx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Ux=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ox=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Bx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,zx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Wx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,qx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Yx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$x=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Jx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,e_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,n_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,i_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,r_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,s_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,se={alphahash_fragment:A0,alphahash_pars_fragment:P0,alphamap_fragment:R0,alphamap_pars_fragment:C0,alphatest_fragment:I0,alphatest_pars_fragment:D0,aomap_fragment:L0,aomap_pars_fragment:H0,batching_pars_vertex:N0,batching_vertex:U0,begin_vertex:F0,beginnormal_vertex:O0,bsdfs:B0,iridescence_fragment:k0,bumpmap_pars_fragment:z0,clipping_planes_fragment:G0,clipping_planes_pars_fragment:V0,clipping_planes_pars_vertex:j0,clipping_planes_vertex:W0,color_fragment:X0,color_pars_fragment:q0,color_pars_vertex:Y0,color_vertex:$0,common:Z0,defaultnormal_vertex:J0,displacementmap_pars_vertex:K0,displacementmap_vertex:Q0,emissivemap_fragment:tg,emissivemap_pars_fragment:eg,colorspace_fragment:ng,colorspace_pars_fragment:ig,envmap_fragment:rg,envmap_common_pars_fragment:sg,envmap_pars_fragment:ag,envmap_pars_vertex:og,envmap_physical_pars_fragment:_g,envmap_vertex:lg,fog_vertex:ug,fog_pars_vertex:cg,fog_fragment:hg,fog_pars_fragment:fg,gradientmap_pars_fragment:dg,lightmap_pars_fragment:pg,lights_lambert_fragment:mg,lights_lambert_pars_fragment:gg,lights_pars_begin:xg,lights_toon_fragment:yg,lights_toon_pars_fragment:vg,lights_phong_fragment:bg,lights_phong_pars_fragment:Mg,lights_physical_fragment:Sg,lights_physical_pars_fragment:Tg,lights_fragment_begin:Eg,lights_fragment_maps:wg,lights_fragment_end:Ag,lightprobes_pars_fragment:Pg,logdepthbuf_fragment:Rg,logdepthbuf_pars_fragment:Cg,logdepthbuf_pars_vertex:Ig,logdepthbuf_vertex:Dg,map_fragment:Lg,map_pars_fragment:Hg,map_particle_fragment:Ng,map_particle_pars_fragment:Ug,metalnessmap_fragment:Fg,metalnessmap_pars_fragment:Og,morphinstance_vertex:Bg,morphcolor_vertex:kg,morphnormal_vertex:zg,morphtarget_pars_vertex:Gg,morphtarget_vertex:Vg,normal_fragment_begin:jg,normal_fragment_maps:Wg,normal_pars_fragment:Xg,normal_pars_vertex:qg,normal_vertex:Yg,normalmap_pars_fragment:$g,clearcoat_normal_fragment_begin:Zg,clearcoat_normal_fragment_maps:Jg,clearcoat_pars_fragment:Kg,iridescence_pars_fragment:Qg,opaque_fragment:tx,packing:ex,premultiplied_alpha_fragment:nx,project_vertex:ix,dithering_fragment:rx,dithering_pars_fragment:sx,roughnessmap_fragment:ax,roughnessmap_pars_fragment:ox,shadowmap_pars_fragment:lx,shadowmap_pars_vertex:ux,shadowmap_vertex:cx,shadowmask_pars_fragment:hx,skinbase_vertex:fx,skinning_pars_vertex:dx,skinning_vertex:px,skinnormal_vertex:mx,specularmap_fragment:gx,specularmap_pars_fragment:xx,tonemapping_fragment:_x,tonemapping_pars_fragment:yx,transmission_fragment:vx,transmission_pars_fragment:bx,uv_pars_fragment:Mx,uv_pars_vertex:Sx,uv_vertex:Tx,worldpos_vertex:Ex,background_vert:wx,background_frag:Ax,backgroundCube_vert:Px,backgroundCube_frag:Rx,cube_vert:Cx,cube_frag:Ix,depth_vert:Dx,depth_frag:Lx,distance_vert:Hx,distance_frag:Nx,equirect_vert:Ux,equirect_frag:Fx,linedashed_vert:Ox,linedashed_frag:Bx,meshbasic_vert:kx,meshbasic_frag:zx,meshlambert_vert:Gx,meshlambert_frag:Vx,meshmatcap_vert:jx,meshmatcap_frag:Wx,meshnormal_vert:Xx,meshnormal_frag:qx,meshphong_vert:Yx,meshphong_frag:$x,meshphysical_vert:Zx,meshphysical_frag:Jx,meshtoon_vert:Kx,meshtoon_frag:Qx,points_vert:t_,points_frag:e_,shadow_vert:n_,shadow_frag:i_,sprite_vert:r_,sprite_frag:s_},St={common:{diffuse:{value:new zt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $t}},envmap:{envMap:{value:null},envMapRotation:{value:new $t},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $t}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $t}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $t},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $t},normalScale:{value:new nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $t},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $t}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $t}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $t}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new zt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new zt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0},uvTransform:{value:new $t}},sprite:{diffuse:{value:new zt(16777215)},opacity:{value:1},center:{value:new nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}}},ai={basic:{uniforms:bn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:se.meshbasic_vert,fragmentShader:se.meshbasic_frag},lambert:{uniforms:bn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new zt(0)},envMapIntensity:{value:1}}]),vertexShader:se.meshlambert_vert,fragmentShader:se.meshlambert_frag},phong:{uniforms:bn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new zt(0)},specular:{value:new zt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:se.meshphong_vert,fragmentShader:se.meshphong_frag},standard:{uniforms:bn([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new zt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag},toon:{uniforms:bn([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new zt(0)}}]),vertexShader:se.meshtoon_vert,fragmentShader:se.meshtoon_frag},matcap:{uniforms:bn([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:se.meshmatcap_vert,fragmentShader:se.meshmatcap_frag},points:{uniforms:bn([St.points,St.fog]),vertexShader:se.points_vert,fragmentShader:se.points_frag},dashed:{uniforms:bn([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:se.linedashed_vert,fragmentShader:se.linedashed_frag},depth:{uniforms:bn([St.common,St.displacementmap]),vertexShader:se.depth_vert,fragmentShader:se.depth_frag},normal:{uniforms:bn([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:se.meshnormal_vert,fragmentShader:se.meshnormal_frag},sprite:{uniforms:bn([St.sprite,St.fog]),vertexShader:se.sprite_vert,fragmentShader:se.sprite_frag},background:{uniforms:{uvTransform:{value:new $t},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:se.background_vert,fragmentShader:se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $t}},vertexShader:se.backgroundCube_vert,fragmentShader:se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:se.cube_vert,fragmentShader:se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:se.equirect_vert,fragmentShader:se.equirect_frag},distance:{uniforms:bn([St.common,St.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:se.distance_vert,fragmentShader:se.distance_frag},shadow:{uniforms:bn([St.lights,St.fog,{color:{value:new zt(0)},opacity:{value:1}}]),vertexShader:se.shadow_vert,fragmentShader:se.shadow_frag}};ai.physical={uniforms:bn([ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $t},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $t},clearcoatNormalScale:{value:new nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $t},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new $t},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $t},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $t},sheen:{value:0},sheenColor:{value:new zt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $t},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $t},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $t},transmissionSamplerSize:{value:new nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $t},attenuationDistance:{value:0},attenuationColor:{value:new zt(0)},specularColor:{value:new zt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $t},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $t},anisotropyVector:{value:new nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $t}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag};var ru={r:0,b:0,g:0},a_=new Te,ep=new $t;ep.set(-1,0,0,0,1,0,0,0,1);function o_(i,t,e,n,r,s){let a=new zt(0),o=r===!0?0:1,l,u,c=null,f=0,h=null;function d(y){let T=y.isScene===!0?y.background:null;if(T&&T.isTexture){let b=y.backgroundBlurriness>0;T=t.get(T,b)}return T}function p(y){let T=!1,b=d(y);b===null?g(a,o):b&&b.isColor&&(g(b,1),T=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,s):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(i.autoClear||T)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(y,T){let b=d(T);b&&b.isCubeTexture?(u===void 0&&(u=new Zt(new Rn(1,1,1),new Ne({name:"BackgroundCubeMaterial",uniforms:gr(ai.backgroundCube.uniforms),vertexShader:ai.backgroundCube.vertexShader,fragmentShader:ai.backgroundCube.fragmentShader,side:rn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(w,E,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(u)),u.material.uniforms.envMap.value=b,u.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(a_.makeRotationFromEuler(T.backgroundRotation)).transpose(),b.isRenderTargetTexture===!1&&u.material.uniforms.backgroundRotation.value.premultiply(ep),u.material.toneMapped=le.getTransfer(b.colorSpace)!==_e,(c!==b||f!==b.version||h!==i.toneMapping)&&(u.material.needsUpdate=!0,c=b,f=b.version,h=i.toneMapping),u.layers.enableAll(),y.unshift(u,u.geometry,u.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new Zt(new zn(2,2),new Ne({name:"BackgroundMaterial",uniforms:gr(ai.background.uniforms),vertexShader:ai.background.vertexShader,fragmentShader:ai.background.fragmentShader,side:Wi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=le.getTransfer(b.colorSpace)!==_e,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(c!==b||f!==b.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,c=b,f=b.version,h=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,T){y.getRGB(ru,Vc(i)),e.buffers.color.setClear(ru.r,ru.g,ru.b,T,s)}function m(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,T=1){a.set(y),o=T,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,g(a,o)},render:p,addToRenderList:x,dispose:m}}function l_(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=h(null),s=r,a=!1;function o(L,R,F,P,B){let V=!1,O=f(L,P,F,R);s!==O&&(s=O,u(s.object)),V=d(L,P,F,B),V&&p(L,P,F,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,b(L,R,F,P),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return i.createVertexArray()}function u(L){return i.bindVertexArray(L)}function c(L){return i.deleteVertexArray(L)}function f(L,R,F,P){let B=P.wireframe===!0,V=n[R.id];V===void 0&&(V={},n[R.id]=V);let O=L.isInstancedMesh===!0?L.id:0,et=V[O];et===void 0&&(et={},V[O]=et);let j=et[F.id];j===void 0&&(j={},et[F.id]=j);let Y=j[B];return Y===void 0&&(Y=h(l()),j[B]=Y),Y}function h(L){let R=[],F=[],P=[];for(let B=0;B<e;B++)R[B]=0,F[B]=0,P[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:F,attributeDivisors:P,object:L,attributes:{},index:null}}function d(L,R,F,P){let B=s.attributes,V=R.attributes,O=0,et=F.getAttributes();for(let j in et)if(et[j].location>=0){let K=B[j],Tt=V[j];if(Tt===void 0&&(j==="instanceMatrix"&&L.instanceMatrix&&(Tt=L.instanceMatrix),j==="instanceColor"&&L.instanceColor&&(Tt=L.instanceColor)),K===void 0||K.attribute!==Tt||Tt&&K.data!==Tt.data)return!0;O++}return s.attributesNum!==O||s.index!==P}function p(L,R,F,P){let B={},V=R.attributes,O=0,et=F.getAttributes();for(let j in et)if(et[j].location>=0){let K=V[j];K===void 0&&(j==="instanceMatrix"&&L.instanceMatrix&&(K=L.instanceMatrix),j==="instanceColor"&&L.instanceColor&&(K=L.instanceColor));let Tt={};Tt.attribute=K,K&&K.data&&(Tt.data=K.data),B[j]=Tt,O++}s.attributes=B,s.attributesNum=O,s.index=P}function x(){let L=s.newAttributes;for(let R=0,F=L.length;R<F;R++)L[R]=0}function g(L){m(L,0)}function m(L,R){let F=s.newAttributes,P=s.enabledAttributes,B=s.attributeDivisors;F[L]=1,P[L]===0&&(i.enableVertexAttribArray(L),P[L]=1),B[L]!==R&&(i.vertexAttribDivisor(L,R),B[L]=R)}function y(){let L=s.newAttributes,R=s.enabledAttributes;for(let F=0,P=R.length;F<P;F++)R[F]!==L[F]&&(i.disableVertexAttribArray(F),R[F]=0)}function T(L,R,F,P,B,V,O){O===!0?i.vertexAttribIPointer(L,R,F,B,V):i.vertexAttribPointer(L,R,F,P,B,V)}function b(L,R,F,P){x();let B=P.attributes,V=F.getAttributes(),O=R.defaultAttributeValues;for(let et in V){let j=V[et];if(j.location>=0){let Y=B[et];if(Y===void 0&&(et==="instanceMatrix"&&L.instanceMatrix&&(Y=L.instanceMatrix),et==="instanceColor"&&L.instanceColor&&(Y=L.instanceColor)),Y!==void 0){let K=Y.normalized,Tt=Y.itemSize,Ut=t.get(Y);if(Ut===void 0)continue;let q=Ut.buffer,ot=Ut.type,wt=Ut.bytesPerElement,kt=ot===i.INT||ot===i.UNSIGNED_INT||Y.gpuType===vl;if(Y.isInterleavedBufferAttribute){let vt=Y.data,Bt=vt.isInterleavedBuffer===!0?vt.stride:vt.itemSize,Se=Y.offset;if(vt.isInstancedInterleavedBuffer||vt.isInstancedBufferAttribute){for(let Xt=0;Xt<j.locationSize;Xt++)m(j.location+Xt,vt.meshPerAttribute);L.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=vt.meshPerAttribute*vt.count)}else for(let Xt=0;Xt<j.locationSize;Xt++)g(j.location+Xt);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Xt=0;Xt<j.locationSize;Xt++)T(j.location+Xt,Tt/j.locationSize,ot,K,Bt*wt,(Se+Tt/j.locationSize*Xt)*wt,kt)}else{if(Y.isInstancedBufferAttribute){for(let vt=0;vt<j.locationSize;vt++)m(j.location+vt,Y.meshPerAttribute);L.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let vt=0;vt<j.locationSize;vt++)g(j.location+vt);i.bindBuffer(i.ARRAY_BUFFER,q);for(let vt=0;vt<j.locationSize;vt++)T(j.location+vt,Tt/j.locationSize,ot,K,Tt*wt,Tt/j.locationSize*vt*wt,kt)}}else if(O!==void 0){let K=O[et];if(K!==void 0)switch(K.length){case 2:i.vertexAttrib2fv(j.location,K);break;case 3:i.vertexAttrib3fv(j.location,K);break;case 4:i.vertexAttrib4fv(j.location,K);break;default:i.vertexAttrib1fv(j.location,K)}}}}y()}function w(){N();for(let L in n){let R=n[L];for(let F in R){let P=R[F];for(let B in P){let V=P[B];for(let O in V)c(V[O].object),delete V[O];delete P[B]}}delete n[L]}}function E(L){if(n[L.id]===void 0)return;let R=n[L.id];for(let F in R){let P=R[F];for(let B in P){let V=P[B];for(let O in V)c(V[O].object),delete V[O];delete P[B]}}delete n[L.id]}function _(L){for(let R in n){let F=n[R];for(let P in F){let B=F[P];if(B[L.id]===void 0)continue;let V=B[L.id];for(let O in V)c(V[O].object),delete V[O];delete B[L.id]}}}function S(L){for(let R in n){let F=n[R],P=L.isInstancedMesh===!0?L.id:0,B=F[P];if(B!==void 0){for(let V in B){let O=B[V];for(let et in O)c(O[et].object),delete O[et];delete B[V]}delete F[P],Object.keys(F).length===0&&delete n[R]}}}function N(){C(),a=!0,s!==r&&(s=r,u(s.object))}function C(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:N,resetDefaultState:C,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function u_(i,t,e){let n;function r(l){n=l}function s(l,u){i.drawArrays(n,l,u),e.update(u,n,1)}function a(l,u,c){c!==0&&(i.drawArraysInstanced(n,l,u,c),e.update(u,n,c))}function o(l,u,c){if(c===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,c);let h=0;for(let d=0;d<c;d++)h+=u[d];e.update(h,n,1)}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function c_(i,t,e,n){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");r=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(_){return!(_!==Jn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let S=_===un&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Dn&&_!==Zn&&!S&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let u=e.precision!==void 0?e.precision:"highp",c=l(u);c!==u&&(jt("WebGLRenderer:",u,"not supported, using",c,"instead."),u=c);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&jt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&jt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:u,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:T,maxFragmentUniforms:b,maxSamples:w,samples:E}}function h_(i){let t=this,e=null,n=0,r=!1,s=!1,a=new qn,o=new $t,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let d=f.length!==0||h||n!==0||r;return r=h,n=f.length,d},this.beginShadows=function(){s=!0,c(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,h){e=c(f,h,0)},this.setState=function(f,h,d){let p=f.clippingPlanes,x=f.clipIntersection,g=f.clipShadows,m=i.get(f);if(!r||p===null||p.length===0||s&&!g)s?c(null):u();else{let y=s?0:n,T=y*4,b=m.clippingState||null;l.value=b,b=c(p,h,T,d);for(let w=0;w!==T;++w)b[w]=e[w];m.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function u(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function c(f,h,d,p){let x=f!==null?f.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=d+x*4,y=h.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let T=0,b=d;T!==x;++T,b+=4)a.copy(f[T]).applyMatrix4(y,o),a.normal.toArray(g,b),g[b+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var Ba=class extends je{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},r=[n,n,n,n,n,n];this.texture=new na(r),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Rn(5,5,5),s=new Ne({name:"CubemapFromEquirect",uniforms:gr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:rn,blending:Mi});s.uniforms.tEquirect.value=e;let a=new Zt(r,s),o=e.minFilter;return e.minFilter===Si&&(e.minFilter=An),new as(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,r=!0){let s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,r);t.setRenderTarget(s)}},Ld=256,f_=3,d_=20,np=256,ip=16,p_=3,m_=new D,g_=new zt,au=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new as(1,10,null),this._boxMesh=new Zt(new Rn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,r=100,s={}){let{size:a=256,position:o=m_}=s,l=this._renderer;this._setSize(a);let u=this._allocateTarget(),c=this._getSourceTarget(!0);e>0&&(c.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,h=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(g_));let g=new as(n,r,c);return g.position.copy(o),g.update(l,t),l.autoClear=f,l.autoClearColor=h,l.autoClearDepth=d,l.autoClearStencil=p,t.background=x,e>0&&(c.texture.mipmapsAutoUpdate=!0,this._blur(u,e)),this._applyPMREM(u),u}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ud(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Nd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Ld,Bc(t))}_fromTexture(t,e){t.mapping===dr||t.mapping===ls?this._setSize(t.image.length===0?Ld:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Hd(t,!1,!1),n=Math.log2(t)-f_;for(let r=0;r<=n;r++)e.texture.mipmaps.push({width:t>>r,height:t>>r});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Hd(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let r=this._boxMesh,s=this._cubeCamera;r.material=n,s.renderTarget=t,s.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),s.update(this._renderer,r),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===dr||t.mapping===ls?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ud()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Nd()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=x_(),this._integrationMaterial=__());let e=this._cubeSize,n=t.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/ip);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-p_)s.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(np*Math.pow(o,4)))+.5:0;r.roughness.value=o,r.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=y_());let n=this._blurMaterial,r=n.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(t,0,n),r.envMap.value=t.texture,this._renderCube(s,0,n)}};function Hd(i,t,e){return new Ba(i,{minFilter:Si,generateMipmaps:t,type:un,colorSpace:Vs,depthBuffer:e})}function ka(i,t,e){return new Ne({name:i,uniforms:t,vertexShader:se.cube_vert,fragmentShader:e,side:rn,blending:Mi,depthTest:!1,depthWrite:!1})}function x_(){return ka("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${np}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function __(){return ka("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ip}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function y_(){return ka("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${d_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Nd(){return ka("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ud(){return ka("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function v_(i){let t=new WeakMap,e=new WeakMap,n=null;function r(h,d=!1){return h==null?null:d?a(h):s(h)}function s(h){if(h&&h.isTexture){let d=h.mapping;if(d===xl||d===_l)if(t.has(h)){let p=t.get(h).texture;return o(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let x=new Ba(p.height);return x.fromEquirectangularTexture(i,h),t.set(h,x),h.addEventListener("dispose",u),o(x.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let d=h.mapping,p=d===xl||d===_l,x=d===dr||d===ls;if(p||x){let g=e.get(h),m=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==m)return n===null&&(n=new au(i)),g=p?n.fromEquirectangular(h,g):n.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),g.texture;if(g!==void 0)return g.texture;{let y=h.image;return p&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new au(i)),g=p?n.fromEquirectangular(h):n.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),h.addEventListener("dispose",c),g.texture):null}}}return h}function o(h,d){return d===xl?h.mapping=dr:d===_l&&(h.mapping=ls),h}function l(h){let d=0,p=6;for(let x=0;x<p;x++)h[x]!==void 0&&d++;return d===p}function u(h){let d=h.target;d.removeEventListener("dispose",u);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function c(h){let d=h.target;d.removeEventListener("dispose",c);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:r,dispose:f}}function b_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let r=i.getExtension(n);return t[n]=r,r}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let r=e(n);return r===null&&Fs("WebGLRenderer: "+n+" extension not supported."),r}}}function M_(i,t,e,n){let r={},s=new WeakMap,a=new FinalizationRegistry(p=>delete r[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete r[p.id],a.unregister(p);let x=s.get(p);x&&(t.remove(x),s.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function u(p,x){return r[x.id]!==void 0||(x.addEventListener("dispose",o),r[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function c(p){let x=p.attributes;for(let g in x)t.update(x[g],i.ARRAY_BUFFER)}function f(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=x!==null?x.array.length:g.array.length/3-1,T=g.count>=65535?Ks:Js,b=new T(Math.ceil(y/3)*6,1),w=b.array;if(x!==null){let _=x.array;m=x.version;for(let S=0,N=0;S<y;S+=3){let C=_[S+0],L=_[S+1],R=_[S+2];w[N++]=C,w[N++]=L,w[N++]=L,w[N++]=R,w[N++]=R,w[N++]=C}}else{m=g.version;for(let _=0,S=0;_<y;_+=3){let N=_+0,C=_+1,L=_+2;w[S++]=N,w[S++]=C,w[S++]=C,w[S++]=L,w[S++]=L,w[S++]=N}}b.version=m;let E=s.get(p);E&&t.remove(E),s.set(p,b)}function h(p){let x=s.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&f(p)}else f(p);return s.get(p)}function d(){for(let p in r){let x=r[p].deref();x!==void 0&&l(x)}}return{get:u,update:c,getWireframeAttribute:h,dispose:d}}function S_(i,t,e){let n;function r(f){n=f}let s,a;function o(f){s=f.type,a=f.bytesPerElement}function l(f,h){i.drawElements(n,h,s,f*a),e.update(h,n,1)}function u(f,h,d){d!==0&&(i.drawElementsInstanced(n,h,s,f*a,d),e.update(h,n,d))}function c(f,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,s,f,0,d);let x=0;for(let g=0;g<d;g++)x+=h[g];e.update(x,n,1)}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=u,this.renderMultiDraw=c}function T_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(s/3);break;case i.LINES:e.lines+=o*(s/2);break;case i.LINE_STRIP:e.lines+=o*(s-1);break;case i.LINE_LOOP:e.lines+=o*s;break;case i.POINTS:e.points+=o*s;break;default:qt("WebGLInfo: Unknown draw mode:",a);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:n}}function E_(i,t,e){let n=new WeakMap,r=new De;function s(a,o,l){let u=a.morphTargetInfluences,c=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=c!==void 0?c.length:0,h=n.get(o);if(h===void 0||h.count!==f){let N=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",N)};h!==void 0&&h.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],T=0;d===!0&&(T=1),p===!0&&(T=2),x===!0&&(T=3);let b=o.attributes.position.count*T,w=1;b>t.maxTextureSize&&(w=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let E=new Float32Array(b*w*4*f),_=new qs(E,b,w,f);_.type=Zn,_.needsUpdate=!0;let S=T*4;for(let C=0;C<f;C++){let L=g[C],R=m[C],F=y[C],P=b*w*4*C;for(let B=0;B<L.count;B++){let V=B*S;d===!0&&(r.fromBufferAttribute(L,B),E[P+V+0]=r.x,E[P+V+1]=r.y,E[P+V+2]=r.z,E[P+V+3]=0),p===!0&&(r.fromBufferAttribute(R,B),E[P+V+4]=r.x,E[P+V+5]=r.y,E[P+V+6]=r.z,E[P+V+7]=0),x===!0&&(r.fromBufferAttribute(F,B),E[P+V+8]=r.x,E[P+V+9]=r.y,E[P+V+10]=r.z,E[P+V+11]=F.itemSize===4?r.w:1)}}h={count:f,texture:_,size:new nt(b,w)},n.set(o,h),o.addEventListener("dispose",N)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<u.length;x++)d+=u[x];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",u)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:s}}function w_(i,t,e,n,r){let s=new WeakMap;function a(u){let c=r.render.frame,f=u.geometry,h=t.get(u,f);if(s.get(h)!==c&&(t.update(h),s.set(h,c)),u.isInstancedMesh&&(u.hasEventListener("dispose",l)===!1&&u.addEventListener("dispose",l),s.get(u)!==c&&(e.update(u.instanceMatrix,i.ARRAY_BUFFER),u.instanceColor!==null&&e.update(u.instanceColor,i.ARRAY_BUFFER),s.set(u,c))),u.isSkinnedMesh){let d=u.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return h}function o(){s=new WeakMap}function l(u){let c=u.target;c.removeEventListener("dispose",l),n.releaseStatesOfObject(c),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:a,dispose:o}}var A_={[Ta]:"LINEAR_TONE_MAPPING",[Ea]:"REINHARD_TONE_MAPPING",[wa]:"CINEON_TONE_MAPPING",[fr]:"ACES_FILMIC_TONE_MAPPING",[Pa]:"AGX_TONE_MAPPING",[Ra]:"NEUTRAL_TONE_MAPPING",[Aa]:"CUSTOM_TONE_MAPPING"};function P_(i,t,e,n,r,s){let a=new je(t,e,{type:i,depthBuffer:r,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,u=null,c=new Ae;c.setAttribute("position",new ye([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new ye([0,2,0,0,2,0],2));let f=new is({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new Zt(c,f),d=new cr(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,y=null,T=[],b=!1;this.setSize=function(w,E){a.setSize(w,E),o!==null&&o.setSize(w,E),l!==null&&l.setSize(w,E);for(let _=0;_<T.length;_++){let S=T[_];S.setSize&&S.setSize(w,E)}},this.setEffects=function(w){T=w,b=T.length>0&&T[0].isRenderPass===!0;let E=a.width,_=a.height;T.length>0&&o===null&&(o=new je(E,_,{type:un,depthBuffer:!1,stencilBuffer:!1}),l=new je(E,_,{type:un,depthBuffer:!1,stencilBuffer:!1}));let S=r===!0&&T.some(N=>N.needsDepthTexture===!0);S!==(a.depthTexture!==null)&&(S===!0&&u===null&&(u=new bi(E,_),s===!0&&(u.format=Ti,u.type=pr)),a.dispose(),a.depthTexture=S?u:null,a.resolveDepthBuffer=S,a.storeMultisampledDepthBuffer=S);for(let N=0;N<T.length;N++){let C=T[N];C.setSize&&C.setSize(E,_),S&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(u)}},this.begin=function(w,E){if(g||w.toneMapping===ri&&T.length===0)return!1;if(y=E,E!==null){let _=E.width,S=E.height;(a.width!==_||a.height!==S)&&this.setSize(_,S)}return b===!1&&w.setRenderTarget(a),m=w.toneMapping,w.toneMapping=ri,!0},this.hasRenderPass=function(){return b},this.end=function(w,E){w.toneMapping=m,g=!0;let _=a,S=o;for(let N=0;N<T.length;N++){let C=T[N];C.enabled!==!1&&(C.render(w,S,_,E),C.needsSwap!==!1&&(_=S,S=S===o?l:o))}if(p!==w.outputColorSpace||x!==w.toneMapping){p=w.outputColorSpace,x=w.toneMapping,f.defines={},le.getTransfer(p)===_e&&(f.defines.SRGB_TRANSFER="");let N=A_[x];N&&(f.defines[N]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=_.texture,w.setRenderTarget(y),w.render(h,d),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),f.dispose()}}var rp=new Pn,sp=new bi(1,1),ap=new ra(1),op=new qs,lp=new jo,up=new na,Fd=[],Od=[],Bd=new Float32Array(16),kd=new Float32Array(9),zd=new Float32Array(4);function hs(i,t,e){let n=i[0];if(n<=0||n>0)return i;let r=t*e,s=Fd[r];if(s===void 0&&(s=new Float32Array(r),Fd[r]=s),t!==0){n.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(s,o)}return s}function Ye(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function $e(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function lu(i,t){let e=Od[t];e===void 0&&(e=new Int32Array(t),Od[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function R_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function C_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2fv(this.addr,t),$e(e,t)}}function I_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ye(e,t))return;i.uniform3fv(this.addr,t),$e(e,t)}}function D_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4fv(this.addr,t),$e(e,t)}}function L_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),$e(e,t)}else{if(Ye(e,n))return;zd.set(n),i.uniformMatrix2fv(this.addr,!1,zd),$e(e,n)}}function H_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),$e(e,t)}else{if(Ye(e,n))return;kd.set(n),i.uniformMatrix3fv(this.addr,!1,kd),$e(e,n)}}function N_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),$e(e,t)}else{if(Ye(e,n))return;Bd.set(n),i.uniformMatrix4fv(this.addr,!1,Bd),$e(e,n)}}function U_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function F_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2iv(this.addr,t),$e(e,t)}}function O_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3iv(this.addr,t),$e(e,t)}}function B_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4iv(this.addr,t),$e(e,t)}}function k_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function z_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2uiv(this.addr,t),$e(e,t)}}function G_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3uiv(this.addr,t),$e(e,t)}}function V_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4uiv(this.addr,t),$e(e,t)}}function uu(i){return i.version===0&&(i.compareFunction=Nc,i.needsUpdate=!0),i}function j_(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?s=uu(sp):s=rp,e.setTexture2D(t||s,r)}function W_(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture3D(t||lp,r)}function X_(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_CUBE_SHADOW?s=uu(ap):s=up,e.setTextureCube(t||s,r)}function q_(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture2DArray(t||op,r)}function Y_(i){switch(i){case 5126:return R_;case 35664:return C_;case 35665:return I_;case 35666:return D_;case 35674:return L_;case 35675:return H_;case 35676:return N_;case 5124:case 35670:return U_;case 35667:case 35671:return F_;case 35668:case 35672:return O_;case 35669:case 35673:return B_;case 5125:return k_;case 36294:return z_;case 36295:return G_;case 36296:return V_;case 35678:case 36198:case 36298:case 36306:case 35682:return j_;case 35679:case 36299:case 36307:return W_;case 35680:case 36300:case 36308:case 36293:return X_;case 36289:case 36303:case 36311:case 36292:return q_}}function $_(i,t){i.uniform1fv(this.addr,t)}function Z_(i,t){let e=hs(t,this.size,2);i.uniform2fv(this.addr,e)}function J_(i,t){let e=hs(t,this.size,3);i.uniform3fv(this.addr,e)}function K_(i,t){let e=hs(t,this.size,4);i.uniform4fv(this.addr,e)}function Q_(i,t){let e=hs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function ty(i,t){let e=hs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function ey(i,t){let e=hs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function ny(i,t){i.uniform1iv(this.addr,t)}function iy(i,t){i.uniform2iv(this.addr,t)}function ry(i,t){i.uniform3iv(this.addr,t)}function sy(i,t){i.uniform4iv(this.addr,t)}function ay(i,t){i.uniform1uiv(this.addr,t)}function oy(i,t){i.uniform2uiv(this.addr,t)}function ly(i,t){i.uniform3uiv(this.addr,t)}function uy(i,t){i.uniform4uiv(this.addr,t)}function cy(i,t,e){let n=this.cache,r=t.length,s=lu(e,r);Ye(n,s)||(i.uniform1iv(this.addr,s),$e(n,s));let a;this.type===i.SAMPLER_2D_SHADOW?a=uu(sp):a=rp;for(let o=0;o!==r;++o)e.setTexture2D(t[o]||a,s[o])}function hy(i,t,e){let n=this.cache,r=t.length,s=lu(e,r);Ye(n,s)||(i.uniform1iv(this.addr,s),$e(n,s));for(let a=0;a!==r;++a)e.setTexture3D(t[a]||lp,s[a])}function fy(i,t,e){let n=this.cache,r=t.length,s=lu(e,r);Ye(n,s)||(i.uniform1iv(this.addr,s),$e(n,s));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=uu(ap):a=up;for(let o=0;o!==r;++o)e.setTextureCube(t[o]||a,s[o])}function dy(i,t,e){let n=this.cache,r=t.length,s=lu(e,r);Ye(n,s)||(i.uniform1iv(this.addr,s),$e(n,s));for(let a=0;a!==r;++a)e.setTexture2DArray(t[a]||op,s[a])}function py(i){switch(i){case 5126:return $_;case 35664:return Z_;case 35665:return J_;case 35666:return K_;case 35674:return Q_;case 35675:return ty;case 35676:return ey;case 5124:case 35670:return ny;case 35667:case 35671:return iy;case 35668:case 35672:return ry;case 35669:case 35673:return sy;case 5125:return ay;case 36294:return oy;case 36295:return ly;case 36296:return uy;case 35678:case 36198:case 36298:case 36306:case 35682:return cy;case 35679:case 36299:case 36307:return hy;case 35680:case 36300:case 36308:case 36293:return fy;case 36289:case 36303:case 36311:case 36292:return dy}}var th=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Y_(e.type)}},eh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=py(e.type)}},nh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let r=this.seq;for(let s=0,a=r.length;s!==a;++s){let o=r[s];o.setValue(t,e[o.id],n)}}},Kc=/(\w+)(\])?(\[|\.)?/g;function Gd(i,t){i.seq.push(t),i.map[t.id]=t}function my(i,t,e){let n=i.name,r=n.length;for(Kc.lastIndex=0;;){let s=Kc.exec(n),a=Kc.lastIndex,o=s[1],l=s[2]==="]",u=s[3];if(l&&(o=o|0),u===void 0||u==="["&&a+2===r){Gd(e,u===void 0?new th(o,i,t):new eh(o,i,t));break}else{let f=e.map[o];f===void 0&&(f=new nh(o),Gd(e,f)),e=f}}}var cs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);my(o,l,this)}let r=[],s=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?r.push(a):s.push(a);r.length>0&&(this.seq=r.concat(s))}setValue(t,e,n,r){let s=this.map[e];s!==void 0&&s.setValue(t,n,r)}setOptional(t,e,n){let r=e[n];r!==void 0&&this.setValue(t,n,r)}static upload(t,e,n,r){for(let s=0,a=e.length;s!==a;++s){let o=e[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,r)}}static seqWithValue(t,e){let n=[];for(let r=0,s=t.length;r!==s;++r){let a=t[r];a.id in e&&n.push(a)}return n}};function Vd(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var gy=37297,xy=0;function _y(i,t){let e=i.split(`
`),n=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=r;a<s;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var jd=new $t;function yy(i){le._getMatrix(jd,le.workingColorSpace,i);let t=`mat3( ${jd.elements.map(e=>e.toFixed(4))} )`;switch(le.getTransfer(i)){case js:return[t,"LinearTransferOETF"];case _e:return[t,"sRGBTransferOETF"];default:return jt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Wd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=(i.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+s+`

`+_y(i.getShaderSource(t),o)}else return s}function vy(i,t){let e=yy(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var by={[Ta]:"Linear",[Ea]:"Reinhard",[wa]:"Cineon",[fr]:"ACESFilmic",[Pa]:"AgX",[Ra]:"Neutral",[Aa]:"Custom"};function My(i,t){let e=by[t];return e===void 0?(jt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var su=new D;function Sy(){le.getLuminanceCoefficients(su);let i=su.x.toFixed(4),t=su.y.toFixed(4),e=su.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ty(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Oa).join(`
`)}function Ey(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function wy(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){let s=i.getActiveAttrib(t,r),a=s.name,o=1;s.type===i.FLOAT_MAT2&&(o=2),s.type===i.FLOAT_MAT3&&(o=3),s.type===i.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Oa(i){return i!==""}function Xd(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function qd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Ay=/^[ \t]*#include +<([\w\d./]+)>/gm;function ih(i){return i.replace(Ay,Py)}function Py(i,t){let e=se[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return ih(e)}var Ry=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Yd(i){return i.replace(Ry,Cy)}function Cy(i,t,e,n){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function $d(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Iy={[Sa]:"SHADOWMAP_TYPE_PCF",[os]:"SHADOWMAP_TYPE_VSM"};function Dy(i){return Iy[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ly={[ls]:"ENVMAP_MODE_REFRACTION"};function Hy(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Ly[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Ny={[Tc]:"ENVMAP_BLENDING_MULTIPLY",[cd]:"ENVMAP_BLENDING_MIX",[hd]:"ENVMAP_BLENDING_ADD"};function Uy(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Ny[i.combine]||"ENVMAP_BLENDING_NONE"}function Fy(i,t,e,n){let r=i.getContext(),s=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Dy(e),u=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",c=Hy(e),f=Uy(e),h=Ty(e),d=Ey(s),p=r.createProgram(),x,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Oa).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Oa).join(`
`),g.length>0&&(g+=`
`)):(x=[$d(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Oa).join(`
`),g=[$d(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.envMap?"#define "+c:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ri?"#define TONE_MAPPING":"",e.toneMapping!==ri?se.tonemapping_pars_fragment:"",e.toneMapping!==ri?My("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",se.colorspace_pars_fragment,vy("linearToOutputTexel",e.outputColorSpace),Sy(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Oa).join(`
`)),a=ih(a),a=Xd(a,e),a=qd(a,e),o=ih(o),o=Xd(o,e),o=qd(o,e),a=Yd(a),o=Yd(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===Fc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Fc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+x+a,T=m+g+o,b=Vd(r,r.VERTEX_SHADER,y),w=Vd(r,r.FRAGMENT_SHADER,T);r.attachShader(p,b),r.attachShader(p,w),e.index0AttributeName!==void 0?r.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&r.bindAttribLocation(p,0,"position"),r.linkProgram(p);function E(C){if(i.debug.checkShaderErrors){let L=r.getProgramInfoLog(p)||"",R=r.getShaderInfoLog(b)||"",F=r.getShaderInfoLog(w)||"",P=L.trim(),B=R.trim(),V=F.trim(),O=!0,et=!0;if(r.getProgramParameter(p,r.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,p,b,w);else{let j=Wd(r,b,"vertex"),Y=Wd(r,w,"fragment");qt("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(p,r.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+P+`
`+j+`
`+Y)}else P!==""?jt("WebGLProgram: Program Info Log:",P):(B===""||V==="")&&(et=!1);et&&(C.diagnostics={runnable:O,programLog:P,vertexShader:{log:B,prefix:x},fragmentShader:{log:V,prefix:g}})}r.deleteShader(b),r.deleteShader(w),_=new cs(r,p),S=wy(r,p)}let _;this.getUniforms=function(){return _===void 0&&E(this),_};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let N=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=r.getProgramParameter(p,gy)),N},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=xy++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=b,this.fragmentShader=w,this}var Oy=0,rh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let r=this._getShaderCacheForMaterial(t);return r.has(e)===!1&&(r.add(e),e.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new sh(t),e.set(t,n)),n}},sh=class{constructor(t){this.id=Oy++,this.code=t,this.usedTimes=0}};function By(i){return i===qi||i===Na||i===Ua}function ky(i,t,e,n,r,s){let a=new Ys,o=new rh,l=new Set,u=[],c=new Map,f=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,S,N,C,L,R){let F=C.fog,P=L.geometry,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?C.environment:null,V=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,O=t.get(_.envMap||B,V),et=h[_.type],j=n.precision;_.precision!==null&&(j=n.getMaxPrecision(_.precision),j!==_.precision&&jt("WebGLProgram.getParameters:",_.precision,"not supported, using",j,"instead."));let Y=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,K=Y!==void 0?Y.length:0,Tt=0;P.morphAttributes.position!==void 0&&(Tt=1),P.morphAttributes.normal!==void 0&&(Tt=2),P.morphAttributes.color!==void 0&&(Tt=3);let Ut,q,ot,wt;if(et){let Mt=ai[et];Ut=Mt.vertexShader,q=Mt.fragmentShader}else{Ut=_.vertexShader,q=_.fragmentShader;let Mt=o.getVertexShaderStage(_),Me=o.getFragmentShaderStage(_);o.update(_,Mt,Me),ot=Mt.id,wt=Me.id}let kt=i.getRenderTarget(),vt=i.state.buffers.depth.getReversed(),Bt=L.isInstancedMesh===!0,Se=L.isBatchedMesh===!0,Xt=!!_.map,ae=!!_.matcap,ce=!!O,tt=ce&&O.isPMREMTexture===!0,ht=!!_.aoMap,lt=!!_.lightMap,At=!!_.bumpMap&&_.wireframe===!1,_t=!!_.normalMap,Qt=!!_.displacementMap,Ft=!!_.emissiveMap,he=!!_.metalnessMap,fe=!!_.roughnessMap,xe=_.anisotropy>0,U=_.clearcoat>0,Oe=_.diffuseRoughness>0,oe=_.dispersion>0,Ee=_.retroreflectivity>0,mt=_.iridescence>0,Ue=_.sheen>0,Vt=_.transmission>0,Yt=xe&&!!_.anisotropyMap,A=U&&!!_.clearcoatMap,v=U&&!!_.clearcoatNormalMap,z=U&&!!_.clearcoatRoughnessMap,it=Oe&&!!_.diffuseRoughnessMap,Q=mt&&!!_.iridescenceMap,ut=mt&&!!_.iridescenceThicknessMap,gt=Ue&&!!_.sheenColorMap,$=Ue&&!!_.sheenRoughnessMap,Z=!!_.specularMap,ft=!!_.specularColorMap,I=!!_.specularIntensityMap,J=Vt&&!!_.transmissionMap,X=Vt&&!!_.thicknessMap,dt=!!_.gradientMap,st=!!_.alphaMap,ct=_.alphaTest>0,Ot=!!_.alphaHash,re=!!_.extensions,rt=ri;_.toneMapped&&(kt===null||kt.isXRRenderTarget===!0)&&(rt=i.toneMapping);let Gt=tt?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,ne={shaderID:et,shaderType:_.type,shaderName:_.name,vertexShader:Ut,fragmentShader:q,defines:_.defines,customVertexShaderID:ot,customFragmentShaderID:wt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:j,batching:Se,batchingColor:Se&&L._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&L.instanceColor!==null,instancingMorph:Bt&&L.morphTexture!==null,outputColorSpace:kt===null?i.outputColorSpace:kt.isXRRenderTarget===!0?kt.texture.colorSpace:le.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Xt,matcap:ae,envMap:ce,envMapMode:ce&&O.mapping,envMapPMREM:tt,envMapMaxLod:tt?Gt.length-1:null,envMapSize:tt?Gt[0].width:null,aoMap:ht,lightMap:lt,bumpMap:At,normalMap:_t,displacementMap:Qt,emissiveMap:Ft,normalMapObjectSpace:_t&&_.normalMapType===pd,normalMapTangentSpace:_t&&_.normalMapType===nu,packedNormalMap:_t&&_.normalMapType===nu&&By(_.normalMap.format),metalnessMap:he,roughnessMap:fe,anisotropy:xe,anisotropyMap:Yt,clearcoat:U,clearcoatMap:A,clearcoatNormalMap:v,clearcoatRoughnessMap:z,diffuseRoughness:Oe,diffuseRoughnessMap:it,dispersion:oe,retroreflection:Ee,iridescence:mt,iridescenceMap:Q,iridescenceThicknessMap:ut,sheen:Ue,sheenColorMap:gt,sheenRoughnessMap:$,specularMap:Z,specularColorMap:ft,specularIntensityMap:I,transmission:Vt,transmissionMap:J,thicknessMap:X,gradientMap:dt,opaque:_.transparent===!1&&_.blending===Xi&&_.alphaToCoverage===!1,alphaMap:st,alphaTest:ct,alphaHash:Ot,combine:_.combine,mapUv:Xt&&d(_.map.channel),aoMapUv:ht&&d(_.aoMap.channel),lightMapUv:lt&&d(_.lightMap.channel),bumpMapUv:At&&d(_.bumpMap.channel),normalMapUv:_t&&d(_.normalMap.channel),displacementMapUv:Qt&&d(_.displacementMap.channel),emissiveMapUv:Ft&&d(_.emissiveMap.channel),metalnessMapUv:he&&d(_.metalnessMap.channel),roughnessMapUv:fe&&d(_.roughnessMap.channel),anisotropyMapUv:Yt&&d(_.anisotropyMap.channel),clearcoatMapUv:A&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:v&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:ut&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:gt&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:$&&d(_.sheenRoughnessMap.channel),specularMapUv:Z&&d(_.specularMap.channel),specularColorMapUv:ft&&d(_.specularColorMap.channel),specularIntensityMapUv:I&&d(_.specularIntensityMap.channel),transmissionMapUv:J&&d(_.transmissionMap.channel),thicknessMapUv:X&&d(_.thicknessMap.channel),alphaMapUv:st&&d(_.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(_t||xe),vertexNormals:!!P.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!P.attributes.uv&&(Xt||st),fog:!!F,useFog:_.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||P.attributes.normal===void 0&&_t===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:vt,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:K,morphTextureStride:Tt,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:R.filter(Mt=>Mt.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:rt,decodeVideoTexture:Xt&&_.map.isVideoTexture===!0&&le.getTransfer(_.map.colorSpace)===_e,decodeVideoTextureEmissive:Ft&&_.emissiveMap.isVideoTexture===!0&&le.getTransfer(_.emissiveMap.colorSpace)===_e,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Gn,flipSided:_.side===rn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:re&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(re&&_.extensions.multiDraw===!0||Se)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return ne.vertexUv1s=l.has(1),ne.vertexUv2s=l.has(2),ne.vertexUv3s=l.has(3),l.clear(),ne}function x(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let N in _.defines)S.push(N),S.push(_.defines[N]);return _.isRawShaderMaterial===!1&&(g(S,_),m(S,_),S.push(i.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function g(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function m(_,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function y(_){let S=h[_.type],N;if(S){let C=ai[S];N=Ai.clone(C.uniforms)}else N=_.uniforms;return N}function T(_,S){let N=c.get(S);return N!==void 0?++N.usedTimes:(N=new Fy(i,S,_,r),u.push(N),c.set(S,N)),N}function b(_){if(--_.usedTimes===0){let S=u.indexOf(_);u[S]=u[u.length-1],u.pop(),c.delete(_.cacheKey),_.destroy()}}function w(_){o.remove(_)}function E(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:T,releaseProgram:b,releaseShaderCache:w,programs:u,dispose:E}}function zy(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function r(a,o,l){i.get(a)[o]=l}function s(){i=new WeakMap}return{has:t,get:e,remove:n,update:r,dispose:s}}function Gy(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Zd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Jd(){let i=[],t=0,e=[],n=[],r=[];function s(){t=0,e.length=0,n.length=0,r.length=0}function a(h){let d=0;return h.isInstancedMesh&&(d+=2),h.isSkinnedMesh&&(d+=1),d}function o(h,d,p,x,g,m){let y=i[t];return y===void 0?(y={id:h.id,object:h,geometry:d,material:p,materialVariant:a(h),groupOrder:x,renderOrder:h.renderOrder,z:g,group:m},i[t]=y):(y.id=h.id,y.object=h,y.geometry=d,y.material=p,y.materialVariant=a(h),y.groupOrder=x,y.renderOrder=h.renderOrder,y.z=g,y.group=m),t++,y}function l(h,d,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let T=o(h,d,p,x,g,m);p.transmission>0?n.push(T):p.transparent===!0?r.push(T):e.push(T)}function u(h,d,p,x,g,m){let y=o(h,d,p,x,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?r.unshift(y):e.unshift(y)}function c(h,d){e.length>1&&e.sort(h||Gy),n.length>1&&n.sort(d||Zd),r.length>1&&r.sort(d||Zd)}function f(){for(let h=t,d=i.length;h<d;h++){let p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:r,init:s,push:l,unshift:u,finish:f,sort:c}}function Vy(){let i=new WeakMap;function t(n,r){let s=i.get(n),a;return s===void 0?(a=new Jd,i.set(n,[a])):r>=s.length?(a=new Jd,s.push(a)):a=s[r],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function jy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new D,color:new zt};break;case"SpotLight":e={position:new D,direction:new D,color:new zt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new zt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new zt,groundColor:new zt};break;case"RectAreaLight":e={color:new zt,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Wy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Xy=0;function qy(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Yy(i){let t=new jy,e=Wy(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let u=0;u<9;u++)n.probe.push(new D);let r=new D,s=new Te,a=new Te;function o(u){let c=0,f=0,h=0;for(let R=0;R<9;R++)n.probe[R].set(0,0,0);let d=0,p=0,x=0,g=0,m=0,y=0,T=0,b=0,w=0,E=0,_=0,S=0,N=0,C=0;u.sort(qy);for(let R=0,F=u.length;R<F;R++){let P=u[R],B=P.color,V=P.intensity,O=P.distance,et=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===qi?et=P.shadow.map.texture:et=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)c+=B.r*V,f+=B.g*V,h+=B.b*V;else if(P.isLightProbe){for(let j=0;j<9;j++)n.probe[j].addScaledVector(P.sh.coefficients[j],V);C++}else if(P.isSunLight){let j=t.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let Y=P.shadow,K=e.get(P);K.shadowIntensity=Y.intensity,K.shadowBias=Y.bias,K.shadowNormalBias=Y.normalBias,K.shadowRadius=Y.radius,K.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[p]=K,n.sunShadowMap[p]=et;let Tt=Y.getViewportCount();for(let Ut=0;Ut<Tt;Ut++)n.sunShadowMatrix[x+Ut]=Y.getMatrix(Ut),n.sunShadowCascade[x+Ut]=Y._cascadeData[Ut];x+=Tt,p++}n.sun[d]=j,d++}else if(P.isDirectionalLight){let j=t.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let Y=P.shadow,K=e.get(P);K.shadowIntensity=Y.intensity,K.shadowBias=Y.bias,K.shadowNormalBias=Y.normalBias,K.shadowRadius=Y.radius,K.shadowMapSize=Y.mapSize,n.directionalShadow[g]=K,n.directionalShadowMap[g]=et,n.directionalShadowMatrix[g]=P.shadow.matrix,w++}n.directional[g]=j,g++}else if(P.isSpotLight){let j=t.get(P);j.position.setFromMatrixPosition(P.matrixWorld),j.color.copy(B).multiplyScalar(V),j.distance=O,j.coneCos=Math.cos(P.angle),j.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),j.decay=P.decay,n.spot[y]=j;let Y=P.shadow;if(P.map&&(n.spotLightMap[S]=P.map,S++,Y.updateMatrices(P),P.castShadow&&N++),n.spotLightMatrix[y]=Y.matrix,P.castShadow){let K=e.get(P);K.shadowIntensity=Y.intensity,K.shadowBias=Y.bias,K.shadowNormalBias=Y.normalBias,K.shadowRadius=Y.radius,K.shadowMapSize=Y.mapSize,n.spotShadow[y]=K,n.spotShadowMap[y]=et,_++}y++}else if(P.isRectAreaLight){let j=t.get(P);j.color.copy(B).multiplyScalar(V),j.halfWidth.set(P.width*.5,0,0),j.halfHeight.set(0,P.height*.5,0),n.rectArea[T]=j,T++}else if(P.isPointLight){let j=t.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),j.distance=P.distance,j.decay=P.decay,P.castShadow){let Y=P.shadow,K=e.get(P);K.shadowIntensity=Y.intensity,K.shadowBias=Y.bias,K.shadowNormalBias=Y.normalBias,K.shadowRadius=Y.radius,K.shadowMapSize=Y.mapSize,K.shadowCameraNear=Y.camera.near,K.shadowCameraFar=Y.camera.far,n.pointShadow[m]=K,n.pointShadowMap[m]=et,n.pointShadowMatrix[m]=P.shadow.matrix,E++}n.point[m]=j,m++}else if(P.isHemisphereLight){let j=t.get(P);j.skyColor.copy(P.color).multiplyScalar(V),j.groundColor.copy(P.groundColor).multiplyScalar(V),n.hemi[b]=j,b++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=St.LTC_FLOAT_1,n.rectAreaLTC2=St.LTC_FLOAT_2):(n.rectAreaLTC1=St.LTC_HALF_1,n.rectAreaLTC2=St.LTC_HALF_2)),n.ambient[0]=c,n.ambient[1]=f,n.ambient[2]=h;let L=n.hash;(L.sunLength!==d||L.directionalLength!==g||L.pointLength!==m||L.spotLength!==y||L.rectAreaLength!==T||L.hemiLength!==b||L.numSunShadows!==p||L.numDirectionalShadows!==w||L.numPointShadows!==E||L.numSpotShadows!==_||L.numSpotMaps!==S||L.numLightProbes!==C)&&(n.sun.length=d,n.directional.length=g,n.spot.length=y,n.rectArea.length=T,n.point.length=m,n.hemi.length=b,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-N,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=N,n.numLightProbes=C,L.sunLength=d,L.directionalLength=g,L.pointLength=m,L.spotLength=y,L.rectAreaLength=T,L.hemiLength=b,L.numSunShadows=p,L.numDirectionalShadows=w,L.numPointShadows=E,L.numSpotShadows=_,L.numSpotMaps=S,L.numLightProbes=C,n.version=Xy++)}function l(u,c){let f=0,h=0,d=0,p=0,x=0,g=0,m=c.matrixWorldInverse;for(let y=0,T=u.length;y<T;y++){let b=u[y];if(b.isSunLight){let w=n.sun[f];w.direction.setFromMatrixPosition(b.matrixWorld),w.direction.transformDirection(m),f++}else if(b.isDirectionalLight){let w=n.directional[h];w.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(r),w.direction.transformDirection(m),h++}else if(b.isSpotLight){let w=n.spot[p];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(r),w.direction.transformDirection(m),p++}else if(b.isRectAreaLight){let w=n.rectArea[x];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(m),a.identity(),s.copy(b.matrixWorld),s.premultiply(m),a.extractRotation(s),w.halfWidth.set(b.width*.5,0,0),w.halfHeight.set(0,b.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),x++}else if(b.isPointLight){let w=n.point[d];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(m),d++}else if(b.isHemisphereLight){let w=n.hemi[g];w.direction.setFromMatrixPosition(b.matrixWorld),w.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function Kd(i){let t=new Yy(i),e=[],n=[],r=[];function s(f){c.camera=f,e.length=0,n.length=0,r.length=0}function a(f){f.isLightProbeGrid?r.push(f):e.push(f)}function o(f){n.push(f)}function l(){t.setup(e),r.sort((f,h)=>f.priority-h.priority||f.id-h.id)}function u(f){t.setupView(e,f)}let c={lightsArray:e,shadowsArray:n,lightProbeGridArray:r,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:c,setupLights:l,setupLightsView:u,pushLight:a,pushShadow:o}}function $y(i){let t=new WeakMap;function e(r,s=0){let a=t.get(r),o;return a===void 0?(o=new Kd(i),t.set(r,[o])):s>=a.length?(o=new Kd(i),a.push(o)):o=a[s],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Zy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ky=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],Qy=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Qd=new Te,Fa=new D,Qc=new D;function tv(i,t,e){let n=new ki,r=new nt,s=new nt,a=new De,o=new il,l=new rl,u={},c=e.maxTextureSize,f={[Wi]:rn,[rn]:Wi,[Gn]:Gn},h=new Ne({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new nt},radius:{value:4}},vertexShader:Zy,fragmentShader:Jy}),d=h.clone();d.defines.HORIZONTAL_PASS=1;let p=new Ae;p.setAttribute("position",new Ve(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Zt(p,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Sa;let m=this.type;this.render=function(E,_,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;this.type===Wf&&(jt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Sa);let N=i.getRenderTarget(),C=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),R=i.state;R.setBlending(Mi),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);let F=m!==this.type;F&&_.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(B=>B.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,B=E.length;P<B;P++){let V=E[P],O=V.shadow;if(O===void 0){jt("WebGLShadowMap:",V,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;r.copy(O.mapSize);let et=O.getFrameExtents();r.multiply(et),s.copy(O.mapSize),(r.x>c||r.y>c)&&(r.x>c&&(s.x=Math.floor(c/et.x),r.x=s.x*et.x,O.mapSize.x=s.x),r.y>c&&(s.y=Math.floor(c/et.y),r.y=s.y*et.y,O.mapSize.y=s.y));let j=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=j,O.map===null||F===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===os){if(V.isPointLight){jt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new je(r.x,r.y,{format:qi,type:un,minFilter:An,magFilter:An,generateMipmaps:!1}),O.map.texture.name=V.name+".shadowMap",O.map.depthTexture=new bi(r.x,r.y,Zn),O.map.depthTexture.name=V.name+".shadowMapDepth",O.map.depthTexture.format=_i,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=nn,O.map.depthTexture.magFilter=nn}else V.isPointLight?(O.map=new Ba(r.x),O.map.depthTexture=new ra(r.x,$n)):(O.map=new je(r.x,r.y),O.map.depthTexture=new bi(r.x,r.y,$n)),O.map.depthTexture.name=V.name+".shadowMap",O.map.depthTexture.format=_i,this.type===Sa?(O.map.depthTexture.compareFunction=j?Hc:Lc,O.map.depthTexture.minFilter=An,O.map.depthTexture.magFilter=An):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=nn,O.map.depthTexture.magFilter=nn);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==r.x||O.map.height!==r.y)&&O.map.setSize(r.x,r.y);let Y=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();V.isPointLight!==!0&&O.updateMatrices(V,S);let K=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:S.layers;for(let Tt=0;Tt<Y;Tt++){let Ut=O.getCamera(Tt);if(V.isPointLight){let q=O.camera,ot=O.matrix,wt=V.distance||q.far;wt!==q.far&&(q.far=wt,q.updateProjectionMatrix()),Fa.setFromMatrixPosition(V.matrixWorld),q.position.copy(Fa),Qc.copy(q.position),Qc.add(Ky[Tt]),q.up.copy(Qy[Tt]),q.lookAt(Qc),q.updateMatrixWorld(),ot.makeTranslation(-Fa.x,-Fa.y,-Fa.z),Qd.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Qd,q.coordinateSystem,q.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,Tt),i.clear();else{Tt===0&&(i.setRenderTarget(O.map),i.clear());let q=O.getViewport(Tt);a.set(s.x*q.x,s.y*q.y,s.x*q.z,s.y*q.w),R.viewport(a)}n=O.getFrustum(Tt),b(_,S,Ut,V,K,this.type)}O.isPointLightShadow!==!0&&this.type===os&&y(O,S),O.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(N,C,L)};function y(E,_){let S=t.update(x);h.defines.VSM_SAMPLES!==E.blurSamples&&(h.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null?E.mapPass=new je(r.x,r.y,{format:qi,type:un}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),h.uniforms.shadow_pass.value=E.map.depthTexture,h.uniforms.resolution.value.set(E.map.width,E.map.height),h.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(_,null,S,h,x,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(_,null,S,d,x,null)}function T(E,_,S,N){let C=null,L=S.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(L!==void 0)C=L;else if(C=S.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let R=C.uuid,F=_.uuid,P=u[R];P===void 0&&(P={},u[R]=P);let B=P[F];B===void 0&&(B=C.clone(),P[F]=B,_.addEventListener("dispose",w)),C=B}if(C.visible=_.visible,C.wireframe=_.wireframe,N===os?C.side=_.shadowSide!==null?_.shadowSide:_.side:C.side=_.shadowSide!==null?_.shadowSide:f[_.side],C.alphaMap=_.alphaMap,C.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,C.map=_.map,C.clipShadows=_.clipShadows,C.clippingPlanes=_.clippingPlanes,C.clipIntersection=_.clipIntersection,C.displacementMap=_.displacementMap,C.displacementScale=_.displacementScale,C.displacementBias=_.displacementBias,C.wireframeLinewidth=_.wireframeLinewidth,C.linewidth=_.linewidth,S.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let R=i.properties.get(C);R.light=S}return C}function b(E,_,S,N,C,L){if(E.visible===!1)return;if(E.layers.test(C)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&L===os)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,E.matrixWorld);let P=t.update(E),B=E.material;if(Array.isArray(B)){let V=P.groups;for(let O=0,et=V.length;O<et;O++){let j=V[O],Y=B[j.materialIndex];if(Y&&Y.visible){let K=T(E,Y,N,L);E.onBeforeShadow(i,E,_,S,P,K,j),i.renderBufferDirect(S,null,P,K,E,j),E.onAfterShadow(i,E,_,S,P,K,j)}}}else if(B.visible){let V=T(E,B,N,L);E.onBeforeShadow(i,E,_,S,P,V,null),i.renderBufferDirect(S,null,P,V,E,null),E.onAfterShadow(i,E,_,S,P,V,null)}}let F=E.children;for(let P=0,B=F.length;P<B;P++)b(F[P],_,S,N,C,L)}function w(E){E.target.removeEventListener("dispose",w);for(let S in u){let N=u[S],C=E.target.uuid;C in N&&(N[C].dispose(),delete N[C])}}}function ev(i,t){function e(){let I=!1,J=new De,X=null,dt=new De(0,0,0,0);return{setMask:function(st){X!==st&&!I&&(i.colorMask(st,st,st,st),X=st)},setLocked:function(st){I=st},setClear:function(st,ct,Ot,re,rt){rt===!0&&(st*=re,ct*=re,Ot*=re),J.set(st,ct,Ot,re),dt.equals(J)===!1&&(i.clearColor(st,ct,Ot,re),dt.copy(J))},reset:function(){I=!1,X=null,dt.set(-1,0,0,0)}}}function n(){let I=!1,J=!1,X=null,dt=null,st=null;return{setReversed:function(ct){if(J!==ct){let Ot=t.get("EXT_clip_control");ct?Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.ZERO_TO_ONE_EXT):Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.NEGATIVE_ONE_TO_ONE_EXT),J=ct;let re=st;st=null,this.setClear(re)}},getReversed:function(){return J},setTest:function(ct){ct?vt(i.DEPTH_TEST):Bt(i.DEPTH_TEST)},setMask:function(ct){X!==ct&&!I&&(i.depthMask(ct),X=ct)},setFunc:function(ct){if(J&&(ct=Td[ct]),dt!==ct){switch(ct){case Lo:i.depthFunc(i.NEVER);break;case Ho:i.depthFunc(i.ALWAYS);break;case No:i.depthFunc(i.LESS);break;case Vr:i.depthFunc(i.LEQUAL);break;case Uo:i.depthFunc(i.EQUAL);break;case Fo:i.depthFunc(i.GEQUAL);break;case Oo:i.depthFunc(i.GREATER);break;case Bo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}dt=ct}},setLocked:function(ct){I=ct},setClear:function(ct){st!==ct&&(st=ct,J&&(ct=1-ct),i.clearDepth(ct))},reset:function(){I=!1,X=null,dt=null,st=null,J=!1}}}function r(){let I=!1,J=null,X=null,dt=null,st=null,ct=null,Ot=null,re=null,rt=null;return{setTest:function(Gt){I||(Gt?vt(i.STENCIL_TEST):Bt(i.STENCIL_TEST))},setMask:function(Gt){J!==Gt&&!I&&(i.stencilMask(Gt),J=Gt)},setFunc:function(Gt,ne,Mt){(X!==Gt||dt!==ne||st!==Mt)&&(i.stencilFunc(Gt,ne,Mt),X=Gt,dt=ne,st=Mt)},setOp:function(Gt,ne,Mt){(ct!==Gt||Ot!==ne||re!==Mt)&&(i.stencilOp(Gt,ne,Mt),ct=Gt,Ot=ne,re=Mt)},setLocked:function(Gt){I=Gt},setClear:function(Gt){rt!==Gt&&(i.clearStencil(Gt),rt=Gt)},reset:function(){I=!1,J=null,X=null,dt=null,st=null,ct=null,Ot=null,re=null,rt=null}}}let s=new e,a=new n,o=new r,l={},u=new WeakMap,c={},f={},h={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,T=null,b=null,w=null,E=null,_=null,S=new zt(0,0,0),N=0,C=!1,L=null,R=null,F=null,P=null,B=null,V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,et=0,j=i.getParameter(i.VERSION);j.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(j)[1]),O=et>=1):j.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),O=et>=2);let Y=null,K={},Tt=i.getParameter(i.SCISSOR_BOX),Ut=i.getParameter(i.VIEWPORT),q=new De().fromArray(Tt),ot=new De().fromArray(Ut);function wt(I,J,X,dt){let st=new Uint8Array(4),ct=i.createTexture();i.bindTexture(I,ct),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ot=0;Ot<X;Ot++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,dt,0,i.RGBA,i.UNSIGNED_BYTE,st):i.texImage2D(J+Ot,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,st);return ct}let kt={};kt[i.TEXTURE_2D]=wt(i.TEXTURE_2D,i.TEXTURE_2D,1),kt[i.TEXTURE_CUBE_MAP]=wt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),kt[i.TEXTURE_2D_ARRAY]=wt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),kt[i.TEXTURE_3D]=wt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),vt(i.DEPTH_TEST),a.setFunc(Vr),At(!1),_t(yc),vt(i.CULL_FACE),ht(Mi);function vt(I){c[I]!==!0&&(i.enable(I),c[I]=!0)}function Bt(I){c[I]!==!1&&(i.disable(I),c[I]=!1)}function Se(I,J){return h[I]!==J?(i.bindFramebuffer(I,J),h[I]=J,I===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=J),I===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=J),!0):!1}function Xt(I,J){let X=p,dt=!1;if(I){X=d.get(J),X===void 0&&(X=[],d.set(J,X));let st=I.textures;if(X.length!==st.length||X[0]!==i.COLOR_ATTACHMENT0){for(let ct=0,Ot=st.length;ct<Ot;ct++)X[ct]=i.COLOR_ATTACHMENT0+ct;X.length=st.length,dt=!0}}else X[0]!==i.BACK&&(X[0]=i.BACK,dt=!0);dt&&i.drawBuffers(X)}function ae(I){return x!==I?(i.useProgram(I),x=I,!0):!1}let ce={[hr]:i.FUNC_ADD,[qf]:i.FUNC_SUBTRACT,[Yf]:i.FUNC_REVERSE_SUBTRACT};ce[$f]=i.MIN,ce[Zf]=i.MAX;let tt={[Jf]:i.ZERO,[Kf]:i.ONE,[Qf]:i.SRC_COLOR,[Mc]:i.SRC_ALPHA,[sd]:i.SRC_ALPHA_SATURATE,[id]:i.DST_COLOR,[ed]:i.DST_ALPHA,[td]:i.ONE_MINUS_SRC_COLOR,[Sc]:i.ONE_MINUS_SRC_ALPHA,[rd]:i.ONE_MINUS_DST_COLOR,[nd]:i.ONE_MINUS_DST_ALPHA,[ad]:i.CONSTANT_COLOR,[od]:i.ONE_MINUS_CONSTANT_COLOR,[ld]:i.CONSTANT_ALPHA,[ud]:i.ONE_MINUS_CONSTANT_ALPHA};function ht(I,J,X,dt,st,ct,Ot,re,rt,Gt){if(I===Mi){g===!0&&(Bt(i.BLEND),g=!1);return}if(g===!1&&(vt(i.BLEND),g=!0),I!==Xf){if(I!==m||Gt!==C){if((y!==hr||w!==hr)&&(i.blendEquation(i.FUNC_ADD),y=hr,w=hr),Gt)switch(I){case Xi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Fe:i.blendFunc(i.ONE,i.ONE);break;case vc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case bc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:qt("WebGLState: Invalid blending: ",I);break}else switch(I){case Xi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Fe:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case vc:qt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case bc:qt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:qt("WebGLState: Invalid blending: ",I);break}T=null,b=null,E=null,_=null,S.set(0,0,0),N=0,m=I,C=Gt}return}st=st||J,ct=ct||X,Ot=Ot||dt,(J!==y||st!==w)&&(i.blendEquationSeparate(ce[J],ce[st]),y=J,w=st),(X!==T||dt!==b||ct!==E||Ot!==_)&&(i.blendFuncSeparate(tt[X],tt[dt],tt[ct],tt[Ot]),T=X,b=dt,E=ct,_=Ot),(re.equals(S)===!1||rt!==N)&&(i.blendColor(re.r,re.g,re.b,rt),S.copy(re),N=rt),m=I,C=!1}function lt(I,J){I.side===Gn?Bt(i.CULL_FACE):vt(i.CULL_FACE);let X=I.side===rn;J&&(X=!X),At(X),I.blending===Xi&&I.transparent===!1?ht(Mi):ht(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),s.setMask(I.colorWrite);let dt=I.stencilWrite;o.setTest(dt),dt&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Ft(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?vt(i.SAMPLE_ALPHA_TO_COVERAGE):Bt(i.SAMPLE_ALPHA_TO_COVERAGE)}function At(I){L!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),L=I)}function _t(I){I!==Vf?(vt(i.CULL_FACE),I!==R&&(I===yc?i.cullFace(i.BACK):I===jf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Bt(i.CULL_FACE),R=I}function Qt(I){I!==F&&(O&&i.lineWidth(I),F=I)}function Ft(I,J,X){I?(vt(i.POLYGON_OFFSET_FILL),(P!==J||B!==X)&&(P=J,B=X,a.getReversed()&&(J=-J,X=-X),i.polygonOffset(J,X))):Bt(i.POLYGON_OFFSET_FILL)}function he(I){I?vt(i.SCISSOR_TEST):Bt(i.SCISSOR_TEST)}function fe(I){I===void 0&&(I=i.TEXTURE0+V-1),Y!==I&&(i.activeTexture(I),Y=I)}function xe(I,J,X){X===void 0&&(Y===null?X=i.TEXTURE0+V-1:X=Y);let dt=K[X];dt===void 0&&(dt={type:void 0,texture:void 0},K[X]=dt),(dt.type!==I||dt.texture!==J)&&(Y!==X&&(i.activeTexture(X),Y=X),i.bindTexture(I,J||kt[I]),dt.type=I,dt.texture=J)}function U(){let I=K[Y];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Oe(){try{i.compressedTexImage2D(...arguments)}catch(I){qt("WebGLState:",I)}}function oe(){try{i.compressedTexImage3D(...arguments)}catch(I){qt("WebGLState:",I)}}function Ee(){try{i.texSubImage2D(...arguments)}catch(I){qt("WebGLState:",I)}}function mt(){try{i.texSubImage3D(...arguments)}catch(I){qt("WebGLState:",I)}}function Ue(){try{i.compressedTexSubImage2D(...arguments)}catch(I){qt("WebGLState:",I)}}function Vt(){try{i.compressedTexSubImage3D(...arguments)}catch(I){qt("WebGLState:",I)}}function Yt(){try{i.texStorage2D(...arguments)}catch(I){qt("WebGLState:",I)}}function A(){try{i.texStorage3D(...arguments)}catch(I){qt("WebGLState:",I)}}function v(){try{i.texImage2D(...arguments)}catch(I){qt("WebGLState:",I)}}function z(){try{i.texImage3D(...arguments)}catch(I){qt("WebGLState:",I)}}function it(I){return f[I]!==void 0?f[I]:i.getParameter(I)}function Q(I,J){f[I]!==J&&(i.pixelStorei(I,J),f[I]=J)}function ut(I){q.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),q.copy(I))}function gt(I){ot.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),ot.copy(I))}function $(I,J){let X=u.get(J);X===void 0&&(X=new WeakMap,u.set(J,X));let dt=X.get(I);dt===void 0&&(dt=i.getUniformBlockIndex(J,I.name),i.uniformBlockBinding(J,dt,dt),X.set(I,dt))}function Z(I,J,X){let st=u.get(J).get(I);l[st]!==X&&(i.bindBufferBase(i.UNIFORM_BUFFER,st,X),l[st]=X)}function ft(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),c={},f={},Y=null,K={},h={},l={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,T=null,b=null,w=null,E=null,_=null,S=new zt(0,0,0),N=0,C=!1,L=null,R=null,F=null,P=null,B=null,q.set(0,0,i.canvas.width,i.canvas.height),ot.set(0,0,i.canvas.width,i.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:vt,disable:Bt,bindFramebuffer:Se,drawBuffers:Xt,useProgram:ae,setBlending:ht,setMaterial:lt,setFlipSided:At,setCullFace:_t,setLineWidth:Qt,setPolygonOffset:Ft,setScissorTest:he,activeTexture:fe,bindTexture:xe,unbindTexture:U,compressedTexImage2D:Oe,compressedTexImage3D:oe,texImage2D:v,texImage3D:z,pixelStorei:Q,getParameter:it,updateUBOMapping:$,uniformBlockBinding:Z,texStorage2D:Yt,texStorage3D:A,texSubImage2D:Ee,texSubImage3D:mt,compressedTexSubImage2D:Ue,compressedTexSubImage3D:Vt,scissor:ut,viewport:gt,reset:ft}}function nv(i,t,e,n,r,s,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),u=new nt,c=new WeakMap,f=new Set,h,d=new WeakMap,p=new Set,x=new FinalizationRegistry(A=>p.delete(A)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,v){return g?new OffscreenCanvas(A,v):Ws("canvas")}function y(A,v,z){let it=1,Q=Yt(A);if((Q.width>z||Q.height>z)&&(it=z/Math.max(Q.width,Q.height)),it<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let ut=Math.floor(it*Q.width),gt=Math.floor(it*Q.height);h===void 0&&(h=m(ut,gt));let $=v?m(ut,gt):h;return $.width=ut,$.height=gt,$.getContext("2d").drawImage(A,0,0,ut,gt),jt("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ut+"x"+gt+")."),$}else return"data"in A&&jt("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function T(A){return A.generateMipmaps}function b(A){i.generateMipmap(A)}function w(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(A,v,z,it,Q,ut=!1){if(A!==null){if(i[A]!==void 0)return i[A];jt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let gt;it&&(gt=t.get("EXT_texture_norm16"),gt||jt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=v;if(v===i.RED&&(z===i.FLOAT&&($=i.R32F),z===i.HALF_FLOAT&&($=i.R16F),z===i.UNSIGNED_BYTE&&($=i.R8),z===i.UNSIGNED_SHORT&&gt&&($=gt.R16_EXT),z===i.SHORT&&gt&&($=gt.R16_SNORM_EXT)),v===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.R8UI),z===i.UNSIGNED_SHORT&&($=i.R16UI),z===i.UNSIGNED_INT&&($=i.R32UI),z===i.BYTE&&($=i.R8I),z===i.SHORT&&($=i.R16I),z===i.INT&&($=i.R32I)),v===i.RG&&(z===i.FLOAT&&($=i.RG32F),z===i.HALF_FLOAT&&($=i.RG16F),z===i.UNSIGNED_BYTE&&($=i.RG8),z===i.UNSIGNED_SHORT&&gt&&($=gt.RG16_EXT),z===i.SHORT&&gt&&($=gt.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RG8UI),z===i.UNSIGNED_SHORT&&($=i.RG16UI),z===i.UNSIGNED_INT&&($=i.RG32UI),z===i.BYTE&&($=i.RG8I),z===i.SHORT&&($=i.RG16I),z===i.INT&&($=i.RG32I)),v===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RGB8UI),z===i.UNSIGNED_SHORT&&($=i.RGB16UI),z===i.UNSIGNED_INT&&($=i.RGB32UI),z===i.BYTE&&($=i.RGB8I),z===i.SHORT&&($=i.RGB16I),z===i.INT&&($=i.RGB32I)),v===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RGBA8UI),z===i.UNSIGNED_SHORT&&($=i.RGBA16UI),z===i.UNSIGNED_INT&&($=i.RGBA32UI),z===i.BYTE&&($=i.RGBA8I),z===i.SHORT&&($=i.RGBA16I),z===i.INT&&($=i.RGBA32I)),v===i.RGB&&(z===i.UNSIGNED_SHORT&&gt&&($=gt.RGB16_EXT),z===i.SHORT&&gt&&($=gt.RGB16_SNORM_EXT),z===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),v===i.RGBA){let Z=ut?js:le.getTransfer(Q);z===i.FLOAT&&($=i.RGBA32F),z===i.HALF_FLOAT&&($=i.RGBA16F),z===i.UNSIGNED_BYTE&&($=Z===_e?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT&&gt&&($=gt.RGBA16_EXT),z===i.SHORT&&gt&&($=gt.RGBA16_SNORM_EXT),z===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function _(A,v){let z;return A?v===null||v===$n||v===pr?z=i.DEPTH24_STENCIL8:v===Zn?z=i.DEPTH32F_STENCIL8:v===us&&(z=i.DEPTH24_STENCIL8,jt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===$n||v===pr?z=i.DEPTH_COMPONENT24:v===Zn?z=i.DEPTH_COMPONENT32F:v===us&&(z=i.DEPTH_COMPONENT16),z}function S(A,v){return T(A)===!0||A.isFramebufferTexture&&A.minFilter!==nn&&A.minFilter!==An?Math.log2(Math.max(v.width,v.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?v.mipmaps.length:1}function N(A){let v=new WeakRef(A);n.get(A).__ref=v,p.add(v),x.register(A,v,v)}function C(A){let v=n.get(A).__ref;v!==void 0&&(p.delete(v),x.unregister(v))}function L(A){F(A.target)}function R(A){P(A.target)}function F(A){A.removeEventListener("dispose",L),C(A),V(A),A.isVideoTexture&&c.delete(A),A.isHTMLTexture&&f.delete(A)}function P(A){A.removeEventListener("dispose",R),C(A),et(A)}function B(){for(let A of p){let v=A.deref();v!==void 0&&(v.isRenderTarget===!0?P(v):F(v))}p.clear(),f.clear()}function V(A){let v=n.get(A);if(v.__webglInit===void 0)return;let z=A.source,it=d.get(z);if(it){let Q=it[v.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&O(A),Object.keys(it).length===0&&d.delete(z)}n.remove(A)}function O(A){let v=n.get(A);i.deleteTexture(v.__webglTexture);let z=A.source,it=d.get(z);delete it[v.__cacheKey],a.memory.textures--}function et(A){let v=n.get(A);v.__depthDisposeCallback&&v.__depthDisposeCallback();let z=A.depthTexture;if(z&&z.renderTarget===A&&F(z),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(v.__webglFramebuffer[Q]))for(let ut=0;ut<v.__webglFramebuffer[Q].length;ut++)i.deleteFramebuffer(v.__webglFramebuffer[Q][ut]);else i.deleteFramebuffer(v.__webglFramebuffer[Q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Q])}else{if(Array.isArray(v.__webglFramebuffer))for(let Q=0;Q<v.__webglFramebuffer.length;Q++)i.deleteFramebuffer(v.__webglFramebuffer[Q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Q=0;Q<v.__webglColorRenderbuffer.length;Q++)v.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let it=A.textures;for(let Q=0,ut=it.length;Q<ut;Q++){let gt=n.get(it[Q]);gt.__webglTexture&&(i.deleteTexture(gt.__webglTexture),a.memory.textures--),n.remove(it[Q])}n.remove(A)}let j=0;function Y(){j=0}function K(){return j}function Tt(A){j=A}function Ut(){let A=j;return A>=r.maxTextures&&jt("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+r.maxTextures),j+=1,A}function q(A){let v=[];return v.push(A.wrapS),v.push(A.wrapT),v.push(A.wrapR||0),v.push(A.magFilter),v.push(A.minFilter),v.push(A.anisotropy),v.push(A.internalFormat),v.push(A.format),v.push(A.type),v.push(A.generateMipmaps),v.push(A.mipmapsAutoUpdate),v.push(A.premultiplyAlpha),v.push(A.flipY),v.push(A.unpackAlignment),v.push(A.colorSpace),v.join()}function ot(A,v){let z=n.get(A);if(A.isVideoTexture&&Ue(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&z.__version!==A.version){let it=A.image;if(it===null)jt("WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)jt("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(z,A,v);return}}else A.isExternalTexture&&(z.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+v)}function wt(A,v){let z=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){lt(z,A,v);return}else A.isExternalTexture&&(z.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+v)}function kt(A,v){let z=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){lt(z,A,v);return}e.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+v)}function vt(A,v){let z=n.get(A);if(A.version>0&&z.__version!==A.version){At(z,A,v);return}e.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+v)}let Bt={[jr]:i.REPEAT,[ei]:i.CLAMP_TO_EDGE,[ko]:i.MIRRORED_REPEAT},Se={[nn]:i.NEAREST,[fd]:i.NEAREST_MIPMAP_NEAREST,[Ca]:i.NEAREST_MIPMAP_LINEAR,[An]:i.LINEAR,[yl]:i.LINEAR_MIPMAP_NEAREST,[Si]:i.LINEAR_MIPMAP_LINEAR},Xt={[gd]:i.NEVER,[Nc]:i.ALWAYS,[xd]:i.LESS,[Lc]:i.LEQUAL,[_d]:i.EQUAL,[Hc]:i.GEQUAL,[yd]:i.GREATER,[vd]:i.NOTEQUAL};function ae(A,v){if(v.type===Zn&&t.has("OES_texture_float_linear")===!1&&(v.magFilter===An||v.magFilter===yl||v.magFilter===Ca||v.magFilter===Si||v.minFilter===An||v.minFilter===yl||v.minFilter===Ca||v.minFilter===Si)&&jt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,Bt[v.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Bt[v.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Bt[v.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,Se[v.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,Se[v.minFilter]),v.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Xt[v.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===nn||v.minFilter!==Ca&&v.minFilter!==Si||v.type===Zn&&t.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let z=t.get("EXT_texture_filter_anisotropic");i.texParameterf(A,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,r.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function ce(A,v){let z=!1;A.__webglInit===void 0&&(A.__webglInit=!0,v.addEventListener("dispose",L),N(v));let it=v.source,Q=d.get(it);Q===void 0&&(Q={},d.set(it,Q));let ut=q(v);if(ut!==A.__cacheKey){Q[ut]===void 0&&(Q[ut]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,z=!0),Q[ut].usedTimes++;let gt=Q[A.__cacheKey];gt!==void 0&&(Q[A.__cacheKey].usedTimes--,gt.usedTimes===0&&O(v)),A.__cacheKey=ut,A.__webglTexture=Q[ut].texture}return z}function tt(A,v,z){return Math.floor(Math.floor(A/z)/v)}function ht(A,v,z,it){let ut=A.updateRanges;if(ut.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,z,it,v.data);else{ut.sort((I,J)=>I.start-J.start);let gt=0;for(let I=1;I<ut.length;I++){let J=ut[gt],X=ut[I],dt=J.start+J.count,st=tt(X.start,v.width,4),ct=tt(J.start,v.width,4);X.start<=dt+1&&st===ct&&tt(X.start+X.count-1,v.width,4)===st?J.count=Math.max(J.count,X.start+X.count-J.start):(++gt,ut[gt]=X)}ut.length=gt+1;let $=e.getParameter(i.UNPACK_ROW_LENGTH),Z=e.getParameter(i.UNPACK_SKIP_PIXELS),ft=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let I=0,J=ut.length;I<J;I++){let X=ut[I],dt=Math.floor(X.start/4),st=Math.ceil(X.count/4),ct=dt%v.width,Ot=Math.floor(dt/v.width),re=st,rt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,ct),e.pixelStorei(i.UNPACK_SKIP_ROWS,Ot),e.texSubImage2D(i.TEXTURE_2D,0,ct,Ot,re,rt,z,it,v.data)}A.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,$),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Z),e.pixelStorei(i.UNPACK_SKIP_ROWS,ft)}}function lt(A,v,z){let it=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(it=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(it=i.TEXTURE_3D);let Q=ce(A,v),ut=v.source;e.bindTexture(it,A.__webglTexture,i.TEXTURE0+z);let gt=n.get(ut);if(ut.version!==gt.__version||Q===!0){if(e.activeTexture(i.TEXTURE0+z),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let rt=le.getPrimaries(le.workingColorSpace),Gt=v.colorSpace===Ei?null:le.getPrimaries(v.colorSpace),ne=v.colorSpace===Ei||rt===Gt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne)}e.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let Z=y(v.image,!1,r.maxTextureSize);Z=Vt(v,Z);let ft=s.convert(v.format,v.colorSpace),I=s.convert(v.type),J=E(v.internalFormat,ft,I,v.normalized,v.colorSpace,v.isVideoTexture);ae(it,v);let X,dt=v.mipmaps,st=v.isVideoTexture!==!0,ct=gt.__version===void 0||Q===!0,Ot=ut.dataReady,re=S(v,Z);if(v.isDepthTexture)J=_(v.format===Ti,v.type),ct&&(st?e.texStorage2D(i.TEXTURE_2D,1,J,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,J,Z.width,Z.height,0,ft,I,null));else if(v.isDataTexture)if(dt.length>0){st&&ct&&e.texStorage2D(i.TEXTURE_2D,re,J,dt[0].width,dt[0].height);for(let rt=0,Gt=dt.length;rt<Gt;rt++)X=dt[rt],st?Ot&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,X.width,X.height,ft,I,X.data):e.texImage2D(i.TEXTURE_2D,rt,J,X.width,X.height,0,ft,I,X.data);v.generateMipmaps=!1}else st?(ct&&e.texStorage2D(i.TEXTURE_2D,re,J,Z.width,Z.height),Ot&&ht(v,Z,ft,I)):e.texImage2D(i.TEXTURE_2D,0,J,Z.width,Z.height,0,ft,I,Z.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){st&&ct&&e.texStorage3D(i.TEXTURE_2D_ARRAY,re,J,dt[0].width,dt[0].height,Z.depth);for(let rt=0,Gt=dt.length;rt<Gt;rt++)if(X=dt[rt],v.format!==Jn)if(ft!==null)if(st){if(Ot)if(v.layerUpdates.size>0){let ne=Xc(X.width,X.height,v.format,v.type);for(let Mt of v.layerUpdates){let Me=X.data.subarray(Mt*ne/X.data.BYTES_PER_ELEMENT,(Mt+1)*ne/X.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,Mt,X.width,X.height,1,ft,Me)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,X.width,X.height,Z.depth,ft,X.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,rt,J,X.width,X.height,Z.depth,0,X.data,0,0);else jt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else st?Ot&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,X.width,X.height,Z.depth,ft,I,X.data):e.texImage3D(i.TEXTURE_2D_ARRAY,rt,J,X.width,X.height,Z.depth,0,ft,I,X.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{st&&ct&&e.texStorage2D(i.TEXTURE_2D,re,J,dt[0].width,dt[0].height);for(let rt=0,Gt=dt.length;rt<Gt;rt++)X=dt[rt],v.format!==Jn?ft!==null?st?Ot&&e.compressedTexSubImage2D(i.TEXTURE_2D,rt,0,0,X.width,X.height,ft,X.data):e.compressedTexImage2D(i.TEXTURE_2D,rt,J,X.width,X.height,0,X.data):jt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):st?Ot&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,X.width,X.height,ft,I,X.data):e.texImage2D(i.TEXTURE_2D,rt,J,X.width,X.height,0,ft,I,X.data)}else if(v.isDataArrayTexture)if(st){if(ct&&e.texStorage3D(i.TEXTURE_2D_ARRAY,re,J,Z.width,Z.height,Z.depth),Ot)if(v.layerUpdates.size>0){let rt=Xc(Z.width,Z.height,v.format,v.type);for(let Gt of v.layerUpdates){let ne=Z.data.subarray(Gt*rt/Z.data.BYTES_PER_ELEMENT,(Gt+1)*rt/Z.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Gt,Z.width,Z.height,1,ft,I,ne)}v.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ft,I,Z.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,J,Z.width,Z.height,Z.depth,0,ft,I,Z.data);else if(v.isData3DTexture)st?(ct&&e.texStorage3D(i.TEXTURE_3D,re,J,Z.width,Z.height,Z.depth),Ot&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ft,I,Z.data)):e.texImage3D(i.TEXTURE_3D,0,J,Z.width,Z.height,Z.depth,0,ft,I,Z.data);else if(v.isFramebufferTexture){if(ct)if(st)e.texStorage2D(i.TEXTURE_2D,re,J,Z.width,Z.height);else{let rt=Z.width,Gt=Z.height;for(let ne=0;ne<re;ne++)e.texImage2D(i.TEXTURE_2D,ne,J,rt,Gt,0,ft,I,null),rt>>=1,Gt>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in i){let rt=i.canvas;if(rt.hasAttribute("layoutsubtree")||rt.setAttribute("layoutsubtree","true"),Z.parentNode!==rt){rt.appendChild(Z),f.add(v),rt.onpaint=Gt=>{let ne=Gt.changedElements;for(let Mt of f)ne.includes(Mt.image)&&(Mt.needsUpdate=!0)},rt.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,Z);else{let ne=i.RGBA,Mt=i.RGBA,Me=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ne,Mt,Me,Z)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(dt.length>0){if(st&&ct){let rt=Yt(dt[0]);e.texStorage2D(i.TEXTURE_2D,re,J,rt.width,rt.height)}for(let rt=0,Gt=dt.length;rt<Gt;rt++)X=dt[rt],st?Ot&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,ft,I,X):e.texImage2D(i.TEXTURE_2D,rt,J,ft,I,X);v.generateMipmaps=!1}else if(st){if(ct){let rt=Yt(Z);e.texStorage2D(i.TEXTURE_2D,re,J,rt.width,rt.height)}Ot&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ft,I,Z)}else e.texImage2D(i.TEXTURE_2D,0,J,ft,I,Z);T(v)&&v.mipmapsAutoUpdate===!0&&b(it),gt.__version=ut.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function At(A,v,z){if(v.image.length!==6)return;let it=ce(A,v),Q=v.source;e.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+z);let ut=n.get(Q);if(Q.version!==ut.__version||it===!0){e.activeTexture(i.TEXTURE0+z);let gt=le.getPrimaries(le.workingColorSpace),$=v.colorSpace===Ei?null:le.getPrimaries(v.colorSpace),Z=v.colorSpace===Ei||gt===$?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let ft=v.isCompressedTexture||v.image[0].isCompressedTexture,I=v.image[0]&&v.image[0].isDataTexture,J=[];for(let Mt=0;Mt<6;Mt++)!ft&&!I?J[Mt]=y(v.image[Mt],!0,r.maxCubemapSize):J[Mt]=I?v.image[Mt].image:v.image[Mt],J[Mt]=Vt(v,J[Mt]);let X=J[0],dt=s.convert(v.format,v.colorSpace),st=s.convert(v.type),ct=E(v.internalFormat,dt,st,v.normalized,v.colorSpace),Ot=v.isVideoTexture!==!0,re=ut.__version===void 0||it===!0,rt=Q.dataReady,Gt=S(v,X);ae(i.TEXTURE_CUBE_MAP,v);let ne;if(v.isDepthTexture){if(ct=_(v.format===Ti,v.type),re)if(Ot)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,ct,X.width,X.height);else for(let Mt=0;Mt<6;Mt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,ct,X.width,X.height,0,dt,st,null)}else if(ft){Ot&&re&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Gt,ct,X.width,X.height);for(let Mt=0;Mt<6;Mt++){ne=J[Mt].mipmaps;for(let Me=0;Me<ne.length;Me++){let Ke=ne[Me];v.format!==Jn?dt!==null?Ot?rt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me,0,0,Ke.width,Ke.height,dt,Ke.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me,ct,Ke.width,Ke.height,0,Ke.data):jt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ot?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me,0,0,Ke.width,Ke.height,dt,st,Ke.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me,ct,Ke.width,Ke.height,0,dt,st,Ke.data)}}}else{if(ne=v.mipmaps,Ot&&re){ne.length>0&&Gt++;let Mt=Yt(J[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Gt,ct,Mt.width,Mt.height)}for(let Mt=0;Mt<6;Mt++)if(I){Ot?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,J[Mt].width,J[Mt].height,dt,st,J[Mt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,ct,J[Mt].width,J[Mt].height,0,dt,st,J[Mt].data);for(let Me=0;Me<ne.length;Me++){let Ii=ne[Me].image[Mt].image;Ot?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me+1,0,0,Ii.width,Ii.height,dt,st,Ii.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me+1,ct,Ii.width,Ii.height,0,dt,st,Ii.data)}}else{Ot?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,dt,st,J[Mt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,ct,dt,st,J[Mt]);for(let Me=0;Me<ne.length;Me++){let Ke=ne[Me];Ot?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me+1,0,0,dt,st,Ke.image[Mt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,Me+1,ct,dt,st,Ke.image[Mt])}}}T(v)&&v.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),ut.__version=Q.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function _t(A,v,z,it,Q,ut){let gt=s.convert(z.format,z.colorSpace),$=s.convert(z.type),Z=E(z.internalFormat,gt,$,z.normalized,z.colorSpace),ft=n.get(v),I=n.get(z);if(I.__renderTarget=v,!ft.__hasExternalTextures){let J=Math.max(1,v.width>>ut),X=Math.max(1,v.height>>ut);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,ut,Z,J,X,v.depth,0,gt,$,null):e.texImage2D(Q,ut,Z,J,X,0,gt,$,null)}e.bindFramebuffer(i.FRAMEBUFFER,A),mt(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,it,Q,I.__webglTexture,0,Ee(v)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,it,Q,I.__webglTexture,ut),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Qt(A,v,z){if(i.bindRenderbuffer(i.RENDERBUFFER,A),v.depthBuffer){let it=v.depthTexture,Q=it&&it.isDepthTexture?it.type:null,ut=_(v.stencilBuffer,Q),gt=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;mt(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ee(v),ut,v.width,v.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ee(v),ut,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,ut,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,gt,i.RENDERBUFFER,A)}else{let it=v.textures;for(let Q=0;Q<it.length;Q++){let ut=it[Q],gt=s.convert(ut.format,ut.colorSpace),$=s.convert(ut.type),Z=E(ut.internalFormat,gt,$,ut.normalized,ut.colorSpace);mt(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ee(v),Z,v.width,v.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ee(v),Z,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Z,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ft(A,v,z){let it=v.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,A),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=n.get(v.depthTexture);Q.__renderTarget=v;let ut=it?v.depthTexture.image[0]:v.depthTexture.image;(!Q.__webglTexture||ut.width!==v.width||ut.height!==v.height)&&(ut.width=v.width,ut.height=v.height,v.depthTexture.needsUpdate=!0),it?vt(v.depthTexture,0):ot(v.depthTexture,0);let gt=Q.__webglTexture,$=Ee(v),Z=it?i.TEXTURE_CUBE_MAP_POSITIVE_X+z:i.TEXTURE_2D,ft=v.depthTexture.format===Ti?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===_i)mt(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ft,Z,gt,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,ft,Z,gt,0);else if(v.depthTexture.format===Ti)mt(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ft,Z,gt,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,ft,Z,gt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function he(A){let v=n.get(A),z=A.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==A.depthTexture){let it=A.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),it){let Q=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,it.removeEventListener("dispose",Q)};it.addEventListener("dispose",Q),v.__depthDisposeCallback=Q}v.__boundDepthTexture=it}if(A.depthTexture&&!v.__autoAllocateDepthBuffer)if(z)for(let it=0;it<6;it++)Ft(v.__webglFramebuffer[it],A,it);else A.texture.mipmaps.length>0?Ft(v.__webglFramebuffer[0],A,0):Ft(v.__webglFramebuffer,A,0);else if(z){v.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[it]),v.__webglDepthbuffer[it]===void 0)v.__webglDepthbuffer[it]=i.createRenderbuffer(),Qt(v.__webglDepthbuffer[it],A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=v.__webglDepthbuffer[it];i.bindRenderbuffer(i.RENDERBUFFER,ut),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ut)}}else if(A.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),Qt(v.__webglDepthbuffer,A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ut),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ut)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function fe(A,v,z){let it=n.get(A);v!==void 0&&_t(it.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&he(A)}function xe(A){let v=A.texture,z=n.get(A),it=n.get(v);A.addEventListener("dispose",R),N(A);let Q=A.textures,ut=A.isWebGLCubeRenderTarget===!0,gt=Q.length>1;if(gt||(it.__webglTexture===void 0&&(it.__webglTexture=i.createTexture()),it.__version=v.version,a.memory.textures++),ut){z.__webglFramebuffer=[];for(let $=0;$<6;$++)if(v.mipmaps.length>0){z.__webglFramebuffer[$]=[];for(let Z=0;Z<v.mipmaps.length;Z++)z.__webglFramebuffer[$][Z]=i.createFramebuffer()}else z.__webglFramebuffer[$]=i.createFramebuffer()}else{if(v.mipmaps.length>0){z.__webglFramebuffer=[];for(let $=0;$<v.mipmaps.length;$++)z.__webglFramebuffer[$]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(gt)for(let $=0,Z=Q.length;$<Z;$++){let ft=n.get(Q[$]);ft.__webglTexture===void 0&&(ft.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&mt(A)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let $=0;$<Q.length;$++){let Z=Q[$];z.__webglColorRenderbuffer[$]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[$]);let ft=s.convert(Z.format,Z.colorSpace),I=s.convert(Z.type),J=E(Z.internalFormat,ft,I,Z.normalized,Z.colorSpace,A.isXRRenderTarget===!0),X=Ee(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,X,J,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,z.__webglColorRenderbuffer[$])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),Qt(z.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ut){e.bindTexture(i.TEXTURE_CUBE_MAP,it.__webglTexture),ae(i.TEXTURE_CUBE_MAP,v);for(let $=0;$<6;$++)if(v.mipmaps.length>0)for(let Z=0;Z<v.mipmaps.length;Z++)_t(z.__webglFramebuffer[$][Z],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Z);else _t(z.__webglFramebuffer[$],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);T(v)?b(i.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),e.unbindTexture()}else if(gt){for(let $=0,Z=Q.length;$<Z;$++){let ft=Q[$],I=n.get(ft),J=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(J=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(J,I.__webglTexture),ae(J,ft),_t(z.__webglFramebuffer,A,ft,i.COLOR_ATTACHMENT0+$,J,0),T(ft)&&b(J)}e.unbindTexture()}else{let $=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&($=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture($,it.__webglTexture),ae($,v),v.mipmaps.length>0)for(let Z=0;Z<v.mipmaps.length;Z++)_t(z.__webglFramebuffer[Z],A,v,i.COLOR_ATTACHMENT0,$,Z);else _t(z.__webglFramebuffer,A,v,i.COLOR_ATTACHMENT0,$,0);T(v)?b($):v.mipmaps.length>0&&i.texParameteri($,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),e.unbindTexture()}A.depthBuffer&&he(A)}function U(A){let v=A.textures;for(let z=0,it=v.length;z<it;z++){let Q=v[z];if(T(Q)&&Q.mipmapsAutoUpdate===!0){let ut=w(A),gt=n.get(Q).__webglTexture;e.bindTexture(ut,gt),b(ut),e.unbindTexture()}}}let Oe=[];function oe(A){if(A.samples>0){if(mt(A)===!1){let v=A.textures,z=A.width,it=A.height,Q=i.COLOR_BUFFER_BIT,ut=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=n.get(A),$=v.length>1;if($)for(let ft=0;ft<v.length;ft++)e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let ft=0;ft<v.length;ft++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),$){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,gt.__webglColorRenderbuffer[ft]);let I=n.get(v[ft]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,I,0)}i.blitFramebuffer(0,0,z,it,0,0,z,it,Q,i.NEAREST),l===!0&&(Oe.length=0,Oe.push(i.COLOR_ATTACHMENT0+ft),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&Oe.push(ut),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Oe))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),$)for(let ft=0;ft<v.length;ft++){e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,gt.__webglColorRenderbuffer[ft]);let I=n.get(v[ft]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,I,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let v=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function Ee(A){return Math.min(r.maxSamples,A.samples)}function mt(A){let v=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Ue(A){let v=a.render.frame;c.get(A)!==v&&(c.set(A,v),A.update())}function Vt(A,v){let z=A.colorSpace,it=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||z!==Vs&&z!==Ei&&(le.getTransfer(z)===_e?(it!==Jn||Q!==Dn)&&jt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):qt("WebGLTextures: Unsupported texture color space:",z)),v}function Yt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(u.width=A.naturalWidth||A.width,u.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(u.width=A.displayWidth,u.height=A.displayHeight):(u.width=A.width,u.height=A.height),u}this.allocateTextureUnit=Ut,this.resetTextureUnits=Y,this.getTextureUnits=K,this.setTextureUnits=Tt,this.setTexture2D=ot,this.setTexture2DArray=wt,this.setTexture3D=kt,this.setTextureCube=vt,this.rebindTextures=fe,this.setupRenderTarget=xe,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=oe,this.setupDepthRenderbuffer=he,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=mt,this.dispose=B}function iv(i,t){function e(n,r=Ei){let s,a=le.getTransfer(r);if(n===Dn)return i.UNSIGNED_BYTE;if(n===bl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ml)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Pc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Rc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===wc)return i.BYTE;if(n===Ac)return i.SHORT;if(n===us)return i.UNSIGNED_SHORT;if(n===vl)return i.INT;if(n===$n)return i.UNSIGNED_INT;if(n===Zn)return i.FLOAT;if(n===un)return i.HALF_FLOAT;if(n===Cc)return i.ALPHA;if(n===Ic)return i.RGB;if(n===Jn)return i.RGBA;if(n===_i)return i.DEPTH_COMPONENT;if(n===Ti)return i.DEPTH_STENCIL;if(n===Dc)return i.RED;if(n===Sl)return i.RED_INTEGER;if(n===qi)return i.RG;if(n===Tl)return i.RG_INTEGER;if(n===El)return i.RGBA_INTEGER;if(n===Ia||n===Da||n===La||n===Ha)if(a===_e)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Ia)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Da)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===La)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ha)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Ia)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Da)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===La)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ha)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===wl||n===Al||n===Pl||n===Rl)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===wl)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Al)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Pl)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Rl)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Cl||n===Il||n===Dl||n===Ll||n===Hl||n===Na||n===Nl)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===Cl||n===Il)return a===_e?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Dl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ll)return s.COMPRESSED_R11_EAC;if(n===Hl)return s.COMPRESSED_SIGNED_R11_EAC;if(n===Na)return s.COMPRESSED_RG11_EAC;if(n===Nl)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ul||n===Fl||n===Ol||n===Bl||n===kl||n===zl||n===Gl||n===Vl||n===jl||n===Wl||n===Xl||n===ql||n===Yl||n===$l)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Ul)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ol)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Bl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===kl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===zl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Gl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Vl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===jl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Wl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Xl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ql)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Yl)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$l)return a===_e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Zl||n===Jl||n===Kl)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===Zl)return a===_e?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Jl)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Kl)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ql||n===tu||n===Ua||n===eu)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===Ql)return s.COMPRESSED_RED_RGTC1_EXT;if(n===tu)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ua)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===eu)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===pr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var rv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ah=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new sa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ne({vertexShader:rv,fragmentShader:sv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Zt(new zn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},oh=class extends ni{constructor(t,e){super();let n=this,r=null,s=1,a=null,o="local-floor",l=1,u=null,c=null,f=null,h=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new ah,m={},y=e.getContextAttributes(),T=null,b=null,w=[],E=[],_=new nt,S=null,N=null,C=new yn;C.viewport=new De;let L=new yn;L.viewport=new De;let R=[C,L],F=new ml,P=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ot=w[q];return ot===void 0&&(ot=new $r,w[q]=ot),ot.getTargetRaySpace()},this.getControllerGrip=function(q){let ot=w[q];return ot===void 0&&(ot=new $r,w[q]=ot),ot.getGripSpace()},this.getHand=function(q){let ot=w[q];return ot===void 0&&(ot=new $r,w[q]=ot),ot.getHandSpace()};function V(q){let ot=E.indexOf(q.inputSource);if(ot===-1)return;let wt=w[ot];wt!==void 0&&(wt.update(q.inputSource,q.frame,u||a),wt.dispatchEvent({type:q.type,data:q.inputSource}))}function O(){r.removeEventListener("select",V),r.removeEventListener("selectstart",V),r.removeEventListener("selectend",V),r.removeEventListener("squeeze",V),r.removeEventListener("squeezestart",V),r.removeEventListener("squeezeend",V),r.removeEventListener("end",O),r.removeEventListener("inputsourceschange",et);for(let q=0;q<w.length;q++){let ot=E[q];ot!==null&&(E[q]=null,w[q].disconnect(ot))}P=null,B=null,g.reset();for(let q in m)delete m[q];if(t.setRenderTarget(T),d=null,h=null,f=null,r=null,b=null,Ut.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(_.width,_.height,!1),N!==null){let q=N.camera;q.fov=N.fov,q.zoom=N.zoom,q.updateProjectionMatrix(),N=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){s=q,n.isPresenting===!0&&jt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&jt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(q){u=q},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(r,e)),f},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(q){if(r=q,r!==null){if(T=t.getRenderTarget(),r.addEventListener("select",V),r.addEventListener("selectstart",V),r.addEventListener("selectend",V),r.addEventListener("squeeze",V),r.addEventListener("squeezestart",V),r.addEventListener("squeezeend",V),r.addEventListener("end",O),r.addEventListener("inputsourceschange",et),y.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let wt=null,kt=null,vt=null;y.depth&&(vt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,wt=y.stencil?Ti:_i,kt=y.stencil?pr:$n);let Bt={colorFormat:e.RGBA8,depthFormat:vt,scaleFactor:s};f=this.getBinding(),h=f.createProjectionLayer(Bt),r.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),b=new je(h.textureWidth,h.textureHeight,{format:Jn,type:Dn,depthTexture:new bi(h.textureWidth,h.textureHeight,kt,void 0,void 0,void 0,void 0,void 0,void 0,wt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let wt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(r,e,wt),r.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new je(d.framebufferWidth,d.framebufferHeight,{format:Jn,type:Dn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),u=null,a=await r.requestReferenceSpace(o),Ut.setContext(r),Ut.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function et(q){for(let ot=0;ot<q.removed.length;ot++){let wt=q.removed[ot],kt=E.indexOf(wt);kt>=0&&(E[kt]=null,w[kt].disconnect(wt))}for(let ot=0;ot<q.added.length;ot++){let wt=q.added[ot],kt=E.indexOf(wt);if(kt===-1){for(let Bt=0;Bt<w.length;Bt++)if(Bt>=E.length){E.push(wt),kt=Bt;break}else if(E[Bt]===null){E[Bt]=wt,kt=Bt;break}if(kt===-1)break}let vt=w[kt];vt&&vt.connect(wt)}}function j(q,ot){ot===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ot.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(r===null)return;let ot=q.near,wt=q.far;g.texture!==null&&(g.depthNear>0&&(ot=g.depthNear),g.depthFar>0&&(wt=g.depthFar)),F.near=L.near=C.near=ot,F.far=L.far=C.far=wt,(P!==F.near||B!==F.far)&&(r.updateRenderState({depthNear:F.near,depthFar:F.far}),P=F.near,B=F.far),F.layers.mask=q.layers.mask|6,C.layers.mask=F.layers.mask&-5,L.layers.mask=F.layers.mask&-3;let kt=q.parent,vt=F.cameras;j(F,kt);for(let Bt=0;Bt<vt.length;Bt++)j(vt[Bt],kt);F.projectionMatrix.copy(C.projectionMatrix),F.projectionMatrixInverse.copy(C.projectionMatrixInverse),N===null&&q.isPerspectiveCamera&&(N={camera:q,fov:q.fov,zoom:q.zoom}),Y(q,F,kt)};function Y(q,ot,wt){wt===null?q.matrix.copy(ot.matrixWorld):(q.matrix.copy(wt.matrixWorld),q.matrix.invert(),q.matrix.multiply(ot.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ot.projectionMatrix),q.projectionMatrixInverse.copy(ot.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=qr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(q){l=q,h!==null&&(h.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(F)},this.getCameraTexture=function(q){return m[q]};let K=null;function Tt(q,ot){if(c=ot.getViewerPose(u||a),p=ot,c!==null){let wt=c.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let kt=!1;wt.length!==F.cameras.length&&(F.cameras.length=0,kt=!0);for(let Xt=0;Xt<wt.length;Xt++){let ae=wt[Xt],ce=null;if(d!==null)ce=d.getViewport(ae);else{let ht=f.getViewSubImage(h,ae);ce=ht.viewport,Xt===0&&(t.setRenderTargetTextures(b,ht.colorTexture,ht.depthStencilTexture),t.setRenderTarget(b))}let tt=R[Xt];tt===void 0&&(tt=new yn,tt.layers.enable(Xt),tt.viewport=new De,R[Xt]=tt),tt.matrix.fromArray(ae.transform.matrix),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.projectionMatrix.fromArray(ae.projectionMatrix),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert(),tt.viewport.set(ce.x,ce.y,ce.width,ce.height),Xt===0&&(F.matrix.copy(tt.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),kt===!0&&F.cameras.push(tt)}let vt=r.enabledFeatures;if(vt&&vt.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&x){f=n.getBinding();let Xt=f.getDepthInformation(wt[0]);Xt&&Xt.isValid&&Xt.texture&&g.init(Xt,r.renderState)}if(vt&&vt.includes("camera-access")&&x){t.state.unbindTexture(),f=n.getBinding();for(let Xt=0;Xt<wt.length;Xt++){let ae=wt[Xt].camera;if(ae){let ce=m[ae];ce||(ce=new sa,m[ae]=ce);let tt=f.getCameraImage(ae);ce.sourceTexture=tt}}}}for(let wt=0;wt<w.length;wt++){let kt=E[wt],vt=w[wt];kt!==null&&vt!==void 0&&vt.update(kt,ot,u||a)}K&&K(q,ot),ot.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ot}),p=null}let Ut=new tp;Ut.setAnimationLoop(Tt),this.setAnimationLoop=function(q){K=q},this.dispose=function(){}}},av=new Te,cp=new $t;cp.set(-1,0,0,0,1,0,0,0,1);function ov(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Vc(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function r(g,m,y,T,b){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?s(g,m):m.isMeshLambertMaterial?(s(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(s(g,m),f(g,m)):m.isMeshPhongMaterial?(s(g,m),c(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(s(g,m),h(g,m),m.isMeshPhysicalMaterial&&d(g,m,b)):m.isMeshMatcapMaterial?(s(g,m),p(g,m)):m.isMeshDepthMaterial?s(g,m):m.isMeshDistanceMaterial?(s(g,m),x(g,m)):m.isMeshNormalMaterial?s(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,T):m.isSpriteMaterial?u(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===rn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===rn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=t.get(m),T=y.envMap,b=y.envMapRotation;T&&(g.envMap.value=T,g.envMapRotation.value.setFromMatrix4(av.makeRotationFromEuler(b)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(cp),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,T){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=T*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function f(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function h(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===rn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function lv(i,t,e,n){let r={},s={};function a(y,T){let b=T.program;n.uniformBlockBinding(y,b,r[y.id])}function o(y,T){let b=r[y.id];b===void 0&&(p(y),b=l(y),r[y.id]=b,y.addEventListener("dispose",g));let w=T.program;n.updateUBOMapping(y,w);let E=t.render.frame;s[y.id]!==E&&(u(y),s[y.id]=E)}function l(y){let T=i.createBuffer(),b=y.__size,w=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,b,w),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function u(y){let T=r[y.id],b=y.uniforms,w=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let E=0,_=b.length;E<_;E++){let S=b[E];if(Array.isArray(S))for(let N=0,C=S.length;N<C;N++)c(S[N],E,N,w);else c(S,E,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function c(y,T,b,w){if(h(y,T,b,w)===!0){let E=y.__offset,_=y.value;if(Array.isArray(_)){let S=0;for(let N=0;N<_.length;N++){let C=_[N],L=x(C,!0);f(C,y.__data,S),S+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else f(_,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,y.__data)}}function f(y,T,b){typeof y=="number"||typeof y=="boolean"?T[b]=y:y.isMatrix3?(T[b]=y.elements[0],T[b+1]=y.elements[1],T[b+2]=y.elements[2],T[b+3]=0,T[b+4]=y.elements[3],T[b+5]=y.elements[4],T[b+6]=y.elements[5],T[b+7]=0,T[b+8]=y.elements[6],T[b+9]=y.elements[7],T[b+10]=y.elements[8],T[b+11]=0):ArrayBuffer.isView(y)?T.set(y.subarray(0,T.length-b),b):y.toArray(T,b)}function h(y,T,b,w){let E=y.value,_=T+"_"+b;if(Array.isArray(E)){w[_]===void 0&&(w[_]=[]);let S=w[_],N=!1;for(let C=0;C<E.length;C++)d(E[C],S,C)===!0&&(N=!0);return N}return d(E,w,_)}function d(y,T,b){if(T[b]===void 0)return typeof y=="number"||typeof y=="boolean"?T[b]=y:ArrayBuffer.isView(y)?T[b]=y.slice():T[b]=y.clone(),!0;{let w=T[b];if(typeof y=="number"||typeof y=="boolean"){if(w!==y)return T[b]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(w.equals(y)===!1)return w.copy(y),!0}}return!1}function p(y){let T=y.uniforms,b=0,w=16;for(let _=0,S=T.length;_<S;_++){let N=Array.isArray(T[_])?T[_]:[T[_]];for(let C=0,L=N.length;C<L;C++){let R=N[C],F=Array.isArray(R.value)?R.value:[R.value],P=Array.isArray(T[_])||Array.isArray(R.value),B=b;for(let O=0,et=F.length;O<et;O++){let j=F[O],Y=x(j,P),K=b%w,Tt=K%Y.boundary,Ut=K+Tt;b+=Tt,Ut!==0&&w-Ut<Y.storage&&(b+=w-Ut),O===0&&(B=b),b+=Y.storage}let V=R.type==="int"?Int32Array:R.type==="uint"?Uint32Array:Float32Array;R.__data=new V((b-B)/Float32Array.BYTES_PER_ELEMENT),R.__offset=B}}let E=b%w;return E>0&&(b+=w-E),y.__size=b,y.__cache={},this}function x(y,T){let b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=16,b.storage=48):y.isMatrix4?(b.boundary=16,b.storage=64):y.isTexture?jt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(b.boundary=16,b.storage=y.byteLength):jt("WebGLRenderer: Unsupported uniform value type.",y),T===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(y){let T=y.target;T.removeEventListener("dispose",g),i.deleteBuffer(r[T.id]),delete r[T.id],delete s[T.id]}function m(){for(let y in r)i.deleteBuffer(r[y]);r={},s={}}return{bind:a,update:o,dispose:m}}var uv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),si=null;function cv(){return si===null&&(si=new Wo(uv,16,16,qi,un),si.name="DFG_LUT",si.minFilter=An,si.magFilter=An,si.wrapS=ei,si.wrapT=ei,si.generateMipmaps=!1,si.needsUpdate=!0),si}var ou=class{constructor(t={}){let{canvas:e=bd(),context:n=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:u=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:d=Dn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=d,g=new Set([El,Tl,Sl]),m=new Set([Dn,$n,us,pr,bl,Ml]),y=new Uint32Array(4),T=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[]},w=null,E=null,_=[],S=[],N=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ri,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,L=!1,R=null,F=null,P=null,B=null;this._outputColorSpace=_n;let V=0,O=0,et=null,j=-1,Y=null,K=new De,Tt=new De,Ut=null,q=new zt(0),ot=0,wt=e.width,kt=e.height,vt=1,Bt=null,Se=null,Xt=new De(0,0,wt,kt),ae=new De(0,0,wt,kt),ce=!1,tt=new ki,ht=new Xo,lt=!1,At=!1,_t=new Te,Qt=new D,Ft=new De,he={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fe=!1;function xe(){return et===null?vt:1}let U=n;function Oe(M,H){return e.getContext(M,H)}let oe,Ee,mt,Ue,Vt,Yt,A,v,z,it,Q,ut,gt,$,Z,ft,I,J,X,dt,st,ct,Ot;try{let M={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:u,powerPreference:c,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Gt,!1),e.addEventListener("webglcontextrestored",ne,!1),e.addEventListener("webglcontextcreationerror",Mt,!1),U===null){let H="webgl2";if(U=Oe(H,M),U===null)throw Oe(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}re()}catch(M){throw e.removeEventListener("webglcontextlost",Gt,!1),e.removeEventListener("webglcontextrestored",ne,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),qt("WebGLRenderer: "+M.message),M}function re(){oe=new b_(U),oe.init(),st=new iv(U,oe),Ee=new c_(U,oe,t,st),mt=new ev(U,oe),Ee.reversedDepthBuffer&&h&&mt.buffers.depth.setReversed(!0),F=U.createFramebuffer(),P=U.createFramebuffer(),B=U.createFramebuffer(),Ue=new T_(U),Vt=new zy,Yt=new nv(U,oe,mt,Vt,Ee,st,Ue),A=new v_(C),v=new w0(U),ct=new l_(U,v),z=new M_(U,v,Ue,ct),it=new w_(U,z,v,ct,Ue),J=new E_(U,Ee,Yt),Z=new h_(Vt),Q=new ky(C,A,oe,Ee,ct,Z),ut=new ov(C,Vt),gt=new Vy,$=new $y(oe),I=new o_(C,A,mt,it,p,l),ft=new tv(C,it,Ee),Ot=new lv(U,Ue,Ee,mt),X=new u_(U,oe,Ue),dt=new S_(U,oe,Ue),Ue.programs=Q.programs,C.capabilities=Ee,C.extensions=oe,C.properties=Vt,C.renderLists=gt,C.shadowMap=ft,C.state=mt,C.info=Ue}x!==Dn&&(N=new P_(x,e.width,e.height,o,r,s));let rt=new oh(C,U);this.xr=rt,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let M=oe.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=oe.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return vt},this.setPixelRatio=function(M){M!==void 0&&(vt=M,this.setSize(wt,kt,!1))},this.getSize=function(M){return M.set(wt,kt)},this.setSize=function(M,H,W=!0){if(rt.isPresenting){jt("WebGLRenderer: Can't change size while VR device is presenting.");return}wt=M,kt=H,e.width=Math.floor(M*vt),e.height=Math.floor(H*vt),W===!0&&(e.style.width=M+"px",e.style.height=H+"px"),N!==null&&N.setSize(e.width,e.height),this.setViewport(0,0,M,H)},this.getDrawingBufferSize=function(M){return M.set(wt*vt,kt*vt).floor()},this.setDrawingBufferSize=function(M,H,W){wt=M,kt=H,vt=W,e.width=Math.floor(M*W),e.height=Math.floor(H*W),this.setViewport(0,0,M,H)},this.setEffects=function(M){if(x===Dn){qt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let H=0;H<M.length;H++)if(M[H].isOutputPass===!0){jt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(K)},this.getViewport=function(M){return M.copy(Xt)},this.setViewport=function(M,H,W,k){M.isVector4?Xt.set(M.x,M.y,M.z,M.w):Xt.set(M,H,W,k),mt.viewport(K.copy(Xt).multiplyScalar(xe()).round())},this.getScissor=function(M){return M.copy(ae)},this.setScissor=function(M,H,W,k){M.isVector4?ae.set(M.x,M.y,M.z,M.w):ae.set(M,H,W,k),mt.scissor(Tt.copy(ae).multiplyScalar(xe()).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(M){mt.setScissorTest(ce=M)},this.setOpaqueSort=function(M){Bt=M},this.setTransparentSort=function(M){Se=M},this.getClearColor=function(M){return M.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(M=!0,H=!0,W=!0){let k=0;if(M){let G=!1;if(et!==null){let xt=et.texture.format;G=g.has(xt)}if(G){let xt=et.texture.type,Ct=m.has(xt),pt=I.getClearColor(),Et=I.getClearAlpha(),Ht=pt.r,Kt=pt.g,de=pt.b;Ct?(y[0]=Ht,y[1]=Kt,y[2]=de,y[3]=Et,U.clearBufferuiv(U.COLOR,0,y)):(T[0]=Ht,T[1]=Kt,T[2]=de,T[3]=Et,U.clearBufferiv(U.COLOR,0,T))}else k|=U.COLOR_BUFFER_BIT}H&&(k|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(k|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&U.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),R=M},this.dispose=function(){e.removeEventListener("webglcontextlost",Gt,!1),e.removeEventListener("webglcontextrestored",ne,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),I.dispose(),gt.dispose(),$.dispose(),Yt.dispose(),Vt.dispose(),A.dispose(),it.dispose(),z.dispose(),ct.dispose(),Ot.dispose(),Q.dispose(),rt.dispose(),rt.removeEventListener("sessionstart",Lh),rt.removeEventListener("sessionend",Hh),Qi.stop()};function Gt(M){M.preventDefault(),Xs("WebGLRenderer: Context Lost."),L=!0}function ne(){Xs("WebGLRenderer: Context Restored."),L=!1;let M=Ue.autoReset,H=ft.enabled,W=ft.autoUpdate,k=ft.needsUpdate,G=ft.type;re(),Ue.autoReset=M,ft.enabled=H,ft.autoUpdate=W,ft.needsUpdate=k,ft.type=G}function Mt(M){qt("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function Me(M){let H=M.target;H.removeEventListener("dispose",Me),Ke(H)}function Ke(M){Ii(M),Vt.remove(M)}function Ii(M){let H=Vt.get(M).programs;H!==void 0&&(H.forEach(function(W){Q.releaseProgram(W)}),M.isShaderMaterial&&Q.releaseShaderCache(M))}this.renderBufferDirect=function(M,H,W,k,G,xt){H===null&&(H=he);let Ct=G.isMesh&&G.matrixWorld.determinantAffine()<0,pt=jp(M,H,W,k,G);mt.setMaterial(k,Ct);let Et=W.index,Ht=1;if(k.wireframe===!0){if(Et=z.getWireframeAttribute(W),Et===void 0)return;Ht=2}let Kt=W.drawRange,de=W.attributes.position,It=Kt.start*Ht,pe=(Kt.start+Kt.count)*Ht;xt!==null&&(It=Math.max(It,xt.start*Ht),pe=Math.min(pe,(xt.start+xt.count)*Ht)),Et!==null?(It=Math.max(It,0),pe=Math.min(pe,Et.count)):de!=null&&(It=Math.max(It,0),pe=Math.min(pe,de.count));let Be=pe-It;if(Be<0||Be===1/0)return;ct.setup(G,k,pt,W,Et);let Pe,we=X;if(Et!==null&&(Pe=v.get(Et),we=dt,we.setIndex(Pe)),G.isMesh)k.wireframe===!0?(mt.setLineWidth(k.wireframeLinewidth*xe()),we.setMode(U.LINES)):we.setMode(U.TRIANGLES);else if(G.isLine){let pn=k.linewidth;pn===void 0&&(pn=1),mt.setLineWidth(pn*xe()),G.isLineSegments?we.setMode(U.LINES):G.isLineLoop?we.setMode(U.LINE_LOOP):we.setMode(U.LINE_STRIP)}else G.isPoints?we.setMode(U.POINTS):G.isSprite&&we.setMode(U.TRIANGLES);if(G.isBatchedMesh)if(oe.get("WEBGL_multi_draw"))we.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let pn=G._multiDrawStarts,Dt=G._multiDrawCounts,En=G._multiDrawCount,ve=Et?v.get(Et).bytesPerElement:1,tr=Vt.get(k).currentProgram.getUniforms();for(let mn=0;mn<En;mn++)tr.setValue(U,"_gl_DrawID",mn),we.render(pn[mn]/ve,Dt[mn])}else if(G.isInstancedMesh)we.renderInstances(It,Be,G.count);else if(W.isInstancedBufferGeometry){let pn=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Dt=Math.min(W.instanceCount,pn);we.renderInstances(It,Be,Dt)}else we.render(It,Be)};function Dh(M,H,W,k){R!==null&&M.isNodeMaterial&&R.setObject(k,M),lt===!0&&Z.setState(M,W,!1),M.transparent===!0&&M.side===Gn&&M.forceSinglePass===!1?(M.side=rn,M.needsUpdate=!0,Es(M,H,k),M.side=Wi,M.needsUpdate=!0,Es(M,H,k),M.side=Gn):Es(M,H,k)}this.compile=function(M,H,W=null){W===null&&(W=M),R!==null&&R.renderStart(M,H,W),E=$.get(W),E.init(H),S.push(E),W.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(E.pushLight(G),G.castShadow&&E.pushShadow(G))}),M!==W&&M.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(E.pushLight(G),G.castShadow&&E.pushShadow(G))}),E.setupLights(),R!==null&&R.updateLights(E.state.lightsArray),At=this.localClippingEnabled,lt=Z.init(this.clippingPlanes,At),lt===!0&&Z.setGlobalState(this.clippingPlanes,H),R!==null&&ft.render(E.state.shadowsArray,W,H);let k=new Set;return M.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let xt=G.material;if(xt)if(Array.isArray(xt))for(let Ct=0;Ct<xt.length;Ct++){let pt=xt[Ct];Dh(pt,W,H,G),k.add(pt)}else Dh(xt,W,H,G),k.add(xt)}),E=S.pop(),R!==null&&R.renderEnd(),k},this.compileAsync=function(M,H,W=null){let k=this.compile(M,H,W);return new Promise(G=>{function xt(){if(k.forEach(function(Ct){let Et=Vt.get(Ct).currentProgram;(Et===void 0||Et.isReady())&&k.delete(Ct)}),k.size===0){G(M);return}setTimeout(xt,10)}oe.get("KHR_parallel_shader_compile")!==null?xt():setTimeout(xt,10)})};let Iu=null;function Gp(M){Iu&&Iu(M)}function Lh(){Qi.stop()}function Hh(){Qi.start()}let Qi=new tp;Qi.setAnimationLoop(Gp),typeof self<"u"&&Qi.setContext(self),this.setAnimationLoop=function(M){Iu=M,rt.setAnimationLoop(M),M===null?Qi.stop():Qi.start()},rt.addEventListener("sessionstart",Lh),rt.addEventListener("sessionend",Hh),this.render=function(M,H){if(H!==void 0&&H.isCamera!==!0){qt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;R!==null&&R.renderStart(M,H);let W=rt.enabled===!0&&rt.isPresenting===!0,k=N!==null&&(et===null||W)&&N.begin(C,et);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(H),H=rt.getCamera()),M.isScene===!0&&M.onBeforeRender(C,M,H,et),E=$.get(M,S.length),E.init(H),E.state.textureUnits=Yt.getTextureUnits(),S.push(E),_t.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),H.isArrayCamera?ht.setFromArrayCamera(H):tt.setFromProjectionMatrix(_t,kn,H.reversedDepth),At=this.localClippingEnabled,lt=Z.init(this.clippingPlanes,At),w=gt.get(M,_.length),w.init(),_.push(w),this.info.render.frame++,rt.enabled===!0&&rt.isPresenting===!0){let Ct=C.xr.getDepthSensingMesh();Ct!==null&&Du(Ct,H,-1/0,C.sortObjects)}Du(M,H,0,C.sortObjects),w.finish(),R!==null&&R.updateLights(E.state.lightsArray),C.sortObjects===!0&&w.sort(Bt,Se),fe=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,fe&&I.addToRenderList(w,M),this.info.autoReset===!0&&this.info.reset(),lt===!0&&Z.beginShadows();let G=E.state.shadowsArray;if(ft.render(G,M,H),lt===!0&&Z.endShadows(),(k&&N.hasRenderPass())===!1){let Ct=w.opaque,pt=w.transmissive;if(E.setupLights(),H.isArrayCamera){let Et=H.cameras;if(pt.length>0)for(let Ht=0,Kt=Et.length;Ht<Kt;Ht++){let de=Et[Ht];Uh(Ct,pt,M,de)}fe&&I.render(M);for(let Ht=0,Kt=Et.length;Ht<Kt;Ht++){let de=Et[Ht];Nh(w,M,de,de.viewport)}}else pt.length>0&&Uh(Ct,pt,M,H),fe&&I.render(M),Nh(w,M,H)}et!==null&&O===0&&(Yt.updateMultisampleRenderTarget(et),Yt.updateRenderTargetMipmap(et)),k&&N.end(C),M.isScene===!0&&M.onAfterRender(C,M,H),ct.resetDefaultState(),j=-1,Y=null,S.pop(),S.length>0?(E=S[S.length-1],Yt.setTextureUnits(E.state.textureUnits),lt===!0&&Z.setGlobalState(C.clippingPlanes,E.state.camera)):E=null,_.pop(),_.length>0?w=_[_.length-1]:w=null,R!==null&&R.renderEnd()};function Du(M,H,W,k){if(M.visible===!1)return;if(M.layers.test(H.layers)){if(M.isGroup)W=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(H);else if(M.isLight)E.pushLight(M),M.castShadow&&E.pushShadow(M);else if(M.isSprite){let Ct=H.isArrayCamera?ht:tt;if(!M.frustumCulled||M.intersectsFrustum(Ct)){k&&Ft.setFromMatrixPosition(M.matrixWorld).applyMatrix4(_t);let pt=it.update(M),Et=M.material;Et.visible&&w.push(M,pt,Et,W,Ft.z,null,H)}}else if(M.isMesh||M.isLine||M.isPoints){let Ct=H.isArrayCamera?ht:tt;if(!M.frustumCulled||M.intersectsFrustum(Ct)){let pt=it.update(M),Et=M.material;if(k&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Ft.copy(M.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Ft.copy(pt.boundingSphere.center)),Ft.applyMatrix4(M.matrixWorld).applyMatrix4(_t)),Array.isArray(Et)){let Ht=pt.groups;for(let Kt=0,de=Ht.length;Kt<de;Kt++){let It=Ht[Kt],pe=Et[It.materialIndex];pe&&pe.visible&&w.push(M,pt,pe,W,Ft.z,It,H)}}else Et.visible&&w.push(M,pt,Et,W,Ft.z,null,H)}}}let xt=M.children;for(let Ct=0,pt=xt.length;Ct<pt;Ct++)Du(xt[Ct],H,W,k)}function Nh(M,H,W,k){let{opaque:G,transmissive:xt,transparent:Ct}=M;E.setupLightsView(W),lt===!0&&Z.setGlobalState(C.clippingPlanes,W),k&&mt.viewport(K.copy(k)),G.length>0&&Ja(G,H,W),xt.length>0&&Ja(xt,H,W),Ct.length>0&&Ja(Ct,H,W),mt.buffers.depth.setTest(!0),mt.buffers.depth.setMask(!0),mt.buffers.color.setMask(!0),mt.setPolygonOffset(!1)}function Uh(M,H,W,k){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[k.id]===void 0){let It=oe.has("EXT_color_buffer_half_float")||oe.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[k.id]=new je(1,1,{generateMipmaps:!0,type:It?un:Dn,minFilter:Si,samples:Math.max(4,Ee.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:le.workingColorSpace})}let xt=E.state.transmissionRenderTarget[k.id],Ct=k.viewport||K;xt.setSize(Ct.z*C.transmissionResolutionScale,Ct.w*C.transmissionResolutionScale);let pt=C.getRenderTarget(),Et=C.getActiveCubeFace(),Ht=C.getActiveMipmapLevel();C.setRenderTarget(xt),C.getClearColor(q),ot=C.getClearAlpha(),ot<1&&C.setClearColor(16777215,.5),C.clear(),fe&&I.render(W);let Kt=C.toneMapping;C.toneMapping=ri;let de=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),E.setupLightsView(k),lt===!0&&Z.setGlobalState(C.clippingPlanes,k),Ja(M,W,k),Yt.updateMultisampleRenderTarget(xt),Yt.updateRenderTargetMipmap(xt),oe.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let pe=0,Be=H.length;pe<Be;pe++){let Pe=H[pe],{object:we,geometry:pn,material:Dt,group:En}=Pe;if(Dt.side===Gn&&we.layers.test(k.layers)){let ve=Dt.side;Dt.side=rn,Dt.needsUpdate=!0,Fh(we,W,k,pn,Dt,En),Dt.side=ve,Dt.needsUpdate=!0,It=!0}}It===!0&&(Yt.updateMultisampleRenderTarget(xt),Yt.updateRenderTargetMipmap(xt))}C.setRenderTarget(pt,Et,Ht),C.setClearColor(q,ot),de!==void 0&&(k.viewport=de),C.toneMapping=Kt}function Ja(M,H,W){let k=H.isScene===!0?H.overrideMaterial:null;for(let G=0,xt=M.length;G<xt;G++){let Ct=M[G],{object:pt,geometry:Et,group:Ht}=Ct,Kt=Ct.material;Kt.allowOverride===!0&&k!==null&&(Kt=k),pt.layers.test(W.layers)&&Fh(pt,H,W,Et,Kt,Ht)}}function Fh(M,H,W,k,G,xt){R!==null&&G.isNodeMaterial&&R.setObject(M,G),M.onBeforeRender(C,H,W,k,G,xt),M.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),G.onBeforeRender(C,H,W,k,M,xt),G.transparent===!0&&G.side===Gn&&G.forceSinglePass===!1?(G.side=rn,G.needsUpdate=!0,C.renderBufferDirect(W,H,k,G,M,xt),G.side=Wi,G.needsUpdate=!0,C.renderBufferDirect(W,H,k,G,M,xt),G.side=Gn):C.renderBufferDirect(W,H,k,G,M,xt),M.onAfterRender(C,H,W,k,G,xt)}function Oh(M){let H=0;for(let W of M)W.texture!==null&&H++;return H}function Es(M,H,W){H.isScene!==!0&&(H=he);let k=Vt.get(M),G=E.state.lights,xt=E.state.shadowsArray,Ct=G.state.version,pt=Q.getParameters(M,G.state,xt,H,W,E.state.lightProbeGridArray),Et=Q.getProgramCacheKey(pt),Ht=k.programs;k.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?H.environment:null,k.fog=H.fog;let Kt=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;k.envMap=A.get(M.envMap||k.environment,Kt),k.envMapRotation=k.environment!==null&&M.envMap===null?H.environmentRotation:M.envMapRotation,Ht===void 0&&(M.addEventListener("dispose",Me),Ht=new Map,k.programs=Ht,k.programVariants=new Map);let de=Ht.get(Et);if(de!==void 0){if(k.currentProgram===de&&k.lightsStateVersion===Ct)return kh(M,pt),de}else pt.uniforms=Q.getUniforms(M),R!==null&&M.isNodeMaterial&&R.build(M,W,pt),M.onBeforeCompile(pt,C),de=Q.acquireProgram(pt,Et),Ht.set(Et,de),k.uniforms=pt.uniforms;let It=k.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(It.clippingPlanes=Z.uniform),kh(M,pt),k.needsLights=Xp(M),k.lightsStateVersion=Ct,k.needsLights&&(It.ambientLightColor.value=G.state.ambient,It.lightProbe.value=G.state.probe,It.sunLights.value=G.state.sun,It.sunLightShadows.value=G.state.sunShadow,It.directionalLights.value=G.state.directional,It.directionalLightShadows.value=G.state.directionalShadow,It.spotLights.value=G.state.spot,It.spotLightShadows.value=G.state.spotShadow,It.rectAreaLights.value=G.state.rectArea,It.ltc_1.value=G.state.rectAreaLTC1,It.ltc_2.value=G.state.rectAreaLTC2,It.pointLights.value=G.state.point,It.pointLightShadows.value=G.state.pointShadow,It.hemisphereLights.value=G.state.hemi,It.sunShadowMatrix.value=G.state.sunShadowMatrix,It.sunShadowCascade.value=G.state.sunShadowCascade,It.directionalShadowMatrix.value=G.state.directionalShadowMatrix,It.spotLightMatrix.value=G.state.spotLightMatrix,It.spotLightMap.value=G.state.spotLightMap,It.pointShadowMatrix.value=G.state.pointShadowMatrix),k.numLightProbeGrids=Oh(E.state.lightProbeGridArray),k.currentProgram=de,k.uniformsList=null,de}function Vp(M,H,W,k,G){let xt=Vt.get(M),Ct=xt.currentProgram.id+","+k+","+G,pt=xt.programVariants.get(Ct);return pt===void 0?(pt=Es(M,H,W),xt.programVariants.set(Ct,pt)):(xt.currentProgram=pt,xt.uniformsList=null,xt.outputColorSpace=k,xt.toneMapping=G),pt}function Bh(M){if(M.uniformsList===null){let H=M.currentProgram.getUniforms();M.uniformsList=cs.seqWithValue(H.seq,M.uniforms)}return M.uniformsList}function kh(M,H){let W=Vt.get(M);W.outputColorSpace=H.outputColorSpace,W.batching=H.batching,W.batchingColor=H.batchingColor,W.instancing=H.instancing,W.instancingColor=H.instancingColor,W.instancingMorph=H.instancingMorph,W.skinning=H.skinning,W.morphTargets=H.morphTargets,W.morphNormals=H.morphNormals,W.morphColors=H.morphColors,W.morphTargetsCount=H.morphTargetsCount,W.numClippingPlanes=H.numClippingPlanes,W.numIntersection=H.numClipIntersection,W.vertexAlphas=H.vertexAlphas,W.vertexTangents=H.vertexTangents,W.toneMapping=H.toneMapping}function jp(M,H,W,k,G){H.isScene!==!0&&(H=he),Yt.resetTextureUnits();let xt=H.fog,Ct=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?H.environment:null,pt=et===null?C.outputColorSpace:et.isXRRenderTarget===!0?et.texture.colorSpace:le.workingColorSpace,Et=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Ht=A.get(k.envMap||Ct,Et),Kt=k.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,de=!!W.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),It=!!W.morphAttributes.position,pe=!!W.morphAttributes.normal,Be=!!W.morphAttributes.color,Pe=ri;k.toneMapped&&(et===null||et.isXRRenderTarget===!0)&&(Pe=C.toneMapping);let we=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,pn=we!==void 0?we.length:0,Dt=Vt.get(k),En=E.state.lights;if(lt===!0&&(At===!0||M!==Y)){let Le=M===Y&&k.id===j;Z.setState(k,M,Le)}let ve=!1,tr=!1;k.version===Dt.__version?Dt.needsLights&&Dt.lightsStateVersion!==En.state.version||G.isBatchedMesh&&Dt.batching===!1||!G.isBatchedMesh&&Dt.batching===!0||G.isBatchedMesh&&Dt.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&Dt.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&Dt.instancing===!1||!G.isInstancedMesh&&Dt.instancing===!0||G.isSkinnedMesh&&Dt.skinning===!1||!G.isSkinnedMesh&&Dt.skinning===!0||G.isInstancedMesh&&Dt.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Dt.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Dt.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Dt.instancingMorph===!1&&G.morphTexture!==null||Dt.envMap!==Ht||k.fog===!0&&Dt.fog!==xt||Dt.numClippingPlanes!==void 0&&(Dt.numClippingPlanes!==Z.numPlanes||Dt.numIntersection!==Z.numIntersection)||Dt.vertexAlphas!==Kt||Dt.vertexTangents!==de||Dt.morphTargets!==It||Dt.morphNormals!==pe||Dt.morphColors!==Be||Dt.morphTargetsCount!==pn||Dt.numLightProbeGrids!==Oh(E.state.lightProbeGridArray)?ve=!0:(Dt.outputColorSpace!==pt||Dt.toneMapping!==Pe)&&(tr=!0):(ve=!0,Dt.__version=k.version);let mn=Dt.currentProgram;(ve===!0||tr===!0)&&(mn=tr===!0?Vp(k,H,G,pt,Pe):Es(k,H,G),R&&k.isNodeMaterial&&R.onUpdateProgram(k,mn,Dt));let Ka=!1,Di=!1,er=!1,ge=mn.getUniforms(),an=Dt.uniforms;if(mt.useProgram(mn.program)&&(Ka=!0,Di=!0,er=!0),k.id!==j&&(j=k.id,Di=!0),Ka||Y!==M){mt.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),ge.setValue(U,"projectionMatrix",M.projectionMatrix),ge.setValue(U,"viewMatrix",M.matrixWorldInverse);let Qe=ge.map.cameraPosition;Qe!==void 0&&Qe.setValue(U,Qt.setFromMatrixPosition(M.matrixWorld)),Ee.logarithmicDepthBuffer&&ge.setValue(U,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&ge.setValue(U,"isOrthographic",M.isOrthographicCamera===!0),Y!==M&&(Y=M,Di=!0,er=!0)}if(Dt.needsLights&&(En.state.sunShadowMap.length>0&&ge.setValue(U,"sunShadowMap",En.state.sunShadowMap,Yt),En.state.directionalShadowMap.length>0&&ge.setValue(U,"directionalShadowMap",En.state.directionalShadowMap,Yt),En.state.spotShadowMap.length>0&&ge.setValue(U,"spotShadowMap",En.state.spotShadowMap,Yt),En.state.pointShadowMap.length>0&&ge.setValue(U,"pointShadowMap",En.state.pointShadowMap,Yt)),G.isSkinnedMesh){ge.setOptional(U,G,"bindMatrix"),ge.setOptional(U,G,"bindMatrixInverse");let Le=G.skeleton;Le&&(Le.boneTexture===null&&Le.computeBoneTexture(),ge.setValue(U,"boneTexture",Le.boneTexture,Yt))}G.isBatchedMesh&&(ge.setOptional(U,G,"batchingTexture"),ge.setValue(U,"batchingTexture",G._matricesTexture,Yt),ge.setOptional(U,G,"batchingIdTexture"),ge.setValue(U,"batchingIdTexture",G._indirectTexture,Yt),ge.setOptional(U,G,"batchingColorTexture"),G._colorsTexture!==null&&ge.setValue(U,"batchingColorTexture",G._colorsTexture,Yt));let Vn=W.morphAttributes;if((Vn.position!==void 0||Vn.normal!==void 0||Vn.color!==void 0)&&J.update(G,W,mn),(Di||Dt.receiveShadow!==G.receiveShadow)&&(Dt.receiveShadow=G.receiveShadow,ge.setValue(U,"receiveShadow",G.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&H.environment!==null&&(an.envMapIntensity.value=H.environmentIntensity),an.dfgLUT!==void 0&&(an.dfgLUT.value=cv()),Di){if(ge.setValue(U,"toneMappingExposure",C.toneMappingExposure),Dt.needsLights&&Wp(an,er),xt&&k.fog===!0&&ut.refreshFogUniforms(an,xt),ut.refreshMaterialUniforms(an,k,vt,kt,E.state.transmissionRenderTarget[M.id]),Dt.needsLights&&Dt.numLightProbeGrids>0){let Le=b,Qe=0;for(let li of E.state.lightProbeGridArray)li.texture!==null&&(Le.textures[Qe]=li.texture,Le.min[Qe]=li.boundingBox.min,Le.max[Qe]=li.boundingBox.max,Le.resolution[Qe]=li.resolution,Qe++);for(let li in Le)Le[li].length=Qe;an.probesSH.value=Le.textures,an.probesMin.value=Le.min,an.probesMax.value=Le.max,an.probesResolution.value=Le.resolution}cs.upload(U,Bh(Dt),an,Yt)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(cs.upload(U,Bh(Dt),an,Yt),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&ge.setValue(U,"center",G.center),ge.setValue(U,"modelViewMatrix",G.modelViewMatrix),ge.setValue(U,"normalMatrix",G.normalMatrix),ge.setValue(U,"modelMatrix",G.matrixWorld),k.uniformsGroups!==void 0){let Le=k.uniformsGroups;for(let Qe=0,li=Le.length;Qe<li;Qe++){let Gh=Le[Qe];Ot.update(Gh,mn),Ot.bind(Gh,mn)}}return mn}function Wp(M,H){M.ambientLightColor.needsUpdate=H,M.lightProbe.needsUpdate=H,M.sunLights.needsUpdate=H,M.sunLightShadows.needsUpdate=H,M.directionalLights.needsUpdate=H,M.directionalLightShadows.needsUpdate=H,M.pointLights.needsUpdate=H,M.pointLightShadows.needsUpdate=H,M.spotLights.needsUpdate=H,M.spotLightShadows.needsUpdate=H,M.rectAreaLights.needsUpdate=H,M.hemisphereLights.needsUpdate=H}function Xp(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return et},this.setRenderTargetTextures=function(M,H,W){let k=Vt.get(M);k.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Vt.get(M.texture).__webglTexture=H,Vt.get(M.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:W,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,H){let W=Vt.get(M);W.__webglFramebuffer=H,W.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(M,H=0,W=0){et=M,V=H,O=W;let k=null,G=!1,xt=!1;if(M){let pt=Vt.get(M);if(pt.__useDefaultFramebuffer!==void 0){mt.bindFramebuffer(U.FRAMEBUFFER,pt.__webglFramebuffer),K.copy(M.viewport),Tt.copy(M.scissor),Ut=M.scissorTest,mt.viewport(K),mt.scissor(Tt),mt.setScissorTest(Ut),j=-1;return}else if(pt.__webglFramebuffer===void 0)Yt.setupRenderTarget(M);else if(pt.__hasExternalTextures)Yt.rebindTextures(M,Vt.get(M.texture).__webglTexture,Vt.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let Kt=M.depthTexture;if(pt.__boundDepthTexture!==Kt){if(Kt!==null&&Vt.has(Kt)&&(M.width!==Kt.image.width||M.height!==Kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Yt.setupDepthRenderbuffer(M)}}let Et=M.texture;(Et.isData3DTexture||Et.isDataArrayTexture||Et.isCompressedArrayTexture)&&(xt=!0);let Ht=Vt.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Ht[H])?k=Ht[H][W]:k=Ht[H],G=!0):M.samples>0&&Yt.useMultisampledRTT(M)===!1?k=Vt.get(M).__webglMultisampledFramebuffer:Array.isArray(Ht)?k=Ht[W]:k=Ht,K.copy(M.viewport),Tt.copy(M.scissor),Ut=M.scissorTest}else K.copy(Xt).multiplyScalar(vt).floor(),Tt.copy(ae).multiplyScalar(vt).floor(),Ut=ce;if(W!==0&&(k=F),mt.bindFramebuffer(U.FRAMEBUFFER,k)&&mt.drawBuffers(M,k),mt.viewport(K),mt.scissor(Tt),mt.setScissorTest(Ut),G){let pt=Vt.get(M.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+H,pt.__webglTexture,W)}else if(xt){let pt=H;for(let Et=0;Et<M.textures.length;Et++){let Ht=Vt.get(M.textures[Et]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+Et,Ht.__webglTexture,W,pt)}}else if(M!==null&&W!==0){let pt=Vt.get(M.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,pt.__webglTexture,W)}j=-1};function zh(M){let H=Vt.get(M);return(H.__readFormat!==M.format||H.__readType!==M.type)&&(H.__readFormat=M.format,H.__readType=M.type,H.__formatReadable=Ee.textureFormatReadable(M.format),H.__typeReadable=Ee.textureTypeReadable(M.type)),H}this.readRenderTargetPixels=function(M,H,W,k,G,xt,Ct,pt=0){if(!(M&&M.isWebGLRenderTarget)){qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Et=Vt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ct!==void 0&&(Et=Et[Ct],Array.isArray(Et)&&(Et=Et[0])),Et){mt.bindFramebuffer(U.FRAMEBUFFER,Et);try{let Ht=M.textures[pt],Kt=Ht.format,de=Ht.type;M.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+pt);let It=zh(Ht);if(It.__formatReadable===!1){qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(It.__typeReadable===!1){qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=M.width-k&&W>=0&&W<=M.height-G&&U.readPixels(H,W,k,G,st.convert(Kt),st.convert(de),xt)}finally{let Ht=et!==null?Vt.get(et).__webglFramebuffer:null;mt.bindFramebuffer(U.FRAMEBUFFER,Ht)}}},this.readRenderTargetPixelsAsync=async function(M,H,W,k,G,xt,Ct,pt=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Et=Vt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ct!==void 0&&(Et=Et[Ct],Array.isArray(Et)&&(Et=Et[0])),Et)if(H>=0&&H<=M.width-k&&W>=0&&W<=M.height-G){mt.bindFramebuffer(U.FRAMEBUFFER,Et);let Ht=M.textures[pt],Kt=Ht.format,de=Ht.type;M.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+pt);let It=zh(Ht);if(It.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(It.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let pe=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,pe),U.bufferData(U.PIXEL_PACK_BUFFER,xt.byteLength,U.STREAM_READ),U.readPixels(H,W,k,G,st.convert(Kt),st.convert(de),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);let Be=et!==null?Vt.get(et).__webglFramebuffer:null;mt.bindFramebuffer(U.FRAMEBUFFER,Be);let Pe=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Sd(U,Pe,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,pe),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,xt),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(pe),U.deleteSync(Pe),xt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,H=null,W=0){let k=Math.pow(2,-W),G=Math.floor(M.image.width*k),xt=Math.floor(M.image.height*k),Ct=H!==null?H.x:0,pt=H!==null?H.y:0;Yt.setTexture2D(M,0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,Ct,pt,G,xt),mt.unbindTexture()},this.copyTextureToTexture=function(M,H,W=null,k=null,G=0,xt=0){let Ct,pt,Et,Ht,Kt,de,It,pe,Be,Pe=M.isCompressedTexture?M.mipmaps[xt]:M.image;if(W!==null)Ct=W.max.x-W.min.x,pt=W.max.y-W.min.y,Et=W.isBox3?W.max.z-W.min.z:1,Ht=W.min.x,Kt=W.min.y,de=W.isBox3?W.min.z:0;else{let ge=Math.pow(2,-G);Ct=Math.floor(Pe.width*ge),pt=Math.floor(Pe.height*ge),M.isDataArrayTexture?Et=Pe.depth:M.isData3DTexture?Et=Math.floor(Pe.depth*ge):Et=1,Ht=0,Kt=0,de=0}k!==null?(It=k.x,pe=k.y,Be=k.z):(It=0,pe=0,Be=0);let we=st.convert(H.format),pn=st.convert(H.type),Dt;H.isData3DTexture?(Yt.setTexture3D(H,0),Dt=U.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(Yt.setTexture2DArray(H,0),Dt=U.TEXTURE_2D_ARRAY):(Yt.setTexture2D(H,0),Dt=U.TEXTURE_2D),mt.activeTexture(U.TEXTURE0),mt.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,H.flipY),mt.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),mt.pixelStorei(U.UNPACK_ALIGNMENT,H.unpackAlignment);let En=mt.getParameter(U.UNPACK_ROW_LENGTH),ve=mt.getParameter(U.UNPACK_IMAGE_HEIGHT),tr=mt.getParameter(U.UNPACK_SKIP_PIXELS),mn=mt.getParameter(U.UNPACK_SKIP_ROWS),Ka=mt.getParameter(U.UNPACK_SKIP_IMAGES);mt.pixelStorei(U.UNPACK_ROW_LENGTH,Pe.width),mt.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Pe.height),mt.pixelStorei(U.UNPACK_SKIP_PIXELS,Ht),mt.pixelStorei(U.UNPACK_SKIP_ROWS,Kt),mt.pixelStorei(U.UNPACK_SKIP_IMAGES,de);let Di=M.isDataArrayTexture||M.isData3DTexture,er=H.isDataArrayTexture||H.isData3DTexture;if(M.isDepthTexture){let ge=Vt.get(M),an=Vt.get(H),Vn=Vt.get(ge.__renderTarget),Le=Vt.get(an.__renderTarget);mt.bindFramebuffer(U.READ_FRAMEBUFFER,Vn.__webglFramebuffer),mt.bindFramebuffer(U.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let Qe=0;Qe<Et;Qe++)Di&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Vt.get(M).__webglTexture,G,de+Qe),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Vt.get(H).__webglTexture,xt,Be+Qe)),U.blitFramebuffer(Ht,Kt,Ht+Ct,Kt+pt,It,pe,It+Ct,pe+pt,U.DEPTH_BUFFER_BIT,U.NEAREST);mt.bindFramebuffer(U.READ_FRAMEBUFFER,null),mt.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(G!==0||M.isRenderTargetTexture||Vt.has(M)){let ge=Vt.get(M),an=Vt.get(H);mt.bindFramebuffer(U.READ_FRAMEBUFFER,P),mt.bindFramebuffer(U.DRAW_FRAMEBUFFER,B);for(let Vn=0;Vn<Et;Vn++)Di?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,ge.__webglTexture,G,de+Vn):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,ge.__webglTexture,G),er?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,an.__webglTexture,xt,Be+Vn):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,an.__webglTexture,xt),G!==0?U.blitFramebuffer(Ht,Kt,Ht+Ct,Kt+pt,It,pe,It+Ct,pe+pt,U.COLOR_BUFFER_BIT,U.NEAREST):er?U.copyTexSubImage3D(Dt,xt,It,pe,Be+Vn,Ht,Kt,Ct,pt):U.copyTexSubImage2D(Dt,xt,It,pe,Ht,Kt,Ct,pt);mt.bindFramebuffer(U.READ_FRAMEBUFFER,null),mt.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else er?M.isDataTexture||M.isData3DTexture?U.texSubImage3D(Dt,xt,It,pe,Be,Ct,pt,Et,we,pn,Pe.data):H.isCompressedArrayTexture?U.compressedTexSubImage3D(Dt,xt,It,pe,Be,Ct,pt,Et,we,Pe.data):U.texSubImage3D(Dt,xt,It,pe,Be,Ct,pt,Et,we,pn,Pe):M.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,xt,It,pe,Ct,pt,we,pn,Pe.data):M.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,xt,It,pe,Pe.width,Pe.height,we,Pe.data):U.texSubImage2D(U.TEXTURE_2D,xt,It,pe,Ct,pt,we,pn,Pe);mt.pixelStorei(U.UNPACK_ROW_LENGTH,En),mt.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ve),mt.pixelStorei(U.UNPACK_SKIP_PIXELS,tr),mt.pixelStorei(U.UNPACK_SKIP_ROWS,mn),mt.pixelStorei(U.UNPACK_SKIP_IMAGES,Ka),xt===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0&&U.generateMipmap(Dt),mt.unbindTexture()},this.initRenderTarget=function(M){Vt.get(M).__webglFramebuffer===void 0&&Yt.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Yt.setTextureCube(M,0):M.isData3DTexture?Yt.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Yt.setTexture2DArray(M,0):Yt.setTexture2D(M,0),mt.unbindTexture()},this.resetState=function(){V=0,O=0,et=null,mt.reset(),ct.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=le._getDrawingBufferColorSpace(t),e.unpackColorSpace=le._getUnpackColorSpace()}};var fs={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Fn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},fv=new cr(-1,1,1,-1,0,1),lh=class extends Ae{constructor(){super(),this.setAttribute("position",new ye([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ye([0,2,0,0,2,0],2))}},dv=new lh,$i=class{constructor(t){this._mesh=new Zt(dv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,fv)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var ds=class extends Fn{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof Ne?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ai.clone(t.uniforms),this.material=new Ne({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new $i(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var za=class extends Fn{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let r=t.getContext(),s=t.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),s.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),s.buffers.stencil.setClear(o),s.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(r.EQUAL,1,4294967295),s.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),s.buffers.stencil.setLocked(!0)}},cu=class extends Fn{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var hu=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new nt);this._width=n.width,this._height=n.height,e=new je(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:un}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ds(fs),this.copyPass.material.blending=Mi,this.timer=new Ma}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let r=0,s=this.passes.length;r<s;r++){let a=this.passes[r];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}za!==void 0&&(a instanceof za?n=!0:a instanceof cu&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new nt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(n,r)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var fu=class extends Fn{constructor(t,e,n=null,r=null,s=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new zt}render(t,e,n){let r=t.autoClear;t.autoClear=!1;let s,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(s=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=r}};var hp={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new zt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var ps=class i extends Fn{constructor(t,e=1,n,r){super(),this.strength=e,this.radius=n,this.threshold=r,this.resolution=t!==void 0?new nt(t.x,t.y):new nt(256,256),this.clearColor=new zt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new je(s,a,{type:un,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let c=0;c<this.nMips;c++){let f=new je(s,a,{type:un,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+c,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let h=new je(s,a,{type:un,depthBuffer:!1});h.texture.name="UnrealBloomPass.v"+c,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),s=Math.round(s/2),a=Math.round(a/2)}let o=hp;this.highPassUniforms=Ai.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ne({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let c=0;c<this.nMips;c++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[c])),this.separableBlurMaterials[c].uniforms.invSize.value=new nt(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ai.clone(fs.uniforms),this.blendMaterial=new Ne({uniforms:this.copyUniforms,vertexShader:fs.vertexShader,fragmentShader:fs.fragmentShader,premultipliedAlpha:!0,blending:Fe,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new zt,this._oldClearAlpha=1,this._basic=new vn,this._fsQuad=new $i(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),r=Math.round(e/2);this.renderTargetBright.setSize(n,r);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(n,r),this.renderTargetsVertical[s].setSize(n,r),this.separableBlurMaterials[s].uniforms.invSize.value=new nt(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,e,n,r,s){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),s&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=a}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let a=0;a<t;a++)e.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let r=[],s=[];for(let a=1;a<t;a+=2){let o=e[a],l=a+1<t?e[a+1]:0,u=o+l;r.push((a*o+(a+1)*l)/u),s.push(u)}return new Ne({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new nt(.5,.5)},direction:{value:new nt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:r},gaussianWeights:{value:s}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new Ne({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};ps.BlurDirectionX=new nt(1,0);ps.BlurDirectionY=new nt(0,1);var Ga={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var du=class extends Fn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ai.clone(Ga.uniforms),this.material=new is({name:Ga.name,uniforms:this.uniforms,vertexShader:Ga.vertexShader,fragmentShader:Ga.fragmentShader}),this._fsQuad=new $i(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},le.getTransfer(this._outputColorSpace)===_e&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Ta?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ea?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===wa?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===fr?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Pa?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Ra?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Aa&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};function uh(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),r=new Set(Object.keys(i[0].morphAttributes)),s={},a={},o=i[0].morphTargetsRelative,l=new Ae;l.morphTargetsRelative=o;let u=0;for(let c=0;c<i.length;++c){let f=i[c],h=0,d=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in f.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;s[p]===void 0&&(s[p]=[]),s[p].push(f.attributes[p]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in f.morphAttributes){if(!r.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(f.morphAttributes[p]),d++}if(d!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=f.index.count;else if(f.attributes.position!==void 0)p=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+c+". The geometry must have either an index or a position attribute"),null;l.addGroup(u,p,c),u+=p}}if(e){let c=0,f=[];for(let h=0;h<i.length;++h){let d=i[h].index;for(let p=0;p<d.count;++p)f.push(d.getX(p)+c);c+=i[h].attributes.position.count}l.setIndex(f)}for(let c in s){let f=fp(s[c]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+c+" attribute."),null;l.setAttribute(c,f)}for(let c in a){let f=a[c][0].length;if(f!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[c]=[];for(let h=0;h<f;++h){let d=[];for(let x=0;x<a[c].length;++x)d.push(a[c][x][h]);let p=fp(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+c+" morphAttribute."),null;l.morphAttributes[c].push(p)}}}return l}function fp(i){let t,e,n,r=-1,s=0;for(let u=0;u<i.length;++u){let c=i[u];if(t===void 0&&(t=c.array.constructor),t!==c.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=c.itemSize),e!==c.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=c.normalized),n!==c.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=c.gpuType),r!==c.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=c.count*e}let a=new t(s),o=new Ve(a,e,n),l=0;for(let u=0;u<i.length;++u){let c=i[u];if(c.isInterleavedBufferAttribute){let f=l/e;for(let h=0,d=c.count;h<d;h++)for(let p=0;p<e;p++){let x=c.getComponent(h,p);o.setComponent(h+f,p,x)}}else a.set(c.array,l);l+=c.count*e}return r!==void 0&&(o.gpuType=r),o}var dp=[{skyTop:329754,skyMid:1317956,skyLow:3814240,fog:1053742,wall:3028824,trim:10467583,far:[1053738,1317174,1646144],moon:1,rain:0,gears:0,hemiSky:6320304,hemiGround:1182744,ambient:.55},{skyTop:197899,skyMid:857124,skyLow:2240586,fog:725278,wall:1975862,trim:9425151,far:[988450,1317675,1712692],moon:0,rain:1,gears:0,hemiSky:5927056,hemiGround:658450,ambient:.5},{skyTop:656400,skyMid:2755876,skyLow:5906992,fog:1837592,wall:2891562,trim:16757898,far:[1969180,2625570,3413034],moon:0,rain:0,gears:1,hemiSky:8409194,hemiGround:1312784,ambient:.55}],ch={ember:{lit:16757575,litCore:16773312,unlit:6126520,fragile:8380671,shade:9059583,rope:16760944,beacon:16774872},contrast:{lit:16764928,litCore:16777215,unlit:11585791,fragile:58879,shade:16722644,rope:16769120,beacon:16777215}};function ms(i,t,e,n=!0){let r=document.createElement("canvas");r.width=i,r.height=t,e(r.getContext("2d"),i,t);let s=new ia(r);return n&&(s.colorSpace=_n),s.anisotropy=4,s}function mp(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}var pv=()=>ms(128,128,(i,t,e)=>{let n=i.createRadialGradient(t/2,e/2,0,t/2,e/2,t/2);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.2,"rgba(255,255,255,0.55)"),n.addColorStop(.5,"rgba(255,255,255,0.12)"),n.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=n,i.fillRect(0,0,t,e)}),mv=()=>ms(64,128,(i,t,e)=>{let n=i.createRadialGradient(t/2,e*.68,2,t/2,e*.6,e*.5);n.addColorStop(0,"rgba(255,255,235,1)"),n.addColorStop(.25,"rgba(255,210,120,0.95)"),n.addColorStop(.6,"rgba(255,120,40,0.5)"),n.addColorStop(1,"rgba(255,60,20,0)"),i.fillStyle=n,i.beginPath(),i.moveTo(t/2,4),i.bezierCurveTo(t*.95,e*.45,t*.95,e*.95,t/2,e-4),i.bezierCurveTo(t*.05,e*.95,t*.05,e*.45,t/2,4),i.fill()}),gv=()=>ms(128,128,(i,t,e)=>{i.strokeStyle="rgba(255,255,255,1)",i.lineWidth=7,i.beginPath(),i.arc(t/2,e/2,t/2-8,0,Math.PI*2),i.stroke(),i.lineWidth=3,i.globalAlpha=.5,i.beginPath(),i.arc(t/2,e/2,t/2-18,0,Math.PI*2),i.stroke()});function pp(i){let t=mp(i),e=ms(256,256,(r,s,a)=>{r.fillStyle="#8a8fa0",r.fillRect(0,0,s,a);for(let o=0;o<1400;o++){let l=120+t()*40|0;r.fillStyle=`rgba(${l},${l},${l+8},0.25)`,r.fillRect(t()*s,t()*a,2+t()*6,1+t()*2)}r.fillStyle="rgba(40,40,60,0.35)";for(let o=0;o<a;o+=64)r.fillRect(0,o,s,4);for(let o=0;o<4;o++)for(let l=0;l<4;l++)r.fillStyle="rgba(25,25,40,0.9)",r.fillRect(l*64+18,o*64+18,28,34)}),n=ms(256,256,(r,s,a)=>{r.fillStyle="#000",r.fillRect(0,0,s,a);for(let o=0;o<4;o++)for(let l=0;l<4;l++){if(t()<.45)continue;let c=t()<.7?`rgb(255,${170+t()*50|0},${80+t()*50|0})`:`rgb(${150+t()*60|0},${190+t()*40|0},255)`;r.fillStyle=c,r.fillRect(l*64+20,o*64+20,24,30),r.fillStyle="rgba(0,0,0,0.35)",r.fillRect(l*64+31,o*64+20,2,30)}});for(let r of[e,n])r.wrapS=r.wrapT=jr;return{wall:e,win:n}}function pu(i,t,e){let n=new Rn(i,t,e),r=n.attributes.uv,s=[[e,t],[e,t],[i,e],[i,e],[i,t],[i,t]];for(let a=0;a<6;a++)for(let o=0;o<4;o++){let l=a*4+o;r.setXY(l,r.getX(l)*s[a][0]/4,r.getY(l)*s[a][1]/4)}return n}var mu=24;function hh(i,t,e,n=!0){let r=new In({color:i,map:t.wall,emissiveMap:t.win,emissive:16777215,emissiveIntensity:1.2,roughness:.92,metalness:.05});return r.customProgramCacheKey=()=>n?"city-near":"city-far",r.onBeforeCompile=s=>{s.uniforms.uLit=e.uLit,s.uniforms.uCity=e.uCity,s.uniforms.uWave=e.uWave,s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWorldP;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vWorldP = (modelMatrix * vec4(transformed, 1.0)).xyz;`),s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWorldP;
uniform vec3 uLit[${mu}];
uniform float uCity;
uniform vec3 uWave;`).replace("#include <emissivemap_fragment>",`
        vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
        float k = 0.05 + uCity;
        for (int i = 0; i < ${mu}; i++) {
          vec3 l = uLit[i];
          float d = distance(vWorldP.xy, l.xy);
          k += ${n?"l.z":"0.0"} * smoothstep(10.0, 2.5, d);
        }
        if (uWave.z > 0.0) k += smoothstep(uWave.z, uWave.z - 10.0, distance(vWorldP.xy, uWave.xy)) * 1.2;
        // Fade facades out with depth below the street so the abyss reads as dark.
        k *= smoothstep(-26.0, -6.0, vWorldP.y - uWave.y * 0.0);
        totalEmissiveRadiance *= emissiveColor.rgb * min(k, 1.4);
      `)},r}var gu=class{constructor(t,e,n){this.n=t,this.pos=new Float32Array(t*3),this.col=new Float32Array(t*4),this.size=new Float32Array(t),this.vel=new Float32Array(t*3),this.life=new Float32Array(t),this.max=new Float32Array(t),this.base=new Float32Array(t*4),this.drag=new Float32Array(t),this.grav=new Float32Array(t),this.s0=new Float32Array(t),this.cursor=0;let r=new Ae;r.setAttribute("position",new Ve(this.pos,3).setUsage(mr)),r.setAttribute("col",new Ve(this.col,4).setUsage(mr)),r.setAttribute("size",new Ve(this.size,1).setUsage(mr));let s=new Ne({uniforms:{uScale:n},vertexShader:`attribute vec4 col; attribute float size; varying vec4 vCol; uniform float uScale;
        void main(){ vCol = col; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * uScale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`,fragmentShader:e?`varying vec4 vCol; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c);
           float a = smoothstep(0.5, 0.0, d); a *= a; gl_FragColor = vec4(vCol.rgb * a * vCol.a, 1.0); }`:`varying vec4 vCol; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c);
           float a = smoothstep(0.5, 0.15, d); gl_FragColor = vec4(vCol.rgb, a * vCol.a); }`,transparent:!0,depthWrite:!1,blending:e?Fe:Xi});this.points=new ea(r,s),this.points.frustumCulled=!1,this.points.renderOrder=e?5:4}emit(t,e,n,r,s,a,o,l,u,c,f,h=1,d=1,p=0){let x=this.cursor;this.cursor=(this.cursor+1)%this.n,this.pos[x*3]=t,this.pos[x*3+1]=e,this.pos[x*3+2]=n,this.vel[x*3]=r,this.vel[x*3+1]=s,this.vel[x*3+2]=a,this.life[x]=o,this.max[x]=o,this.s0[x]=l,this.base[x*4]=u,this.base[x*4+1]=c,this.base[x*4+2]=f,this.base[x*4+3]=h,this.drag[x]=d,this.grav[x]=p}update(t){for(let n=0;n<this.n;n++){if(this.life[n]<=0){this.size[n]=0;continue}this.life[n]-=t;let r=Math.max(0,this.life[n]/this.max[n]),s=Math.exp(-this.drag[n]*t);this.vel[n*3]*=s,this.vel[n*3+1]=this.vel[n*3+1]*s-this.grav[n]*t,this.vel[n*3+2]*=s,this.pos[n*3]+=this.vel[n*3]*t,this.pos[n*3+1]+=this.vel[n*3+1]*t,this.pos[n*3+2]+=this.vel[n*3+2]*t,this.size[n]=this.s0[n]*(.4+.6*r),this.col[n*4]=this.base[n*4],this.col[n*4+1]=this.base[n*4+1],this.col[n*4+2]=this.base[n*4+2],this.col[n*4+3]=this.base[n*4+3]*Math.min(1,r*1.6)}let e=this.points.geometry;e.attributes.position.needsUpdate=!0,e.attributes.col.needsUpdate=!0,e.attributes.size.needsUpdate=!0}clear(){this.life.fill(0),this.size.fill(0)}},xv={uniforms:{tDiffuse:{value:null},uTime:{value:0},uFlash:{value:0},uVig:{value:1},uGrain:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float uTime, uFlash, uVig, uGrain; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 q = vUv - 0.5; float v = smoothstep(0.95, 0.25, length(q * vec2(1.1, 1.0)));
      c.rgb *= mix(1.0, 0.35 + 0.65 * v, uVig);
      c.rgb += (h(vUv * 900.0 + uTime) - 0.5) * 0.014 * uGrain;
      c.rgb = mix(c.rgb, vec3(0.85, 0.9, 1.0), uFlash);
      gl_FragColor = c; }`},xu=class{constructor(t,e){this.canvas=t,this.settings=e,this.renderer=new ou({canvas:t,antialias:!0,powerPreference:"high-performance"}),this.renderer.toneMapping=fr,this.renderer.toneMappingExposure=1.05,this.renderer.outputColorSpace=_n,this.scene=new Zs,this.camera=new yn(42,16/9,.5,400),this.camera.position.set(0,2,30),this.camPos=new D(0,2,30),this.camLook=new nt(0,2),this.shakeAmt=0,this.kick=new nt,this.time=0,this.flash=0,this.pal=ch.ember,this.uScale={value:400},this.cityU={uLit:{value:Array.from({length:mu},()=>new D(0,0,0))},uCity:{value:0},uWave:{value:new D(0,0,0)}},this.tex={glow:pv(),flame:mv(),ring:gv()},this.facade=pp(7),this.facadeFar=pp(99),this.glow=new gu(2600,!0,this.uScale),this.smoke=new gu(900,!1,this.uScale),this.scene.add(this.glow.points,this.smoke.points),this.hemi=new _a(6320304,1182744,.9),this.scene.add(this.hemi),this.moonLight=new ba(10465535,.6),this.moonLight.position.set(-20,30,25),this.scene.add(this.moonLight),this.lights=[];for(let n=0;n<5;n++){let r=new ss(16752704,0,16,1.6);this.scene.add(r),this.lights.push(r)}this.playerLight=new ss(16756832,30,12,1.5),this.scene.add(this.playerLight),this.buildSky(),this.buildPlayer(),this.buildRope(),this.buildRain(),this.level=new ln,this.scene.add(this.level),this.composer=new hu(this.renderer),this.composer.addPass(new fu(this.scene,this.camera)),this.bloom=new ps(new nt(512,512),.85,.55,.72),this.composer.addPass(this.bloom),this.post=new ds(xv),this.composer.addPass(this.post),this.composer.addPass(new du),this.resize()}setPalette(t){this.pal=ch[t]||ch.ember}resize(){let t=window.innerWidth,e=window.innerHeight,n=this.settings.quality,r=Math.min(window.devicePixelRatio||1,n==="high"?1.5:n==="medium"?1:.75);this.renderer.setPixelRatio(r),this.renderer.setSize(t,e,!1),this.composer.setPixelRatio(r),this.composer.setSize(t,e),this.bloom.resolution.set(t*r*.5,e*r*.5),this.camera.aspect=t/e;let s=Math.max(18,30/this.camera.aspect);this.camDist=s/2/Math.tan(Yi.degToRad(this.camera.fov/2)),this.camera.updateProjectionMatrix(),this.uScale.value=e*r/2/Math.tan(Yi.degToRad(this.camera.fov/2)),this.w=t,this.h=e}buildSky(){let t=new zn(2,2);this.skyMat=new Ne({uniforms:{uTop:{value:new zt},uMid:{value:new zt},uLow:{value:new zt},uTime:{value:0},uStars:{value:1},uCity:{value:0},uOff:{value:new nt},uAspect:{value:1.7},uMoon:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }",fragmentShader:`uniform vec3 uTop, uMid, uLow; uniform float uTime, uStars, uCity, uAspect, uMoon; uniform vec2 uOff; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          vec2 p = vec2(vUv.x * uAspect, vUv.y) + uOff;
          float y = clamp(vUv.y + uOff.y * 0.6, -0.5, 1.5);
          vec3 c = mix(uLow, uMid, smoothstep(0.05, 0.55, y)); c = mix(c, uTop, smoothstep(0.55, 1.1, y));
          c += vec3(0.9, 0.55, 0.25) * uCity * 0.35 * smoothstep(0.6, 0.0, y);
          vec2 g = floor(p * 300.0); float s = h(g);
          float tw = 0.55 + 0.45 * sin(uTime * (1.0 + s * 3.0) + s * 40.0);
          vec2 f = fract(p * 300.0) - 0.5;
          c += vec3(0.8, 0.85, 1.0) * step(0.996, s) * tw * smoothstep(0.35, 0.9, y) * uStars * smoothstep(0.5, 0.1, length(f));
          // Moon.
          vec2 m = vec2(0.78 * uAspect, 0.78) + uOff * 0.5;
          vec2 q = vec2(vUv.x * uAspect, vUv.y) + uOff * 0.5 - m + uOff * 0.5 - uOff * 0.5;
          q = vec2(vUv.x * uAspect, vUv.y) - vec2(0.78 * uAspect, 0.76);
          float d = length(q);
          float disc = smoothstep(0.072, 0.068, d);
          float crater = 0.06 * smoothstep(0.03, 0.0, length(q - vec2(0.02, 0.015))) + 0.05 * smoothstep(0.02, 0.0, length(q + vec2(0.025, 0.02)));
          c = mix(c, vec3(0.96, 0.94, 0.88) - crater, disc * uMoon);
          c += vec3(0.55, 0.6, 0.8) * (0.35 * exp(-d * 9.0) + 0.12 * exp(-d * 3.0)) * uMoon;
          gl_FragColor = vec4(c, 1.0); }`,depthWrite:!1,depthTest:!1,fog:!1}),this.sky=new Zt(t,this.skyMat),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.scene.add(this.sky)}buildPlayer(){let t=new ln,e=new In({color:13481358,roughness:.7,emissive:3810320,emissiveIntensity:.25}),n=new Zt(new Cn(.2,.24,.52,18),e);n.position.y=-.05;let r=new Zt(new es(.07,10,8),e);r.position.set(.15,.08,.12),r.scale.set(1,1.6,1);let s=new vn({color:14688314,toneMapped:!1}),a=new Zt(new ns(.215,.075,8,24),s);a.rotation.x=Math.PI/2,a.position.y=.1;let o=new ln;o.position.set(-.2,.1,.06);let l=new Zt(new Rn(.34,.11,.04),s);l.position.x=-.17;let u=new Zt(new Rn(.26,.09,.04),s);this.scarfTip=new ln,this.scarfTip.position.x=-.3,u.position.set(-.13,0,0),this.scarfTip.add(u),o.add(l,this.scarfTip),this.scarfTail=o;let c=new vn({color:1708064}),f=new Zt(new es(.035,8,8),c),h=f.clone();f.position.set(.07,0,.2),h.position.set(-.05,0,.21),this.eyes=[f,h];let d=new Zt(new Cn(.015,.015,.1,6),c);d.position.y=.26;let p=new qe(new Xe({map:this.tex.flame,color:16777215,blending:Fe,depthWrite:!1,toneMapped:!1}));p.scale.set(.42,.75,1),p.position.y=.55;let x=new qe(new Xe({map:this.tex.glow,color:16751168,blending:Fe,depthWrite:!1,opacity:.55}));x.scale.set(3.4,3.4,1),x.position.y=.3,this.flame=p,this.halo=x;let g=new vn({color:16747050,side:rn,toneMapped:!1}),m=new Zt(n.geometry,g);m.position.copy(n.position),m.scale.set(1.2,1.1,1.2);let y=new Zt(a.geometry,new vn({color:2753800,side:rn}));y.rotation.copy(a.rotation),y.position.copy(a.position),y.scale.setScalar(1.1);let T=new qe(new Xe({map:this.tex.glow,color:16769720,blending:Fe,depthWrite:!1,toneMapped:!1,opacity:.5}));T.scale.set(1.2,1.2,1),T.position.set(0,.05,-.3),this.haloCore=T;let b=new ln;b.add(m,y,n,r,a,o,f,h,d),t.add(T,b,p,x),this.playerInner=b,this.player=t,t.scale.setScalar(1.8),this.playerLift=.2,x.scale.set(2.3,2.3,1),T.scale.set(.8,.8,1),this.scene.add(t);let w=new vn({color:12571903,transparent:!0,opacity:.28,depthWrite:!1});this.ghostG=new ln;let E=new Zt(new Cn(.2,.24,.52,14),w),_=new qe(new Xe({map:this.tex.flame,color:10469631,blending:Fe,depthWrite:!1,opacity:.6}));_.scale.set(.36,.6,1),_.position.y=.5,this.ghostG.add(E,_),this.ghostG.scale.setScalar(1.8),this.ghostG.visible=!1,this.scene.add(this.ghostG);let S=new Ae().setFromPoints([new D,new D]);this.ghostLine=new zi(S,new vi({color:10469631,transparent:!0,opacity:.35})),this.ghostLine.frustumCulled=!1,this.scene.add(this.ghostLine),this.targetRing=new qe(new Xe({map:this.tex.ring,color:16777215,blending:Fe,depthWrite:!1,transparent:!0})),this.targetRing.scale.set(1.6,1.6,1),this.scene.add(this.targetRing),this.beatRing=new qe(new Xe({map:this.tex.ring,color:16777215,blending:Fe,depthWrite:!1,transparent:!0,toneMapped:!1})),this.beatRing.visible=!1,this.scene.add(this.beatRing);let N=new Ae().setFromPoints([new D,new D(1,0,0)]);this.aimLine=new zi(N,new ga({color:16767392,dashSize:.25,gapSize:.25,transparent:!0,opacity:.35})),this.scene.add(this.aimLine),this.cursor=new qe(new Xe({map:this.tex.ring,color:16769200,blending:Fe,depthWrite:!1,transparent:!0,opacity:.6})),this.cursor.scale.set(.5,.5,1),this.scene.add(this.cursor)}buildRope(){this.ropeN=24;let e=new Ae;this.ropePos=new Float32Array(150);let n=[];for(let r=0;r<24;r++){let s=r*2;n.push(s,s+1,s+2,s+1,s+3,s+2)}e.setIndex(n),e.setAttribute("position",new Ve(this.ropePos,3).setUsage(mr)),this.rope=new Zt(e,new vn({color:16760944,side:Gn,toneMapped:!1,transparent:!0})),this.rope.frustumCulled=!1,this.rope.renderOrder=3,this.scene.add(this.rope),this.ropeShow=0}buildRain(){let e=new Float32Array(8400);this.rainSeed=new Float32Array(1400*3);for(let r=0;r<1400;r++)this.rainSeed[r*3]=Math.random(),this.rainSeed[r*3+1]=Math.random(),this.rainSeed[r*3+2]=Math.random();let n=new Ae;n.setAttribute("position",new Ve(e,3).setUsage(mr)),this.rain=new ta(n,new vi({color:9416920,transparent:!0,opacity:.35,depthWrite:!1})),this.rain.frustumCulled=!1,this.rain.visible=!1,this.scene.add(this.rain)}clearLevel(){this.level.traverse(t=>{t.geometry&&!t.userData.shared&&t.geometry.dispose()}),this.scene.remove(this.level),this.level=new ln,this.scene.add(this.level),this.glow.clear(),this.smoke.clear()}load(t,e){this.clearLevel();let n=dp[t.d]||dp[0];this.theme=n,this.L=t,this.scene.fog=new $s(n.fog,28,140),this.skyMat.uniforms.uTop.value.set(n.skyTop),this.skyMat.uniforms.uMid.value.set(n.skyMid),this.skyMat.uniforms.uLow.value.set(n.skyLow),this.skyMat.uniforms.uStars.value=n.rain?.15:1,this.hemi.color.set(n.hemiSky),this.hemi.groundColor.set(n.hemiGround),this.hemi.intensity=n.ambient,this.skyMat.uniforms.uMoon.value=n.moon?1:0,this.moonLight.intensity=n.moon?.7:.35,this.rain.visible=!!n.rain,this.cityU.uCity.value=0,this.cityU.uWave.value.set(0,0,0),this.skyMat.uniforms.uCity.value=0;let r=1/0,s=-1/0,a=1/0,o=-1/0;for(let y of e.solids)r=Math.min(r,y.x),s=Math.max(s,y.x+y.w),o=Math.max(o,y.y+y.h);for(let y of e.lanterns)r=Math.min(r,y.x),s=Math.max(s,y.x),o=Math.max(o,y.y),a=Math.min(a,y.y);this.bounds={minx:r,maxx:s,miny:a,maxy:o};let l=hh(n.wall,this.facade,this.cityU),u=new In({color:724244,emissive:n.trim,emissiveIntensity:1.5,roughness:.5}),c=new In({color:724244,emissive:n.trim,emissiveIntensity:1,roughness:.5}),f=new vn({color:n.trim,transparent:!0,opacity:.35,toneMapped:!1}),h=new vn({map:this.lipTex||(this.lipTex=ms(4,64,(y,T,b)=>{let w=y.createLinearGradient(0,b,0,0);w.addColorStop(0,"rgba(255,255,255,0.9)"),w.addColorStop(.35,"rgba(255,255,255,0.25)"),w.addColorStop(1,"rgba(255,255,255,0)"),y.fillStyle=w,y.fillRect(0,0,T,b)})),color:n.trim,transparent:!0,opacity:.32,blending:Fe,depthWrite:!1,toneMapped:!1}),d=new In({color:1316383,roughness:.8}),p=new In({color:1843248,roughness:1}),x=mp(t.id.charCodeAt(0)*31+t.id.charCodeAt(2));for(let y of e.solids){let b=new Zt(pu(y.w,y.h,5),[l,l,p,l,l,l]);b.position.set(y.x+y.w/2,y.y+y.h/2,-5/2+.9),this.level.add(b);let w=y.h<3,E=new Zt(new Rn(y.w+.12,w?.14:.2,w?.16:.2),w?c:u);if(E.position.set(y.x+y.w/2,y.y+y.h-.08,.9),this.level.add(E),!w){let _=new Zt(new zn(y.w+.4,.7),h);_.position.set(y.x+y.w/2,y.y+y.h+.33,.95),this.level.add(_)}for(let _ of[y.x,y.x+y.w]){let S=new Zt(new Rn(.06,y.h,.06),f);S.position.set(_,y.y+y.h/2,.92),this.level.add(S)}if(y.h<3){let _=E.clone();_.position.y=y.y+.03,this.level.add(_)}if(y.h>20&&y.w>4){let _=Math.floor(y.w/4);for(let S=0;S<_;S++){let N=x(),C=y.x+1+x()*(y.w-2),L=y.y+y.h;if(N<.45){let R=new Zt(new Rn(.6+x()*.6,.8+x()*1.4,.8),d);R.position.set(C,L+R.geometry.parameters.height/2,-2.2-x()*1.5),this.level.add(R)}else if(N<.7){let R=new Zt(new Cn(.7,.7,1.2,12),d);R.position.set(C,L+1.5,-3);let F=new Zt(new Rn(1.2,.9,.1),d);F.position.set(C,L+.45,-3),this.level.add(R,F)}else{let R=new Zt(new Cn(.03,.03,2.5+x()*2,4),d);R.position.set(C,L+1.5,-2.5),this.level.add(R)}}}}let g=new vi({color:658194,transparent:!0,opacity:.8}),m=e.solids.filter(y=>y.h>20).sort((y,T)=>y.x-T.x);for(let y=0;y<m.length-1;y++){let T=m[y],b=m[y+1],w=T.x+T.w-.3,E=T.y+T.h+1.8,_=b.x+.3,S=b.y+b.h+1.8,N=[];for(let C=0;C<=16;C++){let L=C/16;N.push(new D(w+(_-w)*L,E+(S-E)*L-Math.sin(L*Math.PI)*1.6,-3.5))}this.level.add(new zi(new Ae().setFromPoints(N),g))}this.buildBackground(n,x),this.skyTops=[],t.finale&&this.buildSkyline(n,x),this.buildLanterns(e),this.buildShades(e),this.buildWinds(e),this.buildDark(e),this.snapCamera(t.start[0],t.start[1])}buildBackground(t,e){let{minx:n,maxx:r}=this.bounds,s=[{z:-22,h:[2,14],col:t.far[2],step:5,ei:.55},{z:-48,h:[6,24],col:t.far[1],step:7,ei:.45},{z:-95,h:[10,38],col:t.far[0],step:10,ei:.4}];for(let o of s){let l=hh(o.col,this.facadeFar,this.cityU,!1),u=n-60+o.z*.6,c=r+60-o.z*.6,f=[];for(let x=u;x<c;x+=o.step*(.6+e()*.8)){let g=o.step*(.5+e()*.6),m=o.h[0]+e()*(o.h[1]-o.h[0]);f.push([x,g,m])}let h=-30+this.bounds.miny*.3,d=f.map(x=>{let g=pu(x[1],x[2]+30,6);return g.translate(x[0],h+(x[2]+30)/2,o.z+e()*4),g}),p=uh(d);d.forEach(x=>x.dispose()),l.emissiveIntensity=o.ei,this.level.add(new Zt(p,l))}let a=new Zt(new zn(this.bounds.maxx-this.bounds.minx+600,400),new vn({color:t.far[0]}));if(a.position.set((this.bounds.minx+this.bounds.maxx)/2,-30+this.bounds.miny*.3+36-200,-104),this.level.add(a),t.gears){let o=new In({color:5911590,metalness:.7,roughness:.45,emissive:2756104,emissiveIntensity:.4});this.gears=[];for(let l=0;l<9;l++){let u=3+e()*6,c=Math.round(u*3),f=new Qr;for(let x=0;x<=c*2;x++){let g=x/(c*2)*Math.PI*2,m=x%2?u:u*.86,y=g+Math.PI/(c*2)*.9;x===0?f.moveTo(Math.cos(g)*m,Math.sin(g)*m):f.lineTo(Math.cos(g)*m,Math.sin(g)*m),f.lineTo(Math.cos(y)*m,Math.sin(y)*m)}let h=new lr;h.absarc(0,0,u*.35,0,Math.PI*2,!0),f.holes.push(h);let d=new pa(f,{depth:.6,bevelEnabled:!1,curveSegments:6}),p=new Zt(d,o);p.position.set(this.bounds.minx+e()*(this.bounds.maxx-this.bounds.minx+20),this.bounds.miny+e()*(this.bounds.maxy-this.bounds.miny+20),-12-e()*16),p.userData.spin=(e()<.5?-1:1)*(.1+e()*.3)/u*3,this.level.add(p),this.gears.push(p)}}else this.gears=[]}buildSkyline(t,e){let{minx:n,maxx:r}=this.bounds,s=(n+r)/2,a=[{z:-34,top:[22,64],step:7,w:[3.5,7],col:t.far[2],ei:.6},{z:-70,top:[34,78],step:9,w:[5,9],col:t.far[1],ei:.5},{z:-125,top:[42,84],step:13,w:[7,12],col:t.far[0],ei:.45}];for(let o of a){let l=hh(o.col,this.facadeFar,this.cityU,!1);l.emissiveIntensity=o.ei;let u=[],c=70-o.z*1.3;for(let h=s-c;h<s+c;h+=o.step*(.6+e()*.7)){if(o.z>-40&&h>n-6&&h<r+6)continue;let d=o.w[0]+e()*(o.w[1]-o.w[0]),p=o.top[0]+e()*(o.top[1]-o.top[0]),x=pu(d,p+60,6);if(x.translate(h,p-(p+60)/2,o.z+e()*6),u.push(x),this.skyTops.push([h,p,o.z]),e()<.3){let g=pu(d*.35,6+e()*8,3);g.translate(h,p+g.parameters.height/2,o.z),u.push(g)}}let f=uh(u);u.forEach(h=>h.dispose()),this.level.add(new Zt(f,l))}}skyLantern(t=!1){let e=this.skyTops;if(!e||!e.length)return;let[n,r,s]=e[Math.floor(Math.random()*e.length)],a=t?1:.85+Math.random()*.3;this.glow.emit(n+(Math.random()-.5)*4,r+.5,s+2,(Math.random()-.5)*.6,1.6+Math.random()*1.6,0,7+Math.random()*3,(1.1+Math.random()*.8)*(s<-100?2.2:s<-60?1.6:1.1)*a,1,.62+Math.random()*.2,.28,.95,.05,-.05)}buildLanterns(t){this.lanternViews=[];let e=this.pal,n=new In({color:1776162,metalness:.6,roughness:.4}),r=new In({color:1381402,roughness:1});for(let s of t.lanterns){let a=new ln,o=s.type==="beacon",l=s.type==="fragile",u=o?1.9:1,c=new In({color:2240592,emissive:l?e.fragile:e.unlit,emissiveIntensity:.35,roughness:.2,metalness:.1,transparent:!0,opacity:.95}),f=l?new ma(.34*u,0):new Cn(.24*u,.3*u,.56*u,6),h=new Zt(f,c);l&&h.scale.set(.9,1.25,.9);let d=new Zt(new aa(.34*u,.24*u,6),n);d.position.y=.38*u;let p=new Zt(new Cn(.2*u,.24*u,.1*u,6),n);p.position.y=-.32*u;let x=new Zt(new ns(.1*u,.025*u,6,12),n);x.position.y=.56*u;let g=new qe(new Xe({map:this.tex.glow,color:e.litCore,blending:Fe,depthWrite:!1,toneMapped:!1,transparent:!0,opacity:0}));g.scale.set(1.1*u,1.1*u,1);let m=new qe(new Xe({map:this.tex.glow,color:o?e.beacon:e.lit,blending:Fe,depthWrite:!1,transparent:!0,opacity:.12}));m.scale.set(4*u,4*u,1);let y=new qe(new Xe({map:this.tex.ring,color:l?e.fragile:e.unlit,blending:Fe,depthWrite:!1,transparent:!0,opacity:.45}));if(y.scale.set(1.15*u,1.15*u,1),a.add(h,d,p,x,g,m,y),o){let T=new Zt(new Cn(.12,.2,3,8),n);T.position.y=-2.1,a.add(T)}else{let T=new Zt(new Cn(.02,.02,1.4,4),r);T.position.y=1.3,a.add(T)}a.position.set(s.x,s.y,0),this.level.add(a),this.lanternViews.push({g:a,body:h,glass:c,core:g,halo:m,hint:y,lit:0,pulse:0,fragile:l,beacon:o,s:u})}}buildShades(t){this.shadeViews=[];for(let e of t.shades){let n=new ln,r=new qe(new Xe({map:this.tex.glow,color:0,transparent:!0,opacity:.95,depthWrite:!1}));r.scale.set(e.r*3.2,e.r*3.2,1);let s=new qe(new Xe({map:this.tex.ring,color:this.pal.shade,blending:Fe,transparent:!0,opacity:.7,depthWrite:!1}));s.scale.set(e.r*2.3,e.r*2.3,1);let a=new Xe({map:this.tex.glow,color:16734858,blending:Fe,depthWrite:!1,toneMapped:!1}),o=new qe(a),l=new qe(a);o.scale.set(.42,.42,1),l.scale.set(.42,.42,1),o.position.set(-.22,.12,.1),l.position.set(.22,.12,.1),n.add(r,s,o,l),n.position.set(e.x,e.y,.2),this.level.add(n),this.shadeViews.push({g:n,rim:s,e1:o,e2:l})}}buildWinds(t){this.windViews=t.winds.map(e=>{let n=Math.hypot(e.fx,e.fy)||1,r=new Ne({uniforms:{uTime:{value:0},uDir:{value:new nt(e.fx/n,e.fy/n)},uSize:{value:new nt(e.w,e.h)},uMove:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform float uTime, uMove; uniform vec2 uDir, uSize; varying vec2 vUv;
          float h(float n){ return fract(sin(n) * 43758.5453); }
          void main(){
            vec2 p = vUv * uSize;
            vec2 n = vec2(-uDir.y, uDir.x);
            float along = dot(p, uDir) - uTime * 7.0 * uMove;
            float across = dot(p, n);
            float lane = floor(across / 1.1);
            float off = h(lane * 7.13) * 10.0;
            float spd = 0.7 + h(lane * 3.1) * 0.6;
            float streak = smoothstep(0.12, 0.0, abs(fract(across / 1.1) - 0.5));
            float ph = fract((along * spd + off) / 4.5);
            float dash = smoothstep(0.0, 0.1, ph) * smoothstep(0.45, 0.2, ph);
            float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
            float a = (0.035 + streak * dash * 0.3) * edge;
            gl_FragColor = vec4(vec3(0.55, 0.8, 1.0) * a * 1.4, a); }`,transparent:!0,depthWrite:!1,blending:Fe}),s=new Zt(new zn(e.w,e.h),r);return s.position.set(e.x+e.w/2,e.y+e.h/2,-.4),this.level.add(s),{z:e,acc:0,mat:r}})}buildDark(t){let e=new Ne({uniforms:{uTime:{value:0},uCol:{value:new zt(this.L.rise?9059583:2767488)},uRise:{value:this.L.rise?1:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform float uTime, uRise; uniform vec3 uCol; varying vec2 vUv;
        float n(float x){ return sin(x) * 0.5 + sin(x * 2.3 + 1.7) * 0.3 + sin(x * 5.1 + uTime * 1.3) * 0.2; }
        void main(){
          float x = vUv.x * 120.0; float top = 0.92 + 0.03 * n(x * 0.6 + uTime * 0.8);
          float y = vUv.y;
          float body = smoothstep(top, top - 0.08, y);
          float edge = smoothstep(0.02, 0.0, abs(y - top)) * (0.6 + 0.4 * n(x * 1.3 - uTime * 2.0));
          vec3 c = mix(vec3(0.0), uCol * 0.18, smoothstep(top - 0.25, top, y));
          float a = body * (uRise > 0.5 ? 0.97 : 0.85) + edge * 0.9;
          gl_FragColor = vec4(c + uCol * edge * (uRise > 0.5 ? 1.6 : 0.6), clamp(a, 0.0, 1.0)); }`,transparent:!0,depthWrite:!1,fog:!1}),n=this.bounds.maxx-this.bounds.minx+400;if(this.dark=new Zt(new zn(n,60),e),this.dark.position.set((this.bounds.minx+this.bounds.maxx)/2,0,1.6),this.dark.renderOrder=6,this.level.add(this.dark),this.chase=null,this.L.chase){let r=e.clone();r.uniforms.uCol.value=new zt(9059583),r.uniforms.uRise.value=1,this.chase=new Zt(new zn(400,60),r),this.chase.rotation.z=-Math.PI/2,this.chase.renderOrder=6,this.level.add(this.chase)}this.L.rise||e.uniforms.uCol.value.set(1712192)}snapCamera(t,e){this.camLook.set(t,e+2),this.camPos.set(t,e+2,this.camDist||30)}shake(t){this.settings.reducedMotion||(this.shakeAmt=Math.min(1.2,this.shakeAmt+t*this.settings.shake))}kickDir(t,e,n){this.settings.reducedMotion||this.kick.set(this.kick.x+t*n,this.kick.y+e*n)}sparkBurst(t,e,n,r,s=8,a=.35,o=6){let l=new zt(r),u=this.settings.reducedMotion?.5:1;for(let c=0;c<n*u;c++){let f=Math.random()*Math.PI*2,h=s*(.3+Math.random()*.7);this.glow.emit(t,e,(Math.random()-.5)*.6,Math.cos(f)*h,Math.sin(f)*h,(Math.random()-.5)*2,.4+Math.random()*.6,a*(.6+Math.random()*.8),l.r,l.g,l.b,1,3,o)}}puff(t,e,n,r=!0){for(let s=0;s<n;s++){let a=Math.random()*Math.PI*2,o=1+Math.random()*2.5,l=r?.06:.5;this.smoke.emit(t,e,.3,Math.cos(a)*o,Math.sin(a)*o+.8,0,.6+Math.random()*.6,.9+Math.random()*.9,l,l*.9,l*1.1,r?.75:.35,2,-1.2)}}ringPulse(t,e,n,r=6){let s=new qe(new Xe({map:this.tex.ring,color:n,blending:Fe,depthWrite:!1,transparent:!0,toneMapped:!1}));s.position.set(t,e,.3),s.userData={t:0,size:r,life:.55},s.scale.set(.5,.5,1),this.level.add(s),(this.rings||(this.rings=[])).push(s)}lightning(){this.settings.reducedMotion?this.flash=.08:this.flash=.26}project(t,e,n=0){let r=new D(t,e,n).project(this.camera);return{x:(r.x*.5+.5)*this.w,y:(-r.y*.5+.5)*this.h,on:r.z<1}}unproject(t,e){let r=new D(t/this.w*2-1,-(e/this.h)*2+1,.5).unproject(this.camera).sub(this.camera.position).normalize(),s=-this.camera.position.z/r.z;return{x:this.camera.position.x+r.x*s,y:this.camera.position.y+r.y*s}}frame(t,e,n,r){this.time+=t;let s=this.time,a=this.pal,o=this.settings.reducedMotion,l=n.x,u=n.y;this._wk=(this._wk||1)+((r.wick||1)-(this._wk||1))*(1-Math.exp(-t*3)),this.player.scale.setScalar(1.8*this._wk),this.player.position.set(l,u+this.playerLift*this._wk+(this._wk-1)*.5,0),this.player.visible=n.alive||r.deadVis>0;let c=Math.hypot(n.vx,n.vy),f=Math.min(.35,c/60),h=Math.atan2(n.vy,n.vx),d=n.att>=0?-Math.atan2(e.lanterns[n.att].x-l,e.lanterns[n.att].y-u):-n.vx*.03;this.playerInner.rotation.z=Yi.lerp(this.playerInner.rotation.z,d,.25);let p=r.landSquash||0;this.playerInner.scale.set(1+p*.35-f*.3,1-p*.35+f,1),this.playerInner.rotation.y=Yi.lerp(this.playerInner.rotation.y,n.facing>0?.35:Math.PI-.35,.2),this.scarfTail.rotation.z=Math.sin(s*14)*.25+Math.min(1,c/12)*.4,this.scarfTip.rotation.z=Math.sin(s*14-1.2)*.35+Math.min(1,c/12)*.2;let x=n.alive?1:0,g=.92+Math.sin(s*31)*.05+Math.sin(s*17.3)*.04;if(this.flame.scale.set(.42*g*x,(.75+f*.6)*g*x,1),this.flame.material.rotation=Yi.lerp(this.flame.material.rotation,Math.max(-.6,Math.min(.6,n.vx*.05)),.2),this.halo.material.opacity=.5*x*g,this.haloCore.material.opacity=.12*x*g,this.playerLight.position.set(l,u+.6,1.5),this.playerLight.intensity=(n.alive?26:0)*g,n.alive&&!o&&c>11){let R=Math.min(4,Math.floor((c-9)/4));for(let F=0;F<R;F++){let P=Math.random()*.05;this.glow.emit(l-n.vx*P,u+.25-n.vy*P,0,-n.vx*.05,-n.vy*.05,0,.28,.22+c*.006,1,.75,.4,.8,2,0)}}n.alive&&!o&&Math.random()<.5+c*.05&&this.glow.emit(l+(Math.random()-.5)*.2,u+.5,0,(Math.random()-.5)*.6-n.vx*.05,.8+Math.random(),0,.5+Math.random()*.4,.16,1,.55,.2,1,1,-1);let m=r.ghost;if(this.ghostG.visible=!!(m&&m.p.alive),m&&this._ghostSolver!==!!m.solver){this._ghostSolver=!!m.solver;let R=m.solver?16767120:12571903;this.ghostG.children[0].material.color.set(R),this.ghostG.children[0].material.opacity=m.solver?.42:.28,this.ghostG.children[1].material.color.set(m.solver?16760928:10469631),this.ghostLine.material.color.set(m.solver?16765562:10469631)}if(this.ghostLine.visible=!!(m&&m.p.alive&&m.p.att>=0),m&&(this.ghostG.position.set(m.p.x,m.p.y+this.playerLift,-.3),m.p.att>=0)){let R=m.w.lanterns[m.p.att],F=this.ghostLine.geometry.attributes.position;F.setXYZ(0,R.x,R.y,-.3),F.setXYZ(1,m.p.x,m.p.y,-.3),F.needsUpdate=!0}if(n.att>=0&&n.alive){let R=e.lanterns[n.att];this.ropeShow=Math.min(1,this.ropeShow+t*14),this.ropeFrom=[R.x,R.y]}else this.ropeShow=Math.max(0,this.ropeShow-t*10);if(this.rope.visible=this.ropeShow>.01&&this.ropeFrom,this.rope.visible){let[R,F]=this.ropeFrom,P=l,B=u+.15,V=P-R,O=B-F,et=Math.hypot(V,O)||1,j=n.att>=0?Math.max(0,n.rope-et):.5,Y=-O/et,K=V/et,Tt=this.ropeN,Ut=.05,q=this.ropeShow;for(let ot=0;ot<=Tt;ot++){let wt=ot/Tt*q,kt=Math.sin(wt*Math.PI)*j*.6,vt=Math.sin(s*40+wt*12)*.03*(n.attT!==void 0&&n.attT<.2?1:0),Bt=R+V*wt,Se=F+O*wt-kt+vt;this.ropePos.set([Bt+Y*Ut,Se+K*Ut,.05,Bt-Y*Ut,Se-K*Ut,.05],ot*6)}this.rope.geometry.attributes.position.needsUpdate=!0,this.rope.material.color.set(a.rope).multiplyScalar(1.6),this.rope.material.opacity=Math.min(1,this.ropeShow*1.5)}let y=[];e.lanterns.forEach((R,F)=>{let P=this.lanternViews[F];P.g.position.set(R.x,R.y,0);let B=R.lit?1:0;P.lit+=(B-P.lit)*Math.min(1,t*6),P.pulse=Math.max(0,P.pulse-t*1.6);let V=R.broken>0;P.g.visible=!0;let O=.9+.1*Math.sin(s*2.2+F),et=P.fragile?a.fragile:a.unlit;P.glass.emissive.set(R.lit?P.beacon?a.beacon:a.lit:et);let j=n.alive&&Math.hypot(R.x-l,R.y-u)<=Lt.range,Y=r.beat||0;if(P.glass.emissiveIntensity=R.lit?2*O+Y*.8+P.pulse*3:(j?1.3:.85)+Y*.9,P.glass.opacity=V?.15:.95,P.core.material.opacity=(P.lit*.9+P.pulse)*(V?.1:1),R.lit?P.halo.material.color.set(P.beacon?a.beacon:a.lit):P.halo.material.color.set(P.fragile?a.fragile:a.unlit),P.halo.material.opacity=(R.lit?.1+P.lit*.5*O+Y*.15+P.pulse*.6:(j?.4:.26)+Y*.3)*(V?.2:1),P.halo.scale.setScalar((R.lit?4+Y*.5:3+Y*1.2)*P.s+P.pulse*3),P.hint.material.opacity=R.lit?0:V?.1:(j?.75:.4)+Y*.25,P.hint.scale.setScalar((j&&!R.lit?1.3:1.15)*(1+Y*.18)*P.s),P.fragile&&n.att===F){let K=R.hold/Lt.fragileHold;P.body.position.x=(Math.random()-.5)*.08*K,P.glass.emissiveIntensity+=K*2}else P.body.position.x=0;P.beacon&&(P.body.rotation.y+=t*.6),R.lit&&!V&&y.push([R.x,R.y,P.beacon?1.4:1])}),y.sort((R,F)=>Math.hypot(R[0]-this.camLook.x,R[1]-this.camLook.y)-Math.hypot(F[0]-this.camLook.x,F[1]-this.camLook.y));let T=this.cityU.uLit.value;for(let R=0;R<mu;R++){let F=y[R];F?T[R].set(F[0],F[1],F[2]*.75*(1+.3*(r.beat||0))):T[R].set(0,-999,0)}this.lights.forEach((R,F)=>{let P=y[F];P?(R.position.set(P[0],P[1],2.2),R.intensity=20*Math.min(1.1,P[2])*(1+.25*(r.beat||0)),R.color.set(a.lit)):R.intensity=0});let b=r.target;if(b>=0&&n.alive&&n.att<0){let R=e.lanterns[b];this.targetRing.visible=!0,this.targetRing.position.set(R.x,R.y,.3);let F=1.5+Math.sin(s*8)*.12;this.targetRing.scale.set(F,F,1),this.targetRing.material.color.set(R.lit?a.lit:16777215),this.aimLine.visible=this.settings.aimLine;let P=this.aimLine.geometry.attributes.position;P.setXYZ(0,l,u,0),P.setXYZ(1,R.x,R.y,0),P.needsUpdate=!0,this.aimLine.computeLineDistances();let B=r.phase;if(B>=0){let V=Lt.beatWin/ui,O=this.beatRing,et=B<V||B>1-V;O.visible=!0,O.position.set(R.x,R.y,.31);let j=B<.2?1.6+B*1.5:1.6+(1-B)/.8*2.6;O.scale.set(j,j,1),O.material.color.set(et?16761690:16774360),O.material.opacity=B<.2?1-B*3:.3+(B-.2)/.8*.6}else this.beatRing.visible=!1}else this.targetRing.visible=!1,this.aimLine.visible=!1,this.beatRing.visible=!1;this.cursor.visible=r.mouseAim&&n.alive,r.aim&&this.cursor.position.set(r.aim[0],r.aim[1],.3),e.shades.forEach((R,F)=>{let P=this.shadeViews[F];if(P.g.visible=!r.noShades,r.noShades)return;P.g.position.set(R.x,R.y,.2),P.rim.material.rotation=s*.7+F,P.rim.material.color.set(a.shade);let B=Math.sin(s*1.3+F*2)>.97?.1:1;if(P.e1.scale.y=.42*B,P.e2.scale.y=.42*B,Math.random()<(o?.2:.6)){let V=Math.random()*Math.PI*2;this.smoke.emit(R.x+Math.cos(V)*R.r*.8,R.y+Math.sin(V)*R.r*.8,0,Math.cos(V)*.6,Math.sin(V)*.6+.4,0,.8,.9,.05,.02,.08,.8,1,-.5)}});for(let R of this.windViews)R.mat.uniforms.uTime.value=s,R.mat.uniforms.uMove.value=o?.25:1;if(!o)for(let R of this.windViews){let F=R.z;for(R.acc+=t*(F.w*F.h)*.06;R.acc>1;){R.acc-=1;let P=F.x+Math.random()*F.w,B=F.y+Math.random()*F.h,V=Math.hypot(F.fx,F.fy)||1;this.glow.emit(P,B,-.5+Math.random(),F.fx/V*9,F.fy/V*9,0,.5,.12,.5,.75,1,.55,0,0)}}this.dark.position.y=e.killY-30+60*.08+.3,this.dark.material.uniforms.uTime.value=s,this.chase&&(this.chase.position.set(e.chaseX-25.2,this.camLook.y,1.7),this.chase.material.uniforms.uTime.value=s);for(let R of this.gears)R.rotation.z+=R.userData.spin*t;if(this.rings&&(this.rings=this.rings.filter(R=>{R.userData.t+=t;let F=R.userData.t/R.userData.life;if(F>=1)return this.level.remove(R),R.material.dispose(),!1;let P=.5+R.userData.size*(1-Math.pow(1-F,3));return R.scale.set(P,P,1),R.material.opacity=1-F,!0})),r.wave&&(this.cityU.uWave.value.set(r.wave.x,r.wave.y,r.wave.r),this.cityU.uCity.value=Math.min(.9,r.wave.r/120),this.skyMat.uniforms.uCity.value=Math.min(1,r.wave.r/60)),this.rain.visible){let R=this.rain.geometry.attributes.position.array,F=R.length/6,P=this.camLook.x,B=this.camLook.y,V=-6;for(let O=0;O<F;O++){let et=this.rainSeed[O*3],j=this.rainSeed[O*3+1],Y=this.rainSeed[O*3+2],K=-14+Y*20,Tt=60+(2-K)*.8,Ut=(s*(26+Y*8)+j*60)%60,q=P-Tt/2+((et*Tt+s*V*.2)%Tt+Tt)%Tt,ot=B+30-Ut;R[O*6]=q,R[O*6+1]=ot,R[O*6+2]=K,R[O*6+3]=q+V*.04,R[O*6+4]=ot-.9,R[O*6+5]=K}this.rain.geometry.attributes.position.needsUpdate=!0,!o&&Math.random()<t*.09&&(this.lightning(),r.onThunder&&r.onThunder())}this.glow.update(t),this.smoke.update(t);let w=r.camTarget||[l+n.vx*.22,u+n.vy*.12+1.5],E=1-Math.exp(-t*(r.camSpeed||4.5));this.camLook.x+=(w[0]-this.camLook.x)*E,this.camLook.y+=(w[1]-this.camLook.y)*E;let _=r.zoom||1,S=this.camDist*_*(1+Math.min(.18,c/140));if(this.camPos.z+=(S-this.camPos.z)*(1-Math.exp(-t*(r.zoomRate||2))),this.scene.fog){let R=Math.max(0,this.camPos.z-this.camDist);this.scene.fog.near=28+R,this.scene.fog.far=140+R*1.4}this.shakeAmt=Math.max(0,this.shakeAmt-t*2.2),this.kick.multiplyScalar(Math.exp(-t*10));let N=this.shakeAmt*this.shakeAmt,C=(Math.random()-.5)*N*1.2+this.kick.x,L=(Math.random()-.5)*N*1.2+this.kick.y;this.camera.position.set(this.camLook.x+C,this.camLook.y+L+.5,this.camPos.z),this.camera.lookAt(this.camLook.x+C*.5,this.camLook.y+L*.5,0),this.skyMat.uniforms.uOff.value.set(this.camera.position.x*.0015,this.camera.position.y*.004),this.skyMat.uniforms.uAspect.value=this.camera.aspect,this.skyMat.uniforms.uTime.value=s,this.flash=Math.max(0,this.flash-t*2.5),this.post.uniforms.uFlash.value=this.flash*(o?.3:1),this.post.uniforms.uTime.value=s%100,this.post.uniforms.uGrain.value=this.settings.quality==="low"?0:1,this.bloom.strength=r.bloomBoost?.85+r.bloomBoost:.85,this.settings.quality==="low"?this.renderer.render(this.scene,this.camera):this.composer.render(t)}};var Ze=[{root:50,scale:[0,3,5,7,10],prog:[[0,3,7],[-4,0,3],[-7,-4,0],[-2,2,5]]},{root:52,scale:[0,2,3,7,10],prog:[[0,3,7],[-4,0,3],[-2,2,5],[-5,-2,2]]},{root:45,scale:[0,1,5,7,8],prog:[[0,3,7],[1,5,8],[-4,0,3],[-5,-1,2]]}],cn=i=>440*Math.pow(2,(i-69)/12),_u=class{constructor(){this.ctx=null,this.music=.7,this.sfx=.8,this.theme=0,this.bpm=78,this.layer=0,this.noteIdx=0,this.scale=1,this.offset=0,this._anc=null}init(t){if(this.ctx){!this.offline&&this.ctx.state==="suspended"&&this.ctx.resume();return}let e=window.AudioContext||window.webkitAudioContext;if(!e&&!t)return;let n=t||new e;this.ctx=n,this.offline=!!t,this.master=n.createDynamicsCompressor(),this.master.threshold.value=-20,this.master.ratio.value=3,this.master.attack.value=.01,this.master.release.value=.2,this.makeup=n.createGain(),this.makeup.gain.value=1.2,this.limiter=n.createDynamicsCompressor(),this.limiter.threshold.value=-6,this.limiter.knee.value=0,this.limiter.ratio.value=20,this.limiter.attack.value=.001,this.limiter.release.value=.08,this.master.connect(this.makeup),this.makeup.connect(this.limiter),this.limiter.connect(n.destination),this.tap=n.createMediaStreamDestination?n.createMediaStreamDestination():null,this.tap&&this.limiter.connect(this.tap),this.musicBus=n.createGain(),this.sfxBus=n.createGain(),this.musicBus.connect(this.master),this.sfxBus.connect(this.master),this.reverb=n.createConvolver(),this.reverb.buffer=this.impulse(3.2,2.4),this.revGain=n.createGain(),this.revGain.gain.value=.5,this.reverb.connect(this.revGain),this.revGain.connect(this.master),this.noise=this.noiseBuffer(2),this.windGain=n.createGain(),this.windGain.gain.value=0,this.windFilter=n.createBiquadFilter(),this.windFilter.type="bandpass",this.windFilter.Q.value=.8,this.windFilter.frequency.value=500;let r=n.createBufferSource();r.buffer=this.noise,r.loop=!0,this.windLP=n.createBiquadFilter(),this.windLP.type="lowpass",this.windLP.frequency.value=1100,this.windLP.Q.value=.3,r.connect(this.windFilter),this.windFilter.connect(this.windLP),this.windLP.connect(this.windGain),this.windGain.connect(this.sfxBus),r.start(),this.rainGain=n.createGain(),this.rainGain.gain.value=0;let s=n.createBiquadFilter();s.type="bandpass",s.frequency.value=3200,s.Q.value=.6;let a=n.createBufferSource();a.buffer=this.noise,a.loop=!0,a.playbackRate.value=.7,a.connect(s),s.connect(this.rainGain),this.rainGain.connect(this.sfxBus),a.start(),this.setVolumes(this.music,this.sfx),this.nextBeat=n.currentTime+.1,this.beat=0,this.musicOn=!0}impulse(t,e){let n=this.ctx,r=n.sampleRate*t,s=n.createBuffer(2,r,n.sampleRate);for(let a=0;a<2;a++){let o=s.getChannelData(a);for(let l=0;l<r;l++)o[l]=(Math.random()*2-1)*Math.pow(1-l/r,e)}return s}noiseBuffer(t){let e=this.ctx,n=e.sampleRate*t,r=e.createBuffer(1,n,e.sampleRate),s=r.getChannelData(0);for(let a=0;a<n;a++)s[a]=Math.random()*2-1;return r}setVolumes(t,e){if(this.music=t,this.sfx=e,!this.ctx)return;let n=this.ctx.currentTime;this.musicBus.gain.setTargetAtTime(t*.9,n,.1),this.sfxBus.gain.setTargetAtTime(e*.9,n,.05)}setTheme(t){this.theme=t,this.noteIdx=0}setRain(t){this.ctx&&this.rainGain.gain.setTargetAtTime(t?.05:0,this.ctx.currentTime,.8)}tone({f:t=440,type:e="sine",a:n=.005,d:r=.3,v:s=.3,to:a=null,bus:o="sfx",rev:l=.2,when:u=0,f2:c=null,q:f=0}){let h=this.ctx;if(!h)return;let d=Math.max(h.currentTime,u||h.currentTime),p=h.createOscillator();p.type=e,p.frequency.setValueAtTime(t,d),a&&p.frequency.exponentialRampToValueAtTime(a,d+n+r);let x=h.createGain();x.gain.setValueAtTime(1e-4,d),x.gain.exponentialRampToValueAtTime(s,d+n),x.gain.exponentialRampToValueAtTime(1e-4,d+n+r);let g=p;if(c){let m=h.createBiquadFilter();m.type="lowpass",m.frequency.value=c,m.Q.value=f,p.connect(m),g=m}if(g.connect(x),x.connect(o==="music"?this.musicBus:this.sfxBus),l){let m=h.createGain();m.gain.value=l,x.connect(m),m.connect(this.reverb)}p.start(d),p.stop(d+n+r+.05)}noiseHit({f:t=1e3,type:e="bandpass",q:n=1,a:r=.005,d:s=.2,v:a=.3,to:o=null,rev:l=.1,when:u=0,bus:c="sfx"}){let f=this.ctx;if(!f)return;let h=Math.max(f.currentTime,u||f.currentTime),d=f.createBufferSource();d.buffer=this.noise,d.playbackRate.value=.8+Math.random()*.4;let p=f.createBiquadFilter();p.type=e,p.Q.value=n,p.frequency.setValueAtTime(t,h),o&&p.frequency.exponentialRampToValueAtTime(o,h+r+s);let x=f.createGain();if(x.gain.setValueAtTime(1e-4,h),x.gain.exponentialRampToValueAtTime(a,h+r),x.gain.exponentialRampToValueAtTime(1e-4,h+r+s),d.connect(p),p.connect(x),x.connect(c==="music"?this.musicBus:this.sfxBus),l){let g=f.createGain();g.gain.value=l,x.connect(g),g.connect(this.reverb)}d.start(h,Math.random()*1.5),d.stop(h+r+s+.05)}bell(t,e,n=.22){let r=cn(t);this.tone({f:r,type:"sine",a:.004,d:1.8,v:n,rev:.7,when:e}),this.tone({f:r*2,type:"sine",a:.002,d:.6,v:n*.35,rev:.6,when:e}),this.tone({f:r*3.01,type:"triangle",a:.002,d:.25,v:n*.18,rev:.5,when:e})}spb(){return 60/this.bpm/(this.scale||1)}lat(){let t=this.ctx;return Math.min(.12,t.outputLatency||t.baseLatency||0)+this.offset}lock(t){if(!this.ctx)return;let e=this.spb(),n=this.ctx.currentTime,r=n-t/(this.scale||1)-this.lat();if(this._anc==null){let a=Math.ceil((n-.02-r)/e);this._anc=this._anc0=r,this.nextBeat=r+a*e,this.beat=Math.max(0,a);return}let s=r-this._anc;Math.abs(s)>.025&&(this._anc=r,this.nextBeat+=s)}unlock(){this._anc=null}snap(){let t=this.ctx,e=this.spb()/2,n=this.nextBeat-this.spb()*2,r=n+Math.ceil((t.currentTime-n)/e)*e;return r-t.currentTime<.09?r:t.currentTime}voice(t,e,n=.5,r=.05,s="oo",a=0){let o=this.ctx;if(!o)return;let l=Math.max(o.currentTime,e||o.currentTime),u=cn(t),c=o.createOscillator();c.type="sawtooth",c.frequency.setValueAtTime(u,l),a&&c.frequency.exponentialRampToValueAtTime(u*Math.pow(2,a/12),l+n);let f=o.createOscillator();f.frequency.value=5.2;let h=o.createGain();h.gain.setValueAtTime(0,l),h.gain.linearRampToValueAtTime(u*.007,l+Math.min(.35,n*.6)),f.connect(h),h.connect(c.frequency);let d=s==="ah"?[[750,7,1],[1180,9,.6],[2600,12,.12]]:[[330,6,1],[820,9,.35],[2300,12,.06]],p=o.createGain();p.gain.setValueAtTime(1e-4,l),p.gain.exponentialRampToValueAtTime(r,l+.07),p.gain.setValueAtTime(r,l+Math.max(.08,n-.12)),p.gain.exponentialRampToValueAtTime(1e-4,l+n+.25);for(let[g,m,y]of d){let T=o.createBiquadFilter();T.type="bandpass",T.frequency.value=g,T.Q.value=m;let b=o.createGain();b.gain.value=y*2.2,c.connect(T),T.connect(b),b.connect(p)}p.connect(this.musicBus);let x=o.createGain();x.gain.value=.55,p.connect(x),x.connect(this.reverb),c.start(l),f.start(l),c.stop(l+n+.35),f.stop(l+n+.35)}quant(){if(!this.ctx)return 0;let t=this.spb()/4,e=this.ctx.currentTime,n=this.nextBeat-t*4,r=Math.ceil((e+.015-n)/t);return n+r*t}play(t,e={}){if(this.ctx)switch(t){case"grab":this.noiseHit({f:2400,to:700,q:2,d:.08,v:.25}),this.tone({f:180,to:90,type:"triangle",d:.1,v:.25,rev:0});break;case"miss":this.noiseHit({f:900,to:400,q:1,d:.12,v:.12});break;case"release":this.noiseHit({f:600,to:1800,q:.7,a:.02,d:.18,v:.13});break;case"jump":this.tone({f:300,to:520,type:"triangle",d:.1,v:.12,rev:.05});break;case"burst":this.noiseHit({f:500,to:4e3,q:1.5,a:.01,d:.25,v:.3,rev:.3}),this.tone({f:220,to:880,type:"sawtooth",d:.18,v:.08,f2:2200,rev:.3});break;case"land":this.noiseHit({f:260,type:"lowpass",q:.5,d:.08,v:Math.min(.35,.08+(e.v||0)*.015),rev:0});break;case"step":this.noiseHit({f:1800,q:3,d:.03,v:.05,rev:0});break;case"ignite":{let n=Ze[this.theme],r=this.noteIdx++,s=r%5,a=Math.floor(r/5)%3,o=e.m!=null?e.m:n.scale[s]+a*12;this.lastNote=o;let l=n.root+12+o,u=e.beat?this.snap():this.ctx.currentTime;this.bell(l,u,e.beat?.26:.17),e.beat&&this.voice(l-12,u,.42,.045,"oo"),this.noiseHit({f:3e3,to:900,q:.8,a:.005,d:.35,v:.18,rev:.3}),this.tone({f:90,to:55,type:"sine",d:.25,v:.3,rev:0});break}case"beat":this.noiseHit({f:6e3,to:1400,q:1.4,a:.002,d:.12,v:.2,rev:.25}),this.tone({f:150,to:60,type:"sine",a:.002,d:.18,v:.3,rev:0}),this.tone({f:cn(Ze[this.theme].root+24),type:"triangle",a:.003,d:.2,v:.05,rev:.3});break;case"relight":this.bell(Ze[this.theme].root+24+Ze[this.theme].scale[(this.noteIdx+2)%5],this.quant(),.08);break;case"snap":this.noiseHit({f:5e3,q:4,d:.12,v:.25,rev:.4}),this.tone({f:2600,to:1800,type:"square",d:.05,v:.05,f2:6e3}),this.tone({f:3400,to:2100,type:"square",d:.07,v:.04,f2:6e3,when:this.ctx.currentTime+.03});break;case"death":this.voice(Ze[this.theme].root+19,this.ctx.currentTime+.05,.45,.05,"ah",-5),this.noiseHit({f:1200,to:120,q:.8,a:.01,d:.6,v:.35,rev:.4}),this.tone({f:160,to:40,type:"sine",d:.5,v:.35,rev:.2});break;case"respawn":this.tone({f:330,to:660,type:"sine",a:.05,d:.3,v:.12,rev:.5});break;case"checkpoint":this.bell(Ze[this.theme].root+24,this.quant(),.1),this.bell(Ze[this.theme].root+31,this.quant()+.08,.08);break;case"thunder":this.noiseHit({f:300,type:"lowpass",q:.3,a:.05,d:2.5,v:.4,to:80,rev:.6,when:this.ctx.currentTime+.2+Math.random()*.5});break;case"finish":{let n=Ze[this.theme],r=this.ctx.currentTime+.05;for(let s of[0,7,12,15])this.tone({f:cn(n.root+s),type:"sawtooth",a:.6,d:3.5,v:.05,f2:1400,bus:"music",rev:.8,when:r});this.noiseHit({f:400,to:3e3,q:.6,a:.6,d:1.2,v:.07,rev:.7});break}case"ui":this.tone({f:880,type:"sine",d:.06,v:.08,rev:.1});break;case"uiok":this.tone({f:660,type:"sine",d:.08,v:.09,rev:.2}),this.tone({f:990,type:"sine",d:.12,v:.08,rev:.2,when:this.ctx.currentTime+.06});break;case"star":this.bell(Ze[this.theme].root+24+(e.i||0)*4,this.ctx.currentTime,.16);break}}eighthPhase(){if(!this.ctx||!this.nextBeat)return .5;let t=this.spb()/2,e=(this.ctx.currentTime-(this.nextBeat-t*2))/t%1;return e<0?e+1:e}reprise(t){if(!this.ctx||!t.length)return 0;let e=Ze[this.theme],n=60/this.bpm/2,r=this.quant()+n*2,s=this.layer;this.layer=3;for(let o of[0,7,12])this.tone({f:cn(e.root+o),type:"sawtooth",a:.8,d:t.length*n+1.5,v:.03,f2:1200,bus:"music",rev:.8,when:r});t.forEach((o,l)=>{let u=r+l*n;if(!o.hit){this.bell(e.root+12+o.s,u,.07);return}this.bell(e.root+12+o.s,u,.26),this.bell(e.root+12+o.s+7,u+.01,.08),this.voice(e.root+o.s,u,n*.9,.04,"oo"),l%2===0&&this.tone({f:cn(e.root-12+o.s%12),type:"triangle",a:.01,d:n*2,v:.12,bus:"music",rev:.2,when:u})});let a=t.length*n+2;return clearTimeout(this._rep),this._rep=setTimeout(()=>{this.layer=Math.min(this.layer,s)},a*1e3),r-this.ctx.currentTime}hint(t){if(!this.ctx||!t.length)return;let e=Ze[this.theme],n=this.spb()/2,r=this.quant()+n;t.slice(0,4).forEach((s,a)=>{let o=cn(e.root+24+s);this.tone({f:o,type:"triangle",a:.003,d:.9,v:.07,rev:.8,bus:"music",when:r+a*n*2}),this.tone({f:o*2,type:"sine",a:.002,d:.35,v:.025,rev:.8,bus:"music",when:r+a*n*2}),this.voice(e.root+12+s,r+a*n*2,n*1.8,.04-a*.006,"oo")})}flourish(t){if(!this.ctx)return;let e=Ze[this.theme],n=this.spb()/4,r=this.snap();t.forEach((a,o)=>this.bell(e.root+24+a,r+o*n,.09+.06*(o/Math.max(1,t.length-1))));let s=r+t.length*n;this.bell(e.root+24,s,.24),this.voice(e.root+12,s,1.6,.07,"ah");for(let a of[0,7,12,15])this.tone({f:cn(e.root+a),type:"sawtooth",a:.4,d:3.2,v:.04,f2:1800,bus:"music",rev:.8,when:s});this.tone({f:cn(e.root-12),type:"sine",a:.05,d:2.5,v:.16,bus:"music",rev:.2,when:s})}finale(t){let e=this.ctx;if(!e)return[];let n=Ze[0],r=60/this.bpm/2,s=e.currentTime+.35;this.theme=0,this.musicOn=!1,this.layer=0;let a=e.createGain(),o=e.createGain();a.connect(this.musicBus),o.connect(this.reverb),this._fin=[a,o];let l=[this.musicBus,this.sfxBus,this.reverb];this.musicBus=a,this.sfxBus=a,this.reverb=o;let u=[],c=m=>s+m*r,f=(m,y,T,b=.085)=>{this.voice(n.root+12+m,c(y),T*r*.95,b,"ah"),this.bell(n.root+24+m,c(y),.11),u.push({t:c(y)-e.currentTime,who:"wick",s:m})},h=(m,y,T,b=1)=>{for(let[w,E]of[[0,.06],[-5,.035],[-12,.045]])this.voice(n.root+12+m+w,c(y)+Math.random()*.02,T*r*.95,E*b,"oo");for(let w=0;w<4;w++)this.bell(n.root+12+m+(w%2?24:12),c(y)+w*.035+Math.random()*.02,.06*b);u.push({t:c(y)-e.currentTime,who:"city",s:m})},d=(m,y,T,b=.035,w=1400)=>{for(let E of m)this.tone({f:cn(n.root+E),type:"sawtooth",a:.6,d:T*r,v:b,f2:w,bus:"music",rev:.8,when:c(y)})},p=t;d([0,3,7,12],0,7,.03,900),this.tone({f:cn(n.root-24),type:"sine",a:.4,d:6*r,v:.14,bus:"music",rev:.1,when:c(0)}),f(p[0],0,2),f(p[1],2,2),f(p[2],4,1),f(p[3],5,1),d([-2,2,5,10],6,6,.035,1300),this.tone({f:cn(n.root-26),type:"sine",a:.2,d:6*r,v:.14,bus:"music",rev:.1,when:c(6)}),h(p[4],6,2),h(p[5],8,2),h(p[6],10,1),h(p[7],11,1);for(let m=6;m<14;m+=2)this.tone({f:110,to:45,type:"sine",a:.002,d:.24,v:.2+.02*(m-6),rev:0,bus:"music",when:c(m)});f(p[8],12,1,.08),h(p[8],12,1,.8),f(p[9],13,1,.08),h(p[9],13,1,.8);let x=14,g=8;this.voice(n.root+24,c(x),g*r*.9,.09,"ah");for(let[m,y]of[[12,.05],[7,.04],[4,.04],[0,.04]])this.voice(n.root+12+m,c(x)+.03,g*r*.85,y,"oo");return d([0,4,7,12,16,19],x,g+2,.04,2200),this.tone({f:cn(n.root-24),type:"sine",a:.05,d:g*r+1.5,v:.2,bus:"music",rev:.2,when:c(x)}),this.tone({f:90,to:38,type:"sine",a:.003,d:1.2,v:.32,rev:.3,bus:"music",when:c(x)}),[0,4,7,12,16,19,24].forEach((m,y)=>this.bell(n.root+24+m,c(x)+.12+y*r/2,.12-y*.008)),u.push({t:c(x)-e.currentTime,who:"home",s:12}),this.musicBus=l[0],this.sfxBus=l[1],this.reverb=l[2],u}endFinale(t){let e=this.ctx;if(e){if(t&&this._fin)for(let n of this._fin)n.gain.setTargetAtTime(0,e.currentTime,.08);this._fin=null,this.musicOn=!0,this.nextBeat=Math.max(this.nextBeat,e.currentTime+(t?.3:1.5))}}cadence(){if(!this.ctx)return;let t=Ze[this.theme],e=this.snap(),n=this.spb()/2;[t.scale[4]+12,t.scale[3]+12,t.scale[1]+12,24].forEach((s,a)=>this.bell(t.root+12+s,e+a*n,a===3?.22:.14))}duet(t){this.ctx&&this.bell(Ze[this.theme].root+24+t,this.snap(),.06)}call(t){if(!this.ctx)return;let e=Ze[this.theme],n=this.snap(),r=e.root+24+t;this.bell(r,n,.15),this.tone({f:cn(r+7),type:"triangle",a:.01,d:.5,v:.03,rev:.8,when:n})}echo(t){if(!this.ctx)return;let e=Ze[this.theme],n=this.snap();this.voice(e.root+12+t,n,.5,.05,"ah"),this.bell(e.root+24+t+4,n+.03,.07)}harmony(t){let e=Ze[this.theme],n=this.snap();this.bell(e.root+24+e.scale[(t+2)%5],n,.1),this.bell(e.root+31+e.scale[(t+4)%5]-7,n+.02,.07)}beatPulse(){if(!this.ctx||!this.nextBeat)return 0;let t=this.spb(),e=(this.ctx.currentTime-(this.nextBeat-t))/t%1;return Math.exp(-Math.max(0,e)*5)}update(t,e,n,r,s){if(!this.ctx)return;let a=this.ctx.currentTime,o=s?0:Math.min(.07,Math.max(0,e-6)*.004+(n?.035:0));if(this.windGain.gain.setTargetAtTime(o,a,.15),this.windFilter.frequency.setTargetAtTime(250+e*25,a,.2),!this.musicOn)return;let l=Ze[this.theme],u=this.spb();for(;this.nextBeat<a+.2;){let c=this.beat,f=Math.floor(c/4)%4,h=l.prog[f];if(c%4===0){let p=this.progress||0,x=420+1300*p;for(let g of h){let m=cn(l.root-12+g+12);this.tone({f:m,type:"sawtooth",a:1.2,d:u*4,v:.03+.015*p,f2:x+250*Math.sin(c*.1),q:1,bus:"music",rev:.7,when:this.nextBeat}),this.tone({f:m*1.006,type:"sawtooth",a:1.2,d:u*4,v:.026+.012*p,f2:x,bus:"music",rev:.7,when:this.nextBeat}),p>=.5&&this.tone({f:m*4,type:"sine",a:1.6,d:u*4,v:.012+.02*(p-.5),bus:"music",rev:.9,when:this.nextBeat})}this.tone({f:cn(l.root-24+h[0]),type:"sine",a:.3,d:u*3.8,v:.12,bus:"music",rev:.1,when:this.nextBeat})}for(let p=0;p<2;p++){let x=Math.sin((c*2+p)*12.9898+this.theme*7)*43758.5453,g=x-Math.floor(x);if(g<.45)continue;let m=h[Math.floor(g*10)%3]+(g>.85?12:0);this.tone({f:cn(l.root+12+m),type:"triangle",a:.005,d:.5,v:.045,f2:2400,bus:"music",rev:.6,when:this.nextBeat+p*u/2})}let d=this.layer;if(d>=1)for(let p=0;p<2;p++)this.noiseHit({f:7e3,q:1.2,a:.001,d:p?.04:.06,v:p?.035:.06,rev:.05,bus:"music",when:this.nextBeat+p*u/2});if(d>=2&&c%2===0&&this.tone({f:110,to:45,type:"sine",a:.002,d:.22,v:.22,rev:0,bus:"music",when:this.nextBeat}),d>=3&&c%2===1){let p=h[(c>>1)%3]+24;this.bell(l.root+p,this.nextBeat,.07)}this.nextBeat+=u,this.beat++}}};var gs={"0":{time:3.21,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:-1,jumpP:!0,jumpH:!0},{lx:1,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:-1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5}]},"1":{time:3.21,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:1},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7}]},"2":{time:2.71,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:5}]},"3":{time:3.81,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:5}]},"4":{time:4.01,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:1,ly:0,grabH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6}]},"5":{time:3.61,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:10}]},"6":{time:2.91,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:0,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7}]},"7":{time:3.31,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:9}]},"8":{time:2.91,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7}]},"9":{time:4.71,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:9}]},"10":{time:3.91,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:10},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:10},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:12}]},"11":{time:6.51,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:9},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:9},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:10},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:11},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:11},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:12},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:13}]}};var xs={"0":{time:3.31,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5}]},"1":{time:3.91,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:-1,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!1},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:-1,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7}]},"2":{time:2.81,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:1,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:5}]},"3":{time:3.81,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:5}]},"4":{time:4.01,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:1,ly:0,grabH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6}]},"5":{time:4.21,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:1,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:9},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:10}]},"6":{time:2.91,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:0,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7}]},"7":{time:3.31,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:9}]},"8":{time:3.01,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:0,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7}]},"9":{time:4.91,path:[{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:9}]},"10":{time:4.01,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:-1,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:9},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:11},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:12}]},"11":{time:6.91,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[-.7071067811865475,.7071067811865476]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:9},{lx:1,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:9},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:10},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:11},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:12},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:12},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,grabP:!0,grabH:!0,target:13}]},N:{time:6.11,path:[{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865474,-.7071067811865477]},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:9},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:10},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:11},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:12},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:13},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:14},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:15},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:16},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:16},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:17},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:18}]}};var fh={"1":{time:5.91,path:[{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:1,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,ly:0,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:1,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7}]},"5":{time:6.11,path:[{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:0},{lx:1,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:0},{lx:0,ly:1,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:1},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:2},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:3},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,ly:0,grabH:!0},{lx:0,ly:-1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:4},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:5},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:6},{lx:0,ly:1,grabH:!0},{lx:0,ly:1,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[6123233995736766e-32,1]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[.7071067811865476,.7071067811865475]},{lx:0,grabP:!0,grabH:!0,target:7},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:8},{lx:0,ly:0,grabH:!0},{lx:0,grabH:!0,jumpP:!0,jumpH:!0},{lx:0,jumpP:!0,jumpH:!0,burstDir:[1,0]},{lx:0,grabP:!0,grabH:!0,target:9},{lx:1,ly:0,grabH:!0},{lx:0,grabH:!1},{lx:0,grabP:!0,grabH:!0,target:10}]}};var dh={"1-1":18,"1-2":17,"1-3":17,"1-4":21,"2-1":20,"2-2":19,"2-3":17,"2-4":18,"3-1":17,"3-2":23,"3-3":20,"3-4":29};function Mv(i){let t=i>>>0||1;return()=>(t^=t<<13,t>>>=0,t^=t>>17,t^=t<<5,t>>>=0,t/4294967296)}var ph=(i,t,e)=>[i,e-40,t-i,40];function gp(i=new Date){return i.getUTCFullYear()*1e4+(i.getUTCMonth()+1)*100+i.getUTCDate()}function mh(i,t=520){let e=Mv(i*2654435761),n=[ph(-8,6,0)],r=[],s=[],a=[],o=6,l=8,u=0;for(;o<t;){let c=Math.min(1,o/t);if(e()<.16&&u>2){let h=6+e()*6,d=Math.max(-1,Math.min(4,l-8+(e()-.5)*2)),p=o+3+e()*2;n.push(ph(p,p+h,d)),o=p+h,l=d+8+e()*2,r.push([o+2.5,l,{}]),o+=2.5}else{let h=6.5+e()*(1.5+c*1.5),d=Math.max(6,Math.min(13,l+(e()-.5)*4));o+=h,l=d;let p={},x=e();c>.15&&x<.12+c*.15?p.t="fragile":c>.3&&x<.3+c*.2&&(p.mx=1.5+e()*1.5,p.per=2.6+e(),p.ph=e()*6),r.push([o,l,p]),c>.2&&e()<.18+c*.2&&s.push([o-h/2,l-9.5,.9,{my:1.6,per:2.2+e(),ph:e()*6}]),c>.25&&e()<.08&&a.push([o-h,-10,h,30,0,16+e()*10])}u++}return n.push(ph(o+4,o+18,2)),r.push([o+12,5,{t:"beacon"}]),{id:"NR",name:"Night Run",d:i%3,endless:!0,seed:i,start:[0,.4],killY:-7,chase:{gap:14,delay:2.5,v0:4.5,acc:.06,max:9.5,lag:26},solids:n,lanterns:r,shades:s,winds:a,signs:[[0,3.5,"run","The dark is coming. Keep swinging."]],route:[[0,1],...r.map(c=>[c[0],c[1]-6])],par:9999}}var Rt=i=>document.querySelector(i),_r=!1,Sv=[];function Ci(i,t){_r?Sv.push([Pu+t/1e3,i]):setTimeout(i,t)}var Sp="emberline.save.v1",Tv=[["left","Move left"],["right","Move right"],["up","Climb line"],["down","Let out line"],["jump","Jump / Spark burst"],["grab","Grapple (keyboard)"],["restart","Restart level"],["pause","Pause"]],Th={left:["KeyA","ArrowLeft"],right:["KeyD","ArrowRight"],up:["KeyW","ArrowUp"],down:["KeyS","ArrowDown"],jump:["Space"],grab:["ShiftLeft","KeyK"],restart:["KeyR"],pause:["Escape","KeyP"]},Ev=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,xp={music:.6,sfx:.8,shake:1,reducedMotion:Ev,palette:"ember",speed:1,infiniteSparks:!1,strict:!1,aimLine:!0,ghost:!0,quality:"high",unlockAll:!1,audioOffset:0,binds:Th};function wv(){try{let i=JSON.parse(localStorage.getItem(Sp)||"{}");return{levels:i.levels||{},settings:{...xp,...i.settings||{},binds:{...Th,...(i.settings||{}).binds||{}}}}}catch{return{levels:{},settings:{...xp}}}}var sn=wv(),te=sn.settings;function yr(){try{localStorage.setItem(Sp,JSON.stringify(sn))}catch{}}var Ms=i=>dh[i.id]?Math.round(dh[i.id]*.7):i.par,Sn={flame:(i="#ffb347")=>`<svg viewBox="0 0 24 24"><path fill="${i}" d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z"/></svg>`,lantern:(i="#ffb347")=>`<svg viewBox="0 0 24 24"><path fill="none" stroke="${i}" stroke-width="2" d="M9 5h6l2 3v9l-2 3H9l-2-3V8z"/><path fill="${i}" d="M10 10h4v5h-4z"/><path stroke="${i}" stroke-width="2" d="M12 1v4"/></svg>`,note:(i="#ffb347")=>`<svg viewBox="0 0 24 24"><path fill="none" stroke="${i}" stroke-width="2" stroke-linecap="round" d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.8" fill="${i}"/><circle cx="17.5" cy="16" r="2.8" fill="${i}"/></svg>`,clock:(i="#ffb347")=>`<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="none" stroke="${i}" stroke-width="2"/><path stroke="${i}" stroke-width="2" stroke-linecap="round" d="M12 13V8.5M12 13l3 2M10 2h4"/></svg>`};function Av(i){let t=i||{};return`<span class="stars"><span class="${t.done?"":"star-off"}">${Sn.flame()}</span><span class="${t.all?"":"star-off"}">${Sn.lantern()}</span><span class="${t.par?"":"star-off"}">${Sn.clock()}</span><span class="${t.tune?"":"star-off"}">${Sn.note()}</span></span>`}var Ss=new Set,Tn={jump:!1,grab:!1},ze={x:innerWidth/2,y:innerHeight/2,down:!1,moved:-99,right:!1},xr=null,vr="mouse",Pu=0;function Va(i,t){return(te.binds[i]||[]).includes(t)}function Qn(i){return(te.binds[i]||[]).some(t=>Ss.has(t))||!!Mn.held[i]}var Mn={held:{},prev:{},aim:null,active:!1,nav:0};function Pv(i){let e=[...navigator.getGamepads?navigator.getGamepads():[]].find(f=>f&&f.connected);if(Mn.held={},!e){Mn.active=!1;return}let n=f=>!!(e.buttons[f]&&(e.buttons[f].pressed||e.buttons[f].value>.5)),r=e.axes[0]||0,s=e.axes[1]||0,a=e.axes[2]||0,o=e.axes[3]||0,l={left:r<-.35||n(14),right:r>.35||n(15),up:s<-.5||n(12),down:s>.5||n(13),jump:n(0),grab:n(5)||n(7)||n(2),pause:n(9),restart:n(8),back:n(1)};(Object.values(l).some(Boolean)||Math.hypot(a,o)>.3)&&(Mn.active=!0,vr="pad",Pt.init()),Mn.aim=Math.hypot(a,o)>.3?[a,-o]:Math.hypot(r,s)>.35?[r,-s]:null;let c=f=>l[f]&&!Mn.prev[f];if(ee==="play")Mn.held=l,c("jump")&&(Tn.jump=!0),c("grab")&&(Tn.grab=!0),c("pause")&&Ru(),c("restart")&&Ah();else if(ee==="finale")Object.keys(l).some(c)&&Ph();else if(hn){Mn.nav-=i;let f=l.down?1:l.up?-1:0;f&&Mn.nav<=0&&(Sh({code:f>0?"ArrowDown":"ArrowUp",preventDefault(){}}),Mn.nav=.18),f||(Mn.nav=0),c("jump")&&document.activeElement&&document.activeElement.click&&document.activeElement.click(),(c("back")||c("pause"))&&Sh({code:"Escape",preventDefault(){}})}Mn.prev=l}addEventListener("gamepadconnected",()=>{Mn.active=!0});function Wa(i){if(!i)return"?";let t={Space:"Space",ShiftLeft:"Shift",ShiftRight:"R Shift",Escape:"Esc",ArrowLeft:"\u2190",ArrowRight:"\u2192",ArrowUp:"\u2191",ArrowDown:"\u2193",ControlLeft:"Ctrl",AltLeft:"Alt",Enter:"Enter",Tab:"Tab"};return t[i]?t[i]:i.startsWith("Key")?i.slice(3):i.startsWith("Digit")?i.slice(5):i.replace("Left","").replace("Right","")}var Zi=i=>`<span class="k">${Wa((te.binds[i]||[])[0])}</span>`;function Tu(i){return i.replace(/\{(\w+)\}/g,(t,e)=>e==="click"?'<span class="k">Click</span>':Zi(e))}addEventListener("keydown",i=>{if(xr){if(i.preventDefault(),i.code!=="Escape"){let t=xr.action;for(let e of Object.keys(te.binds))te.binds[e]=te.binds[e].filter(n=>n!==i.code);te.binds[t]=[i.code,...(te.binds[t]||[]).filter(e=>e!==i.code)].slice(0,2),yr()}xr=null,Ya();return}if(ee==="finale"){i.preventDefault(),i.repeat||Ph();return}if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(i.code)&&ee!=="menu"&&i.preventDefault(),i.repeat){Ss.add(i.code);return}Ss.add(i.code),Pt.init(),ee==="play"?(Va("jump",i.code)&&(Tn.jump=!0),Va("grab",i.code)&&(Tn.grab=!0,vr="keys"),Va("restart",i.code)&&Ah(),Va("pause",i.code)&&Ru(),["left","right","up","down"].some(t=>Va(t,i.code))&&Pu-ze.moved>2.5&&(vr="keys")):Sh(i)});addEventListener("keyup",i=>Ss.delete(i.code));addEventListener("blur",()=>{Ss.clear(),ze.down=!1,ee==="play"&&Ru()});document.addEventListener("visibilitychange",()=>{document.hidden&&ee==="play"&&Ru()});var Tp=Rt("#c");addEventListener("mousemove",i=>{Math.hypot(i.clientX-ze.x,i.clientY-ze.y)>2&&(ze.moved=Pu,vr="mouse"),ze.x=i.clientX,ze.y=i.clientY});Tp.addEventListener("mousedown",i=>{if(Pt.init(),ze.x=i.clientX,ze.y=i.clientY,ee==="finale"){Ph();return}ee==="play"&&(i.button===0&&(ze.down=!0,Tn.grab=!0,vr="mouse"),i.button===2&&(ze.right=!0,Tn.jump=!0))});addEventListener("mouseup",i=>{i.button===0&&(ze.down=!1),i.button===2&&(ze.right=!1)});addEventListener("contextmenu",i=>i.preventDefault());var Pt=new _u;Pt.setVolumes(te.music,te.sfx);Pt.offset=(te.audioOffset||0)/1e3;var Wt;try{Wt=new xu(Tp,te)}catch(i){throw Rt("#boot").innerHTML="Emberline needs WebGL. Please try a recent desktop browser.",i}Wt.setPalette(te.palette);function Ep(){let i=Math.max(.85,Math.min(2.2,Math.min(innerHeight/820,innerWidth/1300)));return document.documentElement.style.setProperty("--uis",i.toFixed(3)),i}var qa=Ep();addEventListener("resize",()=>{Wt.resize(),qa=Ep()});var ee="menu",hn="title",dn=0,xh=0,Ri=[],Pi=0,Ts=!1,ys=!1,Xa=0,Eu=0,Nt,me,yt,vs=0,_h=0,Eh=1,bt=null,ie={target:-1,aim:null,mouseAim:!0,deadVis:0,landSquash:0,wave:null,bloomBoost:0},Ji=0,Rv=null,Ce=null,wh=!1,ja=!1,at=null,Cv=3;function fn(i){hn=i,document.querySelectorAll(".screen").forEach(e=>e.classList.toggle("on",e.id===i)),document.body.classList.toggle("menu",i!==null);let t=i&&document.querySelector(`#${i} .btn.primary, #${i} .btn, #${i} .lvl`);t&&setTimeout(()=>t.focus({preventScroll:!0}),30)}function $a(i,t=!1){dn=i,Nt=typeof i=="object"?i:tn[i],typeof i=="object"&&(dn=-1),me=br(Nt,{strict:!t&&Kn===null&&te.strict}),yt=Mr(Nt),Wt.load(Nt,me),Pt.setTheme(Nt.d),Pt.setRain(!t&&ci[Nt.d].theme===1),ie={target:-1,aim:null,mouseAim:!t,deadVis:0,landSquash:0,wave:null,bloomBoost:0,onThunder:()=>Pt.play("thunder")},vs=0,_h=0,Eh=1,Ji=0,xh=0,Ri=[],Pi=0,Pt.layer=0,Pt.unlock(),Ce=null,wh=!1,Pp();let e=dn>=0?tn.slice(0,dn).filter(n=>n.d===Nt.d).length:0;Ki=$h(Nt,e),Pt.progress=0,t||Pt.hint(Ch()),Ts=!t,ys=!1,Xa=0,Eu=t?0:2.4,at=null,t?(Je=null,Jt=null):(Zv(),ja&&dn>=0&&Hp(),Ip())}function yh(i){bt=null,Pt.init(),Cu(()=>{$a(i),ee="play",fn(null),Rt("#hud").classList.add("on"),wu(`${Nt.id} \xB7 ${ci[Nt.d].name}`,Nt.name,2200),tn.findIndex(t=>t.d===Nt.d)===dn&&Ap(ci[Nt.d].story[0],900,5200)})}function vh(){bt=null,Pt.init(),Cu(()=>{$a(mh(gp())),ee="play",fn(null),Rt("#hud").classList.add("on"),wu(`Tonight's street \xB7 ${new Date().toISOString().slice(0,10)}`,"Night Run",2200)})}function Ah(){if(Nt){if(Nt.endless){vh();return}Cu(()=>{$a(dn),ee="play",fn(null),Rt("#hud").classList.add("on")},160)}}function Ru(){ee==="play"&&(ee="pause",Rt("#pause-sub").textContent=`${Nt.id} \xB7 ${Nt.name}`,fn("pause"),Pt.play("ui"))}function wp(){ee="play",Ss.clear(),Tn.jump=Tn.grab=!1,ze.down=!1,fn(null)}function Cu(i,t=320){let e=Rt("#fade");e.classList.add("on"),setTimeout(()=>{i(),requestAnimationFrame(()=>e.classList.remove("on"))},t)}var _p;function wu(i,t,e){Rt("#toast-a").textContent=i,Rt("#toast-b").textContent=t;let n=Rt("#toast");n.classList.add("on"),clearTimeout(_p),_r?Ci(()=>n.classList.remove("on"),e):_p=setTimeout(()=>n.classList.remove("on"),e)}var bu=0;function Ap(i,t=0,e=4e3,n=!1){if(!i)return;let r=Rt("#story"),s=++bu;Ci(()=>{s===bu&&(r.textContent=i,r.classList.toggle("low",n===!0),r.classList.toggle("sky",n==="sky"),r.classList.add("on"))},t),Ci(()=>{s===bu&&r.classList.remove("on")},t+e)}function Pp(){bu++,Rt("#story").classList.remove("on"),Rt("#skip").classList.remove("on")}function Iv(){ee="finale",Tn.jump=Tn.grab=!1,ze.down=!1,Ce={t:0,dur:8.4,x0:yt.x,y0:yt.y},ie.noShades=!0,Rt("#hud").classList.remove("on");let i=Pt.finale(Zh());i.forEach(e=>Ci(()=>Dv(e),e.t*1e3));let t=(i.find(e=>e.who==="city")||{t:2.6}).t;Ce.cityAt=t,Ap("And the whole city sings it back.",t*1e3-150,3300,"sky"),!_r&&!bt&&(Ci(()=>Ce&&Rt("#skip").classList.add("on"),600),Ci(()=>Rt("#skip").classList.remove("on"),3800))}function Dv(i){if(ee!=="finale"||!Ce)return;for(let e of Wt.lanternViews)e.pulse=Math.max(e.pulse||0,i.who==="home"?1.6:1.1);let t=i.who==="wick"?4:i.who==="city"?14:40;for(let e=0;e<t;e++)Wt.skyLantern();i.who==="wick"&&(Wt.ringPulse(yt.x,yt.y,16774360,5),Wt.sparkBurst(yt.x,yt.y+.6,10,16769696,4,.3,-3)),i.who==="home"&&(ie.bloomBoost=.35,Wt.ringPulse(yt.x,yt.y,16771520,16),Ce.home=Ce.t)}function Lv(i){Ce.t+=i;let t=Ce.cityAt||2.6,e=Math.max(0,Math.min(1,(Ce.t-t+.3)/(Ce.dur-t-.6))),n=e*e*(3-2*e);ie.zoom=.5+3*n,ie.zoomRate=Ce.t<t?1.4:1.6,ie.camSpeed=2.2,ie.wick=1.35-.35*n,ie.finaleCam=[Ce.x0+(Ce.x0>20?-6:6)*n,Ce.y0+.9-10.9*n],ie.wave&&(ie.wave.r+=i*45),Ce.home!==void 0&&(ie.bloomBoost=Math.max(0,.35-(Ce.t-Ce.home)*.2)),Math.random()<i*10*n&&Wt.skyLantern(),Ce.t>Ce.dur&&Rp(!1)}function Rp(i){Ce&&(Pt.endFinale(i),Ce=null,wh=!0,Pp(),Up())}function Ph(){Ce&&Ce.t>.4&&Rp(!0)}var oi=[];function bs(i,t,e){for(let r=oi.length-1;r>=0;r--)oi[r].t<.6&&Math.hypot(oi[r].x-i,oi[r].y-t)<2.5&&(oi[r].el.remove(),oi.splice(r,1));let n=document.createElement("div");n.className="pop",n.textContent=e,Rt("#signs").appendChild(n),oi.push({el:n,x:i,y:t,t:0})}function Hv(i){for(let t=oi.length-1;t>=0;t--){let e=oi[t];e.t+=i;let n=Wt.project(e.x,e.y+e.t*1.2);e.el.style.left=`${n.x/qa}px`,e.el.style.top=`${Math.max(96,n.y/qa)}px`,e.el.style.opacity=Math.max(0,1-e.t/1.1),e.t>1.1&&(e.el.remove(),oi.splice(t,1))}}var Cp=[];function Ip(){Rt("#h-lv").textContent=`${Nt.id} \xB7 ${ci[Nt.d].name}`,Rt("#h-nm").textContent=Nt.name,Rt("#h-lv").textContent=Nt.endless?sn.night&&sn.night.best?`Night Run \xB7 best ${sn.night.best} m`:"Night Run":Rt("#h-lv").textContent,Rt("#h-pips").innerHTML=Nt.endless?'<span id="h-dist" style="font:600 18px ui-monospace,Menlo,monospace;color:#fff1dc">0 m</span>':me.lanterns.map((t,e)=>`<div class="pip ${t.type==="fragile"?"fr":""} ${t.type==="beacon"?"bc":""}" style="margin-bottom:${((Ki[e]||0)*1.3).toFixed(1)}px"></div>`).join(""),Rt("#h-pips").classList.toggle("tune",!Nt.endless),Rt("#h-par").textContent=(Nt.endless?"the dark is behind you":`PAR ${Ms(Nt).toFixed(0)}s`)+(me.strict?" \xB7 strict time":"")+(at?" \xB7 echo":"");let i=Rt("#signs");i.innerHTML="",Cp=(Nt.signs||[]).map(t=>{let e=document.createElement("div");return e.className="sign",e.innerHTML=Tu(t[3]),e.style.opacity=0,i.appendChild(e),{el:e,x:t[0],y:t[1]}})}function Nv(){if(Rt("#h-time").textContent=yt.time.toFixed(2),Nt.endless){let e=Rt("#h-dist");e&&(e.textContent=`${Math.max(0,Math.floor(yt.x))} m \xB7 ${me.lanterns.filter(n=>n.lit).length} lit`)}else{Rt("#h-par").classList.toggle("over",yt.time>Ms(Nt));let e=Rt("#h-pips").children;me.lanterns.forEach((n,r)=>{e[r]&&e[r].classList.toggle("lit",n.lit)})}Rt("#h-spark").classList.toggle("full",yt.sparks>0),Rt("#h-spark").classList.toggle("double",yt.sparks>1),Rt("#h-sparkl").textContent=yt.sparks>1?"Spark \xD72":"Spark";let i=Math.min(3,Pi);document.querySelectorAll("#h-band i").forEach((e,n)=>e.classList.toggle("on",n<i)),Rt("#h-bandl").textContent=["Grab on the beat","Brushes in","Heartbeat in","Full band"][i],Rt("#h-br").textContent=at?`Echo \xB7 ${at.how?`the ghost plays ${at.how}`:"the gold ghost calls, you answer"} \xB7 ${at.inTime} of ${at.calls.length} in time`:Jt&&Jt.solver&&!Jt.done&&!yt.deaths?"Gold ghost: the solver\u2019s on-beat route":yt.deaths?`Snuffed ${yt.deaths}\xD7  \xB7  ${Wa(te.binds.restart[0])} restarts`:`${Wa(te.binds.pause[0])} pause \xB7 ${Wa(te.binds.restart[0])} restart`;let t=Rt("#h-hint");Ts&&!bt?(t.innerHTML=Tu("Move, jump or click to begin"),t.classList.add("on")):yt.hang?(t.innerHTML=Tu("Swing with {left} {right}, then press {jump} to let go, or click the next lantern."),t.classList.add("on")):t.classList.remove("on");for(let e of Cp){let n=Math.hypot(yt.x-e.x,(yt.y-e.y)*.6),r=Wt.project(e.x,e.y+.5);e.el.style.left=`${r.x/qa}px`,e.el.style.top=`${r.y/qa}px`,e.el.style.opacity=n<13&&Eu<=0?1:0}}function Rh(){if(vr==="mouse"&&!bt){let e=Wt.unproject(ze.x,ze.y);return[e.x,e.y,!0]}let i=(Qn("right")?1:0)-(Qn("left")?1:0),t=(Qn("up")?1:0)-(Qn("down")?1:0);return vr==="pad"&&Mn.aim&&(i=Mn.aim[0],t=Mn.aim[1]),!i&&!t&&(i=yt.facing*.8,t=1),[yt.x+i*6,yt.y+t*6,!1]}function Uv(){let[i,t]=Rh();return{lx:(Qn("right")?1:0)-(Qn("left")?1:0),ly:(Qn("up")?1:0)-(Qn("down")?1:0),jumpP:Tn.jump,jumpH:Qn("jump")||ze.right,grabP:Tn.grab,grabH:ze.down||Qn("grab"),ax:i,ay:t}}function Fv(i){let t=Wt.pal;for(let e of i)switch(e.e){case"attach":{let n=me.lanterns[e.i];bt||Pt.play("grab"),(!bt||bt.demo)&&(Pi=e.beat?Pi+1:0,Pt.layer=Math.min(3,Pi),ie.streak=Pi),Wt.sparkBurst(n.x,n.y,10,t.rope,4,.25),n.lit&&!i.some(r=>r.e==="ignite")&&(Wt.lanternViews[e.i].pulse=.5,bt||Pt.play("relight"));break}case"beat":{Pt.play("beat"),Wt.ringPulse(e.x,e.y,16761690,5.5),Wt.sparkBurst(yt.x,yt.y,14,16765562,6,.3),at||bs(e.x,e.y+1.2,Pi>1?`on beat \xD7${Pi}`:"on beat");break}case"ignite":{let n=me.lanterns[e.i],r=at&&(!bt||bt.demo)?qv(e.i):Ki[e.i];if(Pt.play("ignite",{m:r,beat:!!e.beat}),Wt.lanternViews[e.i].pulse=1.4,Wt.sparkBurst(e.x,e.y,46,n.type==="beacon"?t.beacon:t.lit,10,.4),Wt.ringPulse(e.x,e.y,t.lit,4.5),(!bt||bt.demo)&&Pt.ctx){let s=!!e.beat;Ri.push({s:r,hit:s,beacon:n.type==="beacon"}),s&&(xh++,Pt.harmony(xh),Wt.ringPulse(e.x,e.y,16774360,7),!at&&!i.some(a=>a.e==="beat")&&bs(e.x,e.y+1.2,"in time"))}at&&(!bt||bt.demo)&&Yv(e),Pt.progress=me.lanterns.filter(s=>s.lit).length/me.lanterns.length,n.type==="beacon"&&(Pt.flourish(Ch()),Pt.unlock()),Wt.shake(.28);break}case"offbeat":Pt.play("miss"),Wt.sparkBurst(e.x,e.y,8,9077106,3,.2),bs(e.x,e.y+1.2,"off beat \xB7 no spark");break;case"checkpoint":bt||Pt.play("checkpoint");break;case"release":bt||Pt.play("release");break;case"jump":bt||Pt.play("jump"),Wt.puff(yt.x,yt.y-.3,4,!1);break;case"land":bt||Pt.play("land",{v:e.v}),ie.landSquash=Math.min(1,e.v/18),e.v>9&&(Wt.puff(yt.x,yt.y-.3,6,!1),Wt.shake(Math.min(.3,e.v/60)));break;case"burst":bt||Pt.play("burst");for(let n=0;n<26;n++){let r=4+Math.random()*6,s=Math.atan2(-e.dy,-e.dx)+(Math.random()-.5)*1.2;Wt.glow.emit(e.x,e.y,0,Math.cos(s)*r,Math.sin(s)*r,0,.4+Math.random()*.3,.3,1,.75,.35,1,3,0)}Wt.ringPulse(e.x,e.y,16769184,3),Wt.kickDir(-e.dx,-e.dy,.25),Wt.shake(.15);break;case"snap":bt||Pt.play("snap"),Wt.sparkBurst(e.x,e.y,30,t.fragile,7,.3,14),Wt.shake(.3);break;case"death":Pi=0,Pt.layer=0,ie.streak=0,Nt.endless&&!bt&&(Xa=.7),bt||Pt.play("death"),Wt.puff(e.x,e.y+.3,26,!0),Wt.sparkBurst(e.x,e.y,14,16740400,5,.25),Wt.shake(.7);break;case"respawn":bt||Pt.play("respawn"),Wt.sparkBurst(yt.x,yt.y+.4,20,t.lit,4,.3,-2);break;case"cut":bt||Pt.play("release"),Wt.sparkBurst(e.x,e.y,8,Wt.pal.rope,3,.2);break;case"miss":{if(bt)break;Pt.play("miss");let[n,r]=Rh(),s=n-yt.x,a=r-yt.y,o=Math.hypot(s,a)||1;for(let l=0;l<8;l++){let u=l/8*2.2;Wt.glow.emit(yt.x+s/o*u,yt.y+a/o*u,0,s/o*3,a/o*3,0,.25,.12,1,.6,.3,.6,4,0)}break}case"finish":if(bt&&!bt.demo){bt.doneT=2.5;break}ee="finishing",Ji=0,Je&&(Je.won=!0),Pt.play("finish"),Wt.shake(.5),ie.wave={x:yt.x,y:yt.y,r:0};break}}function Ov(){return Tn.jump||Tn.grab||ze.down||["left","right","up","down","jump","grab"].some(Qn)}function Bv(i){if(ee==="finale"||ee==="menu"&&me.finished&&bt&&bt.demo)return;if(_h>0){_h-=i;return}if(Ts&&!bt)if(Ov())Ts=!1;else return;if(bt&&bt.demo&&bt.k===0&&bt.sub===0&&(!Pt.ctx||(bt.hinted||(bt.hinted=!0,Pt.hint(Ch())),bt.warm=(bt.warm||0)+i,bt.warm<1.5)))return;let t=(bt?1:te.speed)*Eh;Pt.scale=bt?1:te.speed,vs+=i*t;let e=0;for(;vs>=Lt.dt&&e<12;){vs-=Lt.dt,e++;let n;if(bt)bt.demo&&bt.k===0&&bt.sub===0&&(bt.started=!0),n=Kv();else{if(n=Uv(),n.grabH||(ys=!1),n.grabP&&yt.att<0&&Sr(me,yt,n.ax,n.ay)<0&&(ys=!0),ys&&!n.grabP&&yt.att<0&&yt.alive&&n.grabH){let s=Sr(me,yt,n.ax,n.ay);s>=0&&(n.grabP=!0,n.target=s,ys=!1)}yt.att>=0&&(ys=!1),n.grabP&&n.target===void 0&&(n.target=Sr(me,yt,n.ax,n.ay)),n.jumpP&&(n.burstDir=[n.ax-yt.x,n.ay-yt.y]),Qh(n),Je&&!me.finished&&ef(Je,n)}te.infiniteSparks&&!bt&&(yt.sparks=Math.max(yt.sparks,1),Je&&(Je.assist=!0)),te.speed!==1&&Je&&(Je.assist=!0),Jt&&kv();let r=nr(me,yt,n,[]);Tn.jump=!1,Tn.grab=!1,r.length&&Fv(r)}Dp()&&ee!=="finishing"&&Pt.lock(me.t+vs)}function Dp(){return!!yt&&(bt?!!(bt.demo&&bt.started):(ee==="play"||ee==="pause")&&!Ts)&&!me.finished}var Je=null,Jt=null,Ki=[];function Ch(){return Ki.filter((i,t)=>(Nt.lanterns[t][2]||{}).t!=="beacon")}var Lp=i=>`emberline.ghost2.${i}`;function kv(){if(Jt.solver){if(Jt.k>=Jt.path.length||Jt.w.finished){Jt.done=!0;return}if(at&&Wv())return;let i=nr(Jt.w,Jt.p,Za(Jt,Jt.p),[]);Jt.n=(Jt.n||0)+1;for(let t of i)t.e==="ignite"&&(at?Xv(t):t.beat&&Pt.ctx&&Pt.duet(Ki[t.i]));return}if(Jt.k>=Jt.data.s.length){Jt.done=!0;return}nr(Jt.w,Jt.p,nf(Jt.data,Jt.k++),[])}var yu={};function zv(i){if(i in yu)return yu[i];let t=xs[i],e=tn[i];if(!t||!e)return yu[i]=null;let n={path:t.path,k:0,sub:0},r=br(e),s=Mr(e),a=0,o=0;for(let l=0;l<14400&&!r.finished&&n.k<n.path.length;l++)for(let u of nr(r,s,Za(n,s),[]))u.e==="ignite"&&(o++,u.beat&&a++);return yu[i]=r.finished?{hit:a,n:o}:null}function Ih(i){let t=xs[i];return t?{solver:!0,path:t.path,k:0,sub:0,w:br(Nt),p:Mr(Nt)}:null}function Gv(i){let t=xs[i],e=tn[i];if(!t||!e)return null;let n={path:t.path,k:0,sub:0},r=br(e),s=Mr(e),a=[];for(let o=1;o<14400&&!r.finished&&n.k<n.path.length;o++)for(let l of nr(r,s,Za(n,s),[]))l.e==="ignite"&&r.lanterns[l.i].type!=="beacon"&&a.push({i:l.i,n:o});return a.length?a:null}function Hp(){let i=Gv(dn);i&&(Jt=Ih(dn),Jt&&(Jt.n=0,at={calls:i,st:i.map(()=>0),at:i.map(()=>0),note:i.map(t=>Ki[t.i]),ans:[],next:0,inTime:0,answered:0,lastQ:-1,lead:Cv,how:"",impro:0}))}function Vv(i){if(!(!at||!Jt)){for(let t=0;t<i&&Jt.k<Jt.path.length&&!Jt.w.finished;t++)nr(Jt.w,Jt.p,Za(Jt,Jt.p),[]),Jt.n++;for(;at.next<at.calls.length&&at.calls[at.next].n<=Jt.n;)at.st[at.next++]=4}}function jv(){return at.st.filter(i=>i>=2).length}function Wv(){let i=at.next;return i>=at.calls.length||at.calls[i].n-1>Jt.n?!1:i-jv()>=at.lead}function Xv(i){let t=at.calls.findIndex((n,r)=>r>=at.next&&n.i===i.i);if(t<0||(at.next=t+1,at.st[t]!==0))return;if(me.lanterns[i.i].lit){at.st[t]=4;return}if(t%3===0&&t>0&&at.ans.length){let n=at.calls.slice(t,t+3).length,r=Kh(Nt.d,at.ans.slice(-3),n);if(r.degs){for(let a=0;a<n;a++)at.note[t+a]=Tr(Nt.d,r.degs[a]);at.how=r.how,at.impro++;let s=at.ans.slice(-3).filter(a=>a.hit).length/Math.min(3,at.ans.length);at.lead=s===1?4:s>=.5?3:2,at.fresh=!0}}at.st[t]=1,at.at[t]=me.t,Pt.ctx&&Pt.call(at.note[t]);let e=me.lanterns[i.i];Wt.ringPulse(e.x,e.y,16761690,6),Wt.lanternViews[i.i]&&(Wt.lanternViews[i.i].pulse=Math.max(Wt.lanternViews[i.i].pulse||0,.8)),bs(e.x,e.y+1.2,at.fresh?`call \xB7 ${at.how}`:"call"),at.fresh=!1}function qv(i){if(!at)return Ki[i];let t=at.calls.findIndex((e,n)=>at.st[n]===1&&e.i===i);return t>=0?at.note[t]:Ki[i]}function Yv(i){if(me.lanterns[i.i].type==="beacon")return;let t=at.calls.findIndex((n,r)=>at.st[r]===1&&n.i===i.i);if(t<0){let n=at.calls.findIndex((r,s)=>s>=at.next&&r.i===i.i&&at.st[s]===0);n>=0&&(at.st[n]=4);return}for(let n=0;n<t;n++)at.st[n]===1&&(at.st[n]=4);at.answered++;let e=Jh(Nt.d,at.note[t]);if(at.ans.push({deg:e??3,hit:!!i.beat}),i.beat){at.st[t]=2,at.inTime++,Pt.ctx&&Pt.echo(at.note[t]),Wt.ringPulse(i.x,i.y,16771520,9);let n=at.st.slice(0,t+1).reverse().findIndex(s=>s!==2),r=n<0?t+1:n;bs(i.x,i.y+1.2,r>=3&&r%3===0?`echo \xD7${r}`:"echo")}else at.st[t]=3,bs(i.x,i.y+1.2,"late echo")}function $v(){if(!at||!me)return;for(let t=0;t<at.st.length;t++)at.st[t]===1&&me.t-at.at[t]>10&&(at.st[t]=4);let i=Math.floor(me.t/(ui*2));if(i!==at.lastQ&&(at.lastQ=i,!te.reducedMotion)){for(let t=0;t<at.st.length;t++)if(at.st[t]===1){let e=me.lanterns[at.calls[t].i];Wt.ringPulse(e.x,e.y,16761690,3.2)}}}function Zv(){if(Je=tf(),Je.strict=me.strict,Jt=null,!!te.ghost){try{let i=JSON.parse(localStorage.getItem(Lp(Nt.id))||"null");i&&i.s&&i.v===2&&(Jt={data:i,w:br(Nt,{strict:!!i.strict}),p:Mr(Nt),k:0})}catch{Jt=null}!Jt&&dn>=0&&(Jt=Ih(dn))}}function Jv(i){if(!(!Je||Je.assist||!i))try{localStorage.setItem(Lp(Nt.id),JSON.stringify({v:Je.v,s:Je.s,x:Je.x,strict:Je.strict,t:+yt.time.toFixed(2)}))}catch{}}function Au(){let i=Object.keys(gs).map(Number).filter(n=>tn[n]&&tn[n].d===0||n===4||n===8),t=bt?i[(i.indexOf(bt.level)+1)%i.length]:1,e=gs[t]||gs[0];$a(t in gs?t:0,!0),bt={level:t,path:e.path,k:0,sub:0,doneT:0},Rt("#hud").classList.remove("on")}function Kv(){return Za(bt,yt)}function Za(i,t){let e=i.path[i.k]||{lx:0},n={lx:e.lx,ly:e.ly||0,jumpP:i.sub===0&&!!e.jumpP,jumpH:!!e.jumpH,grabP:i.sub===0&&!!e.grabP,grabH:!!e.grabH,ax:t.x,ay:t.y+1,target:e.target,burstDir:e.burstDir};return i.sub++,i.sub>=12&&(i.sub=0,i.k++),n}function Mu(){return te.speed!==1||te.infiniteSparks||Je&&Je.assist}function Np(i){let t=Math.max(0,Math.floor(i?Nt.lanterns[Nt.lanterns.length-1][0]:yt.x)),e=me.lanterns.filter(a=>a.lit).length;sn.night=sn.night||{best:0,lit:0};let n=!Mu()&&t>(sn.night.best||0);n&&(sn.night.best=t,sn.night.lit=e),yr(),Rt("#res-lv").textContent=`Night Run \xB7 street ${Nt.seed}`,Rt("#res-title").textContent=i?"You outran the dark":"The dark caught you";let r=[[!0,Sn.flame(),"Distance",`${t} m${n?" \xB7 best":""}`],[e>0,Sn.lantern(),"Lanterns lit",`${e}`],[!0,Sn.clock(),"Time",`${yt.time.toFixed(1)}s`]];Rt("#res-grid").innerHTML=r.map(a=>`<div class="res-star got">${a[1]}<div class="l">${a[2]}</div><div class="v">${a[3]}</div></div>`).join(""),Rt("#res-tune").innerHTML=Fp(Ri),Ci(()=>Pt.reprise(Ri),1200),Rt("#res-story").textContent="",Rt("#res-note").textContent=`Your best tonight: ${sn.night.best} m. A new street is built every day.`;let s=document.querySelector("#results [data-act=next]");s.textContent="Run again",document.querySelector("#results [data-act=restart]").style.display="none",fn("results"),Rt("#hud").classList.remove("on"),ee="menu"}function Up(){if(Nt.endless){Np(!0);return}let i=qh({par:Ms(Nt)},me,yt);Mu()&&(i.par=!1);let t=Ri.filter(x=>x.hit).length,e=Math.max(3,Math.ceil(Ri.length/2));i.tune=t>=e;let n=sn.levels[Nt.id]||{},r=!Mu()&&(!n.best||yt.time<n.best);sn.levels[Nt.id]={done:!0,all:n.all||i.all,par:n.par||i.par,tune:n.tune||i.tune,best:r?+yt.time.toFixed(2):n.best,lit:Math.max(n.lit||0,i.lit),strict:n.strict||me.strict},yr(),Jv(r),Rv={st:i,newBest:r},Rt("#res-lv").textContent=`${Nt.id} \xB7 ${ci[Nt.d].name}${me.strict?" \xB7 strict time":""}${at?" \xB7 echo":""}`,Rt("#res-title").textContent=Nt.name;let s=[[i.done,Sn.flame(),"Beacon lit",`${yt.time.toFixed(2)}s${r?" \xB7 best":""}`],[i.all,Sn.lantern(),"Every lantern",`${i.lit} / ${i.total}`],[i.par,Sn.clock(),"Under par",`${Ms(Nt)}s`],[i.tune,Sn.note(),"In tune",`${t} / ${Ri.length}`]];Rt("#res-grid").innerHTML=s.map(x=>`<div class="res-star">${x[1]}<div class="l">${x[2]}</div><div class="v">${x[3]}</div></div>`).join("");let a=[...document.querySelectorAll("#res-grid .res-star")];s.forEach((x,g)=>Ci(()=>{x[0]&&(a[g].classList.add("got"),Pt.play("star",{i:g}))},350+g*320));let o=dn===tn.length-1,l="";Rt("#res-tune").innerHTML=Fp(Ri),wh||Ci(()=>Pt.reprise(Ri),1200);let u=tn.map(x=>x.d).lastIndexOf(Nt.d)===dn;Rt("#res-story").textContent=u&&ci[Nt.d].story[1]||"";let c=dn>=0?zv(dn):null,f=at?` Echo: you answered ${at.answered} of ${at.calls.length} calls, ${at.inTime} in time${at.impro?`; the ghost improvised ${at.impro} phrase${at.impro>1?"s":""} from your answers`:""}.`:"",h=at?f:c?` The AI solver lit ${c.hit} of ${c.n} in time here${t>=c.hit?", and you matched it.":"."}`:"",d=i.tune&&[" The rooftops hum your tune."," The storm carries your tune."," The clocks keep your time."][Nt.d]||"";Rt("#res-note").textContent=(Mu()?"Assist options were on: par and best time are not counted.":yt.deaths?`Snuffed out ${yt.deaths} time${yt.deaths>1?"s":""}. The city waited.`:"Never snuffed out.")+l+d+h;let p=document.querySelector("#results [data-act=next]");p.textContent=o?"See the city":"Next level",document.querySelector("#results [data-act=restart]").style.display="",fn("results"),Rt("#hud").classList.remove("on"),ee="menu"}function Fp(i){if(!i.length)return"";let t=520,e=84,n=Math.min(34,(t-40)/Math.max(1,i.length)),r=[0,1,2,3,4].map(a=>`<path d="M10 ${18+a*12}H${t-10}" stroke="#ffffff1f"/>`).join(""),s=i.map((a,o)=>{let l=26+o*n,u=72-a.s*2.5,c=a.hit?"#ffc35a":"#8a8172";return`<g class="nt" style="animation-delay:${(o*60/78/2+2.3).toFixed(2)}s"><path d="M${l+5} ${u} V${u-22}" stroke="${c}" stroke-width="1.6"/><ellipse cx="${l}" cy="${u}" rx="5.6" ry="4.2" transform="rotate(-20 ${l} ${u})" fill="${c}"/>${a.hit?`<circle cx="${l}" cy="${u}" r="9" fill="none" stroke="#ffc35a55"/>`:""}</g>`}).join("");return`<svg viewBox="0 0 ${t} ${e}" role="img" aria-label="Your run's melody: ${i.filter(a=>a.hit).length} of ${i.length} notes in time">${r}${s}</svg><div class="tune-l">Your street's song, played back \xB7 gold notes landed on the beat</div>`}function Qv(){let i=0,t=0,e=0;for(let n of tn){let r=sn.levels[n.id];r&&(e+=r.done?1:0,i+=r.best||0,t+=(r.done?1:0)+(r.all?1:0)+(r.par?1:0)+(r.tune?1:0))}Rt("#end-stats").innerHTML=`<div><b>${e}/${tn.length}</b><span>Streets lit</span></div><div><b>${t}/${tn.length*4}</b><span>Stars</span></div><div><b>${i.toFixed(1)}s</b><span>Best times total</span></div>`,fn("ending"),ie.camTarget=null}function bh(){let i=0;Rt("#districts").innerHTML=ci.map((t,e)=>{let n=tn.map((r,s)=>({Lv:r,i:s})).filter(r=>r.Lv.d===e).map(({Lv:r,i:s})=>{let a=sn.levels[r.id];i+=a?(a.done?1:0)+(a.all?1:0)+(a.par?1:0)+(a.tune?1:0):0;let o=te.unlockAll||s===0||(sn.levels[tn[s-1].id]||{}).done;return`<button class="lvl ${o?"":"locked"}" ${o?"":"disabled"} data-lvl="${s}"><span class="n">${r.id}</span><span>${r.name}<span class="t">${a&&a.best?`best ${a.best.toFixed(2)}s \xB7 par ${Ms(r)}s`:o?`par ${Ms(r)}s`:"locked"}</span></span>${Av(a)}</button>`}).join("");return`<div class="district"><h3>${t.name}</h3><p>${t.sub}</p>${n}</div>`}).join(""),Rt("#lv-total").textContent=`${i} / ${tn.length*4} stars`}function tb(i){let t="#ffb347",e="#7fa6ff";return i==="swing"?`<svg viewBox="0 0 200 86"><circle cx="100" cy="14" r="7" fill="${t}"/><path d="M100 14 L60 70" stroke="${t}" stroke-width="2"/><path d="M40 52 Q100 100 160 52" fill="none" stroke="#fff3" stroke-dasharray="4 4"/><circle cx="60" cy="72" r="6" fill="#f3e6cc"/></svg>`:i==="release"?`<svg viewBox="0 0 200 86"><circle cx="50" cy="14" r="6" fill="${t}"/><circle cx="160" cy="20" r="6" fill="${e}"/><path d="M20 40 Q50 95 90 45 Q120 10 150 25" fill="none" stroke="#fff6" stroke-dasharray="4 4"/><circle cx="90" cy="45" r="6" fill="#f3e6cc"/></svg>`:i==="climb"?`<svg viewBox="0 0 200 86"><circle cx="100" cy="12" r="7" fill="${t}"/><path d="M100 12 L100 70" stroke="${t}" stroke-width="2"/><path d="M120 60 L120 25 M114 33 L120 25 L126 33" stroke="#fff8" stroke-width="2" fill="none"/><circle cx="100" cy="70" r="6" fill="#f3e6cc"/></svg>`:i==="burst"?`<svg viewBox="0 0 200 86"><circle cx="60" cy="55" r="6" fill="#f3e6cc"/><path d="M66 50 L140 20" stroke="${t}" stroke-width="3" stroke-dasharray="2 6"/><circle cx="160" cy="16" r="6" fill="${e}"/><circle cx="60" cy="55" r="14" fill="none" stroke="${t}" opacity=".6"/></svg>`:i==="hazard"?'<svg viewBox="0 0 200 86"><path d="M30 30 l12 -14 l12 14 l-12 22z" fill="none" stroke="#7fe0ff" stroke-width="2"/><circle cx="100" cy="40" r="16" fill="#000" stroke="#a060ff" stroke-width="2"/><circle cx="94" cy="37" r="2.5" fill="#ff5a8a"/><circle cx="106" cy="37" r="2.5" fill="#ff5a8a"/><path d="M150 70 V20 M142 30 L150 20 L158 30 M170 70 V28 M162 38 L170 28 L178 38" stroke="#8fd0ff" stroke-width="2" fill="none"/></svg>':i==="rhythm"?`<svg viewBox="0 0 200 86"><circle cx="100" cy="43" r="8" fill="${t}"/><circle cx="100" cy="43" r="16" fill="none" stroke="#fff4d8" stroke-width="2"/><circle cx="100" cy="43" r="28" fill="none" stroke="#fff4d8" stroke-width="1.5" opacity=".45"/><circle cx="100" cy="43" r="40" fill="none" stroke="#fff4d8" stroke-width="1" opacity=".2"/><g transform="translate(150 24) scale(1.4)">${Sn.note().replace(/<\/?svg[^>]*>/g,"")}</g></svg>`:`<svg viewBox="0 0 200 86"><g transform="translate(14 20) scale(1.8)">${Sn.flame().replace(/<\/?svg[^>]*>/g,"")}</g><g transform="translate(60 20) scale(1.8)">${Sn.lantern().replace(/<\/?svg[^>]*>/g,"")}</g><g transform="translate(106 20) scale(1.8)">${Sn.clock().replace(/<\/?svg[^>]*>/g,"")}</g><g transform="translate(152 20) scale(1.8)">${Sn.note().replace(/<\/?svg[^>]*>/g,"")}</g></svg>`}function eb(){let i=[["swing","Swing",`Aim at a lantern and hold {click} (or ${Zi("grab")}). Let go to fly. ${Zi("up")} ${Zi("down")} climb or let out the line.`],["release","Carry momentum",`Release at the top of a swing for the longest flight, then grab the next lantern in the air. ${Zi("left")} ${Zi("right")} pump the swing.`],["burst","Spark burst",`In the air, press ${Zi("jump")} (or right click) to burst toward your aim. Grabbing a new lantern or landing gives the spark back.`],["hazard","The storm","Blue glass lanterns crack after a moment. Soot wraiths snuff you out. Wind pushes you around. In the Clockworks, the dark rises."],["rhythm","Grab on the beat","Grab as the ring closes, on the beat, and the line bites: a kick to your swing and a second spark. Each street\u2019s lanterns play its tune in order; keep time and the band joins in."],["rhythm","Echo","In Echo, the AI solver\u2019s gold ghost runs ahead and calls the tune, lantern by lantern. Answer each call: light the same lantern on the beat."],["stars","Four stars","Light the beacon, light every lantern, beat the par time, and light half the lanterns in time. Restart with "+Zi("restart")+"."]];Rt("#how").innerHTML=i.map(t=>`<div class="c">${tb(t[0])}<b>${t[1]}</b><p>${Tu(t[2])}</p></div>`).join("")}function Ya(){let i=(r,s)=>`<span class="seg" data-seg="${r}">${s.map(([a,o])=>`<button data-v="${a}" class="${String(te[r])===String(a)?"on":""}">${o}</button>`).join("")}</span>`,t=r=>i(r,[[!1,"Off"],[!0,"On"]]),e=(r,s,a,o)=>`<input type="range" data-rng="${r}" min="${s}" max="${a}" step="${o}" value="${te[r]}">`,n=Tv.map(([r,s])=>`<div class="opt"><label>${s}</label><button class="bind" data-bind="${r}">${(te.binds[r]||[]).map(Wa).join(" / ")||"-"}</button></div>`).join("");if(Rt("#opts").innerHTML=`
    <h4>Sound</h4>
    <div class="opt"><label>Music</label>${e("music",0,1,.05)}</div>
    <div class="opt"><label>Effects</label>${e("sfx",0,1,.05)}</div>
    <div class="opt"><label>Audio offset<small>If the beat sounds late, move right (${te.audioOffset||0} ms)</small></label>${e("audioOffset",-80,120,10)}</div>
    <h4>Comfort and access</h4>
    <div class="opt"><label>Reduced motion<small>No shake, flashes or beat pulses</small></label>${t("reducedMotion")}</div>
    <div class="opt"><label>Screen shake</label>${e("shake",0,1.5,.1)}</div>
    <div class="opt"><label>Colours<small>High contrast is colour-blind safe</small></label>${i("palette",[["ember","Ember"],["contrast","High contrast"]])}</div>
    <div class="opt"><label>Aim line</label>${t("aimLine")}</div>
    <div class="opt"><label>Ghost<small>Race your fastest run, or the solver\u2019s on-beat route until you have one</small></label>${t("ghost")}</div>
    <div class="opt"><label>Game speed<small>Slower gives more time to react</small></label>${i("speed",[[1,"100%"],[.85,"85%"],[.7,"70%"]])}</div>
    <div class="opt"><label>Endless sparks<small>Burst as often as you like</small></label>${t("infiniteSparks")}</div>
    <h4>Challenge</h4>
    <div class="opt"><label>Strict time<small>An off-beat grab costs your spark: play by ear</small></label>${t("strict")}</div>
    <div class="opt"><label>Open every level</label>${t("unlockAll")}</div>
    <div class="opt"><label>Graphics</label>${i("quality",[["high","High"],["medium","Medium"],["low","Low"]])}</div>
    <h4>Controls <span style="text-transform:none;letter-spacing:0;font-weight:500;color:#8f88a0">(click a key to change it; mouse: left swing, right burst)</span></h4>
    ${n}`,xr){let r=document.querySelector(`[data-bind=${xr.action}]`);r&&(r.classList.add("wait"),r.textContent="Press a key")}}function Op(){Pt.setVolumes(te.music,te.sfx),Pt.offset=(te.audioOffset||0)/1e3,Wt.setPalette(te.palette),Wt.resize(),document.body.classList.toggle("reduced",te.reducedMotion),yr()}Rt("#opts").addEventListener("click",i=>{let t=i.target.closest("button");if(!t)return;let e=t.closest("[data-seg]");if(e){let n=e.dataset.seg,r=t.dataset.v;r=r==="true"?!0:r==="false"?!1:isNaN(+r)?r:+r,te[n]=r,Pt.play("ui"),Op(),Ya(),n==="unlockAll"&&bh();return}t.dataset.bind&&(xr={action:t.dataset.bind},Ya())});Rt("#opts").addEventListener("input",i=>{let t=i.target.dataset.rng;t&&(te[t]=+i.target.value,Op())});var _s="title",nb="Three districts went dark. Light them back, one rooftop at a time.";function Mh(i,t){switch(Pt.init(),i!=="back"?Pt.play("uiok"):Pt.play("ui"),i){case"echo":ja=!0,_s="title",bh(),Rt("#lv-sub").textContent="Echo: the gold ghost calls the tune a few lanterns ahead. Light each lantern it calls, on the beat.",fn("levels");break;case"play":{ja=!1;let e=tn.findIndex(n=>!(sn.levels[n.id]||{}).done);yh(e<0?0:e);break}case"levels":hn==="title"&&(ja=!1,Rt("#lv-sub").textContent=nb),_s=hn==="pause"||hn==="results"||hn==="ending"?"title-from-game":"title",bh(),fn("levels");break;case"howto":_s=hn,eb(),fn("howto");break;case"options":_s=hn,Ya(),fn("options");break;case"back":_s==="pause"?fn("pause"):_s==="title-from-game"?yp():fn("title");break;case"resume":wp();break;case"restart":Ah();break;case"title":yp();break;case"night":ja=!1,vh();break;case"next":Nt&&Nt.endless?vh():dn>=tn.length-1?Qv():yh(dn+1);break;case"resetkeys":te.binds=JSON.parse(JSON.stringify(Th)),yr(),Ya();break;case"wipe":t&&t.dataset.confirm?(sn.levels={},yr(),t.textContent="Progress erased",delete t.dataset.confirm):t&&(t.dataset.confirm="1",t.textContent="Click again to erase");break}}function yp(){Cu(()=>{ee="menu",Rt("#hud").classList.remove("on"),Au(),fn("title")})}Rt("#ui").addEventListener("click",i=>{let t=i.target.closest("[data-act]");if(t){Mh(t.dataset.act,t);return}let e=i.target.closest("[data-lvl]");e&&!e.disabled&&yh(+e.dataset.lvl)});Rt("#ui").addEventListener("mouseover",i=>{let t=i.target.closest(".btn, .lvl");t&&t!==document.activeElement&&!t.disabled&&t.focus({preventScroll:!0})});var vp=null;Rt("#ui").addEventListener("focusin",i=>{i.target!==vp&&i.target.matches(".btn, .lvl")&&(vp=i.target,Pt.play("ui"))});function Sh(i){if(!hn)return;if(i.code==="Escape"){if(xr)return;if(hn==="pause")wp();else{if(hn==="title")return;Mh(hn==="results"?"levels":"back")}return}let t=[...document.querySelectorAll(`#${hn} .btn:not(:disabled), #${hn} .lvl:not(:disabled), #${hn} .bind, #${hn} .seg button, #${hn} input`)],e=t.indexOf(document.activeElement);if(["ArrowDown","ArrowUp","KeyS","KeyW"].includes(i.code)&&document.activeElement?.type!=="range"){i.preventDefault();let n=i.code==="ArrowDown"||i.code==="KeyS"?1:-1,r=t[(e+n+t.length)%t.length];r&&r.focus()}i.code==="Space"&&document.activeElement&&document.activeElement.click&&(i.preventDefault(),document.activeElement.click())}function bp(i){let t=ui*i;return(me.t+vs)%t/t}var Su=performance.now(),gh=0,vu=0;function ib(i){ee==="play"&&(vu+=i,i>1/40&&gh++,vu>3&&(gh>vu*30&&te.quality!=="low"&&(te.quality=te.quality==="high"?"medium":"low",Wt.resize(),yr()),vu=0,gh=0))}function Bp(i){ib((i-Su)/1e3);let t=Math.min(.05,(i-Su)/1e3);if(Pv(t),Su=i,Pu+=t,(ee==="play"||ee==="finishing"||bt)&&Bv(t),bt&&!bt.demo&&bt.doneT>0&&(bt.doneT-=t,(bt.doneT<=0||bt.k>bt.path.length+30)&&Au()),bt&&!bt.demo&&bt.k>bt.path.length+30&&Au(),ee==="finishing"&&(Ji+=t,Eh=Ji<1.2?.3:.6,ie.wave.r+=t*(18+Ji*30),ie.bloomBoost=Math.max(0,.4-Ji*.15),Nt.finale&&!bt?.skipFinale&&Ji>2.4?Iv():Ji>2.6&&Up()),ee==="finale"&&Ce)Lv(t);else if(yt){let e=ee==="play"&&Ts&&!bt||!!(bt&&bt.demo&&!bt.started);ie.zoom=e?.56:1,ie.zoomRate=e?1.6:1.3,ie.wick=e?1.3:1,ie.closeCam=e?[yt.x,yt.y+.9]:null}if(ee==="play"&&$v(),ee==="menu"&&ie.wave&&(ie.wave.r+=t*30),Eu>0&&(Eu-=t),Xa>0&&ee==="play"&&(Xa-=t,Xa<=0&&Np(!1)),ie.deadVis=yt&&!yt.alive?0:1,ie.landSquash=Math.max(0,(ie.landSquash||0)-t*6),yt){if(bt&&!bt.demo)ie.target=-1,ie.camTarget=[yt.x-(Wt.w>900?7:2),yt.y+1.2],ie.mouseAim=!1;else{ie.camTarget=ie.finaleCam||ie.closeCam||null;let[n,r,s]=Rh();ie.aim=[n,r],ie.mouseAim=s&&ee==="play",ie.target=yt.att<0&&yt.alive&&ee==="play"?Sr(me,yt,n,r):-1}ie.ghost=Jt&&!Jt.done&&(!bt||bt.demo)?Jt:null;let e=Dp();ie.beat=te.reducedMotion?0:e?Math.exp(-bp(2)*5):Pt.beatPulse(),ie.phase=e?bp(1):Pt.ctx?Pt.eighthPhase():-1,ie.sparks=yt.sparks,Wt.frame(t,me,yt,ie),Pt.update(t,Math.hypot(yt.vx,yt.vy),yt.wind,yt.att>=0,ee!=="play"&&ee!=="finishing"),(ee==="play"||ee==="finishing")&&(Nv(),Hv(t))}_r||requestAnimationFrame(Bp)}var Kn=new URLSearchParams(location.search).get("demo"),kp=!!new URLSearchParams(location.search).get("duet"),zp=!!new URLSearchParams(location.search).get("echo"),Mp=zp&&fh[Kn]?fh:!kp&&new URLSearchParams(location.search).get("beat")&&xs[Kn]?xs:gs;Kn!==null&&Mp[Kn]?($a(Kn==="N"?mh(20261221,150):+Kn),_r||Pt.init(),bt={level:Kn==="N"?"N":+Kn,path:Mp[Kn].path,k:0,sub:0,doneT:0,demo:!0},kp&&(Jt=Ih(+Kn)),zp&&(Hp(),Vv(+new URLSearchParams(location.search).get("lead")||0),Ip()),ee="play",fn(null),Rt("#hud").classList.add("on"),Nt.endless?wu("Night Run \xB7 a new street every day","The dark is behind you",1500):wu(`${Nt.id} \xB7 ${ci[Nt.d].name}`,Nt.name,1500)):(Au(),fn("title"));document.body.classList.toggle("reduced",te.reducedMotion);requestAnimationFrame(i=>{Su=_r?0:i,_r||requestAnimationFrame(Bp);let t=Rt("#boot");t.style.opacity=0,setTimeout(()=>t.remove(),700)});})();

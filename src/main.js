import {Reflector} from 'three/addons/objects/Reflector.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=id=>document.getElementById(id), TAU=Math.PI*2, V=(...a)=>new T.Vector3(...a);
let seed=879;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rnd()*a.length)],clamp=T.MathUtils.clamp;
if(!$('view').getContext('webgl2',{antialias:true,powerPreference:'high-performance'})){document.body.innerHTML='<p style="padding:3em">浏览器未能启用 WebGL 2，请用开启硬件加速的 Edge 或 Chrome 打开。</p>';throw Error('WebGL 2 unavailable')}
const scene=new T.Scene,cam=new T.PerspectiveCamera(55,1,.025,35),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',canvas:$('view')});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
function resize(){let w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.fov=clamp(Math.atan(.94/cam.aspect)*360/Math.PI,51,78);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,2000/w));renderer.setSize(w,h,false)}
onresize=resize;resize();
const world=new T.Group;scene.add(world);
function group(p,x=0,y=0,z=0,ry=0){let g=new T.Group;p.add(g);g.position.set(x,y,z);g.rotation.y=ry;return g}
function texture(w,h,paint,noise=0){
let c=document.createElement('canvas');c.width=w;c.height=h;let d=c.getContext('2d');paint(d,w,h);
if(noise){let data=d.getImageData(0,0,w,h),a=data.data;for(let i=0;i<a.length;i+=4){let k=(rnd()-.5)*noise;for(let j=0;j<3;j++)a[i+j]+=k}d.putImageData(data,0,0)}
let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const mats=new Map;
function mat(c,opt={}){return new T.MeshLambertMaterial({color:c,...opt})}
function basic(c,o={}){return new T.MeshBasicMaterial({color:c,...o})}
function material(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,mat(c));return mats.get(c)}
const cube=new T.BoxGeometry,ball=new T.SphereGeometry(1,16,12),tile=new T.PlaneGeometry;
function mesh(p,geo,c,x,y,z){let m=new T.Mesh(geo,material(c));p.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
function box(p,c,x,y,z,w,h,l,r=0){let m=mesh(p,r?new RoundedBoxGeometry(w,h,l,2,r):cube,c,x,y,z);if(!r)m.scale.set(w,h,l);return m}
function plane(p,c,x,y,z,w,h,rx=0,ry=0){let m=mesh(p,tile,c,x,y,z);m.scale.set(w,h,1);m.rotation.set(rx,ry,0);m.castShadow=false;return m}
function ell(p,c,x,y,z,w,h,l){let m=mesh(p,ball,c,x,y,z);m.scale.set(w,h,l);return m}
function cyl(p,c,x,y,z,r,h,b=r,n=24){return mesh(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z)}
function rod(p,c,a,b,r,r2=r,n=10){let d=V(...b).sub(V(...a)),m=cyl(p,c,...V(...a).addScaledVector(d,.5).toArray(),r2,d.length(),r,n);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
function ring(p,c,x,y,z,r,t,rx=0,ry=0){let m=mesh(p,new T.TorusGeometry(r,t,8,40),c,x,y,z);m.rotation.set(rx,ry,0);return m}
function curve(p,c,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),20,r,8,false),c,0,0,0)}
function glow(d,x,y,w,h,color){d.save();d.translate(x,y);d.scale(w,h);let g=d.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent');d.fillStyle=g;d.fillRect(-1,-1,2,2);d.restore()}
const shadowTex=texture(128,128,d=>glow(d,64,64,64,64,'#1d0c08'));
const shadows={};function shade(p,x,y,z,w,l,o=.56){let c=shadows[o]??=basic(0xffffff,{map:shadowTex,transparent:true,depthWrite:false,opacity:o});let m=plane(p,c,x,y+.004,z,w,l,-Math.PI/2);m.receiveShadow=false;return m}
function grain(base,strokes=2000){return texture(512,256,(d,w,h)=>{d.fillStyle=base;d.fillRect(0,0,w,h);for(let i=0;i<strokes;i++){d.fillStyle=rnd()<.5?'#55240919':'#fffada21';d.fillRect(rnd()*w,rnd()*h,rnd()*130+4,rnd()*1.8)}},9)}
const oak=mat('white',{map:grain('#ca9056')}),darkwood=mat('white',{map:grain('#75442e')}),lightwood=mat('white',{map:grain('#eab779')}),coal=0x302e35,iron=0x22232a,brass=0xdca052,cream=0xfff1d9;
const palette=[0x9e4942,0x33808b,0x465069,0xe6a046,0x79918c,0xeee0be,0x6d3f41,0x33535f,0xc56a48];
function floor(x,z,w,l,t){plane(world,mat('white',{map:t}),x,0,z,w,l,-Math.PI/2)}
const plank=texture(2048,2048,(d,w,h)=>{d.fillStyle='#784528';d.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){let off=rnd()*520;for(let y=-off;y<h;y+=512){
d.fillStyle=pick(['#dca06f','#d89f6d','#e3ae7b','#e9b989','#d8a475','#e4ad7a']);d.fillRect(x+1,y+1,62,510);
d.fillStyle='#ffe1b780';d.fillRect(x+1,y+2,1.5,510);
for(let i=0;i<95;i++){d.fillStyle=pick(['#84371b14','#fff4d120','#9955351a']);d.fillRect(x+2+rnd()*59,y+rnd()*400,1+rnd(),rnd()*105)}
}}},12);
floor(2.675,1.05,5.35,9.3,plank);
floor(-2.675,3.25,5.35,4.9,texture(1024,1024,(d,w,h)=>{d.fillStyle='#b8afa5';d.fillRect(0,0,w,h);for(let i=0;i<900;i++)glow(d,rnd()*w,rnd()*h,10+rnd()*120,30+rnd()*50,pick(['#67524113','#fff9ef20']))},25));
floor(-2.675,-1.4,5.35,4.4,texture(1536,1260,(d,w,h)=>{d.fillStyle='#988a78';d.fillRect(0,0,w,h);for(let x=0;x<w;x+=153.6)for(let y=0;y<h;y+=157.5){d.fillStyle=pick(['#f7eedb','#f1e9da','#fffaed']);d.beginPath();for(let [u,v] of [[1,31],[31,1],[122,1],[152,31],[152,126],[122,156],[31,156],[1,126]])d.lineTo(x+u,y+v);d.fill();d.fillStyle='#b1a293';d.beginPath();for(let [u,v] of [[0,29],[29,0],[0,-29],[-29,0]])d.lineTo(x+u,y+v);d.fill()}},10));
const H=4.12, outline=[[-5.35,-3.6],[5.35,-3.6],[5.35,2.2],[2.7,4.85],[0,5.7],[-5.35,5.7]];
function brick(red){let t=texture(1024,1024,(d,w,h)=>{
d.fillStyle=red?'#d29b75':'#e6d8bb';d.fillRect(0,0,w,h);
for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
let x=i*128+(j%2)*64,y=j*h/24;
d.fillStyle=red?pick(['#b66544','#b25d3a','#be714c','#c5784e','#af5938','#a65339','#bc6744']):pick(['#baa585','#c9b591','#d0bc9a','#b9a482','#bca889','#c7b795']);
d.beginPath();d.roundRect(x+2,y+2,124,39,3);d.fill();d.fillStyle='#ffe8b83a';d.fillRect(x+4,y+2,120,1.7);d.fillStyle='#48231536';d.fillRect(x+3,y+39,122,2);
for(let a=0;a<38;a++){d.fillStyle=pick(['#6329110c','#fff1d30e']);d.fillRect(x+3+rnd()*100,y+3+rnd()*31,rnd()*20,6)}
}},23);return t}
const bricks=[brick(false),brick(true)],wallGlow=texture(64,512,(d,w,h)=>{let g=d.createLinearGradient(0,0,0,h);for(let [k,v] of [[0,.58],[.12,.15],[.45,0],[.68,.06],[.77,.39],[.8,.03],[1,.7]])g.addColorStop(k,'rgba(36,14,9,'+v+')');d.fillStyle=g;d.fillRect(0,0,w,h)});
const aoWall=basic('white',{map:wallGlow,transparent:true,depthWrite:false}),panels=0x414045;
function wall(a,b,red){
let dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz),p=group(world,(a[0]+b[0])/2,0,(a[1]+b[1])/2,-Math.atan2(dz,dx)),t=bricks[+red].clone();t.repeat.set(w/3.48,H/3.48);
const isWindow=a===outline[5];
function panel(c,z){
if(!isWindow)return plane(p,c,0,H/2,z,w+.006,H);
const s=new T.Shape();s.moveTo(-w/2-.003,0);s.lineTo(w/2+.003,0);s.lineTo(w/2+.003,H);s.lineTo(-w/2-.003,H);s.closePath();
let cut=new T.Path;cut.moveTo(-4.07,1.015);cut.lineTo(-4.07,3.52);cut.lineTo(-1.13,3.52);cut.lineTo(-1.13,1.015);cut.closePath();s.holes.push(cut);
const g=new T.ShapeGeometry(s),pos=g.attributes.position;
for(let i=0;i<pos.count;i++)g.attributes.uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/H);
mesh(p,g,c,0,0,z).castShadow=false}
panel(mat('white',{map:t}),0);
box(p,panels,0,.47,.026,w,.94,.05);box(p,coal,0,.94,.053,w,.045,.065);box(p,iron,0,.06,.056,w,.12,.06);
panel(aoWall,.095);shade(p,0,0,0,w*1.42,1,.69);return p}
wall(outline[0],[-.38,-3.6],false);wall([-.38,-3.6],outline[1],true);
let right=wall(outline[1],outline[2],true),entry=wall(outline[2],outline[3],true),angled=wall(outline[3],outline[4],true),front=wall(outline[4],outline[5],false),left=wall(outline[5],outline[0],false);
box(world,coal,-.38,H/2,-3.48,.36,H,.28);
box(world,0x654c3b,0,H+.055,1.05,10.8,.1,9.4);
for(let x=-5.25;x<5.35;x+=.356)box(world,0x513a30,x,H-.078,1.05,.115,.165,9.36);
const hits=[],obs=[],updates=[];
function block(x,z,w,l){obs.push([x-w/2,z-l/2,x+w/2,z+l/2])}
function action(p,label,fn){hits.push({p,label,fn})}
function door(){
let g=group(entry,.155,0,.108);
const frame=0x302a2b,doorSkin=mat(0x5c5657,{map:texture(128,256,(d,w,h)=>{let v=d.createLinearGradient(0,0,w,h);v.addColorStop(0,'#e4e3e3');v.addColorStop(.6,'#ffffff');v.addColorStop(1,'#f4f3f4');d.fillStyle=v;d.fillRect(0,0,w,h)})});
box(g,frame,0,1.382,0,2.297,2.764,.099);
for(let s of [-1,1]){
box(g,doorSkin,s*.542,1.327,.068,1.07,2.643,.072,.012);
box(g,0x72655a,s*1.096,1.335,.082,.013,2.67,.019);
box(g,0x2f2829,s*.136,1.177,.108,.051,.378,.01,.005);
box(g,0xab9171,s*.136,1.177,.116,.02,.337,.008,.003)}
box(g,0x756558,0,.012,.114,2.19,.024,.143);
box(g,frame,-.119,2.753,.088,2.996,.114,.168,.01);
box(g,0x66564b,-.119,2.774,.173,2.985,.018,.006);
box(g,0x322d2f,-.114,3.066,.021,3.037,.495,.08);
box(g,0x594e49,-.114,3.057,.071,2.981,.383,.04);
box(g,frame,0,2.857,.087,2.379,.05,.092);
box(entry,0x3e3534,-1.393,1.873,.093,.58,.955,.077,.008);
plane(entry,mat('white',{map:texture(128,192,(d,w,h)=>{let v=d.createLinearGradient(0,0,w,h);v.addColorStop(0,'#49617f');v.addColorStop(.55,'#86a7c8');v.addColorStop(1,'#474f68');d.fillStyle=v;d.fillRect(0,0,w,h);glow(d,49,104,69,89,'#d9f1ff73')},7)}),-1.393,1.873,.135,.443,.816);
action(g,()=>'回到全景',()=>go(0))}
const bulbs=basic(0xfff8ce),lampGlow=basic(0xffb955,{map:texture(256,256,d=>glow(d,128,128,128,128,'white')),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55});
door();
function aura(p,x,y,z,w,h){let m=plane(p,lampGlow,x,y,z,w,h);m.receiveShadow=false}
box(world,coal,0,3.02,-3.48,10.65,.056,.062);
for(let x of [-4.97,-2.83,-.92,.16,2.22,4.68]){
ell(world,bulbs,x,2.955,-3.37,.085,.086,.085);aura(world,x,2.71,-3.48,2.35,2.92);aura(world,x,2.96,-3.265,.52,.52)}
function pendant(x,y,z,r){
let g=group(world,x,y,z);
cyl(g,iron,0,(H-y)/2,0,.012,H-y);
let profile=[[.028,1.32],[.065,1.31],[.078,1.08],[.23,1.01],[.46,.87],[.73,.63],[.92,.35],[1,.03],[1,0],[.94,0],[.84,.31],[.68,.55],[.45,.75],[0,.8]];
mesh(g,new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u*r,v*r)),40),coal,0,0,0);cyl(g,bulbs,0,.001,0,r*.917,.004);ell(g,bulbs,0,.01,0,r*.29,r*.16,r*.29);
action(g,()=>lit?'关灯':'开灯',toggle)}
pendant(-1.57,2.27,-.53,.356);
for(let i=0;i<5;i++){pendant(4.27+i*.16,[2.35,2.11,2.25,2.96,2.76][i],[-1.86,-1.4,-.92,-1.57,-.78][i],.119);aura(right,[ -1.86,-1.4,-.92,-1.57,-.78][i]+.7,1.98,.11,1.65,2.54)}
const hemi=new T.HemisphereLight(0xfff6ee,0xffdcc6,1.58),sun=new T.DirectionalLight(0xffedd5,1.78);
scene.add(hemi,sun,sun.target);sun.position.set(-3,7,4.6);sun.target.position.set(.25,0,-1);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.5,far:25});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00027;sun.shadow.normalBias=.015;
const lamps=[[-2.382,2.69,-2.086,3.35],[2.26,2.73,-2.58,5],[4.22,2.14,-1.2,2.25],[-1.57,2.31,-.52,3.2],[3.29,3.602,2.662,2.1],[-4.81,2.47,3.75,4.9]].map(([x,y,z,i])=>{let l=new T.PointLight(0xffcf88,i,5,2);l.position.set(x,y,z);scene.add(l);l.userData.i=i;return l});
let lit=true,brightness=1;
function toggle(){lit=!lit;$('lights').classList.toggle('off',!lit);flash(lit?'暖灯已打开':'夜间模式')}
function lighting(){brightness+=(+lit-brightness)*.13;let b=brightness;hemi.intensity=.86+b*.7;hemi.color.set(0x99b6ff).lerp(new T.Color(0xfff6ee),b);sun.intensity=.61+1.1*b;sun.color.set(0x94bdff).lerp(new T.Color(0xffedd5),b);for(let l of lamps)l.intensity=l.userData.i*b;bulbs.color.set(0x454454).lerp(new T.Color(0xfff8ce),b);lampGlow.opacity=.34*b;for(let fn of updates)fn(b)}

function pile(p,x,y,z,count,s=1){let g=group(p,x,y,z);g.scale.setScalar(s);
for(let i=0;i<count;i++){let a=group(g,0,i*.048,0,(rnd()-.5)*.24),c=pick(palette);box(a,c,0,.024,0,.32,.047,.233);box(a,0xf2dcb8,.006,.024,.007,.314,.032,.227);box(a,c,-.148,.024,0,.025,.045,.234)}}
function books(p,x,y,z,count,s=1){let a=group(p,x,y,z);a.scale.setScalar(s);for(let i=0;i<count;i++){
let h=.205+rnd()*.114,c=pick(palette);box(a,c,i*.053,h/2,0,.05,h,.2);
box(a,0xffebcd,i*.053,h,.0,.036,.002,.188);for(let k of [.04,h-.04])box(a,brass,i*.053,k,.101,.043,.009,.002)}}
function art(p,x,y,z,w,h,style=0){
let a=group(p,x,y,z);box(a,0x3f302b,0,0,0,w,h,.064,.008);
let t=texture(384,512,(d,W,L)=>{d.fillStyle='#f7ead1';d.fillRect(0,0,W,L);
d.save();d.translate(26,26);d.scale(.865,.897);if(!style){for(let i=0;i<6;i++){d.fillStyle=['#342f33','#d6b48a','#f28c65','#f8edd3','#437085','#e6a2a2'][i];d.fillRect(i%2*192,Math.floor(i/2)*171,192,171)}
d.fillStyle='#eee6d6';for(let i=0;i<8;i++)for(let j=0;j<7;j++)if((i+j)%2)d.fillRect(i*24,j*24,24,24);d.fillStyle='#242f3d';d.translate(194,260);d.rotate(.58);for(let i=-3;i<=3;i++)d.fillRect(12*i,-91,8,193)
}else if(style===1){let g=d.createLinearGradient(0,0,0,512);g.addColorStop(0,'#373654');g.addColorStop(.64,'#ef8455');g.addColorStop(1,'#fad368');d.fillStyle=g;d.fillRect(0,0,384,512);d.fillStyle='#ffdfa2';d.beginPath();d.arc(237,205,76,0,TAU);d.fill();
for(let i=0;i<4;i++){d.fillStyle=['#a6554c','#713e49','#42334b','#29263b'][i];d.beginPath();d.moveTo(0,512);for(let j=0;j<17;j++)d.lineTo(j*24,255+i*58-rnd()*50+Math.sin(j*.32+i)*40);d.lineTo(384,512);d.fill()}
d.fillStyle='#fcefcb';d.font='bold 32px Georgia';d.fillText('DUSK',34,468)
}else if(style===2){d.fillStyle='#433033';d.fillRect(0,0,384,512);d.fillStyle='#ed785c';d.beginPath();d.arc(193,271,136,0,TAU);d.fill();d.fillStyle='#fff3d8';d.textAlign='center';d.font='bold 92px Arial';d.fillText('TRUST',192,136);d.fillText('ME',192,223);for(let i=0;i<11;i++)d.fillRect(104,330+i*10,171,4)
}else{d.fillStyle='#b5b099';d.fillRect(0,0,384,512);d.fillStyle='#d55535';d.beginPath();d.arc(192,201,119,0,TAU);d.fill();d.rotate(-.65);for(let i=0;i<6;i++){d.fillStyle=['#ede2cc','#242732','#4b6760'][i%3];d.fillRect(-358,253+i*21,650,15)}}
d.restore()},12);
plane(a,mat(0xffffff,{map:t}),0,0,.034,w-.062,h-.062);return a}
function shelf(p,x,z,w,h,l,cols,rows,rot=0){
let a=group(p,x,0,z,rot),cw=(w-.04)/cols,ch=(h-.04)/rows;
if(cols!==6)box(a,darkwood,0,h/2,-l/2-.01,w-.01,h-.01,.02);
for(let i=0;i<=cols;i++)box(a,oak,-w/2+.02+i*cw,h/2,0,.04,h-.006,l-.004);
for(let j=0;j<=rows;j++){box(a,oak,0,.02+j*ch,0,w,.04,l);
if(j<rows)for(let i=0;i<cols;i++){let u=-w/2+.04+i*cw,v=.04+j*ch;shade(a,u+cw/2,v,0,cw*1.35,l*1.5);if(rnd()>.33)books(a,u+.046,v,cols===6?.106:.026,Math.floor((cw-.1)/.062),1.1);else pile(a,u+cw*.46,v,cols===6?.084:.02,4,1.15)}}
shade(a,0,0,0,w*1.43,l*2.8);return a}
shelf(world,-.26,-1.57,3.55,1.52,.47,6,4,-Math.PI/2);block(-.26,-1.57,.48,3.55);
shelf(world,-4.63,1.38,1.41,.82,.59,2,2);block(-4.63,1.38,1.41,.59);
shelf(world,.415,-3.12,.79,.57,.58,1,1);block(.415,-3.12,.79,.58);art(world,.4,.872,-3.23,.42,.59,3).rotation.x=-.13;
function surface(p,c,n,m,fn){
let geo=new T.PlaneGeometry(1,1,n,m),pos=geo.attributes.position;
for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)pos.setXYZ(j*(n+1)+i,...fn(i/n,j/m));geo.computeVertexNormals();return mesh(p,geo,c,0,0,0)}
function cloth(c){let t=texture(256,256,(d,w,h)=>{d.fillStyle='#fafafa';d.fillRect(0,0,w,h);d.fillStyle='#bbbbbb35';for(let i=0;i<w;i+=3){d.fillRect(i,0,1,h);d.fillRect(0,i,w,1)}},14);t.repeat.set(4,4);return mat(c,{map:t,side:T.DoubleSide})}
function bed(x,z,w,isLeft){
let p=group(world,x,0,z),l=2.64;
block(x,z,w+.1,l+.02);shade(p,0,0,0,w*1.72,4.37,.82);shade(p,0,0,.13,w*1.46,l*1.33,.82);
for(let s of [-1,1])for(let k of [-1,1])box(p,darkwood,s*(w/2-.13),.14,k*1.19,.115,.28,.115);
box(p,oak,0,.281,0,w,.17,l,.028);box(p,0xfdf7ea,0,.43,0,w-.05,.24,2.57,.098);
for(let j=0;j<5;j++)box(p,isLeft?oak:lightwood,0,.345+.125*j,-1.29,w+.05,.122,.096,.011);
if(isLeft)box(p,oak,0,.945,-1.3,w+.13,.066,.323,.026);
for(let s of [-1,1]){
let a=group(p,s*w*.225,.623,-.906,s*.052);a.rotation.x=.17;let cushion=box(a,0xfff8e9,0,0,0,w*.437,.22,.57,.109);
let pos=cushion.geometry.attributes.position;for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);pos.setY(i,y*(1.32-x*x*2.3-z*z*3.12)+.01*Math.cos(x*16+z*6))}cushion.geometry.computeVertexNormals()}
let cover=cloth(isLeft?0xf4e5cb:0x9da2ab),throwMat=cloth(isLeft?0xdac3a0:0x333743);
function drape(u,v){
let q=u*2-1,b=Math.abs(q),edge=Math.max(0,(b-.813)/.187),X=q*w*.603-Math.sign(q)*edge**1.6*.092;
let Z=-.727+v*1.951+.037*Math.cos(q*5+1.6*v)+.019*Math.sin(q*11+v*3);
let Y=.697+.084*Math.exp(-v*11)-.314*edge**1.69+.016*Math.sin(q*7-v*5)+.009*Math.cos(q*16+v*4)+.009*Math.sin(v*13+q*4)+.004*Math.sin(q*31+Math.sin(v*10))-.033*b;
return [X,Y,Z]}
surface(p,cover,86,44,drape);
for(let v of [0,1])surface(p,cover,86,8,(u,t)=>{let [x,y,z]=drape(u,v);return [x,y-.138*t,z+(v?1:-1)*(.039*Math.sin(t*3.14)-.03*t)]});
surface(p,throwMat,86,22,(u,v)=>{let [x,y,z]=drape(u,(isLeft?.76:.45)+v*(isLeft?.175:.32)+.019*Math.sin(u*7+v));return [x*1.018,y+.023+.009*Math.sin(v*3.14)-.048*Math.abs(2*u-1)**19,z]});
if(!isLeft)for(let i=-1;i<=1;i++)pile(p,i*.437,0,1.398,3+Math.abs(i),1.21);
action(p,()=>'坐在床边',()=>sit(x,z,isLeft))}
bed(-4.35,-2,1.79,true);bed(2.06,-2,2.16,false);
box(world,0xb2a056,-3.091,.011,-.56,.5,.02,1.78,.009);
for(let i=0;i<16;i++)box(world,0xdfc879,-3.31+i*.029,.012,.36,.013,.01,.089);
function desk(x,z,w,ry){let p=group(world,x,0,z,ry);shade(p,0,0,0,w*1.47,1.55);
box(p,lightwood,0,.836,0,w,.088,.828,.02);box(p,coal,0,.768,0,w-.105,.062,.663);
for(let k of [-1,1])for(let s of [-1,1]){box(p,iron,k*(w/2-.094),.388,s*.299,.059,.776,.059);shade(p,k*(w/2-.094),0,s*.299,.39,.39)}
block(x,z,ry?.84:w,ry?w:.84);
let a=group(p,w/2-.285,.882,-.18);cyl(a,coal,0,.037,0,.119,.065);
rod(a,coal,[0,.04,0],[.092,.369,0],.019);rod(a,coal,[.092,.369,0],[-.226,.598,0],.018);
let head=group(a,-.232,.57,0);head.rotation.z=-.58;cyl(head,coal,0,0,0,.039,.135,.155);cyl(head,bulbs,0,-.069,0,.145,.005);
action(a,()=>lit?'关灯':'开灯',toggle);
let c=group(p,0,0,.785,ry?-.23:.08);
if(ry){box(c,0xe64d34,0,.476,0,.543,.096,.53,.046);
box(c,0xe64d34,0,.718,.224,.51,.561,.105,.05).rotation.x=.14;cyl(c,iron,0,.287,0,.041,.374);for(let i=0;i<5;i++){let k=group(c,0,0,0,i*TAU/5);rod(k,iron,[0,.133,0],[.32,.078,0],.027);ell(k,coal,.32,.043,0,.048,.048,.034)}
}else{cyl(c,0x473936,0,.48,0,.291,.076);for(let i of [-1,1])for(let j of [-1,1])rod(c,iron,[i*.199,0,.199*j],[i*.142,.478,.142*j],.019);
for(let i of [-1,1])rod(c,iron,[i*.11,.47,.232],[i*.11,.89,.258],.016);
box(c,lightwood,0,.872,.261,.612,.233,.077,.038)}
shade(c,0,0,0,1.03,1.03);block(x+(ry?-.785:0),z+(ry?0:.785),.585,.585);
action(c,()=>'坐到书桌前',()=>{teleport(x+(ry?-.79:0),z+(ry?0:.79),ry,-.29,1.27);seated=true});
return p}
let d1=desk(-1.63,-3.025,2.019,0),d2=desk(4.807,-1.7,2.475,-Math.PI/2);
pile(d2,-.854,.883,.01,6);pile(d2,-.44,.883,.196,1);
box(d2,oak,0,1.498,-.24,2.11,.053,.313);books(d2,.198,1.528,-.234,11,1.3);pile(d2,-.24,1.53,-.232,3);
for(let j=0;j<2;j++)box(d2,darkwood,-.735,2.14+j*.395,-.236,.655,.04,.301);
for(let j of [-1,1])box(d2,iron,-.735+.31*j,2.319,-.22,.024,.65,.258);
pile(d2,-.727,2.16,-.226,4);cyl(d2,brass,-.82,2.687,-.243,.057,.279,.013);ell(d2,brass,-.82,2.836,-.243,.095,.095,.032);
function bottle(p,x,y,z,c){cyl(p,c,x,y+.117,z,.044,.234,.051);cyl(p,c,x,y+.258,z,.018,.052,.044);cyl(p,c,x,y+.322,z,.018,.084);cyl(p,cream,x,y+.134,z,.049,.082);cyl(p,brass,x,y+.368,z,.023,.016)}
bottle(d2,.285,.882,.154,0x247e65);bottle(d2,.444,.882,.08,0x346772);cyl(d2,0xbd4035,.72,.986,.048,.106,.21);
bottle(world,2.96,0,-.475,0x376967);
let mirror=group(world,3.64,0,-3.116,-.228);mirror.rotation.x=-.124;box(mirror,darkwood,0,.961,0,.697,1.92,.072,.024);
if(renderer.extensions.has('EXT_color_buffer_float')){
let glass=new Reflector(new T.PlaneGeometry(.6,1.8),{textureWidth:640,textureHeight:448,multisample:0,color:0xc2c1c0,clipBias:.002});glass.position.copy(mirror.localToWorld(V(0,.962,.038)));glass.quaternion.copy(mirror.quaternion);scene.add(glass)}else plane(mirror,mat(0xffe4cb),0,.962,.038,.6,1.8);
block(3.58,-3.25,.711,.59);
art(right,-.658,2.048,.123,.559,.767,2);art(right,.25,2.335,.122,.56,.639,3);art(right,.585,1.495,.119,.571,.827,1);
art(world,2.69,2.211,-3.52,.867,1.114);
art(angled,0,1.943,.108,1.024,1.294,1);
for(let i=-1;i<=1;i++)art(front,i*.933,1.878,.118,.769,1.024,[3,0,1][1+i]);

function bicycle(){
let a=group(world,1.03,1.969,-3.331);a.rotation.z=-Math.PI/2;
for(let x of [-.596,.596]){
ring(a,iron,x,0,0,.315,.043);ring(a,0x777580,x,0,0,.273,.012);ell(a,coal,x,0,.01,.044,.044,.046);
for(let j=0;j<22;j++)rod(a,0x848080,[x,0,0],[x+Math.sin(j*TAU/22)*.278,Math.cos(j*TAU/22)*.278,0],.003,.003,5)}
let chain=[-.187,-.025,.066],post=[-.34,.414,.021],bar=[.357,.475,.018],fork=[.409,.322,.018],rear=[-.596,0,.022];
for(let [s,t] of [[rear,post],[rear,chain],[chain,post],[chain,fork],[post,bar],[fork,bar]])rod(a,0xba3721,s,t,.025);
rod(a,iron,fork,[.596,0,.018],.024);rod(a,coal,post,[-.407,.617,0],.019);
ell(a,iron,-.384,.638,0,.191,.035,.081);curve(a,iron,[bar,[.316,.628,0],[.464,.632,0],[.515,.537,0],[.416,.525,0]],.024);
ring(a,coal,...chain,.137,.019);ring(a,0xbdbcbb,...chain,.117,.008);
rod(a,iron,[-.596,.035,.052],[-.187,.112,.065],.009);rod(a,iron,[-.596,-.035,.052],[-.187,-.162,.065],.009);rod(a,iron,chain,[-.094,.129,.094],.019);box(a,coal,-.094,.129,.099,.09,.028,.06);
}bicycle();
for(let j of [0,1]){
let p=group(world,2.695,1.153+j*.332,-3.469);
box(p,j?0x909b9c:0xb74831,0,0,0,1.262,.258,.074,.036);for(let k of [-1,1]){
ell(p,j?0x909b9c:0xb74831,k*.602,0,0,.121,.13,.037);
rod(p,iron,[k*.444,-.102,.073],[k*.444,.102,.073],.021);box(p,coal,k*.444,0,.046,.102,.093,.085);
for(let i of [-1,1])cyl(p,cream,k*.444,i*.101,.078,.049,.046)}
for(let k=0;k<3;k++)for(let s of [-1,1])box(p,j?[0x199e8f,0xe63e68,0x27364a][k]:[0xe99842,0x37655a,0xf3c278][k],(j?.188:-.115)+k*.081,.052*s,.04+k*.002+s*.0005,.086,.136,.002).rotation.z=-s*.69}
function crate(x,z){let p=group(world,x,0,z,.123);block(x,z,.953,.73);shade(p,0,0,0,1.77,1.28,.77);
box(p,0x495e39,0,.256,0,.895,.493,.65,.024);for(let k of [-1,1]){
for(let i=-7;i<=7;i++)box(p,0x364d34,i*.052,.26,.33*k,.028,.371,.023);
for(let i=-5;i<=5;i++)box(p,0x364d34,.45*k,.26,.053*i,.022,.371,.022)}
for(let y of [.048,.492])box(p,0x596e45,0,y,0,.935,.075,.692,.017);
box(p,0xc7be90,.221,.534,0,.178,.006,.451);box(p,0xc7be90,-.276,.283,.348,.191,.147,.009);
for(let i=0;i<10;i++)box(p,iron,-.354+.017*i,.289,.354,.004+rnd()*.009,.085,.004)}
crate(3.525,1.425);
shelf(world,4.926,1.256,1.46,1.023,.626,3,3,-Math.PI/2);block(4.926,1.256,.63,1.46);
let lamp=group(world,4.953,1.025,1.452);cyl(lamp,darkwood,0,.05,0,.154,.099);cyl(lamp,brass,0,.171,0,.035,.272);cyl(lamp,bulbs,0,.404,0,.102,.326,.211,7);action(lamp,()=>lit?'关灯':'开灯',toggle);
pile(world,4.806,0,.017,4,1.52);let bag=group(world,4.854,.292,.02,-1.293);box(bag,0x383743,0,.284,0,.458,.567,.294,.091);box(bag,0x45414a,0,.177,.129,.351,.28,.117,.037);box(bag,0x836049,0,.199,.191,.081,.064,.013);ring(bag,0x282636,0,.556,0,.074,.015);block(4.854,.02,.531,.566);
function stool(){let p=group(world,-2.464,0,.338,-.24);block(-2.464,.338,.493,.491);shade(p,0,0,0,.98,.83);
box(p,0x218d94,0,.496,0,.476,.053,.476,.021);
for(let i of [-1,1])for(let j of [-1,1])rod(p,0x237582,[i*.214,0,j*.214],[i*.174,.48,j*.176],.02,.034,4);
action(p,()=>'坐在矮凳上',()=>sit(-2.464,.338,true))}
stool();
function watering(){let a=group(world,-2.938,0,-1.888,.203),c=0xf5b821;
cyl(a,c,0,.159,0,.157,.318,.134);ring(a,c,0,.313,0,.149,.019,Math.PI/2);ring(a,c,-.144,.204,0,.122,.019);curve(a,c,[[-.119,.299,0],[-.113,.415,0],[.09,.415,0],[.12,.304,0]],.018);rod(a,c,[.109,.058,0],[.355,.336,0],.055,.022);rod(a,coal,[.355,.336,0],[.391,.381,0],.024,.064);shade(a,0,0,0,.63,.55)}
watering();
const greens=[0x235748,0x2e7345,0x598b49,0x3a8448,0x205f47,0x648f41,0x30744d].map(c=>mat(c,{side:T.DoubleSide}));
function leaf(p,x,y,z,angle,len,width,up,fall,c){
let a=group(p,x,y,z,angle);
let m=surface(a,c,6,10,(u,t)=>{
let k=u*2-1,s=Math.pow(Math.sin(t*Math.PI),.78);
return [t*len,up*t-fall*t*t+width*s*(.31*Math.abs(k)+.065*Math.sin(11*t+5*k)),width*k*s*(1+.095*Math.cos(t*18))]});
if(width>.064){let pts=[];for(let i=0;i<=6;i++){let t=i/7;pts.push([t*len,up*t-fall*t*t+.002,0])}curve(a,0x80a752,pts,.0034)}
}
function pot(p,x,y,z,r,h,c){let a=group(p,x,y,z);shade(a,0,0,0,r*4.65,r*4.65,.71);
cyl(a,c,0,h*.491,0,r,h*.98,r*.769);ring(a,c,0,h*.95,0,r,.068*r,Math.PI/2);cyl(a,0x4a3223,0,h*.989,0,r*.926,.014);
return group(a,0,h,0)}
function plant(p,x,y,z,r,h,c,type=0){
let a=pot(p,x,y,z,r,r*1.37,c);for(let i=0;i<16;i++){let k=i/16,f=.7+.31*rnd(),len=(.28+.49*k)*h*f,up=h*f,drop=h*k*.844;
if(type===1){len*=.51;drop*=.6}
if(type===2){len*=1.22;drop*=1.27}
leaf(a,(rnd()-.5)*r,.0,(rnd()-.5)*r,i*2.399,len,h*(.079+rnd()*.065)*(type===1?.6:1),up,drop,pick(greens))}
}
function tree(){
let a=pot(world,-3.046,0,-2.968,.333,.59,cream);a.scale.z=.62;
let branch=[[0,0,0],[-.045,.412,.014],[-.268,.806,-.046],[-.061,1.314,.026],[-.216,1.799,.043],[-.51,2.09,0],[-.58,2.587,.056]];
function limb(pts,r){for(let i=1;i<pts.length;i++){let w=r*(1-(i-1)*.8/pts.length);rod(a,0x68422d,pts[i-1],pts[i],w,w-r*.8/pts.length);ell(a,0x68422d,...pts[i-1],w,w,w)}}
limb(branch,.082);
for(let [j,x,y,z] of [[2,-1.23,1.363,.06],[3,-.871,1.837,.051],[4,.47,2.17,-.04],[3,.549,1.402,-.08],[5,-1.132,2.276,-.313],[5,-.491,2.587,-.022],[4,-.363,2.139,.399],[5,.016,2.292,-.54],[4,.198,1.964,.266],[3,-.669,1.64,.185],[5,-.934,2.421,.076]]){
let b=branch[j];limb([b,[(x+b[0])*.5,y-.174,z*.48],[x,y,z]],.035);
for(let i=0;i<19;i++){
let q=i*2.4,L=.125+rnd()*.182,X=x+Math.sin(q)*L,Y=y+rnd()*.28,Z=z+Math.cos(q)*L;rod(a,0x495531,[x,y,z],[X,Y,Z],.01,.006,6);leaf(a,X,Y,Z,q-1.57,.21+rnd()*.23,.084+rnd()*.078,.1+rnd()*.2,.152+rnd()*.325,pick(greens))}
}block(-3.046,-2.968,.67,.67)}
tree();
plant(world,-.199,0,.572,.261,1.19,0xbb663f);block(-.199,.572,.46,.46);
plant(world,-.998,0,.391,.146,1.045,0xccc2ac,1);block(-.998,.391,.246,.246);
plant(world,-1.464,0,.775,.105,.371,0xdd9a38,2);
plant(world,-.268,1.522,-.112,.155,.476,0x975238,2);
plant(world,-3.492,0,1.862,.219,1.202,cream);block(-3.492,1.862,.37,.37);
plant(world,-2.316,0,-1.733,.139,.612,cream,1);
plant(world,-3.22,0,-2.283,.145,.622,0xb8704f,1);
plant(world,-4.959,.822,1.316,.161,.623,cream);
plant(world,-4.548,.822,1.418,.126,.424,0x718684,2);
plant(world,-4.211,.822,1.267,.133,.761,cream,1);
plant(world,-4.988,.979,-3.276,.106,.362,0x44778f);plant(world,-4.716,.979,-3.278,.094,.289,cream,1);plant(world,-3.694,.979,-3.299,.102,.329,coal,2);
box(world,coal,-4.322,1.06,-3.267,.339,.163,.133,.028);
plant(d1,-.708,.882,-.134,.126,.497,0xb97853,1);plant(d1,-.324,.882,.008,.089,.256,cream,2);plant(d1,.382,.882,-.176,.121,.349,cream);
plant(world,4.916,1.024,.829,.123,.458,0xcbcd64,1);

plant(left,3.107,1.924,.258,.168,.484,0x47736a,2);
for(let i of [-1,1])rod(left,coal,[3.107+i*.163,2.023,.24],[3.107,3.238,.112],.007);


// Left wall opening, recessed timber frame and layered view to the courtyard
function courtyard(){
let win=group(left,-2.6,0,0);
const walnut=0x684431,trim=0x392f2c;
for(let s of [-1,1]){
box(win,walnut,s*1.486,2.267,-.064,.134,2.678,.355,.011);
box(win,trim,s*1.447,2.264,.117,.104,2.61,.062,.012);
box(win,0xb58351,s*1.403,2.259,.104,.017,2.46,.063);
box(win,trim,s*.515,2.262,-.048,.046,2.475,.086);
box(win,0xbf976a,s*.515,2.262,-.001,.017,2.468,.008)}
box(win,walnut,0,3.518,-.054,3.114,.126,.355);
box(win,trim,0,3.462,.073,2.891,.062,.12);
box(win,trim,0,2.958,-.051,2.954,.056,.094);
box(win,trim,0,1.062,-.044,2.921,.087,.252);
box(win,oak,0,1.008,.04,3.224,.098,.514,.014);
box(win,walnut,0,.95,.064,3.127,.051,.365);
rod(win,trim,[-1.83,3.737,.192],[1.83,3.737,.192],.03);
for(let s of [-1,1])ell(win,brass,s*1.857,3.737,.192,.051,.051,.051);
const linen=mat(0xf8e4bd,{side:T.DoubleSide,emissive:0x8b6c47,emissiveIntensity:.49});
updates.push(b=>linen.emissiveIntensity=.035+b*.58);
for(let s of [-1,1]){
for(let i=0;i<7;i++)ring(win,0x987958,s*(1.175+i*.083),3.704,.192,.051,.009,0,Math.PI/2);
let drop=surface(win,linen,72,23,(u,t)=>{
let x=s*(1.755-u*(.61-.177*Math.sin(t*2.98)+.065*t)),y=3.669-t*3.48+.028*t*Math.sin(6*TAU*u),z=.233+.055*Math.sin(6*TAU*u+.39*t)+.124*t;
return [x,y,z]});drop.castShadow=false
}
const sky=texture(2048,1024,(d,w,h)=>{
let g=d.createLinearGradient(0,142,0,786);
for(let [k,col] of [[0,'#96cfe2'],[.38,'#d7edef'],[.57,'#fff8d9'],[.76,'#eddea4'],[1,'#94aa72']])g.addColorStop(k,col);
d.fillStyle=g;d.fillRect(0,0,w,h);
for(let j=0;j<2;j++){d.fillStyle=['#c6d8c3','#a6c1af'][j];d.beginPath();d.moveTo(0,620);
for(let i=0;i<=w;i+=6)d.lineTo(i,429+j*41+18*Math.sin(i*.018+j)+17*Math.cos(i*.031)+rnd()*7);d.lineTo(w,620);d.fill()}
for(let i=0;i<230;i++){let x=rnd()*w,y=471+rnd()*63;d.fillStyle=pick(['#f1ecda','#dfdfcc','#fbf6dc','#ebdfc7']);d.fillRect(x,y,38,127);d.fillStyle='#9faaa4';for(let q=0;q<3;q++)for(let r=0;r<4;r++)d.fillRect(x+5+q*10,y+6+r*13,6,7)}
for(let i=0;i<280;i++){let x=rnd()*w,y=517+rnd()*68;d.fillStyle=pick(['#bfc77c','#98b079','#c5d991','#a3be80']);d.beginPath();d.arc(x,y,12+rnd()*31,0,TAU);d.fill()}
d.fillStyle='#e8e9c4';d.fillRect(0,563,w,64);d.fillStyle='#c3ce94';d.fillRect(0,605,w,11);
glow(d,910,398,418,355,'#fffadb');
},5);
let skyMat=basic(0xffffff,{map:sky}),distant=plane(win,skyMat,0,1.79,-7.54,36,18);
let forest=texture(2048,1024,(d,w,h)=>{
function patch(x,y,r){d.fillStyle=pick(['#8aa360','#90ab64','#a5b767','#bdca79','#e3d97b']);d.beginPath();d.arc(x,y,r*.69,0,TAU);d.fill();
for(let i=0;i<240;i++){let a=rnd()*TAU,t=r*Math.sqrt(rnd());d.fillStyle=pick(['#c6d68199','#b7c75dbc','#839f57a6','#ffeb9788','#e2eb8888','#749d6388']);d.beginPath();d.ellipse(x+Math.cos(a)*t,y+Math.sin(a)*t*.77,2+rnd()*10,2+rnd()*5,a,0,TAU);d.fill()}}
for(let [x,y,r] of [[819,630,32],[1144,667,38],[1303,632,19],[593,644,36],[990,571,9],[1043,554,6],[731,563,10]]){
d.fillStyle='#9fa16c77';d.beginPath();d.ellipse(x,y,2*r,r*.4,-.1,0,TAU);d.fill();let top=x+(rnd()-.5)*94;
d.fillStyle=r<12?'#a19d78':'#89765c';d.beginPath();d.moveTo(x-r,y);d.bezierCurveTo(x-r*.52,y-r*2,top-r*.4,y-210,top-r*.29,y-300);d.lineTo(top+r*.32,y-302);d.bezierCurveTo(top+r*.55,y-200,x+r*.29,y-r,x+r,y);d.fill();
for(let i=0;i<10;i++){let xx=top+(rnd()-.5)*(r<12?125:274),yy=y-213-rnd()*122;d.strokeStyle='#8f7d5e';d.lineWidth=r*.22;d.beginPath();d.moveTo(top,y-184);d.quadraticCurveTo(top+(xx-top)*.6,yy+81,xx,yy);d.stroke();patch(xx,yy,30+rnd()*56)}}
for(let i=0;i<50;i++)patch(500+rnd()*1075,175+rnd()*101,36+rnd()*76);
for(let i=0;i<115;i++)patch(610+rnd()*869,721+rnd()*56,18+rnd()*42)
});
let grove=basic(0xffffff,{map:forest,transparent:true,depthWrite:false});
let trees=plane(win,grove,0,1.65,-3.73,21,10.5);
let mist=basic(0xfff6ce,{transparent:true,opacity:.21,depthWrite:false});
let glass=plane(win,mist,0,2.261,.016,2.871,2.458);
let sunPrint=texture(512,768,(d,w,h)=>{
d.filter='blur(5px)';d.transform(1,0,-.258,1,202,0);
for(let i=0;i<3;i++){d.fillStyle='#fff6d0c0';d.fillRect(12+i*98,188,92,392);d.fillRect(12+i*98,590,92,92)}
d.filter='none';d.resetTransform();d.globalCompositeOperation='destination-out';
for(let i=0;i<90;i++)glow(d,56+rnd()*389,313+rnd()*430,4+rnd()*21,3+rnd()*18,'#000000aa')
});
let projection=basic(0xffd083,{map:sunPrint,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.43});
plane(win,projection,.28,.009,2.357,4.8,4.46,-Math.PI/2);
updates.push(b=>{skyMat.color.set(0x465784).lerp(new T.Color(0xffffff),b);grove.color.set(0x343d5a).lerp(new T.Color(0xfff9ea),b);mist.opacity=.025+.196*b;projection.opacity=.42*b});
}
courtyard();
function readingSeat(x,z,yaw){
let p=group(world,x,0,z,yaw);
let weave=texture(256,256,(d,w,h)=>{d.fillStyle='#997159';d.fillRect(0,0,w,h);
for(let i=0;i<256;i+=3){d.fillStyle='#4a2e214d';d.fillRect(i,0,1,h);d.fillStyle='#ffd6a93d';d.fillRect(0,i,w,1)}},25);weave.repeat.set(3,3);
let upholstery=mat(0xe9d8bf,{map:weave});
shade(p,0,0,0,1.77,1.63,.82);
for(let s of [-1,1]){
for(let v of [-1,1]){
let leg=box(p,darkwood,.448*s,.316,v*.333,.067,.645,.071,.013);
leg.rotation.x=v*-.134;leg.rotation.z=s*.067;
shade(p,.46*s,0,v*.362,.286,.285);
ell(p,brass,s*.465,.557,.302,.009,.013,.013)}
box(p,oak,.451*s,.655,-.018,.113,.067,.984,.028).rotation.x=-.018;
box(p,darkwood,.431*s,.808,-.406,.065,.761,.072,.01).rotation.x=-.177;
box(p,darkwood,.414*s,.315,0,.052,.095,.79,.012)}
box(p,darkwood,0,.319,.007,.872,.091,.774,.024);
box(p,upholstery,0,.441,.056,.83,.203,.811,.079);
let back=group(p,0,.837,-.321);back.rotation.x=-.177;
box(back,upholstery,0,0,0,.849,.787,.2,.089);
for(let y of [-.287,.291])rod(back,0xba8e6d,[-.354,y,.099],[.354,y,.099],.004);
for(let s of [-1,1]){ell(back,0x725041,s*.191,.077,.099,.018,.018,.007);rod(back,0xba8e6d,[.354*s,-.287,.099],[.354*s,.291,.099],.004)}
block(x,z,1.102,1.076);
action(p,()=>'坐在窗边',()=>{teleport(x, z,yaw-Math.PI,-.119,1.216);seated=true})
}
readingSeat(-4.255,2.81,1.105);readingSeat(-4.255,4.525,2.038);
function indoorTree(x,z,r,h,c,woven){
let a=pot(world,x,0,z,r,.435*h/1.78,c);block(x,z,2*r,2*r);
if(woven){for(let j=1;j<16;j++)ring(a,j%2?0x966344:0xb07d54,0,-.435*h/1.78*(1-j/17),0,r*(.78+.224*j/17),.009,Math.PI/2)}
let stem=h*.77;
curve(a,0x6b4931,[[0,0,0],[.041,.24*stem,0],[-.03,.65*stem,-.013],[.041,.947*stem,0]],.023);
for(let j=0;j<6;j++){
let q=j*2.44,dx=Math.cos(q)*.17,dz=Math.sin(q)*.162,y=stem*(.43+j*.094);
rod(a,0x6d5334,[0,y-.232,0],[dx,y,dz],.013,.008);
for(let i=0;i<7;i++){
let v=i*2.4+j,l=.251+rnd()*.183;
leaf(a,dx,y,dz,v,l,.052+rnd()*.032,.22+rnd()*.139,.206+rnd()*.236,pick(greens))}}
}
indoorTree(-4.703,3.672,.238,1.753,cream,false);
indoorTree(4.699,2.258,.222,1.717,0xa96c42,true);
plant(world,2.413,0,4.437,.212,1.091,0x9e6044);block(2.413,4.437,.413,.413);
plant(world,2.12,0,4.698,.105,.461,cream,2);block(2.12,4.698,.204,.204);


world.updateMatrixWorld(true);
for(let h of hits){h.bounds=new T.Box3();h.p.traverse(o=>{if(o.isMesh&&!o.material.transparent)h.bounds.expandByObject(o)});h.bounds.expandByScalar(.025)}
let bins=new Map;
let solid=mat(0xffffff,{vertexColors:true}),foliage=mat(0xffffff,{vertexColors:true,side:T.DoubleSide});
world.traverse(o=>{
if(!o.isMesh)return;let mat=o.material;
let tint=!mat.map&&mat.isMeshLambertMaterial, m=tint?(mat.side===T.DoubleSide?foliage:solid):mat;
let cast=o.castShadow&&o.position.y<3.989&&mat!==bulbs;
let key=m.uuid+cast;
if(!bins.has(key))bins.set(key,{mat:m,cast,geos:[]});
let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
geo.applyMatrix4(o.matrixWorld);
if(tint){let a=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<a.length;i+=3)mat.color.toArray(a,i);geo.setAttribute('color',new T.BufferAttribute(a,3))}
bins.get(key).geos.push(geo)
});
scene.remove(world);
let surfaces=[];
for(let {mat,geos,cast} of bins.values()){
let g=mergeGeometries(geos),m=mesh(scene,g,mat,0,0,0);m.castShadow=cast;m.receiveShadow=!mat.transparent;if(!mat.transparent)surfaces.push(m)}
bins.clear();world.clear();for(let h of hits)delete h.p;
let player={x:-1.245,z:5.286,y:1.978,yaw:-.21,pitch:-.105},seated=false;
function render(){cam.position.set(player.x,player.y,player.z);cam.rotation.set(player.pitch,player.yaw,0,'YXZ');cam.updateMatrixWorld();renderer.render(scene,cam)}
render();

let defaultFov=cam.fov,zoom=0;let resize0=onresize;onresize=()=>{resize0();defaultFov=cam.fov;setZoom(0);dirty=true};
viewInit();function viewInit(){setTimeout(()=>{if(!document.hidden)hideTip()},13000)}
let dirty=true,route=[],saved=null,keys=new Set(),joy=[0,0],yawObj=null,hintTimer,notifyTimer;
const presets=[['全景',-1.245,5.286,-.21,-.105,1.978],['入口',3.283,2.921,.763,-.131,1.63],['绿植区',-2.739,2.415,.108,-.177,1.63],['滑板区',1.832,2.38,-.238,-.162,1.63],['回看入口',1.017,.132,-2.405,-.069,1.63],['窗边双椅',-.793,3.761,1.545,-.044,1.512]];
function setZoom(v){zoom=clamp(v,-23,10);cam.fov=defaultFov+zoom;cam.updateProjectionMatrix();dirty=true}
function hideTip(){$('hint').style.opacity=0}
function flash(t){let el=$('message');el.textContent=t;el.style.opacity=1;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>el.style.opacity=0,1550)}
function teleport(x,z,yaw,pitch,y=1.63){route=[];keys.clear();Object.assign(player,{x,z,yaw,pitch,y});dirty=true;setZoom(0);hover(null)}
function go(i){hideTip();let [name,...q]=presets[i];seated=false;saved=null;teleport(...q);$('stand').hidden=true;$('loc').textContent=name;closeMenus()}
function sit(x,z,left){teleport(x,z+(z<0?1.058:0),left?-2.16:-2.788,-.15,1.168);seated=true}
function stand(){if(!seated)return;Object.assign(player,saved);saved=null;seated=false;dirty=true;$('stand').hidden=true;$('loc').textContent='漫游'}
function use(h){if(!h)return;stand();saved={...player};h.fn();if(seated){$('stand').hidden=false;$('loc').textContent='坐姿'}dirty=true;hideTip();hover(null)}
$('stand').onclick=stand;
function closeMenus(){for(let el of document.querySelectorAll('.pop'))el.hidden=true;for(let id of ['views','mapBtn','help'])$(id).ariaExpanded='false'}
function menu(key,id){let open=$(id).hidden;closeMenus();$(id).hidden=!open;$(key).ariaExpanded=String(open);if(id==='plan')drawMap()}
presets.forEach(([name],i)=>{let b=document.createElement('button');b.innerHTML=name+'<span>0'+(i+1)+'</span>';b.onclick=()=>go(i);$('list').append(b)});
$('views').onclick=()=>menu('views','list');$('help').onclick=()=>menu('help','helpBox');$('mapBtn').onclick=()=>menu('mapBtn','plan');$('lights').onclick=toggle;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{flash('请按 F11 进入浏览器全屏')}};
const walls=outline.map(([x,z],i)=>{let [u,v]=outline[(i+1)%6],l=Math.hypot(u-x,v-z);return [x,z,(z-v)/l,(u-x)/l,i===2?.55:.286]});
function valid(x,z){for(let [u,v,a,b,k] of walls)if((x-u)*a+(z-v)*b<k)return false;
for(let [x1,z1,x2,z2] of obs)if((x-clamp(x,x1,x2))**2+(z-clamp(z,z1,z2))**2<.197**2)return false;return true}
function move(dx,dz){let p=player;
let n=Math.ceil(Math.hypot(dx,dz)/.041);for(let i=0;i<n;i++){
let x=p.x+dx/n,z=p.z+dz/n;
if(valid(x,z)){p.x=x;p.z=z}else if(valid(x,p.z))p.x=x;else if(valid(p.x,z))p.z=z}
dirty=true;$('loc').textContent='漫游'}
const step=.113,N=100,grid=[],gx=i=>i%N*step-5.5,gz=i=>Math.floor(i/N)*step-3.8;
for(let i=0;i<N*N;i++)grid.push(valid(gx(i),gz(i)));
function walk(x,z){
stand();hideTip();route=[];
let start=0,min=Infinity;
for(let i=0;i<grid.length;i++)if(grid[i]){let d=(gx(i)-player.x)**2+(gz(i)-player.z)**2;if(d<min){start=i;min=d}}
let prev=new Int32Array(grid.length).fill(-1),queue=[start],target=start;prev[start]=start;min=Infinity;
for(let q=0;q<queue.length;q++){let i=queue[q],d=(gx(i)-x)**2+(gz(i)-z)**2;
if(d<min){target=i;min=d}if(d<.0033)break;
for(let s of [1,-1,N,-N,N+1,N-1,-N+1,-N-1]){let j=i+s;
if(grid[j]&&prev[j]===-1&&valid((gx(i)+gx(j))*.5,(gz(i)+gz(j))*.5)){prev[j]=i;queue.push(j)}}}
for(let i=target;i!==start;i=prev[i])route.unshift([gx(i),gz(i)]);
function clear(a,b){let n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.039);for(let i=1;i<n;i++)if(!valid(...a.map((x,k)=>x+(b[k]-x)*i/n)))return false;return true}
let short=[],last=[player.x,player.z];for(let i=0;i<route.length;i++)if(i===route.length-1||!clear(last,route[i+1])){last=route[i];short.push(last)}route=short;
if(!route.length)flash('这里已经很近了');else{let [x1,z1]=route.at(-1);marker.position.set(x1,.04,z1);dirty=true}
}
let marker=ring(scene,basic(0xffedc5,{transparent:true,opacity:.96}),0,.04,0,.153,.012,Math.PI/2);marker.visible=false;marker.castShadow=false;
function drawMap(){if($('plan').hidden)return;let d=$('map').getContext('2d');d.setTransform(1,0,0,1,0,0);d.clearRect(0,0,544,488);d.setTransform(47,0,0,47,272,193);d.lineWidth=.064;d.strokeStyle='#ead3ab';d.fillStyle='#ffebc617';d.beginPath();for(let p of outline)d.lineTo(...p);d.closePath();d.fill();d.stroke();
for(let [i,[x,z,u,v]] of obs.entries()){d.fillStyle=i===0?'#b98a61':i===3||i===4?'#ebd7b4':'#9f8f7d';d.fillRect(x,z,u-x,v-z)}
d.strokeStyle='#99d5f0';d.lineWidth=.122;d.beginPath();d.moveTo(-5.35,2.18);d.lineTo(-5.35,5.12);d.stroke();d.font='.34px sans-serif';d.fillStyle='#b6e5f7';d.fillText('窗边',-3.45,3.776);d.strokeStyle='#ffb05d';d.lineWidth=.15;d.beginPath();d.moveTo(4.58,2.95);d.lineTo(3.47,4.08);d.stroke();
d.textAlign='center';d.font='.38px sans-serif';d.fillStyle='#ffcd88';d.fillText('入口',4.57,4.21);
d.save();d.translate(player.x,player.z);d.rotate(-player.yaw);d.fillStyle='#aaf1ea55';d.beginPath();d.moveTo(0,0);d.arc(0,0,1.42,-2.22,-.92);d.fill();d.fillStyle='#74f8e1';d.strokeStyle='#2b4a45';d.lineWidth=.04;d.beginPath();d.moveTo(0,-.34);d.lineTo(.228,.224);d.lineTo(0,.136);d.lineTo(-.228,.224);d.closePath();d.fill();d.stroke();d.restore()}
$('map').onclick=e=>{let r=$('map').getBoundingClientRect();walk(((e.clientX-r.left)/r.width*544-272)/47,((e.clientY-r.top)/r.height*488-193)/47)};
let ray=new T.Raycaster,ground=new T.Plane(V(0,1,0),0);
function aim(x,y){ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam);let best=Infinity,item=null;
for(let h of hits){if(h.bounds.containsPoint(cam.position))continue;let v=ray.ray.intersectBox(h.bounds,V());if(v){let d=v.distanceTo(cam.position);if(d<best&&d>.025){best=d;item=h}}}return item}
function hover(h,x,y){let el=$('hover');el.style.display=h?'block':'none';$('view').style.cursor=h?'pointer':'';if(h){el.textContent=h.label();el.style.left=Math.min(x+13,innerWidth-130)+'px';el.style.top=Math.max(y-40,12)+'px'}}
let drag=null,view=$('view');
view.onpointerdown=e=>{if(drag||e.button!==0)return;closeMenus();hover(null);drag={id:e.pointerId,x:e.clientX,y:e.clientY,s:0};view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{let x=e.clientX,y=e.clientY;
if(!drag){if(e.pointerType==='mouse')hover(aim(x,y),x,y);return}
if(e.pointerId!==drag.id)return;
let dx=x-drag.x,dy=y-drag.y;drag.x=x;drag.y=y;drag.s+=Math.abs(dx)+Math.abs(dy);
if(drag.s>4){let f=Math.min(.006,3.9/innerWidth)*cam.fov/57;player.yaw-=dx*f;player.pitch=clamp(player.pitch-dy*f,-1.46,1.43);dirty=true;hideTip()}}
view.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;let click=drag.s<=4;drag=null;if(!click)return;
let h=aim(e.clientX,e.clientY);if(h)use(h);else{let v=ray.ray.intersectPlane(ground,V());if(v&&v.distanceTo(cam.position)<16)walk(v.x,v.z)}};
view.onpointercancel=()=>drag=null;view.onpointerleave=()=>hover(null);
view.onwheel=e=>{e.preventDefault();setZoom(e.deltaY*.022)};
const pad=$('pad');let joyId=null;
pad.onpointerdown=e=>{joyId=e.pointerId;pad.setPointerCapture(joyId);pad.onpointermove(e)};
pad.onpointermove=e=>{if(e.pointerId!==joyId)return;let r=pad.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2,l=Math.max(33,Math.hypot(a,b));joy=[a/l,b/l];$('stick').style.transform='translate('+joy[0]*33+'px,'+joy[1]*33+'px)'};
pad.onlostpointercapture=()=>{joy=[0,0];joyId=null;$('stick').style.transform=''};
onkeydown=e=>{
if(e.ctrlKey||e.metaKey||e.altKey)return;
if(e.target.tagName==='BUTTON'&&e.code==='Enter')return;
if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
keys.add(e.code);if(e.repeat)return;
switch(e.code){
case 'Space':stand();route=[];break;
case 'KeyE':if(seated)stand();else{let h=aim(innerWidth/2,innerHeight/2);if(h)use(h);else flash('点击床、座椅或灯具互动')}break;
case 'KeyH':$('hud').hidden=!$('hud').hidden;break;
case 'KeyL':toggle();break;
case 'KeyR':go(0);break;
case 'KeyF':$('full').click();break;
case 'KeyM':$('mapBtn').click();break;
case 'Escape':closeMenus();stand();route=[];break;
}}
onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();drag=null;joy=[0,0]};
let previous=performance.now(),lastPos=0;
function loop(now){let dt=Math.min(.092,(now-previous)/1000);previous=now;
let pressed=(a,b)=>+(keys.has(a)||keys.has(b)),dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')+joy[0],dz=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')+joy[1];
if(dx||dz){stand();hideTip();route=[];hover(null);
let speed=(pressed('ShiftLeft','ShiftRight')?3.8:2.15)*dt/Math.max(1,Math.hypot(dx,dz)),c=Math.cos(player.yaw),s=Math.sin(player.yaw);
move((dx*c+dz*s)*speed,(dz*c-dx*s)*speed)}
else if(route.length){let [x,z]=route[0],dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz),k=Math.min(1,dt*2.61/Math.max(.001,d));let ox=player.x,oz=player.z;move(dx*k,dz*k);if(k===1)route.shift();else if(ox===player.x&&oz===player.z)route=[]}
if(!seated&&$('loc').textContent==='漫游'&&Math.abs(player.y-1.63)>.001){player.y+=.13*(1.63-player.y);dirty=true}
if(marker.visible!==!!route.length){marker.visible=!!route.length;dirty=true}
if(Math.abs(brightness-Number(lit))>.002||now<100){lighting();dirty=true}
if(dirty){render();drawMap();dirty=false}
requestAnimationFrame(loop)}
lighting();requestAnimationFrame(loop);

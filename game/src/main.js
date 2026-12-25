// Verdant Vale — The Nine Lanterns. A complete canvas open world.
const cv=document.getElementById("game"),ctx=cv.getContext("2d");
const W=1280,H=720,params=new URLSearchParams(location.search),SHOT=+params.get("shot")||0;
const keys={},mouse={x:W/2,y:H/2,down:false,wx:0,wy:0};
let last=performance.now(),audio=null;
const S={
mode:SHOT?"play":"title",difficulty:1,time:9.4,day:1,weather:"clear",weatherT:24,
px:820,py:1510,dir:1,walk:0,hp:100,maxhp:100,st:100,xp:340,level:6,coins:128,
lanterns:new Set([0,1,8]),quest:3,done:new Set([0,1]),mount:false,boat:false,
dialogue:null,log:["Mayor Bramble marked your map.","Biscuit the horse is ready by the stable."],
inventory:["Honey Bun x3","Moonmint x2","Lantern Oil","Map Scrap"],flare:0,sword:0,hitFlash:0,
mapOpen:false,journal:false,stars:17,herbs:2,region:"Lantern Town",toast:"",toastT:0,shake:0
};
const npcs=NPCS.map((n,i)=>({...n,homeX:n.x,homeY:n.y,phase:i*1.37,bob:0}));
let enemies=[],pickups=[],particles=[],floaters=[];
function spawnWorld(){
enemies=[];
const kinds=[["Pine Wolf","#5d6d7e",650,760],["Marsh Slime","#58b368",1500,760],["Dune Scorpion","#c98a3d",2900,2150],["Frost Wisp","#a8dcf0",2750,620],["Thorn Boar","#8a5a3b",1200,1000]];
for(let i=0;i<26;i++){const k=kinds[i%kinds.length];enemies.push({name:k[0],color:k[1],x:k[2]+(rng()-.5)*620,y:k[3]+(rng()-.5)*420,hp:42*DIFFICULTIES[S.difficulty].enemyHp,maxhp:42,phase:rng()*6.28,dead:false})}
pickups=[];
for(let i=0;i<70;i++){const x=150+rng()*3300,y=150+rng()*2300;if(inLake(x,y))continue;pickups.push({x,y,kind:["star","herb","coin","crystal"][i%4],taken:false,phase:rng()*6.28})}
}
spawnWorld();
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function fmtTime(){const h=Math.floor(S.time),m=Math.floor((S.time-h)*60);return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")}
function regionAt(x,y){let best=REGIONS[0],bd=1e18;for(const r of REGIONS){const d=dist2(x,y,r.x,r.y);if(d<bd){bd=d;best=r}}return best}
function quest(){return QUESTS[S.quest]}
function say(name,text){S.dialogue={name,text};log(name+": "+text)}
function log(text){S.log.unshift(text);S.log=S.log.slice(0,5)}
function toast(text){S.toast=text;S.toastT=3.2;log(text)}
function beep(freq,dur=.09,type="sine",gain=.04){
try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch(e){}
}
function burst(x,y,color,n=18){for(let i=0;i<n;i++){const a=rng()*6.28,s=40+rng()*150;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:.7+rng()*.7,color,r:2+rng()*4})}}
function floater(x,y,text,color="#fff3cf"){floaters.push({x,y,text,color,life:1.6})}
function gainXp(n){S.xp+=n;floater(S.px,S.py-70,"+"+n+" XP","#ffe27a");if(S.xp>=S.level*140){S.level++;S.maxhp+=12;S.hp=S.maxhp;toast("Level "+S.level+"! The Vale feels smaller.");beep(880,.25,"triangle",.06)}}
function nearestNpc(){let best=null,bd=110*110;for(const n of npcs){const d=dist2(S.px,S.py,n.x,n.y);if(d<bd){bd=d;best=n}}return best}
function nearestLantern(){let best=null,bd=120*120;LANTERNS.forEach((l,i)=>{const d=dist2(S.px,S.py,l.x,l.y);if(d<bd){bd=d;best={...l,i}}});return best}
function interact(){
const l=nearestLantern();
if(l&&!S.lanterns.has(l.i)){S.lanterns.add(l.i);burst(l.x,l.y-60,"#ffd970",42);toast("Lantern "+l.n+" lit! "+S.lanterns.size+" of 9 burn bright.");gainXp(60);beep(660,.3,"triangle",.07);checkQuest();return}
const n=nearestNpc();
if(n){say(n.name,n.line);beep(520,.08);return}
const q=quest();
if(dist2(S.px,S.py,q.x,q.y)<150*150){completeQuest();return}
toast("Nothing here but wind and good intentions.");
}
function checkQuest(){const q=quest();if(dist2(S.px,S.py,q.x,q.y)<190*190)completeQuest()}
function completeQuest(){
const q=quest();if(S.done.has(S.quest))return;
S.done.add(S.quest);const reward=Math.round(q.reward*DIFFICULTIES[S.difficulty].reward);
S.coins+=reward;gainXp(45);burst(S.px,S.py-40,"#ffe27a",36);
toast("Quest complete: "+q.title+"  +"+reward+" coins");beep(784,.35,"triangle",.07);
let next=S.quest+1;while(next<QUESTS.length&&S.done.has(next))next++;
if(next<QUESTS.length)S.quest=next;else toast("All quests complete. Dawn belongs to you.");
}
function attack(){
if(S.sword>0)return;S.sword=.32;beep(220,.07,"sawtooth",.025);
for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.x-S.px,e.y-S.py);if(d<105){e.hp-=24;e.x+=(e.x-S.px)/Math.max(d,1)*34;e.y+=(e.y-S.py)/Math.max(d,1)*34;floater(e.x,e.y-44,"-24","#ffb3a0");burst(e.x,e.y,"#ffd0a0",10);if(e.hp<=0){e.dead=true;S.coins+=12;gainXp(28);toast(e.name+" defeated. +12 coins");burst(e.x,e.y,e.color,28)}}}
}
function flare(){
if(S.flare>0)return;S.flare=5;burst(S.px,S.py-50,"#ffd970",46);beep(990,.25,"sine",.06);
for(const e of enemies)if(!e.dead&&Math.hypot(e.x-S.px,e.y-S.py)<230){e.hp-=16;floater(e.x,e.y-44,"flare -16","#ffe27a");if(e.hp<=0){e.dead=true;gainXp(28)}}
toast("Lantern flare! Darkness steps back.");
}
addEventListener("keydown",e=>{
keys[e.key.toLowerCase()]=true;
if(S.mode==="title"){if(e.key>="1"&&e.key<="3")S.difficulty=+e.key-1;if(e.key==="Enter"||e.key===" "){S.mode="play";spawnWorld();toast("Quest: "+quest().title)}return}
if(e.key.toLowerCase()==="e")interact();
if(e.key.toLowerCase()==="f"){if(inLake(S.px,S.py)||dist2(S.px,S.py,1780,1580)<180*180){S.boat=!S.boat;S.mount=false;toast(S.boat?"You push off in a reed boat.":"You step ashore.")}else{S.mount=!S.mount;S.boat=false;toast(S.mount?"Biscuit the horse trots up. Hold on!":"You dismount beside Biscuit.")}beep(440,.12)}
if(e.key===" "){e.preventDefault();attack()}
if(e.key.toLowerCase()==="q")flare();
if(e.key.toLowerCase()==="m")S.mapOpen=!S.mapOpen;
if(e.key.toLowerCase()==="j")S.journal=!S.journal;
if(e.key==="Escape"){S.mapOpen=false;S.journal=false;S.dialogue=null}
});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener("mousemove",e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*W;mouse.y=(e.clientY-r.top)/r.height*H});
cv.addEventListener("mousedown",()=>{mouse.down=true;if(S.mode==="play"&&!S.mapOpen)attack()});
addEventListener("mouseup",()=>mouse.down=false);
function update(dt){
if(S.mode!=="play"||SHOT)return;
S.time+=dt/28;if(S.time>=24){S.time-=24;S.day++;S.hp=Math.min(S.maxhp,S.hp+25);toast("Day "+S.day+" dawns over Verdant Vale.")}
S.weatherT-=dt;if(S.weatherT<0){S.weather=["clear","clear","rain","petals","snow","mist"][Math.floor(rng()*6)];S.weatherT=26+rng()*24;if(S.weather!=="clear")log("Weather turns: "+S.weather+".")}
let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
let dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
if(dx||dy){const m=Math.hypot(dx,dy);dx/=m;dy/=m;S.dir=dx<0?-1:dx>0?1:S.dir}
const sprint=(keys.shift&&S.st>2)?1.55:1;
const speed=(S.boat?285:S.mount?335:205)*sprint;
const nx=clamp(S.px+dx*speed*dt,50,WORLD.w-50),ny=clamp(S.py+dy*speed*dt,50,WORLD.h-50);
if(S.boat||!inLake(nx,ny)||dist2(nx,ny,1780,1580)<220*220){S.px=nx;S.py=ny}
if(dx||dy){S.walk+=dt*(S.mount?13:10);if(sprint>1)S.st=Math.max(0,S.st-dt*22);else S.st=Math.min(100,S.st+dt*9)}else S.st=Math.min(100,S.st+dt*16);
S.region=regionAt(S.px,S.py).name;
S.sword=Math.max(0,S.sword-dt);S.flare=Math.max(0,S.flare-dt);S.toastT=Math.max(0,S.toastT-dt);S.hitFlash=Math.max(0,S.hitFlash-dt);
for(const n of npcs){n.bob+=dt*2;n.x=n.homeX+Math.sin(performance.now()/2400+n.phase)*46;n.y=n.homeY+Math.cos(performance.now()/3100+n.phase)*28}
for(const e of enemies){if(e.dead)continue;const d=Math.hypot(S.px-e.x,S.py-e.y);e.phase+=dt*3;
if(d<330&&d>52){e.x+=(S.px-e.x)/d*62*dt;e.y+=(S.py-e.y)/d*62*dt}
if(d<54&&S.hitFlash<=0){S.hp-=7;S.hitFlash=.8;S.shake=5;floater(S.px,S.py-76,"-7 HP","#ff9a8a");beep(160,.15,"square",.04);if(S.hp<=0){S.hp=S.maxhp;S.px=820;S.py=1510;toast("You wake in Lantern Town, pockets lighter.");S.coins=Math.max(0,S.coins-20)}}}
for(const p of pickups){if(p.taken)continue;if(dist2(S.px,S.py,p.x,p.y)<46*46){p.taken=true;burst(p.x,p.y,"#fff3cf",12);
if(p.kind==="coin"){S.coins+=8;floater(p.x,p.y-30,"+8 coins")}else if(p.kind==="herb"){S.herbs++;floater(p.x,p.y-30,"Moonmint +1","#a8e6a0")}else if(p.kind==="star"){S.stars++;gainXp(12);floater(p.x,p.y-30,"Vale Star","#ffe27a")}else{S.coins+=18;floater(p.x,p.y-30,"Peak Crystal +18","#a8dcf0")}beep(720,.09)}}
particles=particles.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=130*dt;return p.life>0});
floaters=floaters.filter(f=>{f.life-=dt;f.y-=34*dt;return f.life>0});
S.shake=Math.max(0,S.shake-dt*18);
}
// ---------- drawing ----------
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function panel(x,y,w,h,alpha=.82){ctx.fillStyle="rgba(18,38,30,"+alpha+")";rr(x,y,w,h,14);ctx.fill();ctx.strokeStyle="rgba(255,227,150,.75)";ctx.lineWidth=2;ctx.stroke()}
function text(str,x,y,size=16,color="#fff8e6",align="left",weight="bold"){ctx.font=weight+" "+size+"px Georgia,serif";ctx.textAlign=align;ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillText(str,x+1,y+1);ctx.fillStyle=color;ctx.fillText(str,x,y)}
function bar(x,y,w,h,frac,color,label){ctx.fillStyle="rgba(0,0,0,.55)";rr(x,y,w,h,h/2);ctx.fill();ctx.fillStyle=color;if(frac>0){rr(x,y,Math.max(h,w*clamp(frac,0,1)),h,h/2);ctx.fill()}text(label,x+w/2,y+h-3,11,"#ffffff","center")}
function drawLandmark(l,time){
ctx.save();ctx.translate(l.x,l.y);
ctx.fillStyle="rgba(40,50,30,.3)";ctx.beginPath();ctx.ellipse(8,26,52,13,0,0,6.29);ctx.fill();
if(l.icon==="tower"||l.icon==="lighthouse"||l.icon==="observatory"){
ctx.fillStyle=l.icon==="lighthouse"?"#f4f1e6":"#cbb894";
ctx.beginPath();ctx.moveTo(-24,28);ctx.lineTo(-15,-96);ctx.lineTo(15,-96);ctx.lineTo(24,28);ctx.closePath();ctx.fill();
ctx.fillStyle="#b85450";ctx.fillRect(-19,-58,38,17);ctx.fillRect(-17,-18,34,15);
ctx.fillStyle="#5d4037";ctx.beginPath();ctx.moveTo(-25,-96);ctx.lineTo(0,-132);ctx.lineTo(25,-96);ctx.closePath();ctx.fill();
const glow=time>17||time<7;ctx.fillStyle=glow?"#ffd970":"#bfe8ff";ctx.beginPath();ctx.arc(0,-104,13,0,6.29);ctx.fill();
if(glow){const g=ctx.createRadialGradient(0,-104,4,0,-104,120);g.addColorStop(0,"rgba(255,217,112,.55)");g.addColorStop(1,"rgba(255,217,112,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-104,120,0,6.29);ctx.fill()}
ctx.fillStyle="#fff8e6";ctx.beginPath();ctx.arc(0,-72,15,0,6.29);ctx.fill();ctx.strokeStyle="#5d4037";ctx.stroke();
ctx.beginPath();ctx.moveTo(0,-72);ctx.lineTo(8,-80);ctx.moveTo(0,-72);ctx.lineTo(-5,-62);ctx.stroke();
}else if(l.icon==="windmill"){
ctx.fillStyle="#e8d3ae";ctx.beginPath();ctx.moveTo(-28,34);ctx.lineTo(-15,-72);ctx.lineTo(15,-72);ctx.lineTo(28,34);ctx.closePath();ctx.fill();
ctx.fillStyle="#8a5a3b";ctx.beginPath();ctx.moveTo(-22,-72);ctx.lineTo(0,-98);ctx.lineTo(22,-72);ctx.closePath();ctx.fill();
ctx.save();ctx.translate(0,-78);ctx.rotate(performance.now()/2600);
for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillStyle="#fff3cf";ctx.fillRect(0,-7,74,14);ctx.strokeStyle="#8a5a3b";ctx.strokeRect(0,-7,74,14)}
ctx.restore();ctx.fillStyle="#5d4037";ctx.beginPath();ctx.arc(0,-78,9,0,6.29);ctx.fill();
}else if(l.icon==="shrine"||l.icon==="gate"){
ctx.fillStyle="#8a5a3b";ctx.fillRect(-42,-58,12,88);ctx.fillRect(30,-58,12,88);ctx.fillRect(-56,-74,112,15);ctx.fillRect(-44,-42,88,10);
ctx.fillStyle="#d4af37";ctx.beginPath();ctx.arc(0,-16,20,0,6.29);ctx.fill();ctx.fillRect(-4,-42,8,10);
ctx.fillStyle="#fff3cf";ctx.font="bold 15px Georgia";ctx.textAlign="center";ctx.fillText("bell",0,-10);
}else if(l.icon==="dock"){
ctx.fillStyle="#a9744f";for(let i=0;i<6;i++)ctx.fillRect(-70+i*24,18,20,16);
ctx.strokeStyle="#5d4037";ctx.strokeRect(-70,18,140,16);
ctx.fillStyle="#8a5a3b";ctx.fillRect(-66,34,8,26);ctx.fillRect(58,34,8,26);
ctx.fillStyle="#b85450";ctx.beginPath();ctx.moveTo(30,72);ctx.lineTo(112,72);ctx.lineTo(92,94);ctx.lineTo(48,94);ctx.closePath();ctx.fill();
ctx.strokeStyle="#fff3cf";ctx.beginPath();ctx.moveTo(70,72);ctx.lineTo(70,18);ctx.lineTo(104,68);ctx.closePath();ctx.stroke();
}else if(l.icon==="oasis"){
for(let i=0;i<5;i++){const a=i*1.26;ctx.save();ctx.translate(Math.cos(a)*95,Math.sin(a)*42);ctx.strokeStyle="#6b4a2f";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,24);ctx.quadraticCurveTo(8,-24,20,-48);ctx.stroke();
ctx.strokeStyle="#3e7d44";ctx.lineWidth=6;for(let j=0;j<6;j++){ctx.beginPath();ctx.moveTo(20,-48);ctx.quadraticCurveTo(20+Math.cos(j)*42,-72,20+Math.cos(j)*64,-44+Math.sin(j)*18);ctx.stroke()}ctx.restore()}
}else if(l.icon==="rock"){
ctx.fillStyle="#7d93a5";ctx.beginPath();ctx.ellipse(0,0,92,42,-.12,0,6.29);ctx.fill();
ctx.fillStyle="#93aabb";ctx.beginPath();ctx.ellipse(-18,-18,62,28,-.2,0,6.29);ctx.fill();
ctx.fillStyle="#20303c";ctx.beginPath();ctx.arc(-58,-8,6,0,6.29);ctx.fill();
ctx.strokeStyle="#e8f6ff";ctx.lineWidth=5;ctx.beginPath();ctx.arc(8,-46,30,3.4,5.8);ctx.stroke();
}else if(l.icon==="bridge"){
ctx.strokeStyle="#8a5a3b";ctx.lineWidth=18;ctx.beginPath();ctx.arc(0,44,105,3.35,6.05);ctx.stroke();
ctx.strokeStyle="#c9a86a";ctx.lineWidth=5;for(let i=0;i<8;i++){const a=3.5+i*.34;ctx.beginPath();ctx.moveTo(Math.cos(a)*105,44+Math.sin(a)*105);ctx.lineTo(Math.cos(a)*105,10+Math.sin(a)*105);ctx.stroke()}
}else{
ctx.fillStyle="#e8d3ae";ctx.fillRect(-34,-28,68,56);ctx.fillStyle="#4a7a9e";ctx.beginPath();ctx.moveTo(-44,-28);ctx.lineTo(0,-64);ctx.lineTo(44,-28);ctx.closePath();ctx.fill();
ctx.fillStyle="#ffd970";ctx.fillRect(-22,-12,15,17);ctx.fillRect(9,-12,15,17);
}
ctx.restore();
}
function drawLanternPost(l,lit,time){
ctx.save();ctx.translate(l.x,l.y);
if(lit){const g=ctx.createRadialGradient(0,-58,4,0,-58,105);g.addColorStop(0,"rgba(255,217,112,.75)");g.addColorStop(1,"rgba(255,217,112,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-58,105,0,6.29);ctx.fill()}
ctx.strokeStyle="#4a3728";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,24);ctx.lineTo(0,-72);ctx.quadraticCurveTo(0,-88,24,-86);ctx.stroke();
ctx.fillStyle=lit?"#ffd970":"#7a8a94";rr(10,-86,28,38,7);ctx.fill();ctx.strokeStyle="#4a3728";ctx.lineWidth=3;ctx.stroke();
text(l.n,24,-62,15,lit?"#7a4a00":"#e8f0f2","center");
ctx.restore();
}
function drawPerson(x,y,color,scale=1,dir=1,walk=0,name="",role=""){
ctx.save();ctx.translate(x,y);ctx.scale(scale*dir,scale);
ctx.fillStyle="rgba(30,50,35,.3)";ctx.beginPath();ctx.ellipse(0,24,20,7,0,0,6.29);ctx.fill();
const sw=Math.sin(walk)*7;
ctx.strokeStyle="#3d2f4f";ctx.lineWidth=7;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-4,8);ctx.lineTo(-6+sw,24);ctx.moveTo(5,8);ctx.lineTo(7-sw,24);ctx.stroke();
ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-13,12);ctx.quadraticCurveTo(-16,-18,0,-24);ctx.quadraticCurveTo(16,-18,13,12);ctx.quadraticCurveTo(0,18,-13,12);ctx.fill();
ctx.fillStyle="#ffe27a";ctx.fillRect(-13,-3,26,5);
ctx.strokeStyle=color;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-11,-14);ctx.lineTo(-19,2+sw*.5);ctx.moveTo(11,-14);ctx.lineTo(19,2-sw*.5);ctx.stroke();
ctx.fillStyle="#f2c79b";ctx.beginPath();ctx.arc(0,-34,13,0,6.29);ctx.fill();
ctx.fillStyle="#4a2f28";ctx.beginPath();ctx.arc(0,-39,13,3.15,6.25);ctx.fill();ctx.fillRect(-13,-40,5,20);
ctx.fillStyle="#20303c";ctx.beginPath();ctx.arc(5,-34,2,0,6.29);ctx.fill();
ctx.restore();
if(name){ctx.save();ctx.translate(x,y);text(name,0,-58*scale,13,"#ffffff","center");if(role)text(role,0,-43*scale,10,"#ffe9ad","center");ctx.restore()}
}
function drawPlayer(){
if(S.boat){
ctx.save();ctx.translate(S.px,S.py);
ctx.fillStyle="rgba(255,255,255,.45)";ctx.beginPath();ctx.ellipse(0,24,72,16,0,0,6.29);ctx.fill();
ctx.fillStyle="#8a5a3b";ctx.beginPath();ctx.moveTo(-62,8);ctx.lineTo(62,8);ctx.lineTo(38,34);ctx.lineTo(-38,34);ctx.closePath();ctx.fill();
ctx.strokeStyle="#5d4037";ctx.lineWidth=4;ctx.stroke();
ctx.strokeStyle="#5d4037";ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(0,-82);ctx.stroke();
ctx.fillStyle="#fff3cf";ctx.beginPath();ctx.moveTo(2,-80);ctx.lineTo(48,-12);ctx.lineTo(2,-12);ctx.closePath();ctx.fill();
ctx.fillStyle="#d95f5f";ctx.beginPath();ctx.moveTo(0,-82);ctx.lineTo(34,-74);ctx.lineTo(0,-64);ctx.closePath();ctx.fill();
ctx.restore();drawPerson(S.px-14,S.py-8,"#2e7d8c",1,S.dir,S.walk,"Wren","Lantern Warden");return;
}
if(S.mount){
ctx.save();ctx.translate(S.px,S.py);ctx.scale(S.dir,1);
ctx.fillStyle="rgba(30,50,35,.3)";ctx.beginPath();ctx.ellipse(0,34,58,13,0,0,6.29);ctx.fill();
const gallop=Math.sin(S.walk)*10;
ctx.strokeStyle="#6b4a2f";ctx.lineWidth=9;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-34,14);ctx.lineTo(-46-gallop,38);ctx.moveTo(-18,16);ctx.lineTo(-8+gallop,38);ctx.moveTo(30,14);ctx.lineTo(44+gallop,38);ctx.moveTo(44,12);ctx.lineTo(34-gallop,38);ctx.stroke();
ctx.fillStyle="#a9744f";ctx.beginPath();ctx.ellipse(0,0,58,27,0,0,6.29);ctx.fill();
ctx.beginPath();ctx.ellipse(58,-24,27,17,-.55,0,6.29);ctx.fill();
ctx.fillStyle="#6b4a2f";ctx.beginPath();ctx.ellipse(42,-34,24,10,-.7,0,6.29);ctx.fill();
ctx.strokeStyle="#6b4a2f";ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(-54,-8);ctx.quadraticCurveTo(-78,8,-70,34);ctx.stroke();
ctx.fillStyle="#20303c";ctx.beginPath();ctx.arc(66,-30,3.5,0,6.29);ctx.fill();
ctx.fillStyle="#b85450";rr(-22,-30,46,24,7);ctx.fill();ctx.strokeStyle="#7a3b3b";ctx.stroke();
ctx.restore();drawPerson(S.px,S.py-42,"#2e7d8c",1.05,S.dir,S.walk,"Wren · Biscuit","Lantern Warden");
}else drawPerson(S.px,S.py,"#2e7d8c",1.12,S.dir,S.walk,"Wren","Lantern Warden");
// lantern in hand + sword arc
const hx=S.px+26*S.dir,hy=S.py-18;
const g=ctx.createRadialGradient(hx,hy,3,hx,hy,86);g.addColorStop(0,"rgba(255,217,112,.8)");g.addColorStop(1,"rgba(255,217,112,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(hx,hy,86,0,6.29);ctx.fill();
ctx.fillStyle="#ffd970";rr(hx-9,hy-13,18,25,5);ctx.fill();ctx.strokeStyle="#7a4a00";ctx.stroke();
if(S.sword>0){ctx.save();ctx.translate(S.px,S.py-22);ctx.rotate(S.dir*(1.1-S.sword*4));ctx.strokeStyle="rgba(230,245,255,.95)";ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,72,-.7,.75);ctx.stroke();ctx.restore()}
if(S.hitFlash>0){ctx.strokeStyle="rgba(255,80,60,.8)";ctx.lineWidth=5;ctx.beginPath();ctx.arc(S.px,S.py-18,48,0,6.29);ctx.stroke()}
}
function drawEnemy(e){
ctx.save();ctx.translate(e.x,e.y+Math.sin(e.phase)*4);
ctx.fillStyle="rgba(30,50,35,.3)";ctx.beginPath();ctx.ellipse(0,22,30,9,0,0,6.29);ctx.fill();
ctx.fillStyle=e.color;
if(e.name.includes("Slime")){ctx.beginPath();ctx.ellipse(0,2,34,27,0,3.14,0);ctx.quadraticCurveTo(34,24,0,24);ctx.quadraticCurveTo(-34,24,-34,2);ctx.fill()}
else if(e.name.includes("Wisp")){ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(0,-18,27,0,6.29);ctx.fill();ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(-10,28);ctx.lineTo(0,4);ctx.lineTo(12,28);ctx.lineTo(24,0);ctx.fill()}
else{ctx.beginPath();ctx.ellipse(0,2,40,24,0,0,6.29);ctx.fill();ctx.beginPath();ctx.ellipse(38,-12,20,15,-.3,0,6.29);ctx.fill();
ctx.beginPath();ctx.moveTo(28,-26);ctx.lineTo(34,-44);ctx.lineTo(42,-26);ctx.closePath();ctx.fill();
ctx.strokeStyle=e.color;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-26,16);ctx.lineTo(-32,34);ctx.moveTo(24,16);ctx.lineTo(30,34);ctx.stroke()}
ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(10,-16,6,0,6.29);ctx.arc(26,-16,6,0,6.29);ctx.fill();
ctx.fillStyle="#c0392b";ctx.beginPath();ctx.arc(11,-16,3,0,6.29);ctx.arc(27,-16,3,0,6.29);ctx.fill();
ctx.restore();text(e.name,e.x,e.y-52,12,"#ffe0d6","center");
bar(e.x-34,e.y-46,68,8,e.hp/e.maxhp,"#e05a4e","");
}
function drawWorld(){
const camX=clamp(S.px-W/2,0,WORLD.w-W),camY=clamp(S.py-H/2,0,WORLD.h-H);
ctx.save();ctx.translate(-camX+(S.shake?(rng()-.5)*S.shake:0),-camY+(S.shake?(rng()-.5)*S.shake:0));
drawTerrain(ctx,{x:camX,y:camY},S.time);
for(const f of FLOWERS){if(f.x<camX-40||f.x>camX+W+40||f.y<camY-40||f.y>camY+H+40)continue;ctx.fillStyle=["#ff8fab","#ffd970","#ffffff","#c39bd3"][Math.floor(f.v*4)];ctx.beginPath();ctx.arc(f.x,f.y,3.5,0,6.29);ctx.fill()}
for(const r of REEDS){ctx.strokeStyle="#3e7d44";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(r.x,r.y+18);ctx.quadraticCurveTo(r.x+6,r.y-18,r.x+12,r.y-34*r.s);ctx.stroke();ctx.fillStyle="#8a5a3b";ctx.fillRect(r.x+8,r.y-42*r.s,7,18)}
for(const h of HOUSES)drawHouse(ctx,h,S.time);
for(const l of LANDMARKS)if(l.icon!=="town")drawLandmark(l,S.time);
// market stalls in town
for(let i=0;i<6;i++){const x=650+i*68,y=1585+(i%2)*46;ctx.fillStyle="#8a5a3b";ctx.fillRect(x-24,y,48,28);ctx.fillStyle=["#d95f5f","#4a90b8","#e3b341","#58b368","#af7ac5","#e67e22"][i];ctx.beginPath();ctx.moveTo(x-32,y);ctx.lineTo(x,y-30);ctx.lineTo(x+32,y);ctx.closePath();ctx.fill();
ctx.fillStyle="#fff3cf";for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(x-15+j*10,y+12,5,0,6.29);ctx.fill()}}
// quest route: dotted golden path from player to objective
const q=quest();
ctx.save();ctx.strokeStyle="rgba(255,217,112,.95)";ctx.lineWidth=5;ctx.setLineDash([4,18]);ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(S.px,S.py-10);
ctx.quadraticCurveTo((S.px+q.x)/2,(S.py+q.y)/2-130,q.x,q.y);ctx.stroke();ctx.restore();
const pulse=1+Math.sin(performance.now()/280)*.16;
ctx.save();ctx.translate(q.x,q.y-92);ctx.scale(pulse,pulse);
ctx.fillStyle="#ffd970";ctx.beginPath();ctx.moveTo(0,34);ctx.lineTo(-20,-8);ctx.lineTo(20,-8);ctx.closePath();ctx.fill();
ctx.beginPath();ctx.arc(0,-18,21,0,6.29);ctx.fill();text("!",0,-10,26,"#7a4a00","center");ctx.restore();
text(q.target,q.x,q.y-128,17,"#fff3cf","center");
for(const p of pickups){if(p.taken)continue;const bob=Math.sin(performance.now()/420+p.phase)*5;ctx.save();ctx.translate(p.x,p.y+bob);
if(p.kind==="star"){ctx.fillStyle="#ffd970";ctx.beginPath();for(let i=0;i<10;i++){const a=-1.57+i*.628,r=i%2?7:16;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill()}
else if(p.kind==="herb"){ctx.strokeStyle="#58b368";ctx.lineWidth=4;for(let i=-1;i<2;i++){ctx.beginPath();ctx.moveTo(0,10);ctx.quadraticCurveTo(i*12,-8,i*16,-22);ctx.stroke()}ctx.fillStyle="#a8e6a0";ctx.beginPath();ctx.arc(0,-20,7,0,6.29);ctx.fill()}
else if(p.kind==="coin"){ctx.fillStyle="#f4c542";ctx.beginPath();ctx.arc(0,0,11,0,6.29);ctx.fill();text("c",0,5,13,"#7a4a00","center")}
else{ctx.fillStyle="#a8dcf0";ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(13,4);ctx.lineTo(0,20);ctx.lineTo(-13,4);ctx.closePath();ctx.fill()}
ctx.restore()}
LANTERNS.forEach((l,i)=>drawLanternPost(l,S.lanterns.has(i),S.time));
const drawables=[];
for(const t of TREES)drawables.push({y:t.y,f:()=>drawTree(ctx,t,false)});
for(const t of PINES)drawables.push({y:t.y,f:()=>drawTree(ctx,t,true)});
for(const r of ROCKS)drawables.push({y:r.y,f:()=>{ctx.fillStyle="#8d9aa5";ctx.beginPath();ctx.ellipse(r.x,r.y,24*r.s,16*r.s,r.r,0,6.29);ctx.fill();ctx.fillStyle="#aebbc4";ctx.beginPath();ctx.ellipse(r.x-6,r.y-6,13*r.s,8*r.s,r.r,0,6.29);ctx.fill()}});
for(const n of npcs)drawables.push({y:n.y,f:()=>{drawPerson(n.x,n.y,n.color,1,Math.sin(performance.now()/2400+n.phase)>0?1:-1,performance.now()/180+n.phase,n.name,n.role);
if(QUESTS.some(qq=>qq.giver===n.name&&!S.done.has(QUESTS.indexOf(qq)))){ctx.fillStyle="#ffd970";ctx.beginPath();ctx.arc(n.x+30,n.y-72+Math.sin(performance.now()/300)*4,13,0,6.29);ctx.fill();text("!",n.x+30,n.y-66+Math.sin(performance.now()/300)*4,17,"#7a4a00","center")}}});
for(const e of enemies)if(!e.dead)drawables.push({y:e.y,f:()=>drawEnemy(e)});
drawables.push({y:S.py,f:drawPlayer});
drawables.sort((a,b)=>a.y-b.y).forEach(d=>{if(d.y>camY-180&&d.y<camY+H+180)d.f()});
for(const p of particles){ctx.globalAlpha=clamp(p.life,0,1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);ctx.fill()}ctx.globalAlpha=1;
for(const f of floaters)text(f.text,f.x,f.y,17,f.color,"center");
// region label in world
for(const r of REGIONS){if(r.x>camX&&r.x<camX+W&&r.y>camY&&r.y<camY+H)text(r.name,r.x,r.y-r.r*.48,22,"rgba(255,248,230,.9)","center")}
ctx.restore();
return {camX,camY};
}
function drawWeatherAndLight(){
const t=S.time;
let dark=0;if(t<6)dark=.48;else if(t<8)dark=.48-(t-6)*.24;else if(t>17)dark=Math.min(.52,(t-17)*.13);
if(t>17&&t<20){ctx.fillStyle="rgba(255,140,60,"+(.16-Math.abs(t-18.5)*.05)+")";ctx.fillRect(0,0,W,H)}
if(dark>0){ctx.fillStyle="rgba(16,24,64,"+dark+")";ctx.fillRect(0,0,W,H);
if(dark>.25){ctx.fillStyle="#ffffff";for(let i=0;i<90;i++){const x=(i*173)%W,y=(i*97)%360;ctx.globalAlpha=.35+((i*37)%60)/100;ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
ctx.fillStyle="#f7ead0";ctx.beginPath();ctx.arc(1130,82,34,0,6.29);ctx.fill();ctx.fillStyle="rgba(16,24,64,.9)";ctx.beginPath();ctx.arc(1112,72,30,0,6.29);ctx.fill()}}
const now=performance.now()/16;
if(S.weather==="rain"){ctx.strokeStyle="rgba(190,225,255,.65)";ctx.lineWidth=2;for(let i=0;i<130;i++){const x=(i*89+now*7)%W,y=(i*61+now*19)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-7,y+22);ctx.stroke()}}
if(S.weather==="snow"){ctx.fillStyle="rgba(255,255,255,.9)";for(let i=0;i<150;i++){const x=(i*83+Math.sin(now/40+i)*24)%W,y=(i*47+now*2.2)%H;ctx.beginPath();ctx.arc(x,y,2.6,0,6.29);ctx.fill()}}
if(S.weather==="petals"){for(let i=0;i<90;i++){const x=(i*97+now*2.6)%W,y=(i*53+now*1.5)%H;ctx.fillStyle=i%2?"rgba(255,170,200,.85)":"rgba(255,217,112,.85)";ctx.save();ctx.translate(x,y);ctx.rotate(now/30+i);ctx.beginPath();ctx.ellipse(0,0,7,3.5,0,0,6.29);ctx.fill();ctx.restore()}}
if(S.weather==="mist"){ctx.fillStyle="rgba(230,245,235,.2)";for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse((i*230+now*.7)%(W+300)-150,130+i*82,260,44,0,0,6.29);ctx.fill()}}
// fireflies at dusk/night
if(t>17.5||t<6){for(let i=0;i<46;i++){const x=(i*211+Math.sin(now/36+i)*44)%W,y=180+(i*79)%470;ctx.fillStyle="rgba(255,240,150,.9)";ctx.beginPath();ctx.arc(x,y,2.6,0,6.29);ctx.fill()}}
}
function drawMinimap(x,y,w,h,big=false){
panel(x-6,y-6,w+12,h+12,.88);
ctx.save();rr(x,y,w,h,10);ctx.clip();
ctx.fillStyle="#79b66a";ctx.fillRect(x,y,w,h);
for(const r of REGIONS){ctx.fillStyle=r.color;ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(x+r.x/WORLD.w*w,y+r.y/WORLD.h*h,r.r/WORLD.w*w,0,6.29);ctx.fill()}ctx.globalAlpha=1;
ctx.fillStyle="#62aed6";ctx.beginPath();ctx.ellipse(x+2050/WORLD.w*w,y+1650/WORLD.h*h,470/WORLD.w*w,300/WORLD.h*h,-.12,0,6.29);ctx.fill();
ctx.strokeStyle="#dcbf8a";ctx.lineWidth=big?5:3;for(const road of ROADS){ctx.beginPath();road.forEach((p,i)=>i?ctx.lineTo(x+p[0]/WORLD.w*w,y+p[1]/WORLD.h*h):ctx.moveTo(x+p[0]/WORLD.w*w,y+p[1]/WORLD.h*h));ctx.stroke()}
for(const l of LANDMARKS){ctx.fillStyle="#fff3cf";ctx.beginPath();ctx.arc(x+l.x/WORLD.w*w,y+l.y/WORLD.h*h,big?5:3,0,6.29);ctx.fill();if(big)text(l.name,x+l.x/WORLD.w*w+8,y+l.y/WORLD.h*h+4,13,"#ffffff")}
LANTERNS.forEach((l,i)=>{ctx.fillStyle=S.lanterns.has(i)?"#ffd970":"#5d6d7e";ctx.beginPath();ctx.arc(x+l.x/WORLD.w*w,y+l.y/WORLD.h*h,big?7:4,0,6.29);ctx.fill();if(big)text(l.n,x+l.x/WORLD.w*w,y+l.y/WORLD.h*h+4,10,"#5d4037","center")});
const q=quest();ctx.strokeStyle="#ffd970";ctx.lineWidth=3;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(x+S.px/WORLD.w*w,y+S.py/WORLD.h*h);ctx.lineTo(x+q.x/WORLD.w*w,y+q.y/WORLD.h*h);ctx.stroke();ctx.setLineDash([]);
ctx.fillStyle="#ffd970";ctx.beginPath();ctx.arc(x+q.x/WORLD.w*w,y+q.y/WORLD.h*h,big?10:6,0,6.29);ctx.fill();text("!",x+q.x/WORLD.w*w,y+q.y/WORLD.h*h+5,big?15:10,"#7a4a00","center");
ctx.fillStyle="#ffffff";ctx.strokeStyle="#2e7d8c";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+S.px/WORLD.w*w,y+S.py/WORLD.h*h,big?9:6,0,6.29);ctx.fill();ctx.stroke();
ctx.restore();
if(big)for(const r of REGIONS)text(r.name,x+r.x/WORLD.w*w,y+(r.y-r.r*.55)/WORLD.h*h,16,"#ffffff","center");
}
function drawHUD(){
const q=quest(),dist=Math.round(Math.hypot(q.x-S.px,q.y-S.py)/10);
// compass
panel(430,12,420,38,.72);
text("N",640,38,18,"#ffe27a","center");text("W",500,38,14,"#d8ecd0","center");text("E",780,38,14,"#d8ecd0","center");
const ang=Math.atan2(q.x-S.px,-(q.y-S.py));ctx.save();ctx.translate(640+Math.sin(ang)*150,31);ctx.fillStyle="#ffd970";ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(8,8);ctx.lineTo(-8,8);ctx.closePath();ctx.fill();ctx.restore();
text(S.region+" · "+regionAt(S.px,S.py).mood,640,68,14,"#fff3cf","center");
// player card
panel(16,14,318,132);
ctx.fillStyle="#2e7d8c";ctx.beginPath();ctx.arc(58,58,34,0,6.29);ctx.fill();ctx.strokeStyle="#ffe27a";ctx.lineWidth=3;ctx.stroke();
text("W",58,70,30,"#ffffff","center");
text("Wren · Lantern Warden",104,42,19);text("Level "+S.level+" · "+DIFFICULTIES[S.difficulty].name,104,64,14,"#ffe9ad");
bar(104,76,204,17,S.hp/S.maxhp,"#e05a4e","HP "+Math.ceil(S.hp)+"/"+S.maxhp);
bar(104,99,204,14,S.st/100,"#58b368","Stamina");
bar(24,122,292,13,(S.xp%(S.level*140))/(S.level*140),"#7a5ea8","XP "+S.xp);
// quest banner
panel(392,78,496,86,.86);
text("MAIN QUEST · "+(S.done.size+1)+"/"+QUESTS.length,640,102,13,"#ffe27a","center");
text(q.title,640,128,23,"#ffffff","center");
text(q.brief+"  ("+dist+"m)",640,152,14,"#e8f3d8","center");
// clock + minimap
panel(946,14,318,196);
text("Day "+S.day+"  "+fmtTime()+"  "+S.weather,1105,40,17,"#ffffff","center");
drawMinimap(990,52,230,132);
text("M full map · gold route = quest",1105,202,12,"#ffe9ad","center");
// resources row
panel(16,156,318,54);
text("Lanterns "+S.lanterns.size+"/9",30,180,17,"#ffd970");
text("Coins "+S.coins,150,180,17,"#ffe27a");text("Stars "+S.stars,248,180,17,"#fff3cf");
text(S.mount?"Horse: Biscuit":S.boat?"Boat: reed sail":"On foot · F for horse/boat",30,201,13,"#d8ecd0");
// inventory + controls
panel(16,540,300,164);
text("Satchel",32,566,17,"#ffe27a");
S.inventory.forEach((it,i)=>{ctx.fillStyle="rgba(255,243,207,.14)";rr(32+(i%2)*136,578+Math.floor(i/2)*42,126,34,8);ctx.fill();text(it,40+(i%2)*136,600+Math.floor(i/2)*42,13)});
text("WASD move · Shift sprint · E talk/light",32,676,12,"#d8ecd0");
text("Space sword · Q flare · M map · J journal",32,694,12,"#d8ecd0");
// action bar
panel(430,622,420,82);
const acts=[["Sword","Space",S.sword],["Flare","Q",S.flare],["Talk","E",0],["Horse","F",0],["Map","M",0]];
acts.forEach((a,i)=>{const x=448+i*80;ctx.fillStyle=a[2]>0?"rgba(120,120,120,.5)":"rgba(255,217,112,.22)";rr(x,636,68,52,11);ctx.fill();ctx.strokeStyle="#ffe27a";ctx.stroke();
text(a[0],x+34,660,15,"#ffffff","center");text(a[1],x+34,680,12,"#ffe9ad","center")});
// event log
panel(964,540,300,164);
text("Vale Chronicle",980,566,17,"#ffe27a");
S.log.slice(0,4).forEach((line,i)=>{const words=line.split(" ");let row="",rows=[];for(const wd of words){if((row+" "+wd).length>34){rows.push(row);row=wd}else row=row?row+" "+wd:wd}rows.push(row);
rows.slice(0,2).forEach((r,j)=>text(r,980,590+i*30+j*15,12,"#e8f3d8","left","normal"))});
if(S.dialogue){panel(300,470,680,104,.94);text(S.dialogue.name,326,500,19,"#ffd970");
const words=S.dialogue.text.split(" ");let row="",rows=[];for(const wd of words){if((row+" "+wd).length>72){rows.push(row);row=wd}else row=row?row+" "+wd:wd}rows.push(row);
rows.forEach((r,i)=>text(r,326,528+i*22,17,"#ffffff","left","normal"));text("E / Esc",948,552,12,"#ffe9ad","right")}
if(S.toastT>0){panel(340,176,600,44,.92);text(S.toast,640,204,18,"#ffd970","center")}
const n=nearestNpc(),l=nearestLantern();
if(!S.dialogue&&(n||l)){panel(500,452,280,40,.88);text(l&&!S.lanterns.has(l.i)?"E — Light Lantern "+l.n:"E — Talk to "+(n?n.name:""),640,478,16,"#ffffff","center")}
}
function drawMapOverlay(){
ctx.fillStyle="rgba(8,24,18,.72)";ctx.fillRect(0,0,W,H);
panel(90,42,1100,636,.96);
text("VERDANT VALE — MAP OF THE NINE LANTERNS",640,84,28,"#ffd970","center");
text("7 regions · 12 landmarks · 18 neighbours · 12 quests · cross on foot, by horse, or by reed boat",640,110,15,"#e8f3d8","center");
drawMinimap(150,128,760,470,true);
text("Quest Journal",950,150,20,"#ffd970","center");
QUESTS.forEach((q,i)=>{const y=182+i*34;ctx.fillStyle=S.done.has(i)?"rgba(88,179,104,.35)":i===S.quest?"rgba(255,217,112,.35)":"rgba(255,255,255,.08)";rr(852,y-20,300,30,8);ctx.fill();
text((S.done.has(i)?"done ":i===S.quest?"now  ":"     ")+q.title,862,y,13,S.done.has(i)?"#a8e6a0":"#ffffff")});
text("Gold route = current quest · M / Esc to close",640,650,15,"#ffe9ad","center");
}
function drawJournal(){
ctx.fillStyle="rgba(8,24,18,.66)";ctx.fillRect(0,0,W,H);panel(290,70,700,580,.97);
text("WREN'S JOURNAL",640,116,30,"#ffd970","center");
text("Day "+S.day+" · "+S.region+" · Lanterns "+S.lanterns.size+"/9 · Level "+S.level,640,146,16,"#e8f3d8","center");
QUESTS.forEach((q,i)=>{const y=190+i*38;text((S.done.has(i)?"[x] ":i===S.quest?"[>] ":"[ ] ")+q.title,340,y,17,i===S.quest?"#ffd970":"#ffffff");
text(q.giver+" → "+q.target+" · reward "+q.reward,380,y+18,12,"#cfe6c8","left","normal")});
text("J / Esc to close",640,626,14,"#ffe9ad","center");
}
function drawTitle(){
S.px=820;S.py=1510;drawWorld();drawWeatherAndLight();
ctx.fillStyle="rgba(10,30,22,.45)";ctx.fillRect(0,0,W,H);
panel(290,92,700,500,.92);
text("VERDANT VALE",640,176,58,"#ffd970","center");
text("The Nine Lanterns",640,222,34,"#ffffff","center");
text("Cross a living valley on foot, by horse and by reed boat.",640,262,18,"#e8f3d8","center");
text("Light nine lanterns · help 18 neighbours · finish 12 quests",640,292,16,"#ffe9ad","center");
DIFFICULTIES.forEach((d,i)=>{const x=390+i*180;ctx.fillStyle=i===S.difficulty?"rgba(255,217,112,.4)":"rgba(255,255,255,.1)";rr(x,330,160,86,14);ctx.fill();ctx.strokeStyle="#ffe27a";ctx.stroke();
text((i+1)+" · "+d.name,x+80,364,19,"#ffffff","center");text(d.desc,x+80,392,11,"#e8f3d8","center","normal")});
text("Press ENTER to begin",640,478,26,"#ffd970","center");
text("WASD move · E talk/light · F horse/boat · Space sword · Q flare · M map · J journal",640,522,14,"#d8ecd0","center");
text("A complete open world: 7 regions, day and night, weather, wolves and honey buns.",640,552,14,"#ffe9ad","center");
}
function setupShot(n){
S.mode="play";
if(n===1){S.px=820;S.py=1510;S.time=9.4;S.weather="clear";S.quest=3;S.dialogue={name:"Mayor Bramble",text:"Nine lanterns went dark, Wren. Follow the gold route to Mirror Lake Dock."};S.mount=false}
if(n===2){S.px=2050;S.py=1650;S.time=18.4;S.weather="petals";S.quest=3;S.boat=true;S.dialogue={name:"Old Tobin",text:"Sail east to the Lighthouse of Reeds and light Lantern IV."}}
if(n===3){S.px=2860;S.py=560;S.time=20.6;S.weather="snow";S.quest=5;S.mount=true;S.sword=.2;S.dialogue={name:"Nils Frost",text:"Ring the Frostbell, Wren. The peaks are listening."}}
if(n===4){S.px=1500;S.py=1300;S.time=11.2;S.weather="clear";S.quest=5;S.mapOpen=true}
}
if(SHOT){setupShot(SHOT);S.region=regionAt(S.px,S.py).name}
function frame(now){
const dt=Math.min(.05,(now-last)/1000);last=now;
update(dt);
ctx.clearRect(0,0,W,H);
if(S.mode==="title")drawTitle();
else{drawWorld();drawWeatherAndLight();drawHUD();if(S.mapOpen)drawMapOverlay();if(S.journal)drawJournal()}
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

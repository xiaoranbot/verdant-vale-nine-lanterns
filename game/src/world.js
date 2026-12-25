// World generation and terrain painting for Verdant Vale.
function mulberry(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rng = mulberry(20261225);
function scatter(count, test){const out=[];let guard=0;while(out.length<count&&guard<count*30){guard++;const x=80+rng()*(WORLD.w-160),y=80+rng()*(WORLD.h-160);if(!test||test(x,y))out.push({x,y,s:.7+rng()*.8,r:rng()*6.28,v:rng()})}return out}
function dist2(x,y,a,b){const dx=x-a,dy=y-b;return dx*dx+dy*dy}
function inLake(x,y){return ((x-2050)/470)**2+((y-1650)/300)**2<1}
function nearTown(x,y){return dist2(x,y,820,1450)<420*420}
const TREES = scatter(520,(x,y)=>!inLake(x,y)&&!nearTown(x,y)&&y<2250);
const PINES = scatter(260,(x,y)=>x<1300&&y<1200&&!inLake(x,y));
const ROCKS = scatter(150,(x,y)=>!inLake(x,y)&&!nearTown(x,y));
const FLOWERS = scatter(420,(x,y)=>!inLake(x,y));
const REEDS = scatter(180,(x,y)=>{const d=((x-2050)/520)**2+((y-1650)/340)**2;return d>.72&&d<1.08});
const HOUSES = [];
(function buildTown(){
const roofs=["#b85450","#c97b4a","#7a5ea8","#4a7a9e","#a85d7a","#5e8c61"];
for(let i=0;i<34;i++){const a=i/34*6.283,r=120+(i%5)*72;HOUSES.push({x:820+Math.cos(a)*r*1.25,y:1450+Math.sin(a)*r*.82,w:54+(i%4)*10,h:42+(i%3)*9,roof:roofs[i%roofs.length],wall:["#f3e2c2","#e8d3ae","#f7ead0","#e2cfa8"][i%4]})}
HOUSES.push({x:1680,y:2240,w:70,h:54,roof:"#8a5a3b",wall:"#f3e2c2"});
HOUSES.push({x:1120,y:2060,w:62,h:48,roof:"#4a7a9e",wall:"#f7ead0"});
HOUSES.push({x:2980,y:1980,w:66,h:50,roof:"#c0392b",wall:"#f5deb3"});
HOUSES.push({x:1600,y:560,w:64,h:52,roof:"#5d6dbe",wall:"#e8e6f5"});
})();
const ROADS = [
[[820,1450],[1100,1380],[1420,1180],[1650,900],[1580,540]],
[[820,1450],[1200,1560],[1600,1600],[1780,1580]],
[[820,1450],[1050,1850],[1350,2100],[1680,2180],[2150,2250],[2450,2250],[3020,2050]],
[[650,760],[900,1000],[1200,1250],[1600,900],[2200,700],[2920,430]],
[[2320,1420],[2600,1700],[3020,2050]],
[[820,1450],[700,1100],[650,760]]
];
function drawRoad(ctx,pts){
ctx.lineCap="round";ctx.lineJoin="round";
for(const pass of [[26,"#c9a86a"],[20,"#dcbf8a"],[3,"#fff3cf"]]){
ctx.strokeStyle=pass[1];ctx.lineWidth=pass[0];ctx.setLineDash(pass[0]===3?[16,22]:[]);
ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
}
ctx.setLineDash([]);
}
function drawTree(ctx,t,pine){
ctx.save();ctx.translate(t.x,t.y);ctx.scale(t.s,t.s);
ctx.fillStyle="rgba(30,60,35,.25)";ctx.beginPath();ctx.ellipse(8,10,26,9,0,0,6.29);ctx.fill();
ctx.fillStyle="#6b4a2f";ctx.fillRect(-4,-6,8,22);
if(pine){
for(let i=0;i<3;i++){ctx.fillStyle=["#2e6b3e","#35784a","#3f8a55"][i];ctx.beginPath();ctx.moveTo(0,-62+i*20);ctx.lineTo(30-i*6,-8+i*16);ctx.lineTo(-30+i*6,-8+i*16);ctx.closePath();ctx.fill()}
ctx.fillStyle="rgba(255,255,255,.75)";ctx.beginPath();ctx.moveTo(0,-62);ctx.lineTo(9,-44);ctx.lineTo(-9,-44);ctx.closePath();ctx.fill();
}else{
const greens=["#3e7d44","#4c914f","#5da85c","#6db56a"];
for(let i=0;i<5;i++){ctx.fillStyle=greens[(i+Math.floor(t.v*4))%4];ctx.beginPath();ctx.arc(Math.cos(i*1.7+t.r)*17,-28+Math.sin(i*1.7)*13,24-(i%2)*5,0,6.29);ctx.fill()}
ctx.fillStyle="rgba(255,230,150,.8)";
for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(Math.cos(t.r+i*2)*22,-34+Math.sin(i*3)*16,3,0,6.29);ctx.fill()}
}
ctx.restore();
}
function drawHouse(ctx,h,time){
ctx.save();ctx.translate(h.x,h.y);
ctx.fillStyle="rgba(40,50,30,.28)";ctx.beginPath();ctx.ellipse(10,h.h*.62,h.w*.68,12,0,0,6.29);ctx.fill();
ctx.fillStyle=h.wall;ctx.fillRect(-h.w/2,-h.h/2,h.w,h.h);
ctx.strokeStyle="rgba(90,60,35,.55)";ctx.lineWidth=2;ctx.strokeRect(-h.w/2,-h.h/2,h.w,h.h);
ctx.fillStyle=h.roof;ctx.beginPath();ctx.moveTo(-h.w/2-10,-h.h/2);ctx.lineTo(0,-h.h/2-34);ctx.lineTo(h.w/2+10,-h.h/2);ctx.closePath();ctx.fill();
ctx.fillStyle="rgba(255,255,255,.25)";ctx.beginPath();ctx.moveTo(0,-h.h/2-34);ctx.lineTo(h.w/2+10,-h.h/2);ctx.lineTo(6,-h.h/2);ctx.closePath();ctx.fill();
ctx.fillStyle="#6b4a2f";ctx.fillRect(-8,h.h/2-26,16,26);
ctx.fillStyle=time>18||time<6?"#ffd970":"#9fd4e8";
ctx.fillRect(-h.w/2+9,-h.h/2+13,13,15);ctx.fillRect(h.w/2-22,-h.h/2+13,13,15);
ctx.strokeStyle="#6b4a2f";ctx.strokeRect(-h.w/2+9,-h.h/2+13,13,15);ctx.strokeRect(h.w/2-22,-h.h/2+13,13,15);
ctx.fillStyle="#8a5a3b";ctx.fillRect(h.w/2-18,-h.h/2-30,10,22);
ctx.restore();
}
function drawMountain(ctx,x,y,s,snow){
ctx.save();ctx.translate(x,y);ctx.scale(s,s);
ctx.fillStyle="rgba(50,70,90,.25)";ctx.beginPath();ctx.ellipse(16,34,105,20,0,0,6.29);ctx.fill();
ctx.fillStyle="#7d93a5";ctx.beginPath();ctx.moveTo(-105,38);ctx.lineTo(0,-118);ctx.lineTo(105,38);ctx.closePath();ctx.fill();
ctx.fillStyle="#93aabb";ctx.beginPath();ctx.moveTo(0,-118);ctx.lineTo(105,38);ctx.lineTo(8,38);ctx.closePath();ctx.fill();
ctx.fillStyle=snow?"#ffffff":"#dfe9ee";ctx.beginPath();ctx.moveTo(-34,-72);ctx.lineTo(0,-118);ctx.lineTo(36,-70);ctx.lineTo(14,-82);ctx.lineTo(-4,-66);ctx.lineTo(-18,-84);ctx.closePath();ctx.fill();
ctx.strokeStyle="rgba(60,80,100,.4)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-40,20);ctx.lineTo(-8,-48);ctx.lineTo(24,8);ctx.stroke();
ctx.restore();
}
const MOUNTAINS=[[2550,420,1.15],[2850,330,1.45],[3150,470,1.2],[3350,300,1.0],[2300,560,.85],[3050,720,.8],[420,360,.8],[250,560,.65]];
function drawTerrain(ctx,cam,time){
const grad=ctx.createLinearGradient(0,0,WORLD.w,WORLD.h);
grad.addColorStop(0,"#5f9e5f");grad.addColorStop(.45,"#84b866");grad.addColorStop(.75,"#c2b06a");grad.addColorStop(1,"#d9a960");
ctx.fillStyle=grad;ctx.fillRect(0,0,WORLD.w,WORLD.h);
for(const r of REGIONS){
const g=ctx.createRadialGradient(r.x,r.y,40,r.x,r.y,r.r);
g.addColorStop(0,r.color+"cc");g.addColorStop(1,r.color+"00");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,6.29);ctx.fill();
}
// river from peaks to lake to fields
ctx.lineCap="round";
for(const pass of [[58,"#4a90b8"],[44,"#62aed6"],[12,"rgba(220,245,255,.65)"]]){
ctx.strokeStyle=pass[1];ctx.lineWidth=pass[0];ctx.setLineDash(pass[0]===12?[34,46]:[]);
ctx.beginPath();ctx.moveTo(2920,430);ctx.bezierCurveTo(2500,700,2250,1050,2100,1400);ctx.bezierCurveTo(1980,1750,1900,2050,2050,2400);ctx.stroke();
}
ctx.setLineDash([]);
// mirror lake
const lg=ctx.createRadialGradient(1900,1520,60,2050,1650,520);
lg.addColorStop(0,"#a8dcf0");lg.addColorStop(.6,"#62aed6");lg.addColorStop(1,"#3f7fb8");
ctx.fillStyle=lg;ctx.beginPath();ctx.ellipse(2050,1650,470,300,-.12,0,6.29);ctx.fill();
ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(2050,1650,470,300,-.12,0,6.29);ctx.stroke();
ctx.strokeStyle="rgba(255,255,255,.5)";ctx.lineWidth=3;
for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(2050,1650,110+i*48,62+i*30,-.12,.3,2.6);ctx.stroke()}
// oasis
ctx.fillStyle="#7fd4c8";ctx.beginPath();ctx.ellipse(3020,2050,150,82,.2,0,6.29);ctx.fill();
ctx.strokeStyle="#fff3cf";ctx.lineWidth=5;ctx.stroke();
for(const road of ROADS)drawRoad(ctx,road);
// town plaza
ctx.fillStyle="#e3cf9f";ctx.beginPath();ctx.ellipse(820,1450,190,128,0,0,6.29);ctx.fill();
ctx.strokeStyle="#b89b62";ctx.lineWidth=5;ctx.stroke();
ctx.fillStyle="#62aed6";ctx.beginPath();ctx.arc(820,1450,42,0,6.29);ctx.fill();
ctx.strokeStyle="#f7ead0";ctx.lineWidth=7;ctx.stroke();
// wheat stripes
ctx.strokeStyle="rgba(240,210,110,.65)";ctx.lineWidth=7;
for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(1320+i*62,2380);ctx.quadraticCurveTo(1500+i*62,2180,1420+i*62,2020);ctx.stroke()}
// dune curves
ctx.strokeStyle="rgba(255,230,170,.7)";ctx.lineWidth=6;
for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(2850+i*90,2250-(i%3)*130,120+i*18,3.4,5.9);ctx.stroke()}
for(const m of MOUNTAINS)drawMountain(ctx,m[0],m[1],m[2],true);
// soft cloud shadows drifting over the valley
ctx.fillStyle="rgba(40,70,60,.13)";
for(let i=0;i<9;i++){const cx=(i*470+performance.now()/90)%(WORLD.w+500)-250,cy=260+(i%4)*560;ctx.beginPath();ctx.ellipse(cx,cy,230,58,.12,0,6.29);ctx.fill()}
}

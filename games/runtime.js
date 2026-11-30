(() => {
"use strict";
const id = document.body.dataset.game;
const titles = {
"skybound":"Skybound Obby","city-life":"City Life RP","pet-world":"Pet World","neon-rush":"Neon Rush",
"wild-island":"Wild Island","dungeon-quest":"Dungeon Quest","obby-tower":"Tower of Trials","ocean-life":"Ocean Life"
};
const descriptions = {
"skybound":"Jump across floating platforms and reach the glowing finish portal.",
"city-life":"Explore a tiny city, visit places, and collect the five blue tokens.",
"pet-world":"Find the scattered treats and befriend all five little pets.",
"neon-rush":"Steer through the neon track, avoid barriers, and beat your distance record.",
"wild-island":"Explore the island and gather five fruit bundles to complete your supply goal.",
"dungeon-quest":"Find the key, avoid the moving floor traps, and reach the exit.",
"obby-tower":"Climb the tower by jumping between platforms and reach the summit.",
"ocean-life":"Swim through the reef, collect pearls, and avoid the drifting jellyfish."
};
const controls = "Move: WASD / Arrow keys · Jump: Space or ↑ · Restart: R";
document.title = titles[id] + " | OmegaBlox";
document.getElementById("gameTitle").textContent = titles[id] || "OmegaBlox Experience";
document.getElementById("gameDescription").textContent = descriptions[id] || "";
document.getElementById("controls").textContent = controls;
const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
const scoreEl=document.getElementById("score");
const statusEl=document.getElementById("status");
const keys={};
let player, items, hazards, platforms, score, won, tick, camera, mode;
const W=960,H=540;
function reset(){
 player={x:80,y:390,vx:0,vy:0,w:28,h:38,ground:false,dir:1};
 score=0;won=false;tick=0;camera=0;items=[];hazards=[];platforms=[];
 mode=id;
 if(id==="skybound"||id==="obby-tower"){
  const count=id==="skybound"?8:12;
  for(let i=0;i<count;i++) platforms.push({x:(id==="obby-tower"?120:160)+i*(id==="obby-tower"?68:100),y:420-(i%3)*70-(id==="obby-tower"?i*8:0),w:90,h:18});
  items.push({x:id==="obby-tower"?910:920,y:250,r:22,type:"goal"});
  player.y=370;
 } else if(id==="city-life"){
  for(let i=0;i<5;i++) items.push({x:170+i*155,y:385,r:15,type:"token"});
  hazards=[{x:330,y:340,w:90,h:75,type:"building"},{x:600,y:310,w:110,h:105,type:"building"}];
 } else if(id==="pet-world"){
  for(let i=0;i<5;i++) items.push({x:150+i*155,y:390-(i%2)*80,r:18,type:"treat"});
 } else if(id==="neon-rush"){
  player.x=120;player.y=430;
  for(let i=0;i<12;i++) hazards.push({x:430+i*190,y:390-(i%3)*75,w:48,h:55,type:"barrier"});
 } else if(id==="wild-island"){
  for(let i=0;i<5;i++) items.push({x:170+i*150,y:390-(i%2)*90,r:18,type:"fruit"});
  hazards=[{x:440,y:415,w:80,h:35,type:"rock"},{x:740,y:420,w:90,h:30,type:"rock"}];
 } else if(id==="dungeon-quest"){
  items.push({x:730,y:420,r:15,type:"key"});
  hazards=[{x:300,y:405,w:70,h:24,type:"trap"},{x:510,y:350,w:80,h:24,type:"trap"},{x:660,y:420,w:55,h:24,type:"trap"}];
  items.push({x:875,y:420,r:22,type:"goal"});
 } else if(id==="ocean-life"){
  player.y=250;
  for(let i=0;i<6;i++) items.push({x:160+i*135,y:120+(i%3)*105,r:14,type:"pearl"});
  for(let i=0;i<4;i++) hazards.push({x:260+i*190,y:230+(i%2)*80,r:23,type:"jelly"});
 }
 draw();
}
function worldX(x){return x-camera;}
function draw(){
 ctx.clearRect(0,0,W,H);
 const bg=id==="ocean-life"?"#0b4775":id==="neon-rush"?"#10112f":id==="dungeon-quest"?"#27243d":id==="wild-island"?"#b9e5bc":id==="city-life"?"#a9d9f3":id==="pet-world"?"#f9d9ed":"#a9d9ff";
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 if(id==="ocean-life"){
  for(let i=0;i<12;i++){ctx.strokeStyle="rgba(255,255,255,.14)";ctx.beginPath();ctx.arc((i*97-camera*.25)%W,80+(i%5)*90,35,0,Math.PI*2);ctx.stroke();}
 } else {
  ctx.fillStyle=id==="dungeon-quest"?"#51445f":id==="neon-rush"?"#171943":id==="city-life"?"#8ab8ce":id==="wild-island"?"#5da56d":"#73bd72";
  ctx.fillRect(0,470,W,70);
 }
 if(id==="city-life"){
  for(let i=0;i<7;i++){let x=worldX(i*190+80);ctx.fillStyle=["#f4b36d","#a58ad6","#e6e8ef"][i%3];ctx.fillRect(x,240-(i%3)*35,110,230);ctx.fillStyle="#fff4bf";for(let j=0;j<4;j++)ctx.fillRect(x+15+(j%2)*48,260+Math.floor(j/2)*65,20,25);}
 }
 if(id==="skybound"||id==="obby-tower"){
  platforms.forEach(p=>{ctx.fillStyle="#7a66c7";ctx.fillRect(worldX(p.x),p.y,p.w,p.h);ctx.fillStyle="#b9a8ff";ctx.fillRect(worldX(p.x),p.y,p.w,5);});
 }
 if(id==="dungeon-quest"){ctx.fillStyle="#3e354d";ctx.fillRect(0,470,W,70);for(let x=0;x<W;x+=60){ctx.strokeStyle="#62566e";ctx.strokeRect(x,470,60,70);}}
 if(id==="ocean-life"){ctx.fillStyle="#e2c28d";ctx.fillRect(0,490,W,50);for(let i=0;i<10;i++){ctx.fillStyle="#f2d7a4";ctx.fillRect(i*110,490,60,12);}}
 hazards.forEach(h=>{
  const x=worldX(h.x);if(h.type==="jelly"){ctx.fillStyle="#ff8bc8";ctx.beginPath();ctx.arc(x,h.y,h.r,Math.PI,0);ctx.lineTo(x+h.r,h.y+28);ctx.lineTo(x+12,h.y+18);ctx.lineTo(x,h.y+30);ctx.lineTo(x-12,h.y+18);ctx.lineTo(x-h.r,h.y+28);ctx.fill();}
  else {ctx.fillStyle=h.type==="building"?"#657eaa":h.type==="trap"?"#e06b71":h.type==="rock"?"#7a7770":"#ff4f9a";ctx.fillRect(x,h.y,h.w,h.h);}
 });
 items.forEach(it=>{
  const x=worldX(it.x);if(it.type==="goal"){ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x,it.y,25,0,Math.PI*2);ctx.fill();ctx.fillStyle="#8a6dff";ctx.beginPath();ctx.arc(x,it.y,16,0,Math.PI*2);ctx.fill();}
  else {ctx.fillStyle=it.type==="key"?"#ffe06b":it.type==="pearl"?"#fff":it.type==="fruit"?"#ff9c42":it.type==="treat"?"#f5a2cb":"#55d8ff";ctx.beginPath();ctx.arc(x,it.y,it.r,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x-4,it.y-5,4,0,Math.PI*2);ctx.fill();}
 });
 // player
 ctx.fillStyle=id==="ocean-life"?"#ffe18b":id==="neon-rush"?"#f7f55c":"#ffcf74";
 ctx.fillRect(player.x,player.y,player.w,player.h);
 ctx.fillStyle="#27334d";ctx.fillRect(player.x+17,player.y+9,5,5);
 if(id==="pet-world"){ctx.fillStyle="#f5a2cb";ctx.beginPath();ctx.arc(player.x+14,player.y-8,13,0,Math.PI*2);ctx.fill();}
 if(won){ctx.fillStyle="rgba(12,18,35,.72)";ctx.fillRect(0,0,W,H);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 42px system-ui";ctx.fillText("YOU DID IT!",W/2,H/2-8);ctx.font="20px system-ui";ctx.fillText("Press R to play again",W/2,H/2+34);}
}
function overlaps(a,b){return a.x < b.x+(b.w||0) && a.x+a.w > b.x && a.y < b.y+(b.h||0) && a.y+a.h > b.y;}
function update(){
 if(won)return;
 tick++;
 const left=keys.ArrowLeft||keys.a||keys.A, right=keys.ArrowRight||keys.d||keys.D, jump=keys[" "]||keys.ArrowUp||keys.w||keys.W;
 const speed=id==="neon-rush"?4.8:3.6;
 player.vx=(right?speed:0)-(left?speed:0);
 if(player.vx)player.dir=Math.sign(player.vx);
 player.x+=player.vx;
 if(id==="ocean-life"){player.y+=(keys.ArrowUp||keys.w?-3:0)+(keys.ArrowDown||keys.s?3:0);player.y=Math.max(45,Math.min(445,player.y));}
 else {
  if(jump&&player.ground){player.vy=-11.5;player.ground=false;}
  player.vy+=.52;player.y+=player.vy;player.ground=false;
  if(player.y+player.h>=470){player.y=470-player.h;player.vy=0;player.ground=true;}
  if(id==="skybound"||id==="obby-tower"){
   platforms.forEach(p=>{if(player.vy>=0&&player.x+player.w>p.x&&player.x<p.x+p.w&&player.y+player.h>=p.y&&player.y+player.h<=p.y+22){player.y=p.y-player.h;player.vy=0;player.ground=true;}});
   camera=0;
  }
 }
 if(id==="neon-rush"){camera+=3.2;player.x=145;if(tick%110===0)score+=1;}
 if(id==="city-life")camera=Math.max(0,Math.min(500,player.x-350));
 items=items.filter(it=>{
  const dx=(it.x-camera)-(player.x+player.w/2),dy=it.y-(player.y+player.h/2);
  if(Math.hypot(dx,dy)<32){score++;if(it.type==="goal")won=true;return false;}return true;
 });
 if(id==="skybound"||id==="obby-tower"){
  if(player.y>H+50){statusEl.textContent="You fell! Press R to retry.";won=true;}
  if(player.x>platforms[platforms.length-1].x+120)won=true;
 }
 hazards.forEach(h=>{
  if(h.type==="jelly"){h.y+=Math.sin((tick+h.x)*.025)*.7;}
  if(h.type==="barrier"){h.x-=3.2;if(h.x<camera-100)h.x=camera+W+Math.random()*240;}
  const box={x:player.x,y:player.y,w:player.w,h:player.h};
  const target={x:worldX(h.x),y:h.y,w:h.w||h.r*2,h:h.h||h.r*2};
  if(overlaps(box,target)){if(id==="neon-rush"){score=Math.max(0,score-1);h.x=camera+W+Math.random()*300;}else if(id==="dungeon-quest"){player.x=80;player.y=390;}}
 });
 if(id==="dungeon-quest"&&score>=1&&player.x>820)won=true;
 if(id==="city-life"&&score>=5)won=true;
 if(id==="pet-world"&&score>=5)won=true;
 if(id==="wild-island"&&score>=5)won=true;
 if(id==="ocean-life"&&score>=6)won=true;
 if(id==="neon-rush"&&tick>1500)won=true;
 if(player.x>W-35&&id!=="skybound"&&id!=="obby-tower"&&id!=="neon-rush")player.x=W-35;
 scoreEl.textContent=String(score);
 statusEl.textContent=won?"Completed!":(id==="neon-rush"?"Distance: "+Math.floor(tick/10):"Objective: "+(id==="skybound"||id==="obby-tower"?"Reach the portal":id==="dungeon-quest"?"Find the key, then reach the exit":id==="city-life"?"Collect 5 city tokens":"Collect "+(id==="pet-world"?5:id==="wild-island"?5:id==="ocean-life"?6:5)+" items"));
 draw();
}
function frame(){update();requestAnimationFrame(frame);}
window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key.toLowerCase()==="r")reset();});
window.addEventListener("keyup",e=>keys[e.key]=false);
document.querySelectorAll("[data-key]").forEach(b=>{
 const k=b.dataset.key;
 b.addEventListener("pointerdown",e=>{e.preventDefault();keys[k]=true;});
 ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));
});
document.getElementById("restart").addEventListener("click",reset);
document.getElementById("back").addEventListener("click",()=>location.href="../../index.html#catalog");
reset();frame();
})();
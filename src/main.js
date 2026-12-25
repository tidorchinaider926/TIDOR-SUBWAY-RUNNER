import * as THREE from 'three';
import './style.css';

const app=document.querySelector('#app');
app.innerHTML=`
<div id="hud"><div class="top"><div class="brand">⚡ TIDOR RUNNER</div><div class="stats"><span>🏆 <b id="score">0</b></span><span>🪙 <b id="coins">0</b></span></div></div><div class="meter"><div id="progress"></div></div></div>
<div id="start" class="screen"><div class="logo">TIDOR<br><i>SUBWAY RUNNER</i></div><p>Kouri • Sote • Glise • Kolekte pyès</p><button id="play">JWE KOUNYE A</button><small>Glise agoch/dwat pou chanje liy · Anwo pou sote · Anba pou glise</small></div>
<div id="over" class="screen hidden"><h1>Jwèt fini!</h1><p>Skò: <b id="finalScore">0</b> · Pyès: <b id="finalCoins">0</b></p><button id="again">JWE ANKÒ</button></div>
<div id="controls"><button data-move="left">◀</button><button data-move="up">▲</button><button data-move="down">▼</button><button data-move="right">▶</button></div>
<div id="hint">SWIPE TO RUN</div>`;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x83c9f4); scene.fog=new THREE.Fog(0x83c9f4,35,115);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,180);camera.position.set(0,5.1,9.5);camera.lookAt(0,1,-8);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;app.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x52647a,2));const sun=new THREE.DirectionalLight(0xffffff,2.1);sun.position.set(-5,12,8);sun.castShadow=true;scene.add(sun);
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(15,180),mat(0x303b4c));ground.rotation.x=-Math.PI/2;ground.position.z=-55;ground.receiveShadow=true;scene.add(ground);
const rails=[];
for(let lane=-1;lane<=1;lane++){const x=lane*2.35;for(let side of [-.55,.55]){let rail=new THREE.Mesh(new THREE.BoxGeometry(.12,.18,180),mat(0x9daab7,.35));rail.position.set(x+side,.1,-55);scene.add(rail);}}
for(let z=5;z>-150;z-=5){let line=new THREE.Mesh(new THREE.BoxGeometry(.09,.025,1.8),mat(0x8a9aa9));line.position.set(0,.025,z);scene.add(line);}
const player=new THREE.Group();scene.add(player);player.position.set(0,0,2);
const body=new THREE.Mesh(new THREE.BoxGeometry(.75,1,.45),mat(0x13b8a6));body.position.y=1.2;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.31,18,14),mat(0xffc99d));head.position.y=1.92;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.32,16,10,0,Math.PI*2,0,Math.PI/2),mat(0x20212b));hair.position.y=2.04;player.add(hair);
const legMat=mat(0x263b70),armMat=mat(0xffc99d);const legs=[],arms=[];
for(let s of [-1,1]){let l=new THREE.Mesh(new THREE.BoxGeometry(.25,.65,.28),legMat);l.position.set(s*.22,.42,0);player.add(l);legs.push(l);let a=new THREE.Mesh(new THREE.BoxGeometry(.2,.65,.22),armMat);a.position.set(s*.48,1.25,0);player.add(a);arms.push(a);}
const obstacles=[],coinMeshes=[];let lane=0,speed=17,score=0,coins=0,running=false,elapsed=0,spawn=0,coinSpawn=0,duck=0,jump=0;
function box(w,h,d,color,x,y,z){let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function spawnObstacle(){let laneN=Math.floor(Math.random()*3)-1,z=-90,type=Math.random();let obj;
 if(type<.48){obj=box(1.5,1.7,.9,0xe85d4a,laneN*2.35,.85,z);obj.userData={lane:laneN,type:'block'};}
 else if(type<.74){obj=box(1.9,.65,.8,0xf2b544,laneN*2.35,2.15,z);obj.userData={lane:laneN,type:'bar'};}
 else {obj=box(1.8,2.6,.8,0x64748b,laneN*2.35,1.3,z);obj.userData={lane:laneN,type:'train'};}
 obstacles.push(obj);}
function spawnCoin(){let laneN=Math.floor(Math.random()*3)-1;let c=new THREE.Mesh(new THREE.TorusGeometry(.32,.11,10,20),mat(0xffd447,.25));c.position.set(laneN*2.35,1.35,-90);c.rotation.y=Math.PI/2;c.castShadow=true;scene.add(c);coinMeshes.push(c);}
function move(dir){if(!running)return;if(dir==='left')lane=Math.max(-1,lane-1);if(dir==='right')lane=Math.min(1,lane+1);if(dir==='up'&&jump<=0&&duck<=0)jump=.72;if(dir==='down'&&jump<=0)duck=.65;}
function start(){score=0;coins=0;lane=0;speed=17;elapsed=0;spawn=0;coinSpawn=0;jump=0;duck=0;for(let o of obstacles)scene.remove(o);for(let c of coinMeshes)scene.remove(c);obstacles.length=0;coinMeshes.length=0;player.position.set(0,0,2);running=true;document.querySelector('#start').classList.add('hidden');document.querySelector('#over').classList.add('hidden');}
document.querySelector('#play').onclick=start;document.querySelector('#again').onclick=start;
document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();move(b.dataset.move)}));
let sx=0,sy=0;renderer.domElement.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY},{passive:true});
renderer.domElement.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;if(Math.abs(dx)>Math.abs(dy))move(dx>0?'right':'left');else move(dy<0?'up':'down')},{passive:true});
addEventListener('keydown',e=>{if(['ArrowLeft','a'].includes(e.key))move('left');if(['ArrowRight','d'].includes(e.key))move('right');if(['ArrowUp','w',' '].includes(e.key))move('up');if(['ArrowDown','s'].includes(e.key))move('down');});
let last=0;
function end(){running=false;document.querySelector('#finalScore').textContent=Math.floor(score);document.querySelector('#finalCoins').textContent=coins;document.querySelector('#over').classList.remove('hidden');}
function animate(t){requestAnimationFrame(animate);let dt=Math.min((t-last)/1000||0,.04);last=t;
 if(running){elapsed+=dt;score+=dt*10*speed/17;speed=Math.min(29,17+elapsed*.22);spawn+=dt;coinSpawn+=dt;if(spawn>Math.max(.58,1.15-elapsed*.008)){spawn=0;spawnObstacle();}if(coinSpawn>.55){coinSpawn=0;spawnCoin();}
 player.position.x+=(lane*2.35-player.position.x)*Math.min(1,dt*12);
 if(jump>0){jump-=dt;player.position.y=Math.sin((.72-jump)/.72*Math.PI)*1.8;}else player.position.y=0;
 if(duck>0){duck-=dt;player.scale.y=.48;}else player.scale.y+=(1-player.scale.y)*Math.min(1,dt*15);
 player.rotation.z=(lane*2.35-player.position.x)*-.06;
 legs.forEach((l,i)=>l.rotation.x=Math.sin(elapsed*13+i*Math.PI)*.65);arms.forEach((a,i)=>a.rotation.x=Math.sin(elapsed*13+i*Math.PI+2)*.5);
 for(let i=obstacles.length-1;i>=0;i--){let o=obstacles[i];o.position.z+=speed*dt;if(o.position.z>4){scene.remove(o);obstacles.splice(i,1);continue;}if(Math.abs(o.position.z-player.position.z)<.85&&Math.abs(o.position.x-player.position.x)<1.05){let safe=(o.userData.type==='bar'&&duck>0)||(o.userData.type==='block'&&player.position.y>1.05);if(!safe){end();break;}}}
 for(let i=coinMeshes.length-1;i>=0;i--){let c=coinMeshes[i];c.position.z+=speed*dt;c.rotation.z+=dt*5;if(c.position.z>4){scene.remove(c);coinMeshes.splice(i,1);continue;}if(Math.abs(c.position.z-player.position.z)<1&&Math.abs(c.position.x-player.position.x)<1){coins++;scene.remove(c);coinMeshes.splice(i,1);}}
 document.querySelector('#score').textContent=Math.floor(score);document.querySelector('#coins').textContent=coins;document.querySelector('#progress').style.width=(score%1000)/10+'%';
 }
 renderer.render(scene,camera);}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

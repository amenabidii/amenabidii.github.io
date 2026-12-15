// The stage uses a shared bevelled box mesh. Each part has its own pivot and material.
const canvas = document.querySelector("#amenos-stage");
const stage = document.querySelector(".stage");
const controls = document.querySelectorAll(".poses button");
const handle = document.querySelector("#turn-amenos");
const quiet = matchMedia("(prefers-reduced-motion: reduce)");

const vertex = `
  attribute vec3 p;
  uniform vec3 size, center, pivot, joint, camera;
  uniform float radius;
  varying vec3 n, local, pos;
  mat2 rot(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
  vec3 orient(vec3 v,vec3 a) {
    v.yz=rot(a.x)*v.yz;
    v.xy=rot(a.z)*v.xy;
    v.xz=rot(-a.y)*v.xz;
    return v;
  }
  void main(){
    vec3 normal=normalize(sign(p)*step(vec3(.99),abs(p)));
    local=sign(p)*(size*.5-radius)+normal*radius;
    vec3 world=orient(local+center-pivot,joint)+pivot;
    pos=orient(world,vec3(camera.xy,0.));
    n=orient(orient(normal,joint),vec3(camera.xy,0.));
    gl_Position=vec4(pos.x/46.,(pos.y+camera.z)/46.,-pos.z/80.,1.);
  }`;
const fragment = `
  precision mediump float;
  varying vec3 n, local, pos;
  uniform vec4 material;
  void main(){
    vec3 N=normalize(n);
    vec3 light=normalize(vec3(-.56,.83,.85));
    vec3 key=vec3(1.,.94,.87)*max(0.,dot(N,light));
    float rim=pow(1.-max(0.,N.z),2.);
    float gloss=pow(max(0.,dot(N,normalize(light+vec3(0.,0.,1.)))),24.);
    vec3 base=material.rgb;
    vec3 color=base*(vec3(.41,.46,.56)+.77*key);
    color+=vec3(.12,.83,.96)*max(0.,dot(N,normalize(vec3(1.,.18,-.35))))*(.26+.39*rim);
    color+=vec3(.1,.67,.56)*max(0.,-N.y)*.41;
    color+=vec3(.75,1.,1.)*(rim*.14+gloss*.15);
    if(material.a==1.) color=base;
    if(material.a==2.) {
      float shine=1.-smoothstep(0.,1.35,abs(local.x+local.y*.64+1.6));
      color+=vec3(.08,.17,.22)*shine;
    }
    if(material.a==3.) {
      color*=.98+.022*sin(local.x*13.)*sin(local.y*22.);
      color*=1.-.22*smoothstep(-9.,2.,pos.y);
    }
    gl_FragColor=vec4(color,1.);
  }`;

function buildRenderer(gl) {
  const program = gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniforms={};
  for (const name of ["size","center","radius","joint","pivot","camera","material"]) {
    uniforms[name]=gl.getUniformLocation(program,name);
  }
  // 3x3 quads on each face. The outer row rounds over into the adjoining faces.
  const vertices=[], edge=[-1,-.5,.5,1];
  for(let axis=0;axis<3;axis++){
    for (const side of [-1,1]){
      for(let i=0;i<3;i++) for(let j=0;j<3;j++){
        for(const [dx,dy] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
          const point=[];
          point[axis]=side;
          point[(axis+1)%3]=edge[i+dx];
          point[(axis+2)%3]=edge[j+dy];
          vertices.push(...point);
        }
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const location=gl.getAttribLocation(program,"p");
  gl.vertexAttribPointer(location,3,gl.FLOAT,false,0,0);
  gl.enableVertexAttribArray(location);
  gl.enable(gl.DEPTH_TEST);
  function joint(x=0,y=0,z=0,rx=0,ry=0,rz=0){
    gl.uniform3f(uniforms.pivot,x,y,z);
    gl.uniform3f(uniforms.joint,rx,ry,rz);
  }
  function box(x,y,z,w,h,d,hex,round=.57,kind=0) {
    gl.uniform3f(uniforms.size,w,h,d);
    gl.uniform3f(uniforms.center,x,y,z);
    gl.uniform1f(uniforms.radius,Math.min(round,w*.42,h*.42,d*.42));
    gl.uniform4f(uniforms.material,(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255,kind);
    gl.drawArrays(gl.TRIANGLES,0,vertices.length/3);
  }
  return (t,yaw,lookX,lookY,pose,hello)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uniforms.camera,.11+lookY*.08,yaw,Math.sin(2*t)*.72);
    const skin=0xffbb88, dark=0x172339, hair=0x422c29, sage=0x99b880, light=0xb1cd8d;
    const music=pose==="music", working=pose!=="wave";
    const playing=music?Math.sin(t*4.5):0;
    joint();
    // Jeans and layered sneakers
    box(0,-19,0,22,7,12,0x2b4865);
    for(const side of [-1,1]){
      const x=side*6.6;
      box(x,-25,0,10.7,14,11.5,0x44658c);
      box(x,-31,0,11,2,12,0x57799a);
      box(x,-34,2,11.7,5,16.8,dark,.88);
      box(x,-36.4,2,12,1.6,17,0xa0cdd0);
      box(x,-33,9,7,1,2,0x6cffe0,.2,1);
    }
    // Knit sweater, collar and hem
    box(0,-9,0,24,20,14,sage,1,3);
    box(0,-17,0,24.3,3.4,14.3,0x789665);
    box(0,1.5,0,11,6,10,skin);
    box(0,.4,0,14,2.6,12,light,.75,3);
    for(let i=-5;i<=5;i++) box(i*1.93,-9,7,.35,12,.3,0x98b17c,.12,3);

    for(const side of [-1,1]){
      if(!working) {
        if(side===1){
          // The elbow stays at the end of the upper sleeve as the forearm waves.
          joint(12,-3,0,0,0,.14);
          box(17,-3,0,13,8.5,9.5,sage,.9,3);
          joint(22,-1.6,0,.24,0,-.35+(.15+hello*.35)*Math.sin(t*(hello?9:3)));
          box(22,1,0,7.7,11.5,9.5,sage,.9,3);
          box(22,6.4,0,8,2.5,9.65,0x739362);
          box(22,10,0,7.6,6.4,6.2,skin,.86);
          for (let i=-1;i<=1;i++) box(22+i*2.55,14,0,2.37,i===0?4.4:3.1,5.4,skin,.66);
          box(18,10,1.8,2.6,4.6,4,skin);
        } else {
          joint(-14,-3,0,0,0,-.10+.06*Math.sin(2*t));
          box(-15,-8,0,7.8,15,10,sage,.9,3);
          box(-15,-15,0,8,3,10.3,0x739362);
          box(-15,-20,0,7.8,7,8,skin,.86);
          box(-11.5,-19,2.8,2.2,4,4,skin);
        }
      } else {
        const beat=Math.sin(10*t+side*1.6);
        joint(side*14,-3,0,-.8+beat*.056);
        box(side*14,-10,0,7.9,15,9,sage,.9,3);
        joint();
        box(side*12,-11+beat*.6,13,7.6,5,8,skin);
      }
    }

    // Head moves separately from the torso. Glasses catch the blue stage light.
    joint(0,5,0,.026*Math.sin(t*2)+lookY*.08+(working ? .12 : 0),lookX*.27,playing*.072);
    box(0,17,0,32.5,25.5,25,skin,1.4);
    box(0,5.8,0,27,5,23.7,skin,.85);
    box(0,21,-11,35,24,7,hair,1);
    box(0,29,0,36.4,10.6,28.2,hair,.9);
    box(-5,34,1,14,6,22,0x4e3631,.9);
    box(7.3,33,1,9.5,5,23,0x4a302b);
    box(-10,29,13,13,6,5,0x583b30);
    box(-7,31.4,15.5,7,1.3,1,0x85523e);
    box(11.2,27.2,13,8,7,4,0x38262a);
    const blink = t%4.7>4.56;
    for(const side of [-1,1]){
      const x=8.3*side;
      box(side*16.5,13,0,4,7,6,skin);
      box(side*16.5,20.5,-1,3.8,11,25,hair);
      box(side*17,18,6,3.1,2.6,15,dark);
      box(x,22.4,12.8,9,1.65,1.45,hair);
      box(x,16.2,13,14.6,10,3.3,0x141e2b,.9);
      box(x,16.2,14.68,11.3,6.4,.68,0xb1e6e7,.4,2);
      const eyeX=x-.7*side+lookX*1.9;
      box(eyeX,16.25-lookY,15.15,3.65,blink ? .55 : 4.8,.62,0x152236,.4);
      if (!blink) box(eyeX-.88,17.5-lookY,15.52,1.25,1.25,.28,0xffffff,.07,1);
      if (music) {
        box(side*18.2,21,0,3.4,20,5,dark);
        box(side*19.5,15,0,6.8,12,12,0x26384d,1.3);
        box(side*23,15,0,1,8,8,0x58fde1,.4,1);
      }
    }
    if(music) box(0,36,0,38,3.4,6,dark);
    box(0,17.1,13.8,4.6,2.55,1.7,0x162031);
    box(0,11.3,12.65,3.3,2.5,2,0xeb996c);
    box(0,5,12,10,3,2,hair);
    box(0,7.7,12.7,7,1.8,1.6,0x5f3129);
    for(const side of [-1,1]) box(side*3.95,8.35,12.8,1.45,1.6,1.5,hair);
    box(0,8.2,13.65,5.9,1.15,.34,0xffeddf);

    joint();
    if(pose==="code"){
      box(0,-15,17,35,1.4,15,0x2e4863);
      joint(0,-15,24,-.15);
      box(0,-7.5,24,35,16,1.5,0x203955,.65);
      box(0,-7.5,24.8,33,14,.35,0x142437);
      for (let i=-2;i<=2;i++) {
        const w=1.3;
        for(const side of [-1,1]) box(side*(6-Math.abs(i)),i-7,25.2,w,1.15,.44,0x7affdf,.1,1);
        box(i*.5,i-7,25.2,w,1.15,.44,0x7affdf,.1,1);
      }
    } else if (music) {
      box(0,-16.5,14,47,5,13,dark);
      box(0,-15.5,20.6,45,.52,.4,0x7affdf,.1,1);
      for (let i=-10;i<=10;i++) {
        const active = Math.abs(i-5*Math.sin(t*3))<.8;
        box(i*2.13,-14,16,2.04,2.8,9,active?0x80ffdf:0xf5faff,.13);
        if (![2,6].includes((i+14)%7)) box(i*2.13+1,-12.6,13,1.16,2,5.8,dark,.16);
      }
      for(let i=0;i<4;i++) {
        const side=i%2?1:-1;
        const x=side*(24+Math.sin(2*t+i)*3), y=(t*9+i*7)%32;
        box(x,y,2,3.7,2.6,1,0x7cfff1,.5,1);
        box(x+1.4,y+3.2,2,1,6.7,1,0x7cfff1,.3,1);
        box(x+2.3,y+6,2,2.7,1.25,1,0x7cfff1,.3,1);
      }
    }
  };
}

let draw, active=true, pose="wave", spin=0, startX=0, offset=0, moved=false;
let targetX=0, targetY=0, gazeX=0, gazeY=0, yaw=-.28, last=0, pending=0;
let waveAt=performance.now(), time=0;
const greeting=document.createElement("span");
greeting.className="greeting";
greeting.hidden=true;
greeting.textContent="Hi, I’m Amenos!";
stage.append(greeting);
let hideGreeting, sound;
const pianoButton = document.querySelector('.poses [data-pose="music"]');

function endPerformance() {
  if (!stopStagePiano) return;
  stopStagePiano();
  stopStagePiano = null;
  sound.suspend().catch(()=>{});
  pianoButton.querySelector("span").textContent = "Piano";
  pianoButton.title = "Play G Minor Bach";
  showPose("wave",false);
  if (started) music();
}

function playPerformance() {
  if (!window.AudioContext) return;
  sound ??= new AudioContext();
  const session = playBach(sound, endPerformance);
  stopStagePiano = session;
  if (started) music();
  pianoButton.querySelector("span").textContent = "Stop";
  pianoButton.title = "Stop G Minor Bach";
  sound.resume().catch(() => {
    if (session === stopStagePiano) endPerformance();
  });
}

// Hand sound back to the game when someone starts it or resumes playing.
const game = document.querySelector("#lab");
for (const event of ["pointerdown","keydown","click"]) {
  game.addEventListener(event,endPerformance,true);
}
document.addEventListener("visibilitychange",()=>{if(document.hidden) endPerformance();});
window.addEventListener("pagehide",endPerformance);

function requestDraw() {
  if(draw && active && !pending && !document.hidden) pending=requestAnimationFrame(render);
}
function render(now) {
  pending=0;
  if(!draw || !active) return;
  const dt=Math.min(64,now-last);
  if(!quiet.matches && dt<24 && !stage.classList.contains("turning")) return requestDraw();
  last=now;
  if (!quiet.matches) time+=dt*.001;
  const ease=quiet.matches?1:1-Math.exp(-dt/92);
  gazeX+=(targetX-gazeX)*ease;
  gazeY+=(targetY-gazeY)*ease;
  const desired=spin-.26+gazeX*.21+.05*Math.sin(time*1.5);
  yaw+=(desired-yaw)*ease;
  const hello=now-waveAt<1900?1:0;
  draw(time,yaw,gazeX,gazeY,pose,hello);
  if(!quiet.matches) requestDraw();
}
function showPose(next, greet) {
  pose=next;
  stage.dataset.pose=pose;
  clearTimeout(hideGreeting);
  greeting.hidden=!greet;
  if(!greeting.hidden) hideGreeting=setTimeout(()=>{greeting.hidden=true;},2100);
  waveAt=performance.now();
  for(const button of controls) button.setAttribute("aria-pressed", String(button.dataset.pose===pose));
  spin=Math.round(spin/(2*Math.PI))*2*Math.PI;
  requestDraw();
}
function selectPose(next) {
  const stopping=next==="music" && stopStagePiano;
  endPerformance();
  if(stopping) return;
  showPose(next,next==="wave");
  if(pose==="music") playPerformance();
}
// A touch immediately after a swipe may finish without a synthetic click.
for (const button of controls) {
  let touch=null, lastTap=-Infinity;
  button.addEventListener("pointerdown",event=>{
    if (event.pointerType==="touch" && event.isPrimary) touch=event;
  });
  button.addEventListener("pointercancel",()=>{touch=null;});
  button.addEventListener("pointerup",event=>{
    if (touch?.pointerId!==event.pointerId) return;
    const distance=Math.hypot(event.clientX-touch.clientX,event.clientY-touch.clientY);
    touch=null;
    if(distance>12) return;
    lastTap=performance.now();
    selectPose(button.dataset.pose);
  });
  button.addEventListener("click",event=>{
    if(event.detail && performance.now()-lastTap<600) return;
    selectPose(button.dataset.pose);
  });
}
const scene=document.querySelector(".hero");
scene.addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse" || quiet.matches) return;
  const r=stage.getBoundingClientRect();
  targetX=Math.max(-1,Math.min(1,(e.clientX-r.x)/r.width*2-1));
  targetY=Math.max(-1,Math.min(1,(e.clientY-r.y)/r.height*2-1));
});
scene.addEventListener("pointerleave",()=>{targetX=0;targetY=0;});
handle.addEventListener("pointerdown",e=>{
  if(!e.isPrimary || e.button!==0) return;
  startX=e.clientX;
  offset=spin;
  moved=false;
  handle.setPointerCapture(e.pointerId);
  stage.classList.add("turning");
});
handle.addEventListener("pointermove",e=>{
  if(!handle.hasPointerCapture(e.pointerId)) return;
  const dx=e.clientX-startX;
  if(Math.abs(dx)>4) moved=true;
  spin=offset+dx/stage.clientWidth*6;
  requestDraw();
});
handle.addEventListener("lostpointercapture",()=>stage.classList.remove("turning"));
handle.addEventListener("click",e=>{
  if(!moved || e.detail===0) selectPose("wave");
});
handle.addEventListener("keydown",e=>{
  if(e.key!=="ArrowLeft" && e.key!=="ArrowRight") return;
  e.preventDefault();
  spin+=(e.key==="ArrowLeft"?-1:1)*Math.PI/6;
  requestDraw();
});
new IntersectionObserver(([entry])=>{
  active=entry.isIntersecting;
  requestDraw();
}).observe(stage);
quiet.addEventListener("change",()=>{targetX=targetY=0;requestDraw()});
document.addEventListener("visibilitychange",requestDraw);
function usePoster() {
  draw=null;
  scene.classList.remove("live");
  handle.hidden=true;
}
function init() {
  try {
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true,powerPreference:"low-power"});
    if(!gl) return usePoster();
    draw=buildRenderer(gl);
    draw(0,-.28,0,0,pose,0);
    scene.classList.add("live");
    handle.hidden=false;
    requestDraw();
  } catch(error) {
    console.warn("Amenos preview",error);
    usePoster();
  }
}
new ResizeObserver(()=>{
  const size=Math.min(1280,Math.max(384,Math.round(stage.clientWidth*Math.min(2,devicePixelRatio*1.36))));
  if (canvas.width===size) return;
  canvas.width=canvas.height=size;
  requestDraw();
}).observe(stage);
canvas.addEventListener("webglcontextlost",e=>{ e.preventDefault();usePoster(); });
canvas.addEventListener("webglcontextrestored",init);
init();

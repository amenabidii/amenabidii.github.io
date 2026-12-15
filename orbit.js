const header = document.querySelector("header");
const menu = header.querySelector(".menu-toggle");
const contactToggle = header.querySelector(".contact-toggle");
const heroSection = document.querySelector(".hero");
const orbit = document.querySelector(".orbit");
const control = document.querySelector("#rotation");
const canvas = document.querySelector("#planet");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  header.classList.toggle("menu-open", open);
}
menu.onclick = () => setMenu(!header.classList.contains("menu-open"));
contactToggle.onclick = () => {
  const open = header.classList.toggle("contact-open");
  contactToggle.setAttribute("aria-expanded", String(open));
};
function closeContact() {
  header.classList.remove("contact-open");
  contactToggle.setAttribute("aria-expanded", "false");
}
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
  if (!contactToggle.contains(event.target)) closeContact();
});
header.addEventListener("focusout", event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) {
    setMenu(false);
    closeContact();
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("contact-open")) {
    closeContact();
    contactToggle.focus();
  }
  if (event.key === "Escape" && header.classList.contains("menu-open")) {
    setMenu(false);
    menu.focus();
  }
});

const links = [...header.querySelectorAll("nav a:not(.nav-extra)")];
function trackSection() {
  header.classList.toggle("scrolled", scrollY > 30);
  for (const link of links) {
    const box = document.querySelector(link.hash).getBoundingClientRect();
    const marker = innerHeight * .35;
    const active = box.top <= marker && box.bottom > marker;
    if (active && !link.hasAttribute("aria-current")) link.setAttribute("aria-current", "location");
    if (!active) link.removeAttribute("aria-current");
  }
}
trackSection();
window.addEventListener("scroll", trackSection, {passive:true});

const clock = document.getElementById("cairo");
const cairoTime = new Intl.DateTimeFormat("en-GB", {timeZone:"Africa/Cairo", hour:"2-digit", minute:"2-digit"});
function tick() { clock.textContent = cairoTime.format(new Date()); }
tick();
setInterval(tick, 15000);

const sky = document.querySelector(".sky");
for (let i = 0; i < 115; i++) {
  const star = document.createElement("i");
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.transform = "scale(" + (.3 + Math.random() * .9) + ")";
  star.style.animationDelay = -Math.random() * 12 + "s";
  sky.append(star);
}

// Ray-cast an orthographic sphere and intersect its tilted equatorial ring plane.
const vertex = `
  attribute vec2 a;
  varying vec2 position;
  void main() {
    gl_Position = vec4(a,0.,1.);
    position = vec2(2.2, 1.54) * a;
  }`;
const fragment = `
  precision highp float;
  varying vec2 position;
  uniform sampler2D terrain;
  uniform float spin, tilt, pixel;
  float grain(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * .1031);
    p3 += dot(p3,p3.yzx + 33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float band(float r, float a, float b, float fade) {
    return smoothstep(a-fade,a+fade,r)*(1.-smoothstep(b-fade,b+fade,r));
  }
  void main(){
    vec2 p = position;
    float r = length(p);
    vec2 axis = vec2(cos(tilt),sin(tilt));
    vec2 q = vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
    float axisSin = .225;
    vec2 ring = vec2(q.x,q.y/axisSin);
    float d = length(ring);
    float light = max(0., dot(normalize(p),vec2(-.82,.57)));
    float air = max(r-1.,0.);
    float haze = (.33*exp(-air*5.) + .57*exp(-air*32.))*(.23+.77*light);
    vec3 color = vec3(.13,.8,1.)*haze;
    float alpha = haze;
    if (r<1.+pixel){
      float z = sqrt(max(0.,1.-r*r));
      vec3 n = vec3(p,z);
      // Transform the camera-facing normal into the planet's rotating frame.
      vec3 globe = vec3(q.x,q.y*.974+z*axisSin,z*.974-q.y*axisSin);
      vec2 uv = vec2(fract(.5 + atan(globe.x,globe.z)*.159155 + spin),.5-asin(clamp(globe.y,-1.,1.))*.31831);
      vec3 rock = texture2D(terrain,uv).rgb;
      float albedo = dot(rock,vec3(.3,.55,.15));
      float day = dot(n, normalize(vec3(-.86,.5,-.16)));
      float direct = pow(max(day,0.),.62);
      vec3 sea = mix(vec3(.004,.019,.047),vec3(.07,.45,.57),smoothstep(.04,.57,albedo));
      vec3 ice = mix(sea, vec3(.92,1.,1.),smoothstep(.36,.95,albedo));
      vec3 surface = ice*(.052+1.37*direct) + vec3(.008,.023,.045);
      surface += vec3(.03,.15,.22)*smoothstep(-.6,.75,day);
      float rim = pow(1.-z,2.);
      surface += vec3(.055,.6,.83)*rim*(.29+light);
      surface += vec3(.69,.98,1.)*pow(1.-z,7.)*(.22+light);
      float shadow = band(globe.y-.14*globe.z,-.33,-.12,.045);
      surface *= 1.-shadow*.36;
      float coverage = 1.-smoothstep(1.-pixel,1.+pixel,r);
      color = mix(color,surface,coverage);
      alpha = mix(alpha,1.,coverage);
    }
    if ((q.y < 0. || r>1.) && d<2.18 && d>1.12) {
      float f = pixel * mix(4.2,1.,abs(ring.x/d));
      float dust = grain(floor(vec2(d*230.,0.)));
      float fine = grain(floor(p/pixel));
      float density = band(d,1.23,1.59,.05)*.5 + band(d,1.60,1.80,.018)*.88 + band(d,1.835,1.965,.015)*.37;
      density *= .44+.37*dust+.19*fine+.08*sin(80.*d);
      density += .48*band(d,1.33,1.345,f)+.61*band(d,1.773,1.79,f)+.58*band(d,2.01,2.019,f);
      density += .38*band(d,2.105,2.11,f)+.55*band(d,1.19,1.195,f);
      float shadow = smoothstep(-.64,.39,ring.x)*smoothstep(-1.76,-.4,ring.y);
      vec3 tint = mix(vec3(.15,.55,.75),vec3(.86,1.,.99),.46+.42*dust);
      tint *= (1.13-.67*shadow)*(.84+.35*abs(ring.x/d));
      float glint = exp(-abs(d-1.765)*26.)*(.1+.38*pow(abs(ring.x/d),14.));
      density = clamp(density,0.,.98);
      color = mix(color,tint,density) + vec3(.17,.85,1.)*glint;
      alpha = clamp(alpha+(1.-alpha)*density+glint,0.,1.);
    }
    gl_FragColor = vec4(color,alpha);
  }`;

function renderer(gl, image) {
  const program = gl.createProgram();
  function attach(type, code) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,vertex);
  attach(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program,"a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const spin = gl.getUniformLocation(program,"spin");
  const tilt = gl.getUniformLocation(program,"tilt");
  const pixel = gl.getUniformLocation(program,"pixel");
  return (rotation,angle) => {
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(pixel,4.4/canvas.width);
    gl.uniform1f(spin,rotation);
    gl.uniform1f(tilt,angle);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}

let draw, visible = true, dragging = false, previousX = 0, distance = 0;
let target = 0, rotation = target, angle = .38, targetAngle = angle;
let ambientSpin = .22;
let frame = 0, last = 0;
function requestDraw() {
  if (draw && !frame && visible && !document.hidden) frame = requestAnimationFrame(render);
}
function render(time) {
  frame = 0;
  const dt = Math.min(64, time-last);
  if (!dragging && dt<32) return requestDraw();
  last = time;
  const automatic = !reduceMotion.matches && !dragging && !control.matches(":focus-visible");
  if (automatic) ambientSpin = (ambientSpin + dt/125000) % 1;
  const ease = reduceMotion.matches || dragging ? 1 : 1-Math.exp(-dt/110);
  rotation += (target-rotation)*ease;
  angle += (targetAngle-angle)*ease;
  draw(rotation+ambientSpin,angle);
  if (automatic || Math.abs(target-rotation)>.00001 || Math.abs(targetAngle-angle)>.0001) requestDraw();
}
function turn(delta) {
  orbit.classList.add("touched");
  target += delta;
  const degrees = target === 1 ? 360 : Math.round(((target%1+1)%1)*360);
  control.setAttribute("aria-valuenow",degrees);
  control.setAttribute("aria-valuetext",degrees + " degrees");
  requestDraw();
}
control.addEventListener("pointerdown",event => {
  if (!event.isPrimary || event.button !== 0) return;
  dragging = true;
  distance = 0;
  previousX = event.clientX;
  control.setPointerCapture(event.pointerId);
});
control.addEventListener("pointermove",event => {
  if (!dragging || !control.hasPointerCapture(event.pointerId)) return;
  distance += Math.abs(previousX-event.clientX);
  turn((previousX-event.clientX)/(control.offsetWidth*1.9));
  previousX = event.clientX;
});
control.addEventListener("pointerup",event => {
  if (dragging && event.isPrimary && distance < 4) turn(.2);
});
control.addEventListener("lostpointercapture",() => { dragging = false; requestDraw(); });
control.addEventListener("blur",requestDraw);
control.addEventListener("keydown",event => {
  const amount = {ArrowLeft:-1/24,ArrowDown:-1/24,ArrowRight:1/24,ArrowUp:1/24,Home:-target,End:1-target}[event.key];
  if (amount === undefined) return;
  event.preventDefault();
  event.stopPropagation();
  turn(amount);
});
heroSection.addEventListener("pointermove",event => {
  if (!reduceMotion.matches && event.pointerType === "mouse") {
    targetAngle = .38 + (event.clientY/innerHeight-.5)*.14;
  }
});
heroSection.addEventListener("pointerleave",() => {targetAngle = .38;});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) requestDraw();
}).observe(heroSection);
document.addEventListener("visibilitychange",requestDraw);
reduceMotion.addEventListener("change",requestDraw);
new ResizeObserver(() => {
  const w = Math.min(1650,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)));
  if (w && w !== canvas.width) {
    canvas.width = w;
    canvas.height = Math.round(w*.7);
    requestDraw();
  }
}).observe(canvas);

const texture = new Image();
function usePreview() {
  draw = null;
  orbit.classList.remove("rendered");
  orbit.classList.add("preview");
  control.hidden = true;
}
function init() {
  try {
    const gl = canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,powerPreference:"low-power"});
    if (!gl) return usePreview();
    const paint = renderer(gl,texture);
    draw = (...args) => {
      paint(...args);
      orbit.classList.remove("preview");
      orbit.classList.add("rendered");
      control.hidden = false;
      draw = paint;
    };
    requestDraw();
  } catch (error) { usePreview(); }
}
texture.onload = init;
texture.onerror = usePreview;
texture.src = "media/ice.jpg";
canvas.addEventListener("webglcontextlost",event => { event.preventDefault();usePreview(); });
canvas.addEventListener("webglcontextrestored",init);

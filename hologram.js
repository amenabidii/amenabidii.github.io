// A small voxel version of the original Amenos sprite.
const panel = document.querySelector(".hologram");
const canvas = panel.querySelector("canvas");
const ctx = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const faceIndices = [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
const skin = "#edb889", hair = "#46322d", blue = "#4e718c", green = "#93af79", dark = "#142434";
let yaw = -.34, pitch = -.1, visible = false, frame = 0, last = 0, hovering = false;

function draw(time) {
  const t = motion.matches ? 0 : time/1000;
  const a = yaw + .17*Math.sin(t*.95), b = pitch + .034*Math.cos(t*1.4);
  const c = Math.cos(a), s = Math.sin(a), u = Math.cos(b), v = Math.sin(b);
  const bob = Math.sin(2.1*t)*1.2;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,680,600);
  ctx.translate(340,274);
  ctx.scale(5.65,5.65);
  for (let k=0; k<3; k++) {
    const r = 28+6*k;
    ctx.beginPath();
    ctx.ellipse(0,44,r,r*.18,0,0,Math.PI*2);
    ctx.strokeStyle = ["#73fff2","#58dbec99","#51cfed5a"][k];
    ctx.lineWidth = .26;
    ctx.stroke();
    const phase = (1-.3*k)*t*1.7+k*2;
    ctx.fillStyle = "#95fff3";
    ctx.fillRect(Math.cos(phase)*r-.56,Math.sin(phase)*r*.18+43.44,1.12,1.12);
  }
  for (let i=1; i<=48; i++) {
    const y = (i*23.25 + t*6)%80;
    const x = (i%2?1:-1)*(17+26*Math.sin(i*1.72)**2);
    ctx.globalAlpha = Math.sin(y/80*Math.PI)*.63;
    ctx.fillRect(x,43-y,.55,.55);
  }
  ctx.globalAlpha = 1;
  ctx.translate(0,bob);
  // Rotate each cuboid about the vertical axis, then project visible faces.
  function block(x,y,z,w,h,d,color,arm=false) {
    const corners = [];
    const wave = hovering ? -.72-.32*Math.sin(t*8) : -.39-.12*Math.sin(t*3);
    for (let i=0;i<8;i++) {
      let X=x+(i&1?w:0), Y=y+(i&2?h:0);
      const Z=z+(i&4?d:0);
      if (arm) {
        const dx=X-13, dy=Y-1;
        X=13+dx*Math.cos(wave)-dy*Math.sin(wave);
        Y=1+dy*Math.cos(wave)+dx*Math.sin(wave);
      }
      const depth = Z*c-X*s;
      corners.push([X*c+Z*s,Y*u-depth*v,depth*u+Y*v]);
    }
    const faces = faceIndices.map(ids => ids.map(id => corners[id]));
    faces.forEach((f,i) => {
      const [p,q,r] = f;
      if ((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])>0) return;
      ctx.beginPath();
      f.forEach(([x,y]) => ctx.lineTo(x,y));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = ["#0714249c","#0000","#e1ffff42","#02111d88","#00172e42","#16374779"][i];
      ctx.fill();
      ctx.lineWidth=.095;
      ctx.strokeStyle="#86ebf333";
      ctx.stroke();
    });
  }

  // Feet, trousers, sleeves and the raised hand.
  for (const side of [-1,1]) {
    block(side*7.4-5,31,-6,10,5,15,dark);
    block(side*7.4-4.5,17,-5,9,15,10,blue);
  }
  block(-12,14,-5,24,9,11,blue);
  block(-18,1,-4,7,13,8,green);
  block(-18,14,-4,7,6,8,skin);
  block(11,-2,-4,15,8,8,green,true);
  block(26,-2,-3.5,7,7,7,skin,true);
  block(-13,-3,-7,26,21,14,green);
  block(-13,15,7,26,3,.4,"#687d57");
  block(-6,-7,-4,12,7,10,skin);
  // Head, swept hair, goatee and glasses.
  block(-16,-29,-12,32,23,24,skin);
  block(-13,-6,-10,26,3,21,skin);
  block(-18,-33,-14,36,11,28,hair);
  block(-12,-36,-10,13,4,22,hair);
  block(6,-35,-10,9,2,22,hair);
  block(-18,-24,-13,4,9,24,hair);
  block(14,-24,-13,4,9,24,hair);
  block(-12,-30,14,11,2,1,"#78543a");
  block(-6,-7,11,12,4,2,hair);
  block(-3,-7,13,6,1,.2,skin);
  for (const x of [-9,9]) {
    block(x-7,-20,12,14,9,2,dark);
    block(x-5,-18,14,10,5,.4,"#cefcf2");
    block(x-1-yaw*4,-18,14.5,3,4,.3,dark);
  }
  block(-2,-18,12,4,2,2,dark);
}

function animate(now) {
  frame = 0;
  if (!visible || document.hidden) return;
  if (now-last >= 40 || motion.matches) {
    draw(now);
    last=now;
  }
  if (!motion.matches) frame = requestAnimationFrame(animate);
}
function update() {
  if (!frame) frame = requestAnimationFrame(animate);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  panel.classList.toggle("in-view", entry.intersectionRatio >= .3);
  update();
},{threshold:[0,.3]}).observe(panel);
panel.addEventListener("pointermove", event => {
  if (motion.matches) return;
  const bounds=panel.getBoundingClientRect();
  yaw = (event.clientX-bounds.left)/bounds.width-.5;
  pitch = ((event.clientY-bounds.top)/bounds.height-.5)*.38;
  hovering = true;
});
panel.addEventListener("pointerleave",() => {yaw=-.34; pitch=-.1; hovering=false;});
panel.addEventListener("click", () => {
  if (!document.querySelector("#guide").open) document.querySelector("#ask-amen").click();
  document.querySelector("#question").focus({preventScroll:true});
});
motion.addEventListener("change",update);
document.addEventListener("visibilitychange",update);

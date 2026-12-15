// Light and particle layers share one clock. Coordinates follow the artwork so
// the platform, river, bridge and individual covers stay aligned at any size.
const tau = Math.PI * 2;
const {sin, cos, abs, floor, max, min} = Math;
const wrap = x => x - floor(x);
const rand = i => wrap(sin(i*75.248+1.7)*47248.31);
const mint = "#65ffed", skyBlue = "#88e6ff", gold = "#ffc879", rose = "#ff7998";

function line(c,x,y,x2,y2,color,width,alpha) {
  c.globalAlpha=alpha;
  c.strokeStyle=color;
  c.lineWidth=width;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(x2,y2);
  c.stroke();
}
function dot(c,x,y,r,color,alpha) {
  c.fillStyle=color;
  c.globalAlpha=alpha;
  c.beginPath();
  c.arc(x,y,r,0,tau);
  c.fill();
}

// Pre-render the soft light splashes once instead of blurring every particle.
const sprites=new Map();
function glow(c,x,y,r,color,alpha=1) {
  if (!sprites.has(color)) {
    const tile=document.createElement("canvas");
    tile.width=tile.height=64;
    const brush=tile.getContext("2d");
    const light=brush.createRadialGradient(32,32,0,32,32,32);
    light.addColorStop(0,"white");
    light.addColorStop(.12,color+"c0");
    light.addColorStop(.36,color+"48");
    light.addColorStop(1,color+"00");
    brush.fillStyle=light;
    brush.fillRect(0,0,64,64);
    sprites.set(color,tile);
  }
  c.globalAlpha=alpha;
  c.drawImage(sprites.get(color),x-r,y-r,r*2,r*2);
}

function meteor(c,x,y,dx,dy,color,alpha) {
  const tail=c.createLinearGradient(x-dx,y-dy,x,y);
  tail.addColorStop(0,color+"00");
  tail.addColorStop(.85,color);
  tail.addColorStop(1,"white");
  line(c,x-dx,y-dy,x,y,tail,1.7,alpha);
  glow(c,x,y,10,color,alpha);
}

const stars=Array.from({length:230},(_,i)=>({
  x:rand(i),y:rand(i+300),speed:rand(i+600),phase:rand(i+900)*tau
}));
function starfield(c,t,w,h,hero) {
  const count=hero?210:min(stars.length,Math.round(w*h/6100));
  for(let i=0;i<count;i++){
    const s=stars[i];
    const x=wrap(s.x-t*(.004+s.speed*.011))*w;
    const y=wrap(s.y+t*(.002+s.speed*.008))*h;
    const pulse=(.69+.3*sin(t*(1+s.speed*2)+s.phase));
    const strength=pulse*(hero ? .92 : .52)*min(1,6*y/h,7*(1-y/h));
    const radius=.5+s.speed*1.18;
    dot(c,x,y,radius,skyBlue,strength);
    if(i%6===0)glow(c,x,y,5+3*pulse,mint,strength*.76);
    if(i%24===0 && pulse>.74) {
      line(c,x-6,y,x+6,y,skyBlue,.68,strength*.7);
      line(c,x,y-6,x,y+6,skyBlue,.68,strength*.7);
    }
  }
}

function cairo(c,t) {
  starfield(c,t,1774,445,true);
  // Stagger the shooting stars so there is a quiet interval between them.
  for(const [period,delay,x,y] of [[5.8,.35,1450,80],[8.7,-3,865,38],[9.1,-5.7,1750,52]]) {
    const p=wrap((t+delay)/period)*period/1.48;
    if (p<1) meteor(c,x-p*505,y+p*232,-194,89,skyBlue,sin(p*Math.PI)*.96);
  }
  // Lights follow the bend of the bridge, with the far lane heading back.
  for(let i=0;i<20;i++){
    const outbound=i%2===0;
    let p=wrap(t*(.085+rand(i)*.06)+rand(i+27));
    if(!outbound) p=1-p;
    const x=1516-465*p+1235*p*p-485*p*p*p;
    const y=491+64*p+22*p*p+22*p*p*p+(outbound?2:-3);
    const a=min(1,p*6,(1-p)*8);
    const color=outbound?"#ff8757":"#fff4cf";
    glow(c,x,y,6+6*p,color,a);
    line(c,x-6*p,y-1,x+5*p,y+1,color,1.4+p,a);
  }
  // Break the city reflections into independent, travelling ripples.
  for (let i=0;i<108;i++){
    const p=wrap(rand(i)+t*.22);
    const x=830+rand(i+10)*544+8*sin(t+i);
    const y=555+(1370-x)*.12+60*p;
    if(y<639)line(c,x,y,x+4+12*rand(i+47),y,i%3?gold:mint,1.4,sin(Math.PI*p)*(.22+.3*rand(i+6)));
  }
  // Light runs around the elliptical glass platform and rises in small pixels.
  for(let k=0;k<3;k++){
    const angle=t*(k===1?-1.32:1.06)+k*2.4;
    const a=310+k*20,b=25+k*2;
    for(let i=0;i<23;i++){
      const f=angle-i*.014*(k===1?-1:1);
      glow(c,1272+a*cos(f),685+b*sin(f),i?6:19,mint,(1-i/23)*.83);
    }
  }
  for(let i=0;i<64;i++){
    const p=wrap(rand(i+13)+t*(.11+.14*rand(i)));
    const x=1272+(rand(i+82)-.5)*(548+88*p)+19*sin(t*.9+i*3);
    const y=689-(180+rand(i+101)*290)*p;
    const a=sin(p*Math.PI);
    const r=2+rand(i+81)*3;
    glow(c,x,y,r*3,mint,a*.75);
    c.fillStyle=mint;
    c.globalAlpha=a*.93;
    c.fillRect(x-r/2,y-r/2,r,r);
  }
}

// The bedroom window, desk and lamps belong to the start screen only.
function bedroom(c,t) {
  c.save();
  c.beginPath();
  c.rect(210,0,260,114);
  c.clip();
  c.translate(210,0);
  starfield(c,t,260,110,false);
  const p=wrap(t/5)*3;
  if(p<1) meteor(c,235-207*p,14+73*p,-63,22,skyBlue,sin(p*Math.PI));
  c.restore();
  for(const [x,y] of [[55,292],[535,55],[610,93]]) {
    const flicker=.7+.16*sin(t*3+x)+.09*sin(t*11+y);
    glow(c,x,y,35*flicker,gold,.65);
    glow(c,x,y,85*flicker,"#ff973c",.29);
  }
  for(let i=0;i<9;i++) {
    const y=150+wrap(i/9-t*.24)*32;
    c.fillStyle=mint;
    c.globalAlpha=.2+rand(i)*.33;
    c.fillRect(68,y,6+rand(i+9)*26,1);
  }
  for(let i=0;i<3;i++) {
    const age=wrap(t*.34+i/3);
    c.globalAlpha=.74*sin(age*Math.PI);
    c.fillStyle=gold;
    c.font="16px sans-serif";
    c.fillText(i===1?"♫":"♪",525+32*age+6*sin(i+t*3),201-74*age);
  }
}

function flowingDots(c,t,w,h) {
  for(let row=0;row<9;row++){
    const depth=row/9;
    for(let i=0;i<=115;i++){
      const f=(i+wrap(t*1.6))/115;
      const path=.46+.19*sin(t*.84+f*7+depth*1.88)+.09*cos(11*f-t*.7+depth*2)+depth*.23;
      const pulse=.5+.5*cos(13*f-2*t+depth*3);
      dot(c,f*w,path*h,1+1.5*pulse, f+depth*.12>.69?"#ae99ff":mint,.26+.5*pulse);
    }
  }
}

function atmosphere(c,t,w,h) {
  starfield(c,t,w,h,false);
  // Left and right constellations frame the page without crossing the copy.
  for(const side of [-1,1]){
    let previous;
    for(let i=0;i<20;i++){
      const x=(side===1?w:0)-side*w*(.052+.042*sin(i*2.4+side+t*.22));
      const y=h*((i-1)/17+.034*cos(t*.45+side*i));
      if(previous)line(c,...previous,x,y,skyBlue,1,.15);
      dot(c,x,y,1.6,mint,.59);
      glow(c,x,y,9,mint,.32);
      previous=[x,y];
    }
  }
}


// A few shared effects, placed in the coordinate system of each 818 × 452 cover.
function motes(c,t,color,count=30,center=409,spread=760) {
  for(let i=0;i<count;i++) {
    const p=wrap(rand(i)+t*(.09+.12*rand(i+31)));
    const x=center+spread*(rand(i+5)-.5)+17*sin(i+t*1.4);
    const y=365-355*p;
    const a=sin(Math.PI*p);
    const r=1+2.5*rand(i+15);
    glow(c,x,y,4*r,color,a*.85);
    dot(c,x,y,r,color,a*.85);
  }
}

function sweep(c,x,y,x2,y2,color) {
  line(c,x,y,x2,y2,color,22,.08);
  line(c,x,y,x2,y2,color,8,.23);
  line(c,x,y,x2,y2,color,3,.87);
  glow(c,x,y,18,color);
  glow(c,x2,y2,18,color);
}

function orbit(c,t,x,y,rx,ry,color,tilt=0) {
  c.save();
  c.translate(x,y);
  c.rotate(tilt);
  for (let k=0;k<3;k++) {
    const angle=t+tau*k/3;
    for(let i=0;i<28;i++){
      const a=angle-i*.025;
      dot(c,rx*cos(a),ry*sin(a),3-i*.055,color,1-i/28);
    }
    glow(c,rx*cos(angle),ry*sin(angle),17,color);
  }
  c.restore();
}

function beam(c,x,y,x2,y2,color,width) {
  const gradient=c.createLinearGradient(x,y,x2,y2);
  gradient.addColorStop(0,color);
  gradient.addColorStop(1,color+"00");
  c.globalAlpha=.36;
  c.fillStyle=gradient;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(x2-width,y2);
  c.lineTo(x2+width,y2);
  c.fill();
  glow(c,x,y,24,color);
}

const violet="#be95ff";
const covers={
  flyqr(c,t) {
    const p=.5+.49*sin(2.4*t);
    sweep(c,182+46*p,113+193*p,313+58*p,146+179*p,mint);
  },
  venturelab(c,t) {
    orbit(c,t,410,202,177,67,violet,.46);
    orbit(c,t*1.24,410,202,191,66,skyBlue,-.46);
    glow(c,410,202,110+33*sin(3*t),violet,.74);
  },
  lapwise(c,t) {
    const angle=floor(t*5)*tau/150;
    const x=380+99*sin(angle),y=260-99*cos(angle);
    line(c,380,260,x,y,gold,3,.93);
    glow(c,x,y,18,gold);
    orbit(c,t,380,260,148,148,gold);
  },
  mix(c,t) {
    for(let i=0;i<28;i++) {
      const x=482+i*11;
      const h=9+abs(sin(5*t+i*.33)*cos(i*2.2+2*t))*85;
      line(c,x,202-h,x,202+h,"#ff364e",6,.8);
      glow(c,x,202-h,12,rose,.85);
    }
  },
  observer(c,t) {
    starfield(c,t,818,295,true);
    const p=wrap(t*.38);
    meteor(c,730-535*p,18+194*p,-180,65,violet,sin(p*Math.PI));
  },
  cognition(c,t) {
    for(let i=0;i<9;i++){
      const p=wrap(t*.53+i/9),x=250+310*p;
      const y=192+sin(p*8+i*3)*93;
      const alpha=sin(p*Math.PI);
      line(c,x,y,x-28,y+sin(i+t*3)*51,skyBlue,2,alpha*.7);
      glow(c,x,y,24,skyBlue,alpha);
      dot(c,x,y,4,skyBlue,alpha);
    }
  },
  booking(c,t) {
    motes(c,t,gold,22);
    for(let i=0;i<3;i++){
      const p=wrap(t*.55+i/3);
      c.strokeStyle=mint;
      c.globalAlpha=(1-p)*.85;
      c.lineWidth=3;
      c.beginPath();
      c.arc(682,271,7+p*61,0,tau);
      c.stroke();
    }
  },
  productivity(c,t) {
    for(let i=0;i<8;i++) {
      const p=wrap(t*.33+i*.125);
      c.save();
      c.translate(415+95*sin(i*22+p*2.4),275-241*p);
      c.scale(.55+rand(i)*.82,.55+rand(i)*.82);
      c.rotate(.29*sin(t+i));
      c.fillStyle=rose;
      c.globalAlpha=sin(p*Math.PI);
      c.beginPath();
      c.moveTo(0,10);
      c.bezierCurveTo(-26,-7,-6,-16,0,-7);
      c.bezierCurveTo(6,-16,26,-7,0,10);
      c.fill();
      c.restore();
    }
  },
  soutra(c,t) {
    const beat=wrap(t*.73);
    glow(c,409,220,110+130*abs(sin(beat*tau)),rose,.72);
    let y=226;
    for(let i=0;i<=180;i++){
      const phase=wrap(i/180-beat);
      const next=226+sin(phase*38)*max(0,1-abs(phase-.30)*10)*76;
      line(c,227+i*2,y,229+i*2,next,"#ffb5cb",3,.84);
      y=next;
    }
  },
  fawry(c,t) {
    let y=214;
    for(let i=0;i<55;i++){
      const next=223-2.1*i+24*sin(i*.45-t*2)+13*sin(2*i-t);
      const a=wrap(i/55-t*.4);
      line(c,65+i*13,y,78+i*13,next,gold,3,.16+.6*a);
      if(a>.955)glow(c,78+i*13,next,20,gold);
      y=next;
    }
  },
  arabizi(c,t) {
    c.font="bold 28px monospace";
    c.fillStyle=mint;
    for(let i=0;i<20;i++){
      const p=wrap(t*.27+rand(i));
      c.globalAlpha=.83*sin(p*Math.PI);
      c.fillText("7ح3ع9ق2ء5خ"[i%10],165+rand(i+92)*486+11*sin(i+t),315-290*p);
    }
  },
  database(c,t) {
    for(let i=0;i<110;i++){
      const r=.7+rand(i+55)*3;
      dot(c,rand(i)*818+18*sin(t+i),wrap(t*.053*r+rand(i+12))*452,r,"#e9ffff",.83);
    }
  },
  paint(c,t) {
    const palette=[rose,gold,violet,mint];
    for(let i=0;i<31;i++){
      const p=wrap(t*.52+rand(i));
      const x=407+p*(rand(i+13)-.5)*757;
      const y=243-(80+rand(i+44)*180)*sin(p*3.14)+105*p;
      dot(c,x,y,2+rand(i+10)*8,palette[i%4],sin(p*Math.PI));
    }
  },
  sleep(c,t) {
    for(let i=0;i<14;i++){
      const x=wrap(rand(i)-t*(.15+.31*rand(i+20)))*818;
      glow(c,x,67+rand(i+12)*159,12+rand(i+13)*32,i%2?gold:skyBlue,.64);
    }
  },
  wasta(c,t) {
    motes(c,t,gold,38,674,193);
    glow(c,675,190,129+25*sin(3*t),gold,.68);
  },
  "ai-learning"(c,t) {
    for(let i=0;i<23;i++){
      const x=wrap(t*(.15+rand(i)*.19)+rand(i+30))*790;
      const y=65+rand(i+15)*193;
      meteor(c,x,y,42+rand(i)*74,0,i%2?violet:skyBlue,.84*sin(Math.PI*x/790));
    }
  },
  geometry(c,t) {
    const colors=[rose,gold,mint,skyBlue,violet];
    for(let i=0;i<colors.length;i++){
      const p=wrap(t*.64-i*.075);
      const slope=(i-2)*.133-.27;
      meteor(c,380+425*p,266+425*p*slope,163,163*slope,colors[i],sin(p*Math.PI));
    }
    glow(c,380,266,46+21*sin(t*4),skyBlue);
  },
  signal:flowingDots,
  vision(c,t) {
    orbit(c,t,515,218,114,114,mint);
    const r=77+11*sin(t*3);
    orbit(c,t*1.46,515,218,r,r,skyBlue);
  },
  kasserine(c,t) { motes(c,t,gold,40); },
  access(c,t) {
    const x=100+612*wrap(t*.31);
    beam(c,x,60,x-105,353,skyBlue,72);
    motes(c,t,skyBlue,21);
  },
  campus(c,t) {
    motes(c,t,gold,27);
    starfield(c,t,818,170,false);
  },
  concert(c,t) {
    for(let i=0;i<5;i++) {
      const x=114+147*i;
      beam(c,x,76,x+210*sin(t*1.57+i),375,[rose,violet,mint][i%3],127);
    }
    motes(c,t,violet,34);
  },
  honors(c,t) { motes(c,t,gold,50,409,504); }
};

// Mount once, allocate a drawing buffer only when its scene enters the viewport.
function start() {
  const quiet=matchMedia("(prefers-reduced-motion: reduce)");
  const scenes=new Map(), active=new Set();
  let frame=0, last=0, elapsed=0;
  function add(parent,style,draw,width,height,after) {
    const layer=document.createElement("canvas");
    layer.className=style;
    layer.setAttribute("aria-hidden","true");
    if(after) after.after(layer);
    else parent.prepend(layer);
    scenes.set(layer,{draw,width,height});
    return layer;
  }

  const hero=document.querySelector(".hero");
  const backdrop=add(document.body,"constellations",atmosphere);
  add(hero,"sky",cairo,1774,887);
  add(document.querySelector("#world-intro"),"window-lights",bedroom,628,400);
  for(const region of document.querySelectorAll(".game-section,#research")){
    add(region,"wave-layer",flowingDots,1440,460);
  }
  for(const image of document.querySelectorAll('img[src^="media/scenes/"]')){
    const key=image.getAttribute("src").split("/").pop().split(".")[0];
    if(covers[key]) add(image.parentNode,"motion-layer",covers[key],818,452,image);
  }

  function paint(now) {
    frame=requestAnimationFrame(paint);
    if(now-last<1000/30-1) return;
    elapsed+=min(now-last,80)/1000;
    last=now;
    for(const layer of active) {
      const scene=scenes.get(layer);
      if(!scene.ctx) {
        layer.width=scene.width;
        layer.height=scene.height;
        scene.ctx=layer.getContext("2d");
      }
      if(!scene.ctx) continue;
      scene.ctx.clearRect(0,0,layer.width,layer.height);
      scene.draw(scene.ctx,elapsed,layer.width,layer.height);
    }
  }

  function sync() {
    const run=active.size && !quiet.matches && !document.hidden;
    if(run && !frame) frame=requestAnimationFrame(paint);
    if(!run && frame) {
      cancelAnimationFrame(frame);
      frame=0;
    }
  }

  function sizeBackdrop() {
    const scene=scenes.get(backdrop);
    const scale=min(1,1600/innerWidth,1100/innerHeight);
    scene.width=Math.round(innerWidth*scale);
    scene.height=Math.round(innerHeight*scale);
    scene.ctx=null;
  }
  sizeBackdrop();
  window.addEventListener("resize",sizeBackdrop);
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) {
      if(isIntersecting) active.add(target);
      else active.delete(target);
    }
    sync();
  });
  for(const layer of scenes.keys()) {
    if(layer!==backdrop) observer.observe(layer);
  }
  // The opaque opening scene already has its own sky.
  const belowHero=new IntersectionObserver(()=>{
    if(hero.getBoundingClientRect().bottom<innerHeight-1) active.add(backdrop);
    else active.delete(backdrop);
    sync();
  },{rootMargin:"0px 0px -2px"});
  belowHero.observe(hero);
  belowHero.observe(document.querySelector(".game-section"));
  document.addEventListener("visibilitychange",sync);
  quiet.addEventListener("change",sync);
}
if("IntersectionObserver" in window) start();

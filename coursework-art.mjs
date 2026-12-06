const mint="#83ded0", pink="#eba6cd", gold="#e9c477", blue="#92b9ee", ink="#192d39";
const box=(x,y,w,h,c=ink,s=mint)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${s}" stroke-width="2"/>`;
const path=(d,c=mint,fill="none")=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const label=(x,y,s,c="#e3edf4",size=13)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle" font-family="monospace">${s}</text>`;
function person(x,y,c){return dot(x,y-8,5,c)+box(x-6,y,12,10,c,c);}
function penguin(x,y){return path(`M${x-12} ${y+15} q-4 -38 12 -38 q16 0 13 38 z`,blue,ink)+dot(x+2,y,8,"#dde9ed")+dot(x+4,y-14,2,"white")+path(`M${x+8} ${y-13}l9 3 -9 3z`,gold,gold);}
function scene(id,n,extra){
 switch(id){
 case "sleep":return path("M85 38a24 24 0 1 0 27 29a22 22 0 0 1-27-29",gold,gold)+box(134,62,112,35,ink,blue)+[145,174,203].map(x=>box(x,68,20,12,blue,blue)).join("")+dot(155,100,7,mint)+dot(225,100,7,mint)+path("M54 114h215",blue);
 case "wasta":return [38,70,102].map((y,i)=>path(`M98 ${y} L178 ${n===1&&i===0?45:70} L226 70`,i===0||n!==2?mint:"#344757")+person(89,y,[gold,pink,blue][i])).join("")+box(217,43,43,58,ink,n===2?pink:mint)+dot(248,74,3,gold);
 case "ai-learning":return box(48,35,126,75,ink,blue)+path("M78 57l-12 10 12 10m35-24-12 29m24-25 12 10-12 10",mint)+path("M64 118h97",blue)+box(194,29,63,86,ink,pink)+[0,1,2].map(i=>path(`M204 ${50+i*21}l4 4 7-9m8 4h19`,i===n?gold:mint)).join("");
 case "geometry":{const y=Math.sqrt(extra||1)*34;return path("M45 75h230M135 13v124","#516977")+path(`M135 75l34 -${y}m-34 ${y}l34 ${y}`,blue)+dot(169,75-y,5,gold)+dot(169,75+y,5,mint)+label(220,76,"w="+(extra||1),pink);}
 case "fawry":return box(54,32,214,88,ink,blue)+[23,32,45,63].map((h,i)=>box(80+i*42,108-h,20,h,i%2?pink:mint,i%2?pink:mint)).join("")+path("M79 64l40-8 42-12 57-12",gold);
 case "arabizi":return [0,1,2,3,4].map((v)=>box(43+v*48,66,42,34,v===n+1?"#456563":ink,mint)+label(64+v*48,88,["—","3","7","9","—"][v])).join("")+label(160,45,"dictionary[word]",gold,18);
 case "database":return penguin(75,81)+path("M102 73h33m0 0 36-27m-36 27 36 27",blue)+[0,1,2].map(i=>box(174,29+i*30,85,21,ink,i===n?gold:mint)+label(215,44+i*30,["ID 01","ID 02","ID 03"][i])).join("");
 case "paint":return box(59,30,201,94,ink,blue)+box(80,52,45,44,"#4b7480",mint)+dot(157,80,20,pink)+(n>0?dot(200,80,20,pink):"")+path("M210 36l9 28-11-4-7 8z",gold,gold)+(n===2?path("M72 42h156v66H72z",gold):"");
 }
}
// These paths follow landmarks in each drawing; axes and data labels stay still.
const motionPaths = {
 sleep:"M134 113 H246", wasta:"M98 38 L178 70 H216",
 "ai-learning":"M203 49 l4 4 8 -10", geometry:"M135 75 L169 41",
 fawry:"M79 64 l40 -8 42 -12 57 -12", arabizi:"M45 101 H278",
 database:"M102 73 h33 l36 -27", paint:"M81 96 V52 H125 V96 Z"
};
const movingParts = {
  sleep: "rect,circle",
  wasta: "circle",
  "ai-learning": "path:nth-last-child(-n+3)",
  geometry: "circle",
  fawry: "rect:not(:first-child)",
  arabizi: "rect",
  database: "rect",
  paint: "path:first-of-type"
};
function animateScene(id, markup) {
  const effect = {sleep:"drive",fawry:"rise",paint:"cursor",geometry:"pulse"}[id] || "light";
  return `<style>
    @media(prefers-reduced-motion:no-preference){
      .art :is(${movingParts[id]}){transform-box:fill-box;transform-origin:center;animation:${effect} 3.6s ease-in-out infinite}
      .art rect:nth-of-type(2),.art path:nth-of-type(3),.art circle:nth-of-type(2){animation-delay:-.6s}
      .art rect:nth-of-type(3),.art path:nth-of-type(4),.art circle:nth-of-type(3){animation-delay:-1.2s}
      .art rect:nth-of-type(4){animation-delay:-1.8s}
      .art rect:nth-of-type(5){animation-delay:-2.4s}
      .art.bus :is(rect,circle){animation-delay:0s}
      .art.finance rect{transform-origin:center bottom}
    }
    @keyframes drive{0%,100%{transform:translateX(-12px)}50%{transform:translateX(14px)}}
    @keyframes cursor{0%,100%{transform:translate(0,0)}45%,55%{transform:translate(-53px,34px)}}
    @keyframes rise{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.48)}}
    @keyframes pulse{50%{transform:scale(1.6)}}
    @keyframes light{0%,65%,100%{opacity:1}32%{opacity:.42;stroke:#fff}}
  </style><g class="art ${id==="sleep"?"bus":id==="fawry"?"finance":""}">${markup}</g>`;
}
function trace(id,weight) {
 const route=id==="geometry" ? "M135 75l34 -"+Math.sqrt(weight||1)*34 : motionPaths[id];
 return `<style>.trace{stroke-dasharray:13 87;animation:travel 2.6s ease-in-out infinite}@keyframes travel{from{stroke-dashoffset:13}to{stroke-dashoffset:-100}}@media(prefers-reduced-motion:reduce){.trace{display:none}}</style><path class="trace" d="${route}" pathLength="100" fill="none" stroke="#c9fff0" stroke-linecap="round" stroke-width="2.2"/>`;
}
export function illustration(id,step=0,weight){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="272" viewBox="0 0 320 136"><defs><pattern id="d" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#486171"/></pattern></defs><rect width="320" height="136" fill="#10202d"/><rect width="320" height="136" fill="url(#d)"/>${animateScene(id,scene(id,step,weight))}${trace(id,weight)}</svg>`;
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}

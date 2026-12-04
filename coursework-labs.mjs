export function miniLab(id) {
  const box=document.createElement("div");
  box.className="mini-lab";
  const title=document.createElement("h4");
  const note=document.createElement("p");
  const buttons=document.createElement("div");
  const display=document.createElement("output");
  display.setAttribute("aria-live","polite");
  box.append(title,note,buttons,display);
  function action(name,callback) {
    const btn=document.createElement("button");
    btn.type="button"; btn.textContent=name;btn.onclick=callback;buttons.append(btn);
  }
  function cells(values,active) {
    display.replaceChildren(...values.map((v,i)=>{
      const cell=document.createElement("span");cell.textContent=v;
      cell.className=active.includes(i)?"lit":"";return cell;
    }));
  }
  if(id==="sleep"){
    title.textContent="What does one unusual answer change?";
    const plot=document.createElement("img");
    plot.src="media/coursework/sleep-distribution.webp";
    plot.alt="Published distribution of weeknight sleep. Most responses fall from five to eight hours, with one at one hour.";
    plot.className="original-distribution";box.insertBefore(plot,note);
    note.textContent="Figure 4.1 shows the full sample. Toggle the one-hour response to examine its influence on the estimates.";
    function estimate(include){
      cells([include?"33 students":"32 students",include?"Mean: 6.10 hours":"Mean: 6.26 hours",include?"Commute gap: 1.43 hours":"Commute gap: 0.97 hours"],[1,2]);
    }
    action("Include all responses",()=>estimate(true));action("Omit one-hour response",()=>estimate(false));estimate(true);
  } else if(id==="arabizi"){
    title.textContent="Cause a hash collision";
    note.textContent="A five-slot teaching example uses word length modulo five. Insert two equally long words to see linear probing find an empty slot.";
    const slots=Array(5).fill("");
    for(const word of ["ahla","behi","3aslema"]){
      action("Insert "+word,()=>{
        let pos=word.length%slots.length;const visited=[pos];
        while(slots[pos] && slots[pos]!==word){pos=(pos+1)%slots.length;visited.push(pos);}
        const existed=slots[pos]===word;slots[pos]=word;
        cells(slots.map((v,i)=>i+" · "+(v||"empty")),visited);
        note.textContent=word+" starts at "+visited[0]+". Probe path: "+visited.join(" → ")+(existed?". Word already present.":". Stored at "+pos+".");
      });
    }
    const reset=()=>{slots.fill("");cells(slots.map((_,i)=>i+" · empty"),[]);};
    action("Clear slots",reset);reset();
  } else if(id==="database"){
    title.textContent="Run a range query";
    note.textContent="Illustrative penguin records. Move the minimum flipper length and inspect which record IDs pass the filter.";
    const input=document.createElement("input");Object.assign(input,{type:"range",min:"180",max:"225",value:"195"});input.setAttribute("aria-label","Minimum flipper length in millimetres");
    const threshold=document.createElement("strong");buttons.append(input,threshold);
    const lengths=[181,196,202,218];
    function filter(){const min=Number(input.value);threshold.textContent="At least "+min+" mm";cells(lengths.map((n,i)=>"#"+(i+1)+" · "+n+" mm"+(n>=min?" ✓":"")),lengths.flatMap((n,i)=>n>=min?[i]:[]));}
    input.oninput=filter;filter();
  } else if(id==="paint"){
    title.textContent="Save a group and bring it back";
    note.textContent="Browser demonstration of the editor’s storage idea. Copy a shape, save the group, clear the canvas and reload it.";
    let shapes=["■","●"],saved;
    const draw=()=>cells(shapes.length?shapes:["Empty canvas"],shapes.map((_,i)=>i));
    action("Copy last shape",()=>{if(shapes.length && shapes.length<8)shapes.push(shapes.at(-1));draw();});
    action("Save group",()=>{saved=JSON.stringify({children:shapes});note.textContent="Saved "+shapes.length+" child shapes for this demo session.";});
    action("Clear canvas",()=>{shapes=[];draw();});
    action("Reload group",()=>{if(saved){shapes=JSON.parse(saved).children;draw();note.textContent="Restored "+shapes.length+" child shapes.";}else note.textContent="Save a group first.";});draw();
  } else return null;
  return box;
}

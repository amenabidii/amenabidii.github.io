import { illustration } from "./coursework-art.mjs";
import { miniLab } from "./coursework-labs.mjs";
import { coursework } from "./coursework-data.mjs";

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function experiment(item) {
  const box = element("figure");
  const label = element("label", item.label || "Weight on the second coordinate");
  const control = element(item.views ? "select" : "input");
  const result = element("div");
  result.setAttribute("aria-live", "polite");
  if (item.views) {
    for (const [i, view] of item.views.entries()) control.add(new Option(view[0], i));
  } else {
    Object.assign(control, {type:"range", min:"0.25", max:"3", step:"0.25", value:"1"});
  }
  const picture = element("img");
  picture.className = "experiment-art"; picture.alt = "";
  function draw() {
    const step = Number(control.value);
    picture.src = illustration(item.id, item.id === "ai-learning" ? Math.max(0,step-2) : step, item.id === "geometry" ? step : 1);
    result.replaceChildren();
    if (!item.views) {
      const weight = Number(control.value);
      const product = 1 - weight;
      const angle = Math.acos(product / (1 + weight)) * 180 / Math.PI;
      result.append(element("strong", "Weight " + weight + " · Angle " + angle.toFixed(1) + "°"),
        element("p", "Weighted inner product = 1 − " + weight + " = " + product + ". " +
        (product === 0 ? "The vectors are perpendicular." : "The angle is " + (product > 0 ? "acute." : "obtuse."))));
      return;
    }
    const [, caption, max, series] = item.views[Number(control.value)];
    result.append(element("p", caption));
    if (series) {
      const chart = element("div"); chart.className="course-chart";
      for (const [name,value] of series) {
        const row=element("div"); row.className="chart-row";
        const bar=element("i"); bar.style.width=(value/max*100)+"%";
        const track=element("div"); track.className="bar-track"; track.append(bar);
        row.append(element("span",name),element("b",value.toLocaleString("en")),track);
        chart.append(row);
      }
      result.append(chart);
      if(item.id==="sleep"){
        const tip=element("p"); tip.className="amenos-tip";
        const face=element("img");face.src="amenos-face.svg";face.alt="Amenos";tip.append(face,[
          "That’s about 86 minutes between the two group means.",
          "The group with early classes actually averaged slightly more sleep in this sample.",
          "Rating 3 was the most common. Nobody chose 5.",
          "18 out of 33 is just over half. This sample alone cannot establish a campus-wide majority."
        ][step]);result.append(tip);
      }
    }

  }
  control.addEventListener("input", draw);
  label.append(control);
  box.append(label, picture, result);
  draw();
  return box;
}

for (const item of coursework) {
  const card = element("details");
  card.id = item.id + "-study";
  const summary = element("summary");
  const cover = element("img");
  cover.src = illustration(item.id,1,1); cover.className="course-cover";cover.alt="";
  summary.append(cover,element("strong", item.title),element("small", item.type));
  card.append(summary, element("p", item.text), experiment(item));
  const lab=miniLab(item.id); if(lab) card.append(lab);
  if (item.team) card.append(element("p", "With " + item.team + "."));
  if (item.contact) {
    const link = element("a", item.contact);
    link.href = "mailto:" + item.contact;
    const line = element("p", "Team contact · Ali Elyazori · ");
    line.append(link);
    card.append(line);
  }
  const link = element("a", item.source + " (PDF)");
  link.href = "media/coursework/" + item.id + ".pdf";
  card.append(link);
  document.querySelector("#course-" + item.area).append(card);
}

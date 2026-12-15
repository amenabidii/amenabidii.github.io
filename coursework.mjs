import { illustration } from "./coursework-art.mjs?v=animated-scenes";
import { miniLab } from "./coursework-labs.mjs";
import { coursework } from "./coursework-data.mjs";

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function experiment(item) {
  const box = element("figure");
  const control = element(item.views ? "fieldset" : "label");
  const result = element("div");
  result.setAttribute("aria-live", "polite");
  let input;
  if (item.views) {
    control.className = "study-options";
    control.append(element("legend", item.label));
    for (const [i, view] of item.views.entries()) {
      const option = element("label");
      const radio = element("input");
      Object.assign(radio, {type:"radio", name:item.id+"-view", value:i, checked:i===0});
      option.append(radio,view[0]);
      control.append(option);
    }
  } else {
    input = element("input");
    Object.assign(input,{type:"range", min:"0.25", max:"3", step:"0.01", value:"1"});
    control.append("Weight on the second coordinate", input);
  }
  const picture = element("img");
  picture.className = "experiment-art"; picture.alt = "";
  function draw() {
    const step = Number((input || control.querySelector(":checked")).value);
    picture.src = illustration(item.id, item.id === "ai-learning" ? Math.max(0,step-2) : step, item.id === "geometry" ? step : 1);
    result.replaceChildren();
    if (!item.views) {
      const weight = step;
      const product = Number((1 - weight).toFixed(2));
      const angle = Math.acos(product / (1 + weight)) * 180 / Math.PI;
      result.append(element("strong", "Weight " + weight + " · Angle " + angle.toFixed(1) + "°"),
        element("p", "Weighted inner product = 1 − " + weight + " = " + product + ". " +
        (product === 0 ? "The vectors are perpendicular." : "The angle is " + (product > 0 ? "acute." : "obtuse."))));
      return;
    }
    const [, caption, max, series] = item.views[step];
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
  box.append(control, picture, result);
  draw();
  return box;
}

for (const item of coursework) {
  const card = element("details");
  card.id = item.id + "-study";
  if (item.area === "work") card.dataset.area = item.type.startsWith("C++") ? "cpp" : "data";
  const summary = element("summary");
  const cover = element("img");
  cover.loading = "lazy";
  cover.src = "media/scenes/" + item.id + ".webp"; cover.className="course-cover";cover.alt="";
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

const archive = document.querySelector("#work");
const filters = archive.querySelector(".project-filters");
const projects = Array.from(archive.querySelectorAll("details[data-area]"));
function filterWork(area) {
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", String(button.dataset.area === area));
  }
  for (const card of projects) {
    card.hidden = area !== "all" && card.dataset.area !== area;
  }
  archive.classList.toggle("filtered", area !== "all");
}
for (const button of filters.children) {
  const area = button.dataset.area;
  const count = projects.filter(card => area === "all" || card.dataset.area === area).length;
  button.append(element("span", count));
  button.onclick = () => filterWork(area);
}
filters.hidden = false;

// Reveal linked projects before the browser tries to scroll to them.
function revealProject(hash) {
  const card = projects.find(project => "#" + project.id === hash);
  if (!card) return;
  if (card.hidden) filterWork("all");
  card.open = true;
}
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) revealProject(link.hash);
});
window.addEventListener("hashchange", () => revealProject(location.hash));
revealProject(location.hash);

const tilt = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
for (const card of document.querySelectorAll("#work details[data-area], #course-research details")) {
  function resetTilt() {
    card.style.removeProperty("--pitch");
    card.style.removeProperty("--yaw");
  }
  card.addEventListener("pointermove", event => {
    if (card.open || !tilt.matches) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--pitch", (0.5 - y) * 7 + "deg");
    card.style.setProperty("--yaw", (x - 0.5) * 9 + "deg");
    card.style.setProperty("--shine-x", x * 100 + "%");
    card.style.setProperty("--shine-y", y * 100 + "%");
  });
  card.addEventListener("pointerleave", resetTilt);
  card.addEventListener("toggle", resetTilt);
}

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
  function draw() {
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
    for (const [name, value] of series || []) {
      const row = element("div", name + " · " + value.toLocaleString("en"));
      const meter = element("meter");
      Object.assign(meter, {min:0, max, value});
      meter.setAttribute("aria-label", name + ", " + caption);
      row.append(meter);
      result.append(row);
    }
  }
  control.addEventListener("input", draw);
  label.append(control);
  box.append(label, result);
  draw();
  return box;
}

for (const item of coursework) {
  const card = element("details");
  card.id = item.id + "-study";
  const summary = element("summary");
  summary.append(element("small", item.type), element("strong", item.title));
  card.append(summary, element("p", item.text), experiment(item));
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

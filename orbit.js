const header = document.querySelector("header");
const menu = header.querySelector(".menu-toggle");
const contactToggle = header.querySelector(".contact-toggle");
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

// Browsers without scroll timelines still get an entrance as each block appears.
if (!CSS.supports("animation-timeline: view()") && "IntersectionObserver" in window) {
  const quiet=matchMedia("(prefers-reduced-motion: reduce)");
  const observer=new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (quiet.matches || entry.boundingClientRect.top<0) continue;
      entry.target.animate(
        [{opacity:.16,translate:"0 34px"},{opacity:1,translate:"0 0"}],
        {duration:560,easing:"cubic-bezier(.2,.75,.3,1)"}
      );
    }
  });
  window.addEventListener("DOMContentLoaded",()=>{
    const blocks=".game-copy, .archive-head, #work details[data-area], #course-research details, .research-grid article, .highlight-list li, .chapters article, .contact-copy";
    document.querySelectorAll(blocks).forEach(block=>observer.observe(block));
  });
}

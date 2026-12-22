/* ===== EDIT YOUR DETAILS HERE. Anything left empty stays hidden. ===== */
const CONFIG = {
  whatsapp: "",   // international format, digits only, e.g. "2126XXXXXXXX"
  email: "",
  instagram: "",  // full https:// link
  facebook: "",
  tiktok: "",
  hours: []       // e.g. [["Monday – Friday", "00:00 – 00:00"], ["Saturday – Sunday", "00:00 – 00:00"]]
};

document.documentElement.classList.add("js");
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const external = (href, text) => el("a", { href, textContent: text, target: "_blank", rel: "noopener" });

// Optional contact details
const wa = CONFIG.whatsapp && `https://wa.me/${CONFIG.whatsapp}`;
if (wa) {
  $("[data-contact]").append(el("li", {}, external(wa, "WhatsApp")));
  const float = $("[data-float]");
  Object.assign(float, { href: wa, target: "_blank", rel: "noopener" });
  float.setAttribute("aria-label", "Message us on WhatsApp");
  $("img", float).src = "assets/icons/whatsapp.svg";
}
if (CONFIG.email) {
  $("[data-contact]").append(el("li", {}, el("a", { href: `mailto:${CONFIG.email}`, textContent: CONFIG.email })));
}
[["Instagram", CONFIG.instagram], ["Facebook", CONFIG.facebook], ["TikTok", CONFIG.tiktok]]
  .filter(([, url]) => url)
  .forEach(([name, url]) => {
    $("[data-social]").append(el("li", {}, external(url, name)));
    $("[data-contact]").append(el("li", {}, external(url, name)));
  });
if (CONFIG.hours.length) {
  $("[data-hours]").replaceChildren(...CONFIG.hours.map(([day, time]) => el("p", {}, el("strong", { textContent: day }), el("br"), time)));
}
$("[data-year]").textContent = new Date().getFullYear();

// Header and mobile menu
const header = $(".header");
const burger = $(".burger");
const setMenu = open => {
  header.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
};
burger.addEventListener("click", () => setMenu(!header.classList.contains("open")));
$$("a", header).forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && header.classList.contains("open")) { setMenu(false); burger.focus(); }
});

// Scroll state and active link
const sections = $$("main > section");
const onScroll = () => {
  header.classList.toggle("solid", scrollY > 30);
  const current = sections.filter(s => s.getBoundingClientRect().top < innerHeight * 0.4).pop();
  $$("nav a", header).forEach(a => {
    if (current && a.hash === `#${current.id}`) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Menu tabs
const tabs = $$('[role="tab"]');
const select = tab => tabs.forEach(t => {
  const on = t === tab;
  t.setAttribute("aria-selected", on);
  t.tabIndex = on ? 0 : -1;
  const panel = document.getElementById(t.getAttribute("aria-controls"));
  panel.hidden = !on;
  if (on) $$(".reveal", panel).forEach(r => r.classList.add("in"));
});
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => select(tab));
  tab.addEventListener("keydown", e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    select(next);
    next.focus();
  });
});
select(tabs[0]);

// Reveal on scroll
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.05 });
  $$(".reveal").forEach(r => io.observe(r));
} else $$(".reveal").forEach(r => r.classList.add("in"));

// Gallery lightbox
const box = $(".lightbox");
const shots = $$(".shot");
let index = 0;
const show = i => {
  index = (i + shots.length) % shots.length;
  const img = $("img", box);
  img.src = shots[index].dataset.full;
  img.alt = $("img", shots[index]).alt;
};
shots.forEach((s, i) => s.addEventListener("click", () => { show(i); box.showModal(); }));
$("[data-prev]", box).addEventListener("click", () => show(index - 1));
$("[data-next]", box).addEventListener("click", () => show(index + 1));
$("[data-close]", box).addEventListener("click", () => box.close());
box.addEventListener("click", e => { if (e.target === box) box.close(); });
box.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
});

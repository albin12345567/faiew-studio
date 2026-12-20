/* ---------- Edit these ---------- */
const CONFIG = {
  name: "Faiew Studio",
  tagline: "Moments, light and quiet details.",
  bio: "Faiew Studio is a photography practice focused on honest light, considered composition and the small moments that tell the bigger story. Available for commissions, collaborations and prints.",
  email: "hello@example.com",          // <- put your real email here
  instagram: "https://www.instagram.com/faiew.studio",
};
/* -------------------------------- */

const $ = (id) => document.getElementById(id);
let photos = [], visible = [], current = 0;

document.title = `${CONFIG.name} — Photography Portfolio`;
$("siteTitle").textContent = CONFIG.name;
$("siteTagline").textContent = CONFIG.tagline;
$("bio").textContent = CONFIG.bio;
$("emailLink").href = `mailto:${CONFIG.email}`;
$("igLink").href = CONFIG.instagram;
$("year").textContent = `© ${new Date().getFullYear()}`;

addEventListener("scroll", () => $("nav").classList.toggle("solid", scrollY > 40), { passive: true });

async function load() {
  try {
    const res = await fetch("data/photos.json", { cache: "no-cache" });
    photos = await res.json();
  } catch { photos = []; }
  photos.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!photos.length) {
    // Elegant placeholder tiles until the first sync fills the gallery.
    const ratios = ["", "tall", "wide", "tall", "", "wide"];
    $("grid").innerHTML = ratios.map(r => `<div class="card in"><div class="ph ${r}"></div></div>`).join("");
    $("empty").hidden = false;
    return;
  }
  if (photos[0]) $("heroBg").style.backgroundImage = `url("${photos[0].src}")`;
  buildFilters();
  render(photos);
}

function buildFilters() {
  const tally = {};
  photos.forEach(p => (p.tags || []).forEach(t => tally[t] = (tally[t] || 0) + 1));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 8).map(e => e[0]);
  if (!top.length) return;
  const wrap = $("filters");
  wrap.innerHTML = ["All", ...top].map((t, i) =>
    `<button class="chip${i ? "" : " on"}" data-tag="${i ? t : ""}">${i ? "#" + t : t}</button>`).join("");
  wrap.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    wrap.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c === b));
    const tag = b.dataset.tag;
    render(tag ? photos.filter(p => (p.tags || []).includes(tag)) : photos);
  });
}

function esc(s = "") { return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function render(list) {
  visible = list;
  $("count").textContent = `${list.length} photograph${list.length === 1 ? "" : "s"}`;
  $("grid").innerHTML = list.map((p, i) =>
    `<figure class="card" data-i="${i}"><img src="${p.src}" alt="${esc(p.caption || CONFIG.name + " photograph")}" loading="lazy" decoding="async"></figure>`).join("");
  const io = new IntersectionObserver((entries) => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -6% 0px" });
  $("grid").querySelectorAll(".card").forEach(c => {
    io.observe(c);
    const img = c.querySelector("img");
    img.complete ? img.classList.add("loaded") : img.addEventListener("load", () => img.classList.add("loaded"));
  });
}

/* Lightbox */
const lb = $("lightbox");
function show(i) {
  current = (i + visible.length) % visible.length;
  const p = visible[current];
  $("lbImg").src = p.src; $("lbImg").alt = p.caption || "";
  $("lbCaption").textContent = p.caption || "";
  $("lbLink").href = p.permalink || CONFIG.instagram;
  $("lbLink").hidden = !p.permalink;
}
$("grid").addEventListener("click", (e) => {
  const c = e.target.closest(".card[data-i]"); if (!c) return;
  show(+c.dataset.i); lb.showModal();
});
$("lbClose").onclick = () => lb.close();
$("lbPrev").onclick = () => show(current - 1);
$("lbNext").onclick = () => show(current + 1);
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
addEventListener("keydown", (e) => {
  if (!lb.open) return;
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});
let tx = 0;
lb.addEventListener("touchstart", (e) => tx = e.touches[0].clientX, { passive: true });
lb.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
});

load();

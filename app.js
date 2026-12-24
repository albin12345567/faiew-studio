/* ---------- Edit these ---------- */
const CONFIG = {
  name: "Faiew Studio",
  tagline: "Moments, light and quiet details — photographed with intention.",
  bio: "Faiew Studio is a photography practice built around honest light, considered composition and the small moments that tell the bigger story. Available for commissions, collaborations and prints.",
  email: "business.faiewstudio@gmail.com",
  instagram: "https://www.instagram.com/faiew.studio",
  handle: "@faiew.studio",
  ticker: ["Portraits", "Moments", "Light", "Stories", "Details", "Faiew Studio"],
};
/* -------------------------------- */

const $ = (id) => document.getElementById(id);
let photos = [], visible = [], current = 0;

/* Static content */
document.title = `${CONFIG.name} — Photography Portfolio`;
const [first, ...rest] = CONFIG.name.split(" ");
$("siteTitle").innerHTML = `<span>${first}</span> <em>${rest.join(" ")}</em>`;
$("siteTagline").textContent = CONFIG.tagline;
$("bio").textContent = CONFIG.bio;
$("emailLink").href = `mailto:${CONFIG.email}`;
$("emailLink").textContent = CONFIG.email;
$("igLink").href = CONFIG.instagram;
$("igHero").href = CONFIG.instagram;
$("igHero").textContent = `${CONFIG.handle} ↗`;
$("year").textContent = `© ${new Date().getFullYear()}`;
$("marquee").innerHTML = [...CONFIG.ticker, ...CONFIG.ticker, ...CONFIG.ticker, ...CONFIG.ticker]
  .map((t) => `<span>${t}</span>`).join("");

/* Copy email */
$("copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(CONFIG.email); $("copyBtn").textContent = "Copied ✓"; }
  catch { location.href = `mailto:${CONFIG.email}`; }
  setTimeout(() => $("copyBtn").textContent = "Copy email", 2000);
});

/* Nav: solid on scroll, progress bar, scroll-spy, mobile menu */
const nav = $("nav"), links = [...document.querySelectorAll("#navLinks a")];
addEventListener("scroll", () => {
  nav.classList.toggle("solid", scrollY > 40);
  const h = document.documentElement.scrollHeight - innerHeight;
  $("progress").style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
}, { passive: true });
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
["work", "about", "contact"].forEach((id) => spy.observe($(id)));
$("menu").addEventListener("click", () => {
  const open = $("navLinks").classList.toggle("open");
  $("menu").setAttribute("aria-expanded", open);
});
links.forEach((a) => a.addEventListener("click", () => {
  $("navLinks").classList.remove("open"); $("menu").setAttribute("aria-expanded", false);
}));

/* Data */
async function load() {
  try {
    const res = await fetch("data/photos.json", { cache: "no-cache" });
    photos = await res.json();
  } catch { photos = []; }
  photos.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!photos.length) {
    const ratios = ["", "tall", "wide", "tall", "", "wide"];
    $("grid").innerHTML = ratios.map((r) => `<div class="card in"><div class="ph ${r}"></div></div>`).join("");
    $("empty").hidden = false;
    $("slideCount").textContent = CONFIG.handle;
    return;
  }
  initHero();
  initAbout();
  buildFilters();
  render(photos);
}

/* Hero slideshow (latest photos) */
function initHero() {
  const picks = photos.slice(0, 5);
  $("slides").innerHTML = picks.map((p) => `<div class="slide" style="background-image:url('${p.src}')"></div>`).join("");
  const slides = [...document.querySelectorAll(".slide")];
  let i = 0;
  const show = () => {
    slides.forEach((s, n) => { s.classList.remove("on"); if (n === i) { void s.offsetWidth; s.classList.add("on"); } });
    $("slideCount").textContent = `${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    i = (i + 1) % slides.length;
  };
  show();
  if (slides.length > 1) setInterval(show, 6000);
}

/* About image + stats */
function initAbout() {
  const pick = photos[Math.min(5, photos.length - 1)] || photos[0];
  $("aboutImg").style.backgroundImage = `url("${pick.src}")`;
  const since = new Date(photos[photos.length - 1].date).getFullYear();
  const tags = new Set(photos.flatMap((p) => p.tags || [])).size;
  const stat = (n, l) => `<div><strong>${n}</strong><span>${l}</span></div>`;
  $("stats").innerHTML = stat(photos.length, "Photographs") + stat(since, "Shooting since") + (tags ? stat(tags, "Themes") : "");
}

/* Filters + layout toggle */
function buildFilters() {
  const tally = {};
  photos.forEach((p) => (p.tags || []).forEach((t) => tally[t] = (tally[t] || 0) + 1));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 8).map((e) => e[0]);
  const wrap = $("filters");
  if (top.length) {
    wrap.innerHTML = ["All", ...top].map((t, i) =>
      `<button class="chip${i ? "" : " on"}" data-tag="${i ? t : ""}">${i ? "#" + t : t}</button>`).join("");
    wrap.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      wrap.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === b));
      const tag = b.dataset.tag;
      render(tag ? photos.filter((p) => (p.tags || []).includes(tag)) : photos);
    });
  }
  $("views").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $("views").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    $("grid").classList.toggle("uniform", b.dataset.view === "uniform");
  });
}

const esc = (s = "") => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (d) => d ? new Date(d).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" }) : "";

const DL_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></svg>`;

function render(list) {
  visible = list;
  $("count").textContent = `${list.length} photograph${list.length === 1 ? "" : "s"}`;
  $("grid").innerHTML = list.map((p, i) => `
    <figure class="card" data-i="${i}" style="--d:${(i % 6) * 70}ms">
      <img src="${p.src}" alt="${esc(p.caption || CONFIG.name + " photograph")}" loading="lazy" decoding="async">
      <button class="card-dl" type="button" data-dl="${i}" aria-label="Download photo" title="Download photo">${DL_ICON}</button>
      <figcaption><small>${fmt(p.date)}</small>${esc((p.caption || "").slice(0, 70))}</figcaption>
    </figure>`).join("");
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -6% 0px" });
  $("grid").querySelectorAll(".card").forEach((c) => {
    io.observe(c);
    const img = c.querySelector("img");
    img.complete ? img.classList.add("loaded") : img.addEventListener("load", () => img.classList.add("loaded"));
  });
}

/* Download with watermark (used by the gallery buttons and the viewer button) */
async function downloadPhoto(p, btn) {
  if (!p || btn.disabled) return;
  const idle = btn.innerHTML;
  const isText = btn.id === "lbDownload";
  btn.disabled = true; btn.classList.add("busy");
  if (isText) btn.textContent = "Preparing…";
  try {
    const img = new Image();
    img.src = p.src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    const size = Math.max(18, Math.round(c.width * 0.035));
    g.font = `500 ${size}px Inter, Arial, sans-serif`;
    g.textAlign = "right"; g.textBaseline = "bottom";
    g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = size * 0.25;
    g.fillStyle = "rgba(255,255,255,.88)";
    g.fillText(`© ${CONFIG.handle}`, c.width - size, c.height - size);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.97));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `faiew-studio-${p.id}.jpg`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    btn.innerHTML = idle;
  } catch {
    if (isText) btn.textContent = "Try again"; else btn.innerHTML = idle;
  }
  btn.disabled = false; btn.classList.remove("busy");
}

/* Lightbox */
const lb = $("lightbox");
function show(i) {
  current = (i + visible.length) % visible.length;
  const p = visible[current];
  $("lbImg").src = p.src; $("lbImg").alt = p.caption || "";
  $("lbCaption").textContent = p.caption || "";
  $("lbDate").textContent = fmt(p.date);
  $("lbCount").textContent = `${String(current + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}`;
  $("lbLink").href = p.permalink || CONFIG.instagram;
  $("lbLink").hidden = !p.permalink;
}
$("grid").addEventListener("click", (e) => {
  const d = e.target.closest(".card-dl");
  if (d) { e.stopPropagation(); downloadPhoto(visible[+d.dataset.dl], d); return; }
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

/* Viewer download button (created here if it isn't in index.html) */
let dl = $("lbDownload");
if (!dl) {
  dl = document.createElement("button");
  dl.id = "lbDownload"; dl.className = "dl"; dl.type = "button";
  dl.textContent = "Download photo";
  $("lbLink").after(dl);
}
dl.addEventListener("click", () => downloadPhoto(visible[current], dl));

load();

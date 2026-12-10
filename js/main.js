// Número de WhatsApp del consultorio: formato internacional, sin + ni espacios. Es el único lugar donde se cambia.
const WHATSAPP = "526144758494";

const WA_MSG = "Hola Dr. Lozoya, me gustaría agendar una valoración.";

// Todos los botones de WhatsApp apuntan al mismo número
document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WA_MSG)}`;
});

document.body.classList.add("is-loading");

/* ---------- Split text into words (keeps <em> and other inline tags) ---------- */
document.querySelectorAll("[data-split]").forEach((el) => {
  let i = 0;
  const wrap = (word, tag) => {
    const inner = tag ? `<${tag}>${word}</${tag}>` : word;
    return `<span class="word"><span style="transition-delay:${i++ * 0.08}s">${inner}</span></span>`;
  };
  const parts = [];
  el.childNodes.forEach((node) => {
    const tag = node.nodeType === 1 ? node.tagName.toLowerCase() : null;
    node.textContent.split(/\s+/).filter(Boolean).forEach((w) => parts.push(wrap(w, tag)));
  });
  el.innerHTML = parts.join(" ");
});

/* ---------- Preloader ---------- */
// Se quita cuando la página carga, o a los 3 s como máximo (si la red es lenta)
let introDone = false;
function endIntro() {
  if (introDone) return;
  introDone = true;
  document.getElementById("preloader").classList.add("is-done");
  document.body.classList.remove("is-loading");
  setTimeout(() => {
    document.querySelector(".hero__title").classList.add("is-in");
    startRotator();
  }, 500);
}
window.addEventListener("load", () => setTimeout(endIntro, 1300));
setTimeout(endIntro, 3000);

/* ---------- Typing rotator ---------- */
function startRotator() {
  const el = document.getElementById("rotator");
  const words = JSON.parse(el.dataset.words);
  let w = 0, c = 0, deleting = false;
  const tick = () => {
    const word = words[w];
    el.textContent = word.slice(0, c);
    if (!deleting && c < word.length) { c++; setTimeout(tick, 75); }
    else if (!deleting) { deleting = true; setTimeout(tick, 1800); }
    else if (c > 0) { c--; setTimeout(tick, 35); }
    else { deleting = false; w = (w + 1) % words.length; setTimeout(tick, 300); }
  };
  tick();
}

/* ---------- Header on scroll (se actualiza en el ciclo único de scroll) ---------- */
const header = document.getElementById("header");
let lastY = 0;
function updateHeader(y) {
  header.classList.toggle("is-scrolled", y > 60);
  header.classList.toggle("is-hidden", y > lastY && y > 500 && !nav.classList.contains("is-open"));
  lastY = y;
}

/* ---------- Mobile menu ---------- */
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  burger.classList.toggle("is-open", open);
  header.classList.toggle("menu-open", open);
});
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
  nav.classList.remove("is-open"); burger.classList.remove("is-open"); header.classList.remove("menu-open");
}));

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    // stagger siblings
    const siblings = [...el.parentElement.children].filter((n) => n.classList.contains("reveal") || n.hasAttribute("data-split"));
    el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 0.08}s`;
    el.classList.add("is-in");
    if (el.dataset.count !== undefined) countUp(el);
    el.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(el);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
document.querySelectorAll(".reveal, .quote [data-split], .about [data-split]").forEach((el) => io.observe(el));

/* ---------- Counters ---------- */
function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const target = +el.dataset.count, suffix = el.dataset.suffix || "", dur = 2000, t0 = performance.now();
  const decimals = +(el.dataset.decimals || 0);
  const step = (t) => {
    const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toLocaleString("es-MX", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Parallax (posiciones guardadas: no mide la página en cada scroll) ---------- */
// Solo en computadora: en celular el scroll va por otro hilo y la imagen se movería con saltos
const parallaxOn = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 861px) and (prefers-reduced-motion: no-preference)");
const parallax = parallaxOn.matches
  ? [...document.querySelectorAll("[data-parallax]")].map((el) => ({ el, speed: +el.dataset.parallax, top: 0, height: 0 }))
  : [];
function measureParallax() {
  parallax.forEach((p) => {
    const box = p.el.parentElement;
    p.top = box.getBoundingClientRect().top + scrollY;
    p.height = box.offsetHeight;
  });
}
function updateParallax(y) {
  parallax.forEach((p) => {
    const top = p.top - y;
    if (top + p.height < 0 || top > innerHeight) return; // fuera de pantalla: no hace nada
    p.el.style.transform = `translate3d(0, ${(-top * p.speed).toFixed(1)}px, 0)`;
  });
}

/* ---------- Custom cursor (solo con ratón, y solo se anima mientras se mueve) ---------- */
const cursor = document.getElementById("cursor");
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let cx = 0, cy = 0, tx = 0, ty = 0, running = false;
  const loop = () => {
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) requestAnimationFrame(loop);
    else running = false;
  };
  window.addEventListener("mousemove", (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.querySelectorAll("a, button, .gallery__item, .case").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });
} else {
  cursor.remove();
}

/* ---------- Gallery filter ---------- */
document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const f = btn.dataset.filter;
    document.querySelectorAll(".gallery__item").forEach((item) => {
      item.classList.toggle("is-hidden", f !== "all" && item.dataset.cat !== f);
    });
  });
});

/* ---------- Lightbox ---------- */
const lightbox = document.getElementById("lightbox");
const lbImg = lightbox.querySelector("img");
document.querySelectorAll(".gallery__item, .case").forEach((item) => {
  item.addEventListener("click", () => {
    lbImg.src = item.querySelector("img").src.replace(/w=\d+/, "w=2000");
    lightbox.classList.add("is-open");
  });
});
lightbox.addEventListener("click", () => lightbox.classList.remove("is-open"));
document.addEventListener("keydown", (e) => e.key === "Escape" && lightbox.classList.remove("is-open"));

/* ---------- Clinic slider ---------- */
const track = document.querySelector(".clinic__track");
const slides = track.children.length;
const count = document.getElementById("clinicCount");
let slide = 0;
const goTo = (i) => {
  slide = (i + slides) % slides;
  track.style.transform = `translateX(-${slide * 100}%)`;
  count.textContent = `${String(slide + 1).padStart(2, "0")} / ${String(slides).padStart(2, "0")}`;
};
document.getElementById("clinicPrev").addEventListener("click", () => goTo(slide - 1));
document.getElementById("clinicNext").addEventListener("click", () => goTo(slide + 1));
let clinicVisible = false;
new IntersectionObserver(([e]) => (clinicVisible = e.isIntersecting)).observe(track);
setInterval(() => { if (clinicVisible && !document.hidden) goTo(slide + 1); }, 5000);

/* ---------- Footer name fills in as you reach the end ---------- */
const footerBig = document.getElementById("footerBig");
let pageEnd = 0, lastFill = -1;
function updateFooter(y) {
  const left = pageEnd - y; // px hasta el final
  if (left > innerHeight) { if (lastFill !== 0) { footerBig.style.setProperty("--fill", "0%"); lastFill = 0; } return; }
  const p = Math.round(Math.min(Math.max(1 - left / (innerHeight * 0.6), 0), 1) * 100);
  if (p !== lastFill) { footerBig.style.setProperty("--fill", `${p}%`); lastFill = p; }
}

/* ---------- Un solo ciclo de scroll, sincronizado con el refresco de pantalla ---------- */
let ticking = false;
function onFrame() {
  const y = scrollY;
  updateHeader(y);
  updateParallax(y);
  updateFooter(y);
  ticking = false;
}
window.addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
}, { passive: true });
function measure() {
  measureParallax();
  pageEnd = document.documentElement.scrollHeight - innerHeight;
  onFrame();
}
// Vuelve a medir cuando cambia el alto de la página (por ejemplo, al cargar imágenes diferidas)
let measureQueued = false;
new ResizeObserver(() => {
  if (!measureQueued) { measureQueued = true; requestAnimationFrame(() => { measureQueued = false; measure(); }); }
}).observe(document.body);
window.addEventListener("resize", measure);
measure();

// El botón flotante de WhatsApp cambia a beige sobre las secciones oscuras
const darkOnScreen = new Set();
const darkIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => (e.isIntersecting ? darkOnScreen.add(e.target) : darkOnScreen.delete(e.target)));
  document.body.classList.toggle("on-dark", darkOnScreen.size > 0);
}, { rootMargin: "-85% 0px 0px 0px" }); // solo cuenta la franja de abajo, donde está el botón
document.querySelectorAll(".footer, .awards, .clinic, .quote").forEach((el) => darkIO.observe(el));

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Video de portada ---------- */
(() => {
  const v = document.querySelector(".hero__video");
  if (!v) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const tryPlay = () => { if (!reduce.matches) v.play().catch(() => {}); };
  if (reduce.matches) { v.removeAttribute("autoplay"); v.pause(); }
  // Pausa el video cuando la portada no está en pantalla (ahorra batería y mantiene fluido el scroll)
  new IntersectionObserver(([e]) => (e.isIntersecting ? tryPlay() : v.pause())).observe(v);
  // Algunos celulares (modo ahorro de energía) bloquean el autoplay: se intenta de nuevo al primer toque
  window.addEventListener("touchstart", tryPlay, { once: true, passive: true });
})();

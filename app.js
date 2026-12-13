/* Losowanie · Święta 2026
   ----------------------------------------------------------
   ZDJĘCIA: wrzuć plik do folderu "zdjecia/" i wpisz go w "photo",
   np. photo: "zdjecia/babcia.jpg". Puste = kółko z inicjałem.
   WYNIK: jest w dane.js, zaszyfrowany kodem każdej osoby
   (generuje go narzedzia/losuj.mjs). */
const PEOPLE = [
  { id: "pawel",   name: "Paweł",   role: "Tajny agent Mikołaja",      color: "#3b4a5a", photo: "" },
  { id: "ela",     name: "Ela",     role: "Mama · szefowa 12 potraw",  color: "#9b2c2c", photo: "" },
  { id: "ola",     name: "Ola",     role: "Elfka z certyfikatem",      color: "#2f5d46", photo: "" },
  { id: "olek",    name: "Olek",    role: "Brat · pogromca makowca",   color: "#5b3a5e", photo: "" },
  { id: "henryka", name: "Henryka", role: "Babcia · królowa pierogów", color: "#b7791f", photo: "" },
  { id: "daniel",  name: "Daniel",  role: "Organizator tego cyrku",    color: "#5c6b2f", photo: "" },
];
const IDEAS = [
  "Sweter z reniferem. Im brzydszy, tym lepszy.",
  "Kapcie w kształcie karpia. Klasyka gatunku.",
  "Dobra kawa albo herbata i coś słodkiego. Bezpieczny strzał.",
  "Koc z rękawami na kanapę po Wigilii.",
  "Bon na jeden dzień bez zmywania, podpisany przez Ciebie.",
  "Książka i skarpetki. Nudne? Ponadczasowe.",
  "Gra planszowa, żeby po kolacji kłócić się o coś innego niż polityka.",
  "Coś do kuchni, czego nikt by sobie sam nie kupił.",
  "Porządny termos. Nikt nie ma ich za dużo.",
  "Ramka ze zdjęciem rodziny. Im bardziej kompromitujące, tym lepiej.",
  "Przeżycie zamiast rzeczy: kino, masaż, escape room.",
  "Roślina w doniczce. Żywa. Z instrukcją podlewania.",
  "Słoik domowych pierniczków i coś kupionego, żeby nie było skąpo.",
  "Głośnik bluetooth. Kolędy same się nie zagrają.",
];

const $ = (s) => document.querySelector(s);
const byId = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
const monoHTML = (p) => p.photo ? `<img src="${p.photo}" alt="">` : p.name[0];

/* ---------- widoki ---------- */
function view(id) {
  for (const s of ["#step-pick", "#step-code", "#step-ticket"]) $(s).classList.toggle("hidden", s !== id);
  $(id).style.animation = "none"; void $(id).offsetWidth; $(id).style.animation = "";
}

function renderPeople() {
  $("#people").innerHTML = PEOPLE.map((p) => `
    <li><button data-id="${p.id}">
      <span class="mono" style="--c:${p.color}">${monoHTML(p)}</span>
      <span class="p-text"><span class="p-name">${p.name}</span><span class="p-role">${p.role}</span></span>
      <svg class="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
    </button></li>`).join("");
  $("#people").onclick = (e) => {
    const b = e.target.closest("button[data-id]");
    if (b) askCode(b.dataset.id);
  };
}

let me = null;
function askCode(id) {
  me = byId[id];
  $("#code-title").textContent = `Cześć, ${me.name}. Twój kod?`;
  $("#code").value = ""; $("#code-error").textContent = "";
  view("#step-code");
  setTimeout(() => $("#code").focus({ preventScroll: true }), 50);
}

/* ---------- kryptografia ---------- */
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function openSealed(id, code) {
  const box = window.SEALED.v[id];
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: unb64(box.s), iterations: window.SEALED.iter, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.i) }, key, unb64(box.c));
  return JSON.parse(new TextDecoder().decode(plain)).to;
}
const normCode = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

async function tryOpen(id, rawCode) {
  try { return byId[await openSealed(id, normCode(rawCode))]; } catch { return null; }
}

$("#code").addEventListener("input", (e) => {
  const c = normCode(e.target.value).slice(0, 8);
  e.target.value = c.length > 4 ? c.slice(0, 4) + "-" + c.slice(4) : c;
});
$("#code-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#code-btn"); btn.disabled = true; btn.textContent = "Sprawdzam…";
  const target = await tryOpen(me.id, $("#code").value);
  btn.disabled = false; btn.textContent = "Odkryj";
  if (!target) {
    $("#code-error").textContent = "To nie ten kod. Sprawdź wiadomość od Daniela.";
    $("#code-form").classList.remove("shake"); void $("#code-form").offsetWidth; $("#code-form").classList.add("shake");
    return;
  }
  showTicket(me, target, "03");
});
$("#back-pick").onclick = () => view("#step-pick");
$("#back-start").onclick = () => { history.replaceState(null, "", location.pathname); view("#step-pick"); };

/* ---------- bilet i zdrapka ---------- */
function showTicket(giver, target, n) {
  $("#ticket-n").textContent = n;
  $("#ticket-title").textContent = `${giver.name}, oto Twój los`;
  $("#ticket-no").textContent = String(PEOPLE.indexOf(giver) + 1).padStart(3, "0");
  const m = $("#r-mono"); m.style.setProperty("--c", target.color); m.innerHTML = monoHTML(target);
  $("#r-name").textContent = target.name;
  $("#r-title").textContent = target.role;
  $("#scratch").classList.remove("done"); $("#stamp").classList.remove("on"); $("#after").classList.remove("on");
  $("#scratch-hint").style.opacity = 1;
  view("#step-ticket");
  requestAnimationFrame(initScratch);
}

function initScratch() {
  const cv = $("#scratch-canvas"), wrap = $("#scratch");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = wrap.clientWidth, H = wrap.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext("2d", { willReadFrequently: true });
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.globalCompositeOperation = "source-over";
  // folia: czerwień z drobnym wzorem
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#8f2626"); g.addColorStop(.5, "#a93434"); g.addColorStop(1, "#8a2424");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(255,253,248,.16)"; x.lineWidth = 1.2;
  for (let yy = 12; yy < H; yy += 22) for (let xx = (yy / 22) % 2 ? 12 : 24; xx < W; xx += 24) {
    x.beginPath();
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.moveTo(xx - Math.cos(a) * 4, yy - Math.sin(a) * 4); x.lineTo(xx + Math.cos(a) * 4, yy + Math.sin(a) * 4); }
    x.stroke();
  }
  x.globalCompositeOperation = "destination-out";

  let down = false, last = null, moves = 0;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const line = (a, b) => { x.strokeStyle = "#000"; x.lineWidth = 38; x.lineCap = "round"; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); };
  cv.onpointerdown = (e) => { down = true; cv.setPointerCapture(e.pointerId); last = pos(e); line(last, last); $("#scratch-hint").style.opacity = 0; };
  cv.onpointermove = (e) => {
    if (!down) return;
    const p = pos(e); line(last, p); last = p;
    if (++moves % 8 === 0 && cleared() > 0.5) finish();
  };
  cv.onpointerup = cv.onpointercancel = () => { down = false; if (cleared() > 0.5) finish(); };
  // dostępność: Enter/spacja odkrywa od razu
  cv.tabIndex = 0;
  cv.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); finish(); } };

  function cleared() {
    const d = x.getImageData(0, 0, cv.width, cv.height).data;
    let n = 0, t = 0;
    for (let i = 3; i < d.length; i += 4 * 16) { t++; if (d[i] === 0) n++; }
    return n / t;
  }
  let finished = false;
  function finish() {
    if (finished) return; finished = true;
    wrap.classList.add("done");
    setTimeout(() => $("#stamp").classList.add("on"), 350);
    setTimeout(() => $("#after").classList.add("on"), 700);
    if (navigator.vibrate) navigator.vibrate(30);
  }
}

let lastIdea = -1;
$("#idea-btn").onclick = () => {
  let k; do { k = Math.floor(Math.random() * IDEAS.length); } while (k === lastIdea);
  lastIdea = k;
  const el = $("#idea-a");
  el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "ease-out" });
  el.textContent = IDEAS[k];
};

/* ---------- odliczanie ---------- */
function countdown() {
  const now = new Date(), y = now.getFullYear();
  const eve = new Date(y, 11, 24, 18);
  const ms = eve - now;
  const el = $("#countdown");
  if (ms <= 0) { el.textContent = now.getMonth() === 11 && now.getDate() <= 26 ? "To już!" : "za rok"; return; }
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5);
  el.textContent = d > 0 ? `${d} ${d === 1 ? "dzień" : "dni"}, ${h} h` : `${h} h`;
}
countdown(); setInterval(countdown, 60000);

/* ---------- start: link z kodem (#id.KOD) ---------- */
renderPeople();
(async () => {
  const m = location.hash.slice(1).match(/^([a-z]+)\.([A-Za-z0-9-]{8,9})$/);
  if (!m || !byId[m[1]]) return;
  me = byId[m[1]];
  const target = await tryOpen(m[1], m[2]);
  if (target) showTicket(me, target, "01");
  else { askCode(m[1]); $("#code-error").textContent = "Link wygląda na uszkodzony. Wpisz kod ręcznie."; }
})();

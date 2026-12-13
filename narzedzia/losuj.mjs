// Losuje pary i szyfruje wynik każdej osoby jej własnym kodem.
// Użycie:  node narzedzia/losuj.mjs https://adres-strony/
// Tworzy:  dane.js (zaszyfrowany, idzie do repo)
//          LINKI-DO-WYSLANIA.txt (prywatne linki, NIE commitować)
// Skrypt nigdy nie wypisuje, kto kogo wylosował.
import { webcrypto as crypto, randomInt } from "node:crypto";
import { writeFileSync } from "node:fs";

const BASE = process.argv[2] || "https://example.github.io/losowanie/";
const IDS = ["pawel", "ela", "ola", "olek", "henryka", "daniel"];
const NAMES = { pawel: "Paweł", ela: "Ela", ola: "Ola", olek: "Olek", henryka: "Henryka", daniel: "Daniel" };
const FIXED = { ola: "ela" }; // Ola zawsze kupuje dla mamy
const ITER = 250000;
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // bez 0/O/1/I/L

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function draw() {
  for (;;) {
    const r = shuffle([...IDS]);
    const m = Object.fromEntries(IDS.map((g, i) => [g, r[i]]));
    if (IDS.every((g) => m[g] !== g) && Object.entries(FIXED).every(([g, t]) => m[g] === t)) return m;
  }
}
const code = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const b64 = (u8) => Buffer.from(u8).toString("base64");

async function seal(text, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base,
    { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  // stała długość, żeby po rozmiarze nie dało się zgadnąć imienia
  const plain = new TextEncoder().encode(JSON.stringify({ to: text }).padEnd(32, " "));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  return { s: b64(salt), i: b64(iv), c: b64(ct) };
}

const pairs = draw();
const sealed = {}, links = [];
for (const g of IDS) {
  const k = code();
  sealed[g] = await seal(pairs[g], k);
  links.push(`${NAMES[g].padEnd(8)} ${BASE}#${g}.${k}    (kod: ${k.slice(0, 4)}-${k.slice(4)})`);
}
writeFileSync("dane.js",
  `// Zaszyfrowany wynik losowania (AES-GCM, klucz z PBKDF2 ${ITER}x). Bez kodu nie do odczytania.\n` +
  `window.SEALED = ${JSON.stringify({ iter: ITER, v: sealed }, null, 1)};\n`);
writeFileSync("LINKI-DO-WYSLANIA.txt",
  "Każdej osobie wyślij TYLKO jej link (prywatnie). Kto ma link, ten widzi wynik tej osoby.\n\n" + links.join("\n") + "\n");
console.log("Gotowe: dane.js + LINKI-DO-WYSLANIA.txt (wyniku nie pokazuję)");

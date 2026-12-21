#!/usr/bin/env node
/* ==========================================================
   Pemeriksa graf cerita untuk js/story.js
   Pakai: node tools/check-story.js [berkas]
   Keluar dengan kode 1 bila ada masalah.
   ========================================================== */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const file = process.argv[2] || path.join(__dirname, "..", "js", "story.js");
const source = fs.readFileSync(file, "utf8");

// story.js memakai `const`, jadi ambil isinya dari konteks vm.
const context = vm.createContext({ console });
vm.runInContext(source + "\n;this.__STORY = STORY;\nthis.__CLUES = CLUES;", context, {
  filename: file
});

const STORY = context.__STORY;
const CLUES = context.__CLUES;

const problems = [];
const warnings = [];
const add = (kind, message) => problems.push(`${kind}: ${message}`);
const list = (value) => (value === undefined ? [] : [].concat(value));
const nodeIds = Object.keys(STORY.nodes);

/* 1. node awal */
const start = STORY.start;
if (!start || !STORY.nodes[start]) {
  add("node-awal", `STORY.start = ${JSON.stringify(start)} tidak ada di nodes`);
}

/* 2. semua node terjangkau dari node awal */
const seen = new Set();
const queue = start && STORY.nodes[start] ? [start] : [];
while (queue.length) {
  const id = queue.shift();
  if (seen.has(id)) continue;
  seen.add(id);
  for (const choice of STORY.nodes[id].choices || []) {
    if (choice.to && STORY.nodes[choice.to] && !seen.has(choice.to)) queue.push(choice.to);
  }
}
for (const id of nodeIds) {
  if (!seen.has(id)) add("tidak-terjangkau", `node "${id}" tidak bisa dicapai dari "${start}"`);
}

/* 3. target pilihan harus ada */
for (const id of nodeIds) {
  const node = STORY.nodes[id];
  (node.choices || []).forEach((choice, i) => {
    const label = `node "${id}" pilihan ke-${i + 1} (${JSON.stringify(choice.label)})`;
    if (!choice.to && !choice.action) add("pilihan-buntu", `${label} tidak punya "to" atau "action"`);
    if (choice.to && !STORY.nodes[choice.to]) add("target-hilang", `${label} menuju "${choice.to}" yang tidak ada`);
  });
  if (node.ending && (node.choices || []).length) add("akhiran-berpilihan", `node akhiran "${id}" masih punya pilihan`);
  if (!node.ending && !(node.choices || []).length) add("tanpa-pilihan", `node "${id}" bukan akhiran, tetapi tanpa pilihan`);
}

/* 4. semua id petunjuk harus ada di CLUES */
const clueFields = ["clue", "require", "hideIf"];
for (const id of nodeIds) {
  (STORY.nodes[id].choices || []).forEach((choice, i) => {
    for (const field of clueFields) {
      for (const clue of list(choice[field])) {
        if (!CLUES[clue]) {
          add("petunjuk-tidak-valid", `node "${id}" pilihan ke-${i + 1}: ${field} "${clue}" tidak ada di CLUES`);
        }
      }
    }
  });
}

/* 4b. syarat Wibawa dan teks akhiran menurut Wibawa */
// Batas Wibawa harus sama dengan MAX_WIBAWA di js/app.js.
const MAX_WIBAWA = 5;
for (const id of nodeIds) {
  const node = STORY.nodes[id];
  (node.choices || []).forEach((choice, i) => {
    if (choice.minWibawa !== undefined && (!Number.isInteger(choice.minWibawa) || choice.minWibawa < 1)) {
      add("wibawa-tidak-valid", `node "${id}" pilihan ke-${i + 1}: minWibawa ${JSON.stringify(choice.minWibawa)} harus bilangan bulat minimal 1`);
    }
    if (choice.maxWibawa !== undefined && (!Number.isInteger(choice.maxWibawa) || choice.maxWibawa < 0 || choice.maxWibawa >= MAX_WIBAWA)) {
      add("wibawa-tidak-valid", `node "${id}" pilihan ke-${i + 1}: maxWibawa ${JSON.stringify(choice.maxWibawa)} harus bilangan bulat 0 sampai ${MAX_WIBAWA - 1}`);
    }
  });
  if (node.textByWibawa === undefined) continue;
  if (!Array.isArray(node.textByWibawa)) {
    add("teks-wibawa-tidak-valid", `node "${id}": textByWibawa harus berupa array`);
    continue;
  }
  node.textByWibawa.forEach((entry, i) => {
    if (!entry || !Number.isInteger(entry.min) || entry.min < 1) {
      add("teks-wibawa-tidak-valid", `node "${id}": textByWibawa ke-${i + 1}: min harus bilangan bulat minimal 1`);
    }
    if (!entry || typeof entry.text !== "string" || !entry.text.trim()) {
      add("teks-wibawa-tidak-valid", `node "${id}": textByWibawa ke-${i + 1}: text harus kalimat yang tidak kosong`);
    }
  });
}

/* 5. setiap pilihan bersyarat petunjuk atau Wibawa bisa benar-benar terbuka */
// Telusuri keadaan (node, himpunan petunjuk, Wibawa) yang mungkin dicapai.
// Petunjuk disimpan sebagai bit, satu bit per id di CLUES.
const WIBAWA_VALUES = BigInt(MAX_WIBAWA + 1);
const bitOf = {};
Object.keys(CLUES).forEach((id, i) => {
  bitOf[id] = 1n << BigInt(i);
});
const clueMask = (value) => list(value).reduce((mask, id) => mask | (bitOf[id] || 0n), 0n);

// Pilihan hanya bisa diambil bila syaratnya terpenuhi dan tidak disembunyikan.
function canTake(choice, mask, wibawa) {
  if (list(choice.require).some((id) => !(mask & bitOf[id]))) return false;
  if (list(choice.hideIf).some((id) => (mask & bitOf[id]))) return false;
  if (typeof choice.minWibawa === "number" && wibawa < choice.minWibawa) return false;
  if (typeof choice.maxWibawa === "number" && wibawa > choice.maxWibawa) return false;
  return true;
}

const nextWibawa = (choice, wibawa) => {
  const delta = typeof choice.wibawa === "number" ? choice.wibawa : 0;
  return Math.max(0, Math.min(MAX_WIBAWA, wibawa + delta));
};

// Keadaan disimpan sebagai satu angka BigInt: mask * WIBAWA_VALUES + BigInt(wibawa).
const reached = new Map(); // nodeId -> Set keadaan
const stateQueue = [];
function mark(id, key) {
  if (!reached.has(id)) reached.set(id, new Set());
  const states = reached.get(id);
  if (states.has(key)) return false;
  states.add(key);
  return true;
}
if (start && STORY.nodes[start]) {
  mark(start, 0n);
  stateQueue.push([start, 0n, 0]);
}
while (stateQueue.length) {
  const [id, mask, wibawa] = stateQueue.shift();
  for (const choice of STORY.nodes[id].choices || []) {
    if (!choice.to || !STORY.nodes[choice.to] || !canTake(choice, mask, wibawa)) continue;
    const nextMask = mask | clueMask(choice.clue);
    const nextW = nextWibawa(choice, wibawa);
    const key = nextMask * WIBAWA_VALUES + BigInt(nextW);
    if (mark(choice.to, key)) stateQueue.push([choice.to, nextMask, nextW]);
  }
}

for (const id of nodeIds) {
  const states = reached.get(id);
  if (!states) continue; // node tidak terjangkau sudah dilaporkan
  (STORY.nodes[id].choices || []).forEach((choice, i) => {
    const need = clueMask(choice.require);
    const hasMin = typeof choice.minWibawa === "number";
    const hasMax = typeof choice.maxWibawa === "number";
    if (!need && !hasMin && !hasMax) return;
    const minW = hasMin ? choice.minWibawa : 0;
    const maxW = hasMax ? choice.maxWibawa : MAX_WIBAWA;
    const stateList = Array.from(states).map((key) => ({
      mask: key / WIBAWA_VALUES,
      wibawa: Number(key % WIBAWA_VALUES)
    }));
    const clueOk = !need || stateList.some((s) => (s.mask & need) === need);
    const minOk = !hasMin || stateList.some((s) => s.wibawa >= minW);
    const maxOk = !hasMax || stateList.some((s) => s.wibawa <= maxW);
    const allOk = stateList.some((s) => (s.mask & need) === need && s.wibawa >= minW && s.wibawa <= maxW);
    if (allOk) return;
    const clueText = list(choice.require).map((c) => `"${c}"`).join(", ");
    if (!clueOk) {
      add(
        "syarat-tak-terpenuhi",
        `node "${id}" pilihan ke-${i + 1}: petunjuk ${clueText} tidak bisa didapat sebelum node ini`
      );
    }
    if (!minOk) {
      add(
        "wibawa-tak-terpenuhi",
        `node "${id}" pilihan ke-${i + 1}: Wibawa minimal ${minW} tidak bisa dicapai sebelum node ini (maksimal ${MAX_WIBAWA})`
      );
    }
    if (!maxOk) {
      add(
        "wibawa-tak-terpenuhi",
        `node "${id}" pilihan ke-${i + 1}: Wibawa maksimal ${maxW} tidak pernah tercapai sebelum node ini (minimal ${Math.min(...stateList.map((s) => s.wibawa))})`
      );
    }
    if (clueOk && minOk && maxOk && !allOk) {
      add(
        "syarat-tak-terpenuhi",
        `node "${id}" pilihan ke-${i + 1}: petunjuk ${clueText} dan syarat Wibawa ${minW}–${maxW} masing-masing bisa didapat, tetapi tidak bersama-sama sebelum node ini`
      );
    }
  });
}

/* 6. petunjuk tidak boleh menganggur */
const given = new Set();
const needed = new Set();
for (const id of nodeIds) {
  for (const choice of STORY.nodes[id].choices || []) {
    list(choice.clue).forEach((clue) => given.add(clue));
    list(choice.require).forEach((clue) => needed.add(clue));
    list(choice.hideIf).forEach((clue) => needed.add(clue));
  }
}
for (const id of Object.keys(CLUES)) {
  if (!given.has(id)) {
    add("petunjuk-tak-diberi", `petunjuk "${id}" ada di CLUES, tetapi tidak pernah diberikan pilihan mana pun`);
  } else if (!needed.has(id)) {
    warnings.push(`petunjuk "${id}" diberikan, tetapi tidak dipakai di require atau hideIf mana pun`);
  }
}

/* 7. ringkasan */
const endings = nodeIds.filter((id) => STORY.nodes[id].ending);
console.log(`Berkas: ${path.relative(process.cwd(), file)}`);
console.log(`Node: ${nodeIds.length} · terjangkau: ${seen.size} · akhiran: ${endings.length} · petunjuk: ${Object.keys(CLUES).length}`);

if (!problems.length) {
  console.log("Hasil: OK, tidak ada masalah.");
} else {
  console.log(`Hasil: ${problems.length} masalah.`);
  for (const problem of problems) console.log(`- ${problem}`);
}
if (warnings.length) {
  console.log(`Peringatan (${warnings.length}):`);
  for (const warning of warnings) console.log(`- ${warning}`);
}
process.exit(problems.length ? 1 : 0);

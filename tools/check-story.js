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
vm.runInContext(source + "\n;globalThis.__STORY = STORY;\nglobalThis.__CLUES = CLUES;", context, {
  filename: file
});

const STORY = context.__STORY;
const CLUES = context.__CLUES;

const problems = [];
const warnings = [];
const add = (kind, message) => problems.push(`${kind}: ${message}`);
const list = (value) => (value == null ? [] : [].concat(value));

const nodeIds = Object.keys(STORY.nodes);
const start = STORY.start;
const endings = nodeIds.filter((id) => STORY.nodes[id].ending);

/* 1. node awal */
if (!start || !STORY.nodes[start]) {
  add("node-awal", `STORY.start = ${JSON.stringify(start)} tidak ada di nodes`);
}

/* 2. semua node terjangkau secara struktural */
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

/* batas Wibawa harus sama dengan MAX_WIBAWA di js/app.js */
const MAX_WIBAWA = 5;
const ENDING_KINDS = ["baik", "buruk", "campuran"];

/* batas bitmask: 1 << i aman untuk 31 petunjuk (i = 0..30) */
const clueCount = Object.keys(CLUES).length;
if (clueCount > 31) {
  add("petunjuk-terlalu-banyak", `ada ${clueCount} petunjuk; bitmask hanya aman sampai 31 petunjuk`);
} else if (clueCount >= 26) {
  warnings.push(`ada ${clueCount} petunjuk, mendekati batas bitmask 31; pemeriksa syarat akan meleset bila jumlahnya lewat 31`);
}

/* bit untuk himpunan petunjuk */
const bitOf = {};
Object.keys(CLUES).forEach((id, i) => {
  bitOf[id] = 1 << i;
});
const clueMask = (value) => list(value).reduce((mask, id) => mask | (bitOf[id] || 0), 0);

/* 3-4b. validasi per node */
for (const id of nodeIds) {
  const node = STORY.nodes[id];

  if (typeof node.title !== "string" || !node.title.trim()) {
    add("judul-kosong", `node "${id}": title harus kalimat yang tidak kosong`);
  }
  if (!Array.isArray(node.text)) {
    add("teks-tidak-valid", `node "${id}": text harus berupa array`);
  } else {
    node.text.forEach((paragraph, i) => {
      if (typeof paragraph !== "string" || !paragraph.trim()) {
        add("teks-kosong", `node "${id}": text ke-${i + 1} harus kalimat yang tidak kosong`);
      }
    });
  }

  if (node.ending) {
    const kind = node.ending.kind;
    if (!ENDING_KINDS.includes(kind)) {
      add("akhiran-jenis-tidak-valid", `node "${id}": ending.kind ${JSON.stringify(kind)} harus salah satu dari ${ENDING_KINDS.map((k) => `"${k}"`).join(", ")}`);
    }
    if (typeof node.ending.hint !== "string" || !node.ending.hint.trim()) {
      add("akhiran-petunjuk-kosong", `node akhiran "${id}": ending.hint harus kalimat yang tidak kosong`);
    }
  }

  (node.choices || []).forEach((choice, i) => {
    const label = `node "${id}" pilihan ke-${i + 1} (${JSON.stringify(choice.label)})`;
    if (!choice.to && !choice.action) add("pilihan-buntu", `${label} tidak punya "to" atau "action"`);
    if (choice.to && !STORY.nodes[choice.to]) add("target-hilang", `${label} menuju "${choice.to}" yang tidak ada`);

    for (const field of ["clue", "require", "hideIf"]) {
      for (const clue of list(choice[field])) {
        if (!CLUES[clue]) {
          add("petunjuk-tidak-valid", `node "${id}" pilihan ke-${i + 1}: ${field} "${clue}" tidak ada di CLUES`);
        }
      }
    }

    if (choice.minWibawa !== undefined && (!Number.isInteger(choice.minWibawa) || choice.minWibawa < 1)) {
      add("wibawa-tidak-valid", `node "${id}" pilihan ke-${i + 1}: minWibawa ${JSON.stringify(choice.minWibawa)} harus bilangan bulat minimal 1`);
    }
    if (choice.maxWibawa !== undefined && (!Number.isInteger(choice.maxWibawa) || choice.maxWibawa < 0 || choice.maxWibawa >= MAX_WIBAWA)) {
      add("wibawa-tidak-valid", `node "${id}" pilihan ke-${i + 1}: maxWibawa ${JSON.stringify(choice.maxWibawa)} harus bilangan bulat 0 sampai ${MAX_WIBAWA - 1}`);
    }
  });

  if (node.ending && (node.choices || []).length) {
    add("akhiran-berpilihan", `node akhiran "${id}" masih punya pilihan`);
  }
  if (!node.ending && !(node.choices || []).length) {
    add("tanpa-pilihan", `node "${id}" bukan akhiran, tetapi tanpa pilihan`);
  }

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

/* 5. pilihan bersyarat harus bisa benar-benar terbuka */
const WIBAWA_VALUES = MAX_WIBAWA + 1;

function canTake(choice, mask, wibawa) {
  if (list(choice.require).some((id) => !(mask & bitOf[id]))) return false;
  if (choice.hideIf && (mask & bitOf[choice.hideIf])) return false;
  if (typeof choice.minWibawa === "number" && wibawa < choice.minWibawa) return false;
  if (typeof choice.maxWibawa === "number" && wibawa > choice.maxWibawa) return false;
  return true;
}

const nextWibawa = (choice, wibawa) => {
  const delta = typeof choice.wibawa === "number" ? choice.wibawa : 0;
  return Math.max(0, Math.min(MAX_WIBAWA, wibawa + delta));
};

const reached = new Map();
const stateQueue = [];
function mark(id, key) {
  if (!reached.has(id)) reached.set(id, new Set());
  const states = reached.get(id);
  if (states.has(key)) return false;
  states.add(key);
  return true;
}

if (start && STORY.nodes[start]) {
  mark(start, 0);
  stateQueue.push([start, 0, 0]);
}
while (stateQueue.length) {
  const [id, mask, wibawa] = stateQueue.shift();
  for (const choice of STORY.nodes[id].choices || []) {
    if (!choice.to || !STORY.nodes[choice.to] || !canTake(choice, mask, wibawa)) continue;
    const nextMask = mask | clueMask(choice.clue);
    const nextW = nextWibawa(choice, wibawa);
    const key = nextMask * WIBAWA_VALUES + nextW;
    if (mark(choice.to, key)) stateQueue.push([choice.to, nextMask, nextW]);
  }
}

/* 5c. semua akhiran bisa dicapai dari node awal lewat pilihan yang bisa diambil */
for (const id of endings) {
  if (seen.has(id) && !reached.has(id)) {
    add("akhiran-tak-tercapai", `node akhiran "${id}" tidak bisa dicapai dari "${start}" lewat pilihan yang bisa diambil`);
  }
}

for (const id of nodeIds) {
  const states = reached.get(id);
  if (!states) continue;
  (STORY.nodes[id].choices || []).forEach((choice, i) => {
    const need = clueMask(choice.require);
    const hasMin = typeof choice.minWibawa === "number";
    const hasMax = typeof choice.maxWibawa === "number";
    if (!need && !hasMin && !hasMax) return;

    const minW = hasMin ? choice.minWibawa : 0;
    const maxW = hasMax ? choice.maxWibawa : MAX_WIBAWA;
    const stateList = Array.from(states).map((key) => ({
      mask: Math.floor(key / WIBAWA_VALUES),
      wibawa: key % WIBAWA_VALUES
    }));

    const clueOk = !need || stateList.some((s) => (s.mask & need) === need);
    const minOk = !hasMin || stateList.some((s) => s.wibawa >= minW);
    const maxOk = !hasMax || stateList.some((s) => s.wibawa <= maxW);
    const allOk = stateList.some((s) => (s.mask & need) === need && s.wibawa >= minW && s.wibawa <= maxW);
    if (allOk) return;

    const clueText = list(choice.require).map((c) => `"${c}"`).join(", ");
    if (!clueOk) {
      add("syarat-tak-terpenuhi", `node "${id}" pilihan ke-${i + 1}: petunjuk ${clueText} tidak bisa didapat sebelum node ini`);
    }
    if (!minOk) {
      add("wibawa-tak-terpenuhi", `node "${id}" pilihan ke-${i + 1}: Wibawa minimal ${minW} tidak bisa dicapai sebelum node ini (maksimal ${MAX_WIBAWA})`);
    }
    if (!maxOk) {
      add("wibawa-tak-terpenuhi", `node "${id}" pilihan ke-${i + 1}: Wibawa maksimal ${maxW} tidak pernah tercapai sebelum node ini (minimal ${Math.min(...stateList.map((s) => s.wibawa))})`);
    }
    if (clueOk && minOk && maxOk && !allOk) {
      add("syarat-tak-terpenuhi", `node "${id}" pilihan ke-${i + 1}: petunjuk ${clueText} dan syarat Wibawa ${minW}–${maxW} masing-masing bisa didapat, tetapi tidak bersama-sama sebelum node ini`);
    }
  });
}

/* 5b. dua pilihan berlabel sama tidak boleh bisa tampil bersamaan */
for (const id of nodeIds) {
  const states = reached.get(id);
  const choices = STORY.nodes[id].choices || [];
  if (!states || choices.length < 2) continue;

  const stateList = Array.from(states).map((key) => ({
    mask: Math.floor(key / WIBAWA_VALUES),
    wibawa: key % WIBAWA_VALUES
  }));

  const groups = new Map();
  choices.forEach((choice, i) => {
    const labelKey = String(choice.label ?? "").trim().toLowerCase();
    if (!labelKey) return;
    if (!groups.has(labelKey)) groups.set(labelKey, []);
    groups.get(labelKey).push({ choice, i });
  });

  for (const group of groups.values()) {
    for (let a = 0; a < group.length; a++) {
      for (let b = a + 1; b < group.length; b++) {
        const first = group[a];
        const second = group[b];
        const bothVisible = stateList.some((s) =>
          canTake(first.choice, s.mask, s.wibawa) && canTake(second.choice, s.mask, s.wibawa)
        );
        if (bothVisible) {
          add("label-kembar", `node "${id}": pilihan ke-${first.i + 1} dan ke-${second.i + 1} berlabel sama (${JSON.stringify(first.choice.label)}) dan bisa tampil bersamaan`);
        }
      }
    }
  }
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
console.log(`Berkas: ${path.relative(process.cwd(), file)}`);
console.log(`Node: ${nodeIds.length} · terjangkau: ${seen.size} · akhiran: ${endings.length} · petunjuk: ${clueCount}`);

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

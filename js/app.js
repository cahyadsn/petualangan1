/* ==========================================================
   Kanjeng Kyai Joko Piturun — mesin cerita
   Isi cerita ada di story.js (STORY, CLUES).
   ========================================================== */

const SAVE_KEY = "jkp_save_v1";
const ENDING_KEY = "jkp_endings_v1";
const TRAIL_KEY = "jkp_trail_v1";
const MAX_WIBAWA = 5;
const MAX_TRAIL = 50;
const CLUE_IDS = new Set(Object.keys(CLUES));
const ENDINGS = Object.entries(STORY.nodes).filter(([, node]) => node.ending);
const ENDING_IDS = new Set(ENDINGS.map(([id]) => id));

const WIBAWA_NOTES = [
  "Belum ada yang menaruh hormat padamu.",
  "Seorang abdi mulai mendengarkanmu.",
  "Beberapa orang di kraton menyebut namamu.",
  "Para abdi berhenti bicara bila kau lewat.",
  "Penjaga gerbang membungkuk lebih dalam.",
  "Bahkan para bangsawan menimbang kata-katamu."
];

const dom = {
  titleScreen: document.getElementById("screen-title"),
  gameScreen: document.getElementById("screen-game"),
  chapter: document.getElementById("chapter"),
  sceneTitle: document.getElementById("scene-title"),
  sceneText: document.getElementById("scene-text"),
  choices: document.getElementById("choices"),
  meter: document.getElementById("wibawa-meter"),
  wibawaNote: document.getElementById("wibawa-note"),
  clueList: document.getElementById("clue-list"),
  clueCount: document.getElementById("clue-count"),
  continueBtn: document.getElementById("btn-continue"),
  modal: document.getElementById("modal"),
  modalClose: document.getElementById("modal-close"),
  modalSub: document.getElementById("modal-sub"),
  endingList: document.getElementById("ending-list"),
  codeModal: document.getElementById("code-modal"),
  codeClose: document.getElementById("code-close"),
  codeField: document.getElementById("code-field"),
  codeStatus: document.getElementById("code-status"),
  summaryModal: document.getElementById("summary-modal"),
  summaryClose: document.getElementById("summary-close"),
  summarySub: document.getElementById("summary-sub"),
  summaryBody: document.getElementById("summary-body"),
  summaryStatus: document.getElementById("summary-status")
};

/* ---------------- penyimpanan ---------------- */

// Cadangan di memori: localStorage bisa diblokir di mode privat.
const memoryStore = new Map();

function readJson(key, fallback) {
  let raw = null;
  try {
    raw = localStorage.getItem(key);
  } catch (error) {
    raw = null;
  }
  if (raw === null) raw = memoryStore.get(key) ?? null;
  if (raw === null) return fallback;

  try {
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function writeJson(key, value) {
  const raw = JSON.stringify(value);
  memoryStore.set(key, raw);
  try {
    localStorage.setItem(key, raw);
  } catch (error) {
    /* penyimpanan penuh atau diblokir: cerita tetap berjalan */
  }
}

function removeJson(key) {
  memoryStore.delete(key);
  try {
    localStorage.removeItem(key);
  } catch (error) {
    /* penyimpanan diblokir: cadangan memori sudah dihapus */
  }
}

/* ---------------- keadaan permainan ---------------- */

let state = newState();

// Potret keadaan tiap langkah dan pilihan pentingnya, untuk kembali ke titik cabang
// dari layar akhiran dan untuk ringkasan perjalanan.
let trail = [];

// Bukti sebelum pilihan terakhir, untuk menandai pilihan yang baru terbuka.
let previousClues = null;

function newState() {
  return { nodeId: STORY.start, wibawa: 0, clues: [] };
}

function hasClue(id) {
  return state.clues.includes(id);
}

function meetsRequirement(requirement) {
  return requirement ? [].concat(requirement).every(hasClue) : true;
}

function clampWibawa(value) {
  return Math.max(0, Math.min(MAX_WIBAWA, value));
}

// Simpanan hanya berguna bila node tujuannya ada dan bukan akhiran.
function savedNode(saved) {
  if (!saved || typeof saved.nodeId !== "string" || !Object.hasOwn(STORY.nodes, saved.nodeId)) return null;
  const node = STORY.nodes[saved.nodeId];
  return node && !node.ending ? node : null;
}

function hasSave() {
  return Boolean(savedNode(readJson(SAVE_KEY, null)));
}

/* ---------------- koleksi akhiran ---------------- */

// Buang id yang tidak dikenal atau kembar, supaya data lama tetap aman dipakai.
function validIds(list, allowed) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((id) => typeof id === "string" && allowed.has(id)))];
}

function unlockedEndings() {
  return validIds(readJson(ENDING_KEY, []), ENDING_IDS);
}

function unlockEnding(id) {
  const found = unlockedEndings();
  if (found.includes(id)) return;
  found.push(id);
  writeJson(ENDING_KEY, found);
}

/* ---------------- kode simpan ---------------- */

const SAVE_CODE_PREFIX = "JKP1-";

function normalizedSave(saved) {
  if (!savedNode(saved)) return null;
  return {
    nodeId: saved.nodeId,
    wibawa: clampWibawa(Number.isInteger(saved.wibawa) ? saved.wibawa : 0),
    clues: validIds(saved.clues, CLUE_IDS)
  };
}

function makeSaveCode() {
  const payload = {
    v: 1,
    save: normalizedSave(readJson(SAVE_KEY, null)),
    endings: unlockedEndings()
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return SAVE_CODE_PREFIX + btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function parseSaveCode(input) {
  const code = String(input ?? "").replace(/\s+/g, "");
  if (!code.startsWith(SAVE_CODE_PREFIX)) {
    throw new Error(`Kode tidak dikenali. Pastikan kode diawali ${SAVE_CODE_PREFIX}.`);
  }

  let payload;
  try {
    const base64 = code.slice(SAVE_CODE_PREFIX.length).replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch (error) {
    throw new Error("Kode tidak valid atau rusak.");
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload) || payload.v !== 1) {
    throw new Error("Kode tidak valid atau versinya tidak didukung.");
  }
  if (!Array.isArray(payload.endings)) {
    throw new Error("Kode tidak berisi koleksi akhiran yang sah.");
  }

  let save = null;
  if (payload.save != null) {
    save = normalizedSave(payload.save);
    if (!save) throw new Error("Simpanan cerita di dalam kode tidak sah.");
  }
  return { save, endings: validIds(payload.endings, ENDING_IDS) };
}

/* ---------------- riwayat langkah ---------------- */

// `choice` berisi label pilihan penting dari langkah ini, atau "" bila tidak ada.
function trailStep(saved = state) {
  return {
    nodeId: saved.nodeId,
    wibawa: saved.wibawa,
    clues: [...saved.clues],
    choice: ""
  };
}

function normalizedTrail(steps) {
  if (!Array.isArray(steps)) return [];
  return steps
    .map((step) => {
      const saved = normalizedSave(step);
      if (!saved) return null;
      // Riwayat lama menyimpan `important`; label hanya dipakai bila pilihan itu penting.
      const choice = step.important !== false && typeof step.choice === "string" ? step.choice : "";
      return { ...saved, choice };
    })
    .filter(Boolean);
}

// Pakai riwayat lama hanya bila ujungnya cocok dengan simpanan yang dimuat.
function restoredTrail(saved) {
  const list = normalizedTrail(readJson(TRAIL_KEY, []));
  const last = list[list.length - 1];
  return last && JSON.stringify(normalizedSave(last)) === JSON.stringify(saved) ? list : [trailStep(saved)];
}

function setTrail(steps) {
  trail = steps.slice(-MAX_TRAIL);
  writeJson(TRAIL_KEY, trail);
}

function recordStep() {
  setTrail([...trail, trailStep()]);
}

function returnToStep(index) {
  const restored = normalizedSave(trail[index]);
  if (!restored) return;
  const steps = trail.slice(0, index + 1);
  steps[index] = { ...steps[index], choice: "" };
  setTrail(steps);
  state = restored;
  previousClues = null;
  renderNode(state.nodeId, { record: false });
  dom.sceneTitle.focus({ preventScroll: true });
}

/* ---------------- tampilan ---------------- */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showScreen(name) {
  dom.titleScreen.classList.toggle("is-active", name === "title");
  dom.gameScreen.classList.toggle("is-active", name === "game");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function addChoice({ index, label, hint, danger, isNew, lock, onClick }) {
  const button = el("button", "choice");
  button.type = "button";
  const lockReasons = lock || [];
  if (danger) button.classList.add("is-danger");
  if (lockReasons.length) {
    button.classList.add("is-locked");
    button.disabled = true;
  }

  const body = el("span", "choice-text", label);
  if (isNew) body.append(el("span", "choice-new", "Petunjuk baru"));
  if (hint) body.append(el("span", "choice-hint", hint));
  if (lockReasons.length) {
    const lockBox = el("span", "choice-lock");
    lockReasons.forEach((reason, i) => {
      if (i) lockBox.append(" · ");
      lockBox.append(el("span", "choice-lock-item", reason));
    });
    body.append(lockBox);
  }

  button.append(el("span", "choice-index", index), body);
  if (!lockReasons.length) button.addEventListener("click", onClick);
  dom.choices.append(button);
}

// Pilihan yang tadinya tertutup, lalu terbuka oleh bukti yang baru dikumpulkan.
function newlyOpened(choice) {
  if (!previousClues || !choice.require) return false;
  return [].concat(choice.require).some((id) => !previousClues.has(id));
}

// Pilihan dengan `hideIf` hilang sama sekali setelah bukti tertentu didapat.
function isChoiceHidden(choice) {
  return Boolean(choice.hideIf && hasClue(choice.hideIf));
}

// Alasan pilihan masih terkunci, atau daftar kosong bila bisa diambil.
function choiceLock(choice) {
  const reasons = [];
  if (!meetsRequirement(choice.require)) {
    const missing = [].concat(choice.require).filter((id) => !hasClue(id)).length;
    reasons.push(`Butuh ${missing} bukti lagi`);
  }
  if (typeof choice.minWibawa === "number" && state.wibawa < choice.minWibawa) {
    reasons.push(`Butuh Wibawa ${choice.minWibawa - state.wibawa} lagi`);
  }
  if (typeof choice.maxWibawa === "number" && state.wibawa > choice.maxWibawa) {
    reasons.push(`Wibawa harus paling tinggi ${choice.maxWibawa}`);
  }
  return reasons;
}

function renderNode(nodeId, { record = true } = {}) {
  const node = STORY.nodes[nodeId];
  if (!node) return;

  state.nodeId = nodeId;
  if (node.ending) {
    unlockEnding(nodeId);
    setTrail(trail);
  } else if (record) {
    recordStep();
  }

  dom.chapter.textContent = node.chapter || "";
  dom.sceneTitle.textContent = node.title || "";

  const content = node.text.map((paragraph) => el("p", null, paragraph));
  if (node.ending) {
    if (Array.isArray(node.textByWibawa)) {
      node.textByWibawa
        .filter((entry) => state.wibawa >= entry.min)
        .forEach((entry) => content.push(el("p", "ending-extra", entry.text)));
    }
    content.unshift(el("span", `ending-badge kind-${node.ending.kind}`, `Akhir · ${node.ending.kind}`));
  }
  dom.sceneText.replaceChildren(...content);

  renderChoices(node);
  previousClues = null;
  renderPanel();

  // Akhiran tidak disimpan: setelah tamat, cerita harus mulai dari awal.
  if (node.ending) removeJson(SAVE_KEY);
  else writeJson(SAVE_KEY, state);

  showScreen("game");
}

function renderChoices(node) {
  dom.choices.replaceChildren();

  if (node.ending) {
    dom.choices.append(el(
      "p",
      "ending-stats",
      `Wibawa: ${state.wibawa} dari ${MAX_WIBAWA} · Bukti dikumpulkan: ${state.clues.length} dari ${Object.keys(CLUES).length}`
    ));
    addChoice({ index: "→", label: "Mulai lagi dari awal", onClick: restart });
    addChoice({ index: "→", label: "Lihat koleksi akhiran", onClick: openEndings });
    addChoice({ index: "→", label: "Ringkasan perjalanan", onClick: openJourneySummary });
    addChoice({ index: "→", label: "Kode simpan", onClick: openSaveCode });

    if (trail.length) {
      dom.choices.append(
        el("p", "branch-heading", "Kembali ke titik cabang"),
        el("p", "branch-note", "Pilih langkah yang pernah kau lalui untuk mencoba pilihan lain.")
      );
      trail.forEach((step, index) => {
        const stepNode = STORY.nodes[step.nodeId];
        addChoice({
          index: "↩",
          label: stepNode.title,
          hint: `Langkah ${index + 1} · ${stepNode.chapter} · Wibawa ${step.wibawa} · ${step.clues.length} bukti`,
          onClick: () => returnToStep(index)
        });
      });
    }
    return;
  }

  const candidates = (node.choices || []).filter((choice) => !isChoiceHidden(choice));
  const choices = [];
  const locked = [];
  candidates.forEach((choice) => {
    const reasons = choiceLock(choice);
    if (reasons.length) locked.push({ choice, reasons });
    else choices.push(choice);
  });
  const list = choices.length ? choices : fallbackChoices();

  list.forEach((choice, i) => {
    addChoice({
      index: `${String.fromCharCode(65 + i)}.`,
      label: choice.label,
      hint: choice.hint,
      danger: choice.danger,
      isNew: newlyOpened(choice),
      onClick: () => pick(choice, list.length > 1)
    });
  });

  locked.forEach(({ choice, reasons }) => {
    addChoice({
      index: "•",
      label: choice.label,
      hint: choice.hint,
      danger: choice.danger,
      lock: reasons
    });
  });
}

// Cadangan bila semua pilihan tersaring hilang: pemain tidak boleh buntu.
function fallbackChoices() {
  const list = [];
  const home = STORY.nodes[STORY.start];
  if (home && !home.ending) {
    list.push({ label: "Kembali ke awal cerita dan mulai lagi", to: STORY.start });
  }
  list.push({ label: "Mulai cerita dari awal", action: "restart" });
  return list;
}

// Petunjuk yang membuka pilihan: id-nya disebut di `require` salah satu pilihan.
// `hideIf` hanya menutup pilihan, jadi tidak dihitung sebagai pembuka.
const CLUES_THAT_OPEN = new Set(
  Object.values(STORY.nodes).flatMap((node) =>
    (node.choices || []).flatMap((choice) => [].concat(choice.require || []))
  )
);

function renderPanel() {
  const pips = [];
  for (let i = 0; i < MAX_WIBAWA; i++) {
    const pip = el("span", "wibawa-pip");
    if (i < state.wibawa) pip.classList.add("is-on");
    pips.push(pip);
  }
  dom.meter.replaceChildren(...pips);
  dom.wibawaNote.textContent = WIBAWA_NOTES[Math.min(state.wibawa, MAX_WIBAWA)];

  dom.clueCount.textContent = String(state.clues.length);

  if (!state.clues.length) {
    dom.clueList.replaceChildren(el("li", "clue-empty", "Belum ada petunjuk. Periksa sekelilingmu."));
    return;
  }

  const items = state.clues
    .filter((id) => CLUES[id])
    .map((id) => {
      const item = el("li", "clue");
      const name = el("span", "clue-name", CLUES[id].name);
      if (!CLUES_THAT_OPEN.has(id)) name.append(el("span", "clue-tag", "Belum membuka pilihan"));
      item.append(name, el("span", "clue-desc", CLUES[id].desc));
      return item;
    });
  dom.clueList.replaceChildren(...items);
}

/* ---------------- aksi pemain ---------------- */

function pick(choice, important = false) {
  if (choice.action === "restart") {
    restart();
    return;
  }

  // Catat label pilihan penting di langkah sekarang, untuk ringkasan perjalanan.
  // renderNode di bawah yang menyimpan riwayat ke penyimpanan.
  const step = trail[trail.length - 1];
  if (step && step.nodeId === state.nodeId) step.choice = important ? choice.label : "";

  // Diambil sebelum bukti baru masuk, supaya pilihan baru bisa dikenali.
  previousClues = choice.to ? new Set(state.clues) : null;

  if (choice.clue) {
    [].concat(choice.clue).forEach((id) => {
      if (CLUES[id] && !hasClue(id)) state.clues.push(id);
    });
  }
  if (typeof choice.wibawa === "number") {
    state.wibawa = clampWibawa(state.wibawa + choice.wibawa);
  }
  if (choice.to) {
    renderNode(choice.to);
    // Fokus pindah ke judul adegan, supaya pengguna keyboard tidak mulai dari atas.
    dom.sceneTitle.focus({ preventScroll: true });
  }
}

function startGame() {
  state = newState();
  previousClues = null;
  setTrail([trailStep()]);
  // renderNode yang menyimpan keadaan; simpan sekali saja.
  renderNode(STORY.start, { record: false });
}

function continueGame() {
  const saved = normalizedSave(readJson(SAVE_KEY, null));
  if (!saved) {
    startGame();
    return;
  }

  previousClues = null;
  state = saved;
  setTrail(restoredTrail(saved));
  renderNode(state.nodeId, { record: false });
}

function restart() {
  if (!window.confirm("Mulai cerita dari awal? Bukti, wibawa, dan riwayat langkah akan hilang.")) return;
  startGame();
}

function goTitle() {
  refreshTitle();
  showScreen("title");
}

function refreshTitle() {
  dom.continueBtn.hidden = !hasSave();
}

// Tombol yang membuka modal, supaya fokus bisa dikembalikan ke sana.
let modalOpener = null;
let activeModal = null;

const FOCUSABLE = [
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])"
].join(", ");

function openEndings() {
  const unlocked = unlockedEndings();

  dom.modalSub.textContent = `${unlocked.length} dari ${ENDINGS.length} akhiran ditemukan.`;

  const items = ENDINGS.map(([id, node]) => {
    const found = unlocked.includes(id);
    const item = el("li", "ending-item");
    if (!found) item.classList.add("is-locked");

    const name = el("span", "ending-name", node.title);
    name.append(el("span", "tag", node.ending.kind));

    item.append(
      name,
      el("span", "ending-note", found ? node.text[node.text.length - 1] : "Belum ditemukan")
    );
    if (!found && node.ending.hint) item.append(el("span", "ending-hint", `Petunjuk: ${node.ending.hint}`));
    return item;
  });
  dom.endingList.replaceChildren(...items);

  openModal(dom.modal);
  dom.modalClose.focus();
}

// Satu sumber data untuk tampilan modal dan teks yang disalin.
function journeyData() {
  const ending = STORY.nodes[state.nodeId];
  const endingLabel = `${ending.title} (${ending.ending.kind})`;
  const chapters = [];
  const choices = [];
  const seenChapters = new Set();

  trail.forEach((step) => {
    const node = STORY.nodes[step.nodeId];
    if (node && node.chapter && !seenChapters.has(node.chapter)) {
      seenChapters.add(node.chapter);
      chapters.push(node.chapter);
    }
    if (step.choice) choices.push(step.choice);
  });

  const clues = state.clues.filter((id) => CLUES[id]).map((id) => CLUES[id].name);

  return {
    title: `Ringkasan Perjalanan — ${endingLabel}`,
    endingLabel,
    sections: [
      { heading: "Bab", items: chapters, empty: "Tidak ada bab." },
      { heading: "Pilihan penting", items: choices, empty: "Tidak ada pilihan penting." },
      { heading: "Wibawa", text: `${state.wibawa} dari ${MAX_WIBAWA}` },
      { heading: `Bukti (${clues.length} dari ${CLUE_IDS.size})`, items: clues, empty: "Tidak ada bukti." }
    ]
  };
}

function journeySummaryText() {
  const { title, sections } = journeyData();
  const lines = [title];

  sections.forEach((section) => {
    lines.push("");
    if (section.text) {
      lines.push(`${section.heading}: ${section.text}`);
      return;
    }
    lines.push(`${section.heading}:`);
    const items = section.items.length ? section.items : [section.empty];
    items.forEach((item) => lines.push(`- ${item}`));
  });

  return lines.join("\n");
}

function openJourneySummary() {
  const { endingLabel, sections } = journeyData();
  dom.summarySub.textContent = `Akhir: ${endingLabel}`;

  const body = [];
  sections.forEach((section) => {
    body.push(el("h3", "summary-heading", section.heading));
    if (section.text) {
      body.push(el("p", "summary-value", section.text));
      return;
    }
    if (!section.items.length) {
      body.push(el("p", "summary-empty", section.empty));
      return;
    }
    const list = el("ul", "summary-list");
    section.items.forEach((item) => list.append(el("li", null, item)));
    body.push(list);
  });

  dom.summaryBody.replaceChildren(...body);
  setStatus(dom.summaryStatus, "");
  openModal(dom.summaryModal);
  dom.summaryClose.focus();
}

async function copyJourneySummary() {
  const copied = await copyText(journeySummaryText());
  setStatus(dom.summaryStatus, copied ? "Ringkasan disalin." : "Ringkasan tidak bisa disalin otomatis.", !copied);
}

function openModal(modal) {
  modalOpener = document.activeElement;
  activeModal = modal;
  modal.hidden = false;
}

function closeModal() {
  if (!activeModal || activeModal.hidden) return;
  activeModal.hidden = true;
  activeModal = null;

  const target = modalOpener && modalOpener.isConnected ? modalOpener : null;
  modalOpener = null;
  if (target) target.focus();
}

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
}

function openSaveCode() {
  dom.codeField.value = makeSaveCode();
  setStatus(dom.codeStatus, "");
  openModal(dom.codeModal);
  dom.codeField.focus();
  dom.codeField.select();
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      /* coba cara lama */
    }
  }

  const area = el("textarea");
  area.value = text;
  area.readOnly = true;
  area.style.cssText = "position:fixed;left:-9999px;top:0";
  document.body.append(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (error) {
    copied = false;
  }
  area.remove();
  return copied;
}

async function copySaveCode() {
  const value = dom.codeField.value.trim();
  if (!value) {
    setStatus(dom.codeStatus, "Belum ada kode untuk disalin.", true);
    return;
  }

  const copied = await copyText(value);
  if (!copied) {
    dom.codeField.focus();
    dom.codeField.select();
  }
  setStatus(dom.codeStatus, copied ? "Kode disalin." : "Kode tidak bisa disalin otomatis. Pilih kode lalu salin manual.", !copied);
}

function loadSaveCode() {
  let imported;
  try {
    imported = parseSaveCode(dom.codeField.value);
  } catch (error) {
    setStatus(dom.codeStatus, error.message || "Kode tidak valid.", true);
    dom.codeField.focus();
    return;
  }

  if ((hasSave() || unlockedEndings().length > 0) && !window.confirm("Muat kode ini? Simpanan cerita, riwayat langkah, dan koleksi akhiran di peramban ini akan diganti.")) return;

  if (imported.save) {
    writeJson(SAVE_KEY, imported.save);
    setTrail([imported.save]);
  } else {
    removeJson(SAVE_KEY);
    removeJson(TRAIL_KEY);
    trail = [];
  }
  writeJson(ENDING_KEY, imported.endings);

  refreshTitle();
  showScreen("title");
  modalOpener = imported.save ? dom.continueBtn : document.getElementById("btn-start");
  setStatus(
    dom.codeStatus,
    imported.save
      ? "Kode dimuat. Tutup jendela ini, lalu pilih Lanjutkan Cerita."
      : "Kode dimuat. Koleksi akhiran sudah diperbarui."
  );
}

// Tab dan Shift+Tab berputar di dalam modal selama modal terbuka.
function trapFocus(event) {
  if (!activeModal) return;
  const items = Array.from(activeModal.querySelectorAll(FOCUSABLE));
  if (!items.length) return;

  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const inside = activeModal.contains(active);

  if (event.shiftKey && (!inside || active === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (!inside || active === last)) {
    event.preventDefault();
    first.focus();
  }
}

/* ---------------- mulai ---------------- */

dom.continueBtn.addEventListener("click", continueGame);
["btn-endings", "btn-endings-top"].forEach((id) => {
  document.getElementById(id).addEventListener("click", openEndings);
});
document.getElementById("btn-restart").addEventListener("click", restart);
document.getElementById("btn-title").addEventListener("click", goTitle);
dom.sceneTitle.tabIndex = -1;
[dom.modalClose, dom.codeClose, dom.summaryClose].forEach((button) => {
  button.addEventListener("click", closeModal);
});
[dom.modal, dom.codeModal, dom.summaryModal].forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
});
document.addEventListener("keydown", (event) => {
  if (!activeModal) return;
  if (event.key === "Escape") {
    closeModal();
    return;
  }
  if (event.key === "Tab") trapFocus(event);
});

["btn-code-title", "btn-code-game"].forEach((id) => {
  document.getElementById(id).addEventListener("click", openSaveCode);
});
document.getElementById("btn-copy-code").addEventListener("click", copySaveCode);
document.getElementById("btn-load-code").addEventListener("click", loadSaveCode);
document.getElementById("btn-copy-summary").addEventListener("click", copyJourneySummary);

document.getElementById("btn-start").addEventListener("click", () => {
  if (hasSave() && !window.confirm("Mulai cerita baru? Simpanan dan riwayat langkah yang sekarang akan terhapus.")) return;
  startGame();
});

refreshTitle();
showScreen("title");

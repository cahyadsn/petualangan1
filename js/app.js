/* ==========================================================
   Kanjeng Kyai Joko Piturun — mesin cerita
   Isi cerita ada di story.js (STORY, CLUES).
   ========================================================== */

const SAVE_KEY = "jkp_save_v1";
const ENDING_KEY = "jkp_endings_v1";
const MAX_WIBAWA = 5;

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
  modalInfo: document.getElementById("modal-info"),
  modalInfoClose: document.getElementById("modal-info-close")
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
  const node = saved && STORY.nodes[saved.nodeId];
  return node && !node.ending ? node : null;
}

function hasSave() {
  return Boolean(savedNode(readJson(SAVE_KEY, null)));
}

/* ---------------- koleksi akhiran ---------------- */

function endingEntries() {
  return Object.entries(STORY.nodes).filter(([, node]) => node.ending);
}

function unlockedEndings() {
  return readJson(ENDING_KEY, []);
}

function unlockEnding(id) {
  const found = unlockedEndings();
  if (found.includes(id)) return;
  found.push(id);
  writeJson(ENDING_KEY, found);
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

function addChoice({ index, label, hint, danger, isNew, onClick }) {
  const button = el("button", "choice");
  button.type = "button";
  if (danger) button.classList.add("is-danger");

  const body = el("span", "choice-text", label);
  if (isNew) body.append(el("span", "choice-new", "Petunjuk baru"));
  if (hint) body.append(el("span", "choice-hint", hint));

  button.append(el("span", "choice-index", index), body);
  button.addEventListener("click", onClick);
  dom.choices.append(button);
}

// Pilihan yang tadinya tertutup, lalu terbuka oleh bukti yang baru dikumpulkan.
function newlyOpened(choice) {
  if (!previousClues || !choice.require) return false;
  return [].concat(choice.require).some((id) => !previousClues.has(id));
}

function isChoiceVisible(choice) {
  if (choice.hideIf && [].concat(choice.hideIf).some(hasClue)) return false;
  if (!meetsRequirement(choice.require)) return false;
  if (typeof choice.minWibawa === "number" && state.wibawa < choice.minWibawa) return false;
  if (typeof choice.maxWibawa === "number" && state.wibawa > choice.maxWibawa) return false;
  return true;
}

function renderNode(nodeId) {
  const node = STORY.nodes[nodeId];
  if (!node) return;

  state.nodeId = nodeId;
  if (node.ending) unlockEnding(nodeId);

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
    return;
  }

  const choices = (node.choices || []).filter(isChoiceVisible);
  const list = choices.length ? choices : fallbackChoices();

  list.forEach((choice, i) => {
    addChoice({
      index: `${String.fromCharCode(65 + i)}.`,
      label: choice.label,
      hint: choice.hint,
      danger: choice.danger,
      isNew: newlyOpened(choice),
      onClick: () => pick(choice)
    });
  });
}

// Cadangan bila semua pilihan tersaring hilang: pemain tidak boleh buntu.
function fallbackChoices() {
  const list = [];
  const home = STORY.nodes.m4;
  if (home && !home.ending) {
    list.push({ label: "Kembali ke halaman bangsal dan mulai lagi", to: "m4" });
  }
  list.push({ label: "Mulai cerita dari awal", action: "restart" });
  return list;
}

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
      item.append(el("span", "clue-name", CLUES[id].name), el("span", "clue-desc", CLUES[id].desc));
      return item;
    });
  dom.clueList.replaceChildren(...items);
}

/* ---------------- aksi pemain ---------------- */

function pick(choice) {
  if (choice.action === "restart") {
    restart();
    return;
  }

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
  if (choice.to) renderNode(choice.to);
}

function startGame() {
  state = newState();
  previousClues = null;
  // renderNode yang menyimpan keadaan; simpan sekali saja.
  renderNode(STORY.start);
}

function continueGame() {
  const saved = readJson(SAVE_KEY, null);
  if (!savedNode(saved)) {
    startGame();
    return;
  }

  previousClues = null;
  state = {
    nodeId: saved.nodeId,
    wibawa: clampWibawa(Number(saved.wibawa) || 0),
    clues: (Array.isArray(saved.clues) ? saved.clues : []).filter((id) => CLUES[id])
  };
  renderNode(state.nodeId);
}

function restart() {
  if (!window.confirm("Mulai cerita dari awal? Bukti dan wibawa akan hilang.")) return;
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
  const entries = endingEntries();

  dom.modalSub.textContent = `${unlocked.length} dari ${entries.length} akhiran ditemukan.`;

  const items = entries.map(([id, node]) => {
    const found = unlocked.includes(id);
    const item = el("li", "ending-item");
    if (!found) item.classList.add("is-locked");

    const name = el("span", "ending-name", node.title);
    name.append(el("span", "tag", node.ending.kind));

    // Akhiran terkunci menampilkan petunjuk samar, bukan kalimat terakhirnya.
    let note = "Belum ditemukan";
    if (found) note = node.text[node.text.length - 1];
    else if (node.endingHint) note = `Petunjuk: ${node.endingHint}`;

    item.append(name, el("span", "ending-note", note));
    return item;
  });
  dom.endingList.replaceChildren(...items);

  openModal(dom.modal, dom.modalClose);
}

function openInfo() {
  openModal(dom.modalInfo, dom.modalInfoClose);
}

function openModal(modalEl, closeBtn) {
  modalOpener = document.activeElement;
  modalEl.hidden = false;
  closeBtn.focus();
}

function closeModal(modalEl) {
  if (modalEl.hidden) return;
  modalEl.hidden = true;

  const target = modalOpener && modalOpener.isConnected ? modalOpener : null;
  modalOpener = null;
  if (target) target.focus();
}

// Tab dan Shift+Tab berputar di dalam modal yang sedang terbuka.
function trapFocus(event, modalEl) {
  const items = Array.from(modalEl.querySelectorAll(FOCUSABLE));
  if (!items.length) return;

  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const inside = modalEl.contains(active);

  if (event.shiftKey && (!inside || active === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (!inside || active === last)) {
    event.preventDefault();
    first.focus();
  }
}

/* ---------------- mulai ---------------- */

document.getElementById("btn-start").addEventListener("click", startGame);
dom.continueBtn.addEventListener("click", continueGame);
["btn-endings", "btn-endings-top"].forEach((id) => {
  document.getElementById(id).addEventListener("click", openEndings);
});
document.getElementById("btn-info-top").addEventListener("click", openInfo);
document.getElementById("btn-restart").addEventListener("click", restart);
document.getElementById("btn-title").addEventListener("click", goTitle);
dom.modalClose.addEventListener("click", () => closeModal(dom.modal));
dom.modalInfoClose.addEventListener("click", () => closeModal(dom.modalInfo));
[dom.modal, dom.modalInfo].forEach((modalEl) => {
  modalEl.addEventListener("click", (event) => {
    if (event.target === modalEl) closeModal(modalEl);
  });
});
document.addEventListener("keydown", (event) => {
  const activeModal = !dom.modal.hidden ? dom.modal : (!dom.modalInfo.hidden ? dom.modalInfo : null);
  if (!activeModal) return;
  if (event.key === "Escape") {
    closeModal(activeModal);
    return;
  }
  if (event.key === "Tab") trapFocus(event, activeModal);
});

refreshTitle();
showScreen("title");

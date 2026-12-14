"use strict";

const STATUS = {
  yes: { mark: "○", label: "書ける", score: 2 },
  partial: { mark: "△", label: "工夫が必要", score: 1 },
  no: { mark: "✗", label: "書けない", score: 0 },
};

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ○=2点 △=1点 ✗=0点 の合計が多い順に行を並べる
function exprScore(expr) {
  return LANGUAGES.reduce((sum, lang) => {
    const entry = expr.entries[lang.id];
    return sum + (entry ? STATUS[entry.status].score : 0);
  }, 0);
}

const SORTED_EXPRESSIONS = [...EXPRESSIONS].sort((a, b) => exprScore(b) - exprScore(a));

// 言語ごとの合計点 (全表現の ○=2 △=1 ✗=0 の合計)
function langScore(lang) {
  return EXPRESSIONS.reduce((sum, expr) => {
    const entry = expr.entries[lang.id];
    return sum + (entry ? STATUS[entry.status].score : 0);
  }, 0);
}

// 列の並びモード: "score" = 点数順 / "fixed" = 定義順。localStorage に保持する
let columnSortMode = localStorage.getItem("columnSortMode") || "score";

function computeLangOrder() {
  if (columnSortMode === "score") {
    // 同点は定義順を維持 (Array#sort は安定ソート)
    return [...LANGUAGES].sort((a, b) => langScore(b) - langScore(a));
  }
  return [...LANGUAGES];
}

let LANG_ORDER = computeLangOrder();

// 現在開いている詳細: { exprId, langId } or null
let openCell = null;

// highlight.js の言語名への対応。
// 文法定義がないマイナー言語は構文が近い言語で近似ハイライトにする
const HLJS_LANG = {
  typescript: "typescript",
  rust: "rust",
  go: "go",
  csharp: "csharp",
  cpp: "cpp",
  swift: "swift",
  java: "java",
  kotlin: "kotlin",
  scala: "scala",
  moonbit: "rust",     // 近似 (moonbit の文法定義は無い)
  php: "php",
  haskell: "haskell",
  fsharp: "fsharp",
  ocaml: "ocaml",
  python: "python",
  ruby: "ruby",
  c: "c",
  julia: "julia",
  elixir: "elixir",
  clojure: "clojure",
  dart: "dart",
  zig: "c",          // 近似 (zig の文法定義は CDN 配布に無い)
  idris: "haskell",    // 近似
  agda: "haskell",     // 近似
  lean: "haskell",     // 近似
};

function buildHeader() {
  const thead = document.querySelector("#matrix thead");
  const tr = document.createElement("tr");
  const th0 = document.createElement("th");
  th0.innerHTML = `表現 \\ 言語<br><span class="th-sub">○2点 △1点 ✗0点 の合計順</span>`;
  tr.appendChild(th0);
  for (const lang of LANG_ORDER) {
    const th = document.createElement("th");
    th.innerHTML =
      `${escapeHtml(lang.name)}` +
      (lang.version ? `<br><span class="lang-version">${escapeHtml(lang.version)}</span>` : "") +
      `<br><span class="lang-version">${langScore(lang)}点</span>`;
    tr.appendChild(th);
  }
  thead.appendChild(tr);
}

function buildBody() {
  const tbody = document.querySelector("#matrix tbody");
  for (const expr of SORTED_EXPRESSIONS) {
    const row = document.createElement("tr");
    row.className = "expr-row";
    row.dataset.exprId = expr.id;

    const exprCell = document.createElement("td");
    exprCell.className = "expr-cell";
    exprCell.innerHTML =
      `<span class="expr-title">${escapeHtml(expr.title)}</span>` +
      `<span class="expr-sub">${escapeHtml(expr.subtitle)}</span>`;
    row.appendChild(exprCell);

    for (const lang of LANG_ORDER) {
      const td = document.createElement("td");
      td.className = "status-cell";
      const entry = expr.entries[lang.id];
      if (entry) {
        const st = STATUS[entry.status];
        td.innerHTML = `<span class="mark ${entry.status}" title="${escapeHtml(lang.name)}: ${st.label}">${st.mark}</span>`;
        td.addEventListener("click", () => toggleDetail(expr, lang, row));
      } else {
        td.textContent = "—";
        td.style.color = "var(--muted)";
      }
      row.appendChild(td);
    }

    tbody.appendChild(row);
  }
}

function closeDetail() {
  const detailRow = document.querySelector("tr.detail-row");
  if (!detailRow) return;
  detailRow.remove();
  document.querySelectorAll("td.status-cell.active").forEach((c) => c.classList.remove("active"));
  openCell = null;
  history.replaceState(null, "", location.pathname + location.search);
}

function toggleDetail(expr, lang, row) {
  const isSame = openCell && openCell.exprId === expr.id && openCell.langId === lang.id;
  closeDetail();
  if (isSame) return;

  openCell = { exprId: expr.id, langId: lang.id };

  // クリックされたセルをハイライト
  const cellIndex = LANG_ORDER.findIndex((l) => l.id === lang.id) + 1;
  row.children[cellIndex].classList.add("active");

  row.after(createDetailRow(expr, lang));
  history.replaceState(null, "", `#${expr.id}/${lang.id}`);
}

function createDetailRow(expr, lang) {
  const entry = expr.entries[lang.id];
  const st = STATUS[entry.status];

  const tr = document.createElement("tr");
  tr.className = "detail-row";
  const td = document.createElement("td");
  td.colSpan = LANGUAGES.length + 1;

  const inner = document.createElement("div");
  inner.className = "detail-inner";

  // 表現の説明はどのセルを開いても同じ固定コンテンツ。
  // 言語別の部分と視覚的に分離し「共通の参照情報」であることを表す
  const fixed = document.createElement("div");
  fixed.className = "expr-fixed";

  const fixedTitle = document.createElement("div");
  fixedTitle.className = "expr-fixed-title";
  fixedTitle.innerHTML =
    `<span class="fixed-tag">全言語共通</span>` +
    `<span class="expr-fixed-name">${escapeHtml(expr.title)}</span>`;
  fixed.appendChild(fixedTitle);

  const desc = document.createElement("p");
  desc.className = "detail-desc";
  desc.textContent = expr.description;
  fixed.appendChild(desc);
  inner.appendChild(fixed);

  // ここから下は言語ごとに変わる可変部分。
  // 言語名とステータスはコード例のすぐ上 (カードのヘッダ) に置く
  const card = document.createElement("div");
  card.className = "lang-card single";

  const cardHeader = document.createElement("div");
  cardHeader.className = "lang-card-header";
  cardHeader.innerHTML =
    `<span class="lang-card-name">${escapeHtml(lang.name)}</span>` +
    `<span class="badge ${entry.status}">${st.mark} ${st.label}</span>`;
  card.appendChild(cardHeader);

  const note = document.createElement("p");
  note.className = "note";
  note.textContent = entry.note;
  card.appendChild(note);

  if (entry.code) {
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    const hljsLang = HLJS_LANG[lang.id];
    if (hljsLang) code.className = `language-${hljsLang}`;
    code.textContent = entry.code;
    if (window.hljs && hljsLang) {
      // textContent 設定後にハイライト。失敗しても平文のまま残るよう握り潰す
      try {
        hljs.highlightElement(code);
      } catch (e) {
        console.warn("highlight failed:", lang.id, e);
      }
    }
    pre.appendChild(code);
    card.appendChild(pre);
  }

  inner.appendChild(card);
  td.appendChild(inner);
  tr.appendChild(td);
  return tr;
}

function expandFromHash() {
  const m = location.hash.slice(1).split("/");
  if (m.length !== 2) return;
  const [exprId, langId] = m;
  const row = document.querySelector(`tr.expr-row[data-expr-id="${CSS.escape(exprId)}"]`);
  const lang = LANGUAGES.find((l) => l.id === langId);
  if (!row || !lang) return;
  if (openCell && openCell.exprId === exprId && openCell.langId === langId) return;
  const expr = EXPRESSIONS.find((e) => e.id === exprId);
  if (!expr || !expr.entries[langId]) return;
  toggleDetail(expr, lang, row);
  row.scrollIntoView({ block: "start" });
}

function initFeedbackLink() {
  const a = document.getElementById("feedback-link");
  if (SITE.feedbackUrl && SITE.feedbackUrl !== "https://github.com/") {
    a.href = SITE.feedbackUrl;
  } else {
    // リポジトリ未設定の間はリンクを無効化しておく
    a.removeAttribute("href");
    a.textContent = "GitHub Issues (リポジトリ公開後に有効化)";
    a.style.textDecoration = "none";
  }
}

function renderTable() {
  closeDetail();
  document.querySelector("#matrix thead").innerHTML = "";
  document.querySelector("#matrix tbody").innerHTML = "";
  LANG_ORDER = computeLangOrder();
  buildHeader();
  buildBody();
}

function setColumnSortMode(mode) {
  columnSortMode = mode;
  localStorage.setItem("columnSortMode", mode);
  document.querySelectorAll(".col-sort-btn").forEach((b) => {
    b.classList.toggle("selected", b.dataset.mode === mode);
  });
  const prev = openCell ? { ...openCell } : null;
  renderTable();
  if (prev) {
    const row = document.querySelector(`tr.expr-row[data-expr-id="${CSS.escape(prev.exprId)}"]`);
    const expr = EXPRESSIONS.find((e) => e.id === prev.exprId);
    const lang = LANGUAGES.find((l) => l.id === prev.langId);
    if (row && expr && lang) toggleDetail(expr, lang, row);
  }
}

function initColumnSortControl() {
  const wrap = document.createElement("div");
  wrap.className = "col-sort-control";
  const label = document.createElement("span");
  label.className = "col-sort-label";
  label.textContent = "言語列の並び:";
  wrap.appendChild(label);
  for (const [mode, text] of [["score", "点数順"], ["fixed", "定義順"]]) {
    const btn = document.createElement("button");
    btn.className = "col-sort-btn" + (mode === columnSortMode ? " selected" : "");
    btn.dataset.mode = mode;
    btn.textContent = text;
    btn.addEventListener("click", () => setColumnSortMode(mode));
    wrap.appendChild(btn);
  }
  document.querySelector(".table-wrap").before(wrap);
}

initColumnSortControl();
renderTable();
initFeedbackLink();
expandFromHash();
window.addEventListener("hashchange", expandFromHash);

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

// 言語ごとの合計点 (表示中の表現について ○=2 △=1 ✗=0 の合計)
function langScore(lang) {
  return visibleExpressions().reduce((sum, expr) => {
    const entry = expr.entries[lang.id];
    return sum + (entry ? STATUS[entry.status].score : 0);
  }, 0);
}

// 列の並びモード: "score" = 点数順 / "popularity" = 人気順 (pop 昇順)
//   "year" = 登場年順。localStorage に保持する
const COLUMN_SORT_MODES = ["score", "popularity", "year"];
let columnSortMode = localStorage.getItem("columnSortMode");
if (!COLUMN_SORT_MODES.includes(columnSortMode)) columnSortMode = "score";

function computeLangOrder() {
  // Array#sort は安定ソートなので、同点は定義順を維持する
  let list;
  if (columnSortMode === "score") {
    list = [...LANGUAGES].sort((a, b) => langScore(b) - langScore(a));
  } else if (columnSortMode === "popularity") {
    list = [...LANGUAGES].sort((a, b) => a.pop - b.pop);
  } else if (columnSortMode === "year") {
    list = [...LANGUAGES].sort((a, b) => a.year - b.year);
  } else {
    list = [...LANGUAGES];
  }
  return list.filter((l) => !hiddenLangs.has(l.id));
}

// 表示する言語のフィルタ。未指定なら全言語表示
let hiddenLangs = new Set(
  JSON.parse(localStorage.getItem("hiddenLangs") || "[]").filter((id) =>
    LANGUAGES.some((l) => l.id === id)));

// 行の絞り込み: 特定の言語が「持つ」表現だけを表示する
// rowFilterLang = 言語 id (空文字 = 全行表示)
// rowFilterStatus = "yes" (○のみ) | "partial" (○と△)
let rowFilterLang = localStorage.getItem("rowFilterLang") || "";
if (rowFilterLang && !LANGUAGES.some((l) => l.id === rowFilterLang)) rowFilterLang = "";
let rowFilterStatus = localStorage.getItem("rowFilterStatus") || "yes";
if (!["yes", "partial"].includes(rowFilterStatus)) rowFilterStatus = "yes";

function visibleExpressions() {
  if (!rowFilterLang) return SORTED_EXPRESSIONS;
  const ok = rowFilterStatus === "yes" ? ["yes"] : ["yes", "partial"];
  return SORTED_EXPRESSIONS.filter((expr) => {
    const entry = expr.entries[rowFilterLang];
    return entry && ok.includes(entry.status);
  });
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
  blood: "rust",       // 近似 (所有権+struct/enum 系の構文が近い)
  dlang: "d",
  nim: "nim",
  lyren: "haskell",   // 近似 (ML 系の構文)
};

function buildHeader() {
  const thead = document.querySelector("#matrix thead");
  const tr = document.createElement("tr");
  const th0 = document.createElement("th");
  const sortKeyLabel = {
    score: "○2点 △1点 ✗0点 の合計順",
    popularity: "人気順 (Stack Overflow 等の目安)",
    year: "登場年が古い順",
  }[columnSortMode];
  th0.innerHTML = `表現 \\ 言語<br><span class="th-sub">${sortKeyLabel}</span>`;
  tr.appendChild(th0);
  const sortKeyValue = (lang) =>
    columnSortMode === "score" ? `${langScore(lang)}点`
    : columnSortMode === "year" ? `${lang.year}年`
    : `#${lang.pop}`;
  for (const lang of LANG_ORDER) {
    const th = document.createElement("th");
    th.innerHTML =
      `${escapeHtml(lang.name)}` +
      (lang.version ? `<br><span class="lang-version">${escapeHtml(lang.version)}</span>` : "") +
      `<br><span class="lang-version">${sortKeyValue(lang)}</span>`;
    tr.appendChild(th);
  }
  thead.appendChild(tr);
}

function buildBody() {
  const tbody = document.querySelector("#matrix tbody");
  for (const expr of visibleExpressions()) {
    const row = document.createElement("tr");
    row.className = "expr-row";
    row.dataset.exprId = expr.id;

    const exprCell = document.createElement("td");
    exprCell.className = "expr-cell";
    exprCell.innerHTML =
      `<span class="expr-title">${escapeHtml(expr.title)}</span>` +
      `<span class="expr-sub">${escapeHtml(expr.subtitle)}</span>` +
      `<button class="expr-info-btn" aria-label="${escapeHtml(expr.title)} の説明" title="表現の説明">?</button>`;
    exprCell.querySelector(".expr-info-btn").addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleExprTooltipPin(expr, exprCell, ev.currentTarget);
    });
    row.appendChild(exprCell);

    for (const lang of LANG_ORDER) {
      const td = document.createElement("td");
      td.className = "status-cell";
      td.tabIndex = -1;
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

  const firstCell = tbody.querySelector("td.status-cell");
  if (firstCell) firstCell.tabIndex = 0;
}

function moveCellFocus(from, to) {
  from.tabIndex = -1;
  to.tabIndex = 0;
  to.focus();
  to.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function initMatrixKeyboard() {
  const table = document.getElementById("matrix");
  table.addEventListener("keydown", (ev) => {
    const td = ev.target.closest("td.status-cell");
    if (!td || !table.contains(td)) return;
    const row = td.closest("tr.expr-row");
    if (!row) return;

    const rows = [...table.querySelectorAll("tbody tr.expr-row")];
    const cells = [...row.children].filter((c) => c.matches("td.status-cell"));
    const ri = rows.indexOf(row);
    const ci = cells.indexOf(td);

    let target = null;
    switch (ev.key) {
      case "ArrowUp":    target = rows[ri - 1]?.children[ci + 1]; break;
      case "ArrowDown":  target = rows[ri + 1]?.children[ci + 1]; break;
      case "ArrowLeft":  target = cells[ci - 1]; break;
      case "ArrowRight": target = cells[ci + 1]; break;
      case "Home":
        target = (ev.ctrlKey || ev.metaKey) ? rows[0]?.children[1] : cells[0];
        break;
      case "End":
        target = (ev.ctrlKey || ev.metaKey)
          ? rows[rows.length - 1]?.children[cells.length]
          : cells[cells.length - 1];
        break;
      case "Enter":
      case " ":
        ev.preventDefault();
        td.click();
        return;
      case "Escape":
        closeDetail();
        return;
      default:
        return;
    }
    if (target?.matches?.("td.status-cell")) {
      ev.preventDefault();
      moveCellFocus(td, target);
    }
  });
}

function closeDetail() {
  const detailRow = document.querySelector("tr.detail-row");
  if (!detailRow) return;
  detailRow.remove();
  document.querySelectorAll("td.status-cell.active").forEach((c) => c.classList.remove("active"));
  openCell = null;
  history.replaceState(null, "", location.pathname + location.search);
  updateHeaderStick();
}

function toggleDetail(expr, lang, row) {
  const isSame = openCell && openCell.exprId === expr.id && openCell.langId === lang.id;
  closeDetail();
  if (isSame) return;

  openCell = { exprId: expr.id, langId: lang.id };

  // クリックされたセルをハイライト
  const cellIndex = LANG_ORDER.findIndex((l) => l.id === lang.id) + 1;
  row.children[cellIndex].classList.add("active");

  // 詳細セルの中身でテーブル幅が広がるレイアウトシフトを防ぐため、
  // 挿入前にテーブル/ラップの表示幅を採寸して detail-inner に固定する
  const wrap = document.querySelector(".table-wrap");
  const table = document.querySelector(".matrix");
  const detail = createDetailRow(expr, lang);
  const inner = detail.querySelector(".detail-inner");
  inner.style.width = `${Math.min(table.offsetWidth, wrap.clientWidth) - 2}px`;

  row.after(detail);
  history.replaceState(null, "", `#${expr.id}/${lang.id}`);
  updateHeaderStick();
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

  // 表現の説明は1列目ホバーのツールチップに移動したので、
  // ここには言語ごとの可変部分だけを出す
  const head = document.createElement("div");
  head.className = "lang-detail-head";
  head.innerHTML =
    `${escapeHtml(lang.name)}` +
    `<span class="badge ${entry.status}">${st.mark} ${st.label}</span>`;
  inner.appendChild(head);

  const note = document.createElement("p");
  note.className = "note";
  note.textContent = entry.note;
  inner.appendChild(note);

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
    inner.appendChild(pre);
  }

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

// ---- 表現説明ツールチップ (1列目の ? アイコンをクリックで開閉) ----
// テーブルは overflow-x: auto でクリップされるため、
// body 直下に fixed 配置した1要素を使い回す
const exprTooltip = document.createElement("div");
exprTooltip.className = "expr-tooltip";
exprTooltip.hidden = true;
document.body.appendChild(exprTooltip);

let pinnedTooltipCell = null; // ツールチップを開いているセル

function showExprTooltip(expr, btn) {
  exprTooltip.innerHTML =
    `<div class="expr-tooltip-title">${escapeHtml(expr.title)}</div>` +
    `<p>${escapeHtml(expr.description)}</p>`;
  exprTooltip.hidden = false;

  const icon = btn.getBoundingClientRect();
  const iconCenterX = icon.left + icon.width / 2;
  const margin = 8;
  const gap = 10; // トンガリ分の隙間
  const width = Math.min(480, window.innerWidth - margin * 2);
  exprTooltip.style.width = width + "px";
  // ツールチップはアイコンの真上を基点にしつつ、画面内にクランプ
  const left = Math.max(margin, Math.min(iconCenterX - width / 2, window.innerWidth - width - margin));
  exprTooltip.style.left = left + "px";
  // 基本はアイコンの上に出す。上に収まらなければ下へ (トンガリの向きも反転)
  const tipH = exprTooltip.offsetHeight;
  if (icon.top - tipH - gap >= margin) {
    exprTooltip.style.top = icon.top - tipH - gap + "px";
    exprTooltip.className = "expr-tooltip above";
  } else {
    exprTooltip.style.top = icon.bottom + gap + "px";
    exprTooltip.className = "expr-tooltip below";
  }
  // トンガリをアイコンの中心に合わせる (ツールチップ端に寄りすぎないようクランプ)
  const arrowX = Math.max(14, Math.min(iconCenterX - left, width - 14)) - 5;
  exprTooltip.style.setProperty("--arrow-x", arrowX + "px");
}

function hideExprTooltip(force = false) {
  if (!force && pinnedTooltipCell) return;
  exprTooltip.hidden = true;
  document
    .querySelectorAll(".expr-info-btn.active")
    .forEach((b) => b.classList.remove("active"));
}

function toggleExprTooltipPin(expr, cell, btn) {
  if (pinnedTooltipCell === cell) {
    pinnedTooltipCell = null;
    hideExprTooltip(true);
    return;
  }
  pinnedTooltipCell = cell;
  showExprTooltip(expr, btn);
  document
    .querySelectorAll(".expr-info-btn.active")
    .forEach((b) => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

// ツールチップ以外をクリックしたら閉じる (? アイコンは stopPropagation 済み)
document.addEventListener("click", () => {
  if (pinnedTooltipCell) {
    pinnedTooltipCell = null;
    hideExprTooltip(true);
  }
});

// スクロールしたらセルとの位置関係が崩れるので消す
document.addEventListener("scroll", () => {
  pinnedTooltipCell = null;
  hideExprTooltip(true);
}, true);

function renderTable() {
  closeDetail();
  document.querySelector("#matrix thead").innerHTML = "";
  document.querySelector("#matrix tbody").innerHTML = "";
  LANG_ORDER = computeLangOrder();
  buildHeader();
  buildBody();
  updateHeaderStick();
  updateScrollHints();
}

/* 左右どちらかに未スクロール領域があれば .scroll-frame にクラスを付け、
   CSS が端の影を出す。scrollLeft 基準なので初期状態 (左端) では右だけ出る */
function updateScrollHints() {
  const wrap = document.querySelector(".table-wrap");
  const frame = wrap && wrap.parentElement;
  if (!wrap || !frame || !frame.classList.contains("scroll-frame")) return;
  const firstCol = document.querySelector("#matrix thead th:first-child");
  if (firstCol) {
    frame.style.setProperty("--first-col-w", firstCol.offsetWidth + "px");
  }
  frame.classList.toggle("scrollable-left", wrap.scrollLeft > 1);
  frame.classList.toggle(
    "scrollable-right",
    wrap.scrollLeft + wrap.clientWidth < wrap.scrollWidth - 1
  );
}

function setColumnSortMode(mode) {
  columnSortMode = mode;
  localStorage.setItem("columnSortMode", mode);
  const select = document.querySelector(".col-sort-select");
  if (select) select.value = mode;
  updateScoreLegend();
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
  const select = document.createElement("select");
  select.className = "col-sort-select";
  for (const [mode, text] of [["score", "点数順"], ["popularity", "人気順"], ["year", "登場年順"]]) {
    const opt = document.createElement("option");
    opt.value = mode;
    opt.textContent = text;
    opt.selected = mode === columnSortMode;
    select.appendChild(opt);
  }
  select.addEventListener("change", () => setColumnSortMode(select.value));
  wrap.appendChild(select);
  document.querySelector(".hint").before(wrap);

  const legend = document.createElement("p");
  legend.className = "score-legend";
  legend.innerHTML =
    `( <span class="mark yes">○</span> 言語機能として素直に書ける = 2点 / ` +
    `<span class="mark partial">△</span> 工夫すれば近いことができる・制約付き = 1点 / ` +
    `<span class="mark no">✗</span> できない・代替手段で諦める = 0点 )`;
  const popLegend = document.createElement("p");
  popLegend.className = "popularity-legend";
  popLegend.textContent =
    "( Stack Overflow Developer Survey・GitHub Octoverse・TIOBE 等を総合したおおよその人気順。厳密なランキングではなく、各調査で上位に来る言語から順に並べた目安です )";
  wrap.after(popLegend);
  popLegend.after(legend);
  updateScoreLegend();

  initLangFilterControl();
}

// 「表示する言語」フィルタ。ソート行の下にドロップダウン式チェックリストを置く
function initLangFilterControl() {
  const row = document.createElement("div");
  row.className = "lang-filter";
  const label = document.createElement("span");
  label.className = "col-sort-label";
  label.textContent = "表示する言語:";
  row.appendChild(label);

  const btn = document.createElement("button");
  btn.className = "lang-filter-btn";
  const refreshBtnLabel = () => {
    const n = LANGUAGES.length - hiddenLangs.size;
    btn.textContent =
      n === LANGUAGES.length ? `全言語 (${n}) ▾` : `${n} 言語を表示中 ▾`;
  };
  refreshBtnLabel();
  row.appendChild(btn);

  const panel = document.createElement("div");
  panel.className = "lang-filter-panel";
  panel.hidden = true;

  const tools = document.createElement("div");
  tools.className = "lang-filter-tools";
  for (const [text, fn] of [
    ["全選択", () => hiddenLangs.clear()],
    ["全解除", () => LANGUAGES.forEach((l) => hiddenLangs.add(l.id))],
  ]) {
    const b = document.createElement("button");
    b.className = "lang-filter-tool";
    b.textContent = text;
    b.addEventListener("click", () => {
      fn();
      syncCheckboxes();
      applyLangFilter();
      refreshBtnLabel();
    });
    tools.appendChild(b);
  }
  panel.appendChild(tools);

  const list = document.createElement("div");
  list.className = "lang-filter-list";
  const checkboxes = [];
  for (const lang of LANGUAGES) {
    const item = document.createElement("label");
    item.className = "lang-filter-item";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !hiddenLangs.has(lang.id);
    cb.dataset.langId = lang.id;
    cb.addEventListener("change", () => {
      if (cb.checked) hiddenLangs.delete(lang.id);
      else hiddenLangs.add(lang.id);
      applyLangFilter();
      refreshBtnLabel();
    });
    checkboxes.push(cb);
    item.appendChild(cb);
    item.appendChild(document.createTextNode(` ${lang.name}`));
    list.appendChild(item);
  }
  panel.appendChild(list);
  row.appendChild(panel);

  const syncCheckboxes = () => {
    checkboxes.forEach((cb) => {
      cb.checked = !hiddenLangs.has(cb.dataset.langId);
    });
  };

  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    panel.hidden = !panel.hidden;
  });
  // パネル外クリックで閉じる
  document.addEventListener("click", (ev) => {
    if (!panel.hidden && !row.contains(ev.target)) panel.hidden = true;
  });

  document.querySelector(".score-legend").after(row);

  initRowFilterControl();
}

// 「行の絞り込み」。指定言語が持つ (○、または○と△) 表現だけを表示する
function initRowFilterControl() {
  const row = document.createElement("div");
  row.className = "row-filter";
  const label = document.createElement("span");
  label.className = "col-sort-label";
  label.textContent = "行の絞り込み:";
  row.appendChild(label);

  const langSelect = document.createElement("select");
  langSelect.className = "col-sort-select";
  const allOpt = document.createElement("option");
  allOpt.value = "";
  allOpt.textContent = "すべての表現を表示";
  langSelect.appendChild(allOpt);
  for (const lang of LANGUAGES) {
    const opt = document.createElement("option");
    opt.value = lang.id;
    opt.textContent = `${lang.name} が持つ機能`;
    opt.selected = lang.id === rowFilterLang;
    langSelect.appendChild(opt);
  }
  row.appendChild(langSelect);

  const statusSelect = document.createElement("select");
  statusSelect.className = "col-sort-select";
  for (const [value, text] of [["yes", "○ のみ"], ["partial", "○ と △"]]) {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = text;
    opt.selected = value === rowFilterStatus;
    statusSelect.appendChild(opt);
  }
  statusSelect.hidden = !rowFilterLang;
  row.appendChild(statusSelect);

  const count = document.createElement("span");
  count.className = "row-filter-count";
  const refreshCount = () => {
    count.textContent = rowFilterLang ? `${visibleExpressions().length} 行を表示中` : "";
    statusSelect.hidden = !rowFilterLang;
  };
  refreshCount();
  row.appendChild(count);

  langSelect.addEventListener("change", () => {
    rowFilterLang = langSelect.value;
    localStorage.setItem("rowFilterLang", rowFilterLang);
    refreshCount();
    renderTable();
  });
  statusSelect.addEventListener("change", () => {
    rowFilterStatus = statusSelect.value;
    localStorage.setItem("rowFilterStatus", rowFilterStatus);
    refreshCount();
    renderTable();
  });

  document.querySelector(".lang-filter").after(row);
}

function refreshLangFilterBtnLabel() {
  const btn = document.querySelector(".lang-filter-btn");
  if (!btn) return;
  const n = LANGUAGES.length - hiddenLangs.size;
  btn.textContent =
    n === LANGUAGES.length ? `全言語 (${n}) ▾` : `${n} 言語を表示中 ▾`;
}

function applyLangFilter() {
  localStorage.setItem("hiddenLangs", JSON.stringify([...hiddenLangs]));
  refreshLangFilterBtnLabel();
  const prev = openCell ? { ...openCell } : null;
  renderTable();
  if (prev && !hiddenLangs.has(prev.langId)) {
    const row = document.querySelector(`tr.expr-row[data-expr-id="${CSS.escape(prev.exprId)}"]`);
    const expr = EXPRESSIONS.find((e) => e.id === prev.exprId);
    const lang = LANGUAGES.find((l) => l.id === prev.langId);
    if (row && expr && lang) toggleDetail(expr, lang, row);
  }
}

function updateScoreLegend() {
  const el = document.querySelector(".score-legend");
  if (el) el.style.display = columnSortMode === "score" ? "" : "none";
  const pop = document.querySelector(".popularity-legend");
  if (pop) pop.style.display = columnSortMode === "popularity" ? "" : "none";
}

// ヘッダ行を「ページ(ビューポート)」基準で張り付かせる。
// overflow-x 祖先の中では sticky top が wrap の scrollport 基準になり
// ページ最下部で見切れるため、擬似 sticky にする。
// 対応ブラウザでは view() タイムラインのスクロール連動アニメーションで
// コンポジタ駆動にし、非対応では scroll ハンドラの translateY にフォールバック
const headerStickAnimated = CSS.supports("animation-timeline: view()");
const headerStickStyle = document.createElement("style");
document.head.appendChild(headerStickStyle);

function updateHeaderStick() {
  const wrap = document.querySelector(".table-wrap");
  const headRow = document.querySelector("#matrix thead tr");
  if (!wrap || !headRow) return;
  if (headerStickAnimated) {
    // wrap の表示領域通過 (view timeline) を 0%→100% として、
    // 「wrap 上端が画面上端に達するまで固定、その後下端で打ち止め」の
    // カーブを寸法から keyframes 生成する
    const vpH = window.innerHeight;
    const wrapH = wrap.offsetHeight;
    const headH = headRow.offsetHeight;
    const total = vpH + wrapH;
    const p0 = Math.min(100, (vpH / total) * 100);
    const p1 = Math.max(p0, ((vpH + wrapH - headH) / total) * 100);
    const maxY = Math.max(0, wrapH - headH);
    headerStickStyle.textContent =
      `@keyframes headerStick{` +
      `0%,${p0.toFixed(4)}%{transform:translateY(0)}` +
      `${p1.toFixed(4)}%,100%{transform:translateY(${maxY}px)}}`;
    document
      .querySelectorAll("#matrix thead th")
      .forEach((th) => (th.style.transform = ""));
    return;
  }
  const rect = wrap.getBoundingClientRect();
  const off = Math.max(0, Math.min(-rect.top, rect.height - headRow.offsetHeight));
  document.querySelectorAll("#matrix thead th").forEach((th) => {
    th.style.transform = off ? `translateY(${off}px)` : "";
  });
}

initColumnSortControl();
initMatrixKeyboard();
renderTable();
initFeedbackLink();
expandFromHash();
updateHeaderStick();
if (!headerStickAnimated) {
  window.addEventListener("scroll", updateHeaderStick, { passive: true });
}
window.addEventListener("resize", updateHeaderStick);
window.addEventListener("resize", updateScrollHints);
{
  const wrap = document.querySelector(".table-wrap");
  if (wrap) wrap.addEventListener("scroll", updateScrollHints, { passive: true });
}
updateScrollHints();
// webfont 適用等で列幅が後から変わると scrollWidth が変わるため遅延で再評価
window.addEventListener("load", updateScrollHints);
window.addEventListener("hashchange", expandFromHash);

// ---- タブ切り替え ----
// ハッシュ: #selection / #migration はタブ指定。#exprId/langId 形式はセル詳細用で、
// "/" を含まないので expandFromHash とは衝突しない
(function initTabs() {
  const tabs = document.querySelectorAll(".tab");
  const panels = {
    matrix: document.getElementById("tab-matrix"),
    selection: document.getElementById("tab-selection"),
    migration: document.getElementById("tab-migration"),
  };

  function activate(name, updateHash) {
    for (const t of tabs) {
      const on = t.dataset.tab === name;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    }
    for (const [key, panel] of Object.entries(panels)) {
      panel.hidden = key !== name;
    }
    if (updateHash) {
      const hash = name === "matrix" ? "" : "#" + name;
      history.replaceState(null, "", location.pathname + location.search + hash);
    }
    if (name === "matrix") updateScrollHints();
    window.scrollTo({ top: 0 });
  }

  tabs.forEach((t) => t.addEventListener("click", () => activate(t.dataset.tab, true)));

  function fromHash() {
    const h = location.hash.slice(1);
    if (h === "selection" || h === "migration") activate(h, false);
  }
  fromHash();
  window.addEventListener("hashchange", fromHash);
})();

// ---- 事例テーブルのソート・フィルタ ----
(function initCaseTables() {
  // ソート: th[data-col] クリックで asc→desc→解除
  document.querySelectorAll(".case-table[data-sortable] th[data-col]").forEach((th) => {
    th.addEventListener("click", () => {
      const table = th.closest("table");
      const col = Number(th.dataset.col);
      const tbody = table.tBodies[0];
      const prev = th.dataset.sortDir || "";
      const dir = prev === "asc" ? "desc" : prev === "desc" ? "" : "asc";
      table.querySelectorAll("th[data-col]").forEach((o) => {
        delete o.dataset.sortDir;
        o.classList.remove("sort-asc", "sort-desc");
      });
      const rows = [...tbody.rows];
      // ソート解除時は元の順序 (DOM の現順を維持するため data-idx で復元)
      rows.forEach((r, i) => { if (!r.dataset.idx) r.dataset.idx = i; });
      if (dir) {
        th.dataset.sortDir = dir;
        th.classList.add(dir === "asc" ? "sort-asc" : "sort-desc");
        rows.sort((a, b) => {
          const av = a.cells[col].textContent.trim();
          const bv = b.cells[col].textContent.trim();
          const cmp = av.localeCompare(bv, "ja");
          return dir === "asc" ? cmp : -cmp;
        });
      } else {
        rows.sort((a, b) => Number(a.dataset.idx) - Number(b.dataset.idx));
      }
      rows.forEach((r) => tbody.appendChild(r));
    });
  });

  // フィルタ: テキスト検索 + 言語/理由セレクト
  function applyFilters(targetId) {
    const table = document.getElementById(targetId);
    if (!table) return;
    const search = document.querySelector(`.case-search[data-target="${targetId}"]`);
    const langSel = document.querySelector(`.case-lang-filter[data-target="${targetId}"]`);
    const tagSel = document.querySelector(`.case-tag-filter[data-target="${targetId}"]`);
    const q = (search ? search.value : "").trim().toLowerCase();
    const lang = langSel ? langSel.value : "";
    const tag = tagSel ? tagSel.value : "";
    let visible = 0;
    for (const row of table.tBodies[0].rows) {
      let show = true;
      if (q) show = row.textContent.toLowerCase().includes(q);
      if (show && lang) show = row.cells[0].textContent.trim() === lang;
      if (show && tag) show = row.dataset.tag === tag;
      row.hidden = !show;
      if (show) visible++;
    }
    const counter = document.querySelector(`.case-count[data-for="${targetId}"]`);
    if (counter) {
      const total = table.tBodies[0].rows.length;
      counter.textContent = visible === total ? `${total} 件` : `${visible} / ${total} 件`;
    }
  }

  ["selection-table", "migration-table"].forEach((id) => {
    document.querySelectorAll(`.case-search[data-target="${id}"]`).forEach((el) =>
      el.addEventListener("input", () => applyFilters(id)));
    document.querySelectorAll(`.case-lang-filter[data-target="${id}"], .case-tag-filter[data-target="${id}"]`).forEach((el) =>
      el.addEventListener("change", () => applyFilters(id)));
    applyFilters(id);
  });
})();

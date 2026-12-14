"use strict";

const STATUS = {
  yes: { mark: "○", label: "書ける" },
  partial: { mark: "△", label: "工夫が必要" },
  no: { mark: "✗", label: "書けない" },
};

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHeader() {
  const thead = document.querySelector("#matrix thead");
  const tr = document.createElement("tr");
  const th0 = document.createElement("th");
  th0.textContent = "表現 \\ 言語";
  tr.appendChild(th0);
  for (const lang of LANGUAGES) {
    const th = document.createElement("th");
    th.textContent = lang.name;
    tr.appendChild(th);
  }
  thead.appendChild(tr);
}

function buildBody() {
  const tbody = document.querySelector("#matrix tbody");
  for (const expr of EXPRESSIONS) {
    const row = document.createElement("tr");
    row.className = "expr-row";
    row.dataset.exprId = expr.id;

    const exprCell = document.createElement("td");
    exprCell.className = "expr-cell";
    exprCell.innerHTML =
      `<span class="expr-title">${escapeHtml(expr.title)}</span>` +
      `<span class="expr-sub">${escapeHtml(expr.subtitle)}</span>`;
    const chevron = document.createElement("span");
    chevron.className = "chevron";
    chevron.textContent = "▶";
    exprCell.appendChild(chevron);
    row.appendChild(exprCell);

    for (const lang of LANGUAGES) {
      const td = document.createElement("td");
      td.className = "status-cell";
      const entry = expr.entries[lang.id];
      if (entry) {
        const st = STATUS[entry.status];
        td.innerHTML = `<span class="mark ${entry.status}" title="${escapeHtml(lang.name)}: ${st.label}">${st.mark}</span>`;
      } else {
        td.textContent = "—";
        td.style.color = "var(--muted)";
      }
      row.appendChild(td);
    }

    row.addEventListener("click", () => toggleDetail(expr, row));
    tbody.appendChild(row);
  }
}

function toggleDetail(expr, row) {
  const existing = row.nextElementSibling;
  if (existing && existing.classList.contains("detail-row")) {
    existing.remove();
    row.classList.remove("expanded");
    if (location.hash === "#" + expr.id) {
      history.replaceState(null, "", location.pathname);
    }
    return;
  }
  row.classList.add("expanded");
  const detail = createDetailRow(expr);
  row.after(detail);
  history.replaceState(null, "", "#" + expr.id);
}

function createDetailRow(expr) {
  const tr = document.createElement("tr");
  tr.className = "detail-row";
  const td = document.createElement("td");
  td.colSpan = LANGUAGES.length + 1;

  const inner = document.createElement("div");
  inner.className = "detail-inner";

  const desc = document.createElement("p");
  desc.className = "detail-desc";
  desc.textContent = expr.description;
  inner.appendChild(desc);

  const cards = document.createElement("div");
  cards.className = "lang-cards";

  for (const lang of LANGUAGES) {
    const entry = expr.entries[lang.id];
    if (!entry) continue;
    const st = STATUS[entry.status];

    const card = document.createElement("div");
    card.className = "lang-card";

    const head = document.createElement("div");
    head.className = "lang-card-header";
    head.innerHTML =
      `<span>${escapeHtml(lang.name)}</span>` +
      `<span class="badge ${entry.status}">${st.mark} ${st.label}</span>`;
    card.appendChild(head);

    const note = document.createElement("p");
    note.className = "note";
    note.textContent = entry.note;
    card.appendChild(note);

    if (entry.code) {
      const pre = document.createElement("pre");
      const code = document.createElement("code");
      code.textContent = entry.code;
      pre.appendChild(code);
      card.appendChild(pre);
    }

    cards.appendChild(card);
  }

  inner.appendChild(cards);
  td.appendChild(inner);
  tr.appendChild(td);
  return tr;
}

function expandFromHash() {
  const id = location.hash.slice(1);
  if (!id) return;
  const row = document.querySelector(`tr.expr-row[data-expr-id="${CSS.escape(id)}"]`);
  if (row && !row.classList.contains("expanded")) {
    row.click();
    row.scrollIntoView({ block: "start" });
  }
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

buildHeader();
buildBody();
initFeedbackLink();
expandFromHash();
window.addEventListener("hashchange", expandFromHash);

(() => {
  const ALL = (window.INVOICES || []).slice();
  const $ = (s) => document.querySelector(s);
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const RANGES = [
    { id: "all", label: "All", min: null, max: null },
    { id: "600-3000", label: "600 – 3000", min: 600, max: 3000 },
    { id: "3000-4000", label: "3000 – 4000", min: 3000, max: 4000 },
  ];
  const state = { q: "", range: "all", min: null, max: null, source: "", area: "", sort: "new", view: "grid", shown: [] };

  const money = (n) => (n == null || isNaN(n)) ? "—" : Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function fmtDate(iso) {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-").map(Number);
    if (!m) return String(y);
    return d ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`;
  }
  const dateLabel = (inv) => inv.date_source === "post" ? "Posted (no date on bill)" : "Bill date";
  const perPerson = (inv) => inv.covers ? inv.total / inv.covers : null;
  const sortKey = (inv) => inv.date || "0000";

  function haystack(inv) {
    return [inv.restaurant, inv.restaurant_ar, inv.area, inv.source, inv.notes, ...(inv.items || []).map((i) => i.name)]
      .join(" ").toLowerCase();
  }
  ALL.forEach((inv) => { inv._h = haystack(inv); });

  function filtered() {
    const q = state.q.trim().toLowerCase();
    const r = RANGES.find((x) => x.id === state.range);
    let out = ALL.filter((inv) => {
      if (q && !q.split(/\s+/).every((w) => inv._h.includes(w))) return false;
      if (r.min != null && inv.total < r.min) return false;
      if (r.max != null && inv.total > r.max) return false;
      if (state.min != null && inv.total < state.min) return false;
      if (state.max != null && inv.total > state.max) return false;
      if (state.source && inv.source !== state.source) return false;
      if (state.area && inv.area !== state.area) return false;
      return true;
    });
    const by = {
      new: (a, b) => sortKey(b).localeCompare(sortKey(a)),
      old: (a, b) => sortKey(a).localeCompare(sortKey(b)),
      high: (a, b) => b.total - a.total,
      low: (a, b) => a.total - b.total,
    }[state.sort];
    return out.sort(by);
  }

  function renderStats(list) {
    const totals = list.map((i) => i.total);
    const avg = totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : null;
    const pp = list.map(perPerson).filter((x) => x != null);
    const avgPP = pp.length ? pp.reduce((a, b) => a + b, 0) / pp.length : null;
    const cells = [
      ["Bills", `${list.length}<small>of ${ALL.length}</small>`],
      ["Average bill", `<span class="amt">${money(avg && Math.round(avg))}</span><small>AED</small>`],
      ["Lowest · highest", totals.length ? `<span class="amt">${money(Math.min(...totals))} · ${money(Math.max(...totals))}</span>` : "—"],
      ["Average per person", avgPP ? `<span class="amt">${money(Math.round(avgPP))}</span><small>AED</small>` : "—"],
    ];
    $("#stats").innerHTML = cells.map(([k, v]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
  }

  function renderRanges() {
    $("#ranges").innerHTML = RANGES.map((r) => {
      const n = ALL.filter((i) => (r.min == null || i.total >= r.min) && (r.max == null || i.total <= r.max)).length;
      return `<button class="chip ${state.range === r.id ? "on" : ""}" data-range="${r.id}">${r.label}<span class="n">${n}</span></button>`;
    }).join("");
  }

  function fillSelect(el, label, values) {
    el.innerHTML = `<option value="">${label}</option>` + values.map((v) => `<option>${esc(v)}</option>`).join("");
  }

  const MARK = JSON.parse(localStorage.getItem("billMarks") || "{}");
  const API = "https://bill-marks.dentoart-ig-dm-bot.workers.dev";
  const saveMarks = () => localStorage.setItem("billMarks", JSON.stringify(MARK));
  const timers = {};
  const sync = (id) => { clearTimeout(timers[id]); timers[id] = setTimeout(() => fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...MARK[id] }) }).catch(() => {}), 500); };
  fetch(API).then((r) => r.json()).then((d) => { Object.keys(MARK).forEach((k) => delete MARK[k]); Object.assign(MARK, d); saveMarks(); if (!document.activeElement?.classList?.contains("nt")) render(); }).catch(() => {});
  function card(inv, idx) {
    const m = MARK[inv.id] || {};
    return `<div class="cardwrap${m.done ? " done" : ""}"><button class="card" data-i="${idx}">
      <div class="thumb">
        <img loading="lazy" src="${esc(inv.image)}" alt="Bill from ${esc(inv.restaurant)}">
        <span class="src">${esc(inv.source)}</span>
        <span class="badge"><span class="amt">${money(inv.total)}</span><small>AED</small></span>
      </div>
      <div class="meta">
        <b>${esc(inv.restaurant)}</b>
        <span>${esc(inv.area || "Dubai")} · ${fmtDate(inv.date)}</span>
      </div>
    </button>
    <div class="mark" data-id="${esc(inv.id)}">
      <label><input type="checkbox" class="mk" ${m.done ? "checked" : ""}> Done</label>
      <textarea class="nt" rows="2" placeholder="Notes…">${esc(m.note || "")}</textarea>
    </div></div>`;
  }

  function table(list) {
    return `<div class="tbl-wrap"><table>
      <thead><tr><th></th><th>Restaurant</th><th>Area</th><th>Date</th><th>Total (AED)</th><th>Guests</th><th>Per person</th><th>Source</th></tr></thead>
      <tbody>${list.map((inv, i) => `<tr data-i="${i}">
        <td><img loading="lazy" src="${esc(inv.image)}" alt=""></td>
        <td><b>${esc(inv.restaurant)}</b></td>
        <td>${esc(inv.area || "—")}</td>
        <td>${fmtDate(inv.date)}</td>
        <td class="t amt">${money(inv.total)}</td>
        <td>${inv.covers ?? "—"}</td>
        <td class="amt">${perPerson(inv) ? money(Math.round(perPerson(inv))) : "—"}</td>
        <td>${esc(inv.source)}</td>
      </tr>`).join("")}</tbody></table></div>`;
  }

  function render() {
    const list = filtered();
    state.shown = list;
    renderStats(list);
    renderRanges();
    $("#count").textContent = ALL.length ? `${list.length} bill${list.length === 1 ? "" : "s"} · ${{ new: "newest first", old: "oldest first", high: "highest total first", low: "lowest total first" }[state.sort]}` : "";
    if (!ALL.length) { $("#list").innerHTML = `<div class="empty">No bills yet — they will appear here as soon as they are added.</div>`; return; }
    if (!list.length) { $("#list").innerHTML = `<div class="empty">No bills match your search.</div>`; return; }
    $("#list").innerHTML = state.view === "grid" ? `<div class="grid">${list.map(card).join("")}</div>` : table(list);
  }

  // ---- detail modal
  const modal = $("#modal");
  let cur = -1;
  function open(i) {
    cur = i;
    const inv = state.shown[i];
    if (!inv) return;
    const rows = [
      [dateLabel(inv), fmtDate(inv.date)],
      ["Area", inv.area || "Dubai"],
      inv.covers ? ["Guests", `${inv.covers} · <span class="amt">${money(Math.round(perPerson(inv)))}</span> AED per person`] : null,
      inv.subtotal != null ? ["Subtotal", `<span class="amt">${money(inv.subtotal)}</span>`] : null,
      inv.service != null ? ["Service charge", `<span class="amt">${money(inv.service)}</span>`] : null,
      inv.vat != null ? ["VAT", `<span class="amt">${money(inv.vat)}</span>`] : null,
      inv.fees != null ? ["Municipality / tourism fee", `<span class="amt">${money(inv.fees)}</span>`] : null,
      inv.alcohol ? ["Alcohol", esc(inv.alcohol)] : null,
      ["Source", esc(inv.source)],
      inv.posted ? ["Posted online", fmtDate(inv.posted)] : null,
    ].filter(Boolean);
    const items = (inv.items || []).length ? `<h3>Items on the bill</h3><table class="items"><tbody>${inv.items.map((it) =>
      `<tr><td>${it.qty && it.qty > 1 ? `<span class="amt">${it.qty}×</span> ` : ""}${esc(it.name)}</td><td>${money(it.price)}</td></tr>`).join("")}</tbody></table>` : "";
    modal.innerHTML = `<div class="m">
      <div class="m-img"><img src="${esc(inv.image)}" alt="Bill from ${esc(inv.restaurant)}"></div>
      <div class="m-body">
        <div class="m-head">
          <div><h2>${esc(inv.restaurant)}</h2>${inv.restaurant_ar ? `<p>${esc(inv.restaurant_ar)}</p>` : ""}</div>
          <button class="x" data-close aria-label="Close">×</button>
        </div>
        <div class="total"><span>Final total</span><span><span class="amt">${money(inv.total)}</span> AED</span></div>
        <dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
        ${items}
        ${inv.notes ? `<div class="note">${esc(inv.notes)}</div>` : ""}
        <div class="actions">
          ${inv.source_url ? `<a class="btn primary" href="${esc(inv.source_url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>` : ""}
          <a class="btn" href="${esc(inv.image)}" target="_blank" rel="noopener">Full image</a>
          <span class="nav">
            <button class="btn" data-step="-1" ${i <= 0 ? "disabled" : ""}>Previous</button>
            <button class="btn" data-step="1" ${i >= state.shown.length - 1 ? "disabled" : ""}>Next</button>
          </span>
        </div>
      </div></div>`;
    if (!modal.open) modal.showModal();
  }
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) return modal.close();
    const st = e.target.closest("[data-step]");
    if (st) return open(cur + Number(st.dataset.step));
    if (e.target.matches(".m-img img")) e.target.parentElement.classList.toggle("zoom");
  });
  document.addEventListener("keydown", (e) => {
    if (!modal.open) return;
    if (e.key === "ArrowRight" && cur < state.shown.length - 1) open(cur + 1);
    if (e.key === "ArrowLeft" && cur > 0) open(cur - 1);
  });

  // ---- CSV (UTF-8 BOM so Excel opens it cleanly)
  function csv() {
    const head = ["restaurant", "area", "date", "date_source", "total_aed", "covers", "per_person_aed", "subtotal", "service", "vat", "source", "source_url", "items"];
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = state.shown.map((i) => [i.restaurant, i.area, i.date, i.date_source, i.total, i.covers, perPerson(i) ? Math.round(perPerson(i)) : "", i.subtotal, i.service, i.vat, i.source, i.source_url,
      (i.items || []).map((it) => `${it.qty && it.qty > 1 ? it.qty + "x " : ""}${it.name} ${it.price ?? ""}`).join(" | ")].map(q).join(","));
    const blob = new Blob(["﻿" + [head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "dubai-restaurant-invoices.csv" });
    a.click(); URL.revokeObjectURL(a.href);
  }

  // ---- wire up
  fillSelect($("#source"), "All sources", [...new Set(ALL.map((i) => i.source).filter(Boolean))].sort());
  fillSelect($("#area"), "All areas", [...new Set(ALL.map((i) => i.area).filter(Boolean))].sort());
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  $("#min").addEventListener("input", (e) => { state.min = e.target.value === "" ? null : Number(e.target.value); render(); });
  $("#max").addEventListener("input", (e) => { state.max = e.target.value === "" ? null : Number(e.target.value); render(); });
  $("#source").addEventListener("change", (e) => { state.source = e.target.value; render(); });
  $("#area").addEventListener("change", (e) => { state.area = e.target.value; render(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#csv").addEventListener("click", csv);
  $("#ranges").addEventListener("click", (e) => { const c = e.target.closest("[data-range]"); if (c) { state.range = c.dataset.range; render(); } });
  $("#viewSeg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]"); if (!b) return;
    state.view = b.dataset.view;
    document.querySelectorAll("#viewSeg button").forEach((x) => x.classList.toggle("on", x === b));
    render();
  });
  $("#list").addEventListener("change", (e) => {
    if (!e.target.classList.contains("mk")) return;
    const id = e.target.closest(".mark").dataset.id;
    MARK[id] = { ...(MARK[id] || {}), done: e.target.checked }; saveMarks(); sync(id);
    e.target.closest(".cardwrap").classList.toggle("done", e.target.checked);
  });
  $("#list").addEventListener("input", (e) => {
    if (!e.target.classList.contains("nt")) return;
    const id = e.target.closest(".mark").dataset.id;
    MARK[id] = { ...(MARK[id] || {}), note: e.target.value }; saveMarks(); sync(id);
  });
  $("#list").addEventListener("click", (e) => { const el = e.target.closest("[data-i]"); if (el) open(Number(el.dataset.i)); });
  render();
})();

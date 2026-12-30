"use strict";
/* Arabic RTL Admin Dashboard — demo data is illustrative.
   Charts are hand-drawn on canvas: zero dependencies. */

const ORDERS = [
  { id: 1042, customer: "أحمد الشامي",   city: "صنعاء",  total: 145, status: "مكتمل" },
  { id: 1041, customer: "سارة الحداد",   city: "عدن",    total: 89,  status: "قيد الشحن" },
  { id: 1040, customer: "محمد القاضي",   city: "ذمار",   total: 230, status: "مكتمل" },
  { id: 1039, customer: "نور الهدى علي", city: "تعز",    total: 57,  status: "بانتظار الدفع" },
  { id: 1038, customer: "خالد العمري",   city: "الحديدة", total: 312, status: "قيد الشحن" },
  { id: 1037, customer: "ريم السقاف",    city: "إب",     total: 74,  status: "مكتمل" },
  { id: 1036, customer: "يوسف الحمادي",  city: "المكلا", total: 198, status: "بانتظار الدفع" },
  { id: 1035, customer: "هبة الرازحي",   city: "صنعاء",  total: 126, status: "مكتمل" },
];
const STATUS_CLASS = { "مكتمل": "done", "قيد الشحن": "ship", "بانتظار الدفع": "wait" };
const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const SALES  = [42, 38, 51, 47, 59, 64, 58, 71, 66, 78, 84, 96]; // illustrative, $k
const DAYS   = ["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];
const WEEK   = [18, 24, 21, 27, 31, 26, 14];
const CHANNELS = [
  { label: "المتجر الإلكتروني", value: 52, color: "#d4af37" },
  { label: "واتساب",           value: 33, color: "#2ecc71" },
  { label: "الفرع",            value: 15, color: "#5dade2" },
];

/* ---------- KPI count-up ---------- */
document.querySelectorAll(".kpi-value").forEach(el => {
  const target = +el.dataset.count, prefix = el.dataset.prefix || "";
  const t0 = performance.now(), dur = 1100;
  (function tick(now) {
    const p = Math.min(1, (now - t0) / dur);
    el.textContent = prefix + Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-US");
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
});

/* ---------- Canvas helpers ---------- */
function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.height;
  canvas.width = w * dpr; canvas.height = h * dpr;
  canvas.style.height = h + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return { ctx, w, h };
}
const GRID = "#273143", MUTED = "#93a1b8", GOLD = "#d4af37", GREEN = "#2ecc71";

function lineChart(canvas, labels, data) {
  const { ctx, w, h } = setup(canvas);
  const pad = { t: 16, b: 30, s: 14, e: 34 };
  const iw = w - pad.s - pad.e, ih = h - pad.t - pad.b;
  const max = Math.max(...data) * 1.15;
  const X = i => pad.s + iw - (i / (data.length - 1)) * iw; // RTL: first month at right
  const Y = v => pad.t + ih - (v / max) * ih;
  ctx.font = "11px Tahoma"; ctx.fillStyle = MUTED; ctx.strokeStyle = GRID;
  for (let g = 0; g <= 4; g++) {
    const y = pad.t + (ih / 4) * g;
    ctx.beginPath(); ctx.moveTo(pad.s, y); ctx.lineTo(w - pad.e, y); ctx.stroke();
    ctx.fillText(Math.round(max - (max / 4) * g) + "k", w - pad.e + 6, y + 4);
  }
  labels.forEach((l, i) => { if (i % 2 === 0) ctx.fillText(l, X(i) - 14, h - 8); });
  // area + line
  ctx.beginPath();
  data.forEach((v, i) => i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)));
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.lineTo(X(data.length - 1), pad.t + ih); ctx.lineTo(X(0), pad.t + ih); ctx.closePath();
  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ih);
  grad.addColorStop(0, "rgba(212,175,55,.35)"); grad.addColorStop(1, "rgba(212,175,55,0)");
  ctx.fillStyle = grad; ctx.fill();
  data.forEach((v, i) => {
    ctx.beginPath(); ctx.arc(X(i), Y(v), 3.5, 0, 7);
    ctx.fillStyle = "#0d1117"; ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  });
}

function barChart(canvas, labels, data) {
  const { ctx, w, h } = setup(canvas);
  const pad = { t: 16, b: 30, s: 14, e: 14 };
  const iw = w - pad.s - pad.e, ih = h - pad.t - pad.b;
  const max = Math.max(...data) * 1.2, slot = iw / data.length, bw = Math.min(38, slot * 0.55);
  ctx.font = "11px Tahoma";
  data.forEach((v, i) => {
    const cx = pad.s + iw - slot * (i + 0.5); // RTL order
    const bh = (v / max) * ih, x = cx - bw / 2, y = pad.t + ih - bh;
    ctx.fillStyle = i === data.indexOf(Math.max(...data)) ? GOLD : GREEN;
    ctx.beginPath(); ctx.roundRect(x, y, bw, bh, [6, 6, 0, 0]); ctx.fill();
    ctx.fillStyle = "#e8ecf3"; ctx.fillText(v, cx - 6, y - 6);
    ctx.fillStyle = MUTED; ctx.fillText(labels[i], cx - 16, h - 8);
  });
}

function donutChart(canvas, parts) {
  const { ctx, w, h } = setup(canvas);
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 14;
  let angle = -Math.PI / 2;
  parts.forEach(p => {
    const sweep = (p.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.arc(cx, cy, r * 0.62, angle + sweep, angle, true);
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    angle += sweep;
  });
  ctx.fillStyle = "#e8ecf3"; ctx.font = "bold 20px Tahoma"; ctx.textAlign = "center";
  ctx.fillText(total + "%", cx, cy + 2);
  ctx.font = "11px Tahoma"; ctx.fillStyle = MUTED;
  ctx.fillText("توزيع القنوات", cx, cy + 22);
  ctx.textAlign = "start";
}

function drawCharts() {
  lineChart(document.getElementById("salesChart"), MONTHS, SALES);
  barChart(document.getElementById("weekChart"), DAYS, WEEK);
  donutChart(document.getElementById("channelChart"), CHANNELS);
}
drawCharts();
let resizeTimer;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawCharts, 200); });

/* ---------- Orders table: render, search, sort ---------- */
const tbody = document.querySelector("#ordersTable tbody");
const emptyMsg = document.getElementById("emptyMsg");
const sortHeaders = [...document.querySelectorAll("#ordersTable th[data-key]")];
let view = [...ORDERS], sortKey = null, sortAsc = true;

function render() {
  tbody.innerHTML = view.map(o => `<tr>
    <td>#${o.id}</td><td>${o.customer}</td><td>${o.city}</td>
    <td>$${o.total}</td>
    <td><span class="status ${STATUS_CLASS[o.status]}">${o.status}</span></td></tr>`).join("");
  emptyMsg.hidden = view.length > 0;
}
render();

document.getElementById("globalSearch").addEventListener("input", e => {
  const q = e.target.value.trim();
  view = ORDERS.filter(o => !q || [o.id, o.customer, o.city, o.status].join(" ").includes(q));
  sortHeaders.forEach(th => th.removeAttribute("aria-sort"));
  render();
});

sortHeaders.forEach(th => {
  th.querySelector(".sort-btn").addEventListener("click", () => {
    const key = th.dataset.key;
    sortAsc = sortKey === key ? !sortAsc : true;
    sortKey = key;
    sortHeaders.forEach(header => header.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", sortAsc ? "ascending" : "descending");
    view.sort((a, b) => {
      const r = typeof a[key] === "number" ? a[key] - b[key] : String(a[key]).localeCompare(String(b[key]), "ar");
      return sortAsc ? r : -r;
    });
    render();
  });
});

/* ---------- Mobile sidebar ---------- */
const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const mobileSidebar = matchMedia("(max-width: 720px)");

function syncSidebar() {
  const open = mobileSidebar.matches && sidebar.classList.contains("open");
  sidebar.inert = mobileSidebar.matches && !open;
  menuBtn.setAttribute("aria-expanded", String(open));
}

function closeSidebar() {
  if (mobileSidebar.matches && sidebar.contains(document.activeElement)) menuBtn.focus();
  sidebar.classList.remove("open");
  syncSidebar();
}

menuBtn.addEventListener("click", event => {
  if (sidebar.classList.contains("open")) {
    closeSidebar();
  } else {
    sidebar.classList.add("open");
    syncSidebar();
    if (event.detail === 0) sidebar.querySelector(".nav-item").focus();
  }
});
sidebar.addEventListener("click", event => {
  if (event.target.classList.contains("nav-item")) closeSidebar();
});
[sidebar, menuBtn].forEach(element => element.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
    event.preventDefault();
    closeSidebar();
  }
}));
mobileSidebar.addEventListener("change", syncSidebar);
syncSidebar();

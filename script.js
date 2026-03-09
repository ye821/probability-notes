/**
 * 允瑄備考 · 共用腳本
 * Montgomery & Runger · Applied Statistics & Probability
 * 通用於 Ch.2, Ch.3, Ch.4 等各章節
 * 章節特有邏輯請放在 ch2.js、ch3.js 等
 */

// ── STATE（各頁面自行使用）──
const done = {};

// ── TAB / SECTION NAVIGATION ──
let currentTab = 'overview';

function showTab(id, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const sec = document.getElementById('sec-' + id);
  if (sec) sec.classList.add('active');
  if (btn) btn.classList.add('active');
  currentTab = id;
}

function openSection(id) {
  const tabs = document.querySelectorAll('.nav-btn');
  tabs.forEach(b => {
    if (b.getAttribute('onclick')?.includes("'"+id+"'")) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById('sec-'+id);
  if (sec) sec.classList.add('active');
  window.scrollTo(0, 0);
}

function closeSection() {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const first = document.querySelector('.nav-btn');
  if (first) first.classList.add('active');
  const overview = document.getElementById('sec-overview');
  if (overview) overview.classList.add('active');
  window.scrollTo(0, 0);
}

// ── MARK DONE ──
function markDone(id) {
  done[id] = true;
  const btn = document.getElementById('done-'+id);
  if (btn) {
    btn.classList.add('marked');
    btn.textContent = '✓ Completed!';
  }
  const card = document.getElementById('ov-'+id);
  if (card) card.classList.add('done');
  updateProgress();
}

function updateProgress() {
  const count = Object.keys(done).length;
  const doneEl = document.getElementById('doneCount');
  const fillEl = document.getElementById('progressFill');
  const totalEl = document.querySelector('[data-total]');
  const total = totalEl ? parseInt(totalEl.dataset.total, 10) || 1 : 1;
  if (doneEl) doneEl.textContent = count;
  if (fillEl) fillEl.style.width = (total > 0 ? (count / total * 100) : 0) + '%';
}

// ── QUIZ ──
function ansQ(el, result, expId) {
  const section = el?.closest('.quiz');
  if (section?.querySelector('.quiz-opt.disabled')) return;
  section?.querySelectorAll('.quiz-opt').forEach(o => o.classList.add('disabled'));
  el.classList.add(result);
  const exp = document.getElementById(expId);
  if (exp) exp.classList.add('show');
}

// ── INIT（僅通用初始化）──
document.addEventListener('DOMContentLoaded', () => {
  updateProgress();
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const match = btn.getAttribute('onclick')?.match(/'([^']+)'/);
    if (match) btn.dataset.target = match[1];
  });
});

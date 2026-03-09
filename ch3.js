/**
 * 允瑄備考 · Ch.3 Discrete Distributions 專用腳本
 * PMF bar charts, Binomial, Geometric, Hypergeometric, Poisson calculators
 * logFact, logC 來自 math.js
 */

// ── PMF 靜態圖表（3.1節 Digital Channel） ──
function drawStaticPMF() {
  const probs = [0.6561, 0.2916, 0.0486, 0.0036, 0.0001];
  const labels = ['0', '1', '2', '3', '4'];
  const chart = document.getElementById('pmfChart');
  const axis = document.getElementById('pmfAxis');
  if (!chart) return;

  const maxP = Math.max(...probs);
  chart.innerHTML = '';
  axis.innerHTML = '';

  probs.forEach((p, i) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = (p / maxP * 100) + '%';
    bar.title = `P(X=${i}) = ${p}`;
    chart.appendChild(bar);

    const lbl = document.createElement('span');
    lbl.textContent = labels[i];
    axis.appendChild(lbl);
  });
}

// ── 通用長條圖繪製函數 ──
function drawBarChart(containerId, axisId, probs, labels, color) {
  const chart = document.getElementById(containerId);
  const axis = document.getElementById(axisId);
  if (!chart) return;

  const maxP = Math.max(...probs, 0.001);
  chart.innerHTML = '';
  if (axis) axis.innerHTML = '';

  probs.forEach((p, i) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = (p / maxP * 100) + '%';
    bar.style.background = color || 'var(--accent2)';
    bar.title = `P(X=${labels[i]}) = ${p.toFixed(4)}`;
    chart.appendChild(bar);

    if (axis) {
      const lbl = document.createElement('span');
      lbl.textContent = labels[i];
      axis.appendChild(lbl);
    }
  });
}

// ── 3.3 E(X) / V(X) 計算機 ──
function buildEVInputs() {
  const container = document.getElementById('evInputs');
  if (!container) return;
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'input-grid';
  for (let i = 0; i < 6; i++) {
    const gA = document.createElement('div');
    gA.className = 'input-group';
    gA.innerHTML = `<label>x${i+1}</label><input type="number" class="num-in ev-x" id="ev_x${i}" value="${i}" step="any">`;
    const gB = document.createElement('div');
    gB.className = 'input-group';
    gB.innerHTML = `<label>f(x${i+1})</label><input type="number" class="num-in ev-f" id="ev_f${i}" value="${i===0?'0.3':i===1?'0.4':i===2?'0.3':'0'}" step="0.01" min="0" max="1">`;
    grid.appendChild(gA);
    grid.appendChild(gB);
  }
  container.appendChild(grid);
}

function calcEV() {
  const el = document.getElementById('evResult');
  if (!el) return;

  const xs = [], fs = [];
  for (let i = 0; i < 6; i++) {
    const xEl = document.getElementById(`ev_x${i}`);
    const fEl = document.getElementById(`ev_f${i}`);
    if (!xEl || !fEl) continue;
    const x = parseFloat(xEl.value);
    const f = parseFloat(fEl.value);
    if (!isNaN(f) && f > 0) {
      xs.push(isNaN(x) ? 0 : x);
      fs.push(f);
    }
  }

  if (xs.length === 0) { el.textContent = '⚠ Enter at least one value'; el.classList.add('show'); return; }

  const sumF = fs.reduce((a, b) => a + b, 0);
  const mu = xs.reduce((s, x, i) => s + x * fs[i], 0);
  const varX = xs.reduce((s, x, i) => s + (x - mu) ** 2 * fs[i], 0);
  const varAlt = xs.reduce((s, x, i) => s + x ** 2 * fs[i], 0) - mu ** 2;

  el.textContent =
`Σf(x) = ${sumF.toFixed(4)} ${Math.abs(sumF - 1) < 0.005 ? '✓' : '⚠ ≠1, check'}

E(X) = μ = Σ x·f(x) = ${mu.toFixed(4)}

V(X) = σ² = Σ(x−μ)²·f(x) = ${varX.toFixed(4)}
      (alt: Σx²f(x)−μ² = ${varAlt.toFixed(4)})

σ = ${Math.sqrt(Math.max(0, varX)).toFixed(4)}`;
  el.classList.add('show');
}

// ── 3.5 二項分配 ──
function binomPMF(n, p, x) {
  if (x < 0 || x > n) return 0;
  const logP = logC(n, x) + x * Math.log(p) + (n - x) * Math.log(1 - p);
  return Math.exp(logP);
}

function updateBinom() {
  const n = parseInt(document.getElementById('bn')?.value) || 10;
  const pRaw = parseInt(document.getElementById('bp')?.value) || 30;
  const p = pRaw / 100;

  const bnV = document.getElementById('bnV');
  const bpV = document.getElementById('bpV');
  if (bnV) bnV.textContent = n;
  if (bpV) bpV.textContent = p.toFixed(2);

  const probs = [], labels = [];
  const showN = Math.min(n, 25);
  for (let x = 0; x <= showN; x++) {
    probs.push(binomPMF(n, p, x));
    labels.push(String(x));
  }

  drawBarChart('binomChart', 'binomAxis', probs, labels, 'var(--accent)');

  const mu = n * p;
  const sigma2 = n * p * (1 - p);
  const statsEl = document.getElementById('binomStats');
  if (statsEl) {
    statsEl.textContent =
`B(n=${n}, p=${p.toFixed(2)})   μ = np = ${mu.toFixed(3)}   σ² = np(1−p) = ${sigma2.toFixed(3)}   σ = ${Math.sqrt(sigma2).toFixed(3)}`;
  }
}

function calcBinom() {
  const n = parseInt(document.getElementById('bc_n')?.value) || 0;
  const p = parseFloat(document.getElementById('bc_p')?.value) || 0;
  const k = parseInt(document.getElementById('bc_k')?.value) || 0;
  const el = document.getElementById('binomResult');
  if (!el) return;

  if (p <= 0 || p >= 1 || n < 1 || k < 0 || k > n) {
    el.textContent = '⚠ Check: 0<p<1, n≥1, 0≤k≤n';
    el.classList.add('show');
    return;
  }

  const px = binomPMF(n, p, k);
  let cdf = 0;
  for (let x = 0; x <= k; x++) cdf += binomPMF(n, p, x);
  let cdfLess = 0;
  for (let x = 0; x < k; x++) cdfLess += binomPMF(n, p, x);
  const pGeK = 1 - cdfLess;

  el.textContent =
`X ~ B(n=${n}, p=${p})

P(X = ${k}) = C(${n},${k}) × ${p}^${k} × ${(1-p).toFixed(4)}^${n-k}
           = ${px.toFixed(6)}

P(X ≤ ${k}) = F(${k}) = ${cdf.toFixed(6)}
P(X ≥ ${k}) = 1 − F(${k-1}) = ${pGeK.toFixed(6)}
P(X < ${k})  = F(${k-1})    = ${cdfLess.toFixed(6)}

μ = np = ${(n*p).toFixed(4)}
σ² = np(1−p) = ${(n*p*(1-p)).toFixed(4)}`;
  el.classList.add('show');
}

// ── 3.6 幾何分配 ──
function calcGeo() {
  const p = parseFloat(document.getElementById('gp')?.value) || 0;
  const x = parseInt(document.getElementById('gx')?.value) || 1;
  const el = document.getElementById('geoResult');
  if (!el) return;

  if (p <= 0 || p >= 1 || x < 1) {
    el.textContent = '⚠ Check: 0<p<1, x≥1';
    el.classList.add('show');
    return;
  }

  const px = Math.pow(1 - p, x - 1) * p;
  const cdf = 1 - Math.pow(1 - p, x);
  const mu = 1 / p;
  const sigma2 = (1 - p) / (p * p);

  el.textContent =
`X ~ Geometric(p=${p})

P(X = ${x}) = (1−${p})^${x-1} × ${p}
           = ${Math.pow(1-p, x-1).toFixed(6)} × ${p}
           = ${px.toFixed(6)}

P(X ≤ ${x}) = 1 − (1−p)^${x} = ${cdf.toFixed(6)}
P(X > ${x}) = (1−p)^${x}     = ${Math.pow(1-p, x).toFixed(6)}

μ = E(X) = 1/p = ${mu.toFixed(4)}
σ² = (1−p)/p² = ${sigma2.toFixed(4)}
σ  = ${Math.sqrt(sigma2).toFixed(4)}

Memoryless: even after failures,
avg trials until success still ${mu.toFixed(1)}.`;
  el.classList.add('show');
}

// ── 3.7 超幾何分配 ──
function hyperPMF(N, K, n, x) {
  if (x < 0 || x > Math.min(K, n)) return 0;
  if (n - x > N - K) return 0;
  // 用對數計算避免溢位
  const logP = logC(K, x) + logC(N - K, n - x) - logC(N, n);
  return Math.exp(logP);
}

function calcHyper() {
  const N = parseInt(document.getElementById('hN')?.value) || 0;
  const K = parseInt(document.getElementById('hK')?.value) || 0;
  const n = parseInt(document.getElementById('hn')?.value) || 0;
  const x = parseInt(document.getElementById('hx')?.value) || 0;
  const el = document.getElementById('hyperResult');
  if (!el) return;

  if (N < 1 || K < 0 || K > N || n < 1 || n > N) {
    el.textContent = '⚠ Check: K≤N, n≤N';
    el.classList.add('show');
    return;
  }

  const px = hyperPMF(N, K, n, x);
  const p = K / N;
  const mu = n * p;
  const fpc = (N - n) / (N - 1);
  const sigma2 = n * p * (1 - p) * fpc;

  // 計算 CDF
  let cdf = 0;
  const xMin = Math.max(0, n + K - N);
  const xMax = Math.min(K, n);
  for (let i = xMin; i <= x; i++) cdf += hyperPMF(N, K, n, i);

  // 二項近似
  const binomApprox = binomPMF(n, p, x);

  el.textContent =
`X ~ Hypergeometric(N=${N}, K=${K}, n=${n})
p = K/N = ${K}/${N} = ${p.toFixed(4)}

P(X = ${x}) = C(${K},${x}) × C(${N-K},${n-x}) / C(${N},${n})
           = ${px.toFixed(6)}

P(X ≤ ${x}) = ${cdf.toFixed(6)}

μ = np = ${mu.toFixed(4)}
Finite pop. correction = (N−n)/(N−1) = ${fpc.toFixed(4)}
σ² = np(1−p)×(N−n)/(N−1) = ${sigma2.toFixed(4)}
σ  = ${Math.sqrt(sigma2).toFixed(4)}

Binomial approx B(${n},${p.toFixed(4)}): P(X=${x}) ≈ ${binomApprox.toFixed(6)}
Diff: ${Math.abs(px - binomApprox).toFixed(6)} ${n/N < 0.1 ? '(n/N<10%, approx good)' : '(n/N large, approx error)'}`;
  el.classList.add('show');
}

// ── 3.8 卜瓦松分配 ──
function poissonPMF(lambdaT, x) {
  if (x < 0) return 0;
  const logP = -lambdaT + x * Math.log(lambdaT) - logFact(x);
  return Math.exp(logP);
}

function updatePoisson() {
  const lambdaRaw = parseInt(document.getElementById('plambda')?.value) || 23;
  const TRaw = parseInt(document.getElementById('pT')?.value) || 10;
  const lambda = lambdaRaw / 10;
  const T = TRaw / 10;
  const lambdaT = lambda * T;

  const plambdaV = document.getElementById('plambdaV');
  const pTV = document.getElementById('pTV');
  if (plambdaV) plambdaV.textContent = lambda.toFixed(1);
  if (pTV) pTV.textContent = T.toFixed(1);

  // Show enough bars to cover most of the distribution
  const maxX = Math.max(Math.ceil(lambdaT + 4 * Math.sqrt(lambdaT)), 5);
  const probs = [], labels = [];
  for (let x = 0; x <= Math.min(maxX, 30); x++) {
    probs.push(poissonPMF(lambdaT, x));
    labels.push(String(x));
  }

  drawBarChart('poisChart', 'poisAxis', probs, labels, 'var(--green)');

  const statsEl = document.getElementById('poisStats');
  if (statsEl) {
    statsEl.textContent =
`Poisson(λ=${lambda.toFixed(1)}, T=${T.toFixed(1)})   λT = ${lambdaT.toFixed(2)}   μ = σ² = λT = ${lambdaT.toFixed(2)}   σ = ${Math.sqrt(lambdaT).toFixed(3)}`;
  }
}

function calcPoisson() {
  const lambda = parseFloat(document.getElementById('pc_l')?.value) || 0;
  const T = parseFloat(document.getElementById('pc_T')?.value) || 0;
  const k = parseInt(document.getElementById('pc_k')?.value) || 0;
  const el = document.getElementById('poisResult');
  if (!el) return;

  if (lambda <= 0 || T <= 0 || k < 0) {
    el.textContent = '⚠ Check: λ>0, T>0, k≥0';
    el.classList.add('show');
    return;
  }

  const lambdaT = lambda * T;
  const px = poissonPMF(lambdaT, k);
  let cdf = 0;
  for (let x = 0; x <= k; x++) cdf += poissonPMF(lambdaT, x);
  const p0 = poissonPMF(lambdaT, 0);
  const pGeOne = 1 - p0;

  el.textContent =
`X ~ Poisson(λ=${lambda}, T=${T})
λT = ${lambda} × ${T} = ${lambdaT.toFixed(4)}

P(X = ${k}) = e^(−${lambdaT.toFixed(4)}) × ${lambdaT.toFixed(4)}^${k} / ${k}!
           = ${px.toFixed(6)}

P(X ≤ ${k}) = ${cdf.toFixed(6)}
P(X ≥ ${k}) = ${(1 - cdf + px).toFixed(6)}

P(X = 0) = e^(−λT) = e^(−${lambdaT.toFixed(4)}) = ${p0.toFixed(6)}
P(X ≥ 1) = 1 − e^(−λT) = ${pGeOne.toFixed(6)}

μ = σ² = λT = ${lambdaT.toFixed(4)}
σ = √(λT) = ${Math.sqrt(lambdaT).toFixed(4)}`;
  el.classList.add('show');
}

// ── Ch.3 INIT ──
document.addEventListener('DOMContentLoaded', () => {
  drawStaticPMF();
  buildEVInputs();
  updateBinom();
  updatePoisson();
});

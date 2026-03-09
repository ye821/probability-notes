/**
 * 允瑄備考 · Ch.2 Probability 專用腳本
 * 排列組合、Venn、條件機率、貝氏定理等計算機
 */

// ── VENN DIAGRAM ──
let vennMode = 'intersect';
function setVenn(mode, btn) {
  vennMode = mode;
  document.querySelectorAll('.venn-btn').forEach(b => b.classList.remove('on'));
  if (btn) btn.classList.add('on');
  drawVenn();
}

function drawVenn() {
  const canvas = document.getElementById('vennCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const cx1 = W*0.37, cx2 = W*0.63, cy = H*0.5, r = H*0.38;
  const colA = '#d4a843', colB = '#7eb8c9';

  ctx.fillStyle = vennMode === 'acomp' ? 'rgba(126,184,201,0.15)' : 'rgba(46,43,37,0.3)';
  ctx.fillRect(0, 0, W, H);

  function drawCircle(cx, mode_fill, stroke) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2);
    ctx.fillStyle = mode_fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }

  if (vennMode === 'none') {
    drawCircle(cx1, 'rgba(212,168,67,0.12)', colA);
    drawCircle(cx2, 'rgba(126,184,201,0.12)', colB);
  } else if (vennMode === 'union') {
    drawCircle(cx1, 'rgba(212,168,67,0.35)', colA);
    drawCircle(cx2, 'rgba(126,184,201,0.35)', colB);
  } else if (vennMode === 'aonly') {
    drawCircle(cx1, 'rgba(212,168,67,0.4)', colA);
    drawCircle(cx2, 'rgba(46,43,37,0.5)', '#3d3a32');
    ctx.save();
    ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI*2); ctx.clip();
    ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(46,43,37,0.6)'; ctx.fill();
    ctx.restore();
  } else if (vennMode === 'bonly') {
    drawCircle(cx2, 'rgba(126,184,201,0.4)', colB);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI*2); ctx.clip();
    ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(46,43,37,0.6)'; ctx.fill();
    ctx.restore();
  } else if (vennMode === 'intersect') {
    drawCircle(cx1, 'rgba(212,168,67,0.12)', colA);
    drawCircle(cx2, 'rgba(126,184,201,0.12)', colB);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI*2); ctx.clip();
    ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(154,126,200,0.7)'; ctx.fill();
    ctx.restore();
  } else if (vennMode === 'acomp') {
    ctx.fillStyle = 'rgba(126,184,201,0.2)';
    ctx.fillRect(0, 0, W, H);
    drawCircle(cx1, 'rgba(15,14,12,0.85)', colA);
  }

  ctx.beginPath(); ctx.arc(cx1, cy, r, 0, Math.PI*2);
  ctx.strokeStyle = colA; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx2, cy, r, 0, Math.PI*2);
  ctx.strokeStyle = colB; ctx.lineWidth = 1.5; ctx.stroke();

  ctx.font = 'bold 18px Playfair Display, serif';
  ctx.fillStyle = colA; ctx.fillText('A', cx1-r*0.5, cy+6);
  ctx.fillStyle = colB; ctx.fillText('B', cx2+r*0.3, cy+6);
  ctx.font = '12px JetBrains Mono, monospace';
  ctx.fillStyle = '#7a7163'; ctx.fillText('S', 16, 20);

  const labels = {
    'none':'', 'intersect':'A ∩ B (intersection, purple)',
    'union':'A ∪ B (union, both circles)', 'aonly':'A ∩ B′ (A only)',
    'bonly':'B ∩ A′ (B only)', 'acomp':'A′ (complement of A)'
  };
  const labelEl = document.getElementById('vennLabel');
  if (labelEl) labelEl.textContent = labels[vennMode] || '';
}

// ── CALCULATORS（Ch.2 專用，fact/C/P 來自 math.js）──
function calcComb() {
  const n = parseInt(document.getElementById('cn')?.value)||0;
  const r = parseInt(document.getElementById('cr')?.value)||0;
  const el = document.getElementById('combResult');
  if(!el) return;
  if(r>n||n<0||r<0){el.textContent='⚠ r must be ≤ n, both non-negative'; el.classList.add('show'); return;}
  const perm = P(n,r), comb = C(n,r);
  el.textContent = `From ${n} choose ${r}:

Permutation P(${n},${r}) = ${n}!/(${n-r})! = ${perm.toLocaleString()}
  (order matters)

Combination C(${n},${r}) = ${n}!/[${r}!×(${n-r})!] = ${comb.toLocaleString()}
  (order doesn't matter)

P/C = ${r}! = ${fact(r)}`;
  el.classList.add('show');
}

function calcUnion() {
  const pA = parseFloat(document.getElementById('pA')?.value)||0;
  const pB = parseFloat(document.getElementById('pB')?.value)||0;
  const pAB = parseFloat(document.getElementById('pAB')?.value)||0;
  const el = document.getElementById('unionResult');
  if(!el) return;
  const union = pA + pB - pAB;
  if(union<0||union>1){el.textContent='⚠ Result outside [0,1], check inputs'; el.classList.add('show'); return;}
  el.textContent = `P(A ∪ B) = P(A) + P(B) - P(A ∩ B)
          = ${pA} + ${pB} - ${pAB}
          = ${union.toFixed(4)}

P(A ∩ B) / P(A) = P(B|A) = ${pA>0?(pAB/pA).toFixed(4):'N/A'}
P(A ∩ B) / P(B) = P(A|B) = ${pB>0?(pAB/pB).toFixed(4):'N/A'}`;
  el.classList.add('show');
}

function calcCond() {
  const a=+document.getElementById('ct11')?.value||0, b=+document.getElementById('ct12')?.value||0;
  const c=+document.getElementById('ct21')?.value||0, d=+document.getElementById('ct22')?.value||0;
  const el = document.getElementById('condResult');
  if(!el) return;
  const total=a+b+c+d, rowA=a+b, rowAc=c+d, colB=a+c, colBc=b+d;
  if(total<=0){el.textContent='⚠ Enter positive values'; el.classList.add('show'); return;}
  el.textContent = `Total N = ${total}

P(A) = ${rowA}/${total} = ${(rowA/total).toFixed(4)}
P(B) = ${colB}/${total} = ${(colB/total).toFixed(4)}
P(A∩B) = ${a}/${total} = ${(a/total).toFixed(4)}

P(B|A)  = P(A∩B)/P(A) = ${a}/${rowA} = ${rowA>0?(a/rowA).toFixed(4):'N/A'}
P(A|B)  = P(A∩B)/P(B) = ${a}/${colB} = ${colB>0?(a/colB).toFixed(4):'N/A'}
P(B|A′) = ${b}/${rowAc} = ${rowAc>0?(b/rowAc).toFixed(4):'N/A'}
P(A|B′) = ${c}/${colBc} = ${colBc>0?(c/colBc).toFixed(4):'N/A'}`;
  el.classList.add('show');
}

function calcTotalP() {
  const pA = parseFloat(document.getElementById('tp_pA')?.value)||0;
  const pBA = parseFloat(document.getElementById('tp_pBA')?.value)||0;
  const pBAc = parseFloat(document.getElementById('tp_pBAc')?.value)||0;
  const el = document.getElementById('totalPResult');
  if(!el) return;
  const pAc = 1-pA;
  const pB = pBA*pA + pBAc*pAc;
  el.textContent = `Total probability:
P(B) = P(B|A)·P(A) + P(B|A′)·P(A′)
     = ${pBA}×${pA} + ${pBAc}×${pAc.toFixed(4)}
     = ${(pBA*pA).toFixed(6)} + ${(pBAc*pAc).toFixed(6)}
     = ${pB.toFixed(6)}

(Bayes denominator = P(B))`;
  el.classList.add('show');
}

function calcCircuit() {
  const pA = parseFloat(document.getElementById('rA')?.value)||0;
  const pB = parseFloat(document.getElementById('rB')?.value)||0;
  const el = document.getElementById('circuitResult');
  if(!el) return;
  const series = pA*pB;
  const parallel = 1-(1-pA)*(1-pB);
  el.textContent = `P(A) reliability: ${pA}   P(B): ${pB}

Series (both work):
  P = P(A)×P(B) = ${series.toFixed(4)}
  Lower than each component!

Parallel (at least one works):
  P = 1 − P(A′)×P(B′) = 1 − ${(1-pA).toFixed(4)}×${(1-pB).toFixed(4)}
    = ${parallel.toFixed(4)}
  Higher than each component!`;
  el.classList.add('show');
}

function calcBayes() {
  const prior = parseFloat(document.getElementById('bPrior')?.value)||0;
  const sens = parseFloat(document.getElementById('bSens')?.value)||0;
  const fpr = parseFloat(document.getElementById('bFPR')?.value)||0;
  const el = document.getElementById('bayesResult');
  if(!el) return;
  const pTest = sens*prior + fpr*(1-prior);
  const posterior = sens*prior/pTest;
  el.textContent = `Prior P(D) = ${prior}

① Total probability P(S+):
   = P(S+|D)·P(D) + P(S+|D′)·P(D′)
   = ${sens}×${prior} + ${fpr}×${(1-prior).toFixed(6)}
   = ${(sens*prior).toFixed(8)} + ${(fpr*(1-prior)).toFixed(8)}
   = ${pTest.toFixed(8)}

② Bayes P(D|S+):
   = P(S+|D)·P(D) / P(S+)
   = ${(sens*prior).toFixed(8)} / ${pTest.toFixed(8)}
   = ${posterior.toFixed(6)}
   ≈ ${(posterior*100).toFixed(4)}%

${prior<0.01 ? '⚠ Low prevalence: even with accurate test, P(disease|positive) can be very low. (Ex.2.27)' : ''}`;
  el.classList.add('show');
}

// ── Ch.2 專用 INIT ──
document.addEventListener('DOMContentLoaded', () => {
  drawVenn();
});

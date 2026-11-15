// Onshape 模組 3：草圖到特徵 8 步驟 + 排序拼圖
const STEPS = [
  {
    title: '建立 Document',
    icon: '📄',
    desc: '登入 Onshape → 點 Create → 命名（如「練習01」）→ 進入空白 Document。',
    tip: 'Document 是 Onshape 的最小檔案單位，包含 Part Studio、Assembly、Drawing 等。',
  },
  {
    title: '進入 Part Studio',
    icon: '🎨',
    desc: 'Document 內預設已有 Part Studio。這裡是畫零件的主舞台，三大平面（Front / Top / Right）已預先建好。',
    tip: 'Part Studio 名稱可改。一個 Document 可以有多個 Part Studio。',
  },
  {
    title: '選擇基準平面',
    icon: '🟦',
    desc: '在 feature tree（左側）點選 Front / Top / Right 之一。這決定草圖將「畫在哪個方向」。',
    tip: '初學者建議用 Top（俯視）— 後續擠出方向自然往上。',
  },
  {
    title: '開草圖（Sketch）',
    icon: '✏️',
    desc: '步驟 3 已選好平面時，點工具列 Sketch 按鈕就直接進入那個平面的草圖編輯模式（也可以先按 Sketch 再點平面，兩種順序都可以）；畫面不會自動轉正，按 N 鍵（View normal to）把平面轉正對著你。',
    tip: '畫面右上會顯示橘色「Sketch」字樣，表示在草圖模式。',
  },
  {
    title: '畫圖形',
    icon: '📐',
    desc: '用 Line（線）、Rectangle（矩形）、Circle（圓）等工具畫出輪廓。線段端點靠近會自動 snap。',
    tip: '繪製時可先粗略畫，再用步驟 6 的尺寸標註修正精確值。',
  },
  {
    title: '加限制條件 + 標尺寸',
    icon: '📏',
    desc: '用 Dimension 標尺寸（如長 50mm）、加水平 / 垂直 / 平行等限制條件。當所有線都變成<strong>黑色</strong>就是「完全定義」。',
    tip: '藍色 = 未完全定義（可拖動）、黑色 = 已定義、紅色 = 過度限制條件（有衝突）。',
  },
  {
    title: '退出草圖',
    icon: '↩️',
    desc: '按草圖對話框（浮在繪圖區左上方）的綠色勾勾（✓）關閉草圖，回到 3D 視角。草圖會出現在 feature tree。',
    tip: '退出後仍可在 feature tree 的草圖名稱上按兩下，重新進入編輯。',
  },
  {
    title: '套用特徵（Extrude）',
    icon: '🚀',
    desc: '選中剛才的草圖 → 點 Extrude（擠出）→ 輸入深度（如 10mm）→ 預覽 → 確認。3D 物件誕生！',
    tip: '想往草圖另一側長，按深度欄旁的反向箭頭（Opposite direction）切換方向；想兩邊一起長就選對稱（Symmetric）。',
  },
];

const OS_PROGRESS_KEY = 'onshape_progress_v1';
let progress; try { progress = JSON.parse(localStorage.getItem(OS_PROGRESS_KEY)) || {}; } catch { progress = {}; }
let viewed = new Set(progress.module3_steps || []);

// 8 步驟示意畫面（js/module3-screens.js，本站程式繪製）。卡片縮圖與上方輪播共用；
// 同一張 SVG 放兩次時 id 會重複，所以卡片縮圖用去掉 id 的版本
const SCREENS_RAW = window.OS_M3_SCREENS || [];
const SCREENS = SCREENS_RAW.map((svg, i) => svg.replace(/\bid="([^"]+)"/g, 'id="c$1"').replace(/url\(#([^)]+)\)/g, 'url(#c$1)').replace(/href="#([^"]+)"/g, 'href="#c$1"'));

// 示範輪播
(function () {
  const stage = document.getElementById('os-steps-stage');
  if (!stage || !SCREENS_RAW.length) return;
  const cap = document.getElementById('os-steps-cap'), dots = document.getElementById('os-steps-dots');
  let cur = 0;
  dots.innerHTML = STEPS.map((_, i) => `<button type="button" aria-label="第 ${i + 1} 步">${i + 1}</button>`).join('');
  function show(i) {
    cur = (i + STEPS.length) % STEPS.length;
    stage.innerHTML = SCREENS_RAW[cur];
    cap.innerHTML = `<b>步驟 ${cur + 1}／${STEPS.length}　${STEPS[cur].title}</b><br>${STEPS[cur].desc}`;
    dots.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === cur));
    document.getElementById('os-steps-prev').disabled = cur === 0;
    document.getElementById('os-steps-next').disabled = cur === STEPS.length - 1;
  }
  dots.querySelectorAll('button').forEach((b, k) => b.addEventListener('click', () => show(k)));
  document.getElementById('os-steps-prev').addEventListener('click', () => show(cur - 1));
  document.getElementById('os-steps-next').addEventListener('click', () => show(cur + 1));
  window.__osShowStep = show;
  show(0);
})();

// 渲染 8 步驟卡片
const grid = document.getElementById('step-cards');
STEPS.forEach((s, i) => {
  const card = document.createElement('div');
  card.className = 'os-step';
  card.dataset.idx = i;
  card.innerHTML = `
    <div class="os-num">${i + 1}</div>
    ${SCREENS[i] ? `<div class="os-step-shot">${SCREENS[i]}</div>` : `<div style="font-size:32px;margin:14px 0 8px">${s.icon}</div>`}
    <h4>${s.title}</h4>
    <p>${s.desc}</p>
    <p style="margin-top:6px;font-size:11px;color:var(--text-muted);font-style:italic">💡 ${s.tip}</p>
  `;
  card.addEventListener('click', () => {
    viewed.add(i);
    card.style.borderColor = 'var(--primary)';
    card.style.background = 'var(--primary-light)';
    progress.module3_steps = Array.from(viewed);
    if (viewed.size === STEPS.length) {
      progress.module3 = true;
      if (typeof showToast === 'function') showToast('🏆 8 步驟全部看完！', 'good');
    }
    localStorage.setItem(OS_PROGRESS_KEY, JSON.stringify(progress));
    document.getElementById('step-progress').textContent = `已學習 ${viewed.size} / 8 步`;
    if (typeof window.__osShowStep === 'function') window.__osShowStep(i);
    if (typeof SoundFX !== 'undefined') SoundFX.click();
  });
  if (viewed.has(i)) {
    card.style.borderColor = 'var(--primary)';
    card.style.background = 'var(--primary-light)';
  }
  grid.appendChild(card);
});
document.getElementById('step-progress').textContent = `已學習 ${viewed.size} / 8 步`;

// 步驟排序拼圖
if (typeof Interactions !== 'undefined') {
  Interactions.SequencePuzzle({
    container: '#seq-puzzle',
    items: STEPS.map(s => s.title),
    title: '把打亂的 8 步驟排回正確順序',
    // 2026-11-15：Onshape 先選平面再按 Sketch、先按 Sketch 再選平面都可以，「選擇基準平面」「開草圖」兩種先後都算對
    after: { 2: [1], 3: [1], 4: [2, 3] },
    onComplete: () => {
      progress.module3_puzzle = true;
      localStorage.setItem(OS_PROGRESS_KEY, JSON.stringify(progress));
      if (typeof showToast === 'function') showToast('🏆 排序測驗通過！', 'good');
    },
  });
}

// ============================================================
// Master Demo 動畫：完整 8 步驟流程（anime.js）
// ============================================================
function playMasterDemo() {
  if (typeof anime === 'undefined') return;
  const svg = document.getElementById('m3-master-svg');
  if (!svg) return;
  const el = (id) => document.getElementById(id);
  const label = el('m3-stage-label');
  const num = el('m3-stage-num');

  // 這些 SVG 元素都帶有 opacity 屬性，anime.js 會去動「屬性」而不是 CSS；若用 style.opacity 歸零會把屬性蓋住，整段動畫都看不到
  const setOpacity = (id, op) => { const e = el(id); if (e) { e.style.opacity = ''; e.setAttribute('opacity', op); } };
  ['m3-plane-top','m3-plane-front','m3-plane-right','m3-plane-active',
   'm3-sketch','m3-sketch-fixed','m3-dim',
   'm3-box-top-face','m3-box-front','m3-box-side','m3-axes'].forEach(id => setOpacity(id, '0'));
  label.textContent = '準備開始...';
  num.textContent = '';
  el('m3-box-front').setAttribute('points', '220,150 300,150 300,150 220,150');
  el('m3-box-side').setAttribute('points', '300,150 340,130 340,130 300,150');
  el('m3-box-top-face').setAttribute('points', '220,150 300,150 340,130 260,130');

  const tl = anime.timeline({ easing: 'easeInOutQuad' });

  tl.add({ targets: label, opacity: [0,1], duration: 300,
      begin: () => { label.textContent = '① 建立 Document'; num.textContent = 'Step 1 / 8'; } })
    .add({ targets: '#m3-axes', opacity: [0, 0.8], duration: 400 })
    .add({ duration: 400 })
    .add({ targets: label, opacity: [1, 1], duration: 100,
      begin: () => { label.textContent = '② Part Studio + 3 大平面'; num.textContent = 'Step 2-3 / 8'; } })
    .add({ targets: '#m3-plane-top', opacity: [0, 0.7], duration: 400 })
    .add({ targets: '#m3-plane-front', opacity: [0, 0.6], duration: 400 }, '-=200')
    .add({ targets: '#m3-plane-right', opacity: [0, 0.6], duration: 400 }, '-=200')
    .add({ duration: 500 })
    .add({ targets: label, opacity: [1,1], duration: 100,
      begin: () => { label.textContent = '③ 選擇 Top 平面'; num.textContent = 'Step 3 / 8'; } })
    .add({ targets: '#m3-plane-active', opacity: [{value: 0, duration: 0}, {value: 1, duration: 250}, {value: 0.5, duration: 250}, {value: 1, duration: 250}] })
    .add({ duration: 200 })
    .add({ targets: label, opacity: [1,1], duration: 100,
      begin: () => { label.textContent = '④⑤ 開草圖 → 畫矩形'; num.textContent = 'Step 4-5 / 8'; } })
    .add({ targets: '#m3-plane-active', opacity: 0, duration: 300 })
    .add({ targets: '#m3-sketch', opacity: [0, 1], duration: 500 })
    .add({ duration: 400 })
    .add({ targets: label, opacity: [1,1], duration: 100,
      begin: () => { label.textContent = '⑥ 限制條件 + 標尺寸（藍→黑）'; num.textContent = 'Step 6 / 8'; } })
    .add({ targets: '#m3-sketch', opacity: 0, duration: 400 })
    .add({ targets: '#m3-sketch-fixed', opacity: [0, 1], duration: 400 }, '-=300')
    .add({ targets: '#m3-dim', opacity: [0, 1], duration: 400 })
    .add({ duration: 500 })
    .add({ targets: label, opacity: [1,1], duration: 100,
      begin: () => { label.textContent = '⑦ 退出草圖'; num.textContent = 'Step 7 / 8'; } })
    .add({ targets: '#m3-dim', opacity: 0, duration: 300 })
    .add({ duration: 400 })
    .add({ targets: label, opacity: [1,1], duration: 100,
      begin: () => {
        label.textContent = '⑧ Extrude 擠出！'; num.textContent = 'Step 8 / 8';
        // 擠出方向：從 Top 平面往 +Z（畫面上方）長，與步驟 3 的提示「後續擠出方向自然往上」一致
        anime({ targets: '#m3-box-front',
          points: '220,120 300,120 300,150 220,150',
          duration: 900, easing: 'easeOutQuad' });
        anime({ targets: '#m3-box-side',
          points: '300,150 340,130 340,100 300,120',
          duration: 900, easing: 'easeOutQuad' });
        anime({ targets: '#m3-box-top-face',
          points: '220,120 300,120 340,100 260,100',
          duration: 900, easing: 'easeOutQuad' });
      } })
    .add({ targets: ['#m3-box-top-face','#m3-box-front','#m3-box-side'], opacity: [0, 1], duration: 600 })
    .add({ targets: '#m3-sketch-fixed', opacity: 0, duration: 300 }, '-=600')
    .add({ duration: 800 })
    .add({ targets: label, opacity: [1,1], duration: 100,
      begin: () => { label.textContent = '🎉 完成 3D 物件'; num.textContent = '草圖 → 特徵 完整流程'; } });
}

// 進入視窗自動播放
const m3Svg = document.getElementById('m3-master-svg');
if (m3Svg) {
  const m3Io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.played) {
        e.target.dataset.played = '1';
        playMasterDemo();
      }
    });
  }, { threshold: 0.4 });
  m3Io.observe(m3Svg);
}

const replayBtn = document.getElementById('m3-replay');
if (replayBtn) replayBtn.addEventListener('click', playMasterDemo);

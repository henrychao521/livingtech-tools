// 液壓手臂 模組 3：製作 8 步驟
const STEPS = [
  { title: '材料準備', desc: '基本材料：\n• 厚紙板（4 mm 瓦楞紙板）2 張\n• 注射針筒 10ml 或 20ml × 8 支\n• 矽膠管或軟塑膠管（內徑 4 mm）約 2 m\n• 兩腳釘（適用 4 mm 孔）× 16-20 枚\n• 美工刀、切割墊、尺、雙面膠、熱熔膠\n• 水（紅墨水可看清流向）', tip: '選內壁光滑、不漏氣的塑膠針筒。測試：先抽半管空氣，堵住針嘴往內推再放手，會彈回表示氣密良好。' },
  { title: '裁切骨架', desc: '依設計圖裁切：\n• 基座：100×100 mm 兩片黏成 8 mm 厚\n• 大臂：200×30 mm 兩片\n• 小臂：150×30 mm 兩片\n• 夾爪：60×20 mm 兩片\n• 連接片若干', tip: '裁切時尺壓緊、刀利。圓角先用打孔器打小孔再連線比較好切。' },
  { title: '鑽軸孔與兩腳釘', desc: '在所有關節位置鑽 4 mm 孔（兩腳釘穿過去）。位置：\n• 基座頂 + 大臂底（一對）\n• 大臂頂 + 小臂底（一對）\n• 小臂頂 + 夾爪根（兩對）\n• 液壓缸固定點 × 8', tip: '先用錐子刺引孔，再用 4 mm 皮革打孔器（丸斬）或 4 mm 鑽頭擴孔——位置先量兩次標記再打孔，孔位錯整支廢。' },
  { title: '組裝關節', desc: '用兩腳釘把骨架穿起來。順序：\n1. 基座 + 大臂\n2. 大臂 + 小臂\n3. 小臂 + 夾爪雙片\n組裝完徒手測試每個關節都能順暢轉動，不能太緊。', tip: '太緊的關節用美工刀稍微擴孔。太鬆的用雙面膠補墊片。' },
  { title: '安裝液壓缸（針筒）', desc: '每軸需要兩個針筒：一個固定到「控制台」、一個固定到「手臂上」。針筒固定方式：\n• 用熱熔膠把針筒身體黏到骨架\n• 活塞桿頂端用熱熔膠或膠帶連到下一節（推/拉那邊）\n固定要牢，但活塞還能順暢進出。', tip: '針筒位置要遠離關節 → 槓桿放大力臂，省力。靠近關節要更多力。' },
  { title: '連接軟管', desc: '矽膠管把控制端針筒與手臂端針筒連接。\n切管長度約 30-50 cm。\n用熱熔膠或束帶把管固定到骨架上整齊走線。', tip: '軟管不要彎死角——會堵住流動。圓弧大轉彎或留 S 形緩衝。' },
  { title: '充水排氣', desc: '排氣是液壓最關鍵步驟！\n1. 把所有針筒推到底\n2. 拔開手臂端針筒與軟管的接頭，把軟管開口浸入水杯，拉控制端活塞吸水；先吸進去的是管內空氣，推回杯中冒出氣泡，再吸，反覆到沒有氣泡、吸滿為止\n3. 控制端推水進入軟管 → 從另一端冒水時馬上把軟管接回手臂端針筒\n4. 重複所有 4 軸\n空氣可壓縮 → 沒排乾淨，按了會「軟軟的」沒力。', tip: '可用紅色食用色素混水 → 流動方向看得清楚，也比較好排氣。' },
  { title: '校正與測試', desc: '完成後測試 4 軸：\n• 推每個控制針筒，看對應軸是否正確動作\n• 動作會不會卡住、漏水、回彈太慢\n• 夾爪能否抓起 50 g 的瓶子？\n• 4 軸組合操作能否把瓶子搬 20 cm？\n校正：調整針筒固定位置改變動作幅度。', tip: '抓 50 g 瓶子是基本門檻。能做到「精準放回原位」才是真實作能力。' },
];

const PK = 'ha_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const stepListEl = document.getElementById('step-list');
const stepDetailEl = document.getElementById('step-detail');
const stepProgressEl = document.getElementById('step-progress');
const nextBtn = document.getElementById('next-btn');
const seenSteps = new Set((loadP().module3_seen) || []);
STEPS.forEach((s, i) => {
  const item = document.createElement('div');
  item.className = 'step-item' + (i === 0 ? ' active' : '') + (seenSteps.has(i) ? ' seen' : '');
  item.innerHTML = `<div class="step-num">${i + 1}</div><div class="step-info"><h5>${s.title}</h5></div>`;
  item.addEventListener('click', () => selectStep(i));
  stepListEl.appendChild(item);
});
// 每一步的說明圖（js/module3-figs.js，本站程式繪製）
function figHTML(i) {
  const svg = (window.HA_M3_FIGS || [])[i];
  return svg ? `<figure class="step-fig">${svg}<figcaption>圖 ${i + 1}　${STEPS[i].title}（示意圖，本站繪製）</figcaption></figure>` : '';
}
function selectStep(i) {
  const s = STEPS[i];
  document.querySelectorAll('.step-item').forEach((el, k) => el.classList.toggle('active', k === i));
  stepDetailEl.innerHTML = `<span class="step-step">STEP ${i + 1} / ${STEPS.length}</span><h3>${s.title}</h3><p class="step-desc">${s.desc.replace(/\n/g, '<br>')}</p>${figHTML(i)}${s.tip ? `<div class="step-tip"><strong>💡 提示：</strong>${s.tip}</div>` : ''}<div style="display:flex;gap:8px;margin-top:18px">${i > 0 ? `<button class="btn btn-ghost" onclick="selectStep(${i - 1})">← 上一步</button>` : ''}${i < STEPS.length - 1 ? `<button class="btn btn-primary" onclick="selectStep(${i + 1})">下一步 →</button>` : '<span class="btn btn-primary" style="background:#22c55e">已完成 ✓</span>'}</div>`;
  if (!seenSteps.has(i)) {
    seenSteps.add(i);
    document.querySelectorAll('.step-item')[i].classList.add('seen');
    stepProgressEl.textContent = `已學習 ${seenSteps.size} / ${STEPS.length} 步`;
    const p = loadP(); p.module3_seen = Array.from(seenSteps);
    if (seenSteps.size === STEPS.length) { p.module3 = true; nextBtn.style.opacity = 1; nextBtn.style.pointerEvents = 'auto'; if (typeof SoundFX !== 'undefined') SoundFX.unlock(); showToast('🎉 8 步完成！', 'good'); }
    saveP(p);
  }
}
window.selectStep = selectStep;
selectStep(0);
stepProgressEl.textContent = `已學習 ${seenSteps.size} / ${STEPS.length} 步`;
if (typeof SequencePuzzle === 'function') SequencePuzzle({ mountId: 'seq-puzzle', items: STEPS.map((s, i) => ({ id: i, label: `${i + 1}. ${s.title}` })), onPass: () => { const p = loadP(); p.module3_puzzle = true; saveP(p); showToast('🧩 通過！', 'good'); } });

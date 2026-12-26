// 能源系統 模組 5：家庭用電試算
const APPS = [
  { name: '冷氣（變頻 1 冷凍噸）', w: 900, h: 8 },
  { name: '冰箱（500L，壓縮機約一半時間運轉）', w: 100, h: 12 },
  { name: 'LED 燈（10 盞 × 12W）', w: 120, h: 5 },
  { name: '電視（55" LED）', w: 100, h: 4 },
  { name: '電腦 + 螢幕', w: 200, h: 6 },
  { name: '洗衣機', w: 500, h: 1 },
  { name: '電熱水瓶（煮水＋保溫）', w: 800, h: 1 },
  { name: '電鍋', w: 700, h: 0.5 },
  { name: '吹風機', w: 1200, h: 0.2 },
  { name: '其他待機電器', w: 50, h: 24 },
];

const TIPS = [
  { tip: '冷氣設 26°C', saving: '每升高 1°C 約省電 6%（台電節約用電資訊）。設 26°C 比 22°C 可省約 24% 冷氣電費。' },
  { tip: '換 LED 燈', saving: '與白熾燈相比省電約 80%、壽命長約 25 倍（能源局《照明節能》）。' },
  { tip: '冰箱不要塞太滿', saving: '食材佔約七成即可，過滿阻礙冷氣循環；冷凍庫則反之應塞滿（食材互相保冷）。' },
  { tip: '拔掉待機電器', saving: '電視、電腦、微波爐等待機耗電合計可達家庭用電 5–10%（IEA 2022 估算）。長時間不用可關掉延長線開關或拔插頭。' },
  { tip: '用節能洗衣模式', saving: '冷水洗＋自然晾乾與熱水洗＋烘乾相比，可省電約 70–80%（能源署試算）。' },
  { tip: '裝太陽能熱水器', saving: '依家庭規模與日照條件，年省熱水電費因地區而異（3–5 年回本為一般估算範圍）。' },
  { tip: '電器選 1 級能效', saving: '能效 1 級比 5 級省電幅度依機種不同，冷氣可差 30–60%（能源署能效標示規範）。' },
  { tip: '夏季尖峰減用', saving: '台電夏月是 6–9 月；申請時間電價的用戶，16–22 點是尖峰、單價較高。一般住宅用的累進電價不分時段，避開尖峰用電的主要效益是減輕電網尖峰負載（上方試算用的就是累進電價）。' },
  { tip: '裝家庭能源管理系統（HEMS）', saving: '即時顯示用電量的回饋系統研究顯示可減少 5–10% 用電（日本 NEDO 研究）。' },
  { tip: '裝屋頂太陽能板', saving: '5kW 系統在台灣中部年發電量約 6000–7000 度（依台電試算工具，日照 1200–1400 kWh/kWp）。售電收益依當年躉購費率而異。' },
];

const PK = 'energy_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }

const appsEl = document.getElementById('apps');
const state = APPS.map(a => ({ ...a, hrs: a.h }));
state.forEach((a, i) => {
  const row = document.createElement('div');
  row.className = 'app-row';
  row.innerHTML = `<label>${a.name}（${a.w}W）</label><input type="number" min="0" max="24" step="0.5" data-i="${i}" value="${a.hrs}"> 時/天`;
  appsEl.appendChild(row);
});

function calc() {
  let kwhDay = 0;
  state.forEach((a, i) => {
    // 2026-11 審查：時數夾在 0–24（鍵盤可輸入負數或超過 24，會算出負的用電量）；超出範圍時把夾限後的值寫回輸入框
    const inp = appsEl.querySelectorAll('input')[i];
    const raw = parseFloat(inp.value) || 0;
    const v = Math.min(24, Math.max(0, raw));
    if (v !== raw) inp.value = v;
    a.hrs = v;
    kwhDay += (a.w * v) / 1000;
  });
  const kwhMonth = kwhDay * 30;
  // 夏季電價級距由 energy-data.js 的 ENERGY_DATA.RATES_SUMMER 提供（每年對照台電公告更新該檔）
  let cost = 0;
  let r = kwhMonth, prev = 0;
  for (const [cap, price] of ENERGY_DATA.RATES_SUMMER) {
    if (r <= 0) break;
    const t = Math.min(r, cap - prev);
    cost += t * price; r -= t; prev = cap;
  }
  // CO₂ 排放係數由 energy-data.js 的 ENERGY_DATA.CO2_FACTOR 提供（g/kWh，每年對照能源署公告更新）
  const co2Kg = (kwhMonth * ENERGY_DATA.CO2_FACTOR) / 1000;
  // 一棵樹一年約吸 22 kg CO₂；月排放 ×12 = 全年排放，才能和「一年吸碳量」同一個時間尺度相除
  const trees = co2Kg * 12 / 22;

  document.getElementById('m-kwh').textContent = kwhMonth.toFixed(0) + ' kWh';
  document.getElementById('m-cost').textContent = cost.toFixed(0) + ' 元';
  document.getElementById('m-co2').textContent = co2Kg.toFixed(1) + ' kg';
  document.getElementById('m-trees').textContent = trees.toFixed(1) + ' 棵';
}
appsEl.addEventListener('input', () => { calc(); markDone(); });
calc();

const tipsEl = document.getElementById('tips');
TIPS.forEach((t, i) => {
  const card = document.createElement('div');
  card.style.cssText = 'background:#fff;border:1px solid var(--border);border-radius:10px;padding:14px;border-left:4px solid #16A34A';
  card.innerHTML = `<h4 style="margin:0 0 6px;color:#15803D;font-size:14px">${i + 1}. ${t.tip}</h4><p style="font-size:13px;color:#444">${t.saving}</p>`;
  tipsEl.appendChild(card);
});

// 改過任何一個時數才算完成；以前一打開頁面就記完成，學生什麼都沒做也會打勾（2026-12-26）
function markDone() {
  const p = loadP();
  if (!p.module5) { p.module5 = true; saveP(p); }
}

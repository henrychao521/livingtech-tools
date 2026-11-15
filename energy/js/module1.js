// 能源系統 模組 1：5 種能源
// 發電占比從 energy-data.js 的 ENERGY_DATA.GEN_SHARE 讀（年度更新只改那裡）
const GS = ENERGY_DATA.GEN_SHARE;
const twPct = v => (v < 2 ? v.toFixed(1) : Math.round(v)) + '%';
const ENERGIES = [
  { id: 'fossil', iso: 'fossil', name: '化石燃料 Fossil', icon: '🛢', renewable: false, tw_share: '約 ' + twPct(GS.gas + GS.coal + GS.oil), co2: '~490（燃氣）～820（燃煤）g/kWh（生命週期）',
    desc: '煤、石油、天然氣——上億年前生物遺骸經高壓高溫形成。台灣 2024 年仍佔總發電約 83%（燃氣約 42%、燃煤約 39%、燃油約 1.5%）（2024，經濟部能源署）。',
    pros: '能量密度高、技術成熟、發電穩定', cons: '不可再生、高 CO₂ 排放、空汙、價格波動' },
  { id: 'nuclear', iso: 'nuclear', name: '核能 Nuclear', icon: '☢', renewable: false, tw_share: '約 ' + twPct(GS.nuclear) + '（2024；2025 年 5 月起為 0）', co2: '~12 g/kWh',
    desc: '鈾-235 核分裂釋放熱能→水變蒸汽→推動渦輪發電。2024 年占總發電約 4%（2024，經濟部能源署）；核三 2 號機已於 2025 年 5 月除役，台灣目前無運轉中核電機組。',
    pros: '碳排極低、發電穩定、能量密度極高', cons: '用過核燃料約需 10 萬年放射性才降到接近天然鈾礦、災難風險、輿論爭議' },
  { id: 'solar', iso: 'solar', name: '太陽能 Solar', icon: '☀', renewable: true, tw_share: '~' + twPct(GS.solar), co2: '~45 g/kWh',
    desc: '太陽光電：利用半導體的光電轉換效應（光生伏打效應，photovoltaic，PV），光直接轉電。台灣日照豐沛，2024 年累計裝置量達 14 GW（為再生能源中裝置量最大者）；但實際發電量約佔總發電 5%，受夜間／陰雨影響大，須搭配儲能。資料來源：經濟部能源署《能源統計月報》。',
    pros: '無燃料費、發電過程不排放空汙與 CO₂、可建在屋頂', cons: '模組效率約 20-22%（IEA 2023）、需大面積、發電量受天候影響' },
  { id: 'wind', iso: 'wind', name: '風力 Wind', icon: '🌬', renewable: true, tw_share: '~' + GS.wind.toFixed(1) + '%', co2: '~11 g/kWh',
    desc: '風能推動風機葉片→帶動發電機。台灣海峽風場世界級，第一座離岸風場（海洋示範風場）2019 年完工，2024 年又有 3 座大型離岸風場完工；2024 年整體風力發電（陸域＋離岸）占總發電約 3.6%，其中離岸約 2.9%（經濟部能源署）。',
    pros: '台灣海峽風能豐沛、效率較太陽能高', cons: '颱風損壞、低頻噪音、鳥類撞擊' },
  { id: 'hydro', iso: 'hydro', name: '水力 Hydro', icon: '💧', renewable: true, tw_share: '~' + twPct(GS.hydro), co2: '~24 g/kWh',
    desc: '水位落差的位能→推動水輪機→發電。台灣山多水急；算進再生能源的是慣常水力（水庫式、川流式）。另有明潭、大觀二廠等抽蓄水力電廠，離峰時用電把水抽上去、尖峰時放水發電，是電網的「儲能」設施，本身耗電大於發電，不算再生能源。',
    pros: '效率最高（>90%）、可作儲能調節', cons: '受降雨影響、生態破壞、可建場地有限' },
];

const PK = 'energy_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const seen = new Set((loadP().module1_seen) || []);
const grid = document.getElementById('grid');
const progEl = document.getElementById('prog');
const nextBtn = document.getElementById('next-btn');

ENERGIES.forEach(e => {
  const card = document.createElement('div');
  card.style.cssText = `background:#fff;border:1px solid var(--border);border-radius:14px;padding:18px;cursor:pointer;border-left:5px solid ${e.renewable ? '#16A34A' : '#CA8A04'};${seen.has(e.id) ? 'background:#FEF9C3' : ''}`;
  card.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
      <img src="../../models/energy/${e.iso}-iso.png" alt="${e.name}" style="width:64px;height:64px;object-fit:contain;background:#1E293B;border-radius:6px;flex-shrink:0" loading="lazy">
      <h4 style="margin:0;color:#854D0E">${e.name}</h4>
    </div>
    <p style="font-size:12.5px;color:${e.renewable ? '#16A34A' : '#dc2626'};font-weight:700">${e.renewable ? '✓ 可再生' : '✗ 不可再生'} ・ 台灣佔比 ${e.tw_share} ・ CO₂ ${e.co2}</p>
    <p style="font-size:13px;color:#444;margin:8px 0">${e.desc}</p>
    <p style="font-size:12.5px;color:#16A34A"><strong>優：</strong>${e.pros}</p>
    <p style="font-size:12.5px;color:#dc2626"><strong>缺：</strong>${e.cons}</p>`;
  card.addEventListener('click', () => {
    if (!seen.has(e.id)) {
      seen.add(e.id); card.style.background = '#FEF9C3';
      progEl.textContent = `已認識 ${seen.size} / 5 種`;
      const p = loadP(); p.module1_seen = Array.from(seen);
      if (seen.size === 5) { p.module1 = true; nextBtn.style.opacity = 1; nextBtn.style.pointerEvents = 'auto'; if (typeof SoundFX !== 'undefined') SoundFX.unlock(); showToast('🎉 5 種能源都認識！', 'good'); } else if (typeof SoundFX !== 'undefined') SoundFX.pop();
      saveP(p);
    }
  });
  grid.appendChild(card);
});
progEl.textContent = `已認識 ${seen.size} / 5 種`;
if (seen.size === 5) { nextBtn.style.opacity = 1; nextBtn.style.pointerEvents = 'auto'; }

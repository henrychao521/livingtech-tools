// 能源系統 模組 4：發電方式比較
// cost：台電「各種發電方式之發電成本」113 年審定決算、自發電力（元/度；data.gov.tw 資料集 10856，2026-10 查閱）
// build（建廠成本，萬元/kW）為概估，尚未對到官方出處
// share（2024 年發電量占比）從 energy-data.js 的 ENERGY_DATA.GEN_SHARE 讀，四捨五入到整數
const GS = ENERGY_DATA.GEN_SHARE;
const DATA = {
  fossil:  { name: '燃煤發電', icon: '🛢', eff: 38, cost: 2.5, co2: 820, build: 8, share: Math.round(GS.coal), desc: '台中、林口等大型電廠。穩定但 CO₂ 排放最高。空汙嚴重期會被要求降載。占比約 39%（2024，經濟部能源署）。' },
  gas:     { name: '燃氣發電', icon: '⛽', eff: 55, cost: 2.94, co2: 490, build: 6, share: Math.round(GS.gas), desc: '大潭、通霄等。LNG 從卡達/澳洲海運來台。可快速啟停，調節負載彈性最高。占比約 42%（2024，經濟部能源署）。' },
  nuclear: { name: '核能發電', icon: '☢', eff: 33, cost: 1.41, co2: 12,  build: 35, share: Math.round(GS.nuclear), desc: '2024 年占比約 4%（2024，經濟部能源署）；核三 2 號機已於 2025 年 5 月除役，台灣目前無運轉中核電機組。發電穩定、碳排極低，但核廢料處理是世紀難題。' },
  solar:   { name: '太陽能發電', icon: '☀', eff: 22, cost: 3.94, co2: 45, build: 4, share: Math.round(GS.solar), desc: '裝置量已達 14GW。屋頂型 + 大型地面型。發電量看天氣，需配合儲能系統。' },
  wind:    { name: '風力發電', icon: '🌬', eff: 35, cost: 4.4, co2: 11, build: 15, share: Math.round(GS.wind), desc: '台灣海峽世界級風場。第一座離岸風場 2019 年完工，2024 年又有 3 座大型離岸風場完工。颱風時要停機。' },
};

const PK = 'energy_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const $ = id => document.getElementById(id);

function show(key) {
  const d = DATA[key];
  document.querySelectorAll('.e-tab').forEach(t => t.classList.toggle('active', t.dataset.e === key));
  $('info').innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px"><span style="font-size:32px">${d.icon}</span><h4 style="margin:0;color:#854D0E">${d.name}</h4></div>
    <p style="font-size:13.5px;color:#444">${d.desc}</p>`;
  $('r-eff').textContent = d.eff + '%';
  $('r-cost').textContent = '~ NT$' + d.cost;
  $('r-co2').textContent = d.co2 + ' g';
  $('r-build').textContent = d.build + ' 萬/kW';
  $('r-share').textContent = d.share + '%';
  $('r-co2').style.color = d.co2 > 500 ? '#dc2626' : d.co2 > 100 ? '#eab308' : '#16A34A';
}

// 五個分頁都點過才記為完成（載入時顯示的燃煤算一個）
const viewed = new Set();
function markViewed(key) {
  viewed.add(key);
  if (viewed.size === Object.keys(DATA).length) {
    const p = loadP();
    if (!p.module4) { p.module4 = true; saveP(p); showToast('🎉 5 種發電方式都比較過了！', 'good'); }
  }
}
document.querySelectorAll('.e-tab').forEach(t => t.addEventListener('click', () => { show(t.dataset.e); markViewed(t.dataset.e); }));
show('fossil'); markViewed('fossil');

// 說明本頁的分類和模組 1 不同的原因（水力占比從 GEN_SHARE 讀）
$('scope-note').textContent = `本頁比較台灣發電量前幾大的電源，化石燃料拆成燃煤與燃氣；水力約 ${GS.hydro.toFixed(1)}% 未列入。`;

// 排行圖
const bars = $('bars');
function bar(label, values, max, unit, colors) {
  const div = document.createElement('div');
  div.innerHTML = `<p style="font-weight:700;color:#854D0E;margin-bottom:6px">${label}</p>` +
    Object.entries(values).map(([k, v]) => `
      <div style="display:flex;align-items:center;gap:8px;margin:4px 0">
        <span style="width:80px;font-size:13px">${DATA[k].icon} ${DATA[k].name.replace('發電','')}</span>
        <div style="flex:1;background:#f1f5f9;border-radius:6px;height:18px;overflow:hidden"><div style="background:${colors[k] || '#CA8A04'};width:${(v/max)*100}%;height:100%"></div></div>
        <span style="width:90px;text-align:right;font-family:var(--font-mono);font-weight:700;font-size:12px;color:#854D0E">${v} ${unit}</span>
      </div>`).join('');
  bars.appendChild(div);
}

bar('💰 每度電成本 NT$', Object.fromEntries(Object.entries(DATA).map(([k,v]) => [k, v.cost])), 6, '元', { fossil:'#854D0E', gas:'#92400E', nuclear:'#1E40AF', solar:'#CA8A04', wind:'#0EA5E9' });
bar('🏭 生命週期 CO₂ 排放 g/kWh（IPCC AR5 中位數）', Object.fromEntries(Object.entries(DATA).map(([k,v]) => [k, v.co2])), 1000, 'g', { fossil:'#dc2626', gas:'#eab308', nuclear:'#22c55e', solar:'#22c55e', wind:'#22c55e' });
bar('⚙ 發電效率 %', Object.fromEntries(Object.entries(DATA).map(([k,v]) => [k, v.eff])), 60, '%', { fossil:'#92400E', gas:'#16A34A', nuclear:'#1E40AF', solar:'#CA8A04', wind:'#0EA5E9' });


/* 機械利益計算：核心公式下面加一座可以操作的 3D 槓桿（2026-12-10，ltb-3d 試點 3）
 * 移動支點、改施力，看橫桿往哪邊倒；下方即時算出兩個力臂、機械利益，以及要平衡需要多少施力。 */
(function () {
  var panel = null, hs = document.querySelectorAll('.panel h3');
  for (var i = 0; i < hs.length; i++) if (hs[i].textContent.trim() === '核心公式') { panel = hs[i].parentNode; break; }
  if (!panel) return;
  var sec = document.createElement('section');
  sec.className = 'panel';
  sec.innerHTML = '<h3>動手試：3D 槓桿</h3><p class="muted" style="margin-bottom:8px">左端的重物固定 10 kgw。移動支點、調整右端的施力，找出剛好平衡的施力。</p>';
  var host = document.createElement('div'); sec.appendChild(host);
  var out = document.createElement('div');
  out.setAttribute('aria-live', 'polite');
  out.style.cssText = 'margin-top:8px;padding:10px 12px;border-radius:10px;background:#f4f1ea;font-size:14px;line-height:1.7';
  sec.appendChild(out);
  panel.parentNode.insertBefore(sec, panel.nextSibling);
  import('../../ltb-3d/viewer.js?v=8').then(function (V) {
    return V.mount(host, 'lever', { height: innerWidth > 700 ? 360 : 260, view: [0.15, 0.35, 1.2] });
  }).then(function (v) {
    if (!v) return;
    function show() {
      var h = v.handle, ma = h.getMA(), tilt = h.getTilt();
      var f = +v.box.querySelector('input[aria-label^="支點"]').value, e = +v.box.querySelector('input[aria-label^="施力"]').value;
      var dl = f * 300, de = (1 - f) * 300, need = 10 * dl / de;
      var state = Math.abs(tilt) < 1e-6 ? '平衡' : (tilt < 0 ? '右端（施力端）往下' : '左端（重物端）往下');
      out.innerHTML = '抗力臂 ' + dl.toFixed(0) + ' mm、施力臂 ' + de.toFixed(0) + ' mm<br>' +
        '機械利益 MA = 施力臂 ÷ 抗力臂 = <strong>' + ma.toFixed(2) + '</strong>' + (ma > 1 ? '（省力）' : ma < 1 ? '（費力、但省距離）' : '') + '<br>' +
        '要平衡需要施力 10 × ' + dl.toFixed(0) + ' ÷ ' + de.toFixed(0) + ' ≈ <strong>' + need.toFixed(1) + ' kgw</strong>；現在施力 ' + e + ' kgw → ' + state;
    }
    v.box.addEventListener('ltb3d-change', show);
    show();
  }).catch(function (e) { console.error('ltb-3d', e); sec.remove(); });
})();

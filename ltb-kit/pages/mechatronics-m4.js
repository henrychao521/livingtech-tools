/* 超音波避障與盲區：判定流程圖＋量測紀錄＋HC-SR04 3D（2026-12-10，RoverKit 式做法第 3、5 項＋ltb-3d 試點 2）
 * 不改模擬：流程圖的分支照頁面 measure() 的判斷順序（盲區 → 超出範圍 → 回音太弱 → 換算距離），每次 update() 後重畫。
 * 頁面的 update、measure 是全域函式宣告、state 是全域 const，可以直接讀；包一層 update 只做「跑完原本的再通知我」。 */
(function () {
  if (typeof update !== 'function' || typeof measure !== 'function' || typeof state !== 'object') return;
  var verdict = document.getElementById('verdict');
  if (!verdict) return;
  var host = document.createElement('div');
  verdict.parentNode.insertBefore(host, verdict.nextSibling);
  var cAssumed = (331.3 + 0.606 * 20).toFixed(1);
  import('../flow.js').then(function (F) {
    var flow = F.mountFlow(host, {
      title: '感測器這一次走了哪條路',
      rows: [
        { id: 'emit', kind: 'start', text: '發出超音波脈波，開始計時', detail: 'Trig 腳送出觸發訊號後，模組發出一串 40 kHz 超音波，Echo 腳開始計時，等回音回來。' },
        { id: 'blind', kind: 'decision', text: '距離 < 2 cm？', detail: '規格書量測範圍是 2～400 cm。太近時發射和接收的時間重疊，收不到有效回音。',
          yes: [{ id: 'f_blind', kind: 'bad', text: '盲區：回報 0', detail: '程式拿到 0。這時「0」不代表障礙物在 0 cm，而是量不到。' }], no: [], cont: 'no' },
        { id: 'range', kind: 'decision', text: '距離 > 400 cm？', detail: '超出最大量測範圍，回音已經衰減到收不到。',
          yes: [{ id: 'f_range', kind: 'bad', text: '超出範圍：回報 0' }], no: [], cont: 'no' },
        { id: 'echo', kind: 'decision', text: '回音夠強嗎？', detail: '回音強度＝材質反射率 × 傾角衰減 × 距離衰減（本頁的簡化模型）。低於門檻就收不到。',
          yes: [], no: [{ id: 'f_echo', kind: 'bad', text: '回音太弱：回報 0', detail: '斜面把聲波反射到別處，或布料、海綿把聲波吸掉了。' }], cont: 'yes' },
        { id: 'calc', text: '距離 = 回音時間 × 音速 ÷ 2', detail: '程式裡寫死 20 °C 的音速 ' + cAssumed + ' m/s；實際音速 = 331.3 + 0.606 × 氣溫（m/s）。除以 2 是因為聲波走了一去一回。' },
        { id: 'err', kind: 'decision', text: '誤差 ≥ 3 cm？', detail: '本頁用來判讀結果的門檻，不是感測器程式的一部分。',
          yes: [{ id: 'r_warn', kind: 'bad', text: '量得到，但有溫度誤差' }], no: [{ id: 'r_ok', kind: 'good', text: '量測正常' }] }
      ]
    });
    var log = F.mountLog(host, {
      title: '量測紀錄', note: '每次放開滑桿或換材質，記一筆；格式比照程式用序列埠印出的距離。',
      columns: ['時間', '實際距離(cm)', '回報(cm)', '誤差(cm)', '傾角(°)', '氣溫(°C)', '材質', '結果'], file: '超音波量測紀錄'
    });
    function path(r) {
      var p = ['emit', 'blind'];
      if (r.fail === '盲區') return p.concat(['blind:yes', 'f_blind']);
      p.push('blind:no', 'range');
      if (r.fail === '超出量測範圍') return p.concat(['range:yes', 'f_range']);
      p.push('range:no', 'echo');
      if (r.fail === '回音太弱') return p.concat(['echo:no', 'f_echo']);
      p.push('echo:yes', 'calc', 'err');
      return Math.abs(r.err) >= 3 ? p.concat(['err:yes', 'r_warn']) : p.concat(['err:no', 'r_ok']);
    }
    var orig = window.update;
    window.update = function () { orig.apply(this, arguments); try { flow.show(path(measure())); } catch (e) { console.error(e); } };
    flow.show(path(measure()));
    var lastKey = '';
    function record() {
      var r = measure(), m = (typeof MATERIALS !== 'undefined' ? MATERIALS : []).find(function (x) { return x.id === state.mat; });
      var key = [state.d, state.ang, state.t, state.mat].join('|'); if (key === lastKey) return; lastKey = key;
      var t = new Date(), hh = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + ':' + ('0' + t.getSeconds()).slice(-2);
      var res = r.fail || (Math.abs(r.err) >= 3 ? '有溫度誤差' : '正常');
      log.add([hh, r.real, r.fail ? 0 : r.meas, r.fail ? '' : r.err, state.ang, state.t, m ? m.name : state.mat, res],
        hh + '  距離 ' + (r.fail ? '0（' + r.fail + '）' : r.meas.toFixed(1) + ' cm') + (r.fail ? '' : '  誤差 ' + (r.err > 0 ? '+' : '') + r.err.toFixed(1)));
    }
    ['sD', 'sA', 'sT'].forEach(function (id) { var s = document.getElementById(id); if (s) s.addEventListener('change', record); });
    var pick = document.getElementById('matPick'); if (pick) pick.addEventListener('click', function () { setTimeout(record, 0); });
    record();
    // HC-SR04 3D：收合，打開才載入
    var det = document.createElement('details');
    det.className = 'ltbf';
    det.innerHTML = '<summary style="min-height:36px;cursor:pointer;font-weight:700">看 HC-SR04 模組的 3D 構造</summary>';
    host.appendChild(det);
    var loaded = false;
    det.addEventListener('toggle', function () {
      if (!det.open || loaded) return; loaded = true;
      import('../../ltb-3d/viewer.js?v=8').then(function (V) {
        return V.mount(det, 'hcsr04', { height: 240, controls: false, view: [0.7, 0.45, 1.2], frameIgnore: ['beam'], hideParts: ['beam'] });
      }).then(function (v) { if (v) { v.set('beam', 0); } }).catch(function (e) { console.error('ltb-3d', e); });
    });
  }).catch(function (e) { console.error('ltb-kit', e); host.remove(); });
})();

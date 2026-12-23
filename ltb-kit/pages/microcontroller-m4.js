/* 虛擬電路模擬器：程式流程圖（2026-12-10，RoverKit 式做法第 3 項）
 * 三個情境各一張流程圖，模擬每一格都標出程式「現在走到哪」，點方塊把右邊程式碼的對應行標黃。
 * 不改模擬：讀頁面的全域狀態 mode、ledOn、buttonPressed、distance、TOO_CLOSE；包一層 draw（每格都會跑）與 setMode（換情境時重畫程式碼）。 */
(function () {
  if (typeof draw !== 'function' || typeof setMode !== 'function' || typeof CODES !== 'object') return;
  var btn = document.getElementById('btn-toggle'), code = document.getElementById('code');
  if (!btn || !code) return;
  var host = document.createElement('div');
  btn.parentNode.insertBefore(host, btn.nextSibling);
  var TH = typeof TOO_CLOSE === 'number' ? TOO_CLOSE : 10;
  var SPECS = {
    blink: { title: '程式流程：LED 閃爍', rows: [
      { id: 'loop', kind: 'start', text: 'loop() 開始', lines: [4] },
      { id: 'on', text: 'LED 亮：digitalWrite(13, HIGH)', lines: [5] },
      { id: 'w1', text: '等 0.5 秒', lines: [6] },
      { id: 'off', text: 'LED 熄：digitalWrite(13, LOW)', lines: [7] },
      { id: 'w2', text: '等 0.5 秒，回到 loop() 開頭', lines: [8], kind: 'end' }] },
    button: { title: '程式流程：按鈕切換', rows: [
      { id: 'loop', kind: 'start', text: 'loop() 開始', lines: [5] },
      { id: 'dec', kind: 'decision', text: 'digitalRead(2) == LOW？', lines: [6],
        detail: '腳位 2 設成 INPUT_PULLUP：沒按時被拉到 HIGH，按下去接地才變 LOW，所以「按下」是 LOW。',
        yes: [{ id: 'on', text: 'LED 亮', lines: [7] }], no: [{ id: 'off', text: 'LED 熄', lines: [8, 9] }] }] },
    distance: { title: '程式流程：避障', rows: [
      { id: 'loop', kind: 'start', text: 'loop() 開始', lines: [1] },
      { id: 'read', text: '量距離 d = getDistance()', lines: [2] },
      { id: 'dec', kind: 'decision', text: 'd < ' + TH + ' cm？', lines: [3], detail: '太近就先退後再轉彎，不然就一直往前走。',
        yes: [{ id: 'back', text: '後退 0.5 秒', lines: [4, 5] }, { id: 'left', text: '左轉 0.5 秒', lines: [6, 7] }],
        no: [{ id: 'fwd', text: '前進', lines: [9] }] }] }
  };
  import('../flow.js').then(function (F) {
    var flow = null, mark = null, cur = '';
    function build() {
      cur = mode; host.textContent = '';
      mark = F.codeLines(code);
      var spec = Object.assign({ onTap: function (n) { mark(n.lines); } }, SPECS[mode]);
      flow = F.mountFlow(host, spec);
    }
    function path() {
      if (mode === 'blink') return ledOn ? ['loop', 'on', 'w1'] : ['loop', 'on', 'w1', 'off', 'w2'];
      if (mode === 'button') return buttonPressed ? ['loop', 'dec', 'dec:yes', 'on'] : ['loop', 'dec', 'dec:no', 'off'];
      return distance < TH ? ['loop', 'read', 'dec', 'dec:yes', 'back', 'left'] : ['loop', 'read', 'dec', 'dec:no', 'fwd'];
    }
    var oSet = window.setMode;
    window.setMode = function () { oSet.apply(this, arguments); build(); };
    var oDraw = window.draw;
    window.draw = function () { oDraw.apply(this, arguments); try { if (mode !== cur) build(); flow.show(path()); } catch (e) {} };
    build(); flow.show(path());
  }).catch(function (e) { console.error('ltb-kit', e); host.remove(); });
})();

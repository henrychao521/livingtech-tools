// 模組 3：10 張握姿卡、每張有示意圖並標明是簡化繪製；沒有實拍檔時不載入照片，也不出現內部用語
export default async (w, assert) => {
  const cards = w.document.querySelectorAll('#grip-grid .grip-card');
  assert.strictEqual(cards.length, 10, '握姿卡數量');
  cards.forEach((c, i) => {
    const no = 'H-' + String(i + 1).padStart(2, '0');
    assert.ok(c.textContent.includes('示意圖（簡化繪製，不是實拍照片）'), no + ' 示意標記');
    assert.ok(!/待補|待換|清單編號|assets\/grip/.test(c.textContent), no + ' 不可出現內部用語');
    assert.ok(c.querySelector('.grip-ph svg'), no + ' 示意圖');
    assert.strictEqual(c.querySelector('img'), null, no + ' 照片未列入 AVAILABLE 時不載入（避免 404）');
  });
};

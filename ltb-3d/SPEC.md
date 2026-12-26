# ltb-3d 器材模型模組規格（v2，2026-12-23）

每件器材是一支 **ES module**：`ltb-3d/models/<id>.js`。
App 與網頁共用的檢視器 `ltb-3d/viewer.js` 會 `import()` 它，把 three.js 的命名空間當參數傳進 `build()`。

## 必須匯出

```js
export const meta = {
  id: 'sg90',                       // 與檔名相同，小寫英數與連字號
  name: 'SG90 微型伺服馬達',          // 繁體中文（台灣用語）
  units: 'mm',
  size: { x: 22.2, y: 31, z: 11.8 }, // 規格書外框（三軸，單位 mm）；y 是高度
  sizeTolerance: 0.02,              // 驗收容許相對誤差
  sizeSource: '…',                   // 尺寸出處文字（規格書名稱）；估計的寫「估計」
  sizeIgnores: ['tabs', 'cable'],    // 量外框時要排除的零件 key（例如排線、擺臂、固定耳）
  zoom: 0.78,                       // 選用：開場取景倍率，小於 1 退遠。滑桿會讓零件跑出原本外框時才需要（檢視器只在開場與「重設視角」取景）
  frameBox: [[-172, 0, -30], [166, 234, 30]], // 選用：取景一定要放得下的範圍 [[最小 x, y, z], [最大 x, y, z]]，單位 mm，座標同 root。見「檢視器選項」
  controls: [                       // 可以操作的參數（檢視器會自動做成滑桿）
    { key: 'angle', label: '擺臂角度', min: 0, max: 180, step: 1, value: 90, unit: '°' }
  ],
  parts: [ { key: 'housing', label: '外殼', desc: '一句話說明這個零件做什麼' } ]
};
export function build(THREE) {
  // 回傳：
  return {
    root,            // THREE.Group，整件器材
    parts,           // { [partKey]: THREE.Object3D }，key 集合必須和 meta.parts 完全相同
    set(key, value), // 依 controls 改變狀態（例如擺臂轉角）；未知 key 忽略；不得丟例外
    highlight(key),  // 把某零件加亮（emissive），null 取消；不得丟例外
    dispose()        // 釋放所有 geometry 與 material
  };
}
```

## v2：拆解圖（新模型一律用 v2）
- `meta.version = 2`；每個 `meta.parts[i]` 多一個 `ex: [x, y, z]`：完全拆開時的位移，單位 mm，Y 朝上。留在原位的零件寫 `[0, 0, 0]`，至少一件。
- 一個零件裡有幾件要往不同方向退開時（例如「步進馬達」有三顆、隔震墊的橡膠有 12 層），加 `sub: { 物件名稱: [x, y, z] }`：那個物件跟著零件走 `ex` 之外，自己再多移動這一段。物件要設 `name`，名稱在零件裡不能重複。
- 拆開後刻意留在別的零件裡的（例如 Y 軸導螺桿留在底座），加 `inside: ['那個零件的 key']`，探針就不檢查這一對的外框重疊。
- 圖號預設指在零件中央附近；那裡會被別的零件擋住時，加 `pin: [x, y, z]`（組合、滑桿在預設值時的零件座標，mm）改指看得到的地方；檢視器會認定最近的那一片，之後跟著它移動。
- 變形後拆不開的模型（隔震墊），在 `controls` 那一項加 `rest: 0`：一拆開滑桿就回到這個值並鎖住，組回去才能再拉。
- 拆開全程（不只最後的位置）都不能互相穿過，用 `node tools/ltb3d/kinematics.mjs` 的「拆開全程的最大穿插」檢查，滑桿推到兩端再拆開也算在內；兩個不同顏色的面不可以剛好在同一個平面上，會互相閃爍，至少錯開 0.05 mm（機台 0.5～1 mm）。
- `parts` 的每個物件都必須是 `root` 的**直接子物件**（檢視器會在外面包一層群組來移動它），彼此不可巢狀。
- 拆開方向照實際組裝：同軸零件沿軸線依組裝順序排開，彼此不重疊、不穿過別的零件；完全拆開後最長邊 ≤ 原本 3 倍。
- 拆開後看得到原本藏在裡面的零件，所以外殼要做成真正中空的，內部零件要畫完整。
- `meta.parts` 的順序就是圖號順序。`label` 1～10 字、`desc` 8～45 字，國中生看得懂。
- 金屬用 `metalness` 0.6～1、`roughness` 0.25～0.5（檢視器有環境反射光）；塑膠 `metalness: 0`。圓柱、圓弧至少 32 段。

## 檢視器選項（頁面呼叫 `mount(容器, id, 選項)`）
- `hideParts: ['beam']`：這一頁用不到的零件不畫、不列在零件清單、不編號，其餘零件照順序重新編號。只支援程式模型（`mount`），`mountGLB` 沒有這個選項。
  對應的滑桿不會自動拿掉，頁面要自己加 `controls: false` 或避免用到。
- `zoom`：開場取景倍率，有寫就蓋過模型的 `meta.zoom`；兩個都沒寫就是 1（剛好放滿）。使用者自己縮放、拆開零件時會保留這個倍率。
- `meta.frameBox`（寫在模型裡，不是頁面選項）：滑桿會讓零件伸出開場外框時，把全部滑桿組合掃一遍，外框填在這裡。檢視器取景時連這個範圍一起放進畫面，並避開右上角的「重設視角」按鈕；沒寫的模型取景方式完全不變。和 `zoom` 擇一就好：`zoom` 只是整體退遠，`frameBox` 會算出剛好夠的距離。目前只有 `lever` 用到。
- 控制列固定有「前、側、上」三顆視角按鈕（手指上下滑是捲頁，模型的上面要靠按鈕看），`controls: false` 只拿掉參數滑桿。滾輪在模型上也是捲頁，按住 Ctrl／Command 才縮放；頁面上的操作說明要寫成一樣。

## 版本號（瀏覽器快取）
- 檢視器載入 `models/<id>.js` 時，會沿用自己網址上的 `?v=`。改過 `viewer.js` 或任何一支 `models/*.js`，都要把匯入 `viewer.js` 的 `?v=` 加 1，回訪的人才不會拿到快取裡的舊模型。
- 匯入 `viewer.js` 的地方有四個，要用同一個數字（數字不同會被當成兩支檢視器，重複載入）：`ltb-3d/auto.js`、`ltb-kit/pages/simple-machines-m3.js`、`ltb-kit/pages/mechatronics-m4.js`、高中站的 `ltb-kit/pages/peripherals-servo.js`。
- 這四支改了以後，引用它們的 HTML 也要更新 `?v=`。

## 硬性規則
- **檔案裡不能有 `import`、`require`、`fetch`、`XMLHttpRequest`、`document`、`window`、`navigator`、`localStorage`、`setTimeout`、`requestAnimationFrame`**。three.js 只用參數 `THREE`。
- 只用 three r160 有的 API（BoxGeometry、CylinderGeometry、ExtrudeGeometry、Shape、TorusGeometry、TubeGeometry、CatmullRomCurve3、LatheGeometry、MeshStandardMaterial、MeshPhysicalMaterial 等）。不載入貼圖、字型、外部模型。
- 座標：**Y 朝上、單位 mm**、器材底面在 y=0、x/z 置中；正面朝 +Z。
- 不同零件不可共用同一份材質：`highlight()` 是讓材質發光，共用的話點一個會亮一群。封閉的零件表面要朝外，不然只看得到背面（LatheGeometry 的斷面點：外圈往 +y 走、內圈往回走）。
- 三角面總數 ≤ 50,000；檔案 ≤ 60 KB；不可壓成一行（要人看得懂、每個零件有註解）。
- `set()` 在 min、max、中間值都能呼叫；呼叫後 `root` 外框仍是有限數字。
- 材質顏色用十六進位常數集中寫在檔頭 `const COLORS = {...}`。
- 不寫 AI 模型或工具名稱。

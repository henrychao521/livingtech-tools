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
- `parts` 的每個物件都必須是 `root` 的**直接子物件**（檢視器會在外面包一層群組來移動它），彼此不可巢狀。
- 拆開方向照實際組裝：同軸零件沿軸線依組裝順序排開，彼此不重疊、不穿過別的零件；完全拆開後最長邊 ≤ 原本 3 倍。
- 拆開後看得到原本藏在裡面的零件，所以外殼要做成真正中空的，內部零件要畫完整。
- `meta.parts` 的順序就是圖號順序。`label` 1～10 字、`desc` 8～45 字，國中生看得懂。
- 金屬用 `metalness` 0.6～1、`roughness` 0.25～0.5（檢視器有環境反射光）；塑膠 `metalness: 0`。圓柱、圓弧至少 32 段。

## 硬性規則
- **檔案裡不能有 `import`、`require`、`fetch`、`XMLHttpRequest`、`document`、`window`、`navigator`、`localStorage`、`setTimeout`、`requestAnimationFrame`**。three.js 只用參數 `THREE`。
- 只用 three r160 有的 API（BoxGeometry、CylinderGeometry、ExtrudeGeometry、Shape、TorusGeometry、TubeGeometry、CatmullRomCurve3、LatheGeometry、MeshStandardMaterial、MeshPhysicalMaterial 等）。不載入貼圖、字型、外部模型。
- 座標：**Y 朝上、單位 mm**、器材底面在 y=0、x/z 置中；正面朝 +Z。
- 三角面總數 ≤ 50,000；檔案 ≤ 60 KB；不可壓成一行（要人看得懂、每個零件有註解）。
- `set()` 在 min、max、中間值都能呼叫；呼叫後 `root` 外框仍是有限數字。
- 材質顏色用十六進位常數集中寫在檔頭 `const COLORS = {...}`。
- 不寫 AI 模型或工具名稱。

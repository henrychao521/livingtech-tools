// 拆開時一起移動的網格群：一個零件一組；零件裡有 sub（跟著零件走、自己再多移動一段的物件）時各自成一組。
// 位移和檢視器一樣：ex ＋ 一路往上每一層 sub 的位移。probe.mjs 和 kinematics.mjs 共用
export function movers(h) {
  const top = Object.values(h.parts)[0]; (h.root || top.parent || top).updateMatrixWorld(true);      // 滑桿剛動過時，外層群組的位置要先更新，網格的外框才會對
  return h.meta.parts.flatMap(p => {
    const top = h.parts[p.key], sub = p.sub || {}, groups = new Map();
    for (const n in sub) if (!top.getObjectByName(n)) throw new Error(`「${p.label}」裡找不到 sub 寫的物件 ${n}`);
    top.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      const names = []; for (let q = o; q && q !== top; q = q.parent) if (sub[q.name]) names.push(q.name);
      const id = names.join('/'); if (!groups.has(id)) groups.set(id, { key: p.key, label: p.label, name: id, ex: names.reduce((v, n) => v.map((x, k) => x + sub[n][k]), p.ex || [0, 0, 0]), meshes: [] });
      groups.get(id).meshes.push(o);
    });
    return [...groups.values()];
  });
}

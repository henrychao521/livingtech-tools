// 通用互動引擎 — 給所有平台共用
// 使用方式：Interactions.SequencePuzzle({...}), Interactions.HotspotHunt({...}), etc.
// 也接受舊參數別名：mountId（自動加 #）/ onPass（等同 onComplete）/ items[i] 為 {id,label} 物件
// 並把 SequencePuzzle / HotspotHunt / DiagnosisQuiz 暴露到 window 全域以便相容既有呼叫

window.Interactions = (function() {

  // ============================================================
  // 1. 步驟排序拼圖
  //    用法：把步驟陣列打亂，使用者拖曳排回正確順序
  // ============================================================
  function SequencePuzzle(opts = {}) {
    // 參數別名相容：mountId → container='#'+mountId；onPass → onComplete；items[i] 物件取 label
    const container = opts.container != null ? opts.container : (opts.mountId ? '#' + opts.mountId : null);
    const onComplete = opts.onComplete || opts.onPass;
    const title = opts.title || '把下方步驟排回正確順序';
    const items = (opts.items || []).map(it =>
      typeof it === 'string' ? it : (it && (it.label != null ? it.label : (it.text != null ? it.text : String(it.id)))))
      // 2026-09-26 審查：多個工具把正確順序的號碼寫進選項（`${i + 1}. 步驟`），照數字排就過關。
      // 顯示前去掉開頭的「1.」「2、」「③」這類序號；「3D 列印」這種開頭數字不動（數字後面要有標點才算序號）
      .map(t => String(t).replace(/^\s*(?:[(（]?\d{1,2}\s*(?:[.．](?!\d)|[、:：)）])|[①-⑳])\s*/, ''));

    const root = typeof container === 'string' ? document.querySelector(container) : container;
    if (!root) return;

    // 作答紀錄（sheet-log.js）：題目＝這組步驟（原始正確順序），作答＝第一次按「檢查答案」時排出的順序；
    // 通關時送出，沒通關就離開頁面也會送（sendOnLeave）。題號用「工具.模組.order」，同頁第二組起加序號
    const sheetKey = opts.sheetKey || ('order' + (SequencePuzzle._n = (SequencePuzzle._n || 0) + 1 > 1 ? SequencePuzzle._n : ''));
    const SLQ = window.SheetLog && window.SheetLog.quiz({
      kind: 'exercise', sendOnLeave: true,
      questions: [{ key: sheetKey, t: 'order', stem: title, items }]
    });

    // 打亂步驟
    // Fisher–Yates：sort(() => Math.random() - 0.5) 的分布不均，某些排列出現機率偏高
    const fisherYates = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
    const shuffled = fisherYates([...items.keys()]);
    const userOrder = shuffled.slice();
    let solved = false;

    // 先後限制（選用，2026-11-15）：opts.after[i]＝第 i 步（items 的原始序號，0 起算）一定要排在哪幾步之後；
    // 沒寫的步驟＝排在前一步之後。不給 after 就是原本的單一正解；給了之後，互不依賴的步驟怎麼排都算對
    // （寫法同 App 的「步驟排序 2.0」）。pre[i][j]＝true：第 j 步一定要在第 i 步之前（遞移閉包）
    const pre = opts.after ? (() => {
      const n = items.length, own = Object.prototype.hasOwnProperty;
      const direct = items.map((_, i) => own.call(opts.after, i) ? opts.after[i] : (i > 0 ? [i - 1] : []));
      return items.map((_, i) => {
        const row = items.map(() => false), st = direct[i].slice();
        while (st.length) { const k = st.pop(); if (k < 0 || k >= n || row[k]) continue; row[k] = true; st.push(...direct[k]); }
        return row;
      });
    })() : null;
    // 每一個排列位置放得對不對：有 after 時＝這一步和其他步驟沒有任何先後衝突；沒有 after 時＝放在原本的位置
    const placedOk = order => {
      if (!pre) return order.map((v, i) => v === i);
      const pos = []; order.forEach((c, p) => { pos[c] = p; });
      return order.map(c => order.every(o => !(pre[c][o] && pos[o] > pos[c]) && !(pre[o][c] && pos[c] > pos[o])));
    };

    root.innerHTML = `
      <div class="sp-wrapper" style="background:var(--bg-soft);border-radius:14px;padding:18px;border:1px solid var(--border)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
          <h4 style="margin:0;font-size:16px">🧩 ${title}</h4>
          <button class="sp-shuffle" style="background:#fff;border:1px solid var(--border);padding:6px 12px;border-radius:8px;font-size:12px;cursor:pointer;font-family:var(--font-sans)">↻ 重新洗牌</button>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:14px">按住 ⋮⋮ 上下拖曳（滑鼠、手指都可以），或點 ▲▼ 移動 → 排成正確順序後點「檢查答案」。</p>
        <ol class="sp-list" style="list-style:none;padding:0;margin:0"></ol>
        <div style="display:flex;gap:10px;margin-top:14px;justify-content:space-between">
          <div class="sp-feedback" style="flex:1;font-size:13px;display:flex;align-items:center"></div>
          <button class="sp-check btn btn-primary" style="padding:10px 22px">檢查答案</button>
        </div>
      </div>
    `;

    const listEl = root.querySelector('.sp-list');
    const feedbackEl = root.querySelector('.sp-feedback');

    function renderList() {
      listEl.innerHTML = userOrder.map((origIdx, displayIdx) => `
        <li class="sp-item" data-orig="${origIdx}" style="background:#fff;border:1.5px solid var(--border);border-radius:10px;padding:8px 10px 8px 14px;margin-bottom:8px;user-select:none;-webkit-user-select:none;display:flex;align-items:center;gap:10px;transition:background .15s,border-color .15s">
          <span style="font-size:11px;color:var(--text-muted);font-family:var(--font-mono);min-width:24px">${displayIdx + 1}.</span>
          <span style="flex:1;font-size:14px">${items[origIdx]}</span>
          <span class="sp-arrows" style="display:flex;flex-direction:column;gap:3px">
            <button type="button" class="sp-up" aria-label="上移一格" ${displayIdx === 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="sp-down" aria-label="下移一格" ${displayIdx === userOrder.length - 1 ? 'disabled' : ''}>▼</button>
          </span>
          <span class="sp-handle" title="按住拖曳" aria-hidden="true">⋮⋮</span>
        </li>
      `).join('');

      // 排序邏輯：▲▼ 按鈕（點按、鍵盤皆可）＋ ⋮⋮ 指針拖曳（滑鼠與觸控通用）
      listEl.querySelectorAll('.sp-item').forEach(li => {
        const idxOf = () => userOrder.indexOf(parseInt(li.dataset.orig));
        const swap = (i, j) => {
          [userOrder[i], userOrder[j]] = [userOrder[j], userOrder[i]];
          renderList();
          if (typeof SoundFX !== 'undefined') SoundFX.click();
        };
        li.querySelector('.sp-up').addEventListener('click', () => { const i = idxOf(); if (i > 0) swap(i, i - 1); });
        li.querySelector('.sp-down').addEventListener('click', () => { const i = idxOf(); if (i < userOrder.length - 1) swap(i, i + 1); });

        const handle = li.querySelector('.sp-handle');
        handle.addEventListener('pointerdown', e => {
          e.preventDefault();
          li.classList.add('sp-dragging');
          try { handle.setPointerCapture(e.pointerId); } catch (_) {}

          const move = ev => {
            for (const other of listEl.querySelectorAll('.sp-item')) {
              if (other === li) continue;
              const r = other.getBoundingClientRect();
              if (ev.clientY > r.top && ev.clientY < r.bottom) {
                listEl.insertBefore(li, ev.clientY > r.top + r.height / 2 ? other.nextSibling : other);
                break;
              }
            }
          };
          const up = () => {
            handle.removeEventListener('pointermove', move);
            handle.removeEventListener('pointerup', up);
            handle.removeEventListener('pointercancel', up);
            // 以 DOM 目前順序回寫 userOrder，再重繪編號
            const newOrder = [...listEl.querySelectorAll('.sp-item')].map(el => parseInt(el.dataset.orig));
            userOrder.splice(0, userOrder.length, ...newOrder);
            renderList();
          };
          handle.addEventListener('pointermove', move);
          handle.addEventListener('pointerup', up);
          handle.addEventListener('pointercancel', up);
        });
      });
    }
    renderList();

    root.querySelector('.sp-shuffle').addEventListener('click', () => {
      fisherYates(userOrder);
      renderList();
      feedbackEl.innerHTML = '';
      solved = false;
    });

    root.querySelector('.sp-check').addEventListener('click', () => {
      const okList = placedOk(userOrder);
      const correct = okList.every(Boolean);
      if (SLQ) { SLQ.answer(sheetKey, userOrder.slice(), pre ? { ok: correct } : undefined); if (correct) SLQ.finish(); }
      if (correct) {
        feedbackEl.innerHTML = '<span style="color:var(--success);font-weight:700">✓ 排序正確！</span>';
        listEl.querySelectorAll('.sp-item').forEach(li => {
          li.style.background = 'var(--success-light)';
          li.style.borderColor = 'var(--success)';
        });
        if (!solved) {
          solved = true;
          if (typeof SoundFX !== 'undefined') SoundFX.win();
          if (onComplete) onComplete();
        }
      } else {
        const correctCount = okList.filter(Boolean).length;
        feedbackEl.innerHTML = `<span style="color:var(--danger)">✗ 還有錯誤（${correctCount} / ${items.length} 正確）</span>`;
        if (typeof SoundFX !== 'undefined') SoundFX.error();
        // 高亮對的、標紅錯的
        listEl.querySelectorAll('.sp-item').forEach((li, displayIdx) => {
          if (okList[displayIdx]) {
            li.style.background = 'var(--success-light)';
            li.style.borderColor = 'var(--success)';
          } else {
            li.style.background = 'var(--danger-light)';
            li.style.borderColor = 'var(--danger)';
          }
        });
        setTimeout(() => listEl.querySelectorAll('.sp-item').forEach(li => {
          li.style.background = '#fff';
          li.style.borderColor = 'var(--border)';
        }), 1500);
      }
    });
  }

  // ============================================================
  // 2. 熱點獵殺：給一張圖，學生點出所有「問題位置」
  //    options: { container, image, hotspots: [{x, y, r, label}], targetText, onAllFound }
  // ============================================================
  // stageMaxWidth（選用，2026-11-15）：圖有 max-width、比外框窄時，把圖和熱點一起放進同寬的 .hh-stage，
  // 熱點的 x／y 百分比就和圖用同一個座標系（不受外框 padding、置中留白影響）；不給就照舊疊在 .hh-image 上
  function HotspotHunt({ container, imageHTML, hotspots, instruction = '點出圖中所有問題位置', onAllFound, sheetKey = 'hunt', stageMaxWidth }) {
    const root = typeof container === 'string' ? document.querySelector(container) : container;
    if (!root) return;

    const found = new Set();
    // 作答紀錄：整張圖算一題（遊戲），全部找到時送出；點到沒問題的地方算一次失誤，零失誤才算「一次就對」
    let misses = 0;
    const SLQ = window.SheetLog && window.SheetLog.quiz({
      kind: 'game', sendOnLeave: true,
      questions: [{ key: sheetKey, t: 'game', stem: instruction + '：' + hotspots.map(h => h.label).join('、') }]
    });

    root.innerHTML = `
      <div class="hh-wrapper" style="background:var(--bg-soft);border-radius:14px;padding:18px;border:1px solid var(--border)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h4 style="margin:0;font-size:16px">🎯 ${instruction}</h4>
          <span class="hh-progress" style="font-size:13px;color:var(--text-muted)">已找到 0 / ${hotspots.length}</span>
        </div>
        <div class="hh-image" style="position:relative;background:#fff;border-radius:10px;padding:8px;border:1px solid var(--border);overflow:hidden">
          ${stageMaxWidth ? `<div class="hh-stage" style="position:relative;max-width:${stageMaxWidth}px;margin:0 auto">${imageHTML}</div>` : imageHTML}
        </div>
        <div class="hh-feedback" aria-live="polite" style="margin-top:12px;font-size:13px;min-height:32px"></div>
      </div>
    `;

    const imgEl = root.querySelector(stageMaxWidth ? '.hh-stage' : '.hh-image');
    const progressEl = root.querySelector('.hh-progress');
    const feedbackEl = root.querySelector('.hh-feedback');

    // 渲染熱點（透明圓圈疊在圖上）
    hotspots.forEach((h, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hh-dot';
      dot.dataset.idx = i;
      // 報讀軟體要有名稱，但不能直接唸出答案：找到之前只說第幾個位置
      dot.setAttribute('aria-label', `檢查位置 ${i + 1}`);
      dot.style.cssText = `position:absolute;left:${h.x}%;top:${h.y}%;width:${h.r || 8}%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,0);border:2px dashed transparent;cursor:pointer;transform:translate(-50%,-50%);transition:all .2s`;
      dot.addEventListener('mouseenter', () => { if (!found.has(i)) dot.style.background = 'rgba(255,255,255,.15)'; });
      dot.addEventListener('mouseleave', () => { if (!found.has(i)) dot.style.background = 'rgba(255,255,255,0)'; });
      dot.addEventListener('click', () => {
        if (found.has(i)) return;
        found.add(i);
        dot.style.background = 'rgba(34,197,94,.45)';
        dot.style.borderColor = '#16a34a';
        dot.style.borderStyle = 'solid';
        dot.setAttribute('aria-label', `已找到：${h.label}`);
        progressEl.textContent = `已找到 ${found.size} / ${hotspots.length}`;
        feedbackEl.innerHTML = `<div style="background:var(--success-light);color:#15803d;padding:8px 12px;border-radius:8px;border-left:3px solid var(--success)">✓ <strong>${h.label}</strong> — ${h.explanation || ''}</div>`;
        if (typeof SoundFX !== 'undefined') SoundFX.success();
        if (found.size === hotspots.length) {
          if (typeof SoundFX !== 'undefined') SoundFX.win();
          feedbackEl.innerHTML = `<div style="background:var(--success-light);color:#15803d;padding:12px;border-radius:8px;border-left:4px solid var(--success);font-weight:700">🏆 全部找到！你掌握了找出問題的能力。</div>`;
          if (SLQ) { SLQ.answer(sheetKey, misses === 0, { tries: misses + 1 }); SLQ.finish(); }
          if (onAllFound) onAllFound();
        }
      });
      imgEl.appendChild(dot);
    });

    // 點到空處 → 提示
    imgEl.addEventListener('click', e => {
      if (e.target.classList.contains('hh-dot')) return;
      if (found.size < hotspots.length) misses++;
      const rect = imgEl.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width * 100);
      const cy = ((e.clientY - rect.top) / rect.height * 100);
      // 顯示一個短暫的「沒問題」標記
      const miss = document.createElement('div');
      miss.style.cssText = `position:absolute;left:${cx}%;top:${cy}%;width:24px;height:24px;border-radius:50%;background:rgba(220,38,38,.4);transform:translate(-50%,-50%);pointer-events:none;animation:fadeOut 1s forwards`;
      imgEl.appendChild(miss);
      setTimeout(() => miss.remove(), 1000);
      if (typeof SoundFX !== 'undefined') SoundFX.click();
    });
  }

  // ============================================================
  // 3. 多選題快答（用於診斷類）
  //    options: { container, question, image, options: [{text, correct, explain}] }
  // ============================================================
  function DiagnosisQuiz({ container, question, image, options, onAnswer }) {
    const root = typeof container === 'string' ? document.querySelector(container) : container;
    if (!root) return;

    root.innerHTML = `
      <div style="background:var(--bg-soft);border-radius:14px;padding:18px;border:1px solid var(--border)">
        <h4 style="margin-bottom:14px;font-size:16px">🔍 ${question}</h4>
        ${image ? `<div style="background:#fff;border-radius:10px;padding:12px;margin-bottom:14px;border:1px solid var(--border);text-align:center">${image}</div>` : ''}
        <div class="dq-options" style="display:grid;grid-template-columns:1fr;gap:8px"></div>
        <div class="dq-feedback" style="margin-top:12px;font-size:13px;min-height:24px"></div>
      </div>
    `;

    const optsEl = root.querySelector('.dq-options');
    const feedbackEl = root.querySelector('.dq-feedback');
    let answered = false;

    options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.style.cssText = 'background:#fff;border:2px solid var(--border);border-radius:10px;padding:12px 16px;font-size:14px;text-align:left;cursor:pointer;font-family:var(--font-sans);transition:all .2s';
      btn.innerHTML = `<strong>${String.fromCharCode(65 + i)}.</strong> ${opt.text}`;
      btn.addEventListener('mouseenter', () => { if (!answered) btn.style.borderColor = 'var(--primary)'; });
      btn.addEventListener('mouseleave', () => { if (!answered) btn.style.borderColor = 'var(--border)'; });
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        // 標記所有選項
        optsEl.querySelectorAll('button').forEach((b, j) => {
          b.disabled = true;
          if (options[j].correct) {
            b.style.background = 'var(--success-light)';
            b.style.borderColor = 'var(--success)';
            b.style.color = '#15803d';
          } else if (j === i) {
            b.style.background = 'var(--danger-light)';
            b.style.borderColor = 'var(--danger)';
            b.style.color = '#a72d2d';
          }
        });
        const isCorrect = opt.correct;
        feedbackEl.innerHTML = `<div style="background:${isCorrect ? 'var(--success-light)' : 'var(--danger-light)'};color:${isCorrect ? '#15803d' : '#a72d2d'};padding:10px 14px;border-radius:8px;border-left:3px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}">${isCorrect ? '✓ 答對！' : '✗ 不正確。'} ${opt.explain || options.find(o => o.correct)?.explain || ''}</div>`;
        if (typeof SoundFX !== 'undefined') (isCorrect ? SoundFX.success : SoundFX.error)();
        if (onAnswer) onAnswer(isCorrect, i);
      });
      optsEl.appendChild(btn);
    });
  }

  return { SequencePuzzle, HotspotHunt, DiagnosisQuiz };
})();

// 全域別名（修復既有以 typeof SequencePuzzle === 'function' 偵測的呼叫端：hand-tools / drill / mechanism 等 M3）
window.SequencePuzzle = window.Interactions.SequencePuzzle;
window.HotspotHunt = window.Interactions.HotspotHunt;
window.DiagnosisQuiz = window.Interactions.DiagnosisQuiz;

// 共用樣式
if (!document.getElementById('interactions-style')) {
  const style = document.createElement('style');
  style.id = 'interactions-style';
  style.textContent = `
    @keyframes fadeOut { from { opacity: .9; transform: translate(-50%,-50%) scale(1); } to { opacity: 0; transform: translate(-50%,-50%) scale(2); } }
    .sp-handle { cursor: grab; touch-action: none; padding: 10px 8px; color: var(--text-light); font-size: 16px; line-height: 1; }
    .sp-item.sp-dragging { opacity: .5; border-color: var(--primary) !important; cursor: grabbing; }
    .sp-item.sp-dragging .sp-handle { cursor: grabbing; }
    .sp-arrows button { border: 1px solid var(--border); background: var(--bg-soft); border-radius: 6px; min-width: 30px; min-height: 22px; font-size: 9px; cursor: pointer; color: var(--text-muted); padding: 0; }
    .sp-arrows button:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
    .sp-arrows button:focus-visible { outline: 2px solid var(--primary); outline-offset: 1px; }
    .sp-arrows button:disabled { opacity: .25; cursor: default; }
    .hh-dot:focus-visible { outline: 2px dashed var(--primary); outline-offset: 2px; }
  `;
  document.head.appendChild(style);
}

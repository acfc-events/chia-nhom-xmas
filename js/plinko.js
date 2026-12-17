// Plinko trên <canvas>. Nhóm đã được chia TRƯỚC, hiệu ứng chỉ diễn lại kết quả
// => luôn đúng nhóm, luôn đều người, không phụ thuộc vật lý.
import { textOn, shortName, shuffle } from './util.js';

const easeIn = t => t * t;
const easeOutBack = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

export function runPlinko(canvas, players, groups, opts = {}) {
  const duration = opts.duration || 10000;
  const sound = opts.sound !== false;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = canvas.clientWidth, H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const G = groups.length;
  const N = players.length;
  const L = 48;                       // số nửa-bước ngang
  const R = 12;                       // số hàng chốt
  const marginX = W * 0.035;
  const boardW = W - marginX * 2;
  const hs = boardW / L;
  const xOf = p => marginX + p * hs;
  const topY = H * 0.13;
  const binTop = H * 0.66;
  const binBottom = H * 0.975;
  const labelH = Math.max(34, H * 0.05);
  const rowH = (binTop - topY - H * 0.03) / R;
  const pegY = r => topY + rowH * (r + 0.6);
  const pegR = Math.max(2.5, Math.min(hs, rowH) * 0.11);

  // ----- đếm số người mỗi nhóm & bán kính bi vừa hộp
  const counts = new Array(G).fill(0);
  players.forEach(p => counts[p.group]++);
  const maxCount = Math.max(1, ...counts);
  const binW = boardW / G;
  const innerW = binW - Math.max(10, binW * 0.08);
  const innerH = (binBottom - binTop) - labelH - 10;
  let rb = Math.min(hs * 0.7, rowH * 0.42, 26);
  let perRow;
  for (; rb > 4; rb -= 0.5) {
    perRow = Math.max(1, Math.floor(innerW / (rb * 2.1)));
    const rows = Math.ceil(maxCount / perRow);
    if (rows * rb * 2.1 <= innerH) break;
  }
  const gap = rb * 2.1;

  // ----- lập đường đi cho từng bi
  const ballYOnRow = r => pegY(r) - pegR - rb;
  const spread = duration * 0.42;
  const entryDur = 380, finalDur = 650;
  const perBall = duration - spread - 350;
  const stepDur = (perBall - entryDur - finalDur) / (R - 1);

  const order = shuffle(players.slice());
  const balls = order.map((pl, i) => {
    const k = pl.group;
    // ô đích trong hộp k: cùng tính chẵn lẻ với R
    const lo = Math.ceil(k * L / G + 1), hi = Math.floor((k + 1) * L / G - 1);
    const cands = []; for (let p = lo; p <= hi; p++) if (p % 2 === R % 2) cands.push(p);
    const target = cands[Math.floor(Math.random() * cands.length)] ?? Math.round((k + .5) * L / G);
    // điểm thả: số chẵn, cách đích tối đa R
    const starts = []; for (let p = Math.max(0, target - R); p <= Math.min(L, target + R); p++) if (p % 2 === 0) starts.push(p);
    let p = starts[Math.floor(Math.random() * starts.length)];
    const path = [p];
    for (let r = 0; r < R; r++) {
      const remain = R - r - 1;
      const opts2 = [-1, 1].filter(d => p + d >= 0 && p + d <= L && Math.abs(target - (p + d)) <= remain);
      p += opts2[Math.floor(Math.random() * opts2.length)];
      path.push(p);
    }
    const start = (i / Math.max(1, N - 1)) * spread + Math.random() * 120;
    return {
      label: shortName(pl.name), group: k, path, start,
      end: start + entryDur + stepDur * (R - 1) + finalDur, lastSeg: -1, slot: 0
    };
  });

  // vị trí xếp trong hộp theo thứ tự rơi xuống
  const landed = new Array(G).fill(0);
  const binX = k => marginX + k * binW;
  balls.slice().sort((a, b) => a.end - b.end).forEach(b => {
    const j = landed[b.group]++;
    const total = counts[b.group];
    const row = Math.floor(j / perRow), col = j % perRow;
    const inRow = Math.min(perRow, total - row * perRow);
    const rowW = inRow * gap;
    b.sx = binX(b.group) + binW / 2 - rowW / 2 + gap / 2 + col * gap;
    b.sy = binBottom - 8 - rb - row * gap;
  });

  // ----- nền tĩnh vẽ 1 lần
  const bg = document.createElement('canvas');
  bg.width = canvas.width; bg.height = canvas.height;
  const b2 = bg.getContext('2d'); b2.setTransform(dpr, 0, 0, dpr, 0, 0);
  const grd = b2.createRadialGradient(W / 2, 0, 50, W / 2, H * 0.3, H * 1.1);
  grd.addColorStop(0, '#A3243B'); grd.addColorStop(0.5, '#89192D'); grd.addColorStop(1, '#5E0E1E');
  b2.fillStyle = grd; b2.fillRect(0, 0, W, H);
  // chốt
  const pegs = [];
  for (let r = 0; r < R; r++) for (let p = r % 2; p <= L; p += 2) pegs.push({ r, p, x: xOf(p), y: pegY(r), hit: -1e9 });
  b2.fillStyle = 'rgba(233,196,106,.95)';
  pegs.forEach(g => { b2.beginPath(); b2.arc(g.x, g.y, pegR, 0, Math.PI * 2); b2.fill(); });
  // hộp quà
  const fontBody = `'Patrick Hand', sans-serif`;
  const fontTitle = `'Yeseva One', Georgia, serif`;
  for (let k = 0; k < G; k++) {
    const g = groups[k], x = binX(k) + 5, w = binW - 10;
    b2.fillStyle = hexA(g.color, 0.16);
    roundRect(b2, x, binTop + labelH, w, binBottom - binTop - labelH, 12); b2.fill();
    b2.strokeStyle = hexA(g.color, 0.9); b2.lineWidth = 2.5; b2.stroke();
    // nhãn
    b2.fillStyle = g.color;
    roundRect(b2, x, binTop, w, labelH - 4, 10); b2.fill();
    b2.fillStyle = textOn(g.color);
    b2.textAlign = 'left'; b2.textBaseline = 'middle';
    const fs = Math.min(labelH * 0.5, w / Math.max(6, g.name.length * 0.62 + 3));
    b2.font = `${fs}px ${fontTitle}`;
    b2.fillText(g.name, x + 10, binTop + (labelH - 4) / 2 + 1, w - 60);
  }
  // vạch ngăn giữa hộp nối lên bảng
  b2.strokeStyle = 'rgba(251,244,232,.22)'; b2.lineWidth = 2;
  for (let k = 1; k < G; k++) { b2.beginPath(); b2.moveTo(binX(k), binTop - rowH * 0.6); b2.lineTo(binX(k), binTop); b2.stroke(); }

  // ----- âm thanh nhẹ
  let ac = null, lastTick = 0;
  if (sound) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; } }
  const tick = (now) => {
    if (!ac || now - lastTick < 35) return; lastTick = now;
    const o = ac.createOscillator(), gn = ac.createGain();
    o.type = 'triangle'; o.frequency.value = 1400 + Math.random() * 900;
    gn.gain.setValueAtTime(0.035, ac.currentTime); gn.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.06);
    o.connect(gn).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.07);
  };
  const chime = () => {
    if (!ac) return;
    [523, 659, 784, 1047].forEach((f, i) => {
      const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime + i * 0.12;
      o.type = 'sine'; o.frequency.value = f;
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.12, t + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + 1);
    });
  };
  const pegMap = new Map(pegs.map(g => [g.r * 1000 + g.p, g]));

  // ----- vẽ từng khung hình
  return new Promise(resolve => {
    const t0 = performance.now();
    const shown = new Array(G).fill(0);
    let raf;
    const frame = now => {
      const t = now - t0;
      ctx.drawImage(bg, 0, 0, W, H);

      // chốt sáng khi bị chạm
      for (const g of pegs) {
        const a = 1 - (t - g.hit) / 260;
        if (a > 0) {
          ctx.fillStyle = `rgba(255,246,214,${a})`;
          ctx.beginPath(); ctx.arc(g.x, g.y, pegR * (1.6 + a), 0, Math.PI * 2); ctx.fill();
        }
      }

      shown.fill(0);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `${Math.max(8, rb * 0.72)}px ${fontBody}`;
      for (const b of balls) {
        if (t < b.start) continue;
        let x, y, done = false;
        const lt = t - b.start;
        if (lt < entryDur) {
          const u = easeIn(lt / entryDur);
          x = xOf(b.path[0]); y = -rb + (ballYOnRow(0) + rb) * u;
        } else if (lt < entryDur + stepDur * (R - 1)) {
          const s = (lt - entryDur) / stepDur, i = Math.floor(s), u = s - i;
          if (i !== b.lastSeg) {
            b.lastSeg = i;
            const pg = pegMap.get(i * 1000 + b.path[i]); if (pg) pg.hit = t;
            tick(now);
          }
          const xa = xOf(b.path[i]), xb = xOf(b.path[i + 1]);
          const ya = ballYOnRow(i), yb = ballYOnRow(i + 1);
          x = xa + (xb - xa) * u;
          y = ya + (yb - ya) * u * u - rowH * 0.55 * 4 * u * (1 - u) * (1 - u);
        } else if (lt < b.end - b.start) {
          if (b.lastSeg !== R - 1) { b.lastSeg = R - 1; const pg = pegMap.get((R - 1) * 1000 + b.path[R - 1]); if (pg) pg.hit = t; tick(now); }
          const u = (lt - entryDur - stepDur * (R - 1)) / finalDur;
          const xa = xOf(b.path[R - 1]), ya = ballYOnRow(R - 1);
          const e = easeOutBack(Math.min(1, u));
          x = xa + (b.sx - xa) * Math.min(1, u * 1.15);
          y = ya + (b.sy - ya) * e;
        } else { x = b.sx; y = b.sy; done = true; }

        if (done) shown[b.group]++;
        const col = done ? groups[b.group].color : '#FBF4E8';
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x, y, rb, 0, Math.PI * 2); ctx.fill();
        if (!done) {
          ctx.fillStyle = '#C9973A'; ctx.fillRect(x - rb * 0.28, y - rb - rb * 0.22, rb * 0.56, rb * 0.3);
          ctx.strokeStyle = 'rgba(201,151,58,.9)'; ctx.lineWidth = 1.5; ctx.stroke();
        }
        if (rb >= 9) { ctx.fillStyle = done ? textOn(col) : '#7A1628'; ctx.fillText(b.label, x, y + 1, rb * 1.9); }
      }

      // số người trên nhãn
      ctx.textAlign = 'right'; ctx.font = `${labelH * 0.5}px ${fontBody}`;
      for (let k = 0; k < G; k++) {
        ctx.fillStyle = textOn(groups[k].color);
        ctx.fillText(String(shown[k]), binX(k) + binW - 16, binTop + (labelH - 4) / 2 + 1);
      }

      if (t < duration) raf = requestAnimationFrame(frame);
      else { chime(); setTimeout(() => { if (ac) ac.close(); }, 1500); resolve(); }
    };
    raf = requestAnimationFrame(frame);
  });
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function hexA(hex, a) {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.substr(0, 2), 16)},${parseInt(h.substr(2, 2), 16)},${parseInt(h.substr(4, 2), 16)},${a})`;
}

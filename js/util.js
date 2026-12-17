export function makeSnow(n = 18) {
  const box = document.createElement('div');
  box.className = 'snow';
  const flakes = ['❄', '❅', '❆', '•'];
  for (let i = 0; i < n; i++) {
    const f = document.createElement('i');
    f.textContent = flakes[i % flakes.length];
    f.style.left = Math.random() * 100 + 'vw';
    f.style.fontSize = (8 + Math.random() * 14) + 'px';
    f.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
    f.style.animationDuration = (9 + Math.random() * 12) + 's';
    f.style.animationDelay = (-Math.random() * 20) + 's';
    f.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    box.appendChild(f);
  }
  document.body.prepend(box);
}

// Chữ đen hay trắng trên nền màu
export function textOn(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#3A1218' : '#FFFFFF';
}

// "Nguyễn Thị Mai" -> "Mai"
export function shortName(full) {
  const parts = String(full || '').trim().split(/\s+/);
  return parts[parts.length - 1] || '?';
}

export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

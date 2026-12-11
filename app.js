'use strict';
/* Paleta Pro · Juano Labs · @diegx_xd_gl */
const $ = id => document.getElementById(id);
const N = 5;

/* ---------- color ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hsl2hex(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hex2hsl(hex) {
  let [r, g, b] = hex2rgb(hex).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
}
function lum(hex) { return hex2rgb(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); }
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const tinta = hex => (lum(hex) > .38 ? '#111111' : '#ffffff');
function nombre(hex) {
  const [h, s, l] = hex2hsl(hex);
  if (l > 92) return 'Blanco roto'; if (l < 10) return 'Casi negro'; if (s < 10) return l > 55 ? 'Gris claro' : 'Gris carbón';
  const nombres = [[15, 'Rojo'], [40, 'Naranja'], [62, 'Ámbar'], [80, 'Amarillo'], [150, 'Verde'], [185, 'Turquesa'], [210, 'Celeste'], [250, 'Azul'], [285, 'Violeta'], [330, 'Magenta'], [360, 'Rosa']];
  const base = nombres.find(([lim]) => h < lim)[1];
  return (l > 72 ? base + ' pastel' : l < 32 ? base + ' profundo' : s > 80 ? base + ' vibrante' : base);
}

/* ---------- generadores ---------- */
const R = (a, b) => a + Math.random() * (b - a);
const MODOS = {
  'Aleatoria': () => { const h = R(0, 360); return Array.from({ length: N }, (_, i) => [h + i * R(20, 75), R(45, 90), R(25, 85)]); },
  'Análoga': () => { const h = R(0, 360), s = R(55, 85); return Array.from({ length: N }, (_, i) => [h + (i - 2) * 22, s, 20 + i * 15]); },
  'Complementaria': () => { const h = R(0, 360); return [[h, 70, 22], [h, 65, 45], [h, 30, 92], [h + 180, 80, 58], [h + 180, 70, 35]]; },
  'Triádica': () => { const h = R(0, 360); return [[h, 75, 50], [h, 40, 90], [h + 120, 70, 55], [h + 240, 70, 50], [h + 240, 50, 18]]; },
  'Mono': () => { const h = R(0, 360), s = R(40, 80); return Array.from({ length: N }, (_, i) => [h, s, 12 + i * 19]); },
  'Pastel': () => { const h = R(0, 360); return Array.from({ length: N }, (_, i) => [h + i * 55, R(55, 80), R(78, 88)]); },
  'Neón': () => { const h = R(0, 360); return [[h, 100, 55], [h + 70, 100, 55], [h + 160, 100, 50], [h, 40, 8], [h + 30, 15, 95]]; }
};

let colores = [], bloqueados = Array(N).fill(false), modo = 'Aleatoria', historial = [], texto = 0, fondo = 4, formato = 'css';

function generar(registrar = true) {
  if (registrar && colores.length) historial.push(colores.slice());
  const nuevos = MODOS[modo]().map(([h, s, l]) => hsl2hex(h, clamp(s, 0, 100), clamp(l, 0, 100)));
  colores = nuevos.map((c, i) => (bloqueados[i] && colores[i] ? colores[i] : c));
  elegirContraste(); pintar();
}
function elegirContraste() {
  let mejor = [0, 1, 0];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) { const r = contraste(colores[i], colores[j]); if (r > mejor[2]) mejor = [i, j, r]; }
  texto = mejor[0]; fondo = mejor[1];
}

/* ---------- UI ---------- */
$('modos').replaceChildren(...Object.keys(MODOS).map(m => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = m; b.setAttribute('aria-pressed', String(m === modo));
  b.onclick = () => { modo = m; $('modos').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); generar(); }; return b;
}));

function pintar() {
  $('paleta').replaceChildren(...colores.map((c, i) => {
    const d = document.createElement('div'); d.className = 'sw' + (bloqueados[i] ? ' locked' : ''); d.style.background = c; d.style.color = tinta(c);
    const tools = document.createElement('div'); tools.className = 'tools';
    const lk = document.createElement('button'); lk.type = 'button'; lk.textContent = bloqueados[i] ? '🔒' : '🔓'; lk.setAttribute('aria-label', (bloqueados[i] ? 'Desbloquear ' : 'Bloquear ') + c);
    lk.onclick = () => { bloqueados[i] = !bloqueados[i]; pintar(); };
    const ed = document.createElement('label'); ed.textContent = '🎚️'; ed.setAttribute('aria-label', 'Editar ' + c);
    const inp = document.createElement('input'); inp.type = 'color'; inp.value = c; inp.oninput = e => { colores[i] = e.target.value; d.style.background = e.target.value; };
    inp.onchange = () => pintar(); ed.append(inp);
    tools.append(lk, ed);
    const hx = document.createElement('button'); hx.type = 'button'; hx.className = 'hex'; hx.textContent = c.toUpperCase().slice(1); hx.setAttribute('aria-label', 'Copiar ' + c);
    hx.onclick = () => JL.copy(c.toUpperCase(), c.toUpperCase() + ' copiado ✓');
    const nm = document.createElement('span'); nm.className = 'name'; nm.textContent = nombre(c);
    d.append(tools, hx, nm); return d;
  }));
  minis('mTexto', () => texto, v => (texto = v)); minis('mFondo', () => fondo, v => (fondo = v));
  pintarContraste(); pintarCodigo();
  history.replaceState(null, '', '#' + colores.map(c => c.slice(1)).join('-'));
}
function minis(id, get, set) {
  $(id).replaceChildren(...colores.map((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-pressed', String(get() === i)); b.setAttribute('aria-label', c);
    b.onclick = () => { set(i); pintar(); }; return b;
  }));
}
function pintarContraste() {
  const a = colores[texto], b = colores[fondo], r = contraste(a, b);
  $('cprev').style.background = b; $('cprev').style.color = a;
  $('ratio').textContent = r.toFixed(2) + ':1';
  const tests = [['AA texto', r >= 4.5], ['AAA texto', r >= 7], ['AA grande', r >= 3]];
  $('badges').replaceChildren(...tests.map(([t, ok]) => { const s = document.createElement('span'); s.className = 'badge ' + (ok ? 'y' : 'n'); s.textContent = (ok ? '✓ ' : '✗ ') + t; return s; }));
}
const NOMBRES = ['primario', 'secundario', 'acento', 'claro', 'oscuro'];
function codigo() {
  if (formato === 'tw') return "// tailwind.config.js\ntheme: {\n  extend: {\n    colors: {\n" + colores.map((c, i) => "      '" + NOMBRES[i] + "': '" + c + "',").join('\n') + '\n    }\n  }\n}';
  if (formato === 'json') return JSON.stringify(Object.fromEntries(colores.map((c, i) => [NOMBRES[i], c])), null, 2);
  return ':root {\n' + colores.map((c, i) => '  --color-' + NOMBRES[i] + ': ' + c + ';').join('\n') + '\n}';
}
function pintarCodigo() { $('codigo').textContent = codigo(); }
$('formatos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; formato = b.dataset.f; $('formatos').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); pintarCodigo(); });
$('copiarCodigo').onclick = () => JL.copy(codigo(), 'Código copiado ✓');
$('enlace').onclick = () => JL.copy(JL.here + location.hash, 'Enlace de la paleta copiado ✓');
$('generar').onclick = () => generar();
$('deshacer').onclick = () => { if (historial.length) { colores = historial.pop(); pintar(); } };
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) { if ((e.ctrlKey || e.metaKey) && e.key === 'z') $('deshacer').click(); return; }
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); generar(); }
});

/* guardar */
const LS = 'paleta-pro-guardadas';
const guardadas = () => { try { return JSON.parse(localStorage.getItem(LS)) || []; } catch { return []; } };
function pintarGuardadas() {
  const l = guardadas(); $('savedBox').hidden = !l.length;
  $('saved').replaceChildren(...l.map(p => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Cargar ' + p.join(' '));
    p.forEach(c => { const i = document.createElement('i'); i.style.background = c; b.append(i); });
    b.onclick = () => { historial.push(colores.slice()); colores = p.slice(); pintar(); }; return b;
  }));
}
$('guardar').onclick = () => { const l = guardadas(); l.unshift(colores.slice()); localStorage.setItem(LS, JSON.stringify(l.slice(0, 18))); pintarGuardadas(); JL.toast('Paleta guardada ⭐'); };

$('historia').onclick = () => {
  const c = JL.storyCard({
    kicker: 'Paleta del día', title: nombre(colores[0]) + ' + ' + nombre(colores[3]), drawH: 900,
    draw(g, box, { rr }) {
      const h = box.h / N;
      colores.forEach((col, i) => {
        g.fillStyle = col; rr(g, box.x, box.y + i * h + 8, box.w, h - 16, 28); g.fill();
        g.fillStyle = tinta(col); g.font = '800 54px ui-monospace,Consolas,monospace'; g.textAlign = 'left';
        g.fillText(col.toUpperCase(), box.x + 44, box.y + i * h + h / 2 + 18);
        g.textAlign = 'right'; g.font = '600 36px system-ui,sans-serif'; g.fillText(nombre(col), box.x + box.w - 44, box.y + i * h + h / 2 + 12);
      });
    },
    sub: 'Guárdala para tu próximo diseño 🎨'
  });
  JL.shareImage(c, 'paleta-' + colores.map(x => x.slice(1)).join('-') + '.png', 'Mi paleta');
};

/* inicio: desde el enlace o nueva */
const desdeHash = location.hash.slice(1).split('-').filter(h => /^[0-9a-f]{6}$/i.test(h));
if (desdeHash.length === N) { colores = desdeHash.map(h => '#' + h.toLowerCase()); elegirContraste(); pintar(); } else generar(false);
pintarGuardadas();

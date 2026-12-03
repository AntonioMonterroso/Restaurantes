import { objeto } from '../../js/dibujos.js';
import { icono } from './iconos.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const html = document.documentElement;
const ICONO = { caja: 'recibo', cocina: 'chef', equipo: 'personas', presentar: 'pantalla', portal: 'cubiertos' };
const DIBUJO = { caja: 'caja', cocina: 'cocina', duenio: 'duenio', equipo: 'mesa' };
const ITEMS = '.kpi, .mesa, .ticket, .rol, .check, .alerta-caja, .cola-item, .pagina > *, .contenido > *, .kds-cab, .plato, .cli-cab, .cli-aler, .estado-pedido, .cli-sec-cab, .cli-res > *';
const ganchos = new Set();
let reloj = null;

export function alDecorar(fn) { ganchos.add(fn); return () => ganchos.delete(fn); }

export function entrada() {
  clearTimeout(reloj);
  html.dataset.entrada = '1';
  reloj = setTimeout(() => { delete html.dataset.entrada; }, 1100);
}

function contar(b) {
  const t = b.textContent.trim();
  const m = t.match(/^(Q\s)?([\d,]+)(\.\d+)?(.*)$/);
  if (!m) return;
  const dd = m[3] ? m[3].length - 1 : 0;
  const n = parseFloat((m[2] + (m[3] || '')).replace(/,/g, ''));
  if (!isFinite(n) || n === 0) return;
  const fmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: dd, maximumFractionDigits: dd });
  const t0 = performance.now();
  const paso = (ahora) => {
    if (!b.isConnected) return;
    const k = Math.min(1, (ahora - t0) / 900);
    b.textContent = k < 1 ? (m[1] || '') + fmt.format(n * (1 - (1 - k) ** 3)) + m[4] : t;
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
  setTimeout(() => { if (b.isConnected) b.textContent = t; }, 960);
}

function numeroDe(area) {
  if (area === 'duenio') {
    const ls = [...document.querySelectorAll('.lateral a')];
    const i = ls.findIndex((a) => a.classList.contains('activo'));
    if (i >= 0) return `<span class="n num">${String(i + 1).padStart(2, '0')}</span>`;
  }
  return `<span class="n">${icono(ICONO[area] || 'cubiertos', 24)}</span>`;
}

function decorar() {
  if (html.dataset.panel !== '1') { ganchos.forEach((f) => f()); return; }
  const area = html.dataset.area;
  const h = getComputedStyle(html).getPropertyValue('--h').trim() || 35;
  document.querySelectorAll('.titulo-pag:not([data-dec])').forEach((t) => {
    t.dataset.dec = '1';
    const d = t.firstElementChild;
    if (!d) return;
    d.classList.add('cab-t');
    d.insertAdjacentHTML('afterbegin', numeroDe(area));
  });
  if (DIBUJO[area]) {
    document.querySelectorAll('.vacio:not([data-dec])').forEach((v) => {
      v.dataset.dec = '1';
      v.insertAdjacentHTML('afterbegin', `<span class="vacio-dib">${objeto(DIBUJO[area], +h)}</span>`);
    });
  }
  if (html.dataset.entrada && !quieto.matches) {
    const cuenta = new Map();
    document.querySelectorAll(ITEMS).forEach((el) => {
      if (el.dataset.i) return;
      const k = el.parentElement;
      const i = cuenta.get(k) || 0;
      cuenta.set(k, i + 1);
      el.dataset.i = '1';
      el.style.setProperty('--i', Math.min(i, 9));
    });
    document.querySelectorAll('.kpi b:not([data-c])').forEach((b) => { b.dataset.c = '1'; contar(b); });
  }
  ganchos.forEach((f) => f());
}

let pend = false;
const obs = new MutationObserver(() => {
  if (pend) return;
  pend = true;
  queueMicrotask(() => { pend = false; obs.disconnect(); decorar(); mirar(); });
});
function mirar() { obs.observe(document.getElementById('app'), { childList: true, subtree: true }); }
mirar();

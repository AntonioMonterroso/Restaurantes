import { LETRAS } from './restaurantes.js';
import { iniciales, esc } from './util.js';

const cargadas = new Set();

export function cargarLetras(id) {
  const l = LETRAS[id] || LETRAS.baloo;
  if (cargadas.has(id)) return l;
  cargadas.add(id);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${l.url}&display=swap`;
  document.head.append(link);
  return l;
}

function rgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}
export function luminancia(hex) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

export function varsTema(c) {
  const p = c.paleta;
  const l = cargarLetras(c.tema.letras);
  const oscuro = luminancia(p.fondo) < 0.2;
  const sobreAcento = contraste(p.acento, '#ffffff') >= 3.2 ? '#ffffff' : '#17130f';
  const sobreAcento2 = contraste(p.acento2, '#ffffff') >= 3.2 ? '#ffffff' : '#17130f';
  return {
    '--fondo': p.fondo, '--sup': p.superficie, '--tinta': p.texto, '--acento': p.acento, '--acento2': p.acento2, '--marca': p.acento,
    '--sobre-acento': sobreAcento, '--sobre-acento2': sobreAcento2, '--sobre-marca': sobreAcento,
    '--radio': `${c.tema.radio}px`, '--radio-s': `${Math.max(3, Math.round(c.tema.radio * 0.6))}px`,
    '--f-titulo': `"${l.titulo}", Georgia, serif`, '--f-texto': `"${l.texto}", system-ui, sans-serif`,
    '--sombra': oscuro ? '0 1px 0 rgba(255,255,255,.04), 0 12px 30px rgba(0,0,0,.45)' : '0 1px 2px rgba(40,25,10,.06), 0 10px 28px rgba(40,25,10,.08)',
    'color-scheme': oscuro ? 'dark' : 'light',
  };
}

export function aplicarTema(c, el = document.documentElement) {
  const v = varsTema(c);
  Object.entries(v).forEach(([k, val]) => el.style.setProperty(k, val));
  el.dataset.carta = c.tema.carta;
  el.dataset.panel = '0';
  el.dataset.oscuro = luminancia(c.paleta.fondo) < 0.2 ? '1' : '0';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && el === document.documentElement) meta.content = c.paleta.fondo;
}

export function tonoDe(hex) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return Math.round((Math.atan2(B, A) * 180 / Math.PI + 360) % 360);
}

export const AREA = { inicio: 35, portal: 35, caja: 245, cocina: 25, duenio: 285, equipo: 155, presentar: 245 };

export function aplicarPanel(c, el = document.documentElement, vista = 'portal') {
  const deCliente = vista === 'cliente' && c;
  const h = deCliente ? tonoDe(c.paleta.acento) : AREA[vista] ?? 35;
  const marca = c ? (luminancia(c.paleta.acento) > 0.5 ? c.paleta.texto : c.paleta.acento) : '#2B3440';
  const v = {
    '--h': String(h),
    '--fondo': `oklch(98.6% .007 ${h})`, '--sup': '#FFFFFF', '--tinta': 'oklch(25% .02 250)',
    '--acento': `oklch(45% .1 ${h})`, '--acento2': `oklch(56% .1 ${(h + 50) % 360})`,
    '--sobre-acento': '#ffffff', '--sobre-acento2': '#ffffff',
    '--marca': marca, '--sobre-marca': contraste(marca, '#ffffff') >= 3.2 ? '#ffffff' : '#16181D',
    '--radio': '20px', '--radio-s': '14px',
    '--f-titulo': '"Hanken Grotesk", "Segoe UI", sans-serif', '--f-texto': '"Hanken Grotesk", "Segoe UI", sans-serif',
    '--sombra': `0 1px 2px oklch(30% .03 ${h} / .05), 0 10px 28px -12px oklch(30% .04 ${h} / .16)`, 'color-scheme': 'light',
  };
  if (deCliente) {
    v['--acento'] = c.paleta.acento;
    v['--sobre-acento'] = contraste(c.paleta.acento, '#ffffff') >= 3.2 ? '#ffffff' : '#16181D';
  }
  Object.entries(v).forEach(([k, val]) => el.style.setProperty(k, val));
  el.dataset.carta = '';
  el.dataset.oscuro = '0';
  el.dataset.panel = '1';
  el.dataset.area = vista;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && el === document.documentElement) meta.content = '#FFFFFF';
}

export function estiloEnLinea(c) {
  return Object.entries(varsTema(c)).map(([k, v]) => `${k}:${v}`).join(';');
}

export function logo(c, tam = 48) {
  const ini = esc(iniciales(c.nombre));
  const forma = c.tema.logo;
  const fs = tam * (ini.length > 1 ? 0.38 : 0.5);
  if (forma === 'anillo') {
    return `<span class="logo logo-anillo" style="width:${tam}px;height:${tam}px;font-size:${fs}px" aria-hidden="true"><span>${ini}</span></span>`;
  }
  return `<span class="logo logo-${forma === 'cuadro' ? 'cuadro' : 'circulo'}" style="width:${tam}px;height:${tam}px;font-size:${fs}px" aria-hidden="true">${ini}</span>`;
}

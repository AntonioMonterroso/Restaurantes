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
    '--fondo': p.fondo, '--sup': p.superficie, '--tinta': p.texto, '--acento': p.acento, '--acento2': p.acento2,
    '--sobre-acento': sobreAcento, '--sobre-acento2': sobreAcento2,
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

export function aplicarPanel(c, el = document.documentElement) {
  const p = c.paleta;
  const acento = luminancia(p.acento) > 0.5 ? p.texto : p.acento;
  const v = {
    '--fondo': '#F5F5F3', '--sup': '#FFFFFF', '--tinta': '#16181D', '--acento': acento, '--acento2': p.acento2,
    '--sobre-acento': contraste(acento, '#ffffff') >= 3.2 ? '#ffffff' : '#16181D', '--sobre-acento2': contraste(p.acento2, '#ffffff') >= 3.2 ? '#ffffff' : '#16181D',
    '--radio': '10px', '--radio-s': '8px',
    '--f-titulo': '"Figtree", system-ui, sans-serif', '--f-texto': '"Figtree", system-ui, sans-serif',
    '--sombra': '0 1px 2px rgba(16,24,40,.05)', 'color-scheme': 'light',
  };
  Object.entries(v).forEach(([k, val]) => el.style.setProperty(k, val));
  el.dataset.carta = '';
  el.dataset.oscuro = '0';
  el.dataset.panel = '1';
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

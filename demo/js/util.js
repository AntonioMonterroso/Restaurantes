import { icono } from './iconos.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const NUM = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const Q = (n) => 'Q ' + NUM.format(Number(n) || 0);
export const num2 = (n) => (Math.round((Number(n) || 0) * 100) / 100);

export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);

export const ahora = () => Date.now();

export function minutosDesde(ts) {
  return Math.max(0, Math.floor((Date.now() - ts) / 60000));
}

export function hace(ts) {
  const m = minutosDesde(ts);
  if (m < 1) return 'ahora';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}

export function hora(ts) {
  return new Date(ts).toLocaleTimeString('es-GT', { hour: 'numeric', minute: '2-digit' });
}

export function esHoy(ts) {
  const a = new Date(ts), b = new Date();
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function iniciales(nombre) {
  const p = String(nombre || '').replace(/^(la|el|los|las|café|cafe)\s+/i, '').split(/\s+/).filter((x) => x && !/^(de|del|y|la|el)$/i.test(x));
  return ((p[0]?.[0] || 'R') + (p[1]?.[0] || '')).toUpperCase();
}

let raizAvisos;
export function aviso(texto, tipo = 'ok') {
  if (!raizAvisos) {
    raizAvisos = document.createElement('div');
    raizAvisos.className = 'avisos';
    raizAvisos.setAttribute('role', 'status');
    raizAvisos.setAttribute('aria-live', 'polite');
    document.body.append(raizAvisos);
  }
  const el = document.createElement('div');
  el.className = `aviso aviso-${tipo}`;
  el.innerHTML = `${icono(tipo === 'error' ? 'alerta' : tipo === 'info' ? 'info' : 'check', 18)}<span>${esc(texto)}</span>`;
  raizAvisos.append(el);
  requestAnimationFrame(() => el.classList.add('visible'));
  setTimeout(() => { el.classList.remove('visible'); setTimeout(() => el.remove(), 250); }, 2800);
}

export function ventana({ titulo, cuerpo = '', pie = '', ancho = 'md', clase = '', alCerrar } = {}) {
  const capa = document.createElement('div');
  capa.className = `capa ${clase}`;
  capa.innerHTML = `<div class="ventana ventana-${ancho}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
    <header class="ventana-cab"><h2>${esc(titulo)}</h2><button type="button" class="btn-icono" data-cerrar title="Cierra esta ventana sin guardar (Esc)" aria-label="Cerrar">${icono('x')}</button></header>
    <div class="ventana-cuerpo">${cuerpo}</div>
    ${pie ? `<footer class="ventana-pie">${pie}</footer>` : ''}
  </div>`;
  document.body.append(capa);
  const anterior = document.activeElement;
  let cerrada = false;
  const tecla = (e) => { if (e.key === 'Escape' && capa === $$('.capa').at(-1)) cerrar(); };
  function cerrar(valor) {
    if (cerrada) return;
    cerrada = true;
    capa.classList.remove('visible');
    document.removeEventListener('keydown', tecla);
    setTimeout(() => capa.remove(), 180);
    anterior?.focus?.();
    alCerrar?.(valor);
  }
  capa.addEventListener('click', (e) => {
    if (e.target === capa || e.target.closest('[data-cerrar]')) cerrar();
  });
  document.addEventListener('keydown', tecla);
  requestAnimationFrame(() => {
    capa.classList.add('visible');
    const f = capa.querySelector('[autofocus]');
    if (f) f.focus();
  });
  return { el: capa.querySelector('.ventana'), cuerpo: capa.querySelector('.ventana-cuerpo'), pie: capa.querySelector('.ventana-pie'), cerrar };
}

export function confirmar(texto, { titulo = 'Confirmar', si = 'Sí, seguir', no = 'Cancelar', peligro = false } = {}) {
  return new Promise((resolver) => {
    let respuesta = false;
    const v = ventana({
      titulo,
      ancho: 'sm',
      cuerpo: `<p class="texto-ventana">${texto}</p>`,
      pie: `<button type="button" class="btn" data-cerrar title="Cierra sin hacer cambios">${esc(no)}</button><button type="button" class="btn ${peligro ? 'btn-peligro' : 'btn-primario'}" data-si title="${esc(si)}">${esc(si)}</button>`,
      alCerrar: () => resolver(respuesta),
    });
    v.el.querySelector('[data-si]').addEventListener('click', () => { respuesta = true; v.cerrar(); });
    v.el.querySelector('[data-si]').focus();
  });
}

export function pedirPin(titulo, correcto) {
  return new Promise((resolver) => {
    let ok = false;
    const v = ventana({
      titulo,
      ancho: 'sm',
      cuerpo: `<form class="pila" data-pin>
        <label class="campo"><span>PIN</span><input type="password" inputmode="numeric" maxlength="6" autocomplete="off" autofocus class="pin-entrada" aria-label="PIN"></label>
        <p class="nota">PIN de demostración: <strong>${esc(correcto)}</strong></p>
        <p class="error-campo" hidden>Ese PIN no es. Pruebe otra vez.</p>
        <button class="btn btn-primario btn-ancho" title="Entra con el PIN escrito">Entrar</button>
      </form>`,
      alCerrar: () => resolver(ok),
    });
    const form = v.el.querySelector('[data-pin]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = form.querySelector('input').value.trim();
      if (val === String(correcto)) { ok = true; v.cerrar(); }
      else { form.querySelector('.error-campo').hidden = false; form.querySelector('input').select(); }
    });
  });
}

let audio;
export function sonar(tipo = 'nuevo') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const notas = tipo === 'nuevo' ? [880, 1175] : [660, 523];
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, audio.currentTime + i * 0.16);
      g.gain.exponentialRampToValueAtTime(0.18, audio.currentTime + i * 0.16 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + i * 0.16 + 0.22);
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + i * 0.16);
      o.stop(audio.currentTime + i * 0.16 + 0.25);
    });
  } catch (e) {}
}

export function qrSVG(texto, tam = 160, color = '#111') {
  if (!window.qrcode) return '';
  const q = window.qrcode(0, 'M');
  q.addData(texto);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg class="qr" width="${tam}" height="${tam}" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="${color}"/></svg>`;
}

export function leerImagen(archivo, max = 640) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolver(c.toDataURL(archivo.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.85));
      };
      img.onerror = rechazar;
      img.src = lector.result;
    };
    lector.onerror = rechazar;
    lector.readAsDataURL(archivo);
  });
}

export function delegar(raiz, acciones) {
  const manejar = (e) => {
    const b = e.target.closest('[data-a]');
    if (!b || !raiz.contains(b) || b.disabled) return;
    const fn = acciones[b.dataset.a];
    if (fn) { e.preventDefault(); fn(b, e); }
  };
  raiz.addEventListener('click', manejar);
  return () => raiz.removeEventListener('click', manejar);
}

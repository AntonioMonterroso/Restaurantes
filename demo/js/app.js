import { cargar, cfg, corte, ponerCorte, suscribir, sincronizar, tienda } from './datos.js';
import { aplicarTema, aplicarPanel, logo } from './tema.js';
import { icono } from './iconos.js';
import { $, esc, aviso, pedirPin, delegar } from './util.js';
import { RESTAURANTES } from './restaurantes.js';
import { entrada } from './vida.js';
import { pintarRecorrido, botonRecorrido } from './recorrido.js';

export const EMBED = new URLSearchParams(location.search).has('embed');
if (EMBED) document.documentElement.classList.add('embed');

const VISTAS = {
  inicio: () => import('./vistas/inicio.js'),
  portal: () => import('./vistas/portal.js'),
  cliente: () => import('./vistas/cliente.js'),
  caja: () => import('./vistas/caja.js'),
  cocina: () => import('./vistas/cocina.js'),
  duenio: () => import('./vistas/duenio.js'),
  equipo: () => import('./vistas/equipo.js'),
  presentar: () => import('./vistas/presentar.js'),
};

const PINES = { caja: '1111', cocina: '2222', duenio: '0000' };
const NOMBRES = { caja: 'Mesero y caja', cocina: 'Cocina', duenio: 'Dueño', equipo: 'Equipo', cliente: 'Cliente' };

let limpiar = null;
let ruta = null;

function leerRuta() {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!partes.length) return { vista: 'inicio' };
  if (partes[0] === 'r' && RESTAURANTES[partes[1]]) {
    const rid = partes[1];
    const vista = partes[2] || 'portal';
    return { vista: VISTAS[vista] ? vista : 'portal', rid, args: partes.slice(3) };
  }
  return { vista: 'inicio' };
}

export function ir(h) { location.hash = h; }

const MARCA = new Set(['cliente']);
function temaDeVista(v) {
  if (MARCA.has(v)) aplicarTema(cfg()); else aplicarPanel(cfg(), document.documentElement, v);
}

export function pinOk(rid, rol) {
  if (EMBED || !PINES[rol]) return true;
  try { return sessionStorage.getItem(`smr2:pin:${rid}:${rol}`) === '1'; } catch (e) { return false; }
}
export async function pedirRol(rid, rol) {
  if (pinOk(rid, rol)) return true;
  const ok = await pedirPin(`Entrar a ${NOMBRES[rol]}`, PINES[rol]);
  if (ok) try { sessionStorage.setItem(`smr2:pin:${rid}:${rol}`, '1'); } catch (e) {}
  return ok;
}
export function abrirTodo(rid) {
  try { Object.keys(PINES).forEach((r) => sessionStorage.setItem(`smr2:pin:${rid}:${r}`, '1')); } catch (e) {}
}

async function render() {
  const r = leerRuta();
  if (r.rid) {
    if (tienda.rid !== r.rid) cargar(r.rid);
    temaDeVista(r.vista);
    document.title = `${cfg().nombre} · Studio Monterroso Restaurantes`;
  } else {
    document.documentElement.removeAttribute('style');
    aplicarPanel(null, document.documentElement, 'inicio');
    document.title = 'Demo · Studio Monterroso Restaurantes';
  }
  if (r.rid && PINES[r.vista] && !pinOk(r.rid, r.vista)) {
    const ok = await pedirRol(r.rid, r.vista);
    if (!ok) { ir(`#/r/${r.rid}`); return; }
  }
  limpiar?.();
  limpiar = null;
  ruta = r;
  const raiz = $('#app');
  raiz.dataset.vista = r.vista;
  document.body.dataset.vista = r.vista;
  const mod = await VISTAS[r.vista]();
  if (ruta !== r) return;
  raiz.innerHTML = '';
  entrada();
  limpiar = mod.default(raiz, r) || null;
  pintarBanda();
  window.scrollTo(0, 0);
  pintarRecorrido();
}

export function barraPersonal(rid, activa, extra = '') {
  const c = cfg();
  const roles = ['caja', 'cocina', 'duenio', 'equipo'];
  return `<header class="barra-sup">
    <a class="barra-marca" href="#/r/${rid}" title="Vuelve a la entrada de ${esc(c.nombre)}">${logo(c, 36)}<span><b>${esc(c.nombre)}</b><small>${esc(NOMBRES[activa])}</small></span></a>
    <nav class="barra-roles" aria-label="Pantallas del personal">
      ${roles.map((x) => `<a href="#/r/${rid}/${x}" class="${x === activa ? 'activo' : ''}" title="Abre la pantalla de ${NOMBRES[x]}" ${x === activa ? 'aria-current="page"' : ''}>${icono({ caja: 'recibo', cocina: 'chef', duenio: 'grafica', equipo: 'personas' }[x], 18)}<span>${NOMBRES[x]}</span></a>`).join('')}
      <a href="#/r/${rid}/cliente/${tienda.base.mesas[2].id}" title="Abre la carta como la ve el cliente en el celular">${icono('qr', 18)}<span>Cliente</span></a>
    </nav>
    <div class="barra-der">${extra}${EMBED ? '' : botonRecorrido()}${botonCorte()}</div>
  </header>`;
}

export function botonCorte() {
  const c = corte();
  const txt = c === 'ok' ? 'Luz e internet' : c === 'internet' ? 'Sin internet' : 'Sin luz';
  return `<button type="button" class="btn-corte corte-${c}" data-corte title="Simula un corte de internet o de luz para ver cómo sigue trabajando el restaurante"><i></i><span>${txt}</span></button>`;
}

function pintarBanda() {
  let b = $('#banda-corte');
  const c = corte();
  document.documentElement.dataset.red = c;
  if (c === 'ok' || EMBED && document.body.dataset.vista === 'cliente') { b?.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'banda-corte'; b.setAttribute('role', 'status'); document.body.prepend(b); }
  const cont = tienda.e ? tienda.e.comprobantes.filter((f) => !f.subido).length : 0;
  const cola = tienda.e ? (tienda.e.colaWA || []).filter((m) => !m.enviado).length : 0;
  b.className = `banda-corte banda-${c}`;
  b.innerHTML = c === 'internet'
    ? `${icono('alerta', 18)}<span><b>Sin internet.</b> El servidor del local mantiene unidos caja, cocina y meseros. ${cont} cobro${cont === 1 ? '' : 's'} y ${cola} mensaje${cola === 1 ? '' : 's'} esperando para subir.</span><button type="button" class="btn btn-chico" data-volver title="Simula que regresa el internet: suben los cobros y salen los mensajes">Volvió el internet</button>`
    : `${icono('llama', 18)}<span><b>Sin luz.</b> UPS al 78 % (≈ 2 h 10 min) · tablets en batería · servidor del local encendido · ${cont} cobro${cont === 1 ? '' : 's'} por subir.</span><button type="button" class="btn btn-chico" data-volver title="Simula que regresa la luz y el internet">Volvió la luz</button>`;
}

document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-volver]')) {
    ponerCorte('ok');
    const n = sincronizar();
    aviso(n ? `Volvió la conexión: ${n} pendiente${n === 1 ? '' : 's'} subido${n === 1 ? '' : 's'} a la nube.` : 'Volvió la conexión. Todo al día.');
    return;
  }
  const b = e.target.closest('[data-corte]');
  if (!b) return;
  const { ventana } = await import('./util.js');
  const actual = corte();
  const v = ventana({
    titulo: '¿Qué pasa si se va la luz o el internet?',
    ancho: 'sm',
    cuerpo: `<div class="pila">
      <p class="texto-ventana">El sistema guarda todo en cada aparato y en un servidor pequeño del local con UPS. Pruébelo:</p>
      <button type="button" class="opcion-grande ${actual === 'internet' ? 'activo' : ''}" data-modo="internet">${icono('alerta', 22)}<span><b>Simular corte de internet</b><small>Caja, cocina y meseros siguen. Los cobros se guardan y suben solos al volver.</small></span></button>
      <button type="button" class="opcion-grande ${actual === 'luz' ? 'activo' : ''}" data-modo="luz">${icono('llama', 22)}<span><b>Simular corte de luz</b><small>Tablets con batería, módem e impresora en el UPS, servidor del local encendido.</small></span></button>
      <button type="button" class="opcion-grande ${actual === 'ok' ? 'activo' : ''}" data-modo="ok">${icono('check', 22)}<span><b>Todo normal</b><small>Con luz e internet.</small></span></button>
    </div>`,
  });
  v.el.addEventListener('click', (ev) => {
    const m = ev.target.closest('[data-modo]');
    if (!m) return;
    const antes = corte();
    ponerCorte(m.dataset.modo);
    if (m.dataset.modo === 'ok' && antes !== 'ok') {
      const n = sincronizar();
      aviso(n ? `${n} pendiente${n === 1 ? '' : 's'} subido${n === 1 ? '' : 's'} al volver la conexión.` : 'Todo normal.');
    } else if (m.dataset.modo !== 'ok') aviso(m.dataset.modo === 'luz' ? 'Corte de luz simulado: el restaurante sigue vendiendo.' : 'Corte de internet simulado: el restaurante sigue vendiendo.', 'info');
    v.cerrar();
  });
});

suscribir((tipo) => {
  if (tienda.rid && ruta) temaDeVista(ruta.vista);
  if (tipo === 'corte') {
    pintarBanda();
    document.querySelectorAll('[data-corte]').forEach((b) => { b.outerHTML = botonCorte(); });
  } else pintarBanda();
});

window.addEventListener('hashchange', render);
render();

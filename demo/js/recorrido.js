import { tienda, cambiar, productos, disponible, nuevoItem, siguienteNumero, ponerCorte, corte } from './datos.js';
import { icono } from './iconos.js';
import { uid, aviso } from './util.js';
import { alDecorar } from './vida.js';
import { abrirTodo, EMBED } from './app.js';

const CLAVE = 'smr2:recorrido';
const PASOS = [
  { h: '', foco: '.portal-roles', area: 35, t: 'Cada quien entra a lo suyo', p: 'El cliente, el mesero, la cocina y el dueño usan el mismo sistema, cada uno con su pantalla. Los datos son de ejemplo: puede tocar todo.' },
  { h: 'cliente/MESA', foco: '.lista-platos', area: 200, t: 'El cliente pide desde la mesa', p: 'Escanea el QR, ve la carta con sus alergias marcadas y manda el pedido. Sin esperar al mesero.', accion: ['pedir', 'Mandar un pedido de prueba'] },
  { h: 'cocina', foco: '.kds-cols', area: 25, t: 'Cocina lo recibe al instante', p: 'Sin papelitos ni gritos. Cada ticket cambia de color si se tarda: amarillo y luego rojo. Toque «Empezar» y luego «Listo».' },
  { h: 'caja', foco: '.mesas', area: 245, t: 'El mesero ve cada mesa y cobra', p: 'Mesas con cuenta abierta, la que lleva rato sin atención y el cobro dividido. Para anular o regalar hace falta el PIN del gerente.' },
  { h: 'duenio', foco: '.kpis', area: 285, t: 'El dueño lo ve todo, desde donde esté', p: 'Lo vendido hasta esta hora, lo que necesita su atención y el resumen que le llega por WhatsApp al cerrar.' },
  { h: 'duenio/fraude', foco: '.contenido .tabla-caja', area: 285, t: 'El robo hormiga sale a la luz', p: 'Anulaciones, cortesías y gavetas abiertas por persona, comparadas con el resto del equipo. No acusa: dice dónde mirar.' },
  { h: 'caja', foco: '[data-corte]', area: 85, t: 'Se va la luz y sigue vendiendo', p: 'Con un servidor pequeño en el local y un UPS, la caja y la cocina siguen unidas. Al volver la conexión, todo sube solo.', accion: ['luz', 'Simular un corte de luz'] },
  { h: 'duenio/pregunta', foco: '.sugeridas', area: 285, t: 'Pregúntele al restaurante', p: 'Escriba como le hablaría a su contador: «¿cuál fue el plato que más dejó esta semana?». Responde con sus datos.' },
];

let paso = leer();
let resaltado = null;

function leer() {
  try { const v = sessionStorage.getItem(CLAVE); return v === null ? -1 : +v; } catch (e) { return -1; }
}
function guardar() {
  try { if (paso < 0) sessionStorage.removeItem(CLAVE); else sessionStorage.setItem(CLAVE, String(paso)); } catch (e) {}
}
function rid() { return tienda.rid || 'fonda'; }
function ruta(p) {
  const mesa = tienda.base?.mesas[2]?.id || 'm3';
  return `#/r/${rid()}${p.h ? '/' + p.h.replace('MESA', mesa) : ''}`;
}

export function botonRecorrido() {
  return `<button type="button" class="btn-recorrido" data-recorrido="0" title="Le muestra el sistema en ${PASOS.length} pasos, de la mesa al dueño">${icono('chispa', 16)}<span>¿Cómo funciona?</span></button>`;
}

export function empezarRecorrido(r) {
  abrirTodo(r || rid());
  paso = 0;
  guardar();
  location.hash = `#/r/${r || rid()}`;
  pintarRecorrido();
}

function ir(n) {
  paso = n;
  guardar();
  if (paso < 0 || paso >= PASOS.length) { paso = -1; guardar(); pintarRecorrido(); return; }
  const destino = ruta(PASOS[paso]);
  if (location.hash !== destino) location.hash = destino; else pintarRecorrido();
}

function enfocar() {
  resaltado?.classList.remove('foco-rec');
  resaltado = null;
  if (paso < 0) return;
  const el = document.querySelector(PASOS[paso].foco);
  if (!el) return;
  el.classList.add('foco-rec');
  resaltado = el;
}

export function pintarRecorrido() {
  let caja = document.getElementById('recorrido');
  if (paso < 0 || EMBED || !location.hash.startsWith('#/r/')) {
    caja?.remove();
    enfocar();
    return;
  }
  const p = PASOS[paso];
  if (!caja) {
    caja = document.createElement('aside');
    caja.id = 'recorrido';
    caja.className = 'recorrido';
    caja.setAttribute('aria-live', 'polite');
    document.body.append(caja);
  }
  caja.style.setProperty('--rh', p.area);
  caja.innerHTML = `<div class="rc-cab"><span class="rc-n">${paso + 1}</span><span class="rc-de">Paso ${paso + 1} de ${PASOS.length}</span>
      <button type="button" class="rc-x" data-rc="cerrar" aria-label="Cerrar el recorrido" title="Cierra el recorrido; puede volver a abrirlo con «¿Cómo funciona?»">${icono('x', 18)}</button></div>
    <div class="rc-puntos" aria-hidden="true">${PASOS.map((_, i) => `<i class="${i < paso ? 'ya' : i === paso ? 'hoy' : ''}"></i>`).join('')}</div>
    <h2>${p.t}</h2><p>${p.p}</p>
    ${p.accion ? `<button type="button" class="rc-accion" data-rc="${p.accion[0]}" title="${p.accion[1]} en la demo">${icono(p.accion[0] === 'luz' ? 'llama' : 'enviar', 18)} ${p.accion[1]}</button>` : ''}
    <div class="rc-pie">
      <button type="button" class="rc-btn" data-rc="atras" ${paso === 0 ? 'disabled title="Ya está en el primer paso"' : 'title="Vuelve al paso anterior"'}>${icono('izq', 18)} Anterior</button>
      <button type="button" class="rc-btn rc-sig" data-rc="sig" title="${paso === PASOS.length - 1 ? 'Termina el recorrido' : 'Lleva a la siguiente pantalla'}">${paso === PASOS.length - 1 ? 'Terminar' : 'Siguiente'} ${icono(paso === PASOS.length - 1 ? 'check' : 'der', 18)}</button>
    </div>`;
  caja.classList.remove('entra');
  void caja.offsetWidth;
  caja.classList.add('entra');
  enfocar();
  setTimeout(llevar, 250);
}

function llevar() {
  if (!resaltado) return;
  const r = resaltado.getBoundingClientRect();
  const arriba = (document.querySelector('.barra-sup')?.getBoundingClientRect().bottom || 0) + 24;
  const alto = innerHeight - arriba - (innerWidth <= 640 ? 300 : 40);
  if (r.top >= arriba && r.bottom <= arriba + alto) return;
  const y = r.height > alto ? r.top - arriba : r.top - arriba - (alto - r.height) / 2;
  window.scrollBy({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function pedidoPrueba() {
  const m = tienda.base.mesas[2];
  const prods = productos().filter((x) => disponible(x)).sort((a, b) => b.pop - a.pop).slice(0, 2);
  if (!prods.length) return;
  cambiar((e) => {
    const abierto = e.pedidos.find((x) => x.estado === 'abierto' && x.mesa === m.id);
    const items = prods.map((x, i) => nuevoItem(x, { cant: i + 1, por: 'cliente' }));
    if (abierto) { abierto.items.push(...items); abierto.ultimaAtencion = Date.now(); return; }
    e.pedidos.push({ id: uid('p'), numero: siguienteNumero(e), canal: 'mesa', mesa: m.id, nombre: '', tel: '', mesero: tienda.base.equipo.find((x) => x.mesero)?.id, estado: 'abierto', creado: Date.now(), ultimaAtencion: Date.now(), items, pagos: [], descuento: 0, domicilio: null });
  });
  aviso(`Pedido de ${m.nombre} enviado. Ahora véalo llegar a cocina.`);
  setTimeout(() => ir(paso + 1), 900);
}

document.addEventListener('click', (e) => {
  const inicio = e.target.closest('[data-recorrido]');
  if (inicio) { empezarRecorrido(inicio.dataset.rid); return; }
  const b = e.target.closest('[data-rc]');
  if (!b) return;
  const a = b.dataset.rc;
  if (a === 'cerrar') ir(-1);
  else if (a === 'atras') ir(paso - 1);
  else if (a === 'sig') { if (paso === PASOS.length - 1) aviso('Recorrido terminado. Siga probando por su cuenta.'); ir(paso + 1); }
  else if (a === 'pedir') pedidoPrueba();
  else if (a === 'luz') { if (corte() !== 'luz') ponerCorte('luz'); aviso('Corte de luz simulado: la caja sigue cobrando.'); }
});

alDecorar(() => { if (paso >= 0 && (!resaltado || !resaltado.isConnected)) enfocar(); });

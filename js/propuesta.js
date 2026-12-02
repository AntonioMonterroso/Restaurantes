import { cargar, cambiar, cfg, ponerCorte, sincronizar, corte, suscribir, tienda, productos, disponible, nuevoItem, siguienteNumero, registrarComprobante, saldoPedido } from '../demo/js/datos.js';
import { PALETAS, LETRAS } from '../demo/js/restaurantes.js';
import { cargarLetras } from '../demo/js/tema.js';
import { uid } from '../demo/js/util.js';
import { DOLORES, PAQUETES, COMPARAR, VITRINAS, PRECIOS, COMPRA_UNICA, EXTRAS, FAQ, RECUPERA, CONFIANZA } from './contenido.js';
import { objeto, avatar, lineaComida, ANCHO_MOTIVO } from './dibujos.js';

const WA = '50237645139';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const Q = (n) => 'Q ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fuera = (t) => 1 - Math.pow(1 - t, 4);
const suave = (t) => t * t * (3 - 2 * t);
const PARA = (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 60);

function tween(el, de, a, ms, fmt) {
  cancelAnimationFrame(el._t);
  if (quieto) { el.textContent = fmt(a); return; }
  const t0 = performance.now();
  const paso = (t) => { const k = Math.min(1, (t - t0) / ms); el.textContent = fmt(de + (a - de) * fuera(k)); if (k < 1) el._t = requestAnimationFrame(paso); };
  el._t = requestAnimationFrame(paso);
}

if (PARA) { $('#para-nombre').textContent = PARA; document.title = `Propuesta para ${PARA} · Monterroso Dev Studio`; }

(function () {
  const h = $('#titulo'); let i = 0;
  const envolver = (n) => [...n.childNodes].forEach((x) => {
    if (x.nodeType === 3) { const f = document.createDocumentFragment(); x.textContent.split(/(\s+)/).forEach((p) => { if (!p.trim()) return f.append(p); const w = document.createElement('span'); w.className = 'w'; const s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = p; w.append(s); f.append(w); }); x.replaceWith(f); }
    else envolver(x);
  });
  h.setAttribute('aria-label', h.textContent); envolver(h);
})();

const AREAS = [['Compras', 85, 'compras'], ['Bodega', 55, 'bodega'], ['La mesa', 155, 'mesa'], ['Cocina', 25, 'cocina'], ['Caja', 245, 'caja'], ['El dueño', 285, 'duenio']];
$('#mosaico').innerHTML = AREAS.map(([t, h, k], i) => `<div class="mz" data-r style="--m:${h};--i:${i + 4}">${objeto(k, h)}${t}</div>`).join('');
$$('.etapa').forEach((et, k) => { const c = document.createElement('div'); c.className = 'e-ed'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = objeto(AREAS[k][2], AREAS[k][1]); $('.txt', et).after(c); });

const SECUENCIA = ['taza', 'plato', 'olla', 'tamal'];
function lineaPortada() {
  const s = $('#vaporH');
  const H = 200, W = Math.max(700, Math.round(s.clientWidth * H / Math.max(1, s.clientHeight)));
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const y = 178, hueco = W / (SECUENCIA.length + 1);
  const k = Math.min(1, hueco / 190);
  const { d, extra } = lineaComida(W, y, SECUENCIA.map((t, i) => [t, hueco * (i + 1) - (ANCHO_MOTIVO[t] * k) / 2, k]));
  s.innerHTML = `<path id="vh" d="${d}"/><path class="extra" d="${extra}"/>${quieto ? '' : `<circle r="5"><animateMotion dur="10s" repeatCount="indefinite" path="${d}"/></circle>`}`;
  return s;
}
(function () {
  const s = lineaPortada();
  if (quieto) return;
  const p = $('#vh'), L = p.getTotalLength() * (s.clientHeight / 200) * 1.05;
  p.style.strokeDasharray = L;
  const an = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 2200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both', delay: 500 });
  an.onfinish = () => { an.cancel(); p.style.strokeDasharray = 'none'; };
  $('.vapor-h .extra').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1500, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' });
  let w0 = s.clientWidth;
  addEventListener('resize', () => { if (Math.abs(s.clientWidth - w0) > 40) { w0 = s.clientWidth; lineaPortada(); } });
})();

const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('ver'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
const observar = (r = document) => $$('[data-r]:not(.ver)', r).forEach((n) => io.observe(n));

const frase = $('#frase p'); const pals = [];
(function () {
  const envolver = (n) => [...n.childNodes].forEach((x) => {
    if (x.nodeType === 3) { const f = document.createDocumentFragment(); x.textContent.split(/(\s+)/).forEach((p) => { if (!p.trim()) return f.append(p); const s = document.createElement('span'); s.className = 'pal'; s.textContent = p; pals.push(s); f.append(s); }); x.replaceWith(f); }
    else envolver(x);
  });
  envolver(frase);
})();

const ET = AREAS.map((a) => a[0]);
const XS = [90, 294, 498, 702, 906, 1110], Y0 = 168;
const MOT_R = ['tamal', 'olla', 'plato', 'olla', 'taza', 'plato'], KR = 0.42;
const lr = lineaComida(1200, Y0, XS.map((x, i) => [MOT_R[i], x - (ANCHO_MOTIVO[MOT_R[i]] * KR) / 2, KR]));
const dR = lr.d + ' ' + lr.extra;
$('#lineaB').setAttribute('d', dR); $('#lineaA').setAttribute('d', dR);
$('#nodos').innerHTML = XS.map((x, i) => `<g class="nodo"><circle cx="${x}" cy="${Y0 + 46}" r="6"/><text x="${x}" y="${Y0 + 72}">${ET[i]}</text></g>`).join('');
const nodos = $$('.nodo'), etapas = $$('.etapa'), ficha = $('#ficha'), corteR = $('#corteR'), viaje = $('#viaje');
const figs = { caja: $('#f-caja'), comanda: $('#f-comanda'), recibo: $('#f-recibo'), grafica: $('#f-grafica') };
let actual = -1, pObj = 0, pAct = 0, corriendo = false;
const escalaFicha = () => { const w = $('#ruta').getBoundingClientRect().width || 1200; return Math.min(2.4, Math.max(1, 1200 / w * 0.62)); };
let kF = escalaFicha();
function dibujar(p) {
  const n = ET.length, u = Math.min(n - 0.001, p * n), s = Math.floor(u), f = u - s;
  const mov = f < 0.55 || s === n - 1 ? 0 : suave((f - 0.55) / 0.45);
  const x = XS[s] + (s < n - 1 ? (XS[s + 1] - XS[s]) * mov : 0);
  const brinco = Math.sin(mov * Math.PI) * 16;
  ficha.setAttribute('transform', `translate(${x} ${Y0 - 96 - brinco}) scale(${kF})`);
  corteR.setAttribute('width', x + 8);
  const e = mov > 0.5 ? Math.min(n - 1, s + 1) : s;
  if (e !== actual) {
    actual = e;
    viaje.style.setProperty('--e', AREAS[e][1]);
    etapas.forEach((t, i) => { t.classList.toggle('activa', i === e); t.classList.toggle('pasada', i < e); });
    nodos.forEach((t, i) => t.classList.toggle('paso', i <= e));
    figs.caja.classList.toggle('on', e <= 1); figs.comanda.classList.toggle('on', e === 2 || e === 3); figs.recibo.classList.toggle('on', e === 4); figs.grafica.classList.toggle('on', e === 5);
    $$('[data-de]', etapas[e]).forEach((b) => { const fmt = b.dataset.q ? Q : (v) => Math.round(v).toLocaleString('en-US'); tween(b, +b.dataset.de, +b.dataset.a, 1100, fmt); });
  }
}
function correr() {
  pAct += (pObj - pAct) * (quieto ? 1 : 0.14);
  if (Math.abs(pObj - pAct) < 0.0004) { pAct = pObj; corriendo = false; dibujar(pAct); return; }
  dibujar(pAct); requestAnimationFrame(correr);
}

const pasos = $('#tiempo'), prog = $('#progreso');
const links = $$('.bar nav a');
const SEC_NAV = { viaje: 'viaje', demo: 'demo', hoy: 'demo', hace: 'hace', roles: 'roles', comparar: 'roles', luz: 'luz', recupera: 'luz', colores: 'colores', inversion: 'inversion', pasos: 'inversion', preguntas: 'inversion' };
function alBajar() {
  const r = viaje.getBoundingClientRect(), vh = innerHeight;
  pObj = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
  if (!corriendo) { corriendo = true; requestAnimationFrame(correr); }
  const fr = frase.getBoundingClientRect(), k = Math.min(1, Math.max(0, (vh * 0.86 - fr.top) / (fr.height + vh * 0.45)));
  const on = Math.round(k * pals.length); pals.forEach((w, i) => w.classList.toggle('on', i < on));
  const tr = pasos.getBoundingClientRect(); pasos.style.setProperty('--t', Math.min(1, Math.max(0, (vh * 0.75 - tr.top) / tr.height)).toFixed(3));
  const max = document.documentElement.scrollHeight - vh;
  prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  let act = '';
  $$('main > section[id]').forEach((s) => { const b = s.getBoundingClientRect(); if (b.top < vh * 0.4 && b.bottom > vh * 0.4) act = SEC_NAV[s.id] || ''; });
  links.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + act));
}
addEventListener('scroll', alBajar, { passive: true });
addEventListener('resize', () => { kF = escalaFicha(); actual = -1; alBajar(); ajustar(); });

const figuras = [...$$('#aparatos figure'), $('#muestra')];
function ajustar() { figuras.forEach((f) => { const p = $('.pant-f', f), i = $('iframe', f), w = +f.dataset.w, h = +f.dataset.h; const k = p.clientWidth / w; i.width = w; i.height = h; i.style.transform = `scale(${k})`; p.style.height = h * k + 'px'; }); }
ajustar();
const montar = (fs) => new IntersectionObserver((es, o) => es.forEach((x) => { if (x.isIntersecting) { o.disconnect(); fs.forEach((f) => { if (f.offsetParent) { const i = $('iframe', f); i.src = i.dataset.src; } }); ajustar(); } }), { rootMargin: '400px' });
montar($$('#aparatos figure')).observe($('#aparatos'));
montar([$('#muestra')]).observe($('#muestra'));

const NOMBRES = ['Doña Marta', 'Familia Recinos', 'Luis Ajú', 'Sofía', 'Don Chepe', 'Karla', 'Familia Pérez'];
const al = (a) => a[Math.floor(Math.random() * a.length)];
let reloj = null, ops = 0;
function hora() {
  cargar('fonda');
  cambiar((e) => {
    const abiertos = e.pedidos.filter((p) => p.estado === 'abierto');
    const vivos = abiertos.flatMap((p) => p.items.filter((i) => ['nuevo', 'preparando', 'listo'].includes(i.estado)).map((i) => [p, i]));
    if ((abiertos.length < 7 && Math.random() < 0.5) || !vivos.length) {
      const libres = tienda.base.mesas.filter((m) => !abiertos.some((p) => p.mesa === m.id));
      const prods = productos().filter((p) => disponible(p));
      if (!prods.length) return;
      const items = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => nuevoItem(al(prods), { cant: 1 + Math.floor(Math.random() * 3), por: 'cliente' }));
      const porWA = !libres.length || Math.random() < 0.3;
      e.pedidos.push({ id: uid('p'), numero: siguienteNumero(e), canal: porWA ? 'whatsapp' : 'mesa', mesa: porWA ? null : al(libres).id, nombre: porWA ? al(NOMBRES) : '', tel: '', mesero: porWA ? null : tienda.base.equipo.find((x) => x.mesero)?.id, estado: 'abierto', creado: Date.now(), ultimaAtencion: Date.now(), items, pagos: [], descuento: 0, domicilio: null });
      return;
    }
    const [p, it] = vivos[Math.floor(Math.random() * Math.min(vivos.length, 4))];
    it.estado = { nuevo: 'preparando', preparando: 'listo', listo: 'servido' }[it.estado];
    if (it.estado === 'listo') it.listo = Date.now();
    if (p.items.every((i) => ['servido', 'anulado'].includes(i.estado))) {
      const monto = saldoPedido(p);
      const c = registrarComprobante(e, { monto, propina: 0, metodo: al(['efectivo', 'tarjeta', 'transferencia']), pedido: p.numero, detalle: '' });
      p.pagos.push({ id: uid('g'), monto, propina: 0, metodo: c.metodo, items: [], comprobante: c.id, ts: Date.now(), por: 'caja' });
      p.estado = 'cerrado'; p.cerrado = Date.now();
    }
  });
  ops++;
  $('#nOps').textContent = ops.toLocaleString('en-US');
  const late = $('.vivo'); late.classList.remove('late'); void late.offsetWidth; late.classList.add('late');
}
$('#simular').addEventListener('click', (ev) => {
  const b = ev.currentTarget;
  if (reloj) { clearInterval(reloj); reloj = null; b.textContent = 'Simular hora pico'; return; }
  hora(); reloj = setInterval(hora, 1300); b.textContent = 'Detener';
});

$('#restos').innerHTML = VITRINAS.map(([id, n, g, , , ac]) => `<a class="resto" href="demo/#/r/${id}/presentar" target="_blank" rel="noopener" title="Abre ${esc(n)}: cliente, cocina y caja juntos"><i style="background:${ac}">${n.replace(/^(La|El|Café)\s+/i, '').split(' ').filter((w) => !/^(de|del)$/i.test(w)).slice(0, 2).map((w) => w[0]).join('')}</i><span>${esc(n)}<small>${esc(g)}</small></span></a>`).join('');

$('#dolores').innerHTML = DOLORES.map(([n, t, p, f], i) => `<li data-r style="--i:${i}"><span class="n">${n}</span><div><b>${t}</b><span>${p}</span><small>${f}</small></div></li>`).join('');

const RUTA = { candado: 'duenio/fraude', documento: 'duenio/sat', grafica: 'duenio/ganancia', enviar: 'cliente/llevar', chef: 'cocina', personas: 'equipo', chispa: 'duenio/pregunta', luz: 'caja' };
function acordeon(raiz, html) {
  raiz.innerHTML = html;
  raiz.addEventListener('click', (ev) => {
    const b = ev.target.closest('.mod > button'); if (!b) return;
    const m = b.parentNode, abierto = m.hasAttribute('data-abierto');
    $$('.mod', raiz).forEach((x) => { x.removeAttribute('data-abierto'); $('button', x).setAttribute('aria-expanded', 'false'); });
    if (!abierto) { m.setAttribute('data-abierto', ''); b.setAttribute('aria-expanded', 'true'); }
  });
}
acordeon($('#mods'), PAQUETES.map(([i, t, f, xs, d], k) => `<div class="mod" ${k ? '' : 'data-abierto'}><button aria-expanded="${!k}" title="Muestra lo que incluye ${esc(t)}"><span>${t}<small>${f}</small></span><i></i></button><div class="cuerpo"><div><ul>${xs.map((x) => `<li>${x}</li>`).join('')}</ul><p class="dato">${d}</p><a href="demo/#/r/fonda/${RUTA[i]}" target="_blank" rel="noopener" title="Abre esta parte en la demo">Verlo en la demo</a></div></div></div>`).join(''));
acordeon($('#faq'), FAQ.map(([q, a], k) => `<div class="mod" ${k ? '' : 'data-abierto'}><button aria-expanded="${!k}" title="Muestra la respuesta">${q}<i></i></button><div class="cuerpo"><div><p>${a}</p></div></div></div>`).join(''));

const ROLES = [
  ['Dueño', 'Ve todo desde donde esté: ganancia, antifraude y el resumen de la noche.', 'duenio', 'duenio'],
  ['Gerente', 'Autoriza anulaciones y cortesías con su PIN, y hace el cuadre.', 'gerente', 'caja'],
  ['Caja', 'Cobra por platillo o en partes, con tarjeta, transferencia o efectivo.', 'caja', 'caja'],
  ['Mesero', 'Ve sus mesas, marcha los tiempos y recibe los avisos de la mesa.', 'mesero', 'caja'],
  ['Cocina', 'Su estación, sus comandas, la alergia en rojo y la receta a un toque.', 'cocina', 'cocina'],
  ['Cliente', 'Pide desde el QR, llama al mesero y paga desde su teléfono.', 'cliente', 'cliente/m3'],
  ['Repartidor', 'Lleva el pedido y el efectivo queda a su nombre hasta liquidar.', 'reparto', 'caja'],
  ['Contador', 'Ventas por día, forma de pago y canal, planilla con IGSS y el tope.', 'contador', 'duenio/sat'],
];
$('#rolG').innerHTML = ROLES.map(([t, d, r, ruta]) => `<a class="rol-c" href="demo/#/r/fonda/${ruta}" target="_blank" rel="noopener" title="Entra a la demo como ${esc(t.toLowerCase())}">${avatar(r, 52)}<div><b>${t}</b><span>${d}</span></div></a>`).join('');

const marca = (v) => v === 'si' ? '<span class="si"><span hidden>Sí</span></span>' : v === 'no' ? '<span class="no">—</span>' : v === 'aveces' ? '<span class="tx">A veces</span>' : `<span class="tx">${esc(v)}</span>`;
$('#comparar-tabla').innerHTML = `<div class="r cab-t"><span></span><span>Caja común</span><span>Este sistema</span></div>` + COMPARAR.map(([t, a, b]) => `<div class="r"><span>${t}</span><span>${marca(a)}</span><span>${marca(b)}</span></div>`).join('');

let restoVivo = 'fonda';
function pintarCorte() {
  const c = corte();
  $('#luz-estado').textContent = c === 'ok' ? 'Luz e internet: todo normal' : c === 'internet' ? 'Sin internet: el local sigue trabajando' : 'Sin luz: UPS al 78 %, el local sigue';
  $('#luz-estado').dataset.c = c;
  $('#kit').dataset.c = c;
  $$('[data-corte]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.corte === c));
}
$$('[data-corte]').forEach((b) => b.addEventListener('click', () => {
  const antes = corte();
  ponerCorte(b.dataset.corte);
  if (b.dataset.corte === 'ok' && antes !== 'ok') { cargar(restoVivo); sincronizar(); }
  pintarCorte();
}));
pintarCorte();
suscribir((t) => { if (t === 'corte') pintarCorte(); });

const iva = () => ($('#iva').checked ? 1.12 : 1);
function recupera() {
  const k = iva();
  const tot = RECUPERA.lineas.reduce((t, l) => t + l[2], 0);
  const planMes = PRECIOS.completo.mes * k, queda = tot - planMes;
  const meses = Math.ceil((PRECIOS.completo.ini * k) / queda);
  $('#recibo').innerHTML = `<header>Ejemplo mensual <span>Ventas ${Q(RECUPERA.ventas)}</span></header>
    ${RECUPERA.lineas.map(([n, , v]) => `<div class="fl"><span>${n}</span><b>${Q(v)}</b></div>`).join('')}
    <div class="fl menos"><span>Plan Completo${k > 1 ? ' con IVA' : ''}</span><b>− ${Q(planMes)}</b></div>
    <div class="gran"><span>Le queda al mes</span><b>${Q(queda)}</b></div>
    <p class="pie-r">El arranque de ${Q(PRECIOS.completo.ini * k)} se recupera en menos de ${meses} meses.</p>`;
}
$('#supuestos').innerHTML = RECUPERA.lineas.map(([n, d], i) => `<li data-r style="--i:${i}"><b>${n}</b>${d}</li>`).join('') + '<li data-r style="--i:4"><b>Con sus números</b>Cada restaurante es distinto. En la visita hacemos esta misma cuenta con los suyos.</li>';

const restoMedida = 'fonda';
function medida() {
  cargar(restoMedida);
  const c = cfg();
  $('#m-paletas').innerHTML = PALETAS.map((p) => `<button class="sw" aria-pressed="${c.tema.paleta === p.id}" data-paleta="${p.id}" title="Usa la paleta ${esc(p.nombre)}"><i style="background:conic-gradient(${p.acento} 0 40%, ${p.acento2} 0 65%, ${p.fondo} 0 85%, ${p.texto} 0)"></i>${esc(p.nombre)}</button>`).join('');
  $('#m-letras').innerHTML = Object.entries(LETRAS).map(([id, l]) => { cargarLetras(id); return `<button aria-pressed="${c.tema.letras === id}" data-letra="${id}" style="font-family:'${l.titulo}'" title="Usa la letra ${esc(l.titulo)}">${esc(l.titulo)}</button>`; }).join('');
  $('#m-carta').innerHTML = [['tarjetas', 'Tarjetas'], ['lista', 'Lista'], ['carta', 'Carta elegante']].map(([id, n]) => `<button aria-pressed="${c.tema.carta === id}" data-carta="${id}" title="Muestra la carta como ${n.toLowerCase()}">${n}</button>`).join('');
}
const poner = (k, v) => { cargar(restoMedida); cambiar((e) => { e.ajustes.tema = { ...(e.ajustes.tema || {}), [k]: v }; }); medida(); };
$('#m-ctrl').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.paleta) poner('paleta', b.dataset.paleta);
  else if (b.dataset.letra) poner('letras', b.dataset.letra);
  else if (b.dataset.carta) poner('carta', b.dataset.carta);
  else if (b.id === 'm-original') { cargar(restoMedida); cambiar((e2) => { e2.ajustes.tema = {}; }); medida(); }
});
medida();

const ORDEN_P = ['esencial', 'completo', 'cadena', 'unica'];
let forma = 'completo', v1 = 0, v2 = 0;
const sucursales = () => Math.max(2, Math.min(20, parseInt($('#suc-n').value, 10) || 2));
function datosPlan() {
  if (forma === 'unica') return { n: 'Compra única', ini: COMPRA_UNICA.ini, mes: COMPRA_UNICA.mes, e1: 'Un solo pago', e2: 'Cada mes: nube, respaldos y soporte', para: 'El plan Completo, comprado. Un solo pago y una mensualidad menor.', x: ['<b>Todo lo del Completo</b>', 'El sistema queda a nombre del restaurante', 'Nube, respaldos y soporte en la mensualidad', 'Actualizaciones del año incluidas'] };
  const p = PRECIOS[forma];
  const mes = p.mes + (forma === 'cadena' ? (sucursales() - 2) * p.suc : 0);
  return { n: p.n, ini: p.ini, mes, e1: forma === 'cadena' ? 'Arranque, desde' : 'Arranque, una sola vez', e2: forma === 'cadena' ? `Cada mes, ${sucursales()} sucursales` : 'Cada mes', para: p.para + (forma === 'cadena' ? ` Cada sucursal adicional: ${Q(p.suc * iva())} al mes.` : ''), x: p.x };
}
function precios(animar = true) {
  const k = iva(), d = datosPlan();
  const a = d.ini * k, b = d.mes * k;
  $('#e1').textContent = d.e1; $('#e2').textContent = d.e2; $('#pPara').textContent = d.para;
  if (animar) { tween($('#m1'), v1, a, 520, Q); tween($('#m2'), v2, b, 520, Q); } else { $('#m1').textContent = Q(a); $('#m2').textContent = Q(b); }
  v1 = a; v2 = b;
  $('#sucursales').hidden = forma !== 'cadena';
  $('#incl').innerHTML = d.x.map((t, i) => `<li style="--i:${i}">${t}</li>`).join('');
  $('#anio').textContent = `El primer año suma ${Q(a + b * 12)}${k > 1 ? ' con IVA' : ' sin IVA'}. Sin comisión por venta y sin contrato de años.`;
  $('#extras').innerHTML = EXTRAS.map((e) => `<li><span><b>${e.n}.</b> ${e.d}</span><em>${e.ini ? Q(e.ini * k) + (e.id === 'kit' && forma === 'cadena' ? ' por local' : '') : e.mes ? Q(e.mes * k) + '/mes' : Q(e.anual * k) + '/año'}</em></li>`).join('');
  const txt = `Hola Antonio, vi la propuesta del sistema para restaurantes${PARA ? ` para ${PARA}` : ''}. Me interesa el plan ${d.n}${forma === 'cadena' ? ` (${sucursales()} sucursales)` : ''}: ${Q(a)} y ${Q(b)} al mes${k > 1 ? ' con IVA' : ' sin IVA'}. ¿Cuándo podemos vernos?`;
  $('#plan-wa').href = `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
  recupera();
}
function elegir(id) {
  forma = id;
  $('.seg').style.setProperty('--k', ORDEN_P.indexOf(id));
  $$('.seg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.plan === id));
  precios();
}
$('.seg').addEventListener('click', (ev) => { const b = ev.target.closest('[data-plan]'); if (b) elegir(b.dataset.plan); });
$('#iva').addEventListener('change', () => precios());
$('#suc-n').addEventListener('input', () => precios());
$('.seg').style.setProperty('--k', 1);
precios(false);

$('#compromisos').innerHTML = CONFIANZA.map(([, t]) => `<li>${t}</li>`).join('');
$('#cierre-wa').href = `https://wa.me/${WA}?text=${encodeURIComponent(`Hola Antonio, vi la propuesta del sistema para restaurantes${PARA ? ` para ${PARA}` : ''}. Quiero agendar la visita.`)}`;

observar();
alBajar();

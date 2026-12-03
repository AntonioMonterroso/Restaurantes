import { RESTAURANTES, PALETAS, normalizar } from './restaurantes.js';
import { uid, num2 } from './util.js';

const PRE = 'smr2';
const canal = 'BroadcastChannel' in window ? new BroadcastChannel(PRE) : null;
const oyentes = new Set();

export const tienda = { rid: null, base: null, e: null };

function leer(k, d) {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
}
function escribir(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
}

export function cargar(rid) {
  tienda.rid = rid;
  tienda.base = normalizar(RESTAURANTES[rid]);
  let e = leer(`${PRE}:${rid}`, null);
  if (!e || e.v !== 4) { e = sembrar(tienda.base); escribir(`${PRE}:${rid}`, e); }
  if (rejuvenecer(e)) escribir(`${PRE}:${rid}`, e);
  tienda.e = e;
  return tienda;
}

export function cambiar(fn, { silencio = false } = {}) {
  fn(tienda.e);
  escribir(`${PRE}:${tienda.rid}`, tienda.e);
  canal?.postMessage({ rid: tienda.rid, t: Date.now() });
  if (!silencio) oyentes.forEach((f) => f('local'));
}

export function reiniciar(rid = tienda.rid) {
  localStorage.removeItem(`${PRE}:${rid}`);
  canal?.postMessage({ rid, t: Date.now() });
  if (rid === tienda.rid) { cargar(rid); oyentes.forEach((f) => f('reinicio')); }
}

export function suscribir(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

function recargarDesdeDisco(rid) {
  if (rid === 'corte') { oyentes.forEach((f) => f('corte')); return; }
  if (rid !== tienda.rid) return;
  const e = leer(`${PRE}:${rid}`, null);
  if (!e) { cargar(rid); } else tienda.e = e;
  oyentes.forEach((f) => f('remoto'));
}
canal?.addEventListener('message', (m) => recargarDesdeDisco(m.data.rid));
window.addEventListener('storage', (ev) => {
  if (!ev.key?.startsWith(PRE)) return;
  recargarDesdeDisco(ev.key.split(':')[1]);
});

export function suNombre() {
  const n = leer(`${PRE}:sunombre`, '');
  return typeof n === 'string' ? n.trim().slice(0, 40) : '';
}
export function ponerSuNombre(n) {
  const v = String(n || '').trim().slice(0, 40);
  if (v) escribir(`${PRE}:sunombre`, v); else { try { localStorage.removeItem(`${PRE}:sunombre`); } catch (e) {} }
  return v;
}

export function corte() { return leer(`${PRE}:corte`, 'ok'); }
export function ponerCorte(v) {
  escribir(`${PRE}:corte`, v);
  canal?.postMessage({ rid: 'corte' });
  oyentes.forEach((f) => f('corte'));
}

export function cfg() {
  const b = tienda.base, a = tienda.e.ajustes || {};
  const tema = { ...b.tema, ...(a.tema || {}) };
  const paleta = { ...(PALETAS.find((p) => p.id === tema.paleta) || PALETAS[0]), ...(a.colores || {}) };
  return {
    ...b,
    nombre: a.nombre || suNombre() || b.nombre,
    eslogan: a.eslogan ?? b.eslogan,
    tema, paleta,
    servicio: { ...b.servicio, ...(a.servicio || {}) },
    topePequeno: a.topePequeno ?? b.topePequeno,
  };
}

export function productos() {
  const p = tienda.e.productos || {};
  return tienda.base.productos.map((x) => ({ ...x, ...(p[x.id] || {}) }));
}
export function producto(id) { return productos().find((p) => p.id === id); }

export function insumos() {
  const i = tienda.e.insumos || {};
  return tienda.base.insumos.map((x) => ({ ...x, ...(i[x.id] || {}) }));
}
export function insumo(id) { return insumos().find((x) => x.id === id); }

export function alergenosDe(prod) {
  const s = new Set();
  prod.receta.forEach((r) => insumo(r.insumo)?.alergenos.forEach((a) => s.add(a)));
  return [...s];
}

export function costoDe(prod, costos) {
  return num2(prod.receta.reduce((t, r) => {
    const c = costos ? costos[r.insumo] : insumo(r.insumo)?.costo;
    return t + (c || 0) * r.cant;
  }, 0));
}

export function disponible(prod) {
  const ag = tienda.e.porciones?.[prod.id];
  return ag === undefined || ag === null || ag > 0;
}
export function porciones(prod) {
  const ag = tienda.e.porciones?.[prod.id];
  return ag === undefined ? null : ag;
}

export function grupo(id) { return tienda.base.grupos.find((g) => g.id === id); }
export function mesa(id) { return tienda.base.mesas.find((m) => m.id === id); }
export function empleado(id) { return tienda.base.equipo.find((m) => m.id === id); }
export function meseros() { return tienda.base.equipo.filter((m) => m.mesero); }

export function totalItem(it) { return num2((it.precio + (it.ops || []).reduce((t, o) => t + (o.precio || 0), 0)) * it.cant); }

export function totalPedido(p) {
  return num2(p.items.filter((i) => i.estado !== 'anulado' && !i.cortesia).reduce((t, i) => t + totalItem(i), 0) - (p.descuento || 0));
}
export function pagadoPedido(p) { return num2((p.pagos || []).reduce((t, x) => t + x.monto, 0)); }
export function saldoPedido(p) { return num2(totalPedido(p) - pagadoPedido(p)); }

export function pedidosAbiertos() { return tienda.e.pedidos.filter((p) => p.estado === 'abierto'); }
export function pedidoDeMesa(mid) { return tienda.e.pedidos.find((p) => p.estado === 'abierto' && p.mesa === mid); }

export function siguienteNumero(e) { e.contador = (e.contador || 100) + 1; return e.contador; }

export function nuevoItem(prod, { cant = 1, ops = [], nota = '', alergias = [], por = 'mesero', estado } = {}) {
  const c = cfg();
  let est = estado;
  if (!est) est = c.servicio.tiempos && prod.tiempo && prod.tiempo > 1 ? 'espera' : 'nuevo';
  return {
    id: uid('i'), prod: prod.id, nombre: prod.nombre, precio: prod.precio, cant, ops, nota,
    alergias: alergias.filter((a) => alergenosDe(prod).includes(a)), est: prod.estacion, tiempo: prod.tiempo || null,
    estado: est, enviado: Date.now(), listo: null, por, pagado: false,
  };
}

export function descontarPorciones(e, items) {
  items.forEach((i) => {
    if (e.porciones && e.porciones[i.prod] !== undefined && e.porciones[i.prod] !== null) {
      e.porciones[i.prod] = Math.max(0, e.porciones[i.prod] - i.cant);
    }
  });
}

export function registrarComprobante(e, { monto, propina, metodo, pedido, detalle }) {
  e.numComprobante = (e.numComprobante || 500) + 1;
  const c = { id: uid('c'), numero: e.numComprobante, total: num2(monto + propina), monto: num2(monto), propina: num2(propina), metodo, ts: Date.now(), pedido, detalle, subido: corte() === 'ok', anulado: false };
  e.comprobantes.unshift(c);
  return c;
}

export function sincronizar() {
  let n = 0;
  cambiar((e) => {
    e.comprobantes.forEach((c) => { if (!c.subido) { c.subido = true; n++; } });
    (e.colaWA || []).forEach((m) => { if (!m.enviado) { m.enviado = true; n++; } });
  });
  return n;
}

export function registrar(e, tipo, datos) {
  e.bitacora.unshift({ id: uid('b'), ts: Date.now(), tipo, ...datos });
}

function rejuvenecer(e) {
  const ahora = Date.now();
  if (!e.base) { e.base = ahora; return true; }
  const d = ahora - e.base;
  if (d < 10 * 60000) return false;
  const dias = Math.floor(d / 86400000) * 86400000;
  const mover = (o, campos) => campos.forEach((k) => { if (typeof o[k] === 'number') o[k] += d; });
  e.pedidos.forEach((p) => {
    mover(p, ['creado', 'ultimaAtencion', 'cerrado']);
    p.items.forEach((i) => mover(i, ['enviado', 'listo']));
    (p.pagos || []).forEach((g) => mover(g, ['ts']));
  });
  ['avisos', 'encuestas', 'temperaturas', 'merma', 'bitacora', 'comprobantes'].forEach((t) => (e[t] || []).forEach((x) => mover(x, ['ts'])));
  (e.turnos || []).forEach((x) => mover(x, ['fecha']));
  (e.clientes || []).forEach((x) => mover(x, ['ultima']));
  Object.values(e.checklists || {}).forEach((x) => mover(x, ['ts']));
  (e.reservas || []).forEach((r) => { r.ts += dias; });
  e.base = ahora;
  return true;
}

function sembrar(b) {
  const ahora = Date.now();
  const min = (m) => ahora - m * 60000;
  const e = {
    v: 4, ajustes: {}, productos: {}, insumos: {}, porciones: { ...(b.agotados || {}) },
    pedidos: [], comprobantes: [], bitacora: [], turnos: [], merma: [], avisos: [], encuestas: [], reservas: [], clientes: [],
    temperaturas: [], checklists: {}, colaWA: [], contador: 140, numComprobante: 500, practica: false, conteos: {},
  };
  const P = Object.fromEntries(b.productos.map((p) => [p.id, p]));
  const it = (id, cant, estado, hace, extra = {}) => {
    const p = P[id];
    return { id: uid('i'), prod: id, nombre: p.nombre, precio: p.precio, cant, ops: extra.ops || [], nota: extra.nota || '', alergias: extra.alergias || [], est: p.estacion, tiempo: p.tiempo || null, estado, enviado: min(hace), listo: estado === 'listo' || estado === 'servido' ? min(Math.max(0, hace - 6)) : null, por: extra.por || 'mesero', pagado: false };
  };
  const ped = (o) => {
    const p = { id: uid('p'), numero: ++e.contador, canal: 'mesa', mesa: null, nombre: '', mesero: null, estado: 'abierto', creado: min(o.hace || 20), ultimaAtencion: min(o.atencion ?? 3), items: [], pagos: [], descuento: 0, ...o };
    delete p.hace; delete p.atencion;
    e.pedidos.push(p);
    return p;
  };

  if (b.id === 'fonda') {
    ped({ mesa: 'm2', mesero: 'e2', hace: 28, atencion: 4, items: [it('t-guaca', 3, 'servido', 24), it('t-pollo', 2, 'servido', 24), it('horchata', 2, 'servido', 24)] });
    ped({ mesa: 'm3', mesero: 'e3', hace: 9, atencion: 2, items: [it('enchilada', 4, 'preparando', 7), it('chuchito', 3, 'nuevo', 2, { alergias: ['lacteos'], nota: 'Sin queso, alergia' }), it('rosa', 4, 'listo', 7)] });
    ped({ mesa: 'm6', mesero: 'e3', hace: 41, atencion: 18, items: [it('garnachas', 1, 'servido', 38), it('t-frijol', 2, 'servido', 38), it('atol', 2, 'servido', 38)] });
    ped({ mesa: 'm7', mesero: 'e2', hace: 33, atencion: 6, items: [it('t-pollo', 2, 'servido', 30), it('rellenito', 2, 'servido', 20), it('cafe', 2, 'servido', 20)] });
    ped({ canal: 'whatsapp', nombre: 'Doña Marta', tel: '5512-4410', hace: 14, atencion: 14, items: [it('t-guaca', 6, 'listo', 12, { por: 'cliente' }), it('t-pollo', 6, 'listo', 12, { por: 'cliente' })] });
    ped({ canal: 'domicilio', nombre: 'Familia Recinos', tel: '4021-8833', domicilio: { zona: 'Zona 1 de Mixco', direccion: 'Col. El Milagro, 4a calle 12-30', costo: 15, repartidor: 'Moto 1' }, hace: 6, atencion: 6, items: [it('enchilada', 6, 'nuevo', 3, { por: 'cliente' }), it('horchata', 3, 'nuevo', 3, { por: 'cliente' })] });
    e.avisos.push({ id: uid('a'), mesa: 'm7', tipo: 'cuenta', ts: min(2), atendido: false });
  }
  if (b.id === 'altura') {
    ped({ canal: 'llevar', nombre: 'Ana', hace: 5, atencion: 5, items: [it('cardamomo', 1, 'preparando', 4, { ops: [{ nombre: '16 oz', precio: 4 }, { nombre: 'Avena', precio: 6 }] }), it('croissant', 1, 'listo', 4)] });
    ped({ canal: 'llevar', nombre: 'Pedro', hace: 2, atencion: 2, items: [it('americano', 2, 'nuevo', 1, { ops: [{ nombre: '12 oz', precio: 0 }] }), it('banana', 1, 'nuevo', 1, { alergias: ['frutos'], nota: 'Alergia a nueces: ¿hay sin nuez?' })] });
    ped({ canal: 'llevar', nombre: 'Lucía', hace: 7, atencion: 1, items: [it('latte', 1, 'listo', 6, { ops: [{ nombre: '12 oz', precio: 0 }, { nombre: 'Entera', precio: 0 }] })] });
    ped({ mesa: 'm5', mesero: 'e3', hace: 34, atencion: 21, items: [it('chapin', 2, 'servido', 30), it('capu', 2, 'servido', 30, { ops: [{ nombre: '12 oz', precio: 0 }, { nombre: 'Entera', precio: 0 }] })] });
    ped({ mesa: 'm3', mesero: 'e2', hace: 11, atencion: 3, items: [it('toast', 1, 'preparando', 8), it('coldbrew', 2, 'servido', 9, { ops: [{ nombre: '16 oz', precio: 4 }] })] });
  }
  if (b.id === 'ambar') {
    ped({ mesa: 'm3', mesero: 'e2', hace: 38, atencion: 5, items: [it('pan', 1, 'servido', 35), it('ceviche', 2, 'servido', 30), it('pepian', 1, 'espera', 30), it('lomito', 1, 'espera', 30), it('copa', 2, 'servido', 33)] });
    ped({ mesa: 'm5', mesero: 'e3', hace: 52, atencion: 4, items: [it('remolacha', 3, 'servido', 48), it('lomito', 3, 'preparando', 11), it('risotto', 2, 'preparando', 11, { alergias: ['lacteos'], nota: 'Un risotto sin parmesano, alergia a lácteos' }), it('botella', 1, 'servido', 45)] });
    ped({ mesa: 'm6', mesero: 'e4', hace: 64, atencion: 16, items: [it('tartar', 2, 'servido', 60), it('robaloM', 2, 'servido', 40), it('gintonic', 2, 'servido', 58)] });
    ped({ mesa: 'm1', mesero: 'e3', hace: 4, atencion: 1, items: [it('copa', 2, 'nuevo', 1), it('pan', 1, 'nuevo', 1)] });
    const hoy = new Date();
    const a = (h, m) => { const d = new Date(hoy); d.setHours(h, m, 0, 0); return d.getTime(); };
    e.reservas = [
      { id: uid('r'), nombre: 'Cena de empresa', personas: 10, mesa: 'm9', ts: a(20, 0), anticipo: 1000, estado: 'pagado', tel: '3011-2290', nota: 'Menú de 3 tiempos, una persona vegetariana' },
      { id: uid('r'), nombre: 'Aniversario', personas: 2, mesa: 'm2', ts: a(19, 30), anticipo: 200, estado: 'pagado', tel: '5590-7781', nota: 'Postre con vela' },
      { id: uid('r'), nombre: 'Reserva sin anticipo', personas: 4, mesa: 'm4', ts: a(21, 0), anticipo: 0, estado: 'pendiente', tel: '4477-1200', nota: '' },
    ];
  }

  e.encuestas = [
    { id: uid('s'), ts: min(70), nota: 5, texto: 'Todo muy rico y rápido.', mesa: 'm1' },
    { id: uid('s'), ts: min(48), nota: 2, texto: 'La comida llegó fría y tardaron con la cuenta.', mesa: 'm4', atendida: false },
    { id: uid('s'), ts: min(150), nota: 4, texto: '', mesa: 'm2' },
  ];
  e.clientes = [
    { tel: '5512-4410', nombre: 'Doña Marta', sellos: 8, visitas: 23, gasto: 2140, cumple: '12-04', ultima: min(60 * 24 * 3) },
    { tel: '4021-8833', nombre: 'Familia Recinos', sellos: 3, visitas: 9, gasto: 1310, cumple: '01-17', ultima: min(60 * 24 * 9) },
    { tel: '3011-2290', nombre: 'Licda. Paiz', sellos: 9, visitas: 31, gasto: 6420, cumple: '12-02', ultima: min(60 * 24 * 1) },
    { tel: '5590-7781', nombre: 'Rodrigo', sellos: 1, visitas: 2, gasto: 240, cumple: '06-30', ultima: min(60 * 24 * 41) },
  ];
  e.temperaturas = [
    { id: uid('t'), equipo: 'Cámara fría', valor: 3.6, ts: min(180), quien: 'Apertura' },
    { id: uid('t'), equipo: 'Refrigerador de bebidas', valor: 7.4, ts: min(35), quien: 'Turno tarde' },
    { id: uid('t'), equipo: 'Congelador', valor: -17.5, ts: min(180), quien: 'Apertura' },
  ];
  const ins = b.insumos;
  e.merma = [
    { id: uid('m'), insumo: ins[3].id, cant: ins[3].unidad === 'g' ? 400 : 12, motivo: 'Se venció', ts: min(60 * 26), quien: 'Cocina' },
    { id: uid('m'), insumo: ins[1].id, cant: ins[1].unidad === 'g' ? 300 : 8, motivo: 'Se quemó o se cayó', ts: min(60 * 50), quien: 'Cocina' },
    { id: uid('m'), insumo: ins[0].id, cant: 6, motivo: 'Regresó del plato', ts: min(60 * 5), quien: 'Salón' },
  ];
  e.checklists = { apertura: { hecho: ['luces', 'gas', 'temperaturas', 'caja'], quien: 'Turno mañana', ts: min(300) }, higiene: { hecho: ['manos', 'superficies'], quien: 'Cocina', ts: min(120) }, cierre: { hecho: [] } };
  return e;
}

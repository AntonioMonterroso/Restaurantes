import { tienda, productos, insumos, costoDe, cfg, meseros, totalPedido } from './datos.js';
import { num2 } from './util.js';

const DIA = 86400000;
const cache = {};

function prng(semilla) {
  let a = semilla >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

const PERFIL = {
  fonda: { vol: 300, dow: [1.4, 0.72, 0.78, 0.85, 0.9, 1.18, 1.45], horas: [[7, 0.6], [8, 0.8], [9, 0.5], [12, 1], [13, 1.2], [14, 0.8], [17, 1.3], [18, 1.8], [19, 1.9], [20, 1.4], [21, 0.6]], canales: { salon: 0.58, llevar: 0.2, whatsapp: 0.14, apps: 0.08 }, ticket: 46 },
  altura: { vol: 240, dow: [1.35, 0.8, 0.85, 0.85, 0.9, 1.05, 1.4], horas: [[7, 1.4], [8, 1.9], [9, 1.7], [10, 1.3], [11, 1], [12, 0.9], [13, 0.8], [14, 0.9], [15, 1.1], [16, 1.2], [17, 0.9], [18, 0.5]], canales: { salon: 0.52, llevar: 0.3, whatsapp: 0.1, apps: 0.08 }, ticket: 58 },
  ambar: { vol: 105, dow: [1.15, 0.55, 0.7, 0.8, 0.95, 1.45, 1.6], horas: [[12, 0.8], [13, 1.4], [14, 1.1], [15, 0.4], [19, 1.2], [20, 1.9], [21, 1.6], [22, 0.6]], canales: { salon: 0.94, llevar: 0.02, whatsapp: 0.02, apps: 0.02 }, ticket: 420 },
};

export const COMISION_APPS = 0.28;

export const EVENTOS = {
  '12-07': { nombre: 'Quema del diablo', f: { fonda: 1.45, altura: 1.05, ambar: 0.95 } },
  '12-08': { nombre: 'Día de la Inmaculada Concepción', f: { fonda: 1.2, altura: 1.1, ambar: 1.1 } },
  '12-12': { nombre: 'Día de la Virgen de Guadalupe', f: { fonda: 1.25, altura: 1.05, ambar: 1 } },
  '12-15': { nombre: 'Pago de aguinaldo', f: { fonda: 1.2, altura: 1.15, ambar: 1.3 } },
  '12-24': { nombre: 'Nochebuena', f: { fonda: 1.6, altura: 0.7, ambar: 1.4 } },
  '12-31': { nombre: 'Fin de año', f: { fonda: 1.3, altura: 0.7, ambar: 1.5 } },
};

export function evento(ts) {
  const d = new Date(ts);
  const k = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return EVENTOS[k] || null;
}
function quincena(d) { const n = d.getDate(); return n === 1 || n === 2 || (n >= 14 && n <= 16) || n >= 29; }

export function inicioDia(ts = Date.now()) { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }

export function historia() {
  const rid = tienda.rid;
  if (cache[rid]) return cache[rid];
  const r = prng(hash(rid + '2026'));
  const per = PERFIL[rid];
  const prods = tienda.base.productos;
  const ins = tienda.base.insumos;
  const hoy = inicioDia();
  const meser = tienda.base.equipo.filter((m) => m.mesero);
  const sumaPop = prods.reduce((t, p) => t + p.pop, 0);
  const dias = [];
  for (let k = 120; k >= 1; k--) {
    const f = hoy - k * DIA;
    const d = new Date(f);
    let factor = per.dow[d.getDay()] * (quincena(d) ? 1.14 : 1) * (0.88 + r() * 0.24);
    const ev = evento(f);
    if (ev) factor *= ev.f[rid] || 1;
    const viejo = k > 10;
    const costos = Object.fromEntries(ins.map((i) => [i.id, viejo && i.antes ? i.antes : i.costo]));
    const ventas = {};
    let total = 0, costo = 0;
    prods.forEach((p) => {
      if (p.id === 'tamal' && d.getDay() !== 0 && d.getDay() !== 6) return;
      const q = Math.max(0, Math.round((per.vol * factor * p.pop) / sumaPop * (0.8 + r() * 0.4)));
      ventas[p.id] = q;
      total += q * p.precio;
      costo += q * costoDe(p, costos);
    });
    const horas = Array(24).fill(0);
    const pesoH = per.horas.reduce((t, h) => t + h[1], 0);
    per.horas.forEach(([h, w]) => { horas[h] = num2((total * w) / pesoH * (0.9 + r() * 0.2)); });
    const porMesero = {};
    let resto = total * per.canales.salon;
    meser.forEach((m, i) => { const parte = i === meser.length - 1 ? resto : total * per.canales.salon * (1 / meser.length) * (0.85 + r() * 0.3); porMesero[m.id] = num2(parte); resto -= parte; });
    dias.push({
      fecha: f, dow: d.getDay(), ventas, total: num2(total), costo: num2(costo), horas, porMesero,
      canales: Object.fromEntries(Object.entries(per.canales).map(([c, s]) => [c, num2(total * s * (0.9 + r() * 0.2))])),
      clientes: Math.round(total / per.ticket),
      efectivo: num2(total * (rid === 'ambar' ? 0.22 : rid === 'altura' ? 0.38 : 0.71)),
      propinas: num2(total * per.canales.salon * (rid === 'ambar' ? 0.092 : rid === 'altura' ? 0.035 : 0.018)),
      evento: ev?.nombre || null,
    });
  }

  const bitacora = [];
  const motivos = { anulacion: ['El cliente cambió de idea', 'Error de comanda', 'Tardó mucho', 'Platillo repetido'], cortesia: ['Cliente frecuente', 'Compensar demora', 'Cumpleaños'], descuento: ['Promoción', 'Cliente frecuente', 'Queja'], gaveta: ['Cambio de billete', 'Sin motivo'] };
  dias.slice(-30).forEach((dia) => {
    meser.forEach((m) => {
      ['anulacion', 'cortesia', 'descuento', 'gaveta'].forEach((tipo) => {
        const mult = m.sospechoso ? (tipo === 'anulacion' ? 3.6 : tipo === 'gaveta' ? 4 : 1.6) : 1;
        const base = { anulacion: 0.16, cortesia: 0.1, descuento: 0.14, gaveta: 0.07 }[tipo];
        let n = 0;
        const lam = base * mult;
        for (let i = 0; i < 3; i++) if (r() < lam / 3) n++;
        for (let i = 0; i < n; i++) {
          const p = prods[Math.floor(r() * prods.length)];
          const despues = tipo === 'anulacion' && (m.sospechoso ? r() < 0.45 : r() < 0.06);
          bitacora.push({
            ts: dia.fecha + (12 + Math.floor(r() * 9)) * 3600000 + Math.floor(r() * 3600000), tipo, quien: m.id,
            autorizo: m.sospechoso && r() < 0.4 ? m.id : 'gerente', motivo: motivos[tipo][Math.floor(r() * motivos[tipo].length)],
            monto: tipo === 'gaveta' ? 0 : num2(p.precio * (1 + Math.floor(r() * 2))), producto: p.nombre,
            despuesDeCobro: despues, efectivo: m.sospechoso ? r() < 0.85 : r() < 0.4,
          });
        }
      });
    });
  });

  const turnos = [];
  const cajeros = tienda.base.equipo.filter((m) => m.cajero || m.mesero);
  dias.slice(-14).forEach((dia) => {
    cajeros.slice(0, 2).forEach((c, i) => {
      const esperado = num2(dia.efectivo / 2);
      const dif = c.sospechoso ? -num2(20 + r() * 90) : num2((r() - 0.5) * 12);
      turnos.push({ fecha: dia.fecha, cajero: c.id, esperado, contado: num2(esperado + dif), diferencia: dif, turno: i === 0 ? 'Mañana' : 'Tarde' });
    });
  });

  cache[rid] = { dias, bitacora: bitacora.sort((a, b) => b.ts - a.ts), turnos: turnos.reverse() };
  return cache[rid];
}

export function hoyEnVivo() {
  const h = historia();
  const per = PERFIL[tienda.rid];
  const ahora = new Date();
  const hora = ahora.getHours() + ahora.getMinutes() / 60;
  const pesoH = per.horas.reduce((t, x) => t + x[1], 0);
  const hecho = per.horas.reduce((t, [hh, w]) => t + (hh + 1 <= hora ? w : hh <= hora ? w * (hora - hh) : 0), 0) / pesoH;
  const ref = h.dias.filter((d) => d.dow === ahora.getDay()).slice(-4);
  const prom = ref.reduce((t, d) => t + d.total, 0) / Math.max(1, ref.length);
  const frac = Math.max(0.18, Math.min(1, hecho));
  const cerrados = tienda.e.pedidos.filter((p) => p.estado === 'cerrado' && !p.practica && p.cerrado >= inicioDia());
  const vivo = cerrados.reduce((t, p) => t + totalPedido(p), 0);
  const total = num2(prom * frac * ({ fonda: 1.06, altura: 1.03, ambar: 1.09 }[tienda.rid] || 1) + vivo);
  const ayer = h.dias[h.dias.length - 1];
  const semanaPasada = h.dias[h.dias.length - 7];
  return {
    total, frac, clientes: Math.round(total / per.ticket) + cerrados.length, ticket: per.ticket,
    vsSemana: semanaPasada ? (total / (semanaPasada.total * frac) - 1) : 0, ayer, prom,
    costoPct: ayer ? ayer.costo / ayer.total : 0.3,
  };
}

export function rango(dias) {
  const h = historia();
  return h.dias.slice(-dias);
}

export function sumaVentas(lista, filtro) {
  let q = 0, t = 0;
  const prods = productos();
  lista.forEach((d) => Object.entries(d.ventas).forEach(([id, n]) => {
    const p = prods.find((x) => x.id === id);
    if (!p || (filtro && !filtro(p))) return;
    q += n; t += n * p.precio;
  }));
  return { cant: q, total: num2(t) };
}

export function ingenieria(dias = 30) {
  const lista = rango(dias);
  const prods = productos();
  const filas = prods.map((p) => {
    const cant = lista.reduce((t, d) => t + (d.ventas[p.id] || 0), 0);
    const costo = costoDe(p);
    const margen = num2(p.precio - costo);
    return { p, cant, costo, margen, pct: p.precio ? margen / p.precio : 0, aporte: num2(margen * cant) };
  });
  const totalCant = filas.reduce((t, f) => t + f.cant, 0);
  const umbralPop = (1 / filas.length) * 0.7 * totalCant;
  const margenProm = filas.reduce((t, f) => t + f.aporte, 0) / Math.max(1, totalCant);
  filas.forEach((f) => {
    const popular = f.cant >= umbralPop;
    const rentable = f.margen >= margenProm;
    f.grupo = popular && rentable ? 'estrella' : popular ? 'caballo' : rentable ? 'rompecabezas' : 'perro';
  });
  return { filas, umbralPop, margenProm };
}

export const GRUPOS_MENU = {
  estrella: { nombre: 'Estrella', que: 'Se vende mucho y deja buen margen.', accion: 'Cuídela: mismo sabor, misma porción, buena foto y lugar de honor en la carta.' },
  caballo: { nombre: 'Caballo de batalla', que: 'Se vende mucho pero deja poco.', accion: 'Súbale Q 1–2 o ajuste la porción; véndala en combo con algo que deje más.' },
  rompecabezas: { nombre: 'Rompecabezas', que: 'Deja buen margen pero casi no se pide.', accion: 'Póngala arriba en la carta, que el mesero la recomiende o cámbiele el nombre.' },
  perro: { nombre: 'Perro', que: 'Se vende poco y deja poco.', accion: 'Rediséñela o quítela: ocupa insumos, espacio y tiempo de cocina.' },
};

export function canales(dias = 30) {
  const lista = rango(dias);
  const c = { salon: 0, llevar: 0, whatsapp: 0, apps: 0 };
  lista.forEach((d) => Object.entries(d.canales).forEach(([k, v]) => { c[k] += v; }));
  const costoPct = lista.reduce((t, d) => t + d.costo, 0) / Math.max(1, lista.reduce((t, d) => t + d.total, 0));
  const nombres = { salon: 'En el local', llevar: 'Para llevar', whatsapp: 'WhatsApp y QR propio', apps: 'Apps de delivery' };
  return Object.entries(c).map(([k, v]) => {
    const comision = k === 'apps' ? v * COMISION_APPS : k === 'whatsapp' ? v * 0.01 : 0;
    const margen = v - v * costoPct - comision;
    return { id: k, nombre: nombres[k], ventas: num2(v), comision: num2(comision), margen: num2(margen), pct: v ? margen / v : 0 };
  });
}

export function radar(dias = 30) {
  const h = historia();
  const desde = Date.now() - dias * DIA;
  const vivos = tienda.e.bitacora.filter((b) => b.ts >= desde);
  const todas = [...vivos, ...h.bitacora.filter((b) => b.ts >= desde)];
  const lista = rango(dias);
  const filas = meseros().map((m) => {
    const mias = todas.filter((b) => b.quien === m.id);
    const ventas = lista.reduce((t, d) => t + (d.porMesero[m.id] || 0), 0);
    const montoAnul = mias.filter((b) => b.tipo === 'anulacion').reduce((t, b) => t + b.monto, 0);
    return {
      m, ventas: num2(ventas),
      anulaciones: mias.filter((b) => b.tipo === 'anulacion').length,
      despues: mias.filter((b) => b.despuesDeCobro).length,
      cortesias: mias.filter((b) => b.tipo === 'cortesia').length,
      descuentos: mias.filter((b) => b.tipo === 'descuento').length,
      gaveta: mias.filter((b) => b.tipo === 'gaveta').length,
      autoaprobadas: mias.filter((b) => b.autorizo === m.id).length,
      montoAnul: num2(montoAnul), pctAnul: ventas ? montoAnul / ventas : 0,
    };
  });
  filas.forEach((f) => { const otros = filas.filter((x) => x !== f); const prom = otros.reduce((t, x) => t + x.pctAnul, 0) / Math.max(1, otros.length); f.veces = prom ? f.pctAnul / prom : 1; f.nivel = f.veces >= 1.8 || f.despues >= 4 ? 'alto' : f.veces >= 1.3 ? 'medio' : 'normal'; });
  return { filas: filas.sort((a, b) => b.veces - a.veces), todas: todas.sort((a, b) => b.ts - a.ts) };
}

const FALTANTES = {
  fonda: { queso: 0.11, pollo: 0.05 },
  altura: { lecheA: 0.04, cardamomo: 0.12 },
  ambar: { res: 0.04, vinoT: 0.09 },
};

export function teoricoVsReal(dias = 7) {
  const lista = rango(dias);
  const prods = productos();
  const consumo = {};
  lista.forEach((d) => Object.entries(d.ventas).forEach(([id, n]) => {
    const p = prods.find((x) => x.id === id);
    p?.receta.forEach((r) => { consumo[r.insumo] = (consumo[r.insumo] || 0) + r.cant * n; });
  }));
  const merma = {};
  tienda.e.merma.forEach((m) => { merma[m.insumo] = (merma[m.insumo] || 0) + m.cant; });
  const falt = FALTANTES[tienda.rid] || {};
  return insumos().map((i) => {
    const usado = consumo[i.id] || 0;
    const compras = Math.round(usado * 1.02 + i.minimo * 0.3);
    const inicial = i.existencia;
    const teorico = num2(inicial + compras - usado - (merma[i.id] || 0));
    const contado = tienda.e.conteos?.[i.id];
    const real = contado ?? num2(teorico - usado * (falt[i.id] || 0) - (i.id.length % 3 === 0 ? usado * 0.006 : 0));
    const dif = num2(real - teorico);
    return { i, usado: num2(usado), compras, inicial, merma: merma[i.id] || 0, teorico, real, dif, difQ: num2(dif * i.costo) };
  }).sort((a, b) => a.difQ - b.difQ);
}

export function pronostico(dias = 7) {
  const h = historia();
  const hoy = inicioDia();
  const out = [];
  for (let k = 0; k < dias; k++) {
    const f = hoy + k * DIA;
    const dow = new Date(f).getDay();
    const ref = h.dias.filter((d) => d.dow === dow && !d.evento).slice(-4);
    const base = {};
    ref.forEach((d) => Object.entries(d.ventas).forEach(([id, n]) => { base[id] = (base[id] || 0) + n / ref.length; }));
    const ev = evento(f);
    const fac = (ev ? ev.f[tienda.rid] || 1 : 1) * (quincena(new Date(f)) ? 1.1 : 1);
    Object.keys(base).forEach((id) => { base[id] = Math.round(base[id] * fac); });
    const total = Object.entries(base).reduce((t, [id, n]) => t + n * (productos().find((p) => p.id === id)?.precio || 0), 0);
    out.push({ fecha: f, dow, ventas: base, total: num2(total), evento: ev?.nombre || null, factor: fac });
  }
  return out;
}

export function compraSugerida(dias = 7) {
  const pr = pronostico(dias);
  const prods = productos();
  const necesita = {};
  pr.forEach((d) => Object.entries(d.ventas).forEach(([id, n]) => {
    prods.find((p) => p.id === id)?.receta.forEach((r) => { necesita[r.insumo] = (necesita[r.insumo] || 0) + r.cant * n; });
  }));
  return insumos().map((i) => {
    const nec = num2(necesita[i.id] || 0);
    const comprar = Math.max(0, Math.ceil(nec + i.minimo - i.existencia));
    return { i, necesita: nec, existencia: i.existencia, comprar, monto: num2(comprar * i.costo) };
  }).filter((x) => x.comprar > 0).sort((a, b) => b.monto - a.monto);
}

export function personal(dias = 30) {
  const lista = rango(dias);
  const ventas = lista.reduce((t, d) => t + d.total, 0);
  const eq = tienda.base.equipo.filter((m) => m.salario > 0);
  const salarios = eq.reduce((t, m) => t + m.salario, 0);
  const bonif = eq.length * 250;
  const igssPatronal = num2(salarios * 0.1267);
  const igssLaboral = num2(salarios * 0.0483);
  const prestaciones = num2(salarios * (1 / 12) * 2 + salarios * (15 / 365) * 1);
  const total = num2(salarios + bonif + igssPatronal + prestaciones);
  return { eq, salarios, bonif, igssPatronal, igssLaboral, prestaciones, total, ventas: num2(ventas), pct: ventas ? total / ventas : 0 };
}

export function propinas(dias = 7) {
  const lista = rango(dias);
  const vivas = tienda.e.pedidos.flatMap((p) => p.pagos || []).filter((x) => x.ts >= inicioDia()).reduce((t, x) => t + (x.propina || 0), 0);
  const total = num2(lista.reduce((t, d) => t + d.propinas, 0) + vivas);
  const eq = tienda.base.equipo.filter((m) => m.puntos > 0);
  const puntos = eq.reduce((t, m) => t + m.puntos, 0);
  return { total, puntos, reparto: eq.map((m) => ({ m, monto: num2((total * m.puntos) / puntos) })) };
}

export function pequeno() {
  const c = cfg();
  if (c.regimen !== 'pequeno') return null;
  const tope = c.topePequeno || 465381.25;
  const llevado = tienda.base.ventasAnio + hoyEnVivo().total;
  const pct = llevado / tope;
  const mesesQueda = 1;
  return { tope, llevado: num2(llevado), pct, falta: num2(tope - llevado), mesesQueda, nivel: pct >= 0.9 ? 'rojo' : pct >= 0.8 ? 'amarillo' : 'verde' };
}

export function horasPico(dias = 28) {
  const lista = rango(dias);
  const h = Array(24).fill(0);
  lista.forEach((d) => d.horas.forEach((v, i) => { h[i] += v / lista.length; }));
  return h.map((v) => num2(v));
}

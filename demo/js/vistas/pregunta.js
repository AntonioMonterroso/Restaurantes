import { tienda, productos, cfg, insumo } from '../datos.js';
import { historia, rango, sumaVentas, ingenieria, radar, teoricoVsReal, compraSugerida, horasPico, propinas, pequeno, personal, canales, hoyEnVivo, inicioDia } from '../historia.js';
import { Q, esc, num2 } from '../util.js';

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const raiz = (w) => w.replace(/(es|s)$/, '');
const VACIAS = new Set(['de', 'la', 'el', 'los', 'las', 'con', 'en', 'y', 'del', 'casa', 'mi', 'por', 'para', 'que', 'cuanto', 'cuantos', 'cuantas', 'vendi', 'vendimos', 'este', 'esta', 'mes', 'semana', 'hoy', 'ayer']);
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export const SUGERIDAS = [
  '¿Cuánto vendí en {top} este mes?',
  '¿Qué plato me deja más ganancia?',
  '¿Quién anuló más esta semana?',
  '¿Qué tengo que comprar para la semana?',
  '¿Cuánto se perdió en merma?',
  '¿A qué hora vendo más?',
  '¿Cuánto me queda para el tope de pequeño contribuyente?',
  '¿Cuánto me cuestan las apps de delivery?',
];

export function sugeridas() {
  const top = productos().slice().sort((a, b) => b.pop - a.pop)[0];
  const cat = tienda.base.categorias[0].nombre.toLowerCase();
  return SUGERIDAS.filter((s) => !(s.includes('pequeño') && cfg().regimen !== 'pequeno')).map((s) => s.replace('{top}', cat));
}

function periodo(q) {
  const h = historia();
  const hoy = new Date();
  if (/\bhoy\b/.test(q)) return { nombre: 'hoy', dias: null, hoy: true };
  if (/\bayer\b/.test(q)) return { nombre: 'ayer', lista: h.dias.slice(-1) };
  if (/semana pasada/.test(q)) return { nombre: 'la semana pasada', lista: h.dias.slice(-14, -7) };
  if (/semana/.test(q)) return { nombre: 'los últimos 7 días', lista: h.dias.slice(-7) };
  if (/mes pasado/.test(q) || (/mes/.test(q) && hoy.getDate() <= 3)) {
    const ini = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1).getTime();
    const fin = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getTime();
    const nombreMes = new Date(ini).toLocaleDateString('es-GT', { month: 'long' });
    return { nombre: /mes pasado/.test(q) ? `${nombreMes}` : `${nombreMes} (este mes apenas empieza)`, lista: h.dias.filter((d) => d.fecha >= ini && d.fecha < fin) };
  }
  if (/mes/.test(q)) { const ini = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getTime(); return { nombre: 'este mes', lista: h.dias.filter((d) => d.fecha >= ini) }; }
  return { nombre: 'los últimos 30 días', lista: h.dias.slice(-30) };
}

function buscarProductos(q) {
  const palabras = norm(q).split(/[^a-z0-9ñ]+/).filter((w) => w.length > 2 && !VACIAS.has(w)).map(raiz);
  const prods = productos();
  const cats = tienda.base.categorias.filter((k) => palabras.some((w) => raiz(norm(k.nombre)).includes(w) || norm(k.nombre).split(' ').some((t) => raiz(t) === w)));
  if (cats.length) return { nombre: cats.map((k) => k.nombre.toLowerCase()).join(' y '), filtro: (p) => cats.some((k) => k.id === p.categoria) };
  const ps = prods.filter((p) => norm(p.nombre).split(/[^a-z0-9ñ]+/).filter((t) => t.length > 2 && !VACIAS.has(t)).some((t) => palabras.includes(raiz(t))));
  if (ps.length) return { nombre: ps.length > 3 ? ps.slice(0, 3).map((p) => p.nombre.toLowerCase()).join(', ') + '…' : ps.map((p) => p.nombre.toLowerCase()).join(', '), filtro: (p) => ps.some((x) => x.id === p.id) };
  return null;
}

function barras(vals, etiquetas, resaltar = -1) {
  const max = Math.max(...vals, 1);
  return `<div class="barras">${vals.map((v, i) => `<i style="height:${(v / max) * 100}%" class="${i === resaltar ? 'hoy' : ''}" title="${esc(etiquetas[i])}: ${Q(v)}"></i>`).join('')}</div><div class="ejes"><span>${esc(etiquetas[0])}</span><span>${esc(etiquetas[etiquetas.length - 1])}</span></div>`;
}

export function responder(texto) {
  const q = norm(texto);
  const p = periodo(q);
  const lista = p.hoy ? [] : p.lista;

  if (/anul|robo|robando|cortesia|descuento|sospech|gaveta/.test(q)) {
    const r = radar(/semana/.test(q) ? 7 : 30);
    const t = r.filas[0];
    return `<p><b>${esc(t.m.nombre)}</b> es quien más anula: ${t.anulaciones} anulaciones por ${Q(t.montoAnul)}, <b>${t.veces.toFixed(1)} veces</b> el promedio del equipo. ${t.despues ? `${t.despues} fueron <b>después de cobrar</b>.` : ''}</p>
      <p class="chico suave" style="margin-top:6px">${r.filas.slice(1).map((f) => `${esc(f.m.nombre)}: ${f.anulaciones} (${f.veces.toFixed(1)}×)`).join(' · ')}. No acusa a nadie: le dice dónde mirar.</p>`;
  }
  if (/merma|desperdic|se perdio|tir/.test(q)) {
    const tot = tienda.e.merma.reduce((t, m) => t + m.cant * (insumo(m.insumo)?.costo || 0), 0);
    const porMotivo = {};
    tienda.e.merma.forEach((m) => { porMotivo[m.motivo] = (porMotivo[m.motivo] || 0) + m.cant * (insumo(m.insumo)?.costo || 0); });
    return `<p>En los últimos 7 días se registraron <b>${Q(tot)}</b> de merma.</p><p class="chico suave" style="margin-top:6px">${Object.entries(porMotivo).map(([k, v]) => `${esc(k)}: ${Q(v)}`).join(' · ')}</p>`;
  }
  if (/compr|proveedor|pedir al|surtir/.test(q)) {
    const c = compraSugerida();
    const tot = c.reduce((t, x) => t + x.monto, 0);
    return `<p>Para los próximos 7 días le sugiero comprar <b>${Q(tot)}</b>:</p><ul style="margin:6px 0 0;padding-left:18px">${c.slice(0, 5).map((x) => `<li>${esc(x.i.nombre)}: ${x.comprar} ${esc(x.i.unidad)} (${Q(x.monto)})</li>`).join('')}</ul>`;
  }
  if (/hora|pico|llena/.test(q)) {
    const h = horasPico();
    const max = h.indexOf(Math.max(...h));
    const desde = h.findIndex((v) => v > 0), hasta = 23 - [...h].reverse().findIndex((v) => v > 0);
    const vals = h.slice(desde, hasta + 1);
    return `<p>Su hora más fuerte es de <b>${max}:00 a ${max + 1}:00</b>, con ${Q(h[max])} en promedio.</p>${barras(vals, vals.map((_, i) => `${desde + i}:00`), max - desde)}`;
  }
  if (/propina/.test(q)) {
    const pr = propinas(7);
    return `<p>En los últimos 7 días se juntaron <b>${Q(pr.total)}</b> de propina. Repartida por puntos:</p><p class="chico suave" style="margin-top:6px">${pr.reparto.map((x) => `${esc(x.m.nombre)} ${Q(x.monto)}`).join(' · ')}</p>`;
  }
  if (/pequeno|tope|regimen/.test(q)) {
    const pc = pequeno();
    if (!pc) return '<p>Este restaurante está en el régimen general: no tiene tope de pequeño contribuyente.</p>';
    return `<p>Lleva <b>${Q(pc.llevado)}</b> de ${Q(pc.tope)} en el año (${Math.round(pc.pct * 100)} %). Le quedan <b>${Q(pc.falta)}</b> antes del tope.</p><p class="chico suave" style="margin-top:6px">Al 80 % le avisamos; al 90 % le recomendamos hablar con su contador para planear el cambio de régimen.</p>`;
  }
  if (/\biva\b|sat|impuesto/.test(q)) {
    const l = rango(30);
    const v = l.reduce((t, d) => t + d.total, 0);
    return cfg().regimen === 'pequeno'
      ? `<p>Como pequeño contribuyente paga 5 % sobre lo que vende. En los últimos 30 días serían cerca de <b>${Q(v * 0.05)}</b>.</p>`
      : `<p>En los últimos 30 días vendió ${Q(v)}. El IVA de ventas (débito) ronda <b>${Q(v - v / 1.12)}</b>. Su contador le resta el IVA de compras.</p>`;
  }
  if (/falt|inventario|desapare|cuadra/.test(q)) {
    const t = teoricoVsReal().filter((x) => x.difQ < -1).slice(0, 3);
    if (!t.length) return '<p>El inventario cuadra con lo que se vendió. Sin faltantes esta semana.</p>';
    return `<p>Esta semana faltan cosas que no se vendieron ni se registraron como merma:</p><ul style="margin:6px 0 0;padding-left:18px">${t.map((x) => `<li>${esc(x.i.nombre)}: ${num2(-x.dif)} ${esc(x.i.unidad)} (${Q(-x.difQ)})</li>`).join('')}</ul>`;
  }
  if (/personal|planilla|igss|sueldo|salario/.test(q)) {
    const s = personal(30);
    return `<p>Su planilla cuesta cerca de <b>${Q(s.total)}</b> al mes con IGSS patronal (${Q(s.igssPatronal)}) y prestaciones. Es el <b>${Math.round(s.pct * 100)} %</b> de lo que vendió en 30 días.</p>`;
  }
  if (/app|pedidosya|uber|delivery|canal|comision/.test(q)) {
    const c = canales(30);
    const a = c.find((x) => x.id === 'apps');
    return `<p>En 30 días vendió ${Q(a.ventas)} por apps y les pagó <b>${Q(a.comision)}</b> de comisión. Por WhatsApp y QR propio el margen es de ${Math.round(c.find((x) => x.id === 'whatsapp').pct * 100)} %; por apps, ${Math.round(a.pct * 100)} %.</p>`;
  }
  if (/ganancia|deja mas|rentable|margen|mejor plato|conviene/.test(q)) {
    const g = ingenieria(30).filas.slice().sort((a, b) => b.aporte - a.aporte);
    return `<p>El que más ganancia le deja es <b>${esc(g[0].p.nombre)}</b>: ${Q(g[0].aporte)} en 30 días (${Math.round(g[0].pct * 100)} % de margen por plato).</p><p class="chico suave" style="margin-top:6px">Le siguen ${g.slice(1, 4).map((x) => `${esc(x.p.nombre)} (${Q(x.aporte)})`).join(', ')}.</p>`;
  }
  if (/vende mas|mas vendido|mas pedido|favorito/.test(q)) {
    const g = ingenieria(30).filas.slice().sort((a, b) => b.cant - a.cant);
    return `<p>Lo más pedido en 30 días: <b>${esc(g[0].p.nombre)}</b> con ${g[0].cant} unidades.</p><p class="chico suave" style="margin-top:6px">${g.slice(1, 5).map((x) => `${esc(x.p.nombre)} (${x.cant})`).join(', ')}</p>`;
  }
  if (/mejor dia|que dia/.test(q)) {
    const l = rango(56);
    const prom = Array(7).fill(0).map((_, d) => { const x = l.filter((y) => y.dow === d); return x.reduce((t, y) => t + y.total, 0) / Math.max(1, x.length); });
    const max = prom.indexOf(Math.max(...prom));
    return `<p>Su mejor día es el <b>${DIAS[max]}</b>, con ${Q(prom[max])} en promedio.</p>${barras(prom, DIAS)}`;
  }

  const prod = buscarProductos(texto);
  if (/vend|venta|cuanto|cuantas|cuantos|sali/.test(q) || prod) {
    if (p.hoy) {
      const v = hoyEnVivo();
      return `<p>Hoy lleva <b>${Q(v.total)}</b> vendidos hasta esta hora, ${v.vsSemana >= 0 ? `${Math.round(v.vsSemana * 100)} % más` : `${Math.round(-v.vsSemana * 100)} % menos`} que el mismo día de la semana pasada.</p>`;
    }
    const r = sumaVentas(lista, prod?.filtro);
    const n = lista.length;
    const h = historia().dias;
    const idx = h.indexOf(lista[0]);
    const antes = idx >= n ? sumaVentas(h.slice(idx - n, idx), prod?.filtro) : null;
    const delta = antes && antes.total ? r.total / antes.total - 1 : null;
    const serie = lista.map((d) => sumaVentas([d], prod?.filtro).total);
    return `<p>${prod ? `En <b>${esc(prod.nombre)}</b>` : 'En total'} vendió <b>${Q(r.total)}</b> (${r.cant} unidades) en ${esc(p.nombre)}.${delta !== null ? ` Eso es ${delta >= 0 ? `${Math.round(delta * 100)} % más` : `${Math.round(-delta * 100)} % menos`} que el periodo anterior.` : ''}</p>${serie.length > 2 ? barras(serie, lista.map((d) => new Date(d.fecha).toLocaleDateString('es-GT', { day: 'numeric', month: 'short' }))) : ''}`;
  }
  return `<p>Todavía no sé responder eso. Pruebe con ventas de un platillo, ganancia, anulaciones, merma, compras, horas, propinas, SAT o personal.</p>`;
}

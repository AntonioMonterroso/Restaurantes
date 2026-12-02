import { tienda, cfg, productos, insumos, insumo, costoDe, cambiar, suscribir, pedidosAbiertos, mesa, empleado, alergenosDe, corte } from '../datos.js';
import { historia, hoyEnVivo, rango, ingenieria, GRUPOS_MENU, canales, radar, teoricoVsReal, pronostico, compraSugerida, personal, propinas, pequeno, horasPico, inicioDia, COMISION_APPS } from '../historia.js';
import { PALETAS, LETRAS, ALERGENOS } from '../restaurantes.js';
import { barraPersonal, EMBED } from '../app.js';
import { cargarLetras } from '../tema.js';
import { esc, Q, num2, aviso, uid, delegar, ventana, hora, hace, minutosDesde, confirmar } from '../util.js';
import { icono } from '../iconos.js';
import { comprobanteHTML } from './comun.js';
import { responder, sugeridas } from './pregunta.js';

const SECCIONES = [
  ['El día', [['hoy', 'Hoy', 'sol']]],
  ['Dinero', [['fraude', 'Antifraude y caja', 'candado'], ['ganancia', 'Ganancia por plato', 'grafica'], ['menu', 'Ingeniería de menú', 'estrella'], ['canales', 'Canales de venta', 'moto']]],
  ['Cocina', [['inventario', 'Inventario y compras', 'caja']]],
  ['Ley', [['sat', 'Impuestos', 'documento']]],
  ['Gente', [['personal', 'Personal y propinas', 'personas'], ['clientes', 'Clientes y reservas', 'corazon']]],
  ['Más', [['pregunta', 'Pregúntele', 'chispa'], ['marca', 'Su marca', 'paleta']]],
];
const MESES = (ts) => new Date(ts).toLocaleDateString('es-GT', { weekday: 'short', day: 'numeric', month: 'short' });

function barras(vals, etiquetas, resaltar = -1, alto = 140) {
  const max = Math.max(...vals, 1);
  return `<div class="barras" style="height:${alto}px">${vals.map((v, i) => `<i style="height:${(v / max) * 100}%" class="${i === resaltar ? 'hoy' : ''}" title="${esc(etiquetas[i])}: ${Q(v)}"></i>`).join('')}</div><div class="ejes"><span>${esc(etiquetas[0])}</span><span>${esc(etiquetas[etiquetas.length - 1])}</span></div>`;
}
const pct = (x) => `${Math.round(x * 100)} %`;
const kpi = (t, v, d = '', cls = '') => `<div class="kpi"><small>${t}</small><b>${v}</b>${d ? `<span class="delta ${cls}">${d}</span>` : ''}</div>`;
const alertaC = (tipo, ic, t, p, acc = '') => `<div class="alerta-caja ${tipo}"><span class="ic">${icono(ic, 18)}</span><div style="flex:1;min-width:0"><b>${t}</b><p>${p}</p></div>${acc}</div>`;

export default function montar(raiz, ruta) {
  const rid = ruta.rid;
  let sec = ruta.args[0] || 'hoy';
  let chat = [];

  const pintar = () => {
    const html = (VISTAS[sec] || VISTAS.hoy)();
    raiz.innerHTML = `${tienda.e.practica ? '<div class="banda-practica">MODO PRÁCTICA ACTIVO en caja</div>' : ''}${barraPersonal(rid, 'duenio')}
    <div class="duenio">
      <nav class="lateral" aria-label="Secciones del dueño">${SECCIONES.map(([g, items]) => `<span class="grupo">${g}</span>${items.map(([id, n, ic]) => `<a href="#/r/${rid}/duenio/${id}" class="${sec === id ? 'activo' : ''}" data-a="sec" data-s="${id}" title="Abre ${n}" ${sec === id ? 'aria-current="page"' : ''}>${icono(ic === 'corazon' ? 'estrella' : ic, 18)}${n}</a>`).join('')}`).join('')}</nav>
      <main class="contenido">${html}</main>
    </div>`;
    if (sec === 'pregunta') { const fin = raiz.querySelector('[data-fin-chat]'); if (EMBED) { if (fin && chat.length) scrollTo(0, Math.max(0, fin.getBoundingClientRect().bottom + scrollY - innerHeight + 24)); } else { raiz.querySelector('[data-preg]')?.focus(); fin?.scrollIntoView({ block: 'end' }); } }
  };

  const VISTAS = {
    hoy() {
      const c = cfg();
      const v = hoyEnVivo();
      const r = radar(30).filas[0];
      const subidas = insumos().filter((i) => i.antes && i.costo > i.antes).sort((a, b) => b.costo / b.antes - a.costo / a.antes);
      const falt = teoricoVsReal().filter((x) => x.difQ < -5).slice(0, 1);
      const olvidadas = pedidosAbiertos().filter((p) => p.mesa && minutosDesde(p.ultimaAtencion) >= c.servicio.olvidoMin);
      const quejas = tienda.e.encuestas.filter((s) => s.nota <= 3 && !s.atendida);
      const temp = tienda.e.temperaturas.filter((t) => fueraRango(t));
      const pc = pequeno();
      const ev = pronostico(7).find((d) => d.evento);
      const alertas = [];
      if (r && r.nivel !== 'normal') alertas.push(alertaC('peligro', 'candado', `${esc(r.m.nombre)} anula ${r.veces.toFixed(1)} veces más que el equipo`, `${r.anulaciones} anulaciones por ${Q(r.montoAnul)} en 30 días; ${r.despues} después de cobrar.`, `<a class="btn btn-chico" href="#/r/${rid}/duenio/fraude" title="Abre el radar antifraude">Ver</a>`));
      if (subidas[0]) { const i = subidas[0]; const af = productos().filter((p) => p.receta.some((x) => x.insumo === i.id)); alertas.push(alertaC('', 'grafica', `${esc(i.nombre)} subió ${pct(i.costo / i.antes - 1)}`, `${af.length} platillo${af.length === 1 ? '' : 's'} pierde${af.length === 1 ? '' : 'n'} margen: ${af.map((p) => esc(p.nombre)).join(', ')}.`, `<a class="btn btn-chico" href="#/r/${rid}/duenio/ganancia" title="Abre la ganancia por plato">Ver</a>`)); }
      if (falt[0]) alertas.push(alertaC('peligro', 'caja', `Faltan ${num2(-falt[0].dif)} ${esc(falt[0].i.unidad)} de ${esc(falt[0].i.nombre.toLowerCase())}`, `No se vendieron ni se registraron como merma (${Q(-falt[0].difQ)}).`, `<a class="btn btn-chico" href="#/r/${rid}/duenio/inventario" title="Abre el inventario">Ver</a>`));
      olvidadas.forEach((p) => alertas.push(alertaC('peligro', 'reloj', `${esc(mesa(p.mesa)?.nombre)} lleva ${minutosDesde(p.ultimaAtencion)} min sin atención`, `Mesero: ${esc(empleado(p.mesero)?.nombre || '')}.`)));
      quejas.forEach((s) => alertas.push(alertaC('peligro', 'alerta', `Cliente molesto (${s.nota}/5) hace ${hace(s.ts)}`, `«${esc(s.texto || 'Sin comentario')}». El gerente ya recibió el aviso.`)));
      temp.forEach((t) => alertas.push(alertaC('', 'alerta', `${esc(t.equipo)} a ${t.valor} °C`, 'Fuera de rango. Revise la puerta y el empaque.', `<a class="btn btn-chico" href="#/r/${rid}/equipo" title="Abre la pantalla del equipo">Ver</a>`)));
      if (pc && pc.nivel !== 'verde') alertas.push(alertaC('', 'documento', `Va en ${pct(pc.pct)} del tope de pequeño contribuyente`, `Le quedan ${Q(pc.falta)}. Hable con su contador antes de pasarse.`, `<a class="btn btn-chico" href="#/r/${rid}/duenio/sat" title="Abre la sección de SAT">Ver</a>`));
      if (ev) alertas.push(alertaC('ok', 'calendario', `${esc(ev.evento)} el ${MESES(ev.fecha)}`, `Espere ${pct(ev.factor - 1)} más de venta. La compra sugerida ya lo toma en cuenta.`, `<a class="btn btn-chico" href="#/r/${rid}/duenio/inventario" title="Abre la compra sugerida">Ver</a>`));
      const ult = rango(14);
      const h = horasPico();
      const desde = h.findIndex((x) => x > 0), hasta = 23 - [...h].reverse().findIndex((x) => x > 0);
      return `<div class="titulo-pag"><div><h1>${saludo()}.</h1><p>${new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' })} · ${esc(c.ciudad)}</p></div><a class="btn" href="#/r/${rid}/duenio/pregunta" title="Pregúntele al restaurante con sus propias palabras">${icono('chispa', 18)} Pregúntele</a></div>
      <div class="kpis">
        ${kpi('Vendido hoy (hasta esta hora)', Q(v.total), `${v.vsSemana >= 0 ? '▲' : '▼'} ${pct(Math.abs(v.vsSemana))} vs. el ${['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date().getDay()]} pasado`, v.vsSemana >= 0 ? 'sube' : 'baja')}
        ${kpi('Clientes hoy', v.clientes)}
        ${kpi('Ticket promedio', Q(v.ticket))}
        ${kpi('Costo de alimentos (ayer)', pct(v.costoPct), v.costoPct > 0.35 ? 'Arriba de 35 %' : 'Dentro de lo sano', v.costoPct > 0.35 ? 'baja' : 'sube')}
      </div>
      <div class="dos">
        <section class="bloque"><h2>Lo que necesita su atención</h2><div class="alertas">${alertas.join('') || '<p class="vacio">Todo en orden.</p>'}</div></section>
        <section class="bloque"><h2>Así le llega cada noche</h2><p class="suave">A las 10:30 p. m., en su WhatsApp, aunque no esté en el local.</p>${resumenWA()}</section>
      </div>
      <div class="dos">
        <section class="bloque tarjeta"><h3>Últimos 14 días</h3>${barras(ult.map((d) => d.total), ult.map((d) => MESES(d.fecha)))}</section>
        <section class="bloque tarjeta"><h3>Venta promedio por hora</h3>${barras(h.slice(desde, hasta + 1), h.slice(desde, hasta + 1).map((_, i) => `${desde + i}:00`))}</section>
      </div>`;
    },

    fraude() {
      const r = radar(30);
      const h = historia();
      const turnos = [...tienda.e.turnos, ...h.turnos].slice(0, 14);
      const porCajero = {};
      turnos.forEach((t) => { porCajero[t.cajero] = (porCajero[t.cajero] || 0) + t.diferencia; });
      return `<div class="titulo-pag"><div><h1>Antifraude y caja</h1><p>El robo hormiga se esconde en anulaciones, cortesías y efectivo. Aquí sale a la luz.</p></div></div>
      <div class="en-simple">${icono('info', 18)}<span><b>En simple:</b> nadie anula ni regala sin PIN del gerente y un motivo. El radar compara a cada persona con el promedio del equipo: no acusa, le dice dónde mirar.</span></div>
      <section class="bloque"><h2>Radar por mesero · 30 días</h2>
        <div class="tabla-caja"><table class="tabla"><thead><tr><th>Persona</th><th class="der">Ventas</th><th class="der">Anulaciones</th><th class="der">Después de cobrar</th><th class="der">Cortesías</th><th class="der">Descuentos</th><th class="der">Gaveta sin venta</th><th>Nivel</th></tr></thead><tbody>
        ${r.filas.map((f) => `<tr><td data-l="Persona"><b>${esc(f.m.nombre)}</b><br><span class="chico suave">${esc(f.m.puesto)}</span></td><td class="der" data-l="Ventas">${Q(f.ventas)}</td><td class="der" data-l="Anulaciones">${f.anulaciones} · ${Q(f.montoAnul)}<br><span class="chico ${f.veces > 1.5 ? 'baja' : 'suave'}">${f.veces.toFixed(1)}× el promedio</span></td><td class="der" data-l="Después de cobrar">${f.despues}</td><td class="der" data-l="Cortesías">${f.cortesias}</td><td class="der" data-l="Descuentos">${f.descuentos}</td><td class="der" data-l="Gaveta">${f.gaveta}</td><td data-l="Nivel"><span class="insignia ${f.nivel === 'alto' ? 'insignia-peligro' : f.nivel === 'medio' ? 'insignia-alerta' : 'insignia-ok'}">${f.nivel === 'alto' ? 'Revisar' : f.nivel === 'medio' ? 'Atento' : 'Normal'}</span></td></tr>`).join('')}
        </tbody></table></div>
      </section>
      <div class="dos">
        <section class="bloque"><h2>Cuadres de caja a ciegas</h2>
          <div class="fila" style="margin-bottom:12px">${Object.entries(porCajero).map(([id, d]) => `<span class="insignia ${d < -50 ? 'insignia-peligro' : 'insignia-ok'}">${esc(empleado(id)?.nombre || id)}: ${d < 0 ? 'faltan ' + Q(-d) : 'cuadra'} en 14 turnos</span>`).join('')}</div>
          <div class="tabla-caja"><table class="tabla"><thead><tr><th>Turno</th><th>Cajero</th><th class="der">Esperado</th><th class="der">Contado</th><th class="der">Diferencia</th></tr></thead><tbody>
          ${turnos.map((t) => `<tr><td data-l="Turno">${MESES(t.fecha)} · ${esc(t.turno)}</td><td data-l="Cajero">${esc(empleado(t.cajero)?.nombre || '')}</td><td class="der" data-l="Esperado">${Q(t.esperado)}</td><td class="der" data-l="Contado">${Q(t.contado)}</td><td class="der ${t.diferencia < -5 ? 'baja' : ''}" data-l="Diferencia">${t.diferencia < 0 ? '−' : ''}${Q(Math.abs(t.diferencia))}</td></tr>`).join('')}
          </tbody></table></div>
        </section>
        <section class="bloque"><h2>Bitácora</h2><p class="suave">Cada anulación, cortesía y descuento, con quién, quién autorizó y por qué.</p>
          <div class="tabla-caja"><table class="tabla"><tbody>
          ${r.todas.slice(0, 16).map((b) => `<tr><td data-l="Cuándo">${MESES(b.ts)} ${hora(b.ts)}</td><td data-l="Qué"><b>${{ anulacion: 'Anulación', cortesia: 'Cortesía', descuento: 'Descuento', gaveta: 'Gaveta abierta' }[b.tipo]}</b> ${b.producto ? '· ' + esc(b.producto) : ''}<br><span class="chico suave">${esc(empleado(b.quien)?.nombre || b.quien)} · ${esc(b.motivo)}${b.autorizo === b.quien ? ' · <b class="baja">se autorizó solo</b>' : ''}${b.despuesDeCobro ? ' · <b class="baja">después de cobrar</b>' : ''}</span></td><td class="der" data-l="Monto">${b.monto ? Q(b.monto) : ''}</td></tr>`).join('')}
          </tbody></table></div>
        </section>
      </div>`;
    },

    ganancia() {
      const subidas = insumos().filter((i) => i.antes && i.costo > i.antes);
      const filas = productos().map((p) => { const c = costoDe(p); return { p, c, m: p.precio - c, fc: c / p.precio }; }).sort((a, b) => b.fc - a.fc);
      const costosAntes = Object.fromEntries(insumos().map((i) => [i.id, i.antes || i.costo]));
      return `<div class="titulo-pag"><div><h1>Ganancia por plato</h1><p>Cada compra actualiza el costo de cada receta. Usted ve el margen real, plato por plato.</p></div><button class="btn btn-primario" data-a="compra" title="Registra el precio nuevo de un insumo y vea cómo cambia el margen">${icono('plus', 18)} Registrar compra</button></div>
      ${subidas.length ? `<section class="bloque"><h2>Precios que subieron</h2><div class="alertas">${subidas.map((i) => {
        const af = productos().filter((p) => p.receta.some((x) => x.insumo === i.id));
        return alertaC('', 'grafica', `${esc(i.nombre)}: de ${Q(i.antes)} a ${Q(i.costo)} por ${esc(i.unidad)} (+${pct(i.costo / i.antes - 1)})`, af.map((p) => {
          const antes = costoDe(p, costosAntes), ahora = costoDe(p);
          const mAntes = 1 - antes / p.precio;
          const sug = Math.ceil((ahora / (1 - mAntes)) * 2) / 2;
          return `${esc(p.nombre)}: margen de ${pct(mAntes)} a ${pct(1 - ahora / p.precio)}. Para mantenerlo, cóbrelo a ${Q(sug)}.`;
        }).join('<br>'));
      }).join('')}</div></section>` : ''}
      <section class="bloque"><h2>Todos los platillos</h2><p class="suave">Ordenados por costo de alimentos. Lo sano está entre 25 % y 35 %.</p>
        <div class="tabla-caja"><table class="tabla"><thead><tr><th>Platillo</th><th class="der">Precio</th><th class="der">Costo</th><th class="der">Le queda</th><th class="der">Costo de alimentos</th></tr></thead><tbody>
        ${filas.map((f) => `<tr><td data-l="Platillo"><b>${esc(f.p.nombre)}</b><br><span class="chico suave">${f.p.receta.map((r) => esc(insumo(r.insumo)?.nombre)).join(', ')}</span></td><td class="der" data-l="Precio">${Q(f.p.precio)}</td><td class="der" data-l="Costo">${Q(f.c)}</td><td class="der" data-l="Le queda">${Q(f.m)}</td><td class="der" data-l="Costo de alimentos"><span class="insignia ${f.fc > 0.38 ? 'insignia-peligro' : f.fc > 0.33 ? 'insignia-alerta' : 'insignia-ok'}">${pct(f.fc)}</span></td></tr>`).join('')}
        </tbody></table></div>
      </section>`;
    },

    menu() {
      const ing = ingenieria(30);
      const maxC = Math.max(...ing.filas.map((f) => f.cant), 1), maxM = Math.max(...ing.filas.map((f) => f.margen), 1);
      const escala = (v, umbral, max) => (v < umbral ? (v / umbral) * 50 : 50 + ((v - umbral) / Math.max(1e-6, max - umbral)) * 46);
      return `<div class="titulo-pag"><div><h1>Ingeniería de menú</h1><p>Qué subir de precio, qué empujar y qué quitar. Con lo vendido en 30 días.</p></div></div>
      <div class="dos">
        <section class="bloque"><div class="matriz" role="img" aria-label="Matriz de platillos por popularidad y margen">
          <span class="cuad q1">Estrellas</span><span class="cuad q2">Caballos</span><span class="cuad q3">Rompecabezas</span><span class="cuad q4">Perros</span>
          <span class="eje ex"></span><span class="eje ey"></span>
          ${ing.filas.map((f) => { const x = Math.max(3, escala(f.cant, ing.umbralPop, maxC)); const corto = f.p.nombre.length > 18 ? f.p.nombre.slice(0, 16).trim() + '…' : f.p.nombre; return `<button class="punto-m g-${f.grupo} ${x > 66 ? 'izq' : ''}" style="left:${x}%;bottom:${Math.max(4, escala(f.margen, ing.margenProm, maxM))}%" title="${esc(f.p.nombre)}: ${f.cant} vendidos, deja ${Q(f.margen)} c/u" aria-label="${esc(f.p.nombre)}: ${f.cant} vendidos, deja ${Q(f.margen)} cada uno"><span>${esc(corto)}</span></button>`; }).join('')}
        </div><div class="ejes" style="margin-top:8px"><span>← Se pide poco</span><span>Se pide mucho →</span></div><p class="nota">Arriba deja más dinero por plato; abajo, menos.</p></section>
        <section class="bloque pila">${Object.entries(GRUPOS_MENU).map(([k, g]) => {
          const fs = ing.filas.filter((f) => f.grupo === k);
          return `<div class="tarjeta"><div class="entre"><h3><span class="g-${k}" style="display:inline-block;width:10px;height:10px;border-radius:99px;margin-right:8px"></span>${g.nombre}</h3><span class="insignia">${fs.length}</span></div><p class="chico suave" style="margin-top:4px">${g.que}</p><p class="chico" style="margin-top:6px"><b>Qué hacer:</b> ${g.accion}</p><p class="chico" style="margin-top:6px">${fs.map((f) => esc(f.p.nombre)).join(' · ') || '—'}</p></div>`;
        }).join('')}</section>
      </div>`;
    },

    canales() {
      const c = canales(30);
      const apps = c.find((x) => x.id === 'apps');
      const pasar = num2(apps.ventas * 0.2 * (COMISION_APPS - 0.01));
      return `<div class="titulo-pag"><div><h1>Canales de venta</h1><p>Cuánto le queda de verdad según por dónde entra el pedido.</p></div></div>
      <div class="kpis">${c.map((x) => kpi(x.nombre, Q(x.ventas), `Le queda ${pct(x.pct)}${x.comision ? ' · comisión ' + Q(x.comision) : ''}`, x.id === 'apps' ? 'baja' : 'sube')).join('')}</div>
      <div class="dos">
        ${alertaC('ok', 'enviar', `Si 2 de cada 10 pedidos de apps pasaran a su WhatsApp, ganaría ${Q(pasar)} más al mes`, 'Con el enlace de pedidos propio, lealtad por teléfono y un cupón en la bolsa del pedido de la app.')}
        ${alertaC('', 'info', 'Integración con PedidosYa: plan futuro', 'PedidosYa tiene una conexión oficial para sistemas de caja (recibir pedidos, marcarlos listos y apagar agotados). Requiere aprobarse como socio; la dejamos lista para una segunda etapa.')}
      </div>
      <p class="nota" style="margin-top:12px">Comisión de apps usada en el cálculo: ${pct(COMISION_APPS)} (referencia de mercado; se ajusta a la de su contrato).</p>`;
    },

    inventario() {
      const t = teoricoVsReal();
      const pr = pronostico(7);
      const comp = compraSugerida();
      const totComp = comp.reduce((s, x) => s + x.monto, 0);
      const mermaQ = tienda.e.merma.reduce((s, m) => s + m.cant * (insumo(m.insumo)?.costo || 0), 0);
      const porProv = {};
      comp.forEach((x) => { (porProv[x.i.proveedor] = porProv[x.i.proveedor] || []).push(x); });
      return `<div class="titulo-pag"><div><h1>Inventario y compras</h1><p>Lo que debería haber según lo vendido, lo que hay, lo que se perdió y lo que hay que comprar.</p></div><div class="fila"><button class="btn" data-a="merma" title="Registra algo que se perdió, con motivo y foto">${icono('basura', 18)} Registrar merma</button><button class="btn btn-primario" data-a="contar" title="Anote lo que hay en bodega para compararlo">${icono('lapiz', 18)} Contar ahora</button></div></div>
      <div class="kpis">${kpi('Faltante sin explicación (7 días)', Q(-t.filter((x) => x.difQ < 0).reduce((s, x) => s + x.difQ, 0)), 'No se vendió ni se registró como merma', 'baja')}${kpi('Merma registrada (7 días)', Q(mermaQ))}${kpi('Compra sugerida (7 días)', Q(totComp))}</div>
      <section class="bloque"><h2>Debería haber vs. hay</h2><p class="suave">Debería haber = inicial + compras − lo que gastaron las recetas vendidas − merma.</p>
        <div class="tabla-caja"><table class="tabla"><thead><tr><th>Insumo</th><th class="der">Debería haber</th><th class="der">Hay</th><th class="der">Diferencia</th><th class="der">En quetzales</th></tr></thead><tbody>
        ${t.slice(0, 10).map((x) => `<tr><td data-l="Insumo">${esc(x.i.nombre)}</td><td class="der" data-l="Debería">${num2(x.teorico)} ${esc(x.i.unidad)}</td><td class="der" data-l="Hay">${num2(x.real)} ${esc(x.i.unidad)}</td><td class="der ${x.dif < -0.01 ? 'baja' : ''}" data-l="Diferencia">${x.dif > 0 ? '+' : ''}${num2(x.dif)}</td><td class="der" data-l="En Q"><span class="insignia ${x.difQ < -20 ? 'insignia-peligro' : x.difQ < -2 ? 'insignia-alerta' : 'insignia-ok'}">${x.difQ < 0 ? '−' : ''}${Q(Math.abs(x.difQ))}</span></td></tr>`).join('')}
        </tbody></table></div>
      </section>
      <section class="bloque"><h2>Lo que viene: próximos 7 días</h2><p class="suave">Pronóstico con el mismo día de las últimas 4 semanas, quincena, feriados y fechas de Guatemala.</p>
        <div class="tarjeta">${barras(pr.map((d) => d.total), pr.map((d) => MESES(d.fecha)), pr.findIndex((d) => d.evento))}
        <div class="fila" style="margin-top:10px">${pr.filter((d) => d.evento || d.factor > 1).map((d) => `<span class="insignia insignia-acento">${MESES(d.fecha)}: ${esc(d.evento || 'Quincena')} +${pct(d.factor - 1)}</span>`).join('')}</div></div>
      </section>
      <section class="bloque"><h2>Compra sugerida · ${Q(totComp)}</h2>
        <div class="dos">${Object.entries(porProv).map(([prov, xs]) => `<div class="tarjeta"><div class="entre"><h3>${esc(prov)}</h3><b class="num">${Q(xs.reduce((s, x) => s + x.monto, 0))}</b></div>
          <ul class="chico" style="margin:8px 0;padding-left:18px">${xs.map((x) => `<li>${esc(x.i.nombre)}: ${x.comprar} ${esc(x.i.unidad)} · ${Q(x.monto)}</li>`).join('')}</ul>
          <button class="btn btn-chico" data-a="proveedor" data-p="${esc(prov)}" title="Arma el pedido para el proveedor por WhatsApp (simulado)">${icono('enviar', 16)} Pedir por WhatsApp</button></div>`).join('')}</div>
      </section>
      <section class="bloque"><h2>Merma de la semana</h2>
        <div class="tabla-caja"><table class="tabla"><tbody>${tienda.e.merma.map((m) => `<tr><td data-l="Cuándo">${MESES(m.ts)}</td><td data-l="Qué">${esc(insumo(m.insumo)?.nombre)} · ${m.cant} ${esc(insumo(m.insumo)?.unidad)}<br><span class="chico suave">${esc(m.motivo)} · ${esc(m.quien)}${m.foto ? ' · con foto' : ''}</span></td><td class="der" data-l="Q">${Q(m.cant * (insumo(m.insumo)?.costo || 0))}</td></tr>`).join('')}</tbody></table></div>
      </section>`;
    },

    sat() {
      const c = cfg();
      const pc = pequeno();
      const comps = tienda.e.comprobantes;
      const pend = comps.filter((f) => !f.subido);
      const l30 = rango(30);
      const v30 = l30.reduce((t, d) => t + d.total, 0);
      const tarjeta30 = l30.reduce((t, d) => t + (d.total - d.efectivo), 0);
      return `<div class="titulo-pag"><div><h1>Impuestos</h1><p>${c.regimen === 'pequeno' ? 'Pequeño contribuyente' : 'Régimen general'} · lo que su contador necesita, al día.</p></div><button class="btn" data-a="reporte" title="Arma el reporte del mes para su contador (simulado)">${icono('documento', 18)} Reporte para el contador</button></div>
      ${pc ? `<section class="bloque tarjeta"><div class="entre"><h3>Tope de pequeño contribuyente</h3><span class="insignia ${pc.nivel === 'rojo' ? 'insignia-peligro' : pc.nivel === 'amarillo' ? 'insignia-alerta' : 'insignia-ok'}">${pct(pc.pct)}</span></div>
        <div class="medidor ${pc.nivel}" style="margin:12px 0"><i style="width:${Math.min(100, pc.pct * 100)}%"></i></div>
        <p>Lleva <b>${Q(pc.llevado)}</b> de ${Q(pc.tope)} este año. Le quedan <b>${Q(pc.falta)}</b>.</p>
        <p class="nota" style="margin-top:6px">Le avisamos al 80 % y al 90 %. Pasarse puede significar el traslado de oficio al régimen general. El tope se configura con su contador.</p></section>
        <div class="kpis">${kpi('Vendido en 30 días', Q(v30))}${kpi('Impuesto estimado (5 %)', Q(v30 * 0.05), 'Para separarlo cada mes')}</div>`
        : `<div class="kpis">${kpi('Vendido en 30 días', Q(v30))}${kpi('IVA de ventas (débito)', Q(v30 - v30 / 1.12), 'Su contador resta el IVA de compras')}${kpi('Cobrado con tarjeta', Q(tarjeta30), `Retención de IVA aprox. ${Q(((tarjeta30 - tarjeta30 / 1.12) * 0.15))}`)}</div>`}
      <div class="dos">
        <section class="bloque"><h2>Cobros de la demo</h2>
          ${pend.length ? alertaC('', 'alerta', `${pend.length} cobro${pend.length === 1 ? '' : 's'} guardado${pend.length === 1 ? '' : 's'} en el local`, 'Suben solos a la nube cuando vuelve el internet.') : ''}
          <div class="tabla-caja" style="margin-top:12px"><table class="tabla"><tbody>${comps.slice(0, 12).map((f) => `<tr><td data-l="Comprobante">No. ${f.numero}<br><span class="chico suave">${hora(f.ts)} · ${esc({ efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' }[f.metodo] || '')}</span></td><td class="der" data-l="Total">${Q(f.total)}</td><td data-l="Estado"><span class="insignia ${f.anulado ? 'insignia-peligro' : f.subido ? 'insignia-ok' : 'insignia-alerta'}">${f.anulado ? 'Devuelto' : f.subido ? 'En la nube' : 'En el local'}</span></td><td><button class="btn btn-chico" data-a="comprobante" data-id="${f.id}" title="Muestra el comprobante">Ver</button></td></tr>`).join('') || '<tr><td class="nota">Cobre una cuenta en la caja o desde el celular del cliente y aparece aquí.</td></tr>'}</tbody></table></div>
        </section>
        <section class="bloque"><h2>Lo que hace por usted</h2>
          <ul class="chico" style="padding-left:18px;display:flex;flex-direction:column;gap:8px;margin:0">
            ${c.regimen === 'pequeno' ? '<li>Semáforo del tope de pequeño contribuyente, con aviso al 80 % y al 90 %.</li><li>Separa el 5 % de cada mes para que no le agarre de sorpresa.</li>' : '<li>IVA de ventas estimado del mes y retención de tarjetas.</li>'}
            <li>Ventas por día, por forma de pago y por canal, listas para su contador.</li>
            <li>Planilla con IGSS patronal y laboral, y propinas repartidas por puntos.</li>
            <li>Todo cobro queda registrado, aunque no haya internet.</li>
          </ul>
        </section>
      </div>`;
    },

    personal() {
      const s = personal(30);
      const pr = propinas(7);
      return `<div class="titulo-pag"><div><h1>Personal y propinas</h1><p>Cuánto cuesta el equipo de verdad y cómo se reparte la propina sin pleitos.</p></div></div>
      <div class="kpis">${kpi('Costo total del equipo (mes)', Q(s.total), `${pct(s.pct)} de las ventas`, s.pct > 0.32 ? 'baja' : 'sube')}${kpi('IGSS patronal (12.67 %)', Q(s.igssPatronal), 'Incluye IRTRA e INTECAP')}${kpi('IGSS laboral (4.83 %)', Q(s.igssLaboral), 'Se descuenta al empleado')}${kpi('Propinas (7 días)', Q(pr.total))}</div>
      <div class="dos">
        <section class="bloque"><h2>Costo del equipo</h2><div class="tabla-caja"><table class="tabla"><tbody>
          ${s.eq.map((m) => `<tr><td data-l="Persona">${esc(m.nombre)}<br><span class="chico suave">${esc(m.puesto)}</span></td><td class="der" data-l="Salario">${Q(m.salario)}</td></tr>`).join('')}
          <tr><td>Bonificación incentivo</td><td class="der">${Q(s.bonif)}</td></tr><tr><td>IGSS patronal</td><td class="der">${Q(s.igssPatronal)}</td></tr><tr><td>Provisión de aguinaldo, bono 14 e indemnización</td><td class="der">${Q(s.prestaciones)}</td></tr>
          <tr><td><b>Total al mes</b></td><td class="der"><b>${Q(s.total)}</b></td></tr>
        </tbody></table></div><p class="nota" style="margin-top:8px">Lo sano en restaurantes es 25–32 % de las ventas.</p></section>
        <section class="bloque"><h2>Reparto de propinas por puntos</h2><p class="suave">Cada puesto tiene puntos. Todo queda escrito y cada quien recibe su recibo.</p>
          <div class="tabla-caja"><table class="tabla"><thead><tr><th>Persona</th><th class="der">Puntos</th><th class="der">Le toca</th></tr></thead><tbody>
          ${pr.reparto.map((x) => `<tr><td data-l="Persona">${esc(x.m.nombre)} <span class="chico suave">${esc(x.m.puesto)}</span></td><td class="der" data-l="Puntos">${x.m.puntos}</td><td class="der" data-l="Le toca">${Q(x.monto)}</td></tr>`).join('')}
          </tbody></table></div>
          <button class="btn" style="margin-top:12px" data-a="recibos" title="Manda a cada persona su recibo de propina por WhatsApp (simulado)">${icono('enviar', 16)} Mandar recibos</button>
        </section>
      </div>`;
    },

    clientes() {
      const cl = tienda.e.clientes;
      const hoyMD = new Date();
      const proxCumple = cl.filter((x) => { if (!x.cumple) return false; const [m, d] = x.cumple.split('-').map(Number); const f = new Date(hoyMD.getFullYear(), m - 1, d); const dd = (f - inicioDia()) / 86400000; return dd >= 0 && dd <= 7; });
      const dormidos = cl.filter((x) => Date.now() - x.ultima > 30 * 86400000);
      const enc = tienda.e.encuestas;
      const prom = enc.reduce((t, s) => t + s.nota, 0) / Math.max(1, enc.length);
      const res = (tienda.e.reservas || []).filter((r) => r.ts >= inicioDia()).sort((a, b) => a.ts - b.ts);
      return `<div class="titulo-pag"><div><h1>Clientes y reservas</h1><p>Que vuelvan más seguido, que no dejen la mesa vacía y que la queja llegue a usted antes que a Google.</p></div></div>
      <div class="kpis">${kpi('Clientes con tarjeta de puntos', cl.length)}${kpi('Calificación promedio', prom.toFixed(1) + ' / 5', `${enc.length} opiniones`)}${kpi('Cumpleaños esta semana', proxCumple.length)}${kpi('No vienen hace 30 días', dormidos.length)}</div>
      <div class="dos">
        <section class="bloque"><h2>Para mandarles mensaje</h2><div class="alertas">
          ${proxCumple.map((x) => alertaC('ok', 'estrella', `${esc(x.nombre)} cumple años el ${x.cumple.split('-').reverse().join('/')}`, `${x.visitas} visitas · ${Q(x.gasto)} gastados.`, `<button class="btn btn-chico" data-a="wa" data-t="Feliz cumpleaños" title="Manda un regalo de cumpleaños por WhatsApp (simulado)">Regalo</button>`)).join('')}
          ${dormidos.map((x) => alertaC('', 'reloj', `${esc(x.nombre)} no viene hace ${Math.round((Date.now() - x.ultima) / 86400000)} días`, 'Un mensaje con algo nuevo de la carta suele traerlos de vuelta.', `<button class="btn btn-chico" data-a="wa" data-t="Lo extrañamos" title="Manda un mensaje por WhatsApp (simulado)">Mensaje</button>`)).join('')}
        </div></section>
        <section class="bloque"><h2>Opiniones</h2><div class="alertas">${enc.slice(0, 6).map((s) => alertaC(s.nota <= 3 ? 'peligro' : 'ok', s.nota <= 3 ? 'alerta' : 'estrella', `${'★'.repeat(s.nota)}${'☆'.repeat(5 - s.nota)} · hace ${hace(s.ts)}`, esc(s.texto || 'Sin comentario'))).join('')}</div>
        <p class="nota" style="margin-top:8px">A todos se les invita a Google, sin filtrar. Las quejas llegan a la caja en ese momento para arreglarlas en la mesa.</p></section>
      </div>
      <section class="bloque"><h2>Reservas</h2>
        ${res.length ? `<div class="tabla-caja"><table class="tabla"><tbody>${res.map((r) => `<tr><td data-l="Cuándo">${MESES(r.ts)} ${hora(r.ts)}</td><td data-l="Quién">${esc(r.nombre)} · ${r.personas} pers.${r.nota ? `<br><span class="chico suave">${esc(r.nota)}</span>` : ''}</td><td data-l="Anticipo"><span class="insignia ${r.anticipo ? 'insignia-ok' : 'insignia-alerta'}">${r.anticipo ? 'Anticipo ' + Q(r.anticipo) : 'Sin anticipo'}</span></td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Sin reservas próximas.</p>'}
        <p class="nota" style="margin-top:8px">Con anticipo, las mesas vacías por reservas que no llegan bajan a la tercera parte. Enlace para reservar: <a href="#/r/${rid}/cliente/reservar">abrir</a>.</p>
      </section>`;
    },

    pregunta() {
      const sug = sugeridas();
      return `<div class="titulo-pag"><div><h1>Pregúntele al restaurante</h1><p>Escriba como le hablaría a su contador. Responde con sus datos.</p></div></div>
      <div class="chat-ia">
        ${chat.length ? '' : `<div class="burbuja">Hola. Pregúnteme cuánto vendió, qué le deja más, quién anuló, qué comprar o cómo va con la SAT.</div>`}
        ${chat.map((m) => `<div class="burbuja ${m.yo ? 'yo' : ''}">${m.yo ? esc(m.t) : m.t}</div>`).join('')}
        <span data-fin-chat></span>
        <div class="sugeridas">${sug.map((s) => `<button class="chip" data-a="preg" data-q="${esc(s)}" title="Pregunta: ${esc(s)}">${esc(s)}</button>`).join('')}</div>
        <form class="fila" data-a-form="preg" style="flex-wrap:nowrap"><input class="entrada" data-preg placeholder="Ej.: ¿cuánto vendí en tostadas este mes?" aria-label="Su pregunta"><button class="btn btn-primario" title="Manda la pregunta">${icono('enviar', 18)}</button></form>
        <p class="nota">En la demo responde con reglas sobre los datos de ejemplo. En el sistema real se conecta a inteligencia artificial y entiende cualquier pregunta.</p>
      </div>`;
    },

    marca() {
      const c = cfg();
      const m = tienda.base.mesas[2];
      return `<div class="titulo-pag"><div><h1>Su marca</h1><p>Colores, letra, forma de la carta y nombre. Pruébelo: el celular de la derecha cambia al instante.</p></div><button class="btn" data-a="original" title="Vuelve al diseño original de este restaurante">${icono('reiniciar', 16)} Volver al original</button></div>
      <div class="marca-grid">
        <div class="pila">
          <section class="tarjeta pila"><h3>Nombre</h3>
            <div class="dos" style="gap:12px"><label class="campo"><span>Nombre del restaurante</span><input data-campo="nombre" value="${esc(c.nombre)}"></label><label class="campo"><span>Frase</span><input data-campo="eslogan" value="${esc(c.eslogan)}"></label></div>
            <div class="fila"><button class="btn btn-primario btn-chico" data-a="guardarNombre" title="Guarda el nombre y la frase">Guardar nombre</button></div></section>
          <section class="tarjeta pila"><h3>Colores</h3><div class="paletas">${PALETAS.map((p) => `<button class="paleta" data-a="paleta" data-id="${p.id}" aria-pressed="${c.tema.paleta === p.id}" title="Usa la paleta ${esc(p.nombre)}"><span class="tiras"><i style="background:${p.fondo}"></i><i style="background:${p.acento}"></i><i style="background:${p.acento2}"></i><i style="background:${p.texto}"></i></span>${esc(p.nombre)}</button>`).join('')}</div></section>
          <section class="tarjeta pila"><h3>Letra</h3><div class="paletas">${Object.entries(LETRAS).map(([id, l]) => { cargarLetras(id); return `<button class="letra" data-a="letra" data-id="${id}" aria-pressed="${c.tema.letras === id}" title="Usa la letra ${esc(l.titulo)}"><b style="font-family:'${l.titulo}'">${esc(c.nombre.split(' ').slice(-1)[0])}</b><small style="font-family:'${l.texto}'">${esc(l.titulo)} + ${esc(l.texto)}</small></button>`; }).join('')}</div></section>
          <section class="tarjeta pila"><h3>Forma de la carta</h3><div class="fila">${[['tarjetas', 'Tarjetas con dibujo'], ['lista', 'Lista sencilla'], ['carta', 'Carta elegante']].map(([id, n]) => `<button class="chip ${c.tema.carta === id ? 'activo' : ''}" data-a="carta" data-id="${id}" title="Muestra la carta como ${n.toLowerCase()}">${n}</button>`).join('')}</div>
            <h3 style="margin-top:8px">Esquinas</h3><div class="fila">${[[4, 'Rectas'], [10, 'Suaves'], [18, 'Redondas']].map(([v, n]) => `<button class="chip ${c.tema.radio === v ? 'activo' : ''}" data-a="radio" data-v="${v}" title="Esquinas ${n.toLowerCase()}">${n}</button>`).join('')}</div>
            <h3 style="margin-top:8px">Logo</h3><div class="fila">${[['circulo', 'Círculo'], ['cuadro', 'Cuadro'], ['anillo', 'Anillo']].map(([v, n]) => `<button class="chip ${c.tema.logo === v ? 'activo' : ''}" data-a="logo" data-v="${v}" title="Logo en ${n.toLowerCase()}">${n}</button>`).join('')}</div>
            <p class="nota">En el sistema real va su logo, sus fotos y lo que haga falta. Y si el restaurante cambia de giro, cambia también la forma de trabajar: mesas, mostrador, tiempos o estaciones.</p></section>
        </div>
        <div><div class="previa-cel"><iframe src="?embed=1#/r/${rid}/cliente/${m.id}" title="Vista previa de la carta en el celular" data-previa></iframe></div></div>
      </div>`;
    },
  };

  function saludo() { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
  function fueraRango(t) { return /congel/i.test(t.equipo) ? t.valor > -15 : t.valor > 5 || t.valor < 0; }

  function resumenWA() {
    const c = cfg();
    const v = hoyEnVivo();
    const r = radar(7).filas[0];
    const ing = ingenieria(7).filas.slice().sort((a, b) => b.cant - a.cant)[0];
    const turnos = [...tienda.e.turnos, ...historia().turnos].slice(0, 2);
    const dif = turnos.reduce((t, x) => t + x.diferencia, 0);
    const mermaQ = tienda.e.merma.reduce((s, m) => s + m.cant * (insumo(m.insumo)?.costo || 0), 0);
    const ayer = historia().dias.slice(-1)[0];
    const total = Math.max(v.total, ayer.total);
    return `<div class="wa"><div class="wa-cab"><span class="logo logo-circulo" style="width:34px;height:34px;font-size:13px">SM</span><span><b>Studio Monterroso · ${esc(c.nombre)}</b><small>Resumen de la noche</small></span></div>
      <div class="wa-cuerpo"><div class="wa-msj">*Cierre de hoy* 🌙
Ventas: *${Q(total)}* (${v.vsSemana >= 0 ? '+' : '−'}${pct(Math.abs(v.vsSemana))} vs. semana pasada)
Clientes: ${Math.round(total / v.ticket)} · Ticket: ${Q(v.ticket)}
Caja: ${Math.abs(dif) < 5 ? 'cuadrada ✅' : (dif < 0 ? 'faltan ' : 'sobran ') + Q(Math.abs(dif)) + ' ⚠️'}
Anulaciones: ${r.anulaciones} en la semana (más: ${esc(r.m.nombre)})
Merma: ${Q(mermaQ)}
Lo más pedido: ${esc(ing.p.nombre)}
Mañana compre: ${compraSugerida().slice(0, 2).map((x) => esc(x.i.nombre.toLowerCase())).join(' y ')}<time>22:30</time></div>
      <div class="wa-msj yo">¿Por qué faltó en caja?<time>22:41</time></div>
      <div class="wa-msj">Turno tarde de ${esc(empleado(turnos[0]?.cajero)?.nombre || 'caja')}. Hubo ${r.despues} anulaciones después de cobrar esta semana. Detalle en «Antifraude».<time>22:41</time></div></div></div>`;
  }

  pintar();
  const quitar = suscribir((t) => { if (sec === 'marca' && t === 'local') return; if (sec !== 'pregunta') pintar(); });
  const quitarDel = delegar(raiz, {
    sec: (b) => { sec = b.dataset.s; history.replaceState(null, '', `#/r/${rid}/duenio/${sec}`); pintar(); window.scrollTo(0, 0); },
    compra: () => {
      const v = ventana({ titulo: 'Registrar compra', ancho: 'sm', cuerpo: `<form class="pila" data-f>
        <label class="campo"><span>Insumo</span><select name="i">${insumos().map((i) => `<option value="${i.id}">${esc(i.nombre)} · hoy ${Q(i.costo)} por ${esc(i.unidad)}</option>`).join('')}</select></label>
        <label class="campo"><span>Precio nuevo por unidad</span><input name="p" inputmode="decimal" required placeholder="0.00"></label>
        <p class="nota">En el sistema real esto sale solo de la compra que registra su bodega.</p>
        <button class="btn btn-primario" title="Guarda el precio y recalcula las recetas">Guardar y recalcular</button></form>` });
      v.el.querySelector('[data-f]').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = e.target.i.value, p = parseFloat(e.target.p.value);
        if (!(p > 0)) return;
        cambiar((e2) => { const actual = insumo(id); e2.insumos[id] = { ...(e2.insumos[id] || {}), antes: actual.costo, costo: p }; });
        v.cerrar();
        aviso('Costos recalculados en todas las recetas.');
      });
    },
    contar: () => {
      const v = ventana({ titulo: 'Conteo de bodega', ancho: 'md', cuerpo: `<form class="pila" data-f><p class="nota">Anote lo que hay. Deje vacío lo que no contó.</p><table class="tabla"><tbody>${insumos().map((i) => `<tr><td>${esc(i.nombre)}</td><td class="der" style="width:140px"><input class="entrada" style="min-height:36px;text-align:right" name="${i.id}" inputmode="decimal" placeholder="${esc(i.unidad)}" value="${tienda.e.conteos?.[i.id] ?? ''}" aria-label="Conteo de ${esc(i.nombre)}"></td></tr>`).join('')}</tbody></table>
        <div class="fila" style="justify-content:flex-end"><button type="button" class="btn" data-cerrar title="Cierra sin guardar">Cancelar</button><button class="btn btn-primario" title="Guarda el conteo y compara">Guardar conteo</button></div></form>` });
      v.el.querySelector('[data-f]').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        cambiar((e2) => { e2.conteos = {}; for (const [k, val] of fd.entries()) if (String(val).trim() !== '') e2.conteos[k] = parseFloat(val) || 0; });
        v.cerrar();
        aviso('Conteo guardado.');
      });
    },
    merma: () => {
      const v = ventana({ titulo: 'Registrar merma', ancho: 'sm', cuerpo: `<form class="pila" data-f>
        <label class="campo"><span>Insumo</span><select name="i">${insumos().map((i) => `<option value="${i.id}">${esc(i.nombre)} (${esc(i.unidad)})</option>`).join('')}</select></label>
        <label class="campo"><span>Cantidad</span><input name="c" inputmode="decimal" required></label>
        <label class="campo"><span>Motivo</span><select name="m"><option>Se venció</option><option>Se quemó o se cayó</option><option>Regresó del plato</option><option>Mal estado al recibir</option></select></label>
        <label class="btn" title="Tome una foto de lo que se perdió">${icono('subir', 16)} Foto (opcional)<input type="file" accept="image/*" capture="environment" name="f" hidden></label>
        <button class="btn btn-primario" title="Guarda la merma">Guardar</button></form>` });
      v.el.querySelector('[data-f]').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        cambiar((e2) => { e2.merma.unshift({ id: uid('m'), insumo: f.i.value, cant: parseFloat(f.c.value) || 0, motivo: f.m.value, ts: Date.now(), quien: 'Dueño', foto: !!f.f.files[0] }); });
        v.cerrar();
        aviso('Merma registrada.');
      });
    },
    proveedor: (b) => aviso(`Pedido para ${b.dataset.p} armado y enviado por WhatsApp (simulado).`),
    comprobante: (b) => { const f = tienda.e.comprobantes.find((x) => x.id === b.dataset.id); ventana({ titulo: `Comprobante No. ${f.numero}`, ancho: 'sm', cuerpo: comprobanteHTML(f) }); },
    reporte: () => aviso('Reporte del mes listo para su contador (simulado).'),
    recibos: () => aviso('Cada persona recibió su recibo de propina por WhatsApp (simulado).'),
    wa: (b) => aviso(`Mensaje «${b.dataset.t}» enviado por WhatsApp (simulado).`),
    preg: (b) => preguntar(b.dataset.q),
    paleta: (b) => { cambiar((e) => { e.ajustes.tema = { ...(e.ajustes.tema || {}), paleta: b.dataset.id }; }); refrescarMarca(); },
    letra: (b) => { cambiar((e) => { e.ajustes.tema = { ...(e.ajustes.tema || {}), letras: b.dataset.id }; }); refrescarMarca(); },
    carta: (b) => { cambiar((e) => { e.ajustes.tema = { ...(e.ajustes.tema || {}), carta: b.dataset.id }; }); refrescarMarca(); },
    radio: (b) => { cambiar((e) => { e.ajustes.tema = { ...(e.ajustes.tema || {}), radio: +b.dataset.v }; }); refrescarMarca(); },
    logo: (b) => { cambiar((e) => { e.ajustes.tema = { ...(e.ajustes.tema || {}), logo: b.dataset.v }; }); refrescarMarca(); },
    guardarNombre: () => {
      const n = raiz.querySelector('[data-campo="nombre"]').value.trim(), s = raiz.querySelector('[data-campo="eslogan"]').value.trim();
      cambiar((e) => { e.ajustes.nombre = n || null; e.ajustes.eslogan = s; });
      refrescarMarca();
      aviso('Nombre guardado.');
    },
    original: () => { cambiar((e) => { e.ajustes.tema = {}; e.ajustes.nombre = null; e.ajustes.eslogan = undefined; }); refrescarMarca(); aviso('Volvió el diseño original.'); },
  });

  async function refrescarMarca() {
    const y = window.scrollY;
    pintar();
    window.scrollTo(0, y);
  }

  function preguntar(t) {
    if (!t?.trim()) return;
    chat.push({ yo: true, t });
    chat.push({ yo: false, t: responder(t) });
    pintar();
  }
  const enviarForm = (e) => {
    const f = e.target.closest('[data-a-form="preg"]');
    if (!f) return;
    e.preventDefault();
    preguntar(f.querySelector('[data-preg]').value);
  };
  raiz.addEventListener('submit', enviarForm);

  return () => { quitar(); quitarDel(); raiz.removeEventListener('submit', enviarForm); };
}

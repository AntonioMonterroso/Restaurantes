import { tienda, cfg, productos, disponible, porciones, cambiar, suscribir, pedidoDeMesa, pedidosAbiertos, mesa, nuevoItem, siguienteNumero, descontarPorciones, totalItem, totalPedido, saldoPedido, empleado, registrar, alergenosDe } from '../datos.js';
import { historia, inicioDia } from '../historia.js';
import { ALERGENOS } from '../restaurantes.js';
import { barraPersonal } from '../app.js';
import { esc, Q, num2, aviso, uid, delegar, ventana, minutosDesde, hace, hora, sonar, confirmar } from '../util.js';
import { icono } from '../iconos.js';
import { elegirOpciones, ventanaCobro, ventanaAnular, comprobanteHTML } from './comun.js';

const ESTADO_TXT = { espera: 'En espera', nuevo: 'En cocina', preparando: 'Preparando', listo: 'Listo', servido: 'Servido', anulado: 'Anulado' };
const CANAL = { mesa: 'Mesa', llevar: 'Mostrador', whatsapp: 'WhatsApp', domicilio: 'Domicilio' };

export default function montar(raiz, ruta) {
  const rid = ruta.rid;
  let pesta = 'mesas';
  let avisosVistos = new Set(tienda.e.avisos.map((a) => a.id));

  const pintar = () => {
    const c = cfg();
    const abiertos = pedidosAbiertos();
    const fuera = abiertos.filter((p) => !p.mesa);
    const avisos = tienda.e.avisos.filter((a) => !a.atendido);
    const quejas = tienda.e.encuestas.filter((s) => s.nota <= 3 && !s.atendida);
    const olvido = c.servicio.olvidoMin;
    const cerradosHoy = tienda.e.pedidos.filter((p) => p.estado === 'cerrado' && p.cerrado >= inicioDia());
    raiz.innerHTML = `${tienda.e.practica ? '<div class="banda-practica">MODO PRÁCTICA · lo que haga aquí no cuenta en ventas ni en inventario</div>' : ''}
    ${barraPersonal(rid, 'caja', `<button class="btn btn-primario btn-chico" data-a="nuevo" aria-label="Nuevo pedido" title="Toma un pedido nuevo para una mesa o para llevar">${icono('plus', 16)} <span class="txt-btn">Nuevo pedido</span></button>`)}
    <div class="pagina">
      <div class="en-simple">${icono('info', 18)}<span><b>En simple:</b> toque una mesa para ver su cuenta, agregar, cobrar o dividir. Las mesas con borde rojo llevan ${olvido} minutos o más sin que nadie las atienda.</span></div>
      <div class="caja-grid">
        <div>
          <div class="fila" role="tablist" style="margin-bottom:16px">
            <button class="chip ${pesta === 'mesas' ? 'activo' : ''}" data-a="pesta" data-p="mesas" role="tab" aria-selected="${pesta === 'mesas'}" title="Muestra el mapa de mesas">${icono('mesa', 16)} Mesas</button>
            <button class="chip ${pesta === 'fuera' ? 'activo' : ''}" data-a="pesta" data-p="fuera" role="tab" aria-selected="${pesta === 'fuera'}" title="Pedidos de mostrador, WhatsApp y domicilio">${icono('bolsa', 16)} Llevar y domicilio <span class="insignia">${fuera.length}</span></button>
            <button class="chip ${pesta === 'cobrados' ? 'activo' : ''}" data-a="pesta" data-p="cobrados" role="tab" aria-selected="${pesta === 'cobrados'}" title="Cuentas cobradas hoy en esta demo">${icono('recibo', 16)} Cobrados hoy <span class="insignia">${cerradosHoy.length}</span></button>
          </div>
          ${pesta === 'mesas' ? mapaMesas(c) : pesta === 'fuera' ? colaFuera(fuera) : cobrados(cerradosHoy)}
        </div>
        <aside class="pila">
          <div class="tarjeta pila">
            <div class="entre"><h3>Avisos</h3><span class="insignia ${avisos.length + quejas.length ? 'insignia-peligro' : ''}">${avisos.length + quejas.length}</span></div>
            ${avisos.length + quejas.length ? '' : '<p class="nota">Sin avisos. Cuando una mesa llame al mesero o pida la cuenta, aparece aquí.</p>'}
            ${avisos.map((a) => `<div class="alerta-caja ${a.tipo === 'cuenta' ? '' : 'peligro'}"><span class="ic">${icono(a.tipo === 'cuenta' ? 'recibo' : 'campana', 18)}</span><div style="flex:1"><b>${esc(mesa(a.mesa)?.nombre || '')}: ${a.tipo === 'cuenta' ? 'pide la cuenta' : 'llama al mesero'}</b><p>hace ${hace(a.ts)}</p></div><button class="btn btn-chico" data-a="atender" data-id="${a.id}" title="Marca el aviso como atendido">Voy</button></div>`).join('')}
            ${quejas.map((s) => `<div class="alerta-caja peligro"><span class="ic">${icono('alerta', 18)}</span><div style="flex:1"><b>Cliente molesto ${s.mesa ? '· ' + esc(mesa(s.mesa)?.nombre || '') : ''} (${s.nota}/5)</b><p>«${esc(s.texto || 'Sin comentario')}» · hace ${hace(s.ts)}</p></div><button class="btn btn-chico" data-a="queja" data-id="${s.id}" title="Marca que el gerente ya habló con el cliente">Atendida</button></div>`).join('')}
          </div>
          ${c.servicio.tiempos ? reservasHoy() : ''}
          <div class="tarjeta pila">
            <h3>Turno de caja</h3>
            <p class="nota">Al cerrar, el cajero cuenta el efectivo <b>sin ver</b> cuánto debería haber. El sistema compara y guarda la diferencia por persona.</p>
            <button class="btn btn-oscuro" data-a="cuadre" title="Cuenta el efectivo por billete y cierra el turno">${icono('billete', 18)} Cerrar turno (cuadre a ciegas)</button>
          </div>
          <div class="tarjeta pila">
            <h3>Agotados</h3>
            <p class="nota">Lo que marque aquí desaparece del QR, de WhatsApp y de la pantalla de los meseros.</p>
            <div class="fila">${productos().filter((p) => porciones(p) !== null).map((p) => `<span class="insignia ${porciones(p) === 0 ? 'insignia-peligro' : 'insignia-alerta'}">${esc(p.nombre)}: ${porciones(p) === 0 ? 'agotado' : 'quedan ' + porciones(p)}</span>`).join('') || '<span class="nota">Todo disponible.</span>'}</div>
            <button class="btn" data-a="agotados" title="Marca platillos agotados o las porciones que quedan">${icono('lapiz', 16)} Cambiar agotados</button>
          </div>
        </aside>
      </div>
    </div>`;
  };

  function estadoMesa(m, c) {
    const p = pedidoDeMesa(m.id);
    const avisos = tienda.e.avisos.filter((a) => !a.atendido && a.mesa === m.id);
    const res = (tienda.e.reservas || []).find((r) => r.mesa === m.id && r.ts > Date.now() - 3600000 && r.ts - Date.now() < 3 * 3600000);
    if (!p) return { clase: 'libre', p: null, res, avisos };
    const min = minutosDesde(p.ultimaAtencion);
    const olvidada = min >= c.servicio.olvidoMin;
    const listos = p.items.filter((i) => i.estado === 'listo').length;
    const espera = p.items.filter((i) => i.estado === 'espera').length;
    return { clase: `ocupada ${olvidada ? 'olvidada' : ''}`, p, min, olvidada, listos, espera, avisos, res };
  }

  function mapaMesas(c) {
    return tienda.base.zonas.map((z) => `<section class="mesas-zona"><h3>${esc(z)}</h3><div class="mesas">
      ${tienda.base.mesas.filter((m) => m.zona === z).map((m) => {
        const s = estadoMesa(m, c);
        return `<button class="mesa ${s.clase}" data-a="mesa" data-id="${m.id}" title="${s.p ? 'Abre la cuenta de ' + esc(m.nombre) : 'Abre ' + esc(m.nombre) + ' con un pedido nuevo'}">
          <span class="bandera">${s.avisos?.length ? `<span class="insignia insignia-peligro">${icono(s.avisos[0].tipo === 'cuenta' ? 'recibo' : 'campana', 12)}</span>` : ''}</span>
          <b>${esc(m.nombre)}</b>
          <small>${s.p ? `${empleado(s.p.mesero)?.nombre || 'Sin mesero'} · ${hace(s.p.creado)}` : `${m.asientos} personas`}</small>
          ${s.res && !s.p ? `<span class="insignia insignia-acento">Reservada ${hora(s.res.ts)}</span>` : ''}
          ${s.olvidada ? `<span class="insignia insignia-peligro">${s.min} min sin atención</span>` : ''}
          ${s.listos ? `<span class="insignia insignia-ok">${s.listos} listo${s.listos === 1 ? '' : 's'} para servir</span>` : ''}
          ${s.espera ? `<span class="insignia">${s.espera} en espera de marchar</span>` : ''}
          ${s.p ? `<span class="m-total">${Q(totalPedido(s.p))}</span>` : '<span class="m-total tenue">Libre</span>'}
        </button>`;
      }).join('')}
    </div></section>`).join('');
  }

  function colaFuera(lista) {
    if (!lista.length) return '<p class="vacio">No hay pedidos para llevar ni a domicilio.</p>';
    return `<div class="cola">${lista.map((p) => {
      const todos = p.items.filter((i) => i.estado !== 'anulado');
      const listos = todos.filter((i) => i.estado === 'listo' || i.estado === 'servido').length;
      return `<div class="cola-item">
        <div class="entre"><b>#${p.numero} · ${esc(p.nombre || 'Sin nombre')}</b><span class="insignia ${p.canal === 'whatsapp' ? 'insignia-ok' : p.canal === 'domicilio' ? 'insignia-acento' : ''}">${CANAL[p.canal]}</span></div>
        <p class="chico suave">${todos.map((i) => `${i.cant} × ${esc(i.nombre)}`).join(' · ')}</p>
        ${p.domicilio ? `<p class="chico">${icono('moto', 14)} ${esc(p.domicilio.zona)} · ${esc(p.domicilio.direccion || '')} · envío ${Q(p.domicilio.costo)} · ${p.domicilio.repartidor ? 'Lleva: ' + esc(p.domicilio.repartidor) : '<b>Sin repartidor</b>'}</p>` : ''}
        <div class="entre"><span class="chico">${listos}/${todos.length} listos · hace ${hace(p.creado)}</span><b class="num">${Q(totalPedido(p))}${saldoPedido(p) <= 0.01 ? ' · pagado' : ''}</b></div>
        <div class="fila">
          ${p.domicilio && !p.domicilio.repartidor ? `<button class="btn btn-chico" data-a="repartidor" data-id="${p.id}" title="Asigna la moto que lleva este pedido">${icono('moto', 16)} Asignar repartidor</button>` : ''}
          <button class="btn btn-chico" data-a="ver" data-id="${p.id}" title="Abre el detalle del pedido">Ver</button>
          ${saldoPedido(p) > 0.01 ? `<button class="btn btn-primario btn-chico" data-a="cobrar" data-id="${p.id}" title="Cobra este pedido">Cobrar</button>` : `<button class="btn btn-ok btn-chico" data-a="entregar" data-id="${p.id}" title="Marca el pedido como entregado">Entregado</button>`}
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  function cobrados(lista) {
    if (!lista.length) return '<p class="vacio">Todavía no ha cobrado nada en esta demo. Cobre una mesa y aparece aquí con su comprobante.</p>';
    return `<div class="tabla-caja"><table class="tabla"><thead><tr><th>Cuenta</th><th>Hora</th><th>Pagos</th><th class="der">Total</th><th></th></tr></thead><tbody>
      ${lista.map((p) => `<tr><td data-l="Cuenta">${p.mesa ? esc(mesa(p.mesa)?.nombre) : '#' + p.numero + ' ' + esc(p.nombre || '')}</td><td data-l="Hora">${hora(p.cerrado)}</td><td data-l="Pagos">${(p.pagos || []).map((g) => g.metodo).join(', ')}</td><td class="der">${Q(totalPedido(p))}</td><td><button class="btn btn-chico" data-a="comprobantes" data-id="${p.id}" title="Muestra los comprobantes de esta cuenta">Comprobantes</button></td></tr>`).join('')}
    </tbody></table></div>`;
  }

  function reservasHoy() {
    const hoy = (tienda.e.reservas || []).filter((r) => r.ts >= inicioDia() && r.ts < inicioDia() + 86400000).sort((a, b) => a.ts - b.ts);
    return `<div class="tarjeta pila"><h3>Reservas de hoy</h3>
      ${hoy.map((r) => `<div class="entre"><span><b>${hora(r.ts)}</b> · ${esc(r.nombre)} · ${r.personas} pers.${r.nota ? `<br><span class="chico suave">${esc(r.nota)}</span>` : ''}</span><span class="insignia ${r.anticipo ? 'insignia-ok' : 'insignia-alerta'}">${r.anticipo ? 'Anticipo ' + Q(r.anticipo) : 'Sin anticipo'}</span></div>`).join('') || '<p class="nota">Sin reservas.</p>'}
    </div>`;
  }

  function verPedido(pid) {
    const v = ventana({ titulo: 'Cuenta', ancho: 'lg', cuerpo: '' });
    const p2 = () => {
      const p = tienda.e.pedidos.find((x) => x.id === pid);
      if (!p || p.estado !== 'abierto') { v.cerrar(); return; }
      const c = cfg();
      const titulo = p.mesa ? mesa(p.mesa)?.nombre : `#${p.numero} ${p.nombre}`;
      v.el.querySelector('.ventana-cab h2').textContent = `${titulo} · ${Q(totalPedido(p))}`;
      const espera = p.items.filter((i) => i.estado === 'espera');
      const listos = p.items.filter((i) => i.estado === 'listo');
      const tiempos = c.servicio.tiempos ? [1, 2, 3] : [null];
      v.cuerpo.innerHTML = `<div class="pila">
        <div class="fila">
          <span class="insignia">${empleado(p.mesero)?.nombre || CANAL[p.canal]}</span><span class="insignia">Abierta hace ${hace(p.creado)}</span>
          <span class="insignia ${minutosDesde(p.ultimaAtencion) >= c.servicio.olvidoMin ? 'insignia-peligro' : ''}">Última atención hace ${hace(p.ultimaAtencion)}</span>
        </div>
        ${tiempos.map((t) => {
          const its = p.items.filter((i) => (t === null ? true : (i.tiempo || 1) === t));
          if (!its.length) return '';
          return `<div>${t ? `<p class="chico" style="font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--suave)">${['', 'Primer tiempo', 'Segundo tiempo', 'Postre'][t]}</p>` : ''}
          <div class="cuenta-items">${its.map((i) => `<div class="ci ${i.estado === 'anulado' ? 'anulado' : ''}">
            <span class="insignia ${i.estado === 'listo' ? 'insignia-ok' : i.estado === 'espera' ? '' : i.estado === 'anulado' ? 'insignia-peligro' : 'insignia-alerta'}">${i.pagado ? 'Pagado' : i.cortesia ? 'Cortesía' : ESTADO_TXT[i.estado]}</span>
            <span>${i.cant} × ${esc(i.nombre)}${i.ops?.length ? `<small class="tenue"> · ${i.ops.map((o) => esc(o.nombre)).join(', ')}</small>` : ''}${i.alergias?.length ? ` <span class="insignia insignia-peligro">Alergia: ${i.alergias.map((a) => ALERGENOS[a]).join(', ')}</span>` : ''}${i.nota ? `<small class="tenue"> · ${esc(i.nota)}</small>` : ''}</span>
            <span class="fila" style="justify-content:flex-end"><b class="num">${i.cortesia ? '<s>' + Q(totalItem(i)) + '</s>' : Q(totalItem(i))}</b>
            ${i.estado !== 'anulado' && !i.cortesia ? `<button class="btn btn-chico" data-x="cortesia" data-i="${i.id}" title="Regala este platillo con PIN de gerente y motivo">Cortesía</button><button class="btn btn-chico" data-x="anular" data-i="${i.id}" title="Anula este platillo con PIN de gerente y motivo">Anular</button>` : ''}</span>
          </div>`).join('')}</div></div>`;
        }).join('')}
        <div class="totales"><div class="grande"><span>Total</span><span>${Q(totalPedido(p))}</span></div><div class="tenue"><span>Pagado</span><span>${Q(totalPedido(p) - saldoPedido(p))}</span></div></div>
        <div class="fila">
          <button class="btn" data-x="agregar" title="Agrega platillos a esta cuenta">${icono('plus', 18)} Agregar</button>
          ${espera.length ? `<button class="btn btn-oscuro" data-x="marchar" title="Avisa a cocina que ya puede preparar el siguiente tiempo">${icono('llama', 18)} Marchar siguiente tiempo (${espera.length})</button>` : ''}
          ${listos.length ? `<button class="btn btn-ok" data-x="servir" title="Marca como servidos los platillos listos">${icono('check', 18)} Servir ${listos.length} listo${listos.length === 1 ? '' : 's'}</button>` : ''}
          <button class="btn" data-x="atendida" title="Registra que el mesero pasó por la mesa">${icono('campana', 18)} Ya pasé por la mesa</button>
          <button class="btn" data-x="precuenta" title="Imprime la pre-cuenta para el cliente">${icono('imprimir', 18)} Pre-cuenta</button>
          <button class="btn btn-primario" data-x="cobrar" title="Cobra todo, por platillo o en partes iguales">${icono('dividir', 18)} Cobrar o dividir</button>
        </div>
      </div>`;
    };
    p2();
    const quitar = suscribir(p2);
    const obs = new MutationObserver(() => { if (!document.body.contains(v.el)) { quitar(); obs.disconnect(); } });
    obs.observe(document.body, { childList: true });
    v.cuerpo.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-x]');
      if (!b) return;
      const x = b.dataset.x;
      if (x === 'anular' || x === 'cortesia') await ventanaAnular(pid, b.dataset.i, { tipo: x === 'cortesia' ? 'cortesia' : 'anulacion' });
      else if (x === 'agregar') pos({ pedido: pid });
      else if (x === 'marchar') {
        cambiar((e2) => {
          const p = e2.pedidos.find((y) => y.id === pid);
          const sig = Math.min(...p.items.filter((i) => i.estado === 'espera').map((i) => i.tiempo || 2));
          p.items.forEach((i) => { if (i.estado === 'espera' && (i.tiempo || 2) === sig) { i.estado = 'nuevo'; i.enviado = Date.now(); } });
          p.ultimaAtencion = Date.now();
        });
        aviso('Cocina ya recibió el siguiente tiempo.');
      } else if (x === 'servir') {
        cambiar((e2) => { const p = e2.pedidos.find((y) => y.id === pid); p.items.forEach((i) => { if (i.estado === 'listo') i.estado = 'servido'; }); p.ultimaAtencion = Date.now(); });
      } else if (x === 'atendida') {
        cambiar((e2) => { const p = e2.pedidos.find((y) => y.id === pid); p.ultimaAtencion = Date.now(); });
        aviso('Anotado.');
      } else if (x === 'precuenta') aviso('Pre-cuenta enviada a la impresora (simulado).');
      else if (x === 'cobrar') ventanaCobro(pid, { modo: 'caja' });
    });
  }

  function pos({ pedido = null, mesaId = null } = {}) {
    const c = cfg();
    const carrito = [];
    let cat = tienda.base.categorias[0].id;
    let buscar = '';
    const ped = pedido ? tienda.e.pedidos.find((x) => x.id === pedido) : null;
    let destino = ped ? (ped.mesa || 'llevar') : mesaId || (c.servicio.modo === 'mostrador' ? 'llevar' : '');
    let nombre = '';
    let mesero = ped?.mesero || tienda.base.equipo.find((m) => m.mesero)?.id;
    const v = ventana({ titulo: ped ? `Agregar a ${ped.mesa ? mesa(ped.mesa)?.nombre : '#' + ped.numero}` : 'Nuevo pedido', ancho: 'xl', cuerpo: '' });
    v.cuerpo.style.overflow = 'hidden';
    v.cuerpo.style.display = 'flex';
    const p2 = () => {
      const prods = productos().filter((p) => (buscar ? p.nombre.toLowerCase().includes(buscar.toLowerCase()) : p.categoria === cat));
      const tot = carrito.reduce((t, i) => t + totalItem(i), 0);
      const libres = tienda.base.mesas.filter((m) => !pedidoDeMesa(m.id));
      v.cuerpo.innerHTML = `<div class="pos" style="flex:1">
        <div class="pos-carta">
          <div class="fila"><input class="entrada" style="max-width:260px" data-buscar placeholder="Buscar platillo" value="${esc(buscar)}" aria-label="Buscar platillo">
          ${tienda.base.categorias.map((k) => `<button class="chip ${!buscar && cat === k.id ? 'activo' : ''}" data-cat="${k.id}" title="Muestra ${esc(k.nombre)}">${esc(k.nombre)}</button>`).join('')}</div>
          <div class="pos-prods">${prods.map((p) => `<button class="pos-prod ${disponible(p) ? '' : 'agotado-x'}" data-prod="${p.id}" ${disponible(p) ? '' : 'disabled'} title="${disponible(p) ? 'Agrega ' + esc(p.nombre) : 'Agotado'}"><b>${esc(p.nombre)}</b>${alergenosDe(p).length ? `<small class="tenue">${alergenosDe(p).map((a) => ALERGENOS[a]).join(', ')}</small>` : ''}<span>${disponible(p) ? Q(p.precio) : 'Agotado'}${porciones(p) ? ` · quedan ${porciones(p)}` : ''}</span></button>`).join('')}</div>
        </div>
        <div class="pos-ticket">
          ${ped ? '' : `<label class="campo"><span>Para</span><select data-destino><option value="">Elija…</option>${libres.map((m) => `<option value="${m.id}" ${destino === m.id ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}<option value="llevar" ${destino === 'llevar' ? 'selected' : ''}>Para llevar / mostrador</option></select></label>
          ${destino === 'llevar' || c.servicio.nombreEnPedido ? `<label class="campo"><span>Nombre ${c.servicio.nombreEnPedido ? '(para llamarlo)' : ''}</span><input data-nombre value="${esc(nombre)}" placeholder="Ej.: Ana"></label>` : ''}
          ${destino && destino !== 'llevar' ? `<label class="campo"><span>Mesero</span><select data-mesero>${tienda.base.equipo.filter((m) => m.mesero).map((m) => `<option value="${m.id}" ${mesero === m.id ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select></label>` : ''}`}
          <div class="pos-lineas">${carrito.map((i, k) => `<div class="linea-t"><b>${i.cant}×</b><span>${esc(i.nombre)}${i.ops.length ? `<small>${i.ops.map((o) => esc(o.nombre)).join(' · ')}</small>` : ''}${i.nota ? `<small>${esc(i.nota)}</small>` : ''}${i.tiempo && c.servicio.tiempos ? `<small>Tiempo ${i.tiempo}</small>` : ''}</span><span class="fila" style="gap:4px"><span class="num">${Q(totalItem(i))}</span><button class="btn-icono" data-quitar="${k}" aria-label="Quitar" title="Quita esta línea">${icono('x', 16)}</button></span></div>`).join('') || '<p class="nota">Toque los platillos para agregarlos.</p>'}</div>
          <div class="totales"><div class="grande"><span>Total</span><span>${Q(tot)}</span></div></div>
          ${c.servicio.tiempos ? '<p class="nota">Las entradas salen de una vez; los fuertes y postres esperan a que usted los marche.</p>' : ''}
          <button class="btn btn-primario btn-grande" data-enviar ${carrito.length && (ped || destino) ? '' : 'disabled'} title="Manda el pedido a cocina${c.servicio.modo === 'mostrador' ? ' y abre el cobro' : ''}">${icono('enviar', 18)} Enviar a cocina</button>
        </div>
      </div>`;
    };
    p2();
    v.cuerpo.addEventListener('input', (e) => {
      if (e.target.matches('[data-buscar]')) { buscar = e.target.value; const pos2 = e.target.selectionStart; p2(); const i = v.cuerpo.querySelector('[data-buscar]'); i.focus(); i.setSelectionRange(pos2, pos2); }
      if (e.target.matches('[data-nombre]')) nombre = e.target.value;
    });
    v.cuerpo.addEventListener('change', (e) => {
      if (e.target.matches('[data-destino]')) { destino = e.target.value; p2(); }
      if (e.target.matches('[data-mesero]')) mesero = e.target.value;
    });
    v.cuerpo.addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.cat) { cat = b.dataset.cat; buscar = ''; p2(); }
      else if (b.dataset.quitar) { carrito.splice(+b.dataset.quitar, 1); p2(); }
      else if (b.dataset.prod) {
        const p = productos().find((x) => x.id === b.dataset.prod);
        let r = { cant: 1, ops: [], nota: '', alergias: [] };
        if (p.grupos.length) { r = await elegirOpciones(p); if (!r) return; }
        carrito.push({ prod: p.id, nombre: p.nombre, precio: p.precio, cant: r.cant, ops: r.ops, nota: r.nota, tiempo: p.tiempo });
        p2();
      } else if (b.dataset.enviar !== undefined) {
        let pid = pedido;
        cambiar((e2) => {
          const items = carrito.map((x) => nuevoItem(tienda.base.productos.find((y) => y.id === x.prod), { cant: x.cant, ops: x.ops, nota: x.nota }));
          descontarPorciones(e2, items);
          let p = pedido ? e2.pedidos.find((y) => y.id === pedido) : null;
          if (!p) {
            p = { id: uid('p'), numero: siguienteNumero(e2), canal: destino === 'llevar' ? 'llevar' : 'mesa', mesa: destino === 'llevar' ? null : destino, nombre: nombre.trim(), mesero: destino === 'llevar' ? null : mesero, estado: 'abierto', creado: Date.now(), ultimaAtencion: Date.now(), items: [], pagos: [], descuento: 0, practica: !!e2.practica };
            e2.pedidos.push(p);
          }
          p.items.push(...items);
          p.ultimaAtencion = Date.now();
          pid = p.id;
        });
        v.cerrar();
        aviso('Enviado a cocina.');
        if (cfg().servicio.modo === 'mostrador' && !pedido) setTimeout(() => ventanaCobro(pid, { modo: 'caja' }), 220);
      }
    });
  }

  function cuadre() {
    const cajero = tienda.base.equipo.find((m) => m.cajero) || tienda.base.equipo[1];
    const denoms = [200, 100, 50, 20, 10, 5, 1, 0.5, 0.25];
    const v = ventana({
      titulo: `Cierre de turno · ${cajero.nombre}`, ancho: 'md',
      cuerpo: `<form class="pila" data-f>
        <div class="alerta-caja"><span class="ic">${icono('candado', 18)}</span><div><b>Cuadre a ciegas</b><p>Cuente lo que hay en la gaveta. No le mostramos cuánto debería haber: así el conteo es honesto.</p></div></div>
        <div class="billetes">${denoms.map((d) => `<div class="billete"><label for="d${d}">Q ${d < 1 ? d.toFixed(2) : d}</label><input id="d${d}" data-d="${d}" inputmode="numeric" placeholder="0" aria-label="Cantidad de Q ${d}"></div>`).join('')}</div>
        <div class="entre"><span>Contado</span><b class="num" data-tot>${Q(0)}</b></div>
        <button class="btn btn-oscuro" title="Cierra el turno y compara con lo esperado">Cerrar turno</button>
      </form>`,
    });
    const f = v.el.querySelector('[data-f]');
    const suma = () => [...f.querySelectorAll('[data-d]')].reduce((t, i) => t + (+i.value || 0) * +i.dataset.d, 0);
    f.addEventListener('input', () => { f.querySelector('[data-tot]').textContent = Q(suma()); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const h = historia();
      const ultimo = h.dias[h.dias.length - 1];
      const vivos = tienda.e.pedidos.filter((p) => p.estado === 'cerrado' && p.cerrado >= inicioDia()).flatMap((p) => p.pagos).filter((g) => g.metodo === 'efectivo').reduce((t, g) => t + g.monto + g.propina, 0);
      const esperado = num2(500 + ultimo.efectivo / 2 + vivos);
      const contado = num2(suma());
      const dif = num2(contado - esperado);
      cambiar((e2) => { e2.turnos.unshift({ fecha: Date.now(), cajero: cajero.id, esperado, contado, diferencia: dif, turno: 'Hoy' }); });
      v.cuerpo.innerHTML = `<div class="pila">
        <div class="alerta-caja ${Math.abs(dif) < 5 ? 'ok' : 'peligro'}"><span class="ic">${icono(Math.abs(dif) < 5 ? 'check' : 'alerta', 18)}</span><div><b>${Math.abs(dif) < 5 ? 'Turno cuadrado' : dif < 0 ? `Faltan ${Q(-dif)}` : `Sobran ${Q(dif)}`}</b><p>Esperado ${Q(esperado)} (incluye fondo de Q 500.00) · contado ${Q(contado)}.</p></div></div>
        <p class="nota">Queda guardado por cajero. El dueño ve el historial de diferencias y le llega en el resumen de la noche.</p>
        <button class="btn" data-cerrar title="Cierra esta ventana">Listo</button></div>`;
    });
  }

  function agotados() {
    const v = ventana({
      titulo: 'Agotados y porciones', ancho: 'md',
      cuerpo: `<form class="pila" data-f>
        <p class="nota">Deje vacío si hay de sobra. Ponga 0 si se acabó. Con un número, el sistema descuenta solo y lo esconde al llegar a 0.</p>
        <table class="tabla"><tbody>${productos().map((p) => `<tr><td>${esc(p.nombre)}</td><td class="der" style="width:120px"><input class="entrada" style="min-height:36px;text-align:right" name="${p.id}" inputmode="numeric" value="${porciones(p) ?? ''}" aria-label="Porciones de ${esc(p.nombre)}"></td></tr>`).join('')}</tbody></table>
        <div class="fila" style="justify-content:flex-end"><button type="button" class="btn" data-cerrar title="Cierra sin guardar">Cancelar</button><button class="btn btn-primario" title="Guarda los agotados">Guardar</button></div>
      </form>`,
    });
    v.el.querySelector('[data-f]').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      cambiar((e2) => {
        e2.porciones = {};
        for (const [k, val] of fd.entries()) if (String(val).trim() !== '') e2.porciones[k] = Math.max(0, parseInt(val, 10) || 0);
      });
      v.cerrar();
      aviso('Agotados al día en QR, WhatsApp y meseros.');
    });
  }

  pintar();
  const quitar = suscribir((t) => {
    const nuevos = tienda.e.avisos.filter((a) => !a.atendido && !avisosVistos.has(a.id));
    if (nuevos.length) { sonar('aviso'); nuevos.forEach((a) => avisosVistos.add(a.id)); }
    pintar();
  });
  const reloj = setInterval(pintar, 30000);
  const quitarDel = delegar(raiz, {
    pesta: (b) => { pesta = b.dataset.p; pintar(); },
    mesa: (b) => { const p = pedidoDeMesa(b.dataset.id); p ? verPedido(p.id) : pos({ mesaId: b.dataset.id }); },
    nuevo: () => pos(),
    ver: (b) => verPedido(b.dataset.id),
    cobrar: (b) => ventanaCobro(b.dataset.id, { modo: 'caja' }),
    entregar: (b) => { cambiar((e) => { const p = e.pedidos.find((x) => x.id === b.dataset.id); p.items.forEach((i) => { if (i.estado !== 'anulado') i.estado = 'servido'; }); p.estado = 'cerrado'; p.cerrado = Date.now(); }); aviso('Pedido entregado.'); },
    repartidor: (b) => { cambiar((e) => { const p = e.pedidos.find((x) => x.id === b.dataset.id); p.domicilio.repartidor = 'Moto 2'; }); aviso('Moto 2 lleva el pedido. El efectivo que cobre queda a su nombre hasta liquidarlo.'); },
    atender: (b) => cambiar((e) => { const a = e.avisos.find((x) => x.id === b.dataset.id); a.atendido = true; const p = e.pedidos.find((x) => x.estado === 'abierto' && x.mesa === a.mesa); if (p) p.ultimaAtencion = Date.now(); }),
    queja: (b) => cambiar((e) => { e.encuestas.find((x) => x.id === b.dataset.id).atendida = true; }),
    cuadre,
    agotados,
    comprobantes: (b) => {
      const fs = tienda.e.comprobantes.filter((f) => f.pedido === b.dataset.id);
      ventana({ titulo: 'Comprobantes de la cuenta', ancho: 'sm', cuerpo: `<div class="pila">${fs.map(comprobanteHTML).join('') || '<p class="nota">Sin comprobantes.</p>'}</div>` });
    },
  });
  return () => { quitar(); quitarDel(); clearInterval(reloj); };
}

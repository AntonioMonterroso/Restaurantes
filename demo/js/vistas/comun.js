import { tienda, cfg, cambiar, grupo, alergenosDe, totalItem, totalPedido, saldoPedido, pagadoPedido, registrarComprobante, insumo, costoDe, mesa, corte, empleado, registrar } from '../datos.js';
import { ALERGENOS } from '../restaurantes.js';
import { ventana, esc, Q, num2, aviso, uid, hora, qrSVG, pedirPin, confirmar } from '../util.js';
import { icono } from '../iconos.js';

export function chipsAlergenos(lista, clase = 'insignia-peligro') {
  return lista.map((a) => `<span class="insignia ${clase}">${esc(ALERGENOS[a] || a)}</span>`).join('');
}

export function elegirOpciones(prod, { alergias = [] } = {}) {
  return new Promise((resolver) => {
    const grupos = (prod.grupos || []).map(grupo).filter(Boolean);
    const alerg = alergenosDe(prod);
    const choca = alerg.filter((a) => alergias.includes(a));
    let cant = 1, enviado = null;
    const v = ventana({
      titulo: prod.nombre,
      ancho: 'sm',
      cuerpo: `<form class="pila" data-f>
        ${prod.descripcion ? `<p class="suave">${esc(prod.descripcion)}</p>` : ''}
        ${alerg.length ? `<div class="fila"><span class="chico suave">Contiene:</span>${chipsAlergenos(alerg, choca.length ? 'insignia-peligro' : '')}</div>` : ''}
        ${choca.length ? `<div class="alergia-banda">${icono('alerta', 16)} Tiene ${choca.map((a) => ALERGENOS[a]).join(', ')}. Avisaremos a cocina.</div>` : ''}
        ${grupos.map((g) => `<fieldset class="opc-grupo"><legend>${esc(g.nombre)} ${g.obligatorio ? '<span class="insignia">Elija uno</span>' : '<span class="insignia">Opcional</span>'}</legend>
          ${g.opciones.map((o, i) => `<label class="opc"><input type="${g.tipo === 'uno' ? 'radio' : 'checkbox'}" name="${g.id}" value="${i}" ${g.tipo === 'uno' && i === 0 ? 'checked' : ''}><span>${esc(o.nombre)}</span><b class="num">${o.precio ? '+ ' + Q(o.precio) : ''}</b></label>`).join('')}
        </fieldset>`).join('')}
        <label class="campo"><span>Nota para cocina</span><input name="nota" maxlength="80" placeholder="Ej.: sin cebolla"></label>
        <div class="entre"><span class="contador"><button type="button" class="btn-icono" data-c="-1" aria-label="Uno menos" title="Quita uno">${icono('minus', 18)}</button><b data-cant>1</b><button type="button" class="btn-icono" data-c="1" aria-label="Uno más" title="Agrega uno">${icono('plus', 18)}</button></span>
        <button class="btn btn-primario" title="Agrega este platillo al pedido">Agregar · <span data-tot class="num">${Q(prod.precio)}</span></button></div>
      </form>`,
      alCerrar: () => resolver(enviado),
    });
    const f = v.el.querySelector('[data-f]');
    const leer = () => {
      const ops = [];
      grupos.forEach((g) => {
        f.querySelectorAll(`input[name="${g.id}"]:checked`).forEach((inp) => { const o = g.opciones[+inp.value]; ops.push({ nombre: o.nombre, precio: o.precio || 0 }); });
      });
      return ops;
    };
    const total = () => { const ops = leer(); f.querySelector('[data-tot]').textContent = Q((prod.precio + ops.reduce((t, o) => t + o.precio, 0)) * cant); };
    f.addEventListener('change', total);
    f.addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      cant = Math.max(1, Math.min(20, cant + +b.dataset.c));
      f.querySelector('[data-cant]').textContent = cant;
      total();
    });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      enviado = { cant, ops: leer(), nota: f.nota.value.trim(), alergias: choca };
      v.cerrar();
    });
  });
}

export function comprobanteHTML(f) {
  const c = cfg();
  const p = tienda.e.pedidos.find((x) => x.id === f.pedido);
  const metodo = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' }[f.metodo] || f.metodo;
  return `<div class="factura">
    <div style="text-align:center"><b>${esc(c.nombre.toUpperCase())}</b><br>${esc(c.ciudad)}<br>COMPROBANTE DE PAGO</div>
    <hr>
    <div class="ff"><span>No. ${f.numero}</span><span>${new Date(f.ts).toLocaleString('es-GT', { dateStyle: 'short', timeStyle: 'short' })}</span></div>
    ${p?.mesa ? `<div class="ff"><span>Cuenta</span><span>${esc(mesa(p.mesa)?.nombre || '')}</span></div>` : ''}
    <hr>
    ${(f.detalle || []).map((d) => `<div class="ff"><span>${d.cant} × ${esc(d.nombre)}</span><span>${Q(d.total)}</span></div>`).join('')}
    ${f.propina ? `<div class="ff"><span>Propina</span><span>${Q(f.propina)}</span></div>` : ''}
    <hr>
    <div class="ff"><b>TOTAL</b><b>${Q(f.total)}</b></div>
    <div class="ff"><span>Pagado con</span><span>${esc(metodo)}</span></div>
    ${f.anulado ? '<span class="sello" style="color:#B42318">DEVUELTO</span>' : f.subido ? '' : '<div>Guardado en el local. Sube a la nube al volver el internet.</div>'}
  </div>`;
}

export function ventanaCobro(pedidoId, { modo = 'caja', alTerminar } = {}) {
  const c = cfg();
  const ped = () => tienda.e.pedidos.find((p) => p.id === pedidoId);
  const p0 = ped();
  if (!p0) return;
  const hayPagosSinItems = (p0.pagos || []).some((x) => !x.items);
  const st = { forma: 'todo', sel: new Set(), partes: 2, pct: c.servicio.propinaSugerida, metodo: modo === 'cliente' ? 'tarjeta' : 'efectivo', recibido: '', paso: 'cuenta', factura: null };
  const v = ventana({ titulo: modo === 'cliente' ? 'Pagar desde la mesa' : `Cobrar ${p0.mesa ? mesa(p0.mesa)?.nombre : '#' + p0.numero}`, ancho: 'md', cuerpo: '' });
  const pendientes = () => ped().items.filter((i) => i.estado !== 'anulado' && !i.cortesia && !i.pagado);
  const monto = () => {
    const p = ped();
    const saldo = saldoPedido(p);
    if (st.forma === 'platillo') return num2(pendientes().filter((i) => st.sel.has(i.id)).reduce((t, i) => t + totalItem(i), 0));
    if (st.forma === 'iguales') return num2(Math.min(saldo, Math.ceil((saldo / st.partes) * 100) / 100));
    return saldo;
  };
  const pintar = () => {
    const p = ped();
    if (st.paso === 'listo') {
      v.cuerpo.innerHTML = `<div class="pila">
        <div class="alerta-caja ok"><span class="ic">${icono('check', 18)}</span><div><b>Pago registrado</b><p>${saldoPedido(p) > 0.01 ? `Falta ${Q(saldoPedido(p))} de la cuenta.` : 'La cuenta quedó pagada.'}</p></div></div>
        ${comprobanteHTML(st.factura)}
        <div class="fila"><button class="btn" data-x="imprimir" title="Imprime el comprobante en la impresora del local">${icono('imprimir', 18)} Imprimir</button><button class="btn" data-x="wa" title="Simula mandar el comprobante por WhatsApp">${icono('enviar', 18)} Mandar por WhatsApp</button>
        ${saldoPedido(p) > 0.01 ? `<button class="btn btn-primario" data-x="otra" title="Cobra la siguiente parte de la cuenta">Cobrar otra parte</button>` : `<button class="btn btn-primario" data-x="fin" title="Cierra esta ventana">Listo</button>`}</div>
      </div>`;
      return;
    }
    const pend = pendientes();
    const m = monto();
    const prop = num2(m * st.pct / 100);
    const tot = num2(m + prop);
    const cambio = st.metodo === 'efectivo' && +st.recibido ? num2(+st.recibido - tot) : null;
    v.cuerpo.innerHTML = `<div class="pila">
      <div class="fila" role="group" aria-label="Cómo pagar">
        <button class="chip ${st.forma === 'todo' ? 'activo' : ''}" data-forma="todo" title="Paga toda la cuenta">Todo</button>
        ${hayPagosSinItems || (p.pagos || []).some((x) => !x.items) ? '' : `<button class="chip ${st.forma === 'platillo' ? 'activo' : ''}" data-forma="platillo" title="Cada quien paga lo que pidió">${icono('dividir', 15)} Por platillo</button>`}
        <button class="chip ${st.forma === 'iguales' ? 'activo' : ''}" data-forma="iguales" title="Divide la cuenta en partes iguales">Partes iguales</button>
      </div>
      ${st.forma === 'platillo' ? `<div class="cuenta-items">${pend.map((i) => `<label class="ci"><input type="checkbox" data-sel="${i.id}" ${st.sel.has(i.id) ? 'checked' : ''}><span>${i.cant} × ${esc(i.nombre)}${i.ops?.length ? `<small class="tenue"> · ${i.ops.map((o) => esc(o.nombre)).join(', ')}</small>` : ''}</span><b class="num">${Q(totalItem(i))}</b></label>`).join('') || '<p class="nota">No quedan platillos por pagar.</p>'}</div>` : ''}
      ${st.forma === 'iguales' ? `<div class="entre"><span>Entre cuántas personas</span><span class="contador"><button class="btn-icono" data-partes="-1" aria-label="Menos personas" title="Una persona menos">${icono('minus', 18)}</button><b>${st.partes}</b><button class="btn-icono" data-partes="1" aria-label="Más personas" title="Una persona más">${icono('plus', 18)}</button></span></div>` : ''}
      <div>
        <p class="chico" style="font-weight:600;margin-bottom:6px">Propina voluntaria</p>
        <div class="fila">${c.servicio.propina.map((x) => `<button class="chip ${st.pct === x ? 'activo' : ''}" data-pct="${x}" title="${x ? `Agrega ${x} % de propina` : 'Sin propina'}">${x ? x + ' %' : 'Sin propina'}</button>`).join('')}</div>
      </div>
      <div class="metodos" role="group" aria-label="Forma de pago">
        ${modo === 'caja' ? `<button class="metodo" data-metodo="efectivo" aria-pressed="${st.metodo === 'efectivo'}" title="Cobra en efectivo y calcula el cambio">${icono('billete', 22)}Efectivo</button>` : ''}
        <button class="metodo" data-metodo="tarjeta" aria-pressed="${st.metodo === 'tarjeta'}" title="Cobra con tarjeta (simulado)">${icono('tarjeta', 22)}Tarjeta</button>
        <button class="metodo" data-metodo="transferencia" aria-pressed="${st.metodo === 'transferencia'}" title="Muestra el QR de la cuenta del banco y pide el comprobante">${icono('banco', 22)}Transferencia</button>
      </div>
      ${st.metodo === 'efectivo' ? `<label class="campo"><span>Recibido</span><input data-recibido inputmode="decimal" value="${esc(st.recibido)}" placeholder="${tot.toFixed(2)}"></label>${cambio !== null ? `<p class="${cambio < 0 ? 'error-campo' : ''}" style="font-weight:700">${cambio < 0 ? `Faltan ${Q(-cambio)}` : `Cambio: ${Q(cambio)}`}</p>` : ''}` : ''}
      ${st.metodo === 'transferencia' ? `<div class="fila" style="align-items:flex-start;gap:16px">${qrSVG('Transferencia ' + c.nombre + ' ' + tot.toFixed(2), 110)}<div class="pila" style="gap:6px;flex:1;min-width:180px"><p class="chico"><b>Banco Industrial · Monetaria</b><br>Cuenta 123-456789-0 · ${esc(c.nombre)}</p><label class="btn btn-chico" title="Suba la foto del comprobante; el sistema la liga a esta cuenta">${icono('subir', 16)} Subir comprobante<input type="file" accept="image/*" hidden data-comp></label><span class="nota" data-comp-msg>${st.comprobante ? 'Comprobante recibido y ligado a la cuenta.' : 'El comprobante queda guardado con la factura.'}</span></div></div>` : ''}
      ${corte() !== 'ok' ? `<div class="alerta-caja"><span class="ic">${icono('alerta', 18)}</span><div><b>Sin internet: el cobro se guarda en el local</b><p>Se registra igual y sube solo a la nube al volver la conexión.</p></div></div>` : ''}
      <div class="totales">
        <div><span>Subtotal</span><span>${Q(m)}</span></div>
        <div><span>Propina</span><span>${Q(prop)}</span></div>
        <div class="grande"><span>Total</span><span>${Q(tot)}</span></div>
        <div class="tenue chico"><span>Saldo de la cuenta</span><span>${Q(saldoPedido(p))}</span></div>
      </div>
      <button class="btn btn-primario btn-grande" data-x="pagar" ${m <= 0 || (st.metodo === 'efectivo' && cambio !== null && cambio < 0) ? 'disabled' : ''} title="Registra el pago y entrega el comprobante">${modo === 'cliente' ? 'Pagar' : 'Cobrar'} ${Q(tot)}</button>
    </div>`;
  };
  pintar();
  v.cuerpo.addEventListener('input', (e) => {
    if (e.target.matches('[data-recibido]')) {
      st.recibido = e.target.value;
      const pos = e.target.selectionStart;
      pintar();
      const r = v.cuerpo.querySelector('[data-recibido]');
      r.focus(); r.setSelectionRange(pos, pos);
    }
  });
  v.cuerpo.addEventListener('change', (e) => {
    if (e.target.matches('[data-sel]')) { e.target.checked ? st.sel.add(e.target.dataset.sel) : st.sel.delete(e.target.dataset.sel); pintar(); }
    if (e.target.matches('[data-comp]') && e.target.files[0]) { st.comprobante = true; pintar(); aviso('Comprobante recibido.'); }
  });
  v.cuerpo.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.forma) { st.forma = b.dataset.forma; pintar(); }
    else if (b.dataset.pct !== undefined) { st.pct = +b.dataset.pct; pintar(); }
    else if (b.dataset.partes) { st.partes = Math.max(2, Math.min(20, st.partes + +b.dataset.partes)); pintar(); }
    else if (b.dataset.metodo) { st.metodo = b.dataset.metodo; pintar(); }
    else if (b.dataset.x === 'pagar') {
      const m = monto();
      const prop = num2(m * st.pct / 100);
      const p = ped();
      const items = st.forma === 'platillo' ? [...st.sel] : st.forma === 'todo' ? pendientes().map((i) => i.id) : null;
      const detalle = (items ? p.items.filter((i) => items.includes(i.id)) : []).map((i) => ({ cant: i.cant, nombre: i.nombre, total: totalItem(i) }));
      if (!items) detalle.push({ cant: 1, nombre: `Parte de la cuenta (1 de ${st.partes})`, total: m });
      cambiar((e2) => {
        const pp = e2.pedidos.find((x) => x.id === pedidoId);
        const f = registrarComprobante(e2, { monto: m, propina: prop, metodo: st.metodo, pedido: pedidoId, detalle });
        st.factura = f;
        pp.pagos = pp.pagos || [];
        pp.pagos.push({ id: uid('g'), monto: m, propina: prop, metodo: st.metodo, items, comprobante: f.id, ts: Date.now(), por: modo, comprobante: !!st.comprobante });
        if (items) pp.items.forEach((i) => { if (items.includes(i.id)) i.pagado = true; });
        pp.ultimaAtencion = Date.now();
        if (saldoPedido(pp) <= 0.01) {
          pp.estado = 'cerrado'; pp.cerrado = Date.now();
          e2.avisos.forEach((a) => { if (a.mesa && a.mesa === pp.mesa) a.atendido = true; });
        }
      });
      st.paso = 'listo';
      st.sel.clear();
      pintar();
      aviso(st.factura.subido ? 'Pago registrado.' : 'Pago guardado en el local; sube al volver el internet.');
    } else if (b.dataset.x === 'otra') { st.paso = 'cuenta'; st.recibido = ''; st.comprobante = false; pintar(); }
    else if (b.dataset.x === 'fin') { v.cerrar(); alTerminar?.(ped()); }
    else if (b.dataset.x === 'imprimir') aviso('Enviado a la impresora del local (simulado).');
    else if (b.dataset.x === 'wa') aviso('Comprobante enviado por WhatsApp (simulado).');
  });
  return v;
}

export function ventanaReceta(prodId) {
  const p = tienda.base.productos.find((x) => x.id === prodId);
  if (!p) return;
  const al = alergenosDe(p);
  ventana({
    titulo: `Receta: ${p.nombre}`,
    ancho: 'md',
    cuerpo: `<div class="pila">
      <div class="receta-foto">${icono('cubiertos', 42)}<span>Foto del emplatado (la sube el chef)</span></div>
      ${al.length ? `<div class="fila"><b class="chico">Alérgenos:</b>${chipsAlergenos(al)}</div>` : ''}
      <table class="tabla"><thead><tr><th>Ingrediente</th><th class="der">Cantidad</th></tr></thead><tbody>
      ${p.receta.map((r) => { const i = insumo(r.insumo); return `<tr><td>${esc(i?.nombre)}</td><td class="der">${r.cant} ${esc(i?.unidad)}</td></tr>`; }).join('')}
      </tbody></table>
      <ol class="chico" style="padding-left:18px;margin:0;display:flex;flex-direction:column;gap:4px">
        <li>Revise la comanda: notas y alergias primero.</li>
        <li>Porcione exacto, como dice la tabla. Así el costo no se mueve.</li>
        <li>Emplate igual a la foto y pase a la ventana.</li>
      </ol>
      <p class="nota">Costo de esta receta hoy: <b>${Q(costoDe(p))}</b> · el video corto del emplatado también se puede subir.</p>
    </div>`,
  });
}

export async function ventanaAnular(pedidoId, itemId, { tipo = 'anulacion' } = {}) {
  const p = tienda.e.pedidos.find((x) => x.id === pedidoId);
  const it = p?.items.find((i) => i.id === itemId);
  if (!it) return;
  const motivos = tipo === 'cortesia' ? ['Cliente frecuente', 'Compensar demora', 'Cumpleaños', 'Otro'] : ['El cliente cambió de idea', 'Error de comanda', 'Tardó mucho', 'Platillo repetido', 'Otro'];
  const yaCobrado = it.pagado;
  return new Promise((resolver) => {
    let hecho = false;
    const v = ventana({
      titulo: tipo === 'cortesia' ? 'Dar como cortesía' : 'Anular platillo',
      ancho: 'sm',
      cuerpo: `<form class="pila" data-f>
        <p><b>${it.cant} × ${esc(it.nombre)}</b> · ${Q(totalItem(it))}</p>
        ${yaCobrado ? `<div class="alerta-caja peligro"><span class="ic">${icono('alerta', 18)}</span><div><b>Ya está cobrado</b><p>Se anula como devolución y le llega marcado al dueño en la bitácora.</p></div></div>` : ''}
        <label class="campo"><span>Motivo</span><select name="motivo">${motivos.map((m) => `<option>${m}</option>`).join('')}</select></label>
        <label class="campo"><span>PIN del gerente</span><input name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="0000"></label>
        <p class="nota">Sin PIN de gerente no se anula ni se regala nada. Todo queda en la bitácora con hora, mesero y motivo.</p>
        <p class="error-campo" hidden data-err>PIN incorrecto.</p>
        <button class="btn ${tipo === 'cortesia' ? 'btn-primario' : 'btn-peligro'}" title="Autoriza con el PIN del gerente">${tipo === 'cortesia' ? 'Autorizar cortesía' : 'Autorizar anulación'}</button>
      </form>`,
      alCerrar: () => resolver(hecho),
    });
    const f = v.el.querySelector('[data-f]');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (f.pin.value !== '0000') { f.querySelector('[data-err]').hidden = false; return; }
      cambiar((e2) => {
        const pp = e2.pedidos.find((x) => x.id === pedidoId);
        const ii = pp.items.find((x) => x.id === itemId);
        if (tipo === 'cortesia') ii.cortesia = true; else ii.estado = 'anulado';
        registrar(e2, tipo, { quien: pp.mesero || 'caja', autorizo: 'gerente', motivo: f.motivo.value, monto: totalItem(ii), producto: ii.nombre, despuesDeCobro: yaCobrado, pedido: pp.numero });
        if (yaCobrado) {
          const comp = e2.comprobantes.find((x) => (pp.pagos || []).some((g) => g.comprobante === x.id && (g.items || []).includes(itemId)));
          if (comp) comp.anulado = true;
        }
      });
      hecho = true;
      aviso(tipo === 'cortesia' ? 'Cortesía registrada en la bitácora.' : 'Anulación registrada en la bitácora.');
      v.cerrar();
    });
  });
}

export function ventanaEncuesta(pedidoId) {
  const c = cfg();
  let nota = 0;
  const v = ventana({
    titulo: '¿Cómo le fue hoy?',
    ancho: 'sm',
    cuerpo: `<form class="pila" data-f>
      <div class="fila" style="justify-content:space-between">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="chip" data-n="${n}" style="min-width:52px;justify-content:center;font-size:16px" title="Califica con ${n} de 5">${'★'.repeat(n)}</button>`).join('')}</div>
      <label class="campo"><span>¿Algo que debamos saber? (opcional)</span><textarea name="t" maxlength="300"></textarea></label>
      <button class="btn btn-primario" title="Manda su opinión al restaurante">Enviar</button>
    </form>`,
  });
  const f = v.el.querySelector('[data-f]');
  f.addEventListener('click', (e) => {
    const b = e.target.closest('[data-n]');
    if (!b) return;
    nota = +b.dataset.n;
    f.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('activo', +x.dataset.n <= nota));
  });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!nota) { aviso('Toque las estrellas para calificar.', 'info'); return; }
    const p = tienda.e.pedidos.find((x) => x.id === pedidoId);
    cambiar((e2) => { e2.encuestas.unshift({ id: uid('s'), ts: Date.now(), nota, texto: f.t.value.trim(), mesa: p?.mesa || null, atendida: nota > 3 }); });
    v.cuerpo.innerHTML = `<div class="pila" style="text-align:center">
      <h3>${nota <= 3 ? 'Gracias por decírnoslo.' : '¡Gracias!'}</h3>
      <p class="suave">${nota <= 3 ? 'El gerente ya recibió su comentario y lo va a buscar antes de que se vaya.' : 'Nos alegra que le haya gustado.'}</p>
      <a class="btn" href="#" onclick="return false" title="Abriría la página de reseñas de Google del restaurante">${icono('estrella', 18)} Dejar una reseña en Google</a>
      <p class="nota">A todos les pedimos la reseña, sin filtrar: así lo exige Google.</p>
    </div>`;
  });
}

export function ventanaPuntos() {
  const c = cfg();
  const v = ventana({
    titulo: 'Sume puntos con su teléfono',
    ancho: 'sm',
    cuerpo: `<form class="pila" data-f>
      <p class="suave">Sin descargar nada: su número es su tarjeta. Cada visita es un sello; al llegar a 10, ${c.id === 'altura' ? 'el café va por la casa' : c.id === 'ambar' ? 'el postre va por la casa' : 'las tostadas van por la casa'}.</p>
      <label class="campo"><span>Teléfono</span><input name="tel" inputmode="tel" placeholder="5512-4410" required></label>
      <button class="btn btn-primario" title="Busca o crea su tarjeta de puntos">Ver mi tarjeta</button>
    </form>`,
  });
  v.el.querySelector('[data-f]').addEventListener('submit', (e) => {
    e.preventDefault();
    const tel = e.target.tel.value.trim();
    let cli;
    cambiar((e2) => {
      cli = e2.clientes.find((x) => x.tel.replace(/\D/g, '') === tel.replace(/\D/g, ''));
      if (!cli) { cli = { tel, nombre: 'Cliente nuevo', sellos: 0, visitas: 0, gasto: 0, cumple: '', ultima: Date.now() }; e2.clientes.push(cli); }
      cli.sellos = Math.min(10, cli.sellos + 1); cli.visitas++; cli.ultima = Date.now();
    });
    v.cuerpo.innerHTML = `<div class="pila">
      <div style="padding:18px;border-radius:16px;background:var(--acento);color:var(--sobre-acento)">
        <div class="entre"><b style="font-family:var(--f-titulo);font-size:20px">${esc(c.nombre)}</b><span class="mono chico">${esc(cli.tel)}</span></div>
        <div class="fila" style="margin-top:14px;gap:6px">${Array.from({ length: 10 }, (_, i) => `<span style="width:26px;height:26px;border-radius:99px;display:grid;place-items:center;border:1.5px solid currentColor;${i < cli.sellos ? 'background:var(--sobre-acento);color:var(--acento)' : 'opacity:.5'}">${i < cli.sellos ? '✓' : ''}</span>`).join('')}</div>
        <p style="margin-top:12px">${cli.sellos >= 10 ? '¡Premio listo! Pídalo en su próxima visita.' : `Le faltan ${10 - cli.sellos} sellos.`}</p>
      </div>
      <p class="nota">Para su cumpleaños le llega un mensaje con un regalo. La tarjeta también puede ir a Apple Wallet o Google Wallet.</p>
    </div>`;
  });
}

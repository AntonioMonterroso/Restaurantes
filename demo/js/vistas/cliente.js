import { tienda, cfg, productos, disponible, porciones, alergenosDe, cambiar, suscribir, pedidoDeMesa, mesa, nuevoItem, siguienteNumero, descontarPorciones, totalItem, totalPedido, saldoPedido, corte } from '../datos.js';
import { ALERGENOS } from '../restaurantes.js';
import { logo, tonoDe } from '../tema.js';
import { objeto, avatar } from '../../../js/dibujos.js';
import { esc, Q, num2, aviso, uid, delegar, ventana, hora } from '../util.js';
import { icono } from '../iconos.js';
import { elegirOpciones, ventanaCobro, ventanaEncuesta, ventanaPuntos, chipsAlergenos } from './comun.js';

const ESTADOS = { espera: 'En espera', nuevo: 'Recibido en cocina', preparando: 'Preparando', listo: 'Listo', servido: 'Servido', anulado: 'Anulado' };
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const ZONAS = [['Recoger en el local', 0], ['Zona 1 de Mixco', 15], ['Zona 4 de Mixco', 20], ['Ciudad, zonas 7 y 11', 30]];

export default function montar(raiz, ruta) {
  const rid = ruta.rid;
  const destino = ruta.args[0] || tienda.base.mesas[0].id;
  const esLlevar = destino === 'llevar';
  const esReserva = destino === 'reservar';
  const clave = `smr2:cli:${rid}:${destino}`;
  const leerSes = () => { try { return JSON.parse(sessionStorage.getItem(clave)) || { carrito: [], mios: [], alergias: [] }; } catch (e) { return { carrito: [], mios: [], alergias: [] }; } };
  let ses = leerSes();
  const guardarSes = () => { try { sessionStorage.setItem(clave, JSON.stringify(ses)); } catch (e) {} };
  let saltar = false;
  let totalAntes = null;
  let catActiva = null;
  let mirador = null;
  const tono = () => tonoDe(cfg().paleta.acento);
  const cabeza = (c, sub, der = '') => `<header class="cli-cab">
      <div class="cli-cab-txt">${logo(c, 52)}<div><h1>${esc(c.nombre)}</h1><small>${esc(sub)}</small></div></div>
      <span class="cli-dib">${objeto(esReserva ? 'mesa' : esLlevar ? 'cocina' : 'mesa', tono())}</span>
      ${der}
    </header>`;

  const pintar = () => {
    const c = cfg();
    if (esReserva) return pintarReserva(raiz, c);
    const m = esLlevar ? null : mesa(destino);
    const prods = productos();
    const cats = tienda.base.categorias.filter((k) => prods.some((p) => p.categoria === k.id && disponible(p)));
    const ped = esLlevar ? null : pedidoDeMesa(destino);
    const mios = esLlevar ? tienda.e.pedidos.filter((p) => ses.mios.includes(p.id)) : [];
    const cuenta = ped ? totalPedido(ped) : 0;
    const nCarr = ses.carrito.reduce((t, i) => t + i.cant, 0);
    const totCarr = ses.carrito.reduce((t, i) => t + totalItem(i), 0);
    const ocultos = prods.filter((p) => !disponible(p)).length;
    raiz.innerHTML = `<div class="cel-cli">
      ${cabeza(c, c.eslogan, `<div class="cli-mesa">${icono(esLlevar ? 'moto' : 'cubiertos', 16)}<span>${esLlevar ? '<b>Para llevar</b> o a domicilio' : `<b>${esc(m?.nombre || '')}</b> · ${ped ? 'cuenta abierta' : 'bienvenidos'}`}</span></div>`)}
      ${corte() !== 'ok' ? `<div class="cli-avisos"><span class="insignia insignia-alerta">${icono('alerta', 14)} El local está sin internet: su pedido llega igual a cocina.</span></div>` : ''}
      <details class="cli-aler" ${ses.alergias.length ? 'open' : ''}><summary>${icono('alerta', 16)} ¿Tiene alguna alergia? ${ses.alergias.length ? `<span class="insignia insignia-peligro">${ses.alergias.length}</span>` : ''}</summary>
        <div class="fila">${Object.entries(ALERGENOS).map(([k, n]) => `<button class="chip" aria-pressed="${ses.alergias.includes(k)}" data-a="alergia" data-k="${k}" title="Marca los platillos que tienen ${n}">${n}</button>`).join('')}</div>
        <p class="nota" style="margin-top:8px">Marcamos los platillos que la tienen y avisamos a cocina con una banda roja.</p>
      </details>
      ${(ped || mios.length) ? estadoHTML(ped ? [ped] : mios) : ''}
      <nav class="cli-tabs" aria-label="Categorías">${cats.map((k) => `<a class="chip ${catActiva === k.id ? 'activo' : ''}" href="#" data-a="ir" data-k="${k.id}" title="Baja a ${esc(k.nombre)}">${esc(k.nombre)}</a>`).join('')}</nav>
      ${cats.map((k, n) => `<section class="cli-sec" id="cat-${k.id}" data-cat="${k.id}"><div class="cli-sec-cab"><span class="n num">${String(n + 1).padStart(2, '0')}</span><h2>${esc(k.nombre)}</h2></div><div class="lista-platos">
        ${prods.filter((p) => p.categoria === k.id && disponible(p)).map((p) => platoHTML(p, k)).join('')}
      </div></section>`).join('')}
      ${ocultos ? `<p class="nota" style="padding:16px;text-align:center">${ocultos} platillo${ocultos === 1 ? '' : 's'} agotado${ocultos === 1 ? '' : 's'} hoy: no se muestra${ocultos === 1 ? '' : 'n'} para que nadie lo pida.</p>` : ''}
      <div class="barra-pedido">
        ${nCarr ? `<button class="btn btn-primario btn-grande btn-carrito ${saltar && !quieto.matches ? 'salta' : ''}" data-a="carrito" title="Revise su pedido antes de mandarlo"><span class="carr-n"><i>${nCarr}</i> Ver mi pedido</span><span class="num" data-tot>${Q(totCarr)}</span></button>` : ''}
        ${ped && !nCarr ? `<div class="cli-acciones">
          <button class="btn" data-a="mesero" title="Avisa al mesero que lo necesitan">${icono('campana', 18)} Llamar mesero</button>
          <button class="btn btn-primario" data-a="pagar" title="Paga desde su celular: todo, por platillo o en partes">${icono('tarjeta', 18)} Pagar ${Q(saldoPedido(ped))}</button>
        </div>` : ''}
      </div>
    </div>`;
    saltar = false;
    const t = raiz.querySelector('[data-tot]');
    if (t && totalAntes !== null && totalAntes !== totCarr && !quieto.matches) contarTotal(t, totalAntes, totCarr);
    totalAntes = nCarr ? totCarr : 0;
    mirarCategorias();
  };

  function contarTotal(el, a, b) {
    const t0 = performance.now();
    const paso = (ahora) => {
      if (!el.isConnected) return;
      const k = Math.min(1, (ahora - t0) / 420);
      el.textContent = Q(a + (b - a) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
    setTimeout(() => { if (el.isConnected) el.textContent = Q(b); }, 460);
  }

  function mirarCategorias() {
    mirador?.disconnect();
    if (!('IntersectionObserver' in window)) return;
    mirador = new IntersectionObserver((ents) => {
      const vis = ents.filter((x) => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!vis) return;
      const id = vis.target.dataset.cat;
      if (id === catActiva) return;
      catActiva = id;
      raiz.querySelectorAll('.cli-tabs .chip').forEach((ch) => {
        const on = ch.dataset.k === id;
        ch.classList.toggle('activo', on);
        if (on) { const nav = ch.parentElement; nav.scrollTo({ left: ch.offsetLeft - nav.clientWidth / 2 + ch.clientWidth / 2, behavior: quieto.matches ? 'auto' : 'smooth' }); }
      });
    }, { rootMargin: '-90px 0px -55% 0px' });
    raiz.querySelectorAll('.cli-sec').forEach((x) => mirador.observe(x));
  }

  function platoHTML(p, k) {
    const al = alergenosDe(p);
    const choca = al.filter((a) => ses.alergias.includes(a));
    const quedan = porciones(p);
    return `<button class="plato ${choca.length ? 'no-apto' : ''}" data-a="plato" data-id="${p.id}" title="Agrega ${esc(p.nombre)} a su pedido">
      <span class="disco">${icono(k.icono, 28)}</span>
      <span><h3>${esc(p.nombre)}</h3><p>${esc(p.descripcion)}</p>
      <span class="marcas">${p.etiqueta ? `<span class="insignia insignia-acento">${esc(p.etiqueta)}</span>` : ''}${quedan !== null && quedan <= 5 ? `<span class="insignia insignia-alerta">Quedan ${quedan}</span>` : ''}${choca.length ? `<span class="insignia insignia-peligro">${icono('alerta', 12)} Tiene ${choca.map((a) => ALERGENOS[a]).join(', ')}</span>` : ''}</span>
      <div class="precio">${Q(p.precio)}</div></span>
      <span class="mas" aria-hidden="true">${icono('plus', 20)}</span>
    </button>`;
  }

  function etapa(peds, items) {
    const dom = esLlevar && peds[0].domicilio;
    const pasos = esLlevar ? (dom ? ['Recibido', 'En cocina', 'Listo', 'En camino'] : ['Recibido', 'En cocina', 'Listo para recoger']) : ['Recibido', 'En cocina', 'Listo', 'En su mesa'];
    const est = items.map((i) => i.estado);
    let n = 0;
    if (!esLlevar && est.every((x) => x === 'servido')) n = 3;
    else if (est.every((x) => x === 'listo' || x === 'servido')) n = dom && peds[0].domicilio.repartidor ? 3 : 2;
    else if (est.some((x) => x === 'preparando' || x === 'listo' || x === 'servido')) n = 1;
    return { pasos, n };
  }

  function estadoHTML(peds) {
    const items = peds.flatMap((p) => p.items.filter((i) => i.estado !== 'anulado').map((i) => ({ ...i, numero: p.numero, nombreP: p.nombre })));
    if (!items.length) return '';
    const { pasos, n } = etapa(peds, items);
    const dom = esLlevar && peds[0].domicilio;
    const mesero = !esLlevar ? tienda.base.equipo.find((x) => x.id === peds[0].mesero) || tienda.base.equipo.find((x) => x.mesero) : null;
    const quien = dom ? (dom.repartidor ? [avatar('reparto', 44), `Lo lleva ${esc(dom.repartidor)}`, `${esc(dom.zona)} · sale en cuanto esté listo`] : [avatar('cocina', 44), 'Cocina ya lo tiene', `A domicilio: ${esc(dom.zona)}`])
      : esLlevar ? [avatar('cocina', 44), 'Cocina ya lo tiene', 'Le avisamos por WhatsApp al estar listo'] : [avatar('mesero', 44), mesero ? `Le atiende ${esc(mesero.nombre.split(' ')[0])}` : 'Su mesero', 'Toque «Llamar mesero» si necesita algo'];
    return `<section class="estado-pedido" aria-live="polite">
      <div class="seg-cab"><div><small>${esLlevar ? `Pedido #${peds[0].numero}` : 'Su cuenta'}</small><b>${pasos[n]}</b></div><span class="num seg-tot">${Q(peds.reduce((t, p) => t + totalPedido(p), 0))}</span></div>
      <ol class="seguimiento" style="--pasos:${pasos.length};--n:${n}">${pasos.map((x, i) => `<li class="${i < n ? 'ya' : i === n ? 'hoy' : ''}"><i>${i < n ? icono('check', 14) : i + 1}</i><span>${x}</span></li>`).join('')}</ol>
      <div class="seg-quien">${quien[0]}<div><b>${quien[1]}</b><small>${quien[2]}</small></div></div>
      <details class="seg-items"><summary>${items.length} platillo${items.length === 1 ? '' : 's'} · ver detalle</summary>${items.map((i) => `<div class="paso-linea est-${i.estado}"><span class="punto"></span><span style="flex:1">${i.cant} × ${esc(i.nombre)}</span><span class="chico suave">${i.pagado ? 'Pagado' : ESTADOS[i.estado]}</span></div>`).join('')}</details>
    </section>`;
  }

  function pintarReserva(raiz, c) {
    const hoy = new Date();
    const dias = Array.from({ length: 6 }, (_, i) => { const d = new Date(hoy); d.setDate(d.getDate() + i); return d; });
    raiz.innerHTML = `<div class="cel-cli">${cabeza(c, 'Reservar una mesa')}
      <form class="pila cli-res" data-res>
        <div class="cli-sec-cab"><span class="n num">01</span><h2>¿Cuándo viene?</h2></div>
        <div class="fila">${dias.map((d, i) => `<label class="chip"><input type="radio" name="dia" value="${i}" ${i === 0 ? 'checked' : ''} hidden>${i === 0 ? 'Hoy' : d.toLocaleDateString('es-GT', { weekday: 'short', day: 'numeric' })}</label>`).join('')}</div>
        <div class="cli-sec-cab"><span class="n num">02</span><h2>Hora y personas</h2></div>
        <label class="campo"><span>Hora</span><select name="hora">${['12:30', '13:00', '13:30', '19:00', '19:30', '20:00', '20:30', '21:00'].map((h) => `<option>${h}</option>`).join('')}</select></label>
        <label class="campo"><span>Personas</span><select name="pers">${[2, 3, 4, 5, 6, 8, 10, 12].map((n) => `<option>${n}</option>`).join('')}</select></label>
        <div class="cli-sec-cab"><span class="n num">03</span><h2>Sus datos</h2></div>
        <label class="campo"><span>Nombre</span><input name="nombre" required></label>
        <label class="campo"><span>WhatsApp</span><input name="tel" inputmode="tel" required></label>
        <label class="campo"><span>¿Algo especial?</span><input name="nota" placeholder="Aniversario, alergias, silla para bebé…"></label>
        <div class="alerta-caja"><span class="ic">${icono('candado', 18)}</span><div><b>Anticipo de Q 100.00 por persona</b><p>Se descuenta de su cuenta. Con anticipo, casi nadie deja la mesa vacía.</p></div></div>
        <button class="btn btn-primario btn-grande" title="Aparta la mesa y paga el anticipo (simulado)">Reservar y pagar anticipo</button>
      </form></div>`;
    raiz.querySelector('[data-res]').addEventListener('change', (e) => { if (e.target.name === 'dia') raiz.querySelectorAll('label.chip').forEach((l) => l.classList.toggle('activo', l.querySelector('input').checked)); });
    raiz.querySelector('label.chip').classList.add('activo');
    raiz.querySelector('[data-res]').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const d = dias[+f.dia.value];
      const [h, mi] = f.hora.value.split(':');
      d.setHours(+h, +mi, 0, 0);
      cambiar((e2) => { e2.reservas.push({ id: uid('r'), nombre: f.nombre.value, personas: +f.pers.value, mesa: null, ts: d.getTime(), anticipo: 100 * +f.pers.value, estado: 'pagado', tel: f.tel.value, nota: f.nota.value }); });
      raiz.querySelector('[data-res]').innerHTML = `<div class="cli-listo"><span class="cli-listo-dib">${objeto('mesa', tono())}</span><span class="insignia insignia-ok">${icono('check', 14)} Mesa reservada</span><h2>Le esperamos, ${esc(f.nombre.value.split(' ')[0])}</h2><p>${d.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' })} a las ${f.hora.value} para ${f.pers.value}. Le llega la confirmación y un recordatorio por WhatsApp el mismo día.</p></div>`;
      window.scrollTo({ top: 0, behavior: quieto.matches ? 'auto' : 'smooth' });
    });
  }

  async function enviar() {
    const c = cfg();
    if (!ses.carrito.length) return;
    let datosLlevar = null;
    if (esLlevar) {
      datosLlevar = await pedirDatosLlevar();
      if (!datosLlevar) return;
    }
    let nuevo;
    cambiar((e) => {
      const items = ses.carrito.map((x) => {
        const p = tienda.base.productos.find((y) => y.id === x.prod);
        return nuevoItem(p, { cant: x.cant, ops: x.ops, nota: x.nota, alergias: ses.alergias, por: 'cliente' });
      });
      descontarPorciones(e, items);
      if (esLlevar) {
        nuevo = { id: uid('p'), numero: siguienteNumero(e), canal: datosLlevar.zona[1] ? 'domicilio' : 'whatsapp', mesa: null, nombre: datosLlevar.nombre, tel: datosLlevar.tel, mesero: null, estado: 'abierto', creado: Date.now(), ultimaAtencion: Date.now(), items, pagos: [], descuento: 0, domicilio: datosLlevar.zona[1] ? { zona: datosLlevar.zona[0], direccion: datosLlevar.dir, costo: datosLlevar.zona[1], repartidor: null } : null };
        e.pedidos.push(nuevo);
      } else {
        let p = e.pedidos.find((x) => x.estado === 'abierto' && x.mesa === destino);
        if (!p) { p = { id: uid('p'), numero: siguienteNumero(e), canal: 'mesa', mesa: destino, nombre: '', mesero: tienda.base.equipo.find((x) => x.mesero)?.id, estado: 'abierto', creado: Date.now(), ultimaAtencion: Date.now(), items: [], pagos: [], descuento: 0 }; e.pedidos.push(p); }
        p.items.push(...items);
        p.ultimaAtencion = Date.now();
        nuevo = p;
      }
      if (corte() !== 'ok') e.colaWA = [...(e.colaWA || []), { id: uid('w'), texto: `Pedido #${nuevo.numero} recibido`, enviado: false }];
    });
    if (esLlevar) ses.mios.push(nuevo.id);
    ses.carrito = [];
    guardarSes();
    pintar();
    confirmarEnvio(c, nuevo);
  }

  function confirmarEnvio(c, p) {
    const v = ventana({
      titulo: 'Pedido enviado', ancho: 'sm',
      cuerpo: `<div class="cli-listo en-ventana"><span class="cli-listo-dib">${objeto('cocina', tono())}</span><span class="insignia insignia-ok">${icono('check', 14)} ${esLlevar ? `Pedido #${p.numero}` : 'Llegó a cocina'}</span><h2>Ya lo están preparando</h2><p>Lo recibió ${esc(c.estaciones.map((s) => s.nombre.toLowerCase()).join(' y '))}. Aquí mismo ve cómo va, paso por paso.</p><button type="button" class="btn btn-primario btn-grande" data-ver title="Cierra este aviso y le muestra el avance de su pedido">Ver cómo va</button></div>`,
    });
    v.el.querySelector('[data-ver]').addEventListener('click', () => {
      v.cerrar();
      setTimeout(() => raiz.querySelector('.estado-pedido')?.scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth', block: 'center' }), 200);
    });
  }

  function pedirDatosLlevar() {
    return new Promise((resolver) => {
      let out = null;
      const v = ventana({
        titulo: 'Sus datos', ancho: 'sm',
        cuerpo: `<form class="pila" data-f>
          <label class="campo"><span>Nombre</span><input name="nombre" required autofocus></label>
          <label class="campo"><span>WhatsApp</span><input name="tel" inputmode="tel" required placeholder="5512-4410"></label>
          <label class="campo"><span>¿Cómo lo quiere?</span><select name="zona">${ZONAS.map((z, i) => `<option value="${i}">${z[0]}${z[1] ? ` · envío ${Q(z[1])}` : ''}</option>`).join('')}</select></label>
          <label class="campo" data-dir hidden><span>Dirección</span><input name="dir"></label>
          <p class="nota">Su pedido llega directo a cocina. Sin apps de por medio: el restaurante no paga comisión y usted ve el estado aquí mismo.</p>
          <button class="btn btn-primario" title="Manda el pedido a cocina">Enviar pedido</button>
        </form>`,
        alCerrar: () => resolver(out),
      });
      const f = v.el.querySelector('[data-f]');
      f.zona.addEventListener('change', () => { f.querySelector('[data-dir]').hidden = f.zona.value === '0'; });
      f.addEventListener('submit', (e) => { e.preventDefault(); out = { nombre: f.nombre.value.trim(), tel: f.tel.value.trim(), zona: ZONAS[+f.zona.value], dir: f.dir.value.trim() }; v.cerrar(); });
    });
  }

  function verCarrito() {
    const v = ventana({ titulo: 'Su pedido', ancho: 'sm', cuerpo: '' });
    const p = () => {
      const tot = ses.carrito.reduce((t, i) => t + totalItem(i), 0);
      v.cuerpo.innerHTML = ses.carrito.length ? `<div class="pila">
        ${ses.carrito.map((i, k) => `<div class="entre" style="border-bottom:1px solid var(--linea);padding-bottom:10px"><div style="flex:1;min-width:0"><b>${esc(i.nombre)}</b>${i.ops.length ? `<div class="chico suave">${i.ops.map((o) => esc(o.nombre)).join(' · ')}</div>` : ''}${i.nota ? `<div class="chico suave">Nota: ${esc(i.nota)}</div>` : ''}<div class="num chico">${Q(totalItem(i))}</div></div>
          <span class="contador"><button class="btn-icono" data-k="${k}" data-d="-1" aria-label="Uno menos" title="Quita uno">${icono('minus', 16)}</button><b>${i.cant}</b><button class="btn-icono" data-k="${k}" data-d="1" aria-label="Uno más" title="Agrega uno">${icono('plus', 16)}</button></span></div>`).join('')}
        ${ses.alergias.length ? `<div class="alergia-banda">${icono('alerta', 16)} Cocina verá su alergia a ${ses.alergias.map((a) => ALERGENOS[a]).join(', ')}.</div>` : ''}
        <button class="btn btn-primario btn-grande" data-enviar title="Manda el pedido a cocina">${esLlevar ? 'Continuar' : 'Enviar a cocina'} · ${Q(tot)}</button>
      </div>` : `<div class="vacio"><span class="vacio-dib">${objeto('mesa', tono())}</span><b>Su pedido está vacío</b><span>Toque cualquier platillo de la carta para agregarlo.</span></div>`;
    };
    p();
    v.cuerpo.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.enviar !== undefined) { v.cerrar(); enviar(); return; }
      const k = +b.dataset.k;
      ses.carrito[k].cant += +b.dataset.d;
      if (ses.carrito[k].cant <= 0) ses.carrito.splice(k, 1);
      guardarSes();
      p();
      pintar();
    });
  }

  pintar();
  const quitar = suscribir(() => pintar());
  const quitarDel = delegar(raiz, {
    ir: (b) => document.getElementById('cat-' + b.dataset.k)?.scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth' }),
    alergia: (b) => {
      const k = b.dataset.k;
      ses.alergias = ses.alergias.includes(k) ? ses.alergias.filter((x) => x !== k) : [...ses.alergias, k];
      guardarSes();
      pintar();
    },
    plato: async (b) => {
      const p = productos().find((x) => x.id === b.dataset.id);
      const r = await elegirOpciones(p, { alergias: ses.alergias });
      if (!r) return;
      ses.carrito.push({ prod: p.id, nombre: p.nombre, precio: p.precio, cant: r.cant, ops: r.ops, nota: r.nota });
      guardarSes();
      saltar = true;
      pintar();
    },
    carrito: verCarrito,
    mesero: () => {
      cambiar((e) => { e.avisos.push({ id: uid('a'), mesa: destino, tipo: 'mesero', ts: Date.now(), atendido: false }); });
      aviso('Listo, el mesero ya recibió el aviso.');
    },
    pagar: () => {
      const ped = pedidoDeMesa(destino);
      if (!ped) return;
      ventanaCobro(ped.id, { modo: 'cliente', alTerminar: (p) => { if (p.estado === 'cerrado') setTimeout(() => preguntarFinal(p), 250); } });
    },
  });

  function preguntarFinal(p) {
    const v = ventana({
      titulo: '¡Gracias por venir!', ancho: 'sm',
      cuerpo: `<div class="pila"><p class="suave">Dos cosas rápidas, si quiere:</p>
        <button class="opcion-grande" data-q="puntos">${icono('estrella', 22)}<span><b>Sumar mi sello</b><small>Con su teléfono, sin descargar nada.</small></span></button>
        <button class="opcion-grande" data-q="encuesta">${icono('chispa', 22)}<span><b>Contarnos cómo le fue</b><small>Si algo salió mal, el gerente lo sabe en ese momento.</small></span></button></div>`,
    });
    v.el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-q]');
      if (!b) return;
      v.cerrar();
      setTimeout(() => (b.dataset.q === 'puntos' ? ventanaPuntos() : ventanaEncuesta(p.id)), 200);
    });
  }

  return () => { quitar(); quitarDel(); mirador?.disconnect(); };
}

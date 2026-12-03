import { tienda, cfg, cambiar, suscribir, pedidosAbiertos, mesa } from '../datos.js';
import { ALERGENOS } from '../restaurantes.js';
import { barraPersonal } from '../app.js';
import { esc, delegar, minutosDesde, sonar, aviso } from '../util.js';
import { icono } from '../iconos.js';
import { ventanaReceta } from './comun.js';

const CANAL = { mesa: '', llevar: 'Mostrador', whatsapp: 'WhatsApp', domicilio: 'Domicilio' };

export default function montar(raiz, ruta) {
  const rid = ruta.rid;
  let est = 'todas';
  let sonido = true;
  const pintados = new Set();
  let primera = true;
  let vistos = new Set(pedidosAbiertos().flatMap((p) => p.items.filter((i) => i.estado === 'nuevo').map((i) => i.id)));

  const grupos = (estado) => {
    const out = [];
    pedidosAbiertos().forEach((p) => {
      const its = p.items.filter((i) => i.estado === estado && (est === 'todas' || i.est === est));
      if (its.length) out.push({ p, its, desde: Math.min(...its.map((i) => i.enviado)) });
    });
    return out.sort((a, b) => a.desde - b.desde);
  };

  const ticket = (g, estado) => {
    const c = cfg();
    const [am, ro] = c.servicio.alertaMin;
    const min = minutosDesde(g.desde);
    const color = estado === 'listo' || estado === 'espera' ? '' : min >= ro ? 't-rojo' : min >= am ? 't-amarillo' : '';
    const quien = g.p.mesa ? mesa(g.p.mesa)?.nombre : `#${g.p.numero} ${g.p.nombre || ''}`;
    const alerg = [...new Set(g.its.flatMap((i) => i.alergias || []))];
    const tiempo = g.its[0].tiempo && c.servicio.tiempos ? ['', 'Entradas', 'Fuertes', 'Postres'][g.its[0].tiempo] : '';
    const clave = g.p.id + estado + g.its.length;
    const recien = !pintados.has(clave);
    pintados.add(clave);
    return `<article class="ticket ${color} ${estado === 'espera' ? 'espera' : ''} ${recien && primera === false ? 'recien' : ''}">
      <div class="ticket-cab"><span><b>${esc(quien)}</b> ${CANAL[g.p.canal] ? `<span class="insignia">${CANAL[g.p.canal]}</span>` : ''} ${tiempo ? `<span class="insignia">${tiempo}</span>` : ''}</span><span class="tiempo-k">${icono('reloj', 14)}${min} min</span></div>
      ${estado === 'nuevo' || estado === 'preparando' ? `<i class="t-barra" style="--p:${Math.min(1, min / ro).toFixed(3)}" title="${min} de ${ro} minutos antes de ponerse en rojo"></i>` : ''}
      ${alerg.length ? `<div class="alergia-banda" style="border-radius:0">${icono('alerta', 16)} ALERGIA: ${alerg.map((a) => ALERGENOS[a].toUpperCase()).join(', ')}</div>` : ''}
      <ul>${g.its.map((i) => `<li><span class="q">${i.cant}</span>${esc(i.nombre)}
        ${i.ops?.length ? `<small>${i.ops.map((o) => esc(o.nombre)).join(' · ')}</small>` : ''}
        ${i.nota ? `<small><b>Nota:</b> ${esc(i.nota)}</small>` : ''}
        ${est === 'todas' && tienda.base.estaciones.length > 1 ? `<small>${esc(tienda.base.estaciones.find((s) => s.id === i.est)?.nombre || '')}</small>` : ''}
        <button class="ver-receta" data-a="receta" data-id="${i.prod}" title="Abre la receta con cantidades y foto del emplatado">Ver receta</button></li>`).join('')}</ul>
      ${estado === 'espera' ? `<div class="acc"><span class="chico suave">Espera a que el mesero lo marche.</span></div>` : `<div class="acc">
        ${estado === 'nuevo' ? `<button class="btn btn-oscuro" data-a="mover" data-p="${g.p.id}" data-de="nuevo" data-a2="preparando" title="Pasa estos platillos a Preparando">Empezar</button>` : ''}
        ${estado === 'preparando' ? `<button class="btn btn-ok" data-a="mover" data-p="${g.p.id}" data-de="preparando" data-a2="listo" title="Avisa a caja y mesero que está listo">Listo</button>` : ''}
        ${estado === 'listo' ? `<button class="btn" data-a="mover" data-p="${g.p.id}" data-de="listo" data-a2="servido" title="Saca el ticket de la pantalla">Entregado</button>` : ''}
      </div>`}
    </article>`;
  };

  const pintar = () => {
    const c = cfg();
    const n = grupos('nuevo'), pr = grupos('preparando'), li = grupos('listo'), es = grupos('espera');
    const [am, ro] = c.servicio.alertaMin;
    raiz.innerHTML = `${barraPersonal(rid, 'cocina', `<button class="btn-icono" data-a="sonido" aria-label="${sonido ? 'Silenciar' : 'Activar sonido'}" title="${sonido ? 'Silencia el timbre de pedidos nuevos' : 'Activa el timbre de pedidos nuevos'}">${icono(sonido ? 'sonido' : 'silencio', 20)}</button>`)}
    <div class="kds">
      <div class="kds-cab">
        <div class="fila" role="group" aria-label="Estación">
          <button class="chip ${est === 'todas' ? 'activo' : ''}" data-a="est" data-e="todas" title="Muestra todas las estaciones">Todas</button>
          ${tienda.base.estaciones.map((s) => `<button class="chip ${est === s.id ? 'activo' : ''}" data-a="est" data-e="${s.id}" title="Muestra solo ${esc(s.nombre)}">${esc(s.nombre)}</button>`).join('')}
        </div>
        <span class="nota" style="margin-left:auto">Semáforo: amarillo a los ${am} min, rojo a los ${ro} min.</span>
      </div>
      <div class="kds-cols">
        <section class="kds-col"><h2>Nuevos <span>${n.length}</span></h2><div class="lista">${n.map((g) => ticket(g, 'nuevo')).join('') || '<p class="vacio">Sin pedidos nuevos.</p>'}</div></section>
        <section class="kds-col"><h2>Preparando <span>${pr.length}</span></h2><div class="lista">${pr.map((g) => ticket(g, 'preparando')).join('') || '<p class="vacio">Nada en preparación.</p>'}</div></section>
        <section class="kds-col"><h2>Listos <span>${li.length}</span></h2><div class="lista">${li.map((g) => ticket(g, 'listo')).join('') || '<p class="vacio">Nada esperando a salir.</p>'}
          ${es.length ? `<h2 style="margin-top:20px">En espera de marchar <span>${es.length}</span></h2>${es.map((g) => ticket(g, 'espera')).join('')}` : ''}</div></section>
      </div>
    </div>`;
  };

  pintar();
  primera = false;
  const quitar = suscribir(() => {
    const nuevos = pedidosAbiertos().flatMap((p) => p.items.filter((i) => i.estado === 'nuevo' && !vistos.has(i.id)));
    if (nuevos.length) { if (sonido) sonar('nuevo'); nuevos.forEach((i) => vistos.add(i.id)); }
    pintar();
  });
  const reloj = setInterval(pintar, 20000);
  const quitarDel = delegar(raiz, {
    est: (b) => { est = b.dataset.e; pintar(); },
    sonido: () => { sonido = !sonido; pintar(); if (sonido) sonar('nuevo'); },
    receta: (b) => ventanaReceta(b.dataset.id),
    mover: (b) => {
      const { p, de, a2 } = b.dataset;
      cambiar((e) => {
        const ped = e.pedidos.find((x) => x.id === p);
        ped.items.forEach((i) => { if (i.estado === de && (est === 'todas' || i.est === est)) { i.estado = a2; if (a2 === 'listo') i.listo = Date.now(); } });
      });
      if (a2 === 'listo') aviso('Caja y mesero ya saben que está listo.');
    },
  });
  return () => { quitar(); quitarDel(); clearInterval(reloj); };
}

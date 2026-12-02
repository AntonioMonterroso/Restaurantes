import { RESTAURANTES, ORDEN, PALETAS, normalizar } from '../restaurantes.js';
import { estiloEnLinea, logo } from '../tema.js';
import { esc, Q } from '../util.js';
import { icono } from '../iconos.js';

const GUIA = [
  ['01', 'Elija un restaurante', 'Los tres usan el mismo sistema. Cambian el giro, la marca, la carta y la forma de trabajar.'],
  ['02', 'Abra «Presentar»', 'Celular del cliente, cocina y caja en una sola pantalla, conectados en vivo.'],
  ['03', 'Pida desde el celular', 'El pedido llega a cocina al instante; pague desde la mesa, todo o dividido por platillo.'],
  ['04', 'Entre como dueño', 'Alertas de robo hormiga, ganancia por plato, compras sugeridas, SAT y «Pregúntele al restaurante».'],
  ['05', 'Corte la luz', 'Con el botón de luz e internet, vea cómo el restaurante sigue vendiendo.'],
];

export default function montar(raiz) {
  const tarjetas = ORDEN.map((id) => {
    const r = normalizar(RESTAURANTES[id]);
    const paleta = PALETAS.find((p) => p.id === r.tema.paleta);
    const c = { ...r, paleta };
    const muestra = r.productos.slice().sort((a, b) => b.pop - a.pop).slice(0, 3);
    return `<a class="resto" href="#/r/${id}" style="${estiloEnLinea(c)}" title="Entra a la demo de ${esc(r.nombre)}">
      <div class="resto-cab">${logo(c, 56)}<div><h2>${esc(r.nombre)}</h2><small>${esc(r.giro)} · ${esc(r.ciudad)}</small></div></div>
      <p>${esc(r.eslogan)}</p>
      <div class="resto-muestra">${muestra.map((p) => `<div><b>${esc(p.nombre)}</b><span class="num">${Q(p.precio)}</span></div>`).join('')}</div>
      <div class="resto-pie">
        <span class="insignia">${r.servicio.modo === 'mostrador' ? 'Mostrador con nombre' : r.servicio.modo === 'mesas' ? 'Meseros y tiempos' : 'Mesas y mostrador'}</span>
        <span class="insignia">${r.regimen === 'pequeno' ? 'Pequeño contribuyente' : 'Régimen general'}</span>
        <span class="insignia">${r.estaciones.length} estaciones</span>
      </div>
      <span class="btn btn-primario">Entrar ${icono('flecha', 18)}</span>
    </a>`;
  }).join('');
  raiz.innerHTML = `<div class="inicio">
    <header class="inicio-cab"><span class="sm-marca"><span class="m">M</span><span>Studio Monterroso<small>Restaurantes · demo</small></span></span><a class="btn btn-chico" href="../" title="Abre la propuesta">Ver la propuesta</a></header>
    <section class="inicio-hero">
      <p class="eyebrow">Demo en vivo · datos de ejemplo</p>
      <h1>Un mismo sistema. <em>Tres restaurantes</em> que no se parecen en nada.</h1>
      <p>Carta con QR, caja, cocina en vivo, alertas de robo hormiga, ganancia por plato, compras sugeridas y un restaurante que responde preguntas. Todo con la cara de cada negocio.</p>
    </section>
    <section class="restos" aria-label="Restaurantes de ejemplo">${tarjetas}</section>
    <section class="inicio-guia" aria-label="Cómo recorrer la demo">${GUIA.map(([n, t, p]) => `<div><span class="n">${n}</span><b>${t}</b><p>${p}</p></div>`).join('')}</section>
  </div>`;
}

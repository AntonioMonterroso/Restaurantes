import { RESTAURANTES, ORDEN, PALETAS, normalizar } from '../restaurantes.js';
import { estiloEnLinea, logo } from '../tema.js';
import { esc, Q } from '../util.js';
import { icono } from '../iconos.js';
import { objeto } from '../../../js/dibujos.js';
import { suNombre, ponerSuNombre } from '../datos.js';

const AREAS = [['Compras', 85, 'compras'], ['Bodega', 55, 'bodega'], ['La mesa', 155, 'mesa'], ['Cocina', 25, 'cocina'], ['Caja', 245, 'caja'], ['El dueño', 285, 'duenio']];
const TONO = { fonda: 25, altura: 55, ambar: 155 };

const GUIA = [
  ['01', 'Elija un restaurante', 'Los tres usan el mismo sistema. Cambian el giro, la marca, la carta y la forma de trabajar.'],
  ['02', 'Abra «Presentar»', 'Celular del cliente, cocina y caja en una sola pantalla, conectados en vivo.'],
  ['03', 'Pida desde el celular', 'El pedido llega a cocina al instante; pague desde la mesa, todo o dividido por platillo.'],
  ['04', 'Entre como dueño', 'Alertas de robo hormiga, ganancia por plato, compras sugeridas, SAT y «Pregúntele al restaurante».'],
  ['05', 'Corte la luz', 'Con el botón de luz e internet, vea cómo el restaurante sigue vendiendo.'],
];

function tarjeta(id, suyo) {
  const r = normalizar(RESTAURANTES[id]);
  const paleta = PALETAS.find((p) => p.id === r.tema.paleta);
  const nombre = suyo || r.nombre;
  const c = { ...r, nombre, paleta };
  const muestra = r.productos.slice().sort((a, b) => b.pop - a.pop).slice(0, 3);
  return `<a class="resto" href="#/r/${id}" style="${estiloEnLinea(c)};--rh:${TONO[id] ?? 35}" title="Entra a la demo de ${esc(nombre)}">
      <div class="resto-tapa"><div class="resto-cab">${logo(c, 56)}<div><h2>${esc(nombre)}</h2><small>${suyo ? esc(r.giro) : `${esc(r.giro)} · ${esc(r.ciudad)}`}</small></div></div>
      <p>${esc(r.eslogan)}</p></div>
      <div class="resto-muestra">${muestra.map((p) => `<div><b>${esc(p.nombre)}</b><span class="num">${Q(p.precio)}</span></div>`).join('')}</div>
      <div class="resto-pie">
        <span class="insignia">${r.servicio.modo === 'mostrador' ? 'Mostrador con nombre' : r.servicio.modo === 'mesas' ? 'Meseros y tiempos' : 'Mesas y mostrador'}</span>
        <span class="insignia">${r.regimen === 'pequeno' ? 'Pequeño contribuyente' : 'Régimen general'}</span>
        <span class="insignia">${r.estaciones.length} estaciones</span>
      </div>
      <span class="btn btn-primario">Entrar a ${esc(nombre)} ${icono('flecha', 18)}</span>
    </a>`;
}

export default function montar(raiz) {
  const suyo = suNombre();
  const tarjetas = ORDEN.map((id) => tarjeta(id, suyo)).join('');
  raiz.innerHTML = `<div class="inicio">
    <header class="inicio-cab"><a class="firma" href="../" title="Abre la propuesta"><img src="../img/firma-m.png" alt="" width="36" height="36"><span><b>Monterroso Dev Studio</b><small>Sistemas a la medida</small></span></a><a class="btn btn-chico btn-suave" href="../" title="Abre la propuesta">Ver la propuesta</a></header>
    <section class="inicio-hero">
      <div>
        <p class="eti">Demo en vivo · <b>datos de ejemplo</b></p>
        <h1>Un mismo sistema. <em>Tres restaurantes</em> que no se parecen en nada.</h1>
        <p class="lead">Carta con QR, caja, cocina en vivo, alertas de robo hormiga, ganancia por plato, compras sugeridas y un restaurante que responde preguntas.</p>
        <form class="su-nombre" data-sunombre>
          <label for="su-nombre"><span class="n">${icono('cubiertos', 20)}</span><span><b>¿Cómo se llama su restaurante?</b><small>La demo sale con su nombre y sus iniciales en el logo.</small></span></label>
          <div class="sn-fila"><input id="su-nombre" name="n" maxlength="40" autocomplete="organization" placeholder="Ej.: Comedor Doña Mari" value="${esc(suyo)}"><button class="btn btn-primario" title="Guarda el nombre y baja a elegir cómo trabaja su restaurante">Ver con mi nombre ${icono('flecha', 18)}</button></div>
          <button type="button" class="sn-quitar" data-quitar ${suyo ? '' : 'hidden'} title="Quita su nombre y vuelven los nombres de ejemplo">Quitar mi nombre</button>
        </form>
        <div class="fila acc"><button type="button" class="btn btn-primario btn-grande" data-recorrido="0" data-rid="fonda" title="Le muestra el sistema en 8 pasos, de la mesa al dueño">${icono('chispa', 18)} ¿Cómo funciona? Véalo en 8 pasos</button><button type="button" class="btn btn-grande btn-suave" data-bajar title="Baja a los tres restaurantes">Elegir restaurante</button></div>
      </div>
      <div class="mosaico" aria-hidden="true">${AREAS.map(([t, h, k], i) => `<div class="mz" style="--m:${h};--i:${i}">${objeto(k, h)}<span>${t}</span></div>`).join('')}</div>
    </section>
    <section class="restos-sec" id="restos"><header class="cab-ini"><span class="n">01</span><div><p class="eti">Elija cómo trabaja</p><h2>Tres restaurantes, <em>un solo sistema</em></h2></div></header>
    <div class="restos" aria-label="Restaurantes de ejemplo">${tarjetas}</div></section>
    <section class="guia-sec"><header class="cab-ini"><span class="n">02</span><div><p class="eti">Cómo recorrerla</p><h2>Cinco cosas para <em>probar</em></h2></div></header>
    <div class="inicio-guia" aria-label="Cómo recorrer la demo">${GUIA.map(([n, t, p]) => `<div><span class="n">${n}</span><b>${t}</b><p>${p}</p></div>`).join('')}</div></section>
  </div>`;
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const restos = raiz.querySelector('.restos');
  const campo = raiz.querySelector('#su-nombre');
  const quitar = raiz.querySelector('[data-quitar]');
  const pintar = (n) => { restos.innerHTML = ORDEN.map((id) => tarjeta(id, n)).join(''); quitar.hidden = !n; };
  const bajarA = () => raiz.querySelector('#restos')?.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' });
  const clic = (e) => {
    if (e.target.closest('[data-bajar]')) bajarA();
    if (e.target.closest('[data-quitar]')) { campo.value = ''; pintar(ponerSuNombre('')); campo.focus(); }
  };
  const escribe = (e) => { if (e.target === campo) pintar(ponerSuNombre(campo.value)); };
  const envia = (e) => { if (!e.target.matches('[data-sunombre]')) return; e.preventDefault(); pintar(ponerSuNombre(campo.value)); campo.blur(); bajarA(); };
  raiz.addEventListener('click', clic);
  raiz.addEventListener('input', escribe);
  raiz.addEventListener('submit', envia);
  return () => { raiz.removeEventListener('click', clic); raiz.removeEventListener('input', escribe); raiz.removeEventListener('submit', envia); };
}

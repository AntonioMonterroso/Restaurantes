import { cfg, tienda, reiniciar } from '../datos.js';
import { logo } from '../tema.js';
import { esc, confirmar, aviso, delegar } from '../util.js';
import { icono } from '../iconos.js';
import { botonCorte, abrirTodo } from '../app.js';
import { botonRecorrido } from '../recorrido.js';
import { avatar, objeto } from '../../../js/dibujos.js';

export default function montar(raiz, ruta) {
  const pintar = () => {
    const c = cfg();
    const rid = ruta.rid;
    const mesaDemo = tienda.base.mesas[2];
    const roles = [
      [`cliente/${mesaDemo.id}`, 'cliente', 200, 'Cliente en la mesa', `Lo que ve quien escanea el QR de ${mesaDemo.nombre}.`, ''],
      ['cliente/llevar', 'reparto', 55, 'Para llevar o a domicilio', 'El enlace que se comparte por WhatsApp.', ''],
      ...(c.servicio.tiempos ? [['cliente/reservar', 'cliente', 200, 'Reservar en línea', 'Con anticipo, para que nadie deje la mesa vacía.', '']] : []),
      ['caja', 'mesero', 245, 'Mesero y caja', 'Mesas, cobro, cuenta dividida, cuadre a ciegas.', 'PIN 1111'],
      ['cocina', 'cocina', 25, 'Cocina', 'Comandas por estación con semáforo y alérgenos.', 'PIN 2222'],
      ['duenio', 'duenio', 285, 'Dueño', 'Antifraude, ganancia por plato, SAT, pregúntele.', 'PIN 0000'],
      ['equipo', 'gerente', 155, 'Equipo', 'Listas del día, temperaturas, práctica y recetas.', ''],
    ];
    raiz.innerHTML = `<div class="portal">
      <section class="portal-marca">
        <div class="entre"><a class="btn btn-chico btn-suave" href="#/" title="Vuelve a elegir restaurante">${icono('cambiar', 16)} Otro restaurante</a><div class="fila">${botonRecorrido()}${botonCorte()}</div></div>
        <div>${logo(c, 84)}<p class="eti">${esc(c.giro)} · ${esc(c.ciudad)}</p><h1>${esc(c.nombre)}</h1><p class="lema">${esc(c.eslogan)}</p></div>
        <div class="portal-dib">${objeto('mesa', 35)}</div>
        <p class="chico suave">Demo con datos de ejemplo. Puede tocar todo.</p>
      </section>
      <section class="portal-roles" aria-label="Entrar como">
        <div class="rol-cab"><span class="n">${icono('cubiertos', 24)}</span><div><p class="eti">Entrar como</p><h2>¿Quién es usted hoy?</h2></div></div>
        <a class="rol rol-presentar" href="#/r/${rid}/presentar" title="Cliente, cocina y caja juntos, en vivo"><span class="ic">${icono('pantalla', 24)}</span><span><b>Presentar</b><small>Cliente, cocina y caja juntos, en vivo.</small></span><span class="pin">${icono('der', 18)}</span></a>
        ${roles.map(([h, av, hue, t, d, pin]) => `<a class="rol" href="#/r/${rid}/${h}" style="--rh:${hue}" title="${esc(d)}">${avatar(av, 52)}<span><b>${t}</b><small>${d}</small></span>${pin ? `<span class="pin">${pin}</span>` : `<span class="pin">${icono('der', 18)}</span>`}</a>`).join('')}
        <div class="fila" style="margin-top:8px">
          <button class="btn btn-chico" data-a="abrir" title="Guarda los tres PIN en esta pestaña para no escribirlos en la demo">${icono('candado', 16)} Entrar sin PIN en esta demo</button>
          <button class="btn btn-chico" data-a="reiniciar" title="Vuelve a poner los datos de ejemplo de este restaurante">${icono('reiniciar', 16)} Reiniciar la demo</button>
        </div>
      </section>
    </div>`;
  };
  pintar();
  return delegar(raiz, {
    abrir: () => { abrirTodo(ruta.rid); aviso('Listo: caja, cocina y dueño abren sin PIN en esta pestaña.'); },
    reiniciar: async () => {
      if (await confirmar('Se borran los pedidos, cobros y cambios que hizo en la demo y vuelven los datos de ejemplo.', { titulo: 'Reiniciar la demo', si: 'Sí, reiniciar' })) {
        reiniciar(ruta.rid);
        aviso('La demo volvió a empezar.');
        pintar();
      }
    },
  });
}

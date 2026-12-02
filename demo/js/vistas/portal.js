import { cfg, tienda, reiniciar } from '../datos.js';
import { logo } from '../tema.js';
import { esc, confirmar, aviso, delegar } from '../util.js';
import { icono } from '../iconos.js';
import { botonCorte, abrirTodo } from '../app.js';

export default function montar(raiz, ruta) {
  const pintar = () => {
    const c = cfg();
    const rid = ruta.rid;
    const mesaDemo = tienda.base.mesas[2];
    const roles = [
      ['presentar', 'pantalla', 'Presentar', 'Cliente, cocina y caja juntos, en vivo.', ''],
      [`cliente/${mesaDemo.id}`, 'qr', 'Cliente en la mesa', `Lo que ve quien escanea el QR de ${mesaDemo.nombre}.`, ''],
      ['cliente/llevar', 'bolsa', 'Pedido para llevar o domicilio', 'El enlace que se comparte por WhatsApp.', ''],
      ...(c.servicio.tiempos ? [['cliente/reservar', 'calendario', 'Reservar en línea', 'Con anticipo, para que nadie deje la mesa vacía.', '']] : []),
      ['caja', 'recibo', 'Mesero y caja', 'Mesas, cobro, cuenta dividida, cuadre a ciegas.', 'PIN 1111'],
      ['cocina', 'chef', 'Cocina', 'Comandas por estación con semáforo y alérgenos.', 'PIN 2222'],
      ['duenio', 'grafica', 'Dueño', 'Antifraude, ganancia por plato, SAT, pregúntele.', 'PIN 0000'],
      ['equipo', 'personas', 'Equipo', 'Checklists, temperaturas, práctica y propinas.', ''],
    ];
    raiz.innerHTML = `<div class="portal">
      <section class="portal-marca">
        <div class="entre"><a class="btn btn-chico" href="#/" title="Vuelve a elegir restaurante">${icono('cambiar', 16)} Otro restaurante</a>${botonCorte()}</div>
        <div>${logo(c, 84)}<h1 style="margin-top:24px">${esc(c.nombre)}</h1><p>${esc(c.eslogan)}</p></div>
        <p class="chico" style="opacity:.8">${esc(c.giro)} · ${esc(c.ciudad)} · Demo con datos de ejemplo</p>
      </section>
      <section class="portal-roles" aria-label="Entrar como">
        <p class="nota">Entrar como</p>
        ${roles.map(([h, ic, t, d, pin]) => `<a class="rol" href="#/r/${rid}/${h}" title="${esc(d)}"><span class="ic">${icono(ic, 22)}</span><span><b>${t}</b><small>${d}</small></span>${pin ? `<span class="pin">${pin}</span>` : ''}</a>`).join('')}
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

import { tienda, cfg } from '../datos.js';
import { barraPersonal, abrirTodo } from '../app.js';

export default function montar(raiz, ruta) {
  const rid = ruta.rid;
  abrirTodo(rid);
  const m = tienda.base.mesas[2];
  const c = cfg();
  const fuente = (h) => `?embed=1#/r/${rid}/${h}`;
  raiz.innerHTML = `${barraPersonal(rid, 'caja')}
  <div class="presentar">
    <div class="marco cel"><span>Celular del cliente · ${m.nombre}</span><iframe src="${fuente('cliente/' + m.id)}" title="Celular del cliente"></iframe></div>
    <div class="marco"><span>Cocina</span><iframe src="${fuente('cocina')}" title="Pantalla de cocina"></iframe></div>
    <div class="marco"><span>${c.servicio.modo === 'mostrador' ? 'Caja' : 'Mesero y caja'}</span><iframe src="${fuente('caja')}" title="Caja"></iframe></div>
  </div>`;
}

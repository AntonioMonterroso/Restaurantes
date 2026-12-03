import { tienda, cfg, productos, alergenosDe, cambiar, suscribir, costoDe } from '../datos.js';
import { ALERGENOS } from '../restaurantes.js';
import { barraPersonal } from '../app.js';
import { esc, Q, aviso, uid, delegar, hora, hace, ventana } from '../util.js';
import { icono } from '../iconos.js';
import { ventanaReceta } from './comun.js';
import { avatar } from '../../../js/dibujos.js';

const rolDe = (p) => /due/i.test(p) ? 'duenio' : /gerent|admin/i.test(p) ? 'gerente' : /coci|chef|parrill|pastel|brasa|comal/i.test(p) ? 'cocina' : /caj/i.test(p) ? 'caja' : /repart|moto/i.test(p) ? 'reparto' : /conta/i.test(p) ? 'contador' : 'mesero';

const LISTAS = {
  apertura: { nombre: 'Apertura', items: [['luces', 'Luces, extractor y música'], ['gas', 'Revisar gas y pilotos'], ['temperaturas', 'Anotar temperaturas de refrigeradores'], ['caja', 'Fondo de caja contado (Q 500.00)'], ['mesas', 'Mesas limpias y con su QR'], ['agotados', 'Marcar lo que no hay hoy']] },
  higiene: { nombre: 'Higiene (cada 2 horas)', items: [['manos', 'Lavado de manos del equipo'], ['superficies', 'Superficies desinfectadas'], ['banos', 'Baños revisados'], ['basura', 'Basura sacada y separada']] },
  cierre: { nombre: 'Cierre', items: [['cuadre', 'Cuadre de caja a ciegas'], ['merma', 'Merma del día registrada'], ['conteo', 'Conteo rápido de lo caro'], ['gasC', 'Gas cerrado'], ['puertas', 'Refrigeradores cerrados y puertas con llave']] },
};
const EQUIPOS = [['Cámara fría', 0, 5], ['Refrigerador de bebidas', 0, 5], ['Congelador', -25, -15]];

export default function montar(raiz, ruta) {
  const rid = ruta.rid;
  let quiz = null;

  const pintar = () => {
    const ch = tienda.e.checklists || {};
    const temps = tienda.e.temperaturas;
    raiz.innerHTML = `${tienda.e.practica ? '<div class="banda-practica">MODO PRÁCTICA · lo que se haga en caja no cuenta en ventas ni inventario</div>' : ''}
    ${barraPersonal(rid, 'equipo')}
    <div class="pagina">
      <div class="titulo-pag"><div><h1>Equipo</h1><p>Lo que se hace todos los días, a la vista, con hora y responsable. Y lo necesario para que alguien nuevo aprenda rápido.</p></div></div>
      <section class="equipo-hoy" aria-label="Quién trabaja hoy">${tienda.base.equipo.map((m) => `<div class="persona">${avatar(rolDe(m.puesto), 56)}<span><b>${esc(m.nombre)}</b><small>${esc(m.puesto)}</small></span></div>`).join('')}</section>
      <div class="dos">
        <section class="bloque">
          <h2>Listas del día</h2>
          <div class="pila">${Object.entries(LISTAS).map(([id, l]) => {
            const hechos = ch[id]?.hecho || [];
            return `<div class="tarjeta pila"><div class="entre"><h3>${l.nombre}</h3><span class="insignia ${hechos.length === l.items.length ? 'insignia-ok' : ''}">${hechos.length}/${l.items.length}</span></div>
              ${l.items.map(([k, n]) => `<label class="check ${hechos.includes(k) ? 'hecho' : ''}"><input type="checkbox" data-lista="${id}" data-k="${k}" ${hechos.includes(k) ? 'checked' : ''}><span>${n}${hechos.includes(k) && ch[id]?.ts ? `<small>${esc(ch[id].quien || '')} · ${hora(ch[id].ts)}</small>` : ''}</span></label>`).join('')}
              <label class="btn btn-chico" style="align-self:flex-start" title="Adjunte una foto como prueba de que se hizo">${icono('subir', 16)} Foto de prueba<input type="file" accept="image/*" capture="environment" hidden data-foto="${id}"></label>
            </div>`;
          }).join('')}</div>
        </section>
        <div>
          <section class="bloque">
            <h2>Temperaturas</h2>
            <div class="pila">${EQUIPOS.map(([n, min, max]) => {
              const t = temps.find((x) => x.equipo === n);
              const mal = t && (t.valor > max || t.valor < min);
              return `<div class="alerta-caja ${mal ? 'peligro' : 'ok'}"><span class="ic">${icono(mal ? 'alerta' : 'check', 18)}</span><div style="flex:1"><b>${n}: ${t ? t.valor + ' °C' : 'sin dato'}</b><p>Rango ${min} a ${max} °C${t ? ` · ${esc(t.quien)} · hace ${hace(t.ts)}` : ''}${mal ? ' · revise puerta y empaque' : ''}</p></div><button class="btn btn-chico" data-a="temp" data-e="${n}" title="Anota la temperatura de ${n}">Anotar</button></div>`;
            }).join('')}</div>
            <p class="nota" style="margin-top:8px">Manual en la demo. Con un sensor (opcional), se anota sola y avisa al dueño si se pasa.</p>
          </section>
          <section class="bloque tarjeta pila">
            <h3>Modo práctica</h3>
            <p class="nota">Para entrenar a alguien nuevo en la caja sin tocar las ventas ni el inventario de verdad.</p>
            <button class="btn ${tienda.e.practica ? 'btn-peligro' : 'btn-oscuro'}" data-a="practica" title="${tienda.e.practica ? 'Apaga el modo práctica' : 'Enciende el modo práctica en la caja'}">${tienda.e.practica ? 'Apagar modo práctica' : 'Encender modo práctica'}</button>
          </section>
          <section class="bloque tarjeta pila">
            <h3>¿Se sabe la carta?</h3>
            <p class="nota">Cinco preguntas sobre precios, ingredientes y alérgenos. Para meseros nuevos.</p>
            ${quiz ? quizHTML() : `<button class="btn btn-primario" data-a="quiz" title="Empieza la prueba de la carta">${icono('chispa', 18)} Hacer la prueba</button>`}
          </section>
          <section class="bloque tarjeta pila">
            <h3>Recetas</h3>
            <p class="nota">Cantidades exactas y foto del emplatado: sale igual sin importar quién cocine.</p>
            <div class="fila">${productos().slice(0, 8).map((p) => `<button class="chip" data-a="receta" data-id="${p.id}" title="Abre la receta de ${esc(p.nombre)}">${esc(p.nombre)}</button>`).join('')}</div>
          </section>
        </div>
      </div>
    </div>`;
  };

  function hacerQuiz() {
    const ps = productos();
    const al = (p) => alergenosDe(p);
    const rnd = (a) => a[Math.floor(Math.random() * a.length)];
    const mezclar = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    const preguntas = [];
    const usados = new Set();
    while (preguntas.length < 5) {
      const p = rnd(ps);
      if (usados.has(p.id)) continue;
      usados.add(p.id);
      const tipo = preguntas.length % 2 === 0 ? 'precio' : al(p).length ? 'alergeno' : 'precio';
      if (tipo === 'precio') {
        const ops = mezclar([p.precio, p.precio + 2, Math.max(1, p.precio - 2), p.precio + 5]);
        preguntas.push({ t: `¿Cuánto cuesta ${p.nombre}?`, ops: ops.map(Q), ok: ops.indexOf(p.precio) });
      } else {
        const bien = ALERGENOS[al(p)[0]];
        const otros = Object.values(ALERGENOS).filter((x) => !al(p).map((a) => ALERGENOS[a]).includes(x));
        const ops = mezclar([bien, ...mezclar(otros).slice(0, 3)]);
        preguntas.push({ t: `Un cliente es alérgico. ¿Qué tiene ${p.nombre}?`, ops, ok: ops.indexOf(bien) });
      }
    }
    return { preguntas, i: 0, bien: 0, resp: null };
  }

  function quizHTML() {
    if (quiz.i >= quiz.preguntas.length) return `<p><b>${quiz.bien} de ${quiz.preguntas.length}</b> correctas. ${quiz.bien >= 4 ? 'Listo para el salón.' : 'Repase la carta y vuelva a intentar.'}</p><button class="btn" data-a="quiz" title="Empieza otra prueba">Otra vez</button>`;
    const q = quiz.preguntas[quiz.i];
    return `<p class="chico suave">Pregunta ${quiz.i + 1} de ${quiz.preguntas.length}</p><p><b>${esc(q.t)}</b></p>
      <div class="pila" style="gap:6px">${q.ops.map((o, k) => `<button class="btn quiz-op ${quiz.resp !== null ? (k === q.ok ? 'bien' : k === quiz.resp ? 'mal' : '') : ''}" data-a="resp" data-k="${k}" ${quiz.resp !== null ? 'disabled' : ''} title="Responde ${esc(o)}">${esc(o)}</button>`).join('')}</div>
      ${quiz.resp !== null ? `<button class="btn btn-primario" data-a="sig" title="Pasa a la siguiente pregunta">Siguiente</button>` : ''}`;
  }

  pintar();
  const quitar = suscribir(() => pintar());
  const cambio = (e) => {
    const c = e.target.closest('[data-lista]');
    if (c) {
      cambiar((e2) => {
        const l = (e2.checklists[c.dataset.lista] = e2.checklists[c.dataset.lista] || { hecho: [] });
        l.hecho = c.checked ? [...new Set([...l.hecho, c.dataset.k])] : l.hecho.filter((x) => x !== c.dataset.k);
        l.quien = 'Turno actual'; l.ts = Date.now();
      });
    }
    if (e.target.matches('[data-foto]') && e.target.files[0]) aviso('Foto guardada con hora y responsable.');
  };
  raiz.addEventListener('change', cambio);
  const quitarDel = delegar(raiz, {
    temp: (b) => {
      const v = ventana({ titulo: `Temperatura · ${b.dataset.e}`, ancho: 'sm', cuerpo: `<form class="pila" data-f><label class="campo"><span>Grados °C</span><input name="t" inputmode="decimal" required autofocus></label><button class="btn btn-primario" title="Guarda la temperatura">Guardar</button></form>` });
      v.el.querySelector('[data-f]').addEventListener('submit', (e) => {
        e.preventDefault();
        const val = parseFloat(String(e.target.t.value).replace(',', '.'));
        if (Number.isNaN(val)) return;
        cambiar((e2) => { e2.temperaturas = [{ id: uid('t'), equipo: b.dataset.e, valor: val, ts: Date.now(), quien: 'Turno actual' }, ...e2.temperaturas.filter((x) => x.equipo !== b.dataset.e)]; });
        v.cerrar();
      });
    },
    practica: () => { cambiar((e) => { e.practica = !e.practica; }); aviso(tienda.e.practica ? 'Modo práctica encendido.' : 'Modo práctica apagado.'); },
    quiz: () => { quiz = hacerQuiz(); pintar(); },
    resp: (b) => { quiz.resp = +b.dataset.k; if (quiz.resp === quiz.preguntas[quiz.i].ok) quiz.bien++; pintar(); },
    sig: () => { quiz.i++; quiz.resp = null; pintar(); },
    receta: (b) => ventanaReceta(b.dataset.id),
  });
  return () => { quitar(); quitarDel(); raiz.removeEventListener('change', cambio); };
}

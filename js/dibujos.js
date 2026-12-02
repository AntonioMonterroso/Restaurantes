const K = 0.866, S = 0.5;
let caja0 = null;
const P = (x, y, z = 0) => [(x - y) * K, (x + y) * S - z];
const medir = (a) => { if (!caja0) return; a.forEach(([x, y]) => { caja0[0] = Math.min(caja0[0], x); caja0[1] = Math.min(caja0[1], y); caja0[2] = Math.max(caja0[2], x); caja0[3] = Math.max(caja0[3], y); }); };
const pts = (a) => { medir(a); return a.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' '); };
const pol = (a, f) => `<polygon points="${pts(a)}" fill="${f}"/>`;
const col = (h, l, c = 0.03) => `oklch(${l}% ${c} ${h})`;

function caja(x, y, z, w, d, h, o = {}) {
  const hue = o.hue ?? 250, c = o.c ?? 0.01, L = o.l ?? 96;
  const t = o.techo || col(hue, L - 6, c + 0.03);
  return pol([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], o.a || col(hue, L - 9, c))
    + pol([P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z + h), P(x + w, y + d, z + h)], o.b || col(hue, L - 19, c))
    + pol([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], t);
}
const qa = (x0, x1, z0, z1, y, f) => pol([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], f);
const qb = (y0, y1, z0, z1, x, f) => pol([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], f);
const qt = (x0, x1, y0, y1, z, f) => pol([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], f);
const sombra = (w, d, dx = 0, dy = 0) => pol([P(dx, dy), P(dx + w + 12, dy), P(dx + w + 12, dy + d + 12), P(dx, dy + d + 12)], 'oklch(35% .02 250 / .1)');
function elipse(x, y, z, rx, f, extra = '') {
  const [a, b] = P(x, y, z);
  medir([[a - rx, b - rx * 0.6], [a + rx, b + rx * 0.6]]);
  return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${rx}" ry="${(rx * 0.58).toFixed(1)}" fill="${f}" ${extra}/>`;
}
function cilindro(x, y, z, r, h, f1, f2, f3) {
  const [a, b] = P(x, y, z);
  medir([[a - r, b - h - r * 0.6], [a + r, b + r * 0.6]]);
  const ry = r * 0.58;
  return `<path d="M${a - r} ${b} v${-h} a${r} ${ry} 0 0 1 ${2 * r} 0 v${h} a${r} ${ry} 0 0 1 ${-2 * r} 0z" fill="${f1}"/><path d="M${a} ${b - h - ry} a${r} ${ry} 0 0 1 ${r} ${ry} v${h} a${r} ${ry} 0 0 1 ${-r} ${ry}z" fill="${f2}"/><ellipse cx="${a}" cy="${b - h}" rx="${r}" ry="${ry}" fill="${f3}"/>`;
}
const madera = (l = 70) => ({ hue: 60, l, c: 0.05 });
const acero = (l = 92) => ({ hue: 250, l, c: 0.006 });

const OBJ = {
  compras: (h) => {
    let s = sombra(96, 56);
    s += caja(0, 0, 0, 96, 56, 30, madera(78));
    [[4, 0, 25], [36, 0, 140], [68, 0, 55]].forEach(([x, , hh]) => {
      s += caja(x, 6, 30, 26, 44, 9, { ...madera(74), techo: col(hh, 66, 0.15) });
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) s += elipse(x + 5 + i * 8, 11 + j * 10, 40, 3.6, col(hh, 58 + ((i + j) % 2) * 6, 0.16));
    });
    [[0, 0], [93, 0], [0, 53], [93, 53]].forEach(([x, y]) => { s += caja(x, y, 30, 3, 3, 40, madera(60)); });
    for (let i = 0; i < 8; i++) s += qt(-4 + i * 13, -4 + (i + 1) * 13, -6, 62, 70 + (i % 2 ? 0 : 0.01), i % 2 ? col(h, 97, 0.01) : col(h, 62, 0.14));
    s += qa(-4, 100, 64, 70, 62, col(h, 52, 0.13));
    return s;
  },
  bodega: (h) => {
    let s = sombra(92, 34);
    [0, 30, 60].forEach((z) => { s += caja(0, 0, z, 92, 34, 3, madera(76)); });
    [[0, 0], [89, 0], [0, 31], [89, 31]].forEach(([x, y]) => { s += caja(x, y, 0, 3, 3, 66, madera(62)); });
    [[6, 3, 22, 14, 35], [32, 3, 20, 18, h], [58, 3, 26, 12, 85]].forEach(([x, z, w, hh, hu]) => { s += caja(x, 6, z, w, 24, hh, { hue: hu, l: 86, c: 0.05 }); });
    [[8, 33, 18, 20, 60], [32, 33, 24, 16, 30], [62, 33, 20, 22, h]].forEach(([x, z, w, hh, hu]) => { s += caja(x, 6, z, w, 24, hh, { hue: hu, l: 84, c: 0.06 }); });
    s += cilindro(20, 18, 63, 9, 16, col(70, 78, 0.05), col(70, 68, 0.05), col(70, 86, 0.04));
    s += cilindro(46, 18, 63, 9, 16, col(70, 78, 0.05), col(70, 68, 0.05), col(70, 86, 0.04));
    s += caja(62, 6, 63, 22, 22, 12, { hue: h, l: 88, c: 0.05 });
    return s;
  },
  mesa: (h) => {
    let s = sombra(70, 70, -6, -6);
    s += caja(-8, 28, 0, 14, 16, 20, madera(66)) + caja(-8, 28, 20, 3, 16, 24, madera(58));
    [[4, 4], [53, 4], [4, 53], [53, 53]].forEach(([x, y]) => { s += caja(x, y, 0, 3, 3, 30, madera(58)); });
    s += caja(0, 0, 30, 60, 60, 4, { hue: h, l: 99, c: 0, techo: col(h, 97, 0.02), a: col(h, 88, 0.06), b: col(h, 80, 0.06) });
    s += elipse(22, 30, 34, 13, col(250, 99, 0)) + elipse(22, 30, 35, 9, col(h, 66, 0.14));
    s += elipse(19, 28, 36, 3, col(140, 60, 0.12)) + elipse(25, 32, 36, 2.6, col(25, 60, 0.16));
    s += caja(44, 40, 34, 10, 3, 14, { l: 99, c: 0, techo: col(250, 92, 0.004) });
    s += qa(45.5, 52.5, 37, 46, 43, col(250, 25, 0.01));
    s += caja(48, 14, 34, 5, 5, 9, { hue: 25, l: 70, c: 0.12 });
    s += caja(54, 66, 0, 16, 14, 20, madera(66)) + caja(54, 77, 20, 16, 3, 24, madera(58));
    return s;
  },
  cocina: (h) => {
    let s = sombra(90, 48);
    s += caja(0, 0, 0, 90, 48, 34, acero(92));
    s += qa(8, 40, 6, 26, 48, col(250, 30, 0.01)) + qa(48, 82, 6, 26, 48, col(250, 30, 0.01));
    s += qa(12, 36, 22, 24, 48, col(250, 70, 0.004)) + qa(52, 78, 22, 24, 48, col(250, 70, 0.004));
    [[22, 14], [22, 34], [66, 14], [66, 34]].forEach(([x, y]) => { s += elipse(x, y, 34, 8, col(250, 28, 0.01)) + elipse(x, y, 34.4, 4.6, col(30, 58, 0.18)); });
    s += cilindro(22, 14, 34, 11, 16, col(250, 80, 0.006), col(250, 66, 0.006), col(h, 60, 0.12));
    s += cilindro(66, 34, 34, 13, 5, col(250, 40, 0.01), col(250, 30, 0.01), col(30, 64, 0.12));
    const [a, b] = P(22, 14, 66);
    s += `<path class="vapor" d="M${a - 4} ${b + 8} c-6 -8 6 -12 0 -20 M${a + 5} ${b + 10} c-6 -8 6 -12 0 -22" fill="none" stroke="${col(250, 75, 0.01)}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += caja(-2, -14, 0, 94, 10, 70, { hue: h, l: 94, c: 0.03 });
    [[8, 40], [30, 46], [52, 38], [74, 44]].forEach(([x, z]) => { s += caja(x, -12, z, 3, 6, 16, acero(70)) + caja(x - 4, -10, z - 4, 11, 3, 4, acero(78)); });
    return s;
  },
  caja: (h) => {
    let s = sombra(92, 42);
    s += caja(0, 0, 0, 92, 42, 32, { hue: h, l: 92, c: 0.04 });
    s += qa(0, 92, 30, 32, 42, col(h, 60, 0.1));
    s += caja(10, 6, 32, 30, 26, 6, { hue: 250, l: 40, c: 0.01 });
    s += caja(14, 8, 38, 22, 4, 22, { hue: 250, l: 34, c: 0.01 });
    s += qa(16, 34, 41, 58, 12, col(h, 70, 0.1));
    s += qa(18, 26, 52, 56, 12.2, col(h, 95, 0.02)) + qa(18, 30, 46, 49, 12.2, col(h, 92, 0.03));
    s += caja(52, 10, 32, 14, 22, 5, { hue: 250, l: 30, c: 0.01 }) + qa(54, 64, 37, 40, 32, col(140, 60, 0.12));
    s += caja(72, 8, 32, 14, 20, 3, { l: 99, c: 0 }) + caja(73, 9, 35, 12, 18, 3, { l: 99, c: 0 });
    return s;
  },
  duenio: (h) => {
    let s = sombra(96, 50);
    [[4, 4], [89, 4], [4, 43], [89, 43]].forEach(([x, y]) => { s += caja(x, y, 0, 3, 3, 30, madera(56)); });
    s += caja(0, 0, 30, 96, 50, 4, madera(72));
    s += caja(16, 14, 34, 46, 30, 2, acero(80));
    s += pol([P(16, 14, 36), P(62, 14, 36), P(62, 10, 64), P(16, 10, 64)], col(250, 30, 0.01));
    s += pol([P(19, 13.6, 39), P(59, 13.6, 39), P(59, 10.6, 61), P(19, 10.6, 61)], col(h, 95, 0.02));
    [[22, 0.35], [29, 0.6], [36, 0.45], [43, 0.8], [50, 1]].forEach(([x, k]) => { s += pol([P(x, 13, 42), P(x + 5, 13, 42), P(x + 5, 12, 42 + 16 * k), P(x, 12, 42 + 16 * k)], col(h, 55 + (k === 1 ? 0 : 12), 0.14)); });
    s += cilindro(76, 30, 34, 5, 9, col(25, 96, 0.01), col(25, 86, 0.01), col(40, 40, 0.06));
    s += caja(70, 8, 34, 12, 8, 2, { hue: 140, l: 80, c: 0.05 });
    return s;
  },
};

export function objeto(k, h) {
  caja0 = [Infinity, Infinity, -Infinity, -Infinity];
  const cuerpo = OBJ[k](h);
  const [x0, y0, x1, y1] = caja0.map((v) => +v.toFixed(1));
  caja0 = null;
  const pad = 6;
  return `<svg class="obj" viewBox="${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}" aria-hidden="true">${cuerpo}</svg>`;
}

const PIEL = ['oklch(70% .08 55)', 'oklch(60% .08 48)', 'oklch(76% .07 62)'];
const PELO = ['oklch(24% .02 50)', 'oklch(34% .05 45)', 'oklch(55% .01 250)'];
const FONDO = { duenio: 35, gerente: 285, caja: 245, mesero: 25, cocina: 155, cliente: 200, reparto: 55, contador: 265 };
const ROPA = {
  duenio: (h) => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(32% .03 250)"/><path d="M40 66l8 14 8-14z" fill="oklch(97% 0 0)"/><path d="M46 70h4l1 16h-6z" fill="oklch(50% .14 ${h})"/>`,
  gerente: () => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(46% .06 285)"/><path d="M41 66l7 10 7-10z" fill="oklch(96% .01 285)"/>`,
  caja: () => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(48% .1 245)"/><rect x="54" y="76" width="14" height="9" rx="2" fill="oklch(97% 0 0)"/><rect x="56" y="78" width="10" height="2" fill="oklch(48% .1 245)"/>`,
  mesero: () => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(26% .01 250)"/><path d="M30 96v-22h36v22z" fill="oklch(97% 0 0)"/><path d="M42 68l6 4 6-4v8l-6-4-6 4z" fill="oklch(50% .16 25)"/>`,
  cocina: () => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(98% 0 0)"/><circle cx="42" cy="80" r="2" fill="oklch(70% .01 250)"/><circle cx="54" cy="80" r="2" fill="oklch(70% .01 250)"/><circle cx="42" cy="89" r="2" fill="oklch(70% .01 250)"/><circle cx="54" cy="89" r="2" fill="oklch(70% .01 250)"/>`,
  cliente: () => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(70% .1 200)"/><path d="M38 66c4 6 16 6 20 0" fill="none" stroke="oklch(60% .1 200)" stroke-width="3"/>`,
  reparto: () => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(62% .16 55)"/><rect x="36" y="76" width="24" height="6" rx="3" fill="oklch(96% .02 55)"/>`,
  contador: () => `<path d="M14 96c2-20 16-30 34-30s32 10 34 30z" fill="oklch(40% .02 265)"/><path d="M41 66l7 10 7-10z" fill="oklch(96% .01 265)"/>`,
};
const CABEZA = {
  cocina: (p) => `<path d="M30 30c-6-14 10-20 18-12 8-8 24-2 18 12z" fill="oklch(99% 0 0)"/><rect x="31" y="28" width="34" height="9" rx="3" fill="oklch(95% 0 0)"/>`,
  reparto: () => `<path d="M27 40c0-16 9-24 21-24s21 8 21 24z" fill="oklch(56% .17 55)"/><rect x="27" y="36" width="42" height="6" rx="3" fill="oklch(30% .02 250)"/>`,
  contador: (p) => `<path d="M30 40c0-14 8-22 18-22s18 8 18 22c-4-6-10-9-18-9s-14 3-18 9z" fill="${p}"/><circle cx="41" cy="46" r="5" fill="none" stroke="oklch(25% .01 250)" stroke-width="2"/><circle cx="55" cy="46" r="5" fill="none" stroke="oklch(25% .01 250)" stroke-width="2"/><path d="M46 46h4" stroke="oklch(25% .01 250)" stroke-width="2"/>`,
};
const ORDEN = { duenio: [0, 0], gerente: [2, 1], caja: [1, 0], mesero: [0, 1], cocina: [1, 0], cliente: [2, 1], reparto: [0, 0], contador: [1, 2] };
let nAv = 0;
export function avatar(rol, t = 48, h = 35) {
  const [pi, pe] = ORDEN[rol] || [0, 0];
  const piel = PIEL[pi], pelo = PELO[pe];
  const id = `av${nAv++}`;
  const cabeza = CABEZA[rol] ? CABEZA[rol](pelo) : `<path d="M30 42c0-15 8-24 18-24s18 9 18 24c-3-7-9-11-18-11s-15 4-18 11z" fill="${pelo}"/>`;
  return `<svg class="avatar" width="${t}" height="${t}" viewBox="0 0 96 96" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="48" cy="48" r="48"/></clipPath></defs><g clip-path="url(#${id})"><rect width="96" height="96" fill="oklch(93% .035 ${FONDO[rol] ?? h})"/>${ROPA[rol] ? ROPA[rol](h) : ''}<rect x="42" y="56" width="12" height="12" fill="${piel}"/><ellipse cx="48" cy="44" rx="16" ry="18" fill="${piel}"/>${cabeza}<circle cx="42" cy="47" r="1.6" fill="oklch(25% .02 50)"/><circle cx="54" cy="47" r="1.6" fill="oklch(25% .02 50)"/><path d="M43 54c3 2.4 7 2.4 10 0" fill="none" stroke="oklch(40% .06 30)" stroke-width="1.8" stroke-linecap="round"/></g></svg>`;
}

const MOTIVO = {
  taza: { w: 84, f: (p) => [
    `L${p(10, 0)} C${p(8, -25)} ${p(10, -48)} ${p(12, -56)} L${p(68, -56)} L${p(69, -46)} C${p(92, -50)} ${p(94, -20)} ${p(67, -20)} C${p(66, -10)} ${p(64, -4)} ${p(60, 0)} L${p(84, 0)}`,
    `M${p(28, -66)} c${p.r(-8)} ${p.r(-10)} ${p.r(8)} ${p.r(-16)} 0 ${p.r(-28)} M${p(48, -66)} c${p.r(-8)} ${p.r(-10)} ${p.r(8)} ${p.r(-16)} 0 ${p.r(-28)}`,
  ] },
  plato: { w: 154, f: (p) => [
    `L${p(77, 0)} A${p.r(46)} ${p.r(46)} 0 0 0 ${p(77, -92)} A${p.r(46)} ${p.r(46)} 0 0 0 ${p(77, 0)} L${p(154, 0)}`,
    `M${p(77, -12)} A${p.r(34)} ${p.r(34)} 0 0 0 ${p(77, -80)} A${p.r(34)} ${p.r(34)} 0 0 0 ${p(77, -12)} M${p(10, 0)} L${p(10, -52)} M${p(3, -88)} L${p(3, -62)} Q${p(3, -52)} ${p(10, -52)} Q${p(17, -52)} ${p(17, -62)} L${p(17, -88)} M${p(10, -88)} L${p(10, -62)} M${p(144, 0)} L${p(144, -92)} Q${p(158, -80)} ${p(156, -50)} L${p(144, -48)}`,
  ] },
  olla: { w: 140, f: (p) => [
    `L${p(14, 0)} L${p(16, -56)} L${p(0, -56)} L${p(0, -66)} L${p(140, -66)} L${p(140, -56)} L${p(124, -56)} L${p(126, 0)} L${p(140, 0)}`,
    `M${p(22, -66)} Q${p(70, -98)} ${p(118, -66)} M${p(62, -90)} L${p(78, -90)} M${p(46, -104)} c${p.r(-8)} ${p.r(-10)} ${p.r(8)} ${p.r(-16)} 0 ${p.r(-28)} M${p(70, -108)} c${p.r(-8)} ${p.r(-10)} ${p.r(8)} ${p.r(-16)} 0 ${p.r(-28)} M${p(94, -104)} c${p.r(-8)} ${p.r(-10)} ${p.r(8)} ${p.r(-16)} 0 ${p.r(-28)}`,
  ] },
  tamal: { w: 112, f: (p) => [
    `L${p(6, 0)} Q${p(0, -36)} ${p(26, -40)} L${p(86, -40)} Q${p(112, -36)} ${p(106, 0)} L${p(112, 0)}`,
    `M${p(18, -28)} Q${p(40, -18)} ${p(36, -2)} M${p(94, -28)} Q${p(72, -18)} ${p(76, -2)} M${p(56, -40)} L${p(56, 0)} M${p(56, -40)} Q${p(38, -62)} ${p(48, -42)} M${p(56, -40)} Q${p(74, -62)} ${p(64, -42)}`,
  ] },
};
export const ANCHO_MOTIVO = Object.fromEntries(Object.entries(MOTIVO).map(([k, v]) => [k, v.w]));
export function lineaComida(ancho, y, tramos) {
  let d = `M0 ${y} `, extra = '';
  tramos.forEach(([tipo, x0, k]) => {
    const m = MOTIVO[tipo];
    const p = (dx, dy) => `${(x0 + dx * k).toFixed(1)} ${(y + dy * k).toFixed(1)}`;
    p.r = (v) => (v * k).toFixed(1);
    const [a, b] = m.f(p);
    d += `L${(x0).toFixed(1)} ${y} ${a} `;
    extra += b + ' ';
  });
  d += `L${ancho} ${y}`;
  return { d, extra };
}

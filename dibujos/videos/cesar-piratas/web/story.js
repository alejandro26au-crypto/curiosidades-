// ===== story.js: LOS PLANOS DE ESTE VÍDEO (se reescribe en cada vídeo) =====
// Todo va atado a la voz: tiempos.js (lo escribe tiempos_es.py) da cada FRASE y cada PALABRA con su fotograma (30 fps).
// Usa en('palabra') para el fotograma exacto de una palabra; así, si cambia la voz, los golpes se mueven solos.
// Técnicas que trae (vienen del vídeo del submarino):
//   · luces por plano (LIGHTS + lightFor: día, tarde, noche, interior, alarma roja, oscuro, gas) y cambios a mitad de plano
//   · cámaras con camFromKeys (deslizan y nunca se congelan) + KICKS (golpe de cámara en palabras fuertes)
//   · ZOOMS: zoom de golpe en cifras y remates (entra en 3 fotogramas y vuelve suave)
//   · barrido rápido entre planos (sale hacia un lado y el plano nuevo entra desde el otro); corte seco con barrido: false
//   · SACUDIDAS: temblor continuo (alarmas, explosiones) · FLASHES: destello blanco
//   · personajes con idle() siempre, caras fijas que cambian en la palabra clave, impulso (pop), asentir (nod),
//     negar (shake) y 4-5 cambios de brazos con brazosEn (impulso y asiento)
//   · INSERTOS de datos (de Zingo): termómetro, manómetro, contador, barra, reloj, comparativa, capas, mientras la voz canta la cifra
//   · efectos 2D (FX): vapor, burbujas, chorro, onda, explosión aditiva, palabra que salta, objeto en el suelo + los del kit
// ENCUADRE (regla del usuario): personajes pequeños o lejos para que se vea el entorno (plano medio-general: el personaje
// ocupa ~1/3-1/2 de la altura). Caras a pantalla completa solo 1-2 veces y breves. Nada en pantalla que no diga el guion.
import { M, clamp, lerp, lerp3, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
import { brazosEn } from './gestos.js';
import { FRASES, PAL, DURACION } from './tiempos.js';
import { INSERTOS } from './insertos.js';
export const FPS = 30, TOTAL = DURACION;

// ---------- palabras → fotogramas ----------
const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** fotograma en que empieza la palabra (n = 1ª, 2ª… vez que aparece) */
export const en = (w, n = 1) => { let k = 0; for (const [p, f0] of PAL) if (norm(p) === norm(w) && ++k === n) return f0; throw new Error('palabra no está en tiempos.js: ' + w); };

// ---------- sitios (mismos números que _world.js) ----------
const D = 1.4;                                   // DECK: suelo de cubierta, isla y muelle
const IS = [34, 0, -30], MI = [-130, 0, 40];
const isl = (x, z) => [IS[0] + x, D, IS[2] + z];  // punto de la isla
const prt = (x, z) => [MI[0] + x, D, MI[2] + z];  // punto del muelle de Mileto
const RX = (v) => -46 + 6 * v;                   // x del barco de César según W.viaje
const boatPos = (k) => [IS[0] - 6 - k * 16, 0.42, IS[2] + 19 + k * 9];

// ---------- planos (cada uno empieza 2 fotogramas antes de su palabra) ----------
const PLANOS = [
  { id: 'rescate', a: 0, light: 'dia' },                                   // los piratas piden rescate
  { id: 'ofendio', a: en('ofendio') - 8, light: 'dia', barrido: false },  // se OFENDIÓ
  { id: 'solo', a: en('solo') - 2, light: 'dia' },                         // ¿Solo veinte talentos?
  { id: 'cincuenta', a: en('yo') - 2, light: 'dia', barrido: false },     // Yo valgo CINCUENTA
  { id: 'secuestrado', a: en('vas') - 2, light: 'dia' },                   // vas a ver cómo un secuestrado…
  { id: 'manda', a: en('acabo') - 2, light: 'dia', barrido: false },     // …acabó mandando sobre sus secuestradores
  { id: 'anio', a: en('ano') - 2, light: 'dia' },                          // Año 75 antes de Cristo
  { id: 'romano', a: en('un', 2) - 2, light: 'dia' },                      // un romano de 25 años viaja a Rodas
  { id: 'capturan', a: en('capturan') - 6, light: 'dia', barrido: false },// y lo capturan
  { id: 'plata', a: en('cincuenta', 2) - 2, light: 'dia' },               // una tonelada de plata
  { id: 'amigos', a: en('sus', 2) - 2, light: 'dia' },                     // sus amigos se fueron
  { id: 'quedo', a: en('quedo') - 4, light: 'dia', barrido: false },      // se quedó solo con los piratas
  { id: 'dias', a: en('que', 1) - 2, light: 'tarde' },                     // ¿Qué hace un rehén durante 38 días?
  { id: 'todo', a: en('todo') - 2, light: 'dia' },                         // todo menos portarse como un rehén
  { id: 'dormir', a: en('cuando', 1) - 2, light: 'noche' },               // les mandaba callar
  { id: 'poemas', a: en('leia') - 8, light: 'dia' },                       // les leía sus poemas
  { id: 'barbaros', a: en('si', 1) - 2, light: 'dia', barrido: false },   // los llamaba bárbaros
  { id: 'raro', a: en('pero', 1) - 2, light: 'tarde' },                    // lo más raro
  { id: 'amenaza', a: en('cuando', 2) - 2, light: 'amenaza', barrido: false }, // «os crucifico a todos»
  { id: 'risa', a: en('piratas', 3) - 6, light: 'tarde', barrido: false },  // se partían de risa
  { id: 'llego', a: en('llego') - 2, light: 'dia' },                       // llegó el rescate y lo soltaron
  { id: 'mileto', a: en('pero', 2) - 2, light: 'dia' },                    // fue al puerto de Mileto, reunió unos barcos
  { id: 'volvio', a: en('volvio') - 4, light: 'dia' },                     // y volvió a la isla
  { id: 'pillo', a: en('pillo') - 6, light: 'dia', barrido: false },      // los pilló repartiéndose su plata
  { id: 'cumplio', a: en('cumplio') - 6, light: 'tarde' },                 // cumplió su promesa
  { id: 'cesar', a: en('aquel') - 2, light: 'dorado' },                    // Aquel rehén se llamaba Julio César
  { id: 'sigueme', a: en('sigueme') - 2, light: 'dorado' },                // Sígueme…
];
export const SHOTS = PLANOS.map((s, i) => ({ ...s, b: i < PLANOS.length - 1 ? PLANOS[i + 1].a - 1 : TOTAL - 1 }));
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- luces ----------
const DIA = { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 90, fogFar: 1000,
  skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.2, shadowExt: 18, tint: '#ffffff', lampI: 0 };
const TARDE = { ...DIA, az: 20, el: 12, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 70, fogFar: 800,
  skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, tint: '#ffe2c8', seaDeep: '#3a5a8a', seaShal: '#c88a6a', glint: '#ffe2b0' };
export const LIGHTS = {
  dia: DIA, tarde: TARDE,
  dorado: { ...TARDE, az: 200, el: 8, sunI: 3.1, sun: '#ffa85a', skyHor: '#ffb070', tint: '#ffdcb8', vig: 0.3 },
  amenaza: { ...TARDE, az: 60, el: 6, hemi: 0.7, sunI: 2.4, sun: '#ff8a4a', skyTop: '#3a3a78', skyHor: '#e0705a', sat: 1.05, vig: 0.55, tint: '#f2c8b0', lift: '#0a0612', seaDeep: '#2a3a6a', seaShal: '#8a5a6a' },
  noche: { ...DIA, az: 200, el: 35, sky: '#4a5a9a', ground: '#141826', hemi: 0.7, sun: '#9fb4ff', sunI: 0.8, fog: '#141a30', fogNear: 40, fogFar: 500,
    skyTop: '#0a1030', skyHor: '#26305a', sat: 1.0, gain: '#d8e0ff', lift: '#04060e', vig: 0.45, tint: '#c8c4e6', lampC: '#ffa64a', lampI: 9, seaDeep: '#0c1838', seaShal: '#22386a', glint: '#8aa0d8' },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cámaras ----------
const S_ = 0.85;
const add3 = (a, b) => a.map((v, i) => v + b[i]);
/** cámara que mira a un punto T desde un desplazamiento; entre a y b se acerca un poco (push) */
const cam = (S, T, off, fov = 44, push = 0.1, lookUp = 1.15, extra = {}) => [
  { f: S.a, pos: add3(T, off), look: add3(T, [0, lookUp, 0]), fov, ...extra },
  { f: S.b, pos: add3(T, off.map((v, i) => v * (1 - push) + (i === 1 ? 0 : 0))), look: add3(T, [0, lookUp, 0]), fov: fov - 2, ...extra }];
const CAMS = {
  rescate: cam(SH.rescate, [2.2, D, 0], [7.4, 2.4, 0.5], 46, 0.1, 1.0),
  ofendio: cam(SH.ofendio, [2.3, D, -0.6], [3.4, 0.5, 0.4], 40, 0.1, 1.3),
  solo: cam(SH.solo, [2.6, D, 0.1], [4.6, 0.7, -1.2], 44, 0.08, 1.25),
  cincuenta: cam(SH.cincuenta, [2.2, D, 0], [6.6, 1.3, 0.8], 46, 0.1, 1.2),
  secuestrado: cam(SH.secuestrado, [2.0, D, -0.5], [5.4, 1.5, 0.8], 44, 0.1, 1.1),
  manda: cam(SH.manda, [2.4, D, 0], [6.4, 2.3, 0.6], 46, 0.1, 1.0),
  anio: [{ f: SH.anio.a, pos: [-62, 7, -12], look: [-44, 3, -38], fov: 46 }, { f: SH.anio.b, pos: [-60, 6.4, -15], look: [-42, 3, -38], fov: 44 }],
  romano: [{ f: SH.romano.a, pos: [RX(0.55) + 7.6, D + 1.8, -38 + 0.6], look: [RX(0.55) + 2.2, D + 1.15, -38], fov: 44 }, { f: SH.romano.b, pos: [RX(0.95) + 7.0, D + 1.75, -38 + 0.5], look: [RX(0.95) + 2.2, D + 1.15, -38], fov: 42 }],
  capturan: cam(SH.capturan, [2.3, D, -0.3], [5.6, 1.3, 2.2], 44, 0.1, 1.2),
  plata: cam(SH.plata, [2.0, D, 0.0], [5.0, 1.8, -0.4], 44, 0.08, 1.2),
  amigos: [{ f: SH.amigos.a, pos: isl(3.0, 6.0).map((v, i) => v + (i === 1 ? 2.0 : 0)), look: isl(-4.5, 16).map((v, i) => v + (i === 1 ? 0.2 : 0)), fov: 46 },
           { f: SH.amigos.b, pos: isl(2.6, 6.6).map((v, i) => v + (i === 1 ? 2.0 : 0)), look: isl(-6.5, 18).map((v, i) => v + (i === 1 ? 0.0 : 0)), fov: 44 }],
  quedo: cam(SH.quedo, isl(0.4, 2.2), [0.2, 1.7, 7.0], 46, 0.1),
  dias: cam(SH.dias, isl(0.2, 2.8), [-1.2, 1.0, 5.2], 44, 0.1, 1.1),
  todo: cam(SH.todo, isl(3.6, -0.4), [-0.4, 1.6, 6.6], 46, 0.1, 1.3),
  dormir: cam(SH.dormir, isl(0.8, 2.0), [1.2, 1.5, 6.6], 46, 0.1, 1.0),
  poemas: cam(SH.poemas, isl(0.3, 1.8), [1.0, 1.3, 6.8], 46, 0.1, 1.2),
  barbaros: cam(SH.barbaros, isl(-1.0, 1.8), [0.4, 1.1, 5.8], 44, 0.08, 1.2),
  raro: cam(SH.raro, isl(0.6, 2.4), [0.8, 1.3, 6.2], 44, 0.14, 1.2),
  amenaza: cam(SH.amenaza, isl(-0.2, 2.6), [0.2, 0.5, 2.9], 38, 0.14, 1.35),
  risa: cam(SH.risa, isl(1.4, 1.6), [0.6, 1.3, 6.4], 46, 0.08, 1.1),
  llego: [{ f: SH.llego.a, pos: isl(3.0, 6.4).map((v, i) => v + (i === 1 ? 2.0 : 0)), look: isl(-3.5, 15).map((v, i) => v + (i === 1 ? 0.4 : 0)), fov: 46 },
          { f: SH.llego.b, pos: isl(2.6, 6.8).map((v, i) => v + (i === 1 ? 2.0 : 0)), look: isl(-3.5, 15).map((v, i) => v + (i === 1 ? 0.4 : 0)), fov: 44 }],
  mileto: [{ f: SH.mileto.a, pos: prt(-2.0, -9.0).map((v, i) => v + (i === 1 ? 1.9 : 0)), look: prt(0.4, -2.2).map((v, i) => v + (i === 1 ? 1.2 : 0)), fov: 46 },
           { f: SH.mileto.b, pos: prt(-1.8, -8.4).map((v, i) => v + (i === 1 ? 1.85 : 0)), look: prt(0.4, -2.2).map((v, i) => v + (i === 1 ? 1.2 : 0)), fov: 44 }],
  volvio: [{ f: SH.volvio.a, pos: [8, 4.5, 58], look: [-22, 3, 24], fov: 46 }, { f: SH.volvio.b, pos: [6, 4.2, 55], look: [-20, 3, 20], fov: 44 }],
  pillo: cam(SH.pillo, isl(1.4, 1.6), [-2.4, 1.6, 6.8], 46, 0.1, 1.1),
  cumplio: cam(SH.cumplio, isl(0.2, 3.0), [2.2, 1.4, 6.8], 46, 0.1, 1.1),
  cesar: cam(SH.cesar, isl(0.0, 8.0), [0.2, 0.55, 2.6], 36, 0.18, 1.4),
  sigueme: cam(SH.sigueme, isl(0.0, 8.0), [1.0, 1.3, 6.0], 44, 0.08, 1.15),
};
const KICKS = [{ f: en('ofendio'), a: 0.04 }, { f: en('cincuenta'), a: 0.05 }, { f: en('capturan'), a: 0.04 }, { f: en('tonelada'), a: 0.03 },
  { f: en('barbaros'), a: 0.04 }, { f: en('crucifico'), a: 0.03 }, { f: en('pillo'), a: 0.05 }, { f: en('cesar'), a: 0.03 }];
const ZOOMS = [[en('ofendio'), 0.16], [en('cincuenta'), 0.18], [en('tonelada'), 0.12], [en('barbaros'), 0.14], [en('pillo'), 0.14], [en('cesar'), 0.16]];
const SACUDIDAS = [{ a: en('capturan'), b: en('capturan') + 18, amp: 0.03 }];
const FLASHES = [{ f: en('cesar'), a: 0.35, d: 5 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  for (const [z, k] of ZOOMS) { const d = f - (z - 2); if (d >= 0 && d < 16) c.fov *= 1 - k * (d < 3 ? M.easeOut(d / 3) : 1 - M.smooth((d - 3) / 13)); }
  { const i = SHOTS.indexOf(S), next = SHOTS[i + 1], de = S.b - f, ds = f - S.a, A = 0.5; let w = 0;
    if (de < 4 && next && next.barrido !== false && S.barrido !== false) w = Math.pow((4 - de) / 4, 2) * A;
    else if (ds < 4 && i > 0 && S.barrido !== false) w = -Math.pow((4 - ds) / 4, 2) * A;
    if (w) { const dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], L = Math.hypot(dx, dz) || 1, Dd = Math.hypot(dx, c.look[1] - c.pos[1], dz);
      c.look = [c.look[0] - dz / L * w * Dd, c.look[1], c.look[2] + dx / L * w * Dd]; c.roll = (c.roll || 0) + w * 10; } }
  for (const s of SACUDIDAS) if (f >= s.a && f <= s.b) { const k = s.amp; c.look = [c.look[0] + k * Math.sin(f * 2.1), c.look[1] + k * Math.sin(f * 2.7 + 1), c.look[2]]; c.roll = (c.roll || 0) + k * 30 * Math.sin(f * 1.9); }
  c.flash = 0; for (const x of FLASHES) if (f >= x.f && f < x.f + (x.d || 4)) c.flash = x.a * (1 - (f - x.f) / (x.d || 4));
  return c;
};

// ---------- lente ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (['anio', 'volvio', 'manda', 'mileto'].includes(S.id)) return { focus: dist(C.pos, C.look), cinf: 3 };
  return { focus: dist(C.pos, C.look), cinf: 8 };
};

// ---------- estado del decorado ----------
export const worldAt = (f) => {
  const S = shotAt(f), W = { plata: 0 };
  if (S.id === 'manda') W.remar = true;
  if (S.id === 'anio' || S.id === 'romano') W.viaje = ramp(f, SH.anio.a, SH.romano.b);
  if (S.id === 'amigos') { W.barca = M.smooth(ramp(f, S.a, S.b)) * 0.7; }
  if (S.id === 'llego') { W.barca = 0.7 * (1 - M.easeOut(ramp(f, S.a, S.a + 30))); W.bolsas = true; W.plata = f > en('soltaron') ? 1 : 0; }
  if (S.id === 'mileto') W.galeras = 'puerto';
  if (S.id === 'volvio') { W.galeras = 'mar'; W.avance = ramp(f, S.a, S.b); }
  if (S.id === 'pillo') { W.galeras = 'isla'; W.plata = 2; }
  if (S.id === 'cumplio') { W.galeras = 'isla'; W.plata = 2; }
  if (S.id === 'cesar' || S.id === 'sigueme') W.galeras = 'isla';
  return W;
};

// ---------- personajes ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], s: S_, ground: D, ...extra });
const life = (f, seed, o = {}) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt + (o.headTilt || 0), 1), seed, blink: blinkAt(f, seed), ...o }; };
const pop = (f, f0, a = 0.04) => (f >= f0 && f < f0 + 8 ? q(a * Math.sin((f - f0) / 8 * Math.PI), 3) : 0);
const nod = (f, fs) => { let t = 0; for (const g of fs) { const d = f - g; if (d >= -2 && d < 10) t += -6 * Math.sin(((d + 2) / 12) * Math.PI); } return t; };
const shake = (f, f0, f1) => (f >= f0 && f <= f1 ? q(7 * Math.sin((f - f0) / (f1 - f0) * Math.PI * 4), 1) : 0);
const laughB = (f, k = 0.55) => ({ bob: q(Math.abs(Math.sin(f * k)) * 0.025, 3), tilt: q(5 * Math.sin(f * k), 1) });
const P3 = (x, z, y = D) => [x, y, z];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = LIGHTS[S.light].tint;
  const A = (who, o, pos, extra = {}) => out.push(R(T, who, o, pos, { tint, ...extra }));
  // en cubierta (x hacia la proa): César (2.3, -0.6), capitán (3.0, 0.9); la cámara mira desde la proa
  const C0 = P3(2.3, -0.6), K0 = P3(3.0, 0.9);
  switch (S.id) {
    case 'rescate': {
      const arms = brazosEn(f, [{ f: S.a, R: 'point' }, { f: en('rescate'), L: 'hip' }]);
      A('capitan', life(f, 9, { expr: 'grin', look: -0.5, ...arms, headTilt: nod(f, [en('rescate')]) }), K0);
      A('cesar', life(f, 3, { expr: f < en('ofendio') - 10 ? 'neutral' : 'stubborn', L: 'cross', R: 'cross', look: 0.4 }), C0);
      A('pirataA', life(f, 5, { expr: 'laugh', ...laughB(f), L: 'belly', R: 'belly', look: 0.3 }), P3(1.0, -1.3));
      A('pirataB', life(f, 7, { expr: 'grin', L: 'hip', look: 0.5 }), P3(0.9, 1.5));
      break; }
    case 'ofendio': {
      A('cesar', life(f, 3, { expr: f < en('ofendio') ? 'cejas' : 'stubborn', L: 'cross', R: 'cross', look: 0.3, headTilt: shake(f, en('ofendio'), en('ofendio') + 16), bob: pop(f, en('ofendio')) }), C0);
      break; }
    case 'solo': {
      const arms = brazosEn(f, [{ f: S.a, L: 'open' }, { f: en('veinte'), L: 'point' }]);
      A('cesar', life(f, 3, { expr: 'stubborn', look: -0.6, ...arms }), C0);
      A('capitan', life(f, 9, { expr: f < en('veinte') ? 'grin' : 'cejas', L: 'hip', R: 'hip', look: 0.6 }), K0);
      break; }
    case 'cincuenta': {
      const arms = brazosEn(f, [{ f: S.a, R: 'beat' }, { f: en('cincuenta'), R: 'up' }]);
      A('cesar', life(f, 3, { expr: f < en('cincuenta') ? 'smile' : 'grin', ...arms, look: -0.2, bob: pop(f, en('cincuenta'), 0.05) }), C0);
      A('capitan', life(f, 9, { expr: f < en('cincuenta') ? 'cejas' : 'shock', L: 'hang', R: f < en('cincuenta') ? 'hang' : 'mouth', look: 0.5 }), K0);
      A('pirataA', life(f, 5, { expr: f < en('cincuenta') ? 'neutral' : 'shock', look: 0.6 }), P3(1.0, -1.3));
      A('pirataB', life(f, 7, { expr: f < en('cincuenta') ? 'cejas' : 'shock', L: f < en('cincuenta') ? 'hang' : 'temple', look: 0.6 }), P3(0.9, 1.5));
      break; }
    case 'secuestrado': {
      A('cesar', life(f, 3, { expr: 'neutral', L: 'hang', R: 'hang', look: 0.2 }), C0);
      A('pirataC', life(f, 11, { expr: 'stern', L: 'hang', R: 'reach', lift: 0.3, look: 0.6 }), P3(1.6, -1.5));
      A('pirataA', life(f, 5, { expr: 'grin', L: 'reach', R: 'hang', lift: 0.3, look: -0.6 }), P3(1.7, 0.4));
      break; }
    case 'manda': {
      const arms = brazosEn(f, [{ f: S.a, R: 'point' }, { f: en('mandando'), L: 'hip' }, { f: en('secuestradores'), R: 'wave' }]);
      A('cesar', life(f, 3, { expr: 'grin', ...arms, look: 0.5 }), P3(3.6, -0.7));
      A('capitan', life(f, 9, { expr: 'nervous', L: 'lift', R: 'lift', look: -0.4, sweat: 2, sweatT: q((f % 60) / 60, 2) }), P3(2.4, 0.8));
      A('pirataA', life(f, 5, { expr: 'pained', L: 'lift', R: 'lift' }), P3(1.3, -1.0));
      A('pirataB', life(f, 7, { expr: 'nervous', L: 'reach', R: 'reach', lift: 0.6 }), P3(0.6, 0.6));
      A('pirataC', life(f, 11, { expr: 'pained', L: 'lift', R: 'lift' }), P3(-0.4, -0.5));
      break; }
    case 'romano': {
      const x0 = RX(ramp(f, SH.anio.a, SH.romano.b));
      A('cesar', life(f, 3, { expr: 'smile', L: 'hip', R: f < en('rodas') ? 'hang' : 'point', look: -0.5 }), P3(x0 + 2.2, -38 - 0.5));
      A('amigo', life(f, 13, { expr: 'smile', look: 0.4 }), P3(x0 + 1.2, -38 + 0.7));
      break; }
    case 'capturan': {
      const g = f >= en('capturan');
      A('cesar', life(f, 3, { expr: g ? 'shock' : 'cejas', L: g ? 'up' : 'hang', R: g ? 'up' : 'hang', look: 0.3, bob: pop(f, en('capturan')) }), C0);
      A('pirataC', life(f, 11, { expr: 'grin', L: 'hang', R: 'reach', lift: 0.4, look: 0.6 }), P3(1.4, -1.5));
      A('pirataA', life(f, 5, { expr: 'grin', L: 'reach', R: 'hang', lift: 0.4, look: -0.6 }), P3(1.6, 0.3));
      A('capitan', life(f, 9, { expr: 'laugh', ...laughB(f), L: 'hip', R: 'hip' }), P3(0.4, 1.2));
      break; }
    case 'plata': {
      A('capitan', life(f, 9, { expr: f < en('tonelada') ? 'grin' : 'laugh', L: 'belly', R: f < en('tonelada') ? 'belly' : 'cheer', look: -0.3, bob: pop(f, en('tonelada')) }), P3(2.6, 0.5));
      A('pirataB', life(f, 7, { expr: 'grin', L: 'cheer', R: 'cheer', look: 0.4 }), P3(1.2, -0.7));
      break; }
    case 'amigos': {
      const b = boatPos(M.smooth(ramp(f, S.a, S.b)) * 0.7);
      A('amigo', life(f, 13, { expr: 'nervous', L: 'wave' }), [b[0], b[1], b[2]], { blob: false, s: S_ * 0.95 });
      A('cesar', life(f, 3, { expr: 'cejas', R: 'wave', L: 'hip', look: -0.6 }), isl(-1.0, 12.0));
      break; }
    case 'quedo': {
      A('cesar', life(f, 3, { expr: 'neutral', L: 'hang', R: 'hang', look: 0 }), isl(0.4, 3.0));
      A('capitan', life(f, 9, { expr: 'grin', L: 'cross', R: 'cross', look: 0.4 }), isl(-0.7, 1.6));
      A('pirataA', life(f, 5, { expr: 'grin', L: 'hip', look: -0.4 }), isl(1.4, 2.0));
      A('pirataB', life(f, 7, { expr: 'squint', look: -0.5 }), isl(1.9, 0.4));
      A('pirataC', life(f, 11, { expr: 'stern', L: 'cross', R: 'cross', look: 0.5 }), isl(-1.3, 0.2));
      break; }
    case 'dias': {
      A('cesar', life(f, 3, { expr: 'cejas', L: 'hip', R: 'temple', look: 0.3 }), isl(0.2, 2.8));
      A('pirataC', life(f, 11, { expr: 'snore', L: 'cross', R: 'cross' }), isl(-1.0, 0.4));
      break; }
    case 'todo': {
      const arms = brazosEn(f, [{ f: S.a, L: 'hip', R: 'hip' }, { f: en('menos'), R: 'point' }]);
      A('cesar', life(f, 3, { expr: 'grin', ...arms, look: -0.4 }), [IS[0] + 4.2, D + 0.62, IS[2] - 1.2]);   // de pie sobre el cofre
      A('pirataA', life(f, 5, { expr: 'nervous', L: 'wave', R: 'wave', look: 0.5 }), isl(3.0, 0.2));
      A('capitan', life(f, 9, { expr: 'cejas', L: 'hang', R: 'temple', look: 0.4 }), isl(1.8, 0.9));
      break; }
    case 'dormir': {
      const c = f >= en('callar');
      A('cesar', life(f, 3, { expr: c ? 'stern' : 'stubborn', R: c ? 'shh' : 'hang', L: 'hip', look: 0.5, bob: pop(f, en('callar')) }), isl(0.0, 3.0));
      A('pirataA', life(f, 5, c ? { expr: 'nervous', L: 'mouth', look: -0.5 } : { expr: 'laugh', ...laughB(f), L: 'belly', R: 'cheer' }), isl(1.6, 2.0));
      A('pirataB', life(f, 7, c ? { expr: 'nervous', R: 'mouth', look: -0.6 } : { expr: 'laugh', ...laughB(f, 0.6), L: 'cheer', R: 'cheer' }), isl(2.0, 0.2));
      A('capitan', life(f, 9, c ? { expr: 'cejas', look: -0.5 } : { expr: 'laugh', ...laughB(f, 0.5), L: 'belly', R: 'belly' }), isl(0.2, 0.0));
      break; }
    case 'poemas': {
      A('cesar', life(f, 3, { expr: 'smile', R: 'hold', scroll: true, L: 'open', look: 0.2, headTilt: nod(f, [en('poemas')]) }), isl(-0.2, 2.6));
      A('pirataA', life(f, 5, { expr: 'squint', L: 'cross', R: 'cross', look: -0.4 }), isl(1.0, 1.2));
      A('pirataB', life(f, 7, { expr: 'snore', L: 'hang', R: 'temple' }), isl(1.9, 0.2));
      A('capitan', life(f, 9, { expr: 'dazed', L: 'hip', R: 'hip', look: -0.3 }), isl(-1.3, 1.0));
      break; }
    case 'barbaros': {
      const b = f >= en('barbaros');
      A('cesar', life(f, 3, { expr: b ? 'stern' : 'stubborn', R: 'point', L: 'hold', look: -0.6, bob: pop(f, en('barbaros')) }), isl(-0.2, 2.6));
      A('pirataA', life(f, 5, { expr: b ? 'shock' : 'squint', L: b ? 'mouth' : 'cross', R: b ? 'hang' : 'cross', look: 0.5 }), isl(-1.4, 1.4));
      A('capitan', life(f, 9, { expr: b ? 'shock' : 'dazed', look: 0.5 }), isl(-2.0, 0.2));
      break; }
    case 'raro': {
      A('cesar', life(f, 3, { expr: 'squint', L: 'cross', R: 'cross', look: -0.4, headTilt: 3 }), isl(1.4, 2.6));
      A('capitan', life(f, 9, { expr: 'grin', L: 'hip', R: 'hip', look: 0.4 }), isl(-0.4, 1.9));
      break; }
    case 'amenaza': {
      A('cesar', life(f, 3, { expr: 'stern', R: f < en('crucifico') ? 'hang' : 'point', L: 'hang', look: 0.1, headTilt: nod(f, [en('todos', 1)]) }), isl(-0.2, 2.6));
      break; }
    case 'risa': {
      A('capitan', life(f, 9, { expr: 'laugh', ...laughB(f, 0.5), L: 'belly', R: 'belly' }), isl(1.2, 0.6));
      A('pirataA', life(f, 5, { expr: 'laugh', ...laughB(f, 0.6), L: 'belly', R: 'point', look: -0.6 }), isl(2.2, 1.8));
      A('pirataB', life(f, 7, { expr: 'laugh', ...laughB(f, 0.65), L: 'cheer', R: 'belly' }), isl(2.6, -0.2));
      A('pirataC', life(f, 11, { expr: 'laugh', ...laughB(f, 0.45), L: 'belly', R: 'belly' }), isl(0.2, -0.4));
      A('cesar', life(f, 3, { expr: 'stern', L: 'cross', R: 'cross', look: 0.6 }), isl(0.4, 3.4));
      break; }
    case 'llego': {
      const k = 0.7 * (1 - M.easeOut(ramp(f, S.a, S.a + 30))), b = boatPos(k);
      A('amigo', life(f, 13, { expr: 'smile', L: 'wave' }), [b[0], b[1], b[2]], { blob: false, s: S_ * 0.95 });
      const s_ = f >= en('soltaron');
      A('cesar', life(f, 3, { expr: s_ ? 'smile' : 'neutral', L: 'hip', R: s_ ? 'wave' : 'hang', look: -0.5 }), isl(-1.0 - (s_ ? 1.0 * ramp(f, en('soltaron'), S.b) : 0), 12.0));
      break; }
    case 'mileto': {
      const arms = brazosEn(f, [{ f: S.a, R: 'point' }, { f: en('reunio'), L: 'up' }]);
      A('cesarRico', life(f, 3, { expr: 'stern', ...arms, look: 0.3 }), prt(0.4, -2.2));
      A('legion', life(f, 15, { expr: 'stern', look: -0.2 }), prt(-0.9, -3.2));
      A('legion', life(f, 17, { expr: 'stern', look: -0.3 }), prt(1.6, -3.6));
      break; }
    case 'pillo': {
      const p_ = f >= en('pillo');
      A('capitan', life(f, 9, { expr: p_ ? 'shock' : 'grin', L: p_ ? 'up' : 'reach', R: p_ ? 'up' : 'reach', lift: 0, look: p_ ? -0.8 : 0.4, bob: pop(f, en('pillo')) }), isl(2.0, 1.0));
      A('pirataA', life(f, 5, { expr: p_ ? 'shock' : 'laugh', L: p_ ? 'mouth' : 'reach', R: 'reach', lift: 0, look: -0.7 }), isl(3.0, 1.9));
      A('pirataB', life(f, 7, { expr: p_ ? 'shock' : 'grin', L: p_ ? 'up' : 'cheer', R: p_ ? 'up' : 'hang', look: -0.7 }), isl(3.4, 0.2));
      if (p_) { const k = M.easeOut(ramp(f, en('pillo') - 2, en('pillo') + 14));
        A('cesarRico', life(f, 3, { expr: 'stern', R: 'point', look: 0.6 }), isl(-0.6 + 0.8 * k, 3.2));
        A('legion', life(f, 15, { expr: 'stern' }), isl(-1.4 + 0.8 * k, 2.2)); }
      break; }
    case 'cumplio': {
      A('cesarRico', life(f, 3, { expr: 'stern', L: 'cross', R: 'cross', look: -0.4, headTilt: nod(f, [en('palabra', 1), en('palabra', 2)]) }), isl(-0.6, 3.6));
      A('pirataA', life(f, 5, { expr: 'nervous', L: 'up', R: 'up', sweat: 2, sweatT: q((f % 50) / 50, 2) }), isl(0.8, 2.0));
      A('capitan', life(f, 9, { expr: 'pained', L: 'up', R: 'up', sweat: 3, sweatT: q((f % 60) / 60, 2) }), isl(1.6, 1.0));
      A('pirataB', life(f, 7, { expr: 'nervous', L: 'up', R: 'up' }), isl(2.4, 0.0));
      A('legion', life(f, 15, { expr: 'stern' }), isl(0.2, 0.0));
      A('legion', life(f, 17, { expr: 'stern' }), isl(3.0, 1.6));
      break; }
    case 'cesar': {
      A('cesarRico', life(f, 3, { expr: f < en('cesar') ? 'smile' : 'grin', L: 'hang', R: 'hang', look: 0, bob: pop(f, en('cesar'), 0.03) }), isl(0.0, 8.0));
      break; }
    case 'sigueme': {
      A('cesarRico', life(f, 3, { expr: 'grin', R: 'thumb', L: 'hip', look: 0.2 }), isl(0.0, 8.0));
      A('legion', life(f, 15, { expr: 'smile' }), isl(-1.2, 6.8));
      A('legion', life(f, 17, { expr: 'smile' }), isl(1.3, 6.6));
      break; }
  }
  return out;
};

// ---------- efectos 2D ----------
// FX(clave, dibujo, centro [x,y,z], tamaño en m, extras). Extras útiles: noInk, add (aditivo), alpha, tint, roll, order.
const FX = (key, draw, c, size, extra = {}) => { const s = size / 2.25; return { key, draw, x: c[0], y: c[1] - 1.069 * s, z: c[2], s, blob: false, shadow: false, order: 5, ...extra }; };
// biblioteca (lienzo 600x1000, centro 300,500). Del kit además: T.fxPuff, T.fxBurst, T.fxDust, T.fxLeaf, T.fxZ, T.fxCreak, T.fxSplash, T.fxDrip, T.fxCloud
const steam = (p, t) => { for (let i = 0; i < 4; i++) { const pts = []; const x0 = 140 + i * 100, k = (t + i * 0.25) % 1; for (let j = 0; j < 12; j++) pts.push([x0 + Math.sin(j * 0.8 + k * 6) * 18, 760 - j * 34 - k * 120]); const g = p.g; g.save(); g.globalAlpha = Math.sin(k * Math.PI); p.stroke(pts, 10, '#ffffff'); g.restore(); } };
const bubbles = (p, t, n = 14, seed = 1) => { for (let i = 0; i < n; i++) { const k = (t + i / n) % 1, x = 300 + Math.sin(i * 2.3 + seed) * 200 + Math.sin(k * 8 + i) * 20, y = 950 - k * 900, r = 8 + (i % 4) * 7; p.ell(x, y, r, r, 'rgba(220,245,255,.55)', 3); p.dot(x - r * 0.35, y - r * 0.35, r * 0.25, '#ffffff'); } };
const spray = (p, t) => { for (let i = 0; i < 22; i++) { const k = ((t + i / 22) % 1), sx = (i % 2 ? 1 : -1) * (40 + (i * 37) % 140), x = 300 + sx * k * 1.6, y = 800 - Math.sin(k * Math.PI) * 520 + k * 120, r = 12 + (i % 3) * 5; p.ell(x, y, r, r * 1.4, '#9fd8ff', 4); } p.poly([[270, 800], [330, 800], [360, 420], [240, 420]], 'rgba(160,220,255,.75)', 5); };
const ping = (p, t, col = '140,255,200') => { const g = p.g; for (let k = 0; k < 3; k++) { const u = t - k * 0.18; if (u <= 0 || u >= 1) continue; g.beginPath(); g.arc(300, 500, 40 + 260 * u, 0, Math.PI * 2); g.strokeStyle = `rgba(${col},${(1 - u).toFixed(2)})`; g.lineWidth = 16 * (1 - u) + 3; g.stroke(); } };
const blast = (p, t) => { const g = p.g, r = 80 + 220 * M.easeOut(t), gr = g.createRadialGradient(300, 500, 0, 300, 500, r); gr.addColorStop(0, `rgba(255,255,240,${(1 - t).toFixed(2)})`); gr.addColorStop(0.6, `rgba(255,220,150,${(0.7 * (1 - t)).toFixed(2)})`); gr.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(300, 500, r, 0, 7); g.fill(); };
const word = (p, txt, col, t) => { const g = p.g; g.save(); g.translate(300, 500); const s = 0.6 + 0.4 * M.back(clamp(t * 3)); g.scale(s, s); g.rotate(-0.12); g.font = '900 150px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; { const w_ = g.measureText(txt).width; if (w_ > 540) { const k_ = 540 / w_; g.scale(k_, k_); } } g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#241726'; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
const coin = (p) => { p.ell(300, 500, 110, 110, '#e8c45a', 8); p.ell(300, 500, 80, 80, '#f2d27a', 4); p.ell(270, 470, 22, 14, '#fff6d0', 0); }; // objeto suelto (como el gorro en el suelo del submarino)


// ---------- insertos de datos (insertos.js) ----------
/** valor animado de «de» a «a» entre f0 y f1 + entrada con rebote: { v, k, t } */
const animDato = (f, f0, f1, o) => { const t = M.easeOut(ramp(f, f0 + 3, f0 + 18)), k = Math.max(0.001, M.back(ramp(f, f0, f0 + 9)) * (1 - M.easeIn(ramp(f, f1 - 5, f1)))); return { ...o, v: lerp(o.de ?? o.a ?? 0, o.a ?? 0, t), k: q(k, 2), t: q(t, 2) }; };
/** punto delante de la cámara (como un rótulo en pantalla): dx, dy en fracción de pantalla (-0.5..0.5); a la distancia de enfoque para que salga nítido */
const delante = (f, dx = 0, dy = 0.22) => {
  const C = camAt(f), d = dofAt(f).focus, D = C.look.map((v, i) => v - C.pos[i]), n = Math.hypot(...D), F = D.map((v) => v / n);
  const R = [-F[2], 0, F[0]], rn = Math.hypot(...R), Rn = R.map((v) => v / rn), U = [Rn[1] * F[2] - Rn[2] * F[1], Rn[2] * F[0] - Rn[0] * F[2], Rn[0] * F[1] - Rn[1] * F[0]];
  const h = 2 * d * Math.tan(C.fov * Math.PI / 360), w = h * 9 / 16;
  return { c: C.pos.map((v, i) => v + F[i] * d + Rn[i] * dx * w + U[i] * dy * h), w };
};
/** tarjeta de inserto: tipo de INSERTOS, visible de f0 a f1, opciones del dato. ancho = fracción del ancho de pantalla */
const inserto = (tipo, f, f0, f1, o, ancho = 0.62, dx = 0, dy = 0.22) => {
  if (f < f0 || f > f1) return null; const a = animDato(f, f0, f1, o), P = delante(f, dx, dy);
  return FX(tipo + JSON.stringify(a), (p) => INSERTOS[tipo](p, a), P.c, P.w * ancho / 0.56, { order: 7, blob: false, shadow: false });
};

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const push = (c) => { if (c) out.push(c); };
  const pal = (key, txt, col, f0, c, size = 1.5) => { if (f >= f0) { const t = clamp((f - f0) / 10); out.push(FX(key + q(t, 2), (p) => word(p, txt, col, t), c, size, { order: 6 })); } };
  // hoguera: llama 2D (de noche se ve fuerte)
  if (['quedo', 'dias', 'todo', 'dormir', 'poemas', 'barbaros', 'raro', 'amenaza', 'risa', 'pillo', 'cumplio'].includes(S.id)) {
    const k = q((f % 12) / 12, 2), big = S.light === 'noche' ? 1.0 : 0.6;
    out.push(FX('fire' + k + big, (p) => flame(p, k), [IS[0] + 1.2, D + 0.55 * big, IS[2] + 1.0], 1.1 * big, { noInk: true, order: 4 }));
  }
  /** rótulo sin recuadro, delante de la cámara (dy: altura en pantalla), con texto pequeño encima opcional */
  const rot = (key, txt, col, f0, f1, dy = 0.3, ancho = 0.8) => { if (f < f0 || f > f1) return; const t = clamp((f - f0) / 10), P_ = delante(f, 0, dy);
    out.push(FX(key + q(t, 2), (p) => word(p, txt, col, t), P_.c, P_.w * ancho, { order: 7, blob: false, shadow: false })); };
  switch (S.id) {
    case 'rescate': pal('wr', 'RESCATE', '#ffd23a', en('rescate'), [3.4, D + 2.5, 0.3], 1.6); break;
    case 'solo': rot('r20', '20 TALENTOS', '#ffd23a', en('veinte'), S.b); break;
    case 'cincuenta': { pal('w50', '¡50!', '#ffd23a', en('cincuenta'), [3.4, D + 2.5, -0.5], 1.6);
      if (f >= en('cincuenta') && f < en('cincuenta') + 14) { const k = q((f - en('cincuenta')) / 14, 2); out.push(FX('burst' + k, (p) => { p.g.translate(50, 250); T.fxBurst(p, k, '#fff6c8', 12, 40, 200); }, [3.4, D + 2.5, -0.55], 2.0)); } break; }
    case 'anio': rot('r75', '75 a. C.', '#ffd23a', en('ano') + 2, S.b, 0.33); break;
    case 'romano': rot('r25', '25 AÑOS', '#ffd23a', en('25'), en('capturan') - 8); break;
    case 'plata': {
      rot('r50', '50 TALENTOS', '#ffd23a', S.a + 2, en('tonelada') - 1);
      rot('rton', '+1 TONELADA', '#e8eef5', en('tonelada'), S.b);
      for (let i = 0; i < 9; i++) { const k = clamp((f - en('cincuenta', 2) - i * 4) / 22); if (k > 0 && k < 1) out.push(FX('coin', coin, [1.4 + (i % 3) * 0.5,  Math.max(D + 0.08, D + 2.6 - 4 * k * k + 1.2 * k), -1.0 + i * 0.25], 0.16, { roll: q(k * 9 + i, 1), tint: '#e2e8ef' })); }
      break; }
    case 'dias': rot('r38', '38 DÍAS', '#ffd23a', en('38'), S.b); break;
    case 'dormir': if (f >= en('callar')) pal('wsh', '¡SHHH!', '#ffffff', en('callar'), [IS[0] - 0.4, D + 2.4, IS[2] + 2.8], 1.2); break;
    case 'barbaros': pal('wb', '¡BÁRBAROS!', '#ff5a3a', en('barbaros'), [IS[0] - 0.4, D + 2.5, IS[2] + 2.6], 1.7); break;
    case 'risa': { for (const [i, x] of [[0, 0.4], [1, 2.0], [2, 3.1], [3, -1.2]]) { const t = ((f * 0.03) + i * 0.27) % 1; out.push(FX('ja' + i + q(t, 1), (p) => word(p, 'JA', '#ffd23a', 1), [IS[0] + x + 0.3, D + 2.3 + t * 0.8, IS[2] + 1.0], 1.5, { alpha: q(Math.sin(t * Math.PI), 2), order: 6 })); } break; }
    case 'cesar': pal('wc', 'JULIO CÉSAR', '#ffd23a', en('julio'), [IS[0], D + 2.35, IS[2] + 8.1], 1.25); break;
  }
  return out;
};
/** llama de hoguera (lienzo 600x1000; la base en el centro de abajo) */
const flame = (p, k) => { const g = p.g, w = Math.sin(k * Math.PI * 2);
  for (const [s, col] of [[1, '#ff8a2a'], [0.66, '#ffc23a'], [0.36, '#fff3b0']]) { const pts = [[300 - 150 * s, 960], [300 - 110 * s + w * 10, 760], [300 - 40 * s - w * 20, 560 + 40 * (1 - s)], [300 + w * 30, 380 + 200 * (1 - s)], [300 + 50 * s + w * 15, 600], [300 + 120 * s - w * 10, 780], [300 + 150 * s, 960]];
    g.save(); g.fillStyle = col; g.beginPath(); g.moveTo(...pts[0]); for (const q_ of pts.slice(1)) g.lineTo(...q_); g.closePath(); g.fill(); g.restore(); } };
export { steam, bubbles, spray, ping, blast, word, coin, FRASES, SH };

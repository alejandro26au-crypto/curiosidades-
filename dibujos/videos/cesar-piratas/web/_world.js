// ===== _world.js: «César y los piratas» =====
// Un solo mundo con tres sitios (todos con el suelo donde se pisa a y = DECK):
//   · el mar Egeo con el BARCO PIRATA (origen) y el barco romano de César (shipR, para el plano del viaje)
//   · la ISLA griega donde lo retienen (IS): playa, rocas, pinos, tienda, hoguera y el cofre de la plata
//   · el PUERTO DE MILETO (MI): muelle de piedra, casas, templo y las galeras romanas
// Las galeras de César se mueven por plano con worldState (W.galeras = 'puerto' | 'mar' | 'isla' | null).

// ---------- materiales ----------
const sandC = (() => { const c = P.dirt(31); const g = c.getContext('2d'); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffe6a8'; g.fillRect(0, 0, c.width, c.height); return c; })();
const canvasTex = (cols, seed = 1) => { // vela / lona: franjas pintadas con un poco de suciedad
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const r = P.rng(seed);
  cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / cols.length, 0, 256 / cols.length + 1, 256); });
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(60,40,20,${(r() * 0.06).toFixed(3)})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 1 + r() * 3); }
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, 256, 2); }
  return c; };
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), hull: texM(P.beam(3, [42, 30, 24]), 2, 1), hullR: texM(P.beam(13, [60, 40, 26]), 2, 1),
  stone: texM(P.stone(4), 1, 1), quay: texM(P.stone(14, 36, 12, 70), 1, 1), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), grass: texM(P.grass(6), 6, 6), sand: texM(sandC, 6, 6),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  rock: toon({ color: '#9a9184' }), hillFar: toon({ color: '#8aa07a' }), mount: toon({ color: '#9fb0bc' }),
  iron: toon({ color: '#5c5a57' }), wood: toon({ color: '#7a5434' }), rope: toon({ color: '#c9b088' }), door: toon({ color: '#5a3a24' }), window: toon({ color: '#2b2430' }),
  white: toon({ color: '#f4efe2' }), black: toon({ color: '#1e1a1c' }), gold: toon({ color: '#e8c45a' }), silver: toon({ color: '#d8dde4' }),
  tent: texM(canvasTex(['#d9c9a4', '#c9b48a'], 7), 2, 1), log: toon({ color: '#5a3a24' }), ember: new THREE.MeshBasicMaterial({ color: '#ffb040' }),
  sailP: texM(canvasTex(['#1e1a1c', '#a8282b', '#1e1a1c', '#a8282b', '#1e1a1c'], 3)), sailR: texM(canvasTex(['#f2ead6', '#b8322f', '#f2ead6'], 5)),
};
M.tent.side = THREE.DoubleSide; M.sailP.side = THREE.DoubleSide; M.sailR.side = THREE.DoubleSide;
function clamp01(v) { return Math.max(0, Math.min(1, v)); }

const DECK = 1.4;                                   // todos pisan a esta altura (cubierta, isla y muelle)
const world = new THREE.Group(); scene.add(world);
const plights = [], bulbs = [];

// ---------- mar ----------
const seaU = { t: { value: 0 }, deep: { value: new THREE.Color('#1f6a8f') }, shal: { value: new THREE.Color('#4fa6c4') }, glint: { value: new THREE.Color('#eaf7ff') } };
const seaMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...seaU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.22,.3) + vec2(t*.15, t*.05);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4;
      vec3 c = mix(deep, shal, .3 + .5*n);
      float streak = smoothstep(.74, .8, noise(vW.xz*vec2(.5,1.4) + vec2(t*.35, 0.)));
      c = mix(c, glint, streak*.7);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.y = 0;
sea.userData.nd = waterNd; sea.receiveShadow = false; scene.add(sea);

// ---------- barcos ----------
// galera: casco afilado en las dos puntas, espolón, ojo pintado en la proa, popa curvada, mástil, vela abombada y remos (proa hacia +x)
const makeShip = (L, Wd, sailMat, hullMat, parent, o = {}) => {
  const g = new THREE.Group(); parent.add(g);
  const sh = new THREE.Shape(); const h0 = -0.8, top = DECK;
  sh.moveTo(-L / 2 + 1.2, h0); sh.lineTo(L / 2 - 1.6, h0); sh.quadraticCurveTo(L / 2, h0 + 0.2, L / 2 + 0.3, top); sh.lineTo(-L / 2 - 0.2, top); sh.quadraticCurveTo(-L / 2, h0 + 0.4, -L / 2 + 1.2, h0);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: Wd, bevelEnabled: false, curveSegments: 10 }); hg.translate(0, 0, -Wd / 2);
  { const pa = hg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), u = Math.abs(x) / (L / 2 + 0.3); const k = Math.max(0.08, Math.sqrt(Math.max(0, 1 - Math.pow(u, 3)))); const y = pa.getY(i), kb = 0.55 + 0.45 * clamp01((y - h0) / (top - h0)); pa.setZ(i, pa.getZ(i) * k * kb); } hg.computeVertexNormals(); }
  add(hg, hullMat, 0, 0, 0, g);
  add(tbox(L - 3.2, 0.08, Wd * 0.86, 1), M.plank, -0.2, top + 0.02, 0, g, { cast: false });                       // cubierta
  for (const s of [-1, 1]) { add(tbox(L - 3.6, 0.16, 0.12, 1), M.beam, -0.2, top + 0.55, s * Wd * 0.43, g);          // borda
    for (let x = -L / 2 + 2.2; x < L / 2 - 2; x += 1.3) add(tbox(0.1, 0.55, 0.1, 1), M.beam, x, top + 0.28, s * Wd * 0.43, g); }
  add(new THREE.TorusGeometry(1.0, 0.13, 6, 12, Math.PI / 2), hullMat, L / 2 - 0.7, top, 0, g);                        // poste de proa
  const ram = add(new THREE.ConeGeometry(0.28, 1.4, 8), M.iron, L / 2 + 0.7, -0.3, 0, g); ram.rotation.z = -Math.PI / 2;   // espolón
  const tail = add(new THREE.TorusGeometry(1.3, 0.16, 6, 14, Math.PI * 0.9), hullMat, -L / 2 + 0.6, top + 0.2, 0, g); tail.rotation.z = Math.PI * 0.55;
  for (const s of [-1, 1]) {                                                                                         // ojo pintado
    const e = add(new THREE.CircleGeometry(0.32, 20), M.white, L / 2 - 1.3, top - 0.5, s * (Wd * 0.2 + 0.06), g, { cast: false }); e.rotation.set(0, s > 0 ? 0 : Math.PI, 0);
    const pu = add(new THREE.CircleGeometry(0.15, 16), M.black, L / 2 - 1.22, top - 0.5, s * (Wd * 0.2 + 0.08), g, { cast: false }); pu.rotation.set(0, s > 0 ? 0 : Math.PI, 0); }
  const mx = o.mastX ?? 0.6;                                                                                           // mástil, verga y vela
  add(new THREE.CylinderGeometry(0.11, 0.14, 7.4, 10), M.wood, mx, top + 3.7, 0, g);
  const yard = add(new THREE.CylinderGeometry(0.07, 0.07, Wd * 1.75, 8), M.wood, mx, top + 6.9, 0, g); yard.rotation.x = Math.PI / 2;
  const sg = new THREE.PlaneGeometry(Wd * 1.6, 3.4, 8, 6); { const pa = sg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) / (Wd * 0.8), y = (pa.getY(i) + 1.7) / 3.4; pa.setZ(i, 0.7 * (1 - x * x) * Math.sin(Math.PI * Math.min(1, y * 0.9 + 0.1))); } sg.computeVertexNormals(); }
  const sail = add(sg, sailMat, mx + 0.15, top + 5.3, 0, g); sail.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) { const ln = add(new THREE.CylinderGeometry(0.02, 0.02, 7.6, 4), M.rope, mx + 2.4, top + 3.6, s * Wd * 0.35, g); ln.rotation.z = 0.33; }
  const oars = [];                                                                                                     // remos
  if (o.oars !== false) for (const s of [-1, 1]) for (let x = -L / 2 + 2.6; x < L / 2 - 2.4; x += 1.0) {
    const r = add(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 5), M.wood, x, top - 0.3, s * (Wd * 0.43 + 1.2), g); r.rotation.x = s * 1.05; oars.push(r); }
  g.userData.oars = oars; g.userData.sail = sail; return g;
};

const ship = makeShip(14, 4.2, M.sailP, M.hull, world);                                                                 // barco pirata
const barrel = (x, z, par, s = 1, y = DECK) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); par.add(g);
  add(new THREE.CylinderGeometry(0.36, 0.36, 0.95, 14), M.beam, 0, 0.475, 0, g); for (const yy of [0.18, 0.77]) add(new THREE.TorusGeometry(0.37, 0.03, 6, 20), M.iron, 0, yy, 0, g).rotation.x = Math.PI / 2; return g; };
barrel(-4.6, -1.2, ship); barrel(-4.0, -1.45, ship, 0.9); barrel(-4.4, -0.55, ship, 0.85); barrel(-3.4, 1.3, ship, 0.9);
add(tbox(0.9, 0.7, 0.8, 1), M.plank, -3.0, DECK + 0.35, 1.3, ship);   // caja
{ const coil = add(new THREE.TorusGeometry(0.3, 0.08, 6, 16), M.rope, 3.0, DECK + 0.1, -1.4, ship); coil.rotation.x = Math.PI / 2; }
const flagTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 170; const g = c.getContext('2d'); g.fillStyle = '#1e1a1c'; g.fillRect(0, 0, 256, 170);
  g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(128, 70, 34, 0, 7); g.fill(); g.fillRect(108, 90, 40, 26); g.fillStyle = '#1e1a1c'; g.beginPath(); g.arc(114, 68, 10, 0, 7); g.arc(142, 68, 10, 0, 7); g.fill();
  g.strokeStyle = '#f4efe2'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, 120); g.lineTo(186, 160); g.moveTo(186, 120); g.lineTo(70, 160); g.stroke(); return c; })();
const flag = add(new THREE.PlaneGeometry(1.5, 1.0), toon({ map: P.tex(flagTex), side: THREE.DoubleSide }), 0.6, DECK + 7.9, 0.75, ship); flag.rotation.y = Math.PI / 2;

const shipR = makeShip(13, 3.8, M.sailR, M.hullR, world, { oars: false }); shipR.position.set(-46, 0, -38);   // barco de César (viaje a Rodas)
barrel(-3.5, 0.8, shipR, 0.9); barrel(-3.0, 1.1, shipR, 0.8);

const galeras = new THREE.Group(); world.add(galeras);                                                                   // galeras romanas de César
const gal = [0, 1, 2].map((i) => { const s = makeShip(15, 4.4, M.sailR, M.hullR, galeras); s.position.set(-i * 18, 0, i * 4); return s; });
for (const s of gal) { const sh = add(new THREE.CircleGeometry(0.5, 20), M.gold, 0.6, DECK + 5.3, 1.05, s, { cast: false }); sh.rotation.y = Math.PI / 2; }

// ---------- la isla (IS) ----------
const IS = [34, 0, -30];
const island = new THREE.Group(); island.position.set(...IS); world.add(island);
{ add(new THREE.CylinderGeometry(18, 24, DECK + 2, 40), M.sand, 0, DECK / 2 - 1, 0, island, { cast: false });
  const top = add(new THREE.CircleGeometry(12, 32), M.grass, -3, DECK + 0.015, -5, island, { cast: false }); top.rotation.x = -Math.PI / 2;
  const r = P.rng(21);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 12 + r() * 11; const k = add(new THREE.DodecahedronGeometry(0.5 + r() * 1.6, 0), M.rock, Math.cos(a) * d, DECK - 0.4 - r() * 1.2, Math.sin(a) * d, island); k.scale.y = 0.6 + r() * 0.5; k.rotation.y = r() * 3; }
  for (let i = 0; i < 9; i++) { const k = add(new THREE.DodecahedronGeometry(3 + r() * 3, 0), M.rock, -14 + i * 3.6, DECK + 1 + r() * 2, -15 - r() * 3, island); k.scale.y = 1.2 + r(); } }
const pine = (x, z, h = 6, par = island) => { const g = new THREE.Group(); g.position.set(x, DECK, z); par.add(g); const t = add(new THREE.CylinderGeometry(0.2, 0.3, h, 6), M.trunk, 0, h / 2, 0, g); t.rotation.z = 0.12; const c = add(new THREE.SphereGeometry(1, 12, 8), M.pine, 0.5, h + 0.3, 0, g); c.scale.set(3.0, 1.0, 3.0); return g; };
const cypress = (x, z, h = 7, par = island) => { const g = new THREE.Group(); g.position.set(x, DECK, z); par.add(g); add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, 0, 0.5, 0, g); const c = add(new THREE.SphereGeometry(1, 10, 10), M.cypress, 0, 0.9 + h / 2, 0, g); c.scale.set(0.9, h / 2, 0.9); return g; };
pine(-6, -8, 6.5); pine(5, -11, 5.5); cypress(-10, -4, 7); cypress(8, -6, 6.5); cypress(-2, -13, 8); pine(11, 2, 5);
for (const [x, z] of [[-8, 3], [6, -2], [-4, -6], [9, -9]]) add(new THREE.SphereGeometry(0.8, 10, 8), M.bush, x, DECK + 0.25, z, island).scale.y = 0.7;
{ const t = add(new THREE.ConeGeometry(2.2, 2.6, 4, 1, true), M.tent, -5, DECK + 1.3, -3.5, island); t.rotation.y = Math.PI / 4; add(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), M.wood, -5, DECK + 1.5, -3.5, island); }
// hoguera (troncos + brasas; la llama es un efecto 2D en story.js)
const FIRE = [IS[0] + 1.2, DECK, IS[2] + 1.0];
for (let i = 0; i < 4; i++) { const l = add(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 6), M.log, 1.2, DECK + 0.08, 1.0, island); l.rotation.set(Math.PI / 2, i * Math.PI / 4, 0.25); }
for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(new THREE.DodecahedronGeometry(0.16, 0), M.rock, 1.2 + Math.cos(a) * 0.6, DECK + 0.08, 1.0 + Math.sin(a) * 0.6, island); }
const embers = add(new THREE.CircleGeometry(0.35, 16), M.ember, 1.2, DECK + 0.04, 1.0, island, { cast: false }); embers.rotation.x = -Math.PI / 2; embers.userData.ndSkip = true;
{ const fl = new THREE.PointLight('#ffa64a', 0, 14, 1.4); fl.position.set(1.2, DECK + 1.0, 1.0); island.add(fl); plights.push(fl); }
// cofre con la plata del rescate (W.plata: 0 = cerrado, 1 = abierto y lleno, 2 = repartida en montones)
const chest = new THREE.Group(); chest.position.set(4.2, DECK, -1.2); island.add(chest);
add(tbox(1.1, 0.6, 0.7, 1), M.plank, 0, 0.3, 0, chest);
const lid = new THREE.Group(); lid.position.set(0, 0.6, -0.35); chest.add(lid); add(tbox(1.12, 0.14, 0.72, 1), M.plank, 0, 0.07, 0.36, lid);
for (const x of [-0.5, 0.5]) add(tbox(0.06, 0.62, 0.74, 1), M.iron, x, 0.31, 0, chest);
const silverIn = add(new THREE.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.silver, 0, 0.55, 0, chest); silverIn.scale.set(1, 0.4, 0.62);
const piles = []; { const r = P.rng(8); for (let i = 0; i < 5; i++) { const pg = new THREE.Group(); pg.position.set(2.4 + (i % 3) * 0.9 - 0.9, DECK, 0.2 + Math.floor(i / 3) * 1.0); island.add(pg);
  for (let k = 0; k < 7; k++) { const c = add(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 12), M.silver, (r() - 0.5) * 0.3, 0.03 + k * 0.045, (r() - 0.5) * 0.3, pg); c.rotation.z = (r() - 0.5) * 0.3; } piles.push(pg); } }
// barquita de los amigos (se aleja a buscar el dinero y vuelve con el rescate)
const boat = new THREE.Group(); world.add(boat);
{ const bg = new THREE.Shape(); bg.moveTo(-1.6, 0); bg.quadraticCurveTo(0, -0.7, 1.8, 0.1); bg.lineTo(1.9, 0.55); bg.lineTo(-1.8, 0.55); bg.lineTo(-1.6, 0);
  const g = new THREE.ExtrudeGeometry(bg, { depth: 1.2, bevelEnabled: false }); g.translate(0, 0, -0.6); { const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const u = Math.abs(pa.getX(i)) / 1.9; pa.setZ(i, pa.getZ(i) * Math.max(0.15, Math.sqrt(Math.max(0, 1 - u * u * u)))); } g.computeVertexNormals(); }
  add(g, M.hullR, 0, 0, 0, boat); add(tbox(2.6, 0.06, 0.9, 1), M.plank, 0, 0.35, 0, boat, { cast: false });
  for (const s of [-1, 1]) { const o_ = add(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 5), M.wood, 0.2, 0.3, s * 0.95, boat); o_.rotation.x = s * 1.1; } }
const bags = new THREE.Group(); boat.add(bags); for (let i = 0; i < 4; i++) { const b = add(new THREE.SphereGeometry(0.22, 10, 8), M.rope, -0.8 + i * 0.35, 0.55, (i % 2) * 0.2 - 0.1, bags); b.scale.y = 1.2; }

// ---------- el puerto de Mileto (MI) ----------
const MI = [-130, 0, 40];
const port = new THREE.Group(); port.position.set(...MI); world.add(port);
add(tbox(60, DECK + 2, 22, 3), M.quay, 0, DECK / 2 - 1, -11, port);                                                  // muelle: borde en z = 0
for (let x = -26; x <= 26; x += 6.5) add(new THREE.CylinderGeometry(0.22, 0.26, 0.6, 10), M.stone, x, DECK + 0.3, -0.6, port);
const house = (x, z, w, d, h, rot, mat, par) => { const g = new THREE.Group(); g.position.set(x, DECK, z); g.rotation.y = rot; par.add(g);
  add(tbox(w, h, d, 2), mat, 0, h / 2, 0, g);
  const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.4, 1.4, 4), M.roof, 0, h + 0.7, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
  add(box(0.9, 1.8, 0.1), M.door, 0, 0.9, d / 2 + 0.03, g, { cast: false });
  for (const s of [-1, 1]) add(box(0.6, 0.7, 0.1), M.window, s * w * 0.3, h * 0.62, d / 2 + 0.03, g, { cast: false }); return g; };
{ const r = P.rng(33); for (let i = 0; i < 9; i++) house(-26 + i * 6.2 + r() * 1.5, -9 - r() * 3, 4.5 + r() * 1.5, 4, 3.4 + r() * 2.5, (r() - 0.5) * 0.15, i % 2 ? M.plaster2 : M.plaster, port);
  for (let i = 0; i < 7; i++) house(-22 + i * 7.5, -17 - r() * 2, 5, 4, 5 + r() * 3, 0, i % 2 ? M.plaster : M.plaster2, port); }
{ const tg = new THREE.Group(); tg.position.set(6, DECK, -6.5); port.add(tg);                                          // templo
  add(tbox(9, 0.6, 5, 1), M.marble, 0, 0.3, 0, tg);
  for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.28, 0.32, 4.2, 12), M.marble, -3.75 + i * 1.5, 2.7, 2.0, tg);
  add(tbox(9.2, 0.6, 5.2, 1), M.marble, 0, 5.1, 0, tg);
  const ped = new THREE.Shape(); ped.moveTo(-4.7, 0); ped.lineTo(4.7, 0); ped.lineTo(0, 1.6); ped.lineTo(-4.7, 0);
  add(new THREE.ExtrudeGeometry(ped, { depth: 5.2, bevelEnabled: false }), M.marble, 0, 5.4, -2.6, tg);
  add(tbox(8, 4, 3, 2), M.plaster, 0, 2.6, -0.8, tg); }
for (const x of [-18, -5, 14, 22]) cypress(x, -14, 7, port);
for (const [x, z] of [[-20, 5], [18, 6]]) { const b = boat.clone(); b.position.set(MI[0] + x, 0, MI[2] + z); b.rotation.y = 0.3; world.add(b); }

// ---------- lejos: islas en el horizonte y montañas ----------
{ const r = P.rng(77);
  for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 260 + r() * 300; const h = add(new THREE.SphereGeometry(30 + r() * 40, 16, 8), M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.35 + r() * 0.3; }
  for (let i = 0; i < 8; i++) { const a = r() * Math.PI * 2, d = 700 + r() * 200, hh = 90 + r() * 90; add(new THREE.ConeGeometry(100 + r() * 60, hh, 7), M.mount, Math.cos(a) * d, hh / 2 - 8, Math.sin(a) * d, world, { cast: false }); } }

const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 110 + r() * 150, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- lo que cambia en cada fotograma (W viene de worldAt() de story.js) ----------
const GAL_POS = { puerto: [MI[0] + 2, MI[2] + 7.5, 0], mar: [-20, 30, -0.55], isla: [IS[0] - 4, IS[2] + 30, -1.2] };
function worldState(W, f) {
  seaU.t.value = f / 30;
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  sky.visible = W.sky !== false;
  ship.rotation.x = 0.012 * Math.sin(f * 0.05); ship.position.y = 0.05 * Math.sin(f * 0.07);
  for (const o of ship.userData.oars) o.rotation.z = 0.15 * Math.sin(f * (W.remar ? 0.25 : 0.03));
  shipR.position.x = -46 + (W.viaje || 0) * 6;
  galeras.visible = !!W.galeras;
  if (W.galeras) { const p = GAL_POS[W.galeras], a = W.avance || 0; galeras.position.set(p[0] + a * 12 * Math.cos(p[2]), 0.04 * Math.sin(f * 0.06), p[1] - a * 12 * Math.sin(p[2])); galeras.rotation.y = p[2];
    for (const s of gal) for (const o of s.userData.oars) o.rotation.z = 0.35 * Math.sin(f * 0.3); }
  boat.visible = W.barca !== undefined;
  if (W.barca !== undefined) { const k = W.barca; boat.position.set(IS[0] - 6 - k * 16, 0.05 * Math.sin(f * 0.1), IS[2] + 19 + k * 9); boat.rotation.y = -0.55; bags.visible = !!W.bolsas; }
  const pl = W.plata || 0; lid.rotation.x = pl >= 1 ? -1.9 : 0; silverIn.visible = pl === 1; for (const p_ of piles) p_.visible = pl >= 2;
}
function worldLight(L, f) {
  for (const l of plights) { l.color.set(L.lampC || '#ffa64a'); l.intensity = (L.lampI ?? 0) * (0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37)); }
  seaU.deep.value.set(L.seaDeep || '#1f6a8f'); seaU.shal.value.set(L.seaShal || '#4fa6c4'); seaU.glint.value.set(L.glint || '#eaf7ff');
  embers.material.color.set(L.lampI ? '#ffb040' : '#6a3a24');
}

FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
// GESTOS AL HABLAR: cada cara tiene su boca entreabierta (~1) y abierta (~2) para seguir la voz (gestos.js)
for (const k of Object.keys(FACE)) {
  const alegre = /grin|laugh|relief/.test(k);
  FACE[k + "~1"] = { ...FACE[k], mouth: alegre ? "grin" : "o" };
  FACE[k + "~2"] = { ...FACE[k], mouth: alegre ? "laugh" : "O" };
}
// expresiones extra para gesticular: cejas arriba (pregunta / sorpresa contenida)
FACE.cejas = { eye: ["lid", "lid"], brow: [-6, -5], mouth: "dash" };
FACE.hold = { eye: ["squeeze", "squeeze"], brow: [-2, 2], mouth: "dash" };
for (const k of ["cejas"]) { FACE[k + "~1"] = { ...FACE[k], mouth: "o" }; FACE[k + "~2"] = { ...FACE[k], mouth: "O" }; }

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";

export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // TRAJE (ensayo del profesor): mismo cuerpo y cara; traje, camisa, corbata y gafas
  profesor: { tunic: "#2e3444", skin: SKIN, hair: "#3b2a20", suit: true, pants: "#1f2330", shoes: "#151217", shirt: "#ffffff", tie: "#e0a92e", glasses: "#e0a92e", moustache: "#3b2a20", rico: true },
  // REPARTO DE EJEMPLO (solo para la plaza de ejemplo). Cada vídeo hace SU reparto a medida: mismo cuerpo y cara,
  // solo cambia la ropa. Opciones de ropa disponibles (técnica, no reparto):
  //   sleeve: manga de color propio · pants/shoes: pantalón y zapatos · tshirt: camiseta · chambray: camisa con bolsillos ·
  //   leather: chaquetón · cap: gorra (color) · officer / dixie / sidecap: gorros de uniforme · dress: vestido ·
  //   suit + shirt + tie (+ glasses, rico): traje · freckles, moustache, beard, stout.
  // Los uniformes del submarino (marineros, oficial, alemán) están SOLO como consulta en dibujos/ejemplos/submarino/web/roman.js.
  // REPARTO DE «César y los piratas»
  cesar: { tunic: "#f3ecdc", sleeve: "#e6dcc6", skin: "#f5c9a0", hair: "#2b211c", toga: "#a8322e", shoes: "#6a4428" },
  cesarRico: { tunic: "#f3ecdc", sleeve: "#e6dcc6", skin: "#f5c9a0", hair: "#2b211c", toga: "#6b3c8f", cape: "#8f2228", shoes: "#6a4428" },
  capitan: { tunic: "#2f3a52", sleeve: "#27304a", skin: "#c99067", bandana: "#b8282b", beard: "#2b211c", earring: "#e8c45a", stout: true, pants: "#5a4030", shoes: "#2a2224" },
  pirataA: { tunic: "#e9e2d0", sleeve: "#c84a3a", skin: "#e0a878", bandana: "#2f6f8f", moustache: "#3a2a20", earring: "#e8c45a", pants: "#3f4a5e", shoes: "#2a2224" },
  pirataB: { tunic: "#6a8a3a", sleeve: "#5a7a30", skin: "#f0c8a0", bandana: "#d9a441", dots: "#8a3020", hair: "#7a3a1e", freckles: true, pants: "#4a3a2a", shoes: "#2a2224" },
  pirataC: { tunic: "#8a4a6a", sleeve: "#7a3e5c", skin: "#b07850", bandana: "#3a3a44", beard: "#5a4a3a", stout: true, pants: "#2f3440", shoes: "#2a2224" },
  amigo: { tunic: "#4f7fb8", sleeve: "#4570a6", skin: "#f5c9a0", hair: "#5a3b2a", shoes: "#6a4428" },
  vecino: { tunic: "#c9693c", sleeve: "#b85e34", skin: SKIN, hair: "#5a3b2a", pants: "#3c4a6e", shoes: "#2a2224" },
  chico: { tunic: "#f1f1ec", sleeve: "#e2e2dc", skin: "#f5c9a0", hair: "#c4562c", pants: "#4a6a8a", shoes: "#2a2224", tshirt: true, freckles: true },
  jefe: { tunic: "#3f6a6f", sleeve: "#36605f", skin: "#ecd0b6", hair: "#6a6a6a", pants: "#2f3440", shoes: "#2a2224", cap: "#5b4a8a", moustache: "#8a8a8a", stout: true },
  abuela: { tunic: "#6f5a8a", sleeve: "#5f4c78", skin: "#f3d6bb", hair: "#e8e4dc", dress: "#8a6aa0", shoes: "#3a2a24" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** gorros (del submarino): «dixie» = gorro blanco redondo, «officer» = gorra de plato con insignia, «sidecap» = gorro de barco del color dado */
const sailorHat = (p, O, H, cx, hc, light, ow, thick, u, seed) => {
  const crown = hc - H.b, tiltX = (seed % 2 ? 1 : -1) * 6 * u;
  if (O.dixie) {
    const dome = ellPts(cx + tiltX, crown + 0.2 * H.b, 0.68 * H.a, 0.56 * H.b, 180, 360, 0, 30);
    dome.push([cx + tiltX + 0.68 * H.a, crown + 0.24 * H.b], [cx + tiltX - 0.68 * H.a, crown + 0.24 * H.b]);
    p.shadedFill(dome, "#fbfbf8", "#c9cdd6", light, 0.6 * H.a, 0.35); p.inkRing(dome, ow * 0.85, thick);
    const brim = [[cx + tiltX - 0.86 * H.a, crown + 0.06 * H.b], [cx + tiltX + 0.86 * H.a, crown + 0.0 * H.b], [cx + tiltX + 0.8 * H.a, crown + 0.3 * H.b], [cx + tiltX, crown + 0.36 * H.b], [cx + tiltX - 0.8 * H.a, crown + 0.34 * H.b]];
    p.shadedFill(brim, "#f4f4f0", "#b9bfca", light, 0.8 * H.a, 0.3); p.inkRing(brim, ow * 0.85, thick);
    p.stroke([[cx + tiltX - 0.7 * H.a, crown + 0.2 * H.b], [cx + tiltX + 0.7 * H.a, crown + 0.15 * H.b]], 1.3 * u, "#c9cdd6");
  } else if (O.officer) {
    const top = [[cx - 1.05 * H.a, crown + 0.12 * H.b], [cx - 0.9 * H.a, crown - 0.2 * H.b], [cx + 0.9 * H.a, crown - 0.22 * H.b], [cx + 1.05 * H.a, crown + 0.1 * H.b], [cx + 0.75 * H.a, crown + 0.36 * H.b], [cx - 0.75 * H.a, crown + 0.36 * H.b]];
    p.shadedFill(top, "#c9b27e", "#8f7a50", light, H.a, 0.35); p.inkRing(top, ow * 0.85, thick);
    p.band([[cx - 0.76 * H.a, crown + 0.32 * H.b], [cx + 0.76 * H.a, crown + 0.32 * H.b]], "#3a2a1e", 9 * u, 1.6 * u);
    p.ell(cx, crown + 0.44 * H.b, 0.62 * H.a, 0.12 * H.b, "#1c1a1c", 2 * u, 0, 180);
    p.ell(cx, crown + 0.1 * H.b, 10 * u, 8 * u, "#e8c45a", 1.8 * u); p.dot(cx, crown + 0.1 * H.b, 3 * u, "#f8f0c8");
  } else if (O.bandana) { // PAÑUELO PIRATA (César y los piratas): tela ceñida a la cabeza, lunares y nudo con dos puntas
    const c = O.bandana, d = mul(c, [0.62, 0.6, 0.66]), y0 = crown + 0.42 * H.b;
    const cloth = ellPts(cx, y0, 1.06 * H.a, 0.98 * H.b, 180, 360, 0, 36); cloth.push([cx + 1.04 * H.a, y0 + 0.06 * H.b], [cx, y0 + 0.12 * H.b], [cx - 1.04 * H.a, y0 + 0.06 * H.b]);
    p.shadedFill(cloth, c, d, light, H.a, 0.35);
    p.clip(cloth, () => { for (let i = 0; i < 9; i++) p.dot(cx + (-0.8 + (i % 5) * 0.4 + (i > 4 ? 0.2 : 0)) * H.a, crown + (i > 4 ? 0.12 : 0.3) * H.b, 5 * u, O.dots || "#f4ecd6"); });
    p.inkRing(cloth, ow * 0.85, thick);
    const kx = cx + 1.0 * H.a, ky = y0 - 0.02 * H.b;
    for (const [dx, dy] of [[0.34, 0.42], [0.18, 0.6]]) { const t = [[kx - 4 * u, ky - 6 * u], [kx + dx * H.a, ky + dy * H.b], [kx + (dx - 0.1) * H.a, ky + (dy + 0.06) * H.b], [kx - 8 * u, ky + 6 * u]];
      p.shadedFill(t, c, d, light, 0.4 * H.a, 0.35); p.inkRing(t, ow * 0.7, thick); }
    p.ell(kx, ky, 9 * u, 8 * u, c, 1.8 * u);
  } else if (O.sidecap) {
    const c = O.sidecap, pts = [[cx - 0.85 * H.a, crown + 0.3 * H.b], [cx - 0.55 * H.a, crown - 0.12 * H.b], [cx + 0.6 * H.a, crown - 0.2 * H.b], [cx + 0.9 * H.a, crown + 0.26 * H.b]];
    p.shadedFill(pts, c, mul(c, [0.6, 0.6, 0.7]), light, H.a, 0.35); p.inkRing(pts, ow * 0.85, thick);
    p.stroke([[cx - 0.8 * H.a, crown + 0.18 * H.b], [cx + 0.85 * H.a, crown + 0.14 * H.b]], 1.5 * u, mul(c, [1.4, 1.4, 1.4]));
    p.dot(cx - 0.05 * H.a, crown + 0.04 * H.b, 4 * u, "#d9c27a");
  }
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = O.pants ?? mix(O.tunic, INK, 0.62), armCol = O.sleeve ?? (O.suit ? mix(O.tunic, INK, 0.25) : mix(O.tunic, INK, 0.5));
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.shoes ?? (O.helmet ? LEATHER : "#5a3b2a");
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      // gestos al hablar: brazo abierto con la palma hacia fuera, y golpe de mano (mano delante, a la altura del pecho)
      case "open": return { pts: [s, [X(26), s[1] + 0.22 * HH], [X(46), s[1] + 0.08 * HH]], front: false };
      case "shh": return { pts: [s, [X(10), s[1] + 0.28 * HH], [cx + side * 4 * u, hc + 0.52 * H.b]], front: "face", fingerUp: true };
      case "hold": return { pts: [s, [X(26), s[1] + 0.1 * HH], [X(20), s[1] - 0.24 * HH]], front: false, holds: true };
      case "mouth": return { pts: [s, [X(10), s[1] + 0.28 * HH], [cx + side * 8 * u, hc + 0.6 * H.b]], front: "face", mitt: true };
      case "cheer": return { pts: [s, [X(22), s[1] - 0.28 * HH], [X(30), s[1] - 0.8 * HH]], front: false };
      case "beat": return { pts: [s, [X(14), s[1] + 0.36 * HH], [tcx + side * 0.2 * T.a, s[1] + 0.3 * HH]], front: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  // transición viva entre poses (gestos.js): de la pose anterior a la nueva con impulso (sobrepasa un poco y asienta)
  const mezcla = (side, pose, prev, t) => {
    const b = arm(side, pose); if (!prev || prev === pose || t >= 1) return b;
    const a = arm(side, prev), c1 = 1.70158, c3 = c1 + 1, e = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    return { ...b, pts: b.pts.map((pt, i) => [a.pts[i][0] + (pt[0] - a.pts[i][0]) * e, a.pts[i][1] + (pt[1] - a.pts[i][1]) * e]), finger: t > 0.6 && b.finger, thumb: t > 0.6 && b.thumb };
  };
  const arms = [mezcla(-1, L, opts.Lp, opts.Lt ?? 1), mezcla(1, R, opts.Rp, opts.Rt ?? 1)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (O.rico) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy) || 1; p.dot(hx - dx / l * 7 * u, hy - dy / l * 7 * u, 3 * u, "#f7f4ec"); p.dot(hx - dx / l * 7 * u, hy - dy / l * 7 * u, 1.6 * u, "#d9a845"); }
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.mitt) p.ell(hx, hy - 2 * u, 15 * u, 11 * u, skin, 3 * u); // mano entera tapando la boca
    if (a.fingerUp) p.stroke([[hx, hy], [hx, hy - 16 * u]], 3 * u);
    if (a.holds && opts.match !== undefined) { // la cerilla: palo, cabeza y llama (match 1 = llama grande, 0 = apagada con humo)
      p.stroke([[hx, hy], [hx + Math.sign(hx - cx || 1) * 4 * u, hy - 24 * u]], 2.6 * u + 3, INK); p.stroke([[hx, hy], [hx + Math.sign(hx - cx || 1) * 4 * u, hy - 24 * u]], 2.6 * u, "#e9d6a8");
      const fx_ = hx + Math.sign(hx - cx || 1) * 4 * u, fy_ = hy - 26 * u, m = opts.match;
      p.ell(fx_, fy_, 3.4 * u, 3.4 * u, m > 0 ? "#3a2420" : "#2a2420", 1.2 * u);
      if (m > 0.02) { const k = m; p.poly([[fx_ - 10 * k * u, fy_ - 2 * u], [fx_, fy_ - 44 * k * u], [fx_ + 10 * k * u, fy_ - 2 * u], [fx_, fy_ + 5 * k * u]], "#ffb12e", 1.6 * u); p.poly([[fx_ - 3.5 * k * u, fy_ - 1 * u], [fx_, fy_ - 16 * k * u], [fx_ + 3.5 * k * u, fy_ - 1 * u], [fx_, fy_ + 2 * u]], "#fff3b0", 0); }
      else if (m < 0) { const k = -m, g = p.g; g.save(); g.globalAlpha = 0.85 * (1 - Math.max(0, k - 0.6) / 0.4);
        const pts = []; for (let i = 0; i < 14; i++) pts.push([fx_ + Math.sin(i * 0.9 + k * 6) * (4 + i * 0.9) * u, fy_ - 4 * u - i * 5 * u * (0.4 + k)]); p.stroke(pts, 4 * u, "#c9c4bd"); g.restore(); }
    }
    if (a.holds && opts.scroll) { // PERGAMINO (César lee sus poemas): hoja abierta con dos rollos y renglones
      const sd = Math.sign(hx - cx || 1), x0 = hx - sd * 4 * u, y0 = hy - 40 * u, w = 46 * u, h = 58 * u, xL = sd > 0 ? x0 - w : x0;
      p.poly(rrect(xL, y0, xL + w, y0 + h, 2 * u), "#f1e4c0", 2 * u);
      for (let k = 1; k <= 4; k++) p.stroke([[xL + 7 * u, y0 + k * 11 * u], [xL + w - (k % 2 ? 9 : 15) * u, y0 + k * 11 * u]], 1.6 * u, "#8a6a48");
      for (const yy of [y0, y0 + h]) p.poly(rrect(xL - 4 * u, yy - 4 * u, xL + w + 4 * u, yy + 4 * u, 4 * u), "#d9c08a", 2 * u);
    }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const hem = O.suit || O.pants ? 0.1 : 0.3, ancho = O.suit || O.pants ? 0.84 : 1.0; // la chaqueta acaba en la cadera (no es una falda)
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + ancho * T.a, torsoBot + hem * HH], [tcx - ancho * T.a, torsoBot + hem * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else if (O.suit) {
      // camisa en V, corbata, solapas y botones de la chaqueta
      const vTop = chin - 0.05 * HH, vBot = chin + 0.42 * HH;
      p.poly([[tcx - 0.36 * T.a, vTop], [tcx + 0.36 * T.a, vTop], [tcx, vBot]], O.shirt, 1.4 * u);
      p.poly([[tcx - 5 * u, chin + 0.02 * HH], [tcx + 5 * u, chin + 0.02 * HH], [tcx + 3 * u, chin + 0.08 * HH], [tcx - 3 * u, chin + 0.08 * HH]], O.tie, 1.2 * u);
      p.poly([[tcx - 3 * u, chin + 0.08 * HH], [tcx + 3 * u, chin + 0.08 * HH], [tcx + 5 * u, vBot - 0.06 * HH], [tcx, vBot + 0.02 * HH], [tcx - 5 * u, vBot - 0.06 * HH]], O.tie, 1.2 * u);
      for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.36 * T.a, vTop], [tcx + sd * 0.5 * T.a, chin + 0.12 * HH], [tcx + sd * 0.16 * T.a, chin + 0.28 * HH], [tcx + sd * 2 * u, vBot]], mul(O.tunic, [0.85, 0.85, 0.9]), 1.6 * u);
      for (const k of [0, 1]) p.dot(tcx, vBot + (0.1 + k * 0.16) * HH, 2.6 * u, "#c9b27a");
      if (O.rico) { // pañuelo de bolsillo dorado, alfiler de corbata y cadena de reloj de oro
        p.poly([[tcx - 0.62 * T.a, chin + 0.3 * HH], [tcx - 0.42 * T.a, chin + 0.24 * HH], [tcx - 0.46 * T.a, chin + 0.34 * HH], [tcx - 0.36 * T.a, chin + 0.3 * HH], [tcx - 0.38 * T.a, chin + 0.38 * HH], [tcx - 0.66 * T.a, chin + 0.4 * HH]], "#d9a845", 1.4 * u);
        p.stroke([[tcx - 0.66 * T.a, chin + 0.4 * HH], [tcx - 0.36 * T.a, chin + 0.38 * HH]], 1.6 * u, INK);
        p.stroke([[tcx - 6 * u, chin + 0.26 * HH], [tcx + 6 * u, chin + 0.26 * HH]], 2.2 * u, "#f2d27a");
        p.stroke(curve([tcx + 4 * u, vBot + 0.24 * HH], [tcx + 0.35 * T.a, vBot + 0.36 * HH], [tcx + 0.7 * T.a, vBot + 0.22 * HH]), 2 * u, "#e6c068");
        p.dot(tcx + 0.72 * T.a, vBot + 0.2 * HH, 3 * u, "#f2d27a");
      }
    } else if (O.chambray || O.tshirt || O.leather) {
      // camisa de faena (bolsillos y botones), camiseta blanca de cuello redondo o chaquetón de cuero alemán
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.officer ? "#5a4228" : "#2a2622", 0.05 * HH, 1.2 * u);
      p.dot(tcx, torsoBot - 0.24 * HH, 3 * u, "#d9c27a");
      if (O.chambray) {
        for (const sd of [-1, 1]) { p.poly(rrect(tcx + sd * 0.48 * T.a - 13 * u, chin + 0.18 * HH, tcx + sd * 0.48 * T.a + 13 * u, chin + 0.36 * HH, 3 * u), mul(O.tunic, [0.92, 0.94, 0.97]), 1.4 * u); p.stroke([[tcx + sd * 0.48 * T.a - 13 * u, chin + 0.22 * HH], [tcx + sd * 0.48 * T.a + 13 * u, chin + 0.22 * HH]], 1.2 * u); }
        p.stroke([[tcx, chin + 0.04 * HH], [tcx, torsoBot - 0.26 * HH]], 1.4 * u, mul(O.tunic, [0.7, 0.74, 0.8]));
        for (let k = 0; k < 3; k++) p.dot(tcx + 3 * u, chin + (0.12 + k * 0.17) * HH, 2.2 * u, "#f4f1ea");
        for (const sd of [-1, 1]) p.poly([[tcx, chin - 0.02 * HH], [tcx + sd * 0.42 * T.a, chin - 0.06 * HH], [tcx + sd * 0.3 * T.a, chin + 0.1 * HH]], mul(O.tunic, [1.05, 1.05, 1.05]), 1.4 * u);
        if (O.officer) for (const sd of [-1, 1]) p.poly(rrect(tcx + sd * 0.62 * T.a - 6 * u, chin + 0.02 * HH, tcx + sd * 0.62 * T.a + 6 * u, chin + 0.08 * HH, 1.5 * u), "#e8c45a", 1 * u);
      } else if (O.tshirt) {
        p.stroke(ellPts(tcx, chin - 0.02 * HH, 0.3 * T.a, 0.08 * HH, 0, 180, 0, 16), 2 * u);
      } else {
        for (const sd of [-1, 1]) p.poly([[tcx, chin - 0.02 * HH], [tcx + sd * 0.55 * T.a, chin - 0.08 * HH], [tcx + sd * 0.4 * T.a, chin + 0.2 * HH]], mul(O.tunic, [0.85, 0.85, 0.85]), 1.4 * u);
        p.stroke([[tcx + 2 * u, chin + 0.1 * HH], [tcx + 2 * u, torsoBot - 0.26 * HH]], 1.6 * u);
        for (let k = 0; k < 3; k++) p.dot(tcx + 9 * u, chin + (0.16 + k * 0.16) * HH, 2.4 * u, "#3a3020");
      }
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front === true) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.dixie || O.officer || O.sidecap || O.bandana) {
    if (O.hair) for (const sd of [-1, 1]) { const pts = [[cx + sd * 0.98 * H.a, hc - 0.55 * H.b], [cx + sd * 0.7 * H.a, hc - 0.62 * H.b], [cx + sd * 0.84 * H.a, hc - 0.05 * H.b], [cx + sd * 1.0 * H.a, hc - 0.2 * H.b]]; p.poly(pts, O.hair, 2 * u); }
    sailorHat(p, O, H, cx, hc, light, ow, thick, u, seed);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (opts.puff) for (const sd of [-1, 1]) p.ell(cx + 7 * u * facing + sd * 0.48 * H.a, hc + 0.42 * H.b, 0.24 * H.a, 0.2 * H.b, "#f4a08a", 2 * u); // mejillas hinchadas: aguanta la respiración
  if (O.earring) { p.ell(cx - 1.0 * H.a, hc + 0.5 * H.b, 8 * u, 10 * u, O.earring, 2 * u); p.ell(cx - 1.0 * H.a, hc + 0.5 * H.b, 4 * u, 5.5 * u, skin, 1.2 * u); } // aro de oro
  if (O.freckles) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) p.dot(cx + 7 * u * facing + sd * (20 + k * 4) * u, hc + (10 + (k % 2) * 4) * u, 1.6 * u, "#c4703c");
  if (opts.sweat) for (let k = 0; k < opts.sweat; k++) { // gotas de sudor
    const sd = k % 2 ? 1 : -1, x = cx + sd * (0.72 + 0.1 * (k % 3)) * H.a, y = hc - (0.45 - 0.25 * k) * H.b + ((opts.sweatT || 0) * 30 * u + k * 9 * u) % (40 * u);
    p.poly([[x, y - 12 * u], [x + 6 * u, y + 2 * u], [x, y + 8 * u], [x - 6 * u, y + 2 * u]], "#bfe6ff", 1.6 * u); p.dot(x - 2 * u, y + 1 * u, 1.6 * u, "#ffffff");
  }
  if (O.glasses) { // gafas redondas de profesor
    const gx = cx + 7 * u * facing;
    const gcol = typeof O.glasses === 'string' ? O.glasses : INK;
    for (const sd of [-1, 1]) { p.stroke(ellPts(gx + sd * 13 * u, hc, 10.5 * u, 9.5 * u, 0, 360, 0, 28), 3.4 * u, INK); p.stroke(ellPts(gx + sd * 13 * u, hc, 10.5 * u, 9.5 * u, 0, 360, 0, 28), 1.8 * u, gcol); }
    p.stroke([[gx - 3 * u, hc - 2 * u], [gx + 3 * u, hc - 2 * u]], 2.4 * u, INK);
    for (const sd of [-1, 1]) p.stroke([[gx + sd * 23 * u, hc - 2 * u], [gx + sd * (H.a - 2 * u), hc - 5 * u]], 2.4 * u, INK);
  }
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  for (const a of arms) if (a.front === "face") drawArm(a); // manos sobre la cara (silencio, tapar la boca): por encima de la cabeza
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

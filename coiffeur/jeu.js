/* Le Salon de Coiffure.
   Chaque cheveu est une vraie petite mèche (une chaîne de points) qui bouge avec la gravité : on peut la couper, la raser,
   la peigner, la laver, la sécher, la boucler, la colorier… et la faire repousser avec le spray magique. */
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); };
var lire = function(k, d){ try{ var v = localStorage.getItem(k); return v === null ? d : v; }catch(e){ return d; } };
var ecrire = function(k, v){ try{ localStorage.setItem(k, v); return true; }catch(e){ return false; } };
var aleaS = function(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ================= les dimensions du monde (en « pixels du monde ») ================= */
var RH = 118;           // le rayon du crâne
var SL = 7;             // la longueur d'un petit bout de cheveu
var MAXSEG = 52;        // la longueur maximum d'un cheveu (en bouts)
var MAXP = MAXSEG + 1;
var SOL = 430;          // le sol
var MONDE = { x0: -330, x1: 330, y0: -300, y1: 440 };
var epaule = function(x){ return 196 + 0.00105 * x * x; };   // le dessus des épaules (la cape)

/* ================= les clients ================= */
var CLIENTS = [
  { id: "lea", nom: "Léa", desc: "Cheveux longs et frange", peau: "#F6D3B8", yeux: "#4E8A3A", cheveux: "#7A4A2A", sourcils: "#5A3418", type: "long", frange: true, taches: true, fille: true, cape: "#FF8FC0" },
  { id: "zoe", nom: "Zoé", desc: "Plein de boucles", peau: "#FBE0CC", yeux: "#3D7BD9", cheveux: "#D9622B", sourcils: "#A8481E", type: "boucles", fille: true, cape: "#7FD3FF" },
  { id: "ines", nom: "Inès", desc: "Cheveux afro", peau: "#7A4B2E", yeux: "#3B2416", cheveux: "#21160F", sourcils: "#1A100A", type: "afro", fille: true, cape: "#FFD23F" },
  { id: "nina", nom: "Nina", desc: "Deux couettes", peau: "#FFE3D3", yeux: "#7A5A3A", cheveux: "#F2D36B", sourcils: "#C9A040", type: "couettes", fille: true, cape: "#B7A2FF", taches: true },
  { id: "yasmin", nom: "Yasmin", desc: "Cheveux très très longs", peau: "#C98E62", yeux: "#3B2416", cheveux: "#17111A", sourcils: "#17111A", type: "treslong", fille: true, cape: "#7FE0C8" },
  { id: "mamie", nom: "Mamie Rose", desc: "Petites boucles grises", peau: "#F3D2C0", yeux: "#6A7FA8", cheveux: "#D9D9E3", sourcils: "#B8B8C6", type: "mamie", lunettes: true, rides: true, fille: true, cape: "#FFB3D1" },
  { id: "tom", nom: "Tom", desc: "Tout ébouriffé", peau: "#F8D9C2", yeux: "#3D7BD9", cheveux: "#E8C25A", sourcils: "#B8902E", type: "ebouriffe", cape: "#7FD3FF" },
  { id: "karim", nom: "Karim", desc: "Cheveux courts et barbe", peau: "#B07850", yeux: "#3B2416", cheveux: "#1E1612", sourcils: "#1E1612", type: "homme", barbe: "pleine", cape: "#3FCF6A" },
  { id: "papy", nom: "Papy Jo", desc: "Moustache et barbe blanches", peau: "#EFC9B0", yeux: "#6A7FA8", cheveux: "#F4F4F6", sourcils: "#E2E2E8", type: "papy", barbe: "papy", rides: true, cape: "#FF9F1C" },
  { id: "max", nom: "Max", desc: "Une crête de punk", peau: "#E9C3A6", yeux: "#5A8A3A", cheveux: "#3D7BD9", sourcils: "#3A2A20", type: "crete", cape: "#22232B" },
  { id: "leo", nom: "Léo", desc: "Cheveux mi-longs", peau: "#5E3A24", yeux: "#2A1A10", cheveux: "#2A1A12", sourcils: "#1A100A", type: "milong", cape: "#E5484D" },
  { id: "sofia", nom: "Sofia", desc: "Une queue de cheval", peau: "#EBC09C", yeux: "#5A3A20", cheveux: "#4A2A1A", sourcils: "#3A2014", type: "queue", fille: true, cape: "#FF8FC0" }
];

/* ================= fabriquer les cheveux d'un client ================= */
function nouveauBrin(rx, ry, nx, ny, o){
  var b = { rx: rx, ry: ry, nx: nx, ny: ny, ang0: o.ang0, curl: o.curl || 0, frizz: o.frizz || 0, stiff: o.stiff, decay: o.decay, n: o.n, w: o.w || 7,
    px: new Float32Array(MAXP), py: new Float32Array(MAXP), ox: new Float32Array(MAXP), oy: new Float32Array(MAXP), col: new Array(MAXP), fz: new Float32Array(MAXP),
    frange: !!o.frange, barbe: !!o.barbe, wet: 0, att: o.att || null, couleur0: o.couleur };
  for(var i = 0; i < MAXP; i++){ b.col[i] = o.couleur; b.fz[i] = Math.random() * 2 - 1; }
  placerAuRepos(b);
  return b;
}
function placerAuRepos(b){
  var x = b.rx, y = b.ry, a = b.ang0;
  for(var i = 0; i < MAXP; i++){ b.px[i] = b.ox[i] = x; b.py[i] = b.oy[i] = y; if(i < MAXP - 1){ if(i > 0) a += b.curl; x += Math.cos(a) * SL; y += Math.sin(a) * SL; } }
}
function fabriquerCheveux(C){
  var brins = [], r = aleaS(C.id.length * 977 + C.id.charCodeAt(0) * 13), t = C.type, col = C.cheveux;
  var N = t === "afro" ? 230 : t === "crete" ? 150 : t === "papy" ? 120 : 260;
  var deb = -200, fin = 20; // de l'oreille gauche à l'oreille droite, en passant par le dessus de la tête (en degrés)
  var raie = -100;          // la raie
  for(var k = 0; k < N; k++){
    var deg = deb + (fin - deb) * (k + r() * .8) / N, th = deg * Math.PI / 180;
    var rx = Math.cos(th) * (RH - 6), ry = Math.sin(th) * (RH - 6), nx = Math.cos(th), ny = Math.sin(th);
    var cote = deg < raie ? -1 : 1, o = { couleur: col, w: 7 };
    var bas = Math.atan2(1, 0);
    if(t === "long" || t === "treslong" || t === "milong" || t === "couettes" || t === "queue"){
      var long = t === "treslong" ? 50 : t === "long" ? 34 : t === "milong" ? 17 : t === "queue" ? 30 : 26;
      o.n = Math.round(long * (.88 + r() * .12)); o.stiff = .5; o.decay = .07; o.curl = 0; o.frizz = .02;
      o.ang0 = th + cote * 1.25;  // les cheveux partent à plat sur le crâne, de chaque côté de la raie
      if(C.frange && deg > -128 && deg < -52){ o.frange = true; o.n = 12 + Math.round(r() * 2); o.ang0 = bas + (deg + 90) * .012; o.stiff = .35; }
      if(t === "milong"){ o.curl = (r() - .5) * .06; o.frizz = .05; }
      if(t === "couettes" && !o.frange){ o.att = { i: 6, x: deg < -90 ? -150 : 150, y: -38 }; }
      if(t === "queue"){ o.att = { i: Math.max(4, Math.round(Math.abs(deg + 90) / 14) + 5), x: 0, y: -150 }; o.n += 8; }
    } else if(t === "boucles"){
      o.n = 22 + Math.round(r() * 6); o.stiff = .55; o.decay = .035; o.curl = (r() < .5 ? -1 : 1) * (.42 + r() * .2); o.frizz = .06; o.ang0 = th + cote * .7;
    } else if(t === "afro"){
      o.n = 15 + Math.round(r() * 4); o.stiff = .95; o.decay = .006; o.curl = (r() < .5 ? -1 : 1) * (.1 + r() * .1); o.frizz = .55; o.ang0 = th; o.w = 8.5;
    } else if(t === "mamie"){
      o.n = 6 + Math.round(r() * 2); o.stiff = .8; o.decay = .03; o.curl = (r() < .5 ? -1 : 1) * (.75 + r() * .2); o.frizz = .15; o.ang0 = th + cote * .3; o.w = 7;
    } else if(t === "ebouriffe"){
      o.n = 9 + Math.round(r() * 5); o.stiff = .75; o.decay = .04; o.curl = (r() - .5) * .2; o.frizz = .25; o.ang0 = th + (r() - .5) * .9;
    } else if(t === "homme"){
      var dessus = deg > -150 && deg < -30; o.n = dessus ? 6 + Math.round(r() * 2) : 3; o.stiff = .85; o.decay = .03; o.curl = .05 * cote; o.frizz = .03; o.ang0 = th + cote * (dessus ? 1.05 : 1.3); o.w = 6.5;
    } else if(t === "papy"){
      if(deg > -165 && deg < -15) continue;   // chauve sur le dessus !
      o.n = 4 + Math.round(r() * 2); o.stiff = .7; o.decay = .05; o.curl = (r() - .5) * .3; o.frizz = .15; o.ang0 = th + cote * .9; o.w = 6;
    } else if(t === "crete"){
      var milieu = Math.abs(deg + 90) < 18; o.n = milieu ? 18 + Math.round(r() * 4) : 1; o.stiff = milieu ? .97 : .9; o.decay = milieu ? .004 : .05; o.curl = 0; o.frizz = .02; o.ang0 = milieu ? -Math.PI / 2 + (deg + 90) * .02 : th + cote * 1.2; o.w = milieu ? 8 : 6;
    }
    brins.push(nouveauBrin(rx, ry, nx, ny, o));
  }
  // la barbe et la moustache
  if(C.barbe){
    var nb = C.barbe === "papy" ? 120 : 150, colB = C.barbe === "papy" ? "#F4F4F6" : col;
    for(var j = 0; j < nb; j++){
      var f = -1.35 + 2.7 * (j + r() * .8) / nb, bx = Math.sin(f) * 104, by = 36 + Math.cos(f) * 118, nnx = Math.sin(f) / 104, nny = Math.cos(f) / 118, l = Math.hypot(nnx, nny);
      if(C.barbe === "papy" && Math.abs(f) > 1.05) continue;
      brins.push(nouveauBrin(bx, by, nnx / l, nny / l, { couleur: colB, n: C.barbe === "papy" ? 6 + Math.round(r() * 3) : 4 + Math.round(r() * 2), stiff: .75, decay: .05, curl: (r() - .5) * .3, frizz: .1, ang0: Math.atan2(nny / l, nnx / l) * .6 + Math.PI / 2 * .4, barbe: true, w: 5.5 }));
    }
    var nm = C.barbe === "papy" ? 50 : 36;
    for(var q = 0; q < nm; q++){
      var mx = -48 + 96 * (q + r() * .8) / nm, my = 78 - Math.abs(mx) * .05;
      brins.push(nouveauBrin(mx, my, 0, 1, { couleur: colB, n: C.barbe === "papy" ? 4 + Math.round(r() * 2) : 2 + Math.round(r()), stiff: .8, decay: .06, curl: mx > 0 ? -.12 : .12, frizz: .05, ang0: Math.PI / 2 + (mx > 0 ? -.9 : .9), barbe: true, w: 5.5 }));
    }
  }
  return brins;
}

/* ================= la physique des cheveux ================= */
var G = .34;
function pas(brins){
  for(var k = 0; k < brins.length; k++){
    var b = brins[k], n = b.n; if(n < 1) continue;
    var px = b.px, py = b.py, ox = b.ox, oy = b.oy, damp = .9, g = G * (1 + b.wet * .5), i;
    px[0] = b.rx; py[0] = b.ry;
    for(i = 1; i <= n; i++){ var vx = (px[i] - ox[i]) * damp, vy = (py[i] - oy[i]) * damp; ox[i] = px[i]; oy[i] = py[i]; px[i] += vx; py[i] += vy + g; }
    var curl = b.curl * (1 - b.wet * .8), st = b.stiff * (1 - b.wet * .4), fr = b.frizz * (1 - b.wet * .7);
    for(var it = 0; it < 2; it++){
      var a = b.ang0;
      for(i = 0; i < n; i++){
        var ta = i === 0 ? a : a + curl + fr * b.fz[i];
        var s = i === 0 ? st : st * Math.max(.06, 1 - i * b.decay);
        px[i + 1] += (px[i] + Math.cos(ta) * SL - px[i + 1]) * s; py[i + 1] += (py[i] + Math.sin(ta) * SL - py[i + 1]) * s;
        var dx = px[i + 1] - px[i], dy = py[i + 1] - py[i], d = Math.sqrt(dx * dx + dy * dy) || 1, q = (d - SL) / d;
        if(i === 0){ px[1] -= dx * q; py[1] -= dy * q; } else { px[i] += dx * q * .5; py[i] += dy * q * .5; px[i + 1] -= dx * q * .5; py[i + 1] -= dy * q * .5; }
        if(b.att && i + 1 === b.att.i){ px[i + 1] += (b.att.x - px[i + 1]) * .85; py[i + 1] += (b.att.y - py[i + 1]) * .85; }
        a = Math.atan2(py[i + 1] - py[i], px[i + 1] - px[i]);
      }
      // les collisions : la tête, les épaules, le sol
      for(i = 1; i <= n; i++){
        var x = px[i], y = py[i];
        if(!b.barbe && !b.frange){ var d2 = x * x + y * y, R = RH + 4; if(d2 < R * R){ var dd = Math.sqrt(d2) || 1; px[i] = x / dd * R; py[i] = y / dd * R; x = px[i]; y = py[i]; } }
        if(Math.abs(x) < 345){ var ye = epaule(x); if(y > ye){ py[i] = ye; ox[i] += (x - ox[i]) * .3; } }
        else if(y > SOL){ py[i] = SOL; }
      }
    }
  }
}

/* ================= l'état du salon ================= */
var client = null, brins = [], mousse = [], debris = [], parts = [], stickers = [], historique = [];
var outil = "ciseaux", couleurChoisie = "#FF6FA8", sabot = 3, pinceau = 34, stickerChoisi = "🎀", sonOn = lire("coiffeur-son") !== "0";
var expr = { t: "content", fin: 0 }, cligne = 0, temps = 0;
var pointeur = { bas: false, x: 0, y: 0, px: 0, py: 0, id: null, sticker: null };

/* ================= l'affichage ================= */
var cv = $("c"), cx = cv.getContext("2d"), DPR = 1, vue = { s: 1, ox: 0, oy: 0 };
function taille(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  var w = innerWidth, h = innerHeight; cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  var haut = 54, bas = $("bas").offsetHeight || 150, dispo = h - haut - bas;
  var s = Math.min(w / (w < 600 ? 520 : MONDE.x1 - MONDE.x0), dispo / (MONDE.y1 - MONDE.y0)); vue.s = s;
  vue.ox = w / 2; vue.oy = haut + dispo / 2 - (MONDE.y0 + MONDE.y1) / 2 * s;
}
addEventListener("resize", function(){ if(!$("ecranSalon").hidden) taille(); });
var versMonde = function(cxp, cyp){ return { x: (cxp - vue.ox) / vue.s, y: (cyp - vue.oy) / vue.s }; };

var ombres = {};
function nuance(c, f){ // f < 0 : plus foncé, f > 0 : plus clair
  var k = c + f; if(ombres[k]) return ombres[k];
  var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if(f < 0){ r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return (ombres[k] = "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")");
}

function dessinerDecor(g){
  // le mur, le miroir, les étagères
  g.fillStyle = "#FCE4EE"; g.fillRect(-2000, -2000, 4000, 4000);
  for(var x = -1000; x < 1000; x += 60){ g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x, -2000, 26, 4000); }
  g.fillStyle = "#F7C8DA"; g.fillRect(-2000, 330, 4000, 2000);
  g.fillStyle = "#EFB3CB"; for(var t = -2000; t < 2000; t += 60) g.fillRect(t, 330 + ((t / 60) & 1 ? 0 : 30), 60, 30);
  // le grand miroir rond derrière
  g.beginPath(); g.ellipse(0, -10, 250, 285, 0, 0, Math.PI * 2); g.fillStyle = "#FFD23F"; g.fill();
  g.beginPath(); g.ellipse(0, -10, 232, 267, 0, 0, Math.PI * 2); var gr = g.createLinearGradient(-200, -260, 200, 240); gr.addColorStop(0, "#E9F7FF"); gr.addColorStop(1, "#BFE3F5"); g.fillStyle = gr; g.fill();
  g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(-150, -180); g.lineTo(-100, -230); g.stroke(); g.beginPath(); g.moveTo(-175, -120); g.lineTo(-150, -145); g.stroke();
  // les flacons sur les étagères
  [[-1, 1]].forEach(function(){});
  [-1, 1].forEach(function(sx){
    var ex = sx * 300; g.fillStyle = "#FFFFFF"; g.fillRect(ex - 70, -70, 140, 10); g.fillRect(ex - 70, 60, 140, 10);
    [["#FF6FA8", -50, 46], ["#7FD3FF", -15, 56], ["#FFD23F", 20, 40], ["#7FE0C8", 50, 50]].forEach(function(f, i){
      g.fillStyle = f[0]; g.beginPath(); g.roundRect(ex + f[1] - 12, -70 - f[2], 24, f[2], 6); g.fill(); g.fillStyle = "#fff"; g.fillRect(ex + f[1] - 5, -70 - f[2] - 8, 10, 9);
      g.fillStyle = f[0]; g.beginPath(); g.roundRect(ex + f[1] * .8 - 11, 60 - f[2] * .8, 22, f[2] * .8, 8); g.fill(); });
  });
}
function dessinerCorps(g, C){
  // la cape
  g.beginPath(); g.moveTo(-345, 440); g.lineTo(-345, epaule(-345)); for(var x = -345; x <= 345; x += 15) g.lineTo(x, epaule(x)); g.lineTo(345, 440); g.closePath();
  g.fillStyle = C.cape; g.fill(); g.save(); g.clip();
  g.fillStyle = "rgba(255,255,255,.25)"; for(var s = -400; s < 400; s += 46) { g.beginPath(); g.moveTo(s, 180); g.lineTo(s + 20, 180); g.lineTo(s + 60, 450); g.lineTo(s + 40, 450); g.fill(); }
  g.restore();
  // le cou
  g.fillStyle = nuance(C.peau, -.12); g.beginPath(); g.roundRect(-44, 110, 88, 100, 30); g.fill();
  g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(0, 200, 70, 16, 0, 0, Math.PI * 2); g.fill();
}
function dessinerTete(g, C){
  var P = C.peau, fonce = nuance(P, -.18), contour = nuance(P, -.35);
  // les oreilles
  [-1, 1].forEach(function(s){ g.beginPath(); g.ellipse(s * 116, 22, 22, 32, 0, 0, Math.PI * 2); g.fillStyle = P; g.fill(); g.lineWidth = 3; g.strokeStyle = contour; g.stroke();
    g.beginPath(); g.ellipse(s * 118, 22, 10, 18, 0, 0, Math.PI * 2); g.fillStyle = fonce; g.fill(); });
  // la tête (le crâne + les joues + le menton)
  g.beginPath(); g.arc(0, 0, RH, Math.PI * .97, Math.PI * .03, false); g.bezierCurveTo(118, 95, 80, 158, 0, 160); g.bezierCurveTo(-80, 158, -118, 95, -RH * Math.cos(Math.PI * .03), RH * Math.sin(Math.PI * .03)); g.closePath();
  g.fillStyle = P; g.fill(); g.lineWidth = 3.5; g.strokeStyle = contour; g.stroke();
}
function dessinerVisage(g, C){
  var e = expr.t, contour = nuance(C.peau, -.45), yeuxFermes = e === "yeuxFermes" || e === "rire" || cligne > 0;
  // les joues
  g.fillStyle = "rgba(255,120,140,.28)"; g.beginPath(); g.ellipse(-62, 62, 20, 12, 0, 0, Math.PI * 2); g.ellipse(62, 62, 20, 12, 0, 0, Math.PI * 2); g.fill();
  if(C.taches){ g.fillStyle = nuance(C.peau, -.3); [[-70, 48], [-58, 56], [-76, 58], [70, 48], [58, 56], [76, 58], [-64, 44], [64, 44]].forEach(function(p){ g.beginPath(); g.arc(p[0], p[1], 2.2, 0, Math.PI * 2); g.fill(); }); }
  // les yeux
  [-1, 1].forEach(function(s){
    var ex = s * 42, ey = 16;
    if(yeuxFermes){ g.strokeStyle = contour; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); if(e === "rire") { g.moveTo(ex - 14, ey + 3); g.quadraticCurveTo(ex, ey - 10, ex + 14, ey + 3); } else { g.moveTo(ex - 14, ey); g.quadraticCurveTo(ex, ey + 9, ex + 14, ey); } g.stroke(); return; }
    var grand = e === "surpris" ? 1.18 : 1;
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(ex, ey, 17 * grand, 20 * grand, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 3; g.strokeStyle = contour; g.stroke();
    var lx = Math.max(-5, Math.min(5, (pointeur.x - ex) * .02)), ly = Math.max(-5, Math.min(5, (pointeur.y - ey) * .02));
    g.fillStyle = C.yeux; g.beginPath(); g.arc(ex + lx, ey + ly + 2, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1A1020"; g.beginPath(); g.arc(ex + lx, ey + ly + 2, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(ex + lx + 4, ey + ly - 3, 3.5, 0, Math.PI * 2); g.fill();
    if(C.fille){ g.strokeStyle = "#1A1020"; g.lineWidth = 3; g.beginPath(); g.moveTo(ex + s * 12, ey - 12); g.lineTo(ex + s * 20, ey - 18); g.moveTo(ex + s * 15, ey - 7); g.lineTo(ex + s * 23, ey - 10); g.stroke(); }
  });
  // les sourcils
  g.strokeStyle = C.sourcils; g.lineWidth = 6; g.lineCap = "round";
  var sy = e === "surpris" ? -18 : e === "fache" ? -8 : -12;
  g.beginPath(); g.moveTo(-58, sy + 2); g.quadraticCurveTo(-42, sy - 6, -26, sy + (e === "fache" ? 6 : 2)); g.moveTo(58, sy + 2); g.quadraticCurveTo(42, sy - 6, 26, sy + (e === "fache" ? 6 : 2)); g.stroke();
  // le nez
  g.strokeStyle = contour; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-4, 42); g.quadraticCurveTo(-12, 62, 2, 64); g.stroke();
  // la bouche
  g.lineWidth = 4; g.strokeStyle = contour;
  if(e === "surpris"){ g.fillStyle = "#7A2030"; g.beginPath(); g.ellipse(0, 100, 13, 17, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if(e === "rire" || e === "content2"){ g.fillStyle = "#7A2030"; g.beginPath(); g.moveTo(-32, 90); g.quadraticCurveTo(0, 132, 32, 90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#FF8FA8"; g.beginPath(); g.ellipse(0, 108, 12, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.fillRect(-20, 90, 40, 6); }
  else if(e === "fache"){ g.beginPath(); g.moveTo(-22, 104); g.quadraticCurveTo(0, 92, 22, 104); g.stroke(); }
  else { g.beginPath(); g.moveTo(-26, 92); g.quadraticCurveTo(0, 112, 26, 92); g.stroke(); }
  if(C.rides){ g.strokeStyle = nuance(C.peau, -.25); g.lineWidth = 2.5; g.beginPath(); g.moveTo(-74, 8); g.lineTo(-84, 4); g.moveTo(-74, 16); g.lineTo(-86, 16); g.moveTo(74, 8); g.lineTo(84, 4); g.moveTo(74, 16); g.lineTo(86, 16); g.stroke(); }
  if(C.lunettes){ g.strokeStyle = "#8E5BC4"; g.lineWidth = 5; [-1, 1].forEach(function(s){ g.beginPath(); g.arc(s * 42, 17, 27, 0, Math.PI * 2); g.stroke(); }); g.beginPath(); g.moveTo(-15, 14); g.quadraticCurveTo(0, 6, 15, 14); g.moveTo(-69, 12); g.lineTo(-110, 4); g.moveTo(69, 12); g.lineTo(110, 4); g.stroke(); }
}
function cheminBrin(g, b, debut, fin){ g.moveTo(b.px[debut], b.py[debut]); for(var i = debut + 1; i <= fin; i++) g.lineTo(b.px[i], b.py[i]); }
function dessinerBrins(g, liste, passe){
  // passe 0 : le contour foncé ; passe 1 : la couleur ; passe 2 : les reflets
  g.lineCap = "round"; g.lineJoin = "round";
  for(var k = 0; k < liste.length; k++){
    var b = liste[k], n = b.n; if(n < 1) continue;
    var mouille = b.wet > .15, debut = 0;
    if(passe === 2){ if(k % 3 || n < 3) continue; g.lineWidth = b.w * .32; g.strokeStyle = "rgba(255,255,255," + (mouille ? .5 : .28) + ")"; g.beginPath(); cheminBrin(g, b, 1, Math.min(n, 6)); g.stroke(); continue; }
    g.lineWidth = passe === 0 ? b.w + 3.4 : b.w;
    for(var i = 1; i <= n + 1; i++){
      if(i === n + 1 || b.col[i] !== b.col[debut]){
        var c = b.col[debut]; if(c === "arc") c = "#FF6FA8";
        var f = (passe === 0 ? -.38 : 0) + (mouille ? -.22 * b.wet : 0);
        g.strokeStyle = f ? nuance(c, Math.max(-.7, f)) : c;
        g.beginPath(); cheminBrin(g, b, debut, Math.min(i, n)); g.stroke(); debut = Math.min(i, n);
      }
    }
  }
}
function dessinerScene(g, C, liste, avecOutils){
  dessinerDecor(g); dessinerCorps(g, C);
  // les cheveux tombés par terre et sur la cape
  for(var d = 0; d < debris.length; d++){ var p = debris[d]; g.save(); g.globalAlpha = Math.min(1, p.vie / 3); g.translate(p.x, p.y); g.rotate(p.r); g.strokeStyle = p.c; g.lineWidth = p.w; g.lineCap = "round"; g.beginPath(); for(var j = 0; j < p.pts.length; j += 2) j ? g.lineTo(p.pts[j], p.pts[j + 1]) : g.moveTo(p.pts[j], p.pts[j + 1]); g.stroke(); g.restore(); }
  var dos = [], devant = [];
  for(var k = 0; k < liste.length; k++) (liste[k].frange || liste[k].barbe ? devant : dos).push(liste[k]);
  // l'ombre des cheveux sur le crâne (pour qu'on ne voie pas la peau entre les cheveux)
  dessinerTete(g, C);
  g.save(); g.beginPath(); g.arc(0, 0, RH - 1, 0, Math.PI * 2); g.clip();
  for(k = 0; k < dos.length; k++){ var b = dos[k]; if(b.n < 2) continue; g.fillStyle = nuance(b.col[0] === "arc" ? "#FF6FA8" : b.col[0], b.wet > .15 ? -.3 : -.1); g.beginPath(); g.arc(b.rx, b.ry, 12, 0, Math.PI * 2); g.fill(); }
  g.restore();
  dessinerVisage(g, C);
  dessinerBrins(g, dos, 0); dessinerBrins(g, dos, 1); dessinerBrins(g, dos, 2);
  // les élastiques des couettes / de la queue
  var att = {}; for(k = 0; k < dos.length; k++){ var a = dos[k].att; if(a && dos[k].n > a.i) att[a.x + "," + a.y] = a; }
  for(var cle in att){ var at = att[cle]; g.fillStyle = "#FF6FA8"; g.beginPath(); g.arc(at.x, at.y, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = "#FFD23F"; g.beginPath(); g.arc(at.x - 4, at.y - 4, 4, 0, Math.PI * 2); g.fill(); }
  dessinerBrins(g, devant, 0); dessinerBrins(g, devant, 1); dessinerBrins(g, devant, 2);
  // la mousse du shampooing
  for(var m = 0; m < mousse.length; m++){ var bu = mousse[m], bb = bu.b; if(bu.i > bb.n){ continue; } var x = bb.px[bu.i] + bu.dx, y = bb.py[bu.i] + bu.dy;
    g.beginPath(); g.arc(x, y, bu.r, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.92)"; g.fill(); g.lineWidth = 2; g.strokeStyle = "rgba(150,200,240,.8)"; g.stroke();
    g.fillStyle = "rgba(200,235,255,.9)"; g.beginPath(); g.arc(x - bu.r * .35, y - bu.r * .35, bu.r * .25, 0, Math.PI * 2); g.fill(); }
  // les décorations
  g.textAlign = "center"; g.textBaseline = "middle";
  for(var s = 0; s < stickers.length; s++){ var st = stickers[s], sp = posSticker(st); g.font = "46px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.fillText(st.e, sp.x, sp.y); }
  // les gouttes, les étincelles, l'air
  for(var q = 0; q < parts.length; q++){ var pa = parts[q]; g.globalAlpha = Math.max(0, Math.min(1, pa.vie / pa.vie0 * 1.5));
    if(pa.t === "goutte"){ g.fillStyle = "#7FD3FF"; g.beginPath(); g.ellipse(pa.x, pa.y, 3.5, 6, 0, 0, Math.PI * 2); g.fill(); }
    else if(pa.t === "air"){ g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(pa.x, pa.y); g.lineTo(pa.x - pa.vx * .05, pa.y - pa.vy * .05); g.stroke(); }
    else if(pa.t === "bulle"){ g.strokeStyle = "rgba(150,200,240,.9)"; g.lineWidth = 2; g.beginPath(); g.arc(pa.x, pa.y, pa.r, 0, Math.PI * 2); g.stroke(); }
    else if(pa.t === "coeur"){ g.font = (pa.r || 34) + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.fillText(pa.e || "💖", pa.x, pa.y); }
    else { g.fillStyle = pa.c || "#FFD23F"; etoile(g, pa.x, pa.y, pa.r || 6, temps * 4 + q); }
    g.globalAlpha = 1; }
  if(avecOutils) dessinerOutilCurseur(g);
}
function etoile(g, x, y, r, a){ g.beginPath(); for(var i = 0; i < 10; i++){ var rr = i % 2 ? r * .45 : r, aa = a + i * Math.PI / 5; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill(); }

/* ================= les icônes des outils (dessinées en SVG) ================= */
var ICONES = {
  ciseaux: '<g fill="none" stroke="#5A6178" stroke-width="5" stroke-linecap="round"><circle cx="13" cy="36" r="7" stroke="#FF6FA8"/><circle cx="35" cy="36" r="7" stroke="#FF6FA8"/><path d="M17 30 L33 6 M31 30 L15 6" stroke="#9AA3B8"/></g><circle cx="24" cy="19" r="2.5" fill="#5A6178"/>',
  tondeuse: '<rect x="13" y="12" width="22" height="32" rx="8" fill="#3D7BD9"/><rect x="11" y="4" width="26" height="10" rx="3" fill="#9AA3B8"/><path d="M13 4 v-2 M17 4 v-2 M21 4 v-2 M25 4 v-2 M29 4 v-2 M33 4 v-2" stroke="#5A6178" stroke-width="2"/><circle cx="24" cy="28" r="4" fill="#FFD23F"/>',
  peigne: '<rect x="6" y="10" width="36" height="10" rx="4" fill="#FF6FA8"/><path d="M10 20 v18 M15 20 v18 M20 20 v18 M25 20 v18 M30 20 v18 M35 20 v18 M40 20 v14" stroke="#FF6FA8" stroke-width="3.2" stroke-linecap="round"/>',
  decoiffer: '<path d="M14 42 C8 34 8 26 12 20 L12 10 C12 7 17 7 17 10 L17 19 L18 6 C18 3 23 3 23 6 L23 19 L25 7 C25 4 30 4 30 7 L29 20 L32 12 C33 9 38 10 37 13 L34 28 C33 36 30 42 26 44Z" fill="#FFD9B8" stroke="#C98E62" stroke-width="2"/><path d="M3 10 q3 -4 6 0 M40 6 q3 -4 6 0 M42 22 q3 -4 6 0" stroke="#8E5BC4" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  shampooing: '<rect x="12" y="14" width="22" height="30" rx="7" fill="#7FE0C8"/><rect x="18" y="6" width="10" height="9" rx="2" fill="#2EC4B6"/><rect x="26" y="6" width="10" height="4" rx="2" fill="#2EC4B6"/><circle cx="23" cy="30" r="5" fill="#fff"/><circle cx="38" cy="20" r="5" fill="#fff" stroke="#7FD3FF" stroke-width="1.5"/><circle cx="42" cy="10" r="3.5" fill="#fff" stroke="#7FD3FF" stroke-width="1.5"/>',
  douche: '<path d="M6 8 Q6 4 12 4 H30" stroke="#9AA3B8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M24 4 L38 18 L30 26 Z" fill="#7FD3FF"/><path d="M33 26 l-3 6 M37 23 l-1 7 M41 20 l2 6 M28 30 l-5 6 M36 31 l-2 6" stroke="#3D9BE9" stroke-width="2.5" stroke-linecap="round"/>',
  seche: '<path d="M6 14 C6 6 30 6 34 10 L44 8 L44 24 L34 22 C30 26 6 26 6 18Z" fill="#FF8FC0"/><circle cx="16" cy="16" r="5" fill="#fff"/><rect x="20" y="22" width="9" height="20" rx="4" fill="#E5679F"/><path d="M2 32 q4 -3 8 0 M2 40 q4 -3 8 0" stroke="#9AA3B8" stroke-width="2" fill="none"/>',
  fer: '<rect x="20" y="22" width="8" height="22" rx="4" fill="#5A6178"/><rect x="18" y="4" width="12" height="20" rx="6" fill="#E5484D"/><path d="M10 8 q-6 6 0 12 q6 6 0 12" stroke="#B07A4A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M38 8 q6 6 0 12 q-6 6 0 12" stroke="#B07A4A" stroke-width="4" fill="none" stroke-linecap="round"/>',
  lisseur: '<path d="M14 44 L20 6 L24 6 L22 44Z" fill="#8E5BC4"/><path d="M34 44 L28 6 L24 6 L26 44Z" fill="#B7A2FF"/><path d="M4 14 h8 M4 22 h8 M36 14 h8 M36 22 h8" stroke="#B07A4A" stroke-width="3" stroke-linecap="round"/>',
  couleur: '<path d="M8 40 C4 28 10 10 26 8 C40 6 46 18 42 26 C38 34 30 26 26 32 C22 38 14 48 8 40Z" fill="#FFE8B8" stroke="#C9A06A" stroke-width="2"/><circle cx="16" cy="22" r="4" fill="#FF6FA8"/><circle cx="26" cy="15" r="4" fill="#3D7BD9"/><circle cx="36" cy="19" r="4" fill="#3FCF6A"/><circle cx="16" cy="33" r="4" fill="#FFD23F"/>',
  spray: '<rect x="14" y="16" width="18" height="28" rx="5" fill="#B7A2FF"/><rect x="18" y="8" width="10" height="9" rx="2" fill="#8E5BC4"/><path d="M28 10 h6" stroke="#5A6178" stroke-width="3"/><path d="M38 6 l2 2 M42 12 l3 0 M38 16 l2 -2" stroke="#FFD23F" stroke-width="3" stroke-linecap="round"/><path d="M19 28 l4 -4 l4 4 l-4 4z" fill="#FFD23F"/>',
  deco: '<path d="M24 22 L8 12 C4 10 2 14 3 22 C4 30 6 34 10 32 L24 26 L38 32 C42 34 44 30 45 22 C46 14 44 10 40 12Z" fill="#FF6FA8"/><circle cx="24" cy="24" r="6" fill="#E5487D"/><path d="M20 28 L14 44 M28 28 L34 44" stroke="#FF6FA8" stroke-width="5" stroke-linecap="round"/>'
};
var OUTILS = [
  ["ciseaux", "Ciseaux"], ["tondeuse", "Tondeuse"], ["peigne", "Peigne"], ["decoiffer", "Décoiffer"], ["shampooing", "Shampooing"], ["douche", "Douche"],
  ["seche", "Sèche-cheveux"], ["fer", "Boucler"], ["lisseur", "Lisser"], ["couleur", "Couleurs"], ["spray", "Spray magique"], ["deco", "Décorer"]
];
var IMG = {};
OUTILS.forEach(function(o){ var im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96">' + ICONES[o[0]] + "</svg>"); IMG[o[0]] = im; });
function dessinerOutilCurseur(g){
  if(!pointeur.dans || outil === "deco") return;
  var im = IMG[outil]; if(!im || !im.complete) return;
  var t = 74, x = pointeur.x, y = pointeur.y, a = 0;
  if(outil === "tondeuse" && pointeur.bas) { x += (Math.random() - .5) * 3; y += (Math.random() - .5) * 3; }
  if(outil === "ciseaux") a = pointeur.bas ? Math.sin(temps * 30) * .25 : 0;
  if(outil === "seche") a = Math.atan2(-y, -x) + Math.PI;
  // le cercle de la zone de l'outil
  var r = rayonOutil(); if(r){ g.beginPath(); g.arc(pointeur.x, pointeur.y, r, 0, Math.PI * 2); g.strokeStyle = "rgba(58,35,80,.35)"; g.setLineDash([6, 6]); g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); }
  g.save(); g.translate(x, y); g.rotate(a);
  var ox = outil === "ciseaux" ? -t * .5 : outil === "tondeuse" ? -t * .5 : -t * .5, oy = outil === "ciseaux" ? -t * .38 : outil === "tondeuse" ? -t * .05 : outil === "peigne" ? -t * .35 : -t * .5;
  g.drawImage(im, ox, oy, t, t); g.restore();
}
function rayonOutil(){ return { tondeuse: 30, peigne: 42, decoiffer: 50, shampooing: 38, douche: 60, seche: 0, fer: 36, lisseur: 36, couleur: pinceau, spray: 55 }[outil] || 0; }

/* ================= les sons (fabriqués, pas de fichiers) ================= */
var ac = null, boucles = {};
function audio(){ try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if(ac.state === "suspended") ac.resume(); }catch(e){} return ac; }
function bruitBuffer(){ var a = audio(); if(!a) return null; if(bruitBuffer.b) return bruitBuffer.b; var n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for(var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (bruitBuffer.b = b); }
function snip(){ var a = audio(); if(!a || !sonOn) return; var t = a.currentTime;
  [0, .05].forEach(function(dt, k){ var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = bruitBuffer(); f.type = "highpass"; f.frequency.value = 3500 + k * 1500; g.gain.setValueAtTime(.35, t + dt); g.gain.exponentialRampToValueAtTime(.001, t + dt + .04); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t + dt, Math.random()); s.stop(t + dt + .06); }); }
function note(f, t0, d, type, v){ var a = audio(); if(!a || !sonOn) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02); }
function glisse(f1, f2, d, type, v){ var a = audio(); if(!a || !sonOn) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02); }
function boucle(nom, on){ // le bruit continu de la tondeuse, de l'eau, du sèche-cheveux, du spray
  var a = audio(); if(!a) return;
  var B = boucles[nom];
  if(!B){
    var g = a.createGain(); g.gain.value = 0; g.connect(a.destination); B = boucles[nom] = { g: g };
    if(nom === "tondeuse"){ var o = a.createOscillator(), f = a.createBiquadFilter(); o.type = "sawtooth"; o.frequency.value = 118; f.type = "lowpass"; f.frequency.value = 900; o.connect(f); f.connect(g); o.start(); }
    else { var s = a.createBufferSource(), fi = a.createBiquadFilter(); s.buffer = bruitBuffer(); s.loop = true; fi.type = nom === "seche" ? "lowpass" : "bandpass"; fi.frequency.value = nom === "seche" ? 700 : nom === "spray" ? 5000 : 1600; fi.Q.value = .8; s.connect(fi); fi.connect(g); s.start();
      if(nom === "seche"){ var o2 = a.createOscillator(), g2 = a.createGain(); o2.frequency.value = 340; g2.gain.value = .15; o2.connect(g2); g2.connect(g); o2.start(); } }
  }
  var cible = on && sonOn ? ({ tondeuse: .07, douche: .1, seche: .14, spray: .06 }[nom]) : 0;
  B.g.gain.setTargetAtTime(cible, a.currentTime, .05);
}
function stopBoucles(){ ["tondeuse", "douche", "seche", "spray"].forEach(function(n){ if(boucles[n]) boucle(n, false); }); }
var SONS = {
  pop: function(){ glisse(700 + Math.random() * 500, 1400, .07, "sine", .05); },
  rire: function(){ [0, .12, .24].forEach(function(t, i){ note(620 - i * 40 + Math.random() * 60, t, .1, "triangle", .07); }); },
  oh: function(){ glisse(300, 520, .25, "triangle", .07); },
  magie: function(){ [1046, 1318, 1568, 2093].forEach(function(f, i){ note(f, i * .06, .2, "sine", .05); }); },
  bravo: function(){ [523, 659, 784, 1046, 1318].forEach(function(f, i){ note(f, i * .1, .3, "triangle", .08); }); },
  colle: function(){ glisse(900, 500, .12, "sine", .08); },
  photo: function(){ var a = audio(); if(!a || !sonOn) return; var s = a.createBufferSource(), g = a.createGain(); s.buffer = bruitBuffer(); g.gain.setValueAtTime(.3, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .15); s.connect(g); g.connect(a.destination); s.start(); s.stop(a.currentTime + .2); }
};
function son(n){ if(sonOn) try{ SONS[n](); }catch(e){} }
$("son").onclick = function(){ sonOn = !sonOn; ecrire("coiffeur-son", sonOn ? "1" : "0"); $("son").textContent = sonOn ? "🔊" : "🔇"; if(!sonOn) stopBoucles(); };
$("son").textContent = sonOn ? "🔊" : "🔇";

/* ================= les réactions du client ================= */
var PHRASES = {
  ciseaux: ["Pas trop court, hein !", "Oh là là !", "Clic clac !", "Tu coupes bien !"],
  tondeuse: ["Ça chatouille ! Hihi !", "Bzzzz !", "Hihi, ça vibre !"],
  shampooing: ["Mmmh, ça sent bon !", "Plein de mousse !", "Ça mousse !"],
  douche: ["C'est tout chaud !", "Splash !", "Ça mouille !"],
  seche: ["Ça décoiffe !", "Wouuuh, ça souffle !", "C'est chaud !"],
  couleur: ["Ooh, quelle jolie couleur !", "Waouh, j'adore cette couleur !"],
  spray: ["Mes cheveux repoussent !", "C'est magique !"],
  decoiffer: ["Hé ! Mes cheveux !", "Hihi, arrête !"],
  peigne: ["C'est tout doux !", "Mmmh, j'aime bien !"],
  fer: ["Des boucles !", "Ça frise !"], lisseur: ["Tout lisse !", "C'est tout raide !"], deco: ["Trop joli !", "J'adore !"]
};
var derniereBulle = 0;
function bulle(t, d){ var b = $("bulle"); b.textContent = t; b.classList.add("on"); clearTimeout(bulle.m); bulle.m = setTimeout(function(){ b.classList.remove("on"); }, (d || 2.2) * 1000); }
function reaction(nomOutil, e, d){ expr = { t: e, fin: temps + (d || 1.2) };
  if(temps - derniereBulle > 6 && PHRASES[nomOutil] && Math.random() < .6){ derniereBulle = temps; var p = PHRASES[nomOutil]; bulle(p[Math.floor(Math.random() * p.length)]); } }

/* ================= les outils ================= */
function memoriser(){ // pour « Annuler »
  historique.push({ brins: brins.map(function(b){ return { n: b.n, col: b.col.slice(), curl: b.curl, frizz: b.frizz, ang0: b.ang0, wet: b.wet, att: b.att, px: b.px.slice(), py: b.py.slice() }; }), mousse: mousse.slice(), stickers: stickers.map(function(s){ return Object.assign({}, s); }) });
  if(historique.length > 15) historique.shift(); $("annuler").disabled = false;
}
$("annuler").onclick = function(){
  var h = historique.pop(); if(!h) return; son("pop");
  h.brins.forEach(function(s, k){ var b = brins[k]; b.n = s.n; b.col = s.col; b.curl = s.curl; b.frizz = s.frizz; b.ang0 = s.ang0; b.wet = s.wet; b.att = s.att; b.px.set(s.px); b.py.set(s.py); b.ox.set(s.px); b.oy.set(s.py); });
  mousse = h.mousse; stickers = h.stickers; $("annuler").disabled = !historique.length; sauverBientot();
};
function couper(b, i, vx, vy){ // tout ce qui est après le point i tombe
  if(i >= b.n) return 0;
  var pts = [], x0 = b.px[i], y0 = b.py[i];
  for(var k = i; k <= b.n; k++) pts.push(b.px[k] - x0, b.py[k] - y0);
  var c = b.col[Math.min(b.n, i + 1)]; if(c === "arc") c = "#FF6FA8";
  if(debris.length > 260) debris.splice(0, 20);
  debris.push({ pts: pts, x: x0, y: y0, vx: (vx || 0) * .3 + (Math.random() - .5) * 2, vy: -1 - Math.random() * 2, r: 0, vr: (Math.random() - .5) * .1, c: c, w: b.w * .9, vie: 40, pose: false });
  var n = b.n - i; b.n = i; return n;
}
function intersection(ax, ay, bx, by, cx2, cy2, dx, dy){
  var r1x = bx - ax, r1y = by - ay, r2x = dx - cx2, r2y = dy - cy2, den = r1x * r2y - r1y * r2x; if(Math.abs(den) < 1e-6) return -1;
  var t = ((cx2 - ax) * r2y - (cy2 - ay) * r2x) / den, u = ((cx2 - ax) * r1y - (cy2 - ay) * r1x) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? u : -1;
}
function outilCiseaux(ax, ay, bx, by){
  var total = 0;
  for(var k = 0; k < brins.length; k++){ var b = brins[k];
    for(var i = 0; i < b.n; i++){ var u = intersection(ax, ay, bx, by, b.px[i], b.py[i], b.px[i + 1], b.py[i + 1]); if(u >= 0){ total += couper(b, u < .5 ? Math.max(i, 1) : i + 1, bx - ax, by - ay); break; } } }
  if(total){ if(temps - (outilCiseaux.t || 0) > .09){ snip(); outilCiseaux.t = temps; } if(total > 60) reaction("ciseaux", "surpris", 1); else if(Math.random() < .05) reaction("ciseaux", "content2", .8); }
}
function dansRayon(x, y, r, f){ // appelle f(brin, i) pour chaque point dans le cercle
  var r2 = r * r;
  for(var k = 0; k < brins.length; k++){ var b = brins[k]; if(b.n < 1) continue;
    for(var i = 1; i <= b.n; i++){ var dx = b.px[i] - x, dy = b.py[i] - y; if(dx * dx + dy * dy < r2){ if(f(b, i) === false) break; } } }
}
function appliquerOutil(dt){
  var x = pointeur.x, y = pointeur.y, vx = (x - pointeur.px), vy = (y - pointeur.py), r = rayonOutil(), bouge = Math.abs(vx) + Math.abs(vy) > .5;
  if(outil === "ciseaux"){ if(bouge) outilCiseaux(pointeur.px, pointeur.py, x, y); }
  else if(outil === "tondeuse"){
    var tot = 0; dansRayon(x, y, r, function(b, i){ if(b.n > sabot){ tot += couper(b, sabot, vx, vy); } return false; });
    // la tondeuse rase aussi les racines qu'elle touche
    for(var k = 0; k < brins.length; k++){ var b = brins[k]; if(b.n > sabot && Math.hypot(b.rx - x, b.ry - y) < r) tot += couper(b, sabot, vx, vy); }
    boucle("tondeuse", true); if(tot && Math.random() < .08) reaction("tondeuse", "rire", 1); if(tot && Math.random() < .03) son("rire");
  }
  else if(outil === "peigne"){
    if(bouge){ var dir = Math.atan2(vy, vx);
      dansRayon(x, y, r, function(b, i){ var f = 1 - Math.hypot(b.px[i] - x, b.py[i] - y) / r; b.px[i] += vx * .7 * f; b.py[i] += vy * .7 * f; b.frizz = Math.max(0, b.frizz - .004);
        if(i <= 3 && !b.barbe && !b.frange){ var d = dir - b.ang0; while(d > Math.PI) d -= Math.PI * 2; while(d < -Math.PI) d += Math.PI * 2; b.ang0 += Math.max(-.06, Math.min(.06, d * .08)); } });
      if(Math.random() < .03) reaction("peigne", "content", 1); }
  }
  else if(outil === "decoiffer"){
    if(bouge){ dansRayon(x, y, r, function(b, i){ b.px[i] += (Math.random() - .5) * 9; b.py[i] += (Math.random() - .5) * 9; if(i === 1){ b.frizz = Math.min(.55, b.frizz + .02); b.ang0 += (Math.random() - .5) * .25; if(b.att && Math.random() < .2) b.att = null; } });
      if(Math.random() < .04) reaction("decoiffer", "rire", 1); }
  }
  else if(outil === "shampooing"){
    if(mousse.length < 520 && Math.random() < .9){
      var choix = null; dansRayon(x, y, r, function(b, i){ if(!choix || Math.random() < .15) choix = [b, i]; return false; });
      if(choix){ var bu = { b: choix[0], i: choix[1], dx: (Math.random() - .5) * 14, dy: (Math.random() - .5) * 14, r: 7 + Math.random() * 11 }; mousse.push(bu); choix[0].wet = Math.max(choix[0].wet, .5); if(Math.random() < .3) son("pop"); }
      if(Math.random() < .4) parts.push({ t: "bulle", x: x + (Math.random() - .5) * 30, y: y, vx: (Math.random() - .5) * 20, vy: -40 - Math.random() * 40, r: 4 + Math.random() * 6, vie: 1.2, vie0: 1.2 });
    }
    if(Math.random() < .04) reaction("shampooing", "yeuxFermes", 1.5);
  }
  else if(outil === "douche"){
    for(var q = 0; q < 3; q++) parts.push({ t: "goutte", x: x + (Math.random() - .5) * 40, y: y + 10, vx: (Math.random() - .5) * 40, vy: 280 + Math.random() * 120, vie: 1.2, vie0: 1.2 });
    dansRayon(x, y + 20, r, function(b, i){ b.wet = Math.min(1, b.wet + .05); return false; });
    for(var m = mousse.length - 1; m >= 0; m--){ var u = mousse[m], ub = u.b, ux = ub.px[Math.min(u.i, ub.n)] + u.dx, uy = ub.py[Math.min(u.i, ub.n)] + u.dy;
      if(Math.hypot(ux - x, uy - y - 30) < r * 1.2 && Math.random() < .25){ mousse.splice(m, 1); parts.push({ t: "bulle", x: ux, y: uy, vx: (Math.random() - .5) * 30, vy: 60 + Math.random() * 80, r: u.r * .6, vie: 1, vie0: 1 }); } }
    boucle("douche", true); if(Math.random() < .03) reaction("douche", "yeuxFermes", 1.5);
  }
  else if(outil === "seche"){
    // le sèche-cheveux souffle vers la tête
    var ang = Math.atan2(-y, -x), cx2 = Math.cos(ang), cy2 = Math.sin(ang);
    for(var k2 = 0; k2 < brins.length; k2++){ var b2 = brins[k2]; for(var j = 1; j <= b2.n; j++){ var dx = b2.px[j] - x, dy = b2.py[j] - y, d = Math.hypot(dx, dy); if(d > 260) continue; var dot = (dx * cx2 + dy * cy2) / (d || 1); if(dot < .82) continue;
      var f = (1 - d / 260) * 2.6; b2.px[j] += (cx2 + (Math.random() - .5) * .8) * f; b2.py[j] += (cy2 + (Math.random() - .5) * .8) * f; b2.wet = Math.max(0, b2.wet - .004); } }
    if(Math.random() < .7) parts.push({ t: "air", x: x + cx2 * 30, y: y + cy2 * 30, vx: cx2 * 500 + (Math.random() - .5) * 120, vy: cy2 * 500 + (Math.random() - .5) * 120, vie: .4, vie0: .4 });
    boucle("seche", true); if(Math.random() < .03) reaction("seche", "rire", 1.2);
  }
  else if(outil === "fer" || outil === "lisseur"){
    var boucler = outil === "fer";
    dansRayon(x, y, r, function(b, i){ if(boucler){ var sgn = b.curl === 0 ? (b.fz[0] > 0 ? 1 : -1) : Math.sign(b.curl); b.curl += (sgn * .62 - b.curl) * .06; b.stiff = Math.max(b.stiff, .55); b.decay = Math.min(b.decay, .04); }
      else { b.curl *= .9; b.frizz *= .9; b.decay = Math.max(b.decay, .06); } b.wet = Math.max(0, b.wet - .02); return false; });
    if(Math.random() < .3) parts.push({ t: "air", x: x + (Math.random() - .5) * 30, y: y - 10, vx: (Math.random() - .5) * 20, vy: -60, vie: .6, vie0: .6 });
    if(Math.random() < .03) reaction(outil, "content2", 1);
  }
  else if(outil === "couleur"){
    var arc = couleurChoisie === "arc";
    dansRayon(x, y, r, function(b, i){ var c = arc ? "hsl" : couleurChoisie; if(arc){ var h = Math.round(((b.py[i] + 200) * .9 + 360) % 360 / 30) * 30; c = ARCS[h / 30 % 12]; } if(couleurChoisie === "naturel") c = b.couleur0; b.col[i] = c; if(i === 1) b.col[0] = c; });
    if(Math.random() < .25) parts.push({ t: "etoile", x: x + (Math.random() - .5) * r, y: y + (Math.random() - .5) * r, vx: 0, vy: -20, r: 5, c: arc ? ARCS[Math.floor(Math.random() * 12)] : (couleurChoisie === "naturel" ? "#fff" : couleurChoisie), vie: .5, vie0: .5 });
    if(Math.random() < .02) reaction("couleur", "content2", 1);
  }
  else if(outil === "spray"){
    // le spray magique fait repousser les cheveux (même sur une tête toute rasée !)
    spray.t += dt;
    if(spray.t > .05){ spray.t = 0; var pousse = 0;
      for(var k3 = 0; k3 < brins.length; k3++){ var b3 = brins[k3]; if(b3.n >= MAXSEG) continue;
        var touche = Math.hypot(b3.rx - x, b3.ry - y) < r * 1.3 || (b3.n > 0 && Math.hypot(b3.px[b3.n] - x, b3.py[b3.n] - y) < r);
        if(!touche) continue; var n = b3.n, a2 = n > 0 ? Math.atan2(b3.py[n] - b3.py[n - 1], b3.px[n] - b3.px[n - 1]) : b3.ang0;
        b3.px[n + 1] = b3.ox[n + 1] = b3.px[n] + Math.cos(a2) * SL * .5; b3.py[n + 1] = b3.oy[n + 1] = b3.py[n] + Math.sin(a2) * SL * .5; b3.col[n + 1] = b3.col[n]; b3.n = n + 1; pousse++; } }
    for(var s2 = 0; s2 < 2; s2++) parts.push({ t: "etoile", x: x + (Math.random() - .5) * r * 1.6, y: y + (Math.random() - .5) * r * 1.6, vx: (Math.random() - .5) * 30, vy: -30 - Math.random() * 30, r: 4 + Math.random() * 5, c: ["#FFD23F", "#FFFFFF", "#B7A2FF", "#FF8FC0"][Math.floor(Math.random() * 4)], vie: .7, vie0: .7 });
    boucle("spray", true); if(Math.random() < .03){ reaction("spray", "surpris", 1); son("magie"); }
  }
}
var spray = { t: 0 };
var ARCS = ["#E5484D", "#FF7A2F", "#FF9F1C", "#FFD23F", "#C6E83A", "#3FCF6A", "#2EC4B6", "#4CC9F0", "#3D7BD9", "#6E5BD9", "#8E5BC4", "#FF6FA8"];

/* ---- les décorations ---- */
var STICKERS = ["🎀", "🌸", "⭐", "🦋", "💎", "👑", "🌈", "🍓", "🌼", "💖", "🕶️", "🎩"];
function posSticker(s){
  if(s.b && s.b.n >= s.i){ return { x: s.b.px[s.i] + s.dx, y: s.b.py[s.i] + s.dy }; }
  return { x: s.x, y: s.y };
}
function poserSticker(x, y){
  var best = null, bd = 50 * 50;
  for(var k = 0; k < brins.length; k++){ var b = brins[k]; for(var i = 1; i <= b.n; i++){ var d = (b.px[i] - x) * (b.px[i] - x) + (b.py[i] - y) * (b.py[i] - y); if(d < bd){ bd = d; best = [b, i]; } } }
  memoriser();
  var s = { e: stickerChoisi, x: x, y: y };
  if(best && stickerChoisi !== "🕶️" && stickerChoisi !== "🎩"){ s.b = best[0]; s.i = best[1]; s.dx = x - best[0].px[best[1]]; s.dy = y - best[0].py[best[1]]; }
  stickers.push(s); son("colle"); reaction("deco", "content2", 1); sauverBientot();
}
function stickerSous(x, y){ for(var k = stickers.length - 1; k >= 0; k--){ var p = posSticker(stickers[k]); if(Math.hypot(p.x - x, p.y - y) < 30) return stickers[k]; } return null; }

/* ================= les options de chaque outil ================= */
var COULEURS = [["#1A1210", "Noir"], ["#4A2A1A", "Brun"], ["#8A5A2B", "Châtain"], ["#E8C25A", "Blond"], ["#F7E8A8", "Blond platine"], ["#D9622B", "Roux"], ["#E5484D", "Rouge"], ["#FF6FA8", "Rose"], ["#B7A2FF", "Lilas"], ["#8E5BC4", "Violet"], ["#3D7BD9", "Bleu"], ["#4CC9F0", "Turquoise"], ["#3FCF6A", "Vert"], ["#FFD23F", "Jaune"], ["#FF9F1C", "Orange"], ["#F4F4F6", "Blanc"], ["#9AA0AE", "Gris"]];
function options(){
  var o = $("options"); o.innerHTML = "";
  var ajouter = function(html, cls, on, clic, titre){ var b = document.createElement("button"); b.className = cls + (on ? " on" : ""); b.innerHTML = html; if(titre) b.title = titre; b.onclick = function(){ clic(); options(); }; o.appendChild(b); return b; };
  var titre = function(t){ var s = document.createElement("span"); s.className = "titre"; s.textContent = t; o.appendChild(s); };
  if(outil === "tondeuse"){
    titre("Le sabot :");
    [[0, "Rasé 0"], [1, "1 · très court"], [3, "3 · court"], [6, "6 · moyen"], [10, "10 · long"]].forEach(function(s){ ajouter(s[1], "choixO", sabot === s[0], function(){ sabot = s[0]; }); });
  } else if(outil === "couleur"){
    COULEURS.forEach(function(c){ var b = ajouter("", "pastille", couleurChoisie === c[0], function(){ couleurChoisie = c[0]; }, c[1]); b.style.background = c[0]; });
    var arcB = ajouter("", "pastille", couleurChoisie === "arc", function(){ couleurChoisie = "arc"; }, "Arc-en-ciel"); arcB.style.background = "conic-gradient(#E5484D,#FFD23F,#3FCF6A,#4CC9F0,#8E5BC4,#E5484D)";
    ajouter("↺ Naturel", "choixO", couleurChoisie === "naturel", function(){ couleurChoisie = "naturel"; });
    titre(" Pinceau :"); [[22, "Petit"], [34, "Moyen"], [60, "Gros"]].forEach(function(p){ ajouter(p[1], "choixO", pinceau === p[0], function(){ pinceau = p[0]; }); });
  } else if(outil === "deco"){
    STICKERS.forEach(function(s){ ajouter(s, "sticker", stickerChoisi === s, function(){ stickerChoisi = s; }); });
    ajouter("🗑️ Tout enlever", "choixO", false, function(){ if(stickers.length){ memoriser(); stickers = []; sauverBientot(); } });
  } else if(outil === "shampooing" || outil === "douche"){
    titre(outil === "shampooing" ? "Frotte les cheveux pour faire de la mousse, puis rince avec la douche 🚿" : "Rince la mousse ! Ensuite, sèche avec le sèche-cheveux 💨");
  } else {
    var aides = { ciseaux: "✂️ Glisse sur les cheveux pour les couper", peigne: "Glisse pour coiffer et faire une raie", decoiffer: "Frotte pour tout ébouriffer (ça défait aussi les couettes !)", seche: "Approche le sèche-cheveux : il souffle vers la tête",
      fer: "Passe sur les cheveux pour faire des boucles", lisseur: "Passe sur les cheveux pour les rendre tout lisses", spray: "✨ Vaporise : les cheveux repoussent, même sur une tête rasée !" };
    titre(aides[outil] || "");
  }
}
function barreOutils(){
  var o = $("outils"); o.innerHTML = "";
  OUTILS.forEach(function(t){ var b = document.createElement("button"); b.className = "outil" + (outil === t[0] ? " on" : ""); b.innerHTML = '<svg viewBox="0 0 48 48">' + ICONES[t[0]] + "</svg>" + t[1];
    b.onclick = function(){ outil = t[0]; barreOutils(); options(); stopBoucles(); audio(); }; o.appendChild(b); });
}

/* ================= le pointeur ================= */
cv.addEventListener("pointerdown", function(e){
  audio(); var p = versMonde(e.clientX, e.clientY); pointeur.bas = true; pointeur.dans = true; pointeur.id = e.pointerId; pointeur.x = pointeur.px = p.x; pointeur.y = pointeur.py = p.y;
  try{ cv.setPointerCapture(e.pointerId); }catch(er){}
  if(outil === "deco"){ var s = stickerSous(p.x, p.y); if(s){ memoriser(); pointeur.sticker = s; s.b = null; var q = { x: p.x, y: p.y }; s.x = q.x; s.y = q.y; } else poserSticker(p.x, p.y); return; }
  memoriser();
});
cv.addEventListener("pointermove", function(e){ var p = versMonde(e.clientX, e.clientY); pointeur.dans = true; pointeur.x = p.x; pointeur.y = p.y;
  if(pointeur.sticker){ pointeur.sticker.x = p.x; pointeur.sticker.y = p.y; } });
function lacher(e){
  if(pointeur.sticker){ var s = pointeur.sticker, out = Math.abs(s.x) > 320 || s.y > 420 || s.y < -290; if(out){ stickers.splice(stickers.indexOf(s), 1); son("pop"); } else { var tmp = stickerChoisi; stickerChoisi = s.e; stickers.splice(stickers.indexOf(s), 1); historique.pop(); poserSticker(s.x, s.y); stickerChoisi = tmp; } pointeur.sticker = null; }
  pointeur.bas = false; stopBoucles(); sauverBientot();
}
cv.addEventListener("pointerup", lacher); cv.addEventListener("pointercancel", lacher);
cv.addEventListener("pointerleave", function(){ pointeur.dans = false; });

/* ================= les particules et les cheveux qui tombent ================= */
function animerParticules(dt){
  for(var i = parts.length - 1; i >= 0; i--){ var p = parts[i]; p.vie -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if(p.t === "goutte") p.vy += 600 * dt; if(p.t === "coeur") p.vy += 30 * dt; if(p.vie <= 0 || p.y > SOL + 20) parts.splice(i, 1); }
  if(parts.length > 400) parts.splice(0, parts.length - 400);
  for(var d = debris.length - 1; d >= 0; d--){ var b = debris[d];
    if(!b.pose){ b.vy += 18 * dt; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += b.vr; var lim = Math.abs(b.x) < 345 ? epaule(b.x) + 6 + Math.random() * 30 : SOL; if(b.y > lim){ if(Math.abs(b.x) < 345){ b.vx += b.x > 0 ? .9 : -.9; b.vy = Math.min(b.vy, 1.2); b.y = lim; b.vie -= dt * 4; if(b.vie < 0) debris.splice(d, 1); } else { b.y = Math.min(b.y, SOL); b.pose = true; } } if(b.y >= SOL) b.pose = true; }
    else { b.vie -= dt; if(b.vie <= 0) debris.splice(d, 1); } }
  // la mousse qui reste accrochée à un cheveu coupé tombe aussi
  for(var m = mousse.length - 1; m >= 0; m--){ if(mousse[m].i > mousse[m].b.n){ var u = mousse[m]; parts.push({ t: "bulle", x: u.b.px[u.b.n] || 0, y: u.b.py[u.b.n] || 0, vx: 0, vy: 80, r: u.r * .6, vie: 1, vie0: 1 }); mousse.splice(m, 1); } }
  // les cheveux sèchent tout seuls, doucement
  for(var k = 0; k < brins.length; k++) if(brins[k].wet > 0 && !(outil === "douche" && pointeur.bas)) brins[k].wet = Math.max(0, brins[k].wet - dt * .004);
}

/* ================= la boucle ================= */
var avant = performance.now(), reste = 0;
function boucleJeu(maintenant){
  var dt = Math.min(.05, (maintenant - avant) / 1000); avant = maintenant;
  if(!$("ecranSalon").hidden){
    temps += dt; reste += dt;
    if(pointeur.bas && outil !== "deco") appliquerOutil(dt);
    pointeur.px = pointeur.x; pointeur.py = pointeur.y;
    var n = 0; while(reste >= 1 / 60 && n < 3){ pas(brins); reste -= 1 / 60; n++; } if(n === 3) reste = 0;
    animerParticules(dt);
    if(expr.fin && temps > expr.fin){ expr = { t: "content", fin: 0 }; }
    if(cligne > 0) cligne -= dt; else if(Math.random() < dt * .3) cligne = .14;
    var g = cx; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(DPR * vue.s, 0, 0, DPR * vue.s, DPR * vue.ox, DPR * vue.oy);
    dessinerScene(g, client, brins, true);
  }
  requestAnimationFrame(boucleJeu);
}

/* ================= sauvegarder chaque client ================= */
function etatCompact(){
  return { b: brins.map(function(b){ var runs = [], c = null; for(var i = 0; i <= b.n; i++){ if(b.col[i] !== c){ c = b.col[i]; runs.push(i, c); } } return [b.n, +b.curl.toFixed(3), +b.frizz.toFixed(3), +b.ang0.toFixed(3), runs, b.att ? 1 : 0]; }),
    s: stickers.map(function(s){ var p = posSticker(s); return [s.e, Math.round(p.x), Math.round(p.y)]; }) };
}
function appliquerCompact(liste, e){
  if(!e || !e.b || e.b.length !== liste.length) return;
  liste.forEach(function(b, k){ var s = e.b[k]; b.n = Math.min(MAXSEG, s[0]); b.curl = s[1]; b.frizz = s[2]; b.ang0 = s[3]; if(!s[5]) b.att = null;
    var runs = s[4]; for(var r = 0; r < runs.length; r += 2){ var fin = r + 2 < runs.length ? runs[r + 2] : MAXP; for(var i = runs[r]; i < fin; i++) b.col[i] = runs[r + 1]; } placerAuRepos(b); });
}
var minuteur = null;
function sauverBientot(){ clearTimeout(minuteur); minuteur = setTimeout(sauver, 800); }
function sauver(){ if(!client) return; var e = etatCompact(); ecrire("coiffeur-client-" + client.id, JSON.stringify(e)); }
function chargerEtat(C){ try{ return JSON.parse(lire("coiffeur-client-" + C.id, "null")); }catch(e){ return null; } }

/* ================= les écrans ================= */
function montrer(id){ ["ecranClients", "ecranSalon", "ecranAlbum"].forEach(function(e){ $(e).hidden = e !== id; }); }
function portrait(C){
  var c = document.createElement("canvas"); c.width = 320; c.height = 320; var g = c.getContext("2d");
  var liste = fabriquerCheveux(C), e = chargerEtat(C); if(e) appliquerCompact(liste, e);
  var sauveSt = stickers, sauveM = mousse, sauveD = debris, sauveP = parts, sauveE = expr; stickers = []; mousse = []; debris = []; parts = []; expr = { t: "content2", fin: 0 };
  for(var i = 0; i < 160; i++) pas(liste);
  if(e && e.s) stickers = e.s.map(function(s){ return { e: s[0], x: s[1], y: s[2] }; });
  g.fillStyle = "#FFF1F7"; g.fillRect(0, 0, 320, 320); g.setTransform(.5, 0, 0, .5, 160, 140);
  dessinerScene(g, C, liste, false);
  stickers = sauveSt; mousse = sauveM; debris = sauveD; parts = sauveP; expr = sauveE;
  return c;
}
function ecranClients(){
  montrer("ecranClients"); var gr = $("grille"); gr.innerHTML = "";
  CLIENTS.forEach(function(C, k){ var b = document.createElement("button"); b.className = "client";
    b.innerHTML = "<b>" + C.nom + "</b><small>" + C.desc + "</small>"; b.onclick = function(){ ouvrir(C); }; gr.appendChild(b);
    setTimeout(function(){ b.insertBefore(portrait(C), b.firstChild); }, 30 + k * 40); });
}
function ouvrir(C){
  client = C; brins = fabriquerCheveux(C); mousse = []; debris = []; parts = []; stickers = []; historique = []; $("annuler").disabled = true;
  var e = chargerEtat(C); if(e){ appliquerCompact(brins, e); if(e.s) stickers = e.s.map(function(s){ return { e: s[0], x: s[1], y: s[2] }; }); }
  for(var i = 0; i < 160; i++) pas(brins);
  montrer("ecranSalon"); barreOutils(); options(); taille(); setTimeout(taille, 50);
  expr = { t: "content2", fin: temps + 1.5 };
  var salut = C.fille ? ["Bonjour ! Je voudrais une nouvelle coiffure !", "Coucou ! Tu me fais belle ?", "Salut ! Je veux changer de tête !"] : ["Bonjour ! Je voudrais une nouvelle coupe !", "Salut ! Tu me coupes les cheveux ?", "Bonjour ! Fais-moi beau !"];
  bulle(salut[Math.floor(Math.random() * salut.length)], 2.8);
}
$("versClients").onclick = function(){ sauver(); stopBoucles(); ecranClients(); };
$("recommencer").onclick = function(){ if(!client) return; memoriser(); var h = historique.slice(); var C = client; ecrire("coiffeur-client-" + C.id, "null"); ouvrir(C); historique = h; $("annuler").disabled = false; son("magie"); };
$("versAlbum").onclick = function(){ album(); };
$("albumRetour").onclick = function(){ ecranClients(); };

/* ---- « Terminé ! » : le client se regarde, adore, et on prend une photo pour l'album ---- */
$("fini").onclick = function(){
  if(!client) return; sauver();
  expr = { t: "rire", fin: temps + 3 }; son("bravo");
  var p = ["Waouh ! J'adore !", "Trop beau ! Merci !", "C'est génial !", "Je suis trop content" + (client.fille ? "e" : "") + " !", "Magnifique !"];
  bulle(p[Math.floor(Math.random() * p.length)], 3);
  for(var i = 0; i < 18; i++) parts.push({ t: "coeur", e: ["💖", "✨", "⭐", "💕"][i % 4], x: (Math.random() - .5) * 500, y: 100 + Math.random() * 200, vx: (Math.random() - .5) * 40, vy: -80 - Math.random() * 120, r: 30 + Math.random() * 20, vie: 2.5, vie0: 2.5 });
  setTimeout(function(){ photo(); }, 900);
};
function photo(){
  var c = document.createElement("canvas"); c.width = 480; c.height = 520; var g = c.getContext("2d");
  var sauveP = parts; parts = [];
  g.setTransform(.72, 0, 0, .72, 240, 250); dessinerScene(g, client, brins, false); parts = sauveP;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "rgba(255,255,255,.92)"; g.fillRect(0, 470, 480, 50); g.fillStyle = "#3A2350"; g.font = "bold 26px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText("💇 " + client.nom + " · " + new Date().toLocaleDateString("fr-CH"), 240, 504);
  var url = c.toDataURL("image/jpeg", .82), liste = [];
  try{ liste = JSON.parse(lire("coiffeur-album", "[]")); }catch(e){}
  liste.unshift({ u: url, n: client.nom, d: Date.now() });
  while(liste.length > 30) liste.pop();
  while(!ecrire("coiffeur-album", JSON.stringify(liste)) && liste.length > 1) liste.pop();
  son("photo"); var f = $("flash"); f.classList.add("on"); setTimeout(function(){ f.classList.remove("on"); }, 60);
  setTimeout(function(){ bulle("📸 La photo est dans ton album !", 2.4); }, 600);
}
function album(){
  montrer("ecranAlbum"); var box = $("photos"), liste = [];
  try{ liste = JSON.parse(lire("coiffeur-album", "[]")); }catch(e){}
  if(!liste.length){ box.innerHTML = '<p class="vide">Pas encore de photo.<br>Coiffe un client, puis appuie sur « ✨ Terminé ! » 📸</p>'; return; }
  box.innerHTML = "";
  liste.forEach(function(p, k){ var d = document.createElement("div"); d.className = "photo";
    d.innerHTML = '<img alt="' + p.n + '" src="' + p.u + '"><div><span>' + p.n + '</span><span><a download="coiffure-' + p.n + '.jpg" href="' + p.u + '">💾</a> <button aria-label="Supprimer">🗑️</button></span></div>';
    d.querySelector("button").onclick = function(){ liste.splice(k, 1); ecrire("coiffeur-album", JSON.stringify(liste)); album(); };
    box.appendChild(d); });
}

ecranClients();
requestAnimationFrame(boucleJeu);
window.__coif = { get brins(){ return brins; }, CLIENTS: CLIENTS, ouvrir: ouvrir, pas: function(n){ for(var i = 0; i < n; i++) pas(brins); }, set outil(o){ outil = o; barreOutils(); options(); }, pointeur: pointeur, appliquer: appliquerOutil, set sabot(v){ sabot = v; }, set couleur(c){ couleurChoisie = c; }, poserSticker: poserSticker, get debris(){ return debris; }, get mousse(){ return mousse; } };
})();

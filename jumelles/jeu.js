/* Les lettres jumelles b d p : apprendre à ne plus les confondre.
   Une petite histoire pour chaque lettre (b : le bâton puis le ballon ; d : le rond puis le bâton ; p : la jambe sous la ligne),
   le tracé dans le bon sens avec le doigt, la chasse aux lettres et le premier son des mots.
   Les voix des mots viennent du jeu « Je répète ! » (../parler/sons). */
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); };
function lire(k, d){ try{ var v = localStorage.getItem(k); return v === null ? d : v; }catch(e){ return d; } }
function ecrire(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function slug(t){ return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
function hasard(l){ return l[Math.floor(Math.random() * l.length)]; }
function melanger(l){ l = l.slice(); for(var i = l.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
var attendre = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };

/* ---------- les lettres (dans une boîte de 104 × 150 : la ligne du haut à 62, la ligne du bas à 112) ---------- */
var VENTRE_D = "M30 87 C30 58 74 58 74 87 C74 116 30 116 30 87";   // le ventre à droite du bâton (b, p)
var VENTRE_G = "M74 87 C74 58 30 58 30 87 C30 116 74 116 74 87";   // le ventre à gauche du bâton (d)
var LETTRES = {
  b: { couleur: "#3D7BD9", traits: ["M30 12 L30 112", VENTRE_D], mot: "ballon", e: "🎈",
       histoire: '<b>b</b> : d\'abord le grand <b>bâton</b> 🦯, puis le <b>ventre</b>.<br><span class="big">🎈</span> b comme <b>ballon</b> : le bâton, puis le ballon !' },
  d: { couleur: "#E5484D", traits: [VENTRE_G, "M74 12 L74 112"], mot: "dé", e: "🎲",
       histoire: '<b>d</b> : d\'abord le <b>rond</b>, puis le grand <b>bâton</b> 🦯.<br><span class="big">🎲</span> d comme <b>dé</b> : le dé, puis le bâton !' },
  p: { couleur: "#2E9E5B", traits: ["M30 62 L30 140", VENTRE_D], mot: "pied", e: "🦶",
       histoire: '<b>p</b> : le bâton <b>descend sous la ligne</b>, comme une jambe, et le ventre est en haut.<br><span class="big">🦶</span> p comme <b>pied</b> !' }
};
var MOTS = {
  b: [["ballon", "🎈"], ["banane", "🍌"], ["bébé", "👶"], ["bateau", "⛵"], ["bougie", "🕯️"], ["bonbon", "🍬"], ["baleine", "🐳"], ["bus", "🚌"]],
  d: [["dé", "🎲"], ["dauphin", "🐬"], ["dinosaure", "🦕"], ["dent", "🦷"], ["dragon", "🐉"], ["douche", "🚿"], ["doigt", "☝️"]],
  p: [["pomme", "🍎"], ["poule", "🐔"], ["pain", "🍞"], ["poisson", "🐟"], ["papillon", "🦋"], ["pied", "🦶"], ["poire", "🍐"], ["pizza", "🍕"], ["pingouin", "🐧"]]
};
var AUTOCOLLANTS = ["🦄", "🐬", "🦖", "🐼", "🦊", "🐙", "🦋", "🐳", "🦁", "🐸", "🌈", "🍦", "🚀", "🧁", "🐝", "🐧", "🌻", "⭐"];
var BRAVOS = ["p-bravo", "p-super", "p-genial", "p-tres-bien"];
var fait = (function(){ try{ return JSON.parse(lire("jumelles-fait", "{}")); }catch(e){ return {}; } })();
function marquer(k){ fait[k] = (fait[k] || 0) + 1; ecrire("jumelles-fait", JSON.stringify(fait)); }

/* ---------- le son ---------- */
var lecteur = new Audio(), tour = 0, actx = null;
function dire(chemin){
  var monTour = tour;
  return new Promise(function(fin){
    if(monTour !== tour) return fin();
    var ok = false, finir = function(){ if(!ok){ ok = true; fin(); } };
    lecteur.onended = finir; lecteur.onerror = function(){ setTimeout(finir, 400); };
    lecteur.src = chemin; var p = lecteur.play(); if(p && p.catch) p.catch(function(){ setTimeout(finir, 400); });
    setTimeout(finir, 12000);
  });
}
var voix = function(n){ return dire("sons/" + n + ".mp3"); };
var voixParler = function(n){ return dire("../parler/sons/" + n + ".mp3?v=3"); };
function audio(){ if(!actx){ try{ actx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} } if(actx && actx.state === "suspended") actx.resume(); return actx; }
function ding(n){ var c = audio(); if(!c) return; [523, 659, 784, 1047].slice(0, n || 3).forEach(function(f, i){ var t = c.currentTime + i * .09, o = c.createOscillator(), g = c.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.15, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .32); }); }
function boup(){ var c = audio(); if(!c) return; var o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = "sine"; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(160, t + .2); g.gain.setValueAtTime(.15, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .3); }
function fete(n){ var f = $("fete"), em = ["⭐", "🎉", "🌟", "🎈", "💖", "✨"]; for(var i = 0; i < (n || 20); i++){ var s = document.createElement("span"); s.textContent = hasard(em);
  s.style.left = Math.random() * 100 + "vw"; s.style.animationDuration = (1.6 + Math.random() * 1.6) + "s"; s.style.animationDelay = Math.random() * .5 + "s"; f.appendChild(s); setTimeout(function(x){ return function(){ x.remove(); }; }(s), 3800); } }

/* ---------- dessiner une lettre ---------- */
var NS = "http://www.w3.org/2000/svg";
function el(nom, attrs, parent){ var e = document.createElementNS(NS, nom); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
function lignes(svg){
  el("rect", { x: 2, y: 2, width: 100, height: 146, rx: 10, fill: "#FFFDF6" }, svg);
  [[62, "#9FB4FF"], [112, "#9FB4FF"], [12, "#E6E9FF"], [140, "#E6E9FF"]].forEach(function(l){ el("line", { x1: 4, x2: 100, y1: l[0], y2: l[0], stroke: l[1], "stroke-width": l[1] === "#9FB4FF" ? 1.4 : 1, "stroke-dasharray": l[1] === "#9FB4FF" ? "" : "3 3" }, svg); });
}
function svgLettre(l, anime){
  var L = LETTRES[l], svg = el("svg", { viewBox: "0 0 104 150", "class": "lettreSvg" });
  lignes(svg);
  L.traits.forEach(function(d, i){
    var p = el("path", { d: d, fill: "none", stroke: L.couleur, "stroke-width": 11, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
    if(anime){ var lg = 260; p.style.strokeDasharray = lg; p.style.strokeDashoffset = lg; p.style.transition = "stroke-dashoffset 1.2s ease " + (.3 + i * 1.5) + "s"; requestAnimationFrame(function(){ requestAnimationFrame(function(){ p.style.strokeDashoffset = 0; }); }); }
  });
  return svg;
}
function mains(){
  // le truc des mains : la main gauche fait un b, la main droite fait un d
  var poing = function(sens, lettre, coul){ var s = '<svg viewBox="0 0 110 150"><g transform="' + (sens < 0 ? "translate(110 0) scale(-1 1)" : "") + '">' +
    '<rect x="16" y="8" width="20" height="74" rx="10" fill="#F3C9A6" stroke="#B07A4A" stroke-width="3"/>' +
    '<ellipse cx="56" cy="88" rx="38" ry="32" fill="#F3C9A6" stroke="#B07A4A" stroke-width="3"/>' +
    '<path d="M40 70 q16 -6 32 0 M40 88 q16 -6 32 0 M40 106 q16 -6 30 0" stroke="#B07A4A" stroke-width="2.5" fill="none"/></g>' +
    '<text x="55" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="' + coul + '" font-family="Fredoka,sans-serif">' + lettre + "</text></svg>"; return s; };
  return '<div class="mains">' + poing(1, "gauche = b", "#3D7BD9") + poing(-1, "droite = d", "#E5484D") + "</div>";
}

/* ---------- les vues ---------- */
function afficher(v){ ["vMenu", "vApprendre", "vTracer", "vChasse", "vDebut", "vBravo"].forEach(function(x){ $(x).hidden = x !== v; }); if(v === "vMenu") menu(); }
function arreter(){ tour++; try{ lecteur.pause(); }catch(e){} afficher("vMenu"); }
function menu(){ var t = { Apprendre: "apprendre", Tracer: "tracer", Chasse: "chasse", Debut: "debut" }; for(var k in t) $("f" + k).textContent = fait[t[k]] ? "⭐ ".repeat(Math.min(3, fait[t[k]])) : ""; }
function bravoFin(rejouer, cle){
  marquer(cle); var a = hasard(AUTOCOLLANTS); ecrire("parler-album", lire("parler-album", "") + a);
  $("bAuto").textContent = a; afficher("vBravo"); fete(40); ding(4); voixParler("p-bravo-tu-as-gagne-un-autocollant");
  $("bEncore").onclick = rejouer;
}
$("bMenu").onclick = arreter;
["aRetour", "tRetour", "cRetour", "dRetour"].forEach(function(id){ $(id).onclick = arreter; });

/* ---------- 1. apprendre ---------- */
var ordreA = ["b", "d", "p", "mains"], posA = 0;
function apprendre(i){
  tour++; posA = i; afficher("vApprendre");
  var box = $("aChoix"); box.innerHTML = "";
  ordreA.forEach(function(l, k){ var b = document.createElement("button"); b.textContent = l === "mains" ? "✊" : l; if(l !== "mains") b.style.color = LETTRES[l].couleur; if(k === i) b.className = "on"; b.onclick = function(){ apprendre(k); }; box.appendChild(b); });
  var l = ordreA[i], carte = $("aLettre"); carte.innerHTML = "";
  if(l === "mains"){ carte.innerHTML = mains(); $("aTexte").innerHTML = "Un truc magique : fais deux poings, avec les pouces en l'air.<br>Ta main <b>gauche</b> fait un <b style=\"color:#3D7BD9\">b</b>, ta main <b>droite</b> fait un <b style=\"color:#E5484D\">d</b>.<br>Comme dans l'alphabet : <b>b</b>, c, <b>d</b> !"; voix("mains"); }
  else { carte.appendChild(svgLettre(l, true)); $("aTexte").innerHTML = LETTRES[l].histoire; voix("l-" + l); }
  $("aSuite").textContent = i < ordreA.length - 1 ? "Suivant ▶" : "J'ai compris ! ✅";
  $("aSuite").onclick = function(){ if(i < ordreA.length - 1) apprendre(i + 1); else { marquer("apprendre"); fete(20); ding(4); setTimeout(arreter, 900); } };
  $("aRejouer").onclick = function(){ apprendre(i); };
}
$("mApprendre").onclick = function(){ audio(); apprendre(0); };

/* ---------- 2. tracer avec le doigt, dans le bon sens ---------- */
var trace = null;
function tracer(liste, n){
  tour++; afficher("vTracer");
  if(!liste){ liste = melanger(["b", "d", "p"]).concat(melanger(["b", "d", "p"])); n = 0; }
  if(n >= liste.length) return bravoFin(function(){ tracer(); }, "tracer");
  var l = liste[n], L = LETTRES[l], svg = $("tSvg"); svg.innerHTML = ""; lignes(svg);
  $("tEtoiles").textContent = "⭐".repeat(n) + "☆".repeat(liste.length - n);
  $("tCible").innerHTML = 'Trace un <b style="color:' + L.couleur + '">' + l + "</b>";
  $("tTexte").innerHTML = L.histoire;
  // le modèle en clair, avec des petites flèches
  L.traits.forEach(function(d){ el("path", { d: d, fill: "none", stroke: "#E2E5F5", "stroke-width": 15, "stroke-linecap": "round" }, svg); });
  var gTrace = el("g", {}, svg), gAide = el("g", {}, svg);
  var traits = L.traits.map(function(d){ var p = el("path", { d: d, fill: "none", stroke: "none" }, svg), lg = p.getTotalLength(), pts = [];
    for(var k = 0; k <= 50; k++){ var q = p.getPointAtLength(lg * k / 50); pts.push([q.x, q.y]); } return pts; });
  trace = { l: l, traits: traits, t: 0, i: 0, liste: liste, n: n, actif: false, gTrace: gTrace, gAide: gAide, chemin: null, fini: false };
  aideTrait();
  voix("x-" + l);
}
function aideTrait(){
  var T = trace; T.gAide.innerHTML = ""; if(T.t >= T.traits.length) return;
  var pts = T.traits[T.t], c = LETTRES[T.l].couleur;
  // des flèches pour montrer le sens
  [12, 28, 42].forEach(function(k){ var a = pts[k], b = pts[k + 2], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    el("path", { d: "M-4 -4 L3 0 L-4 4", fill: "none", stroke: "#9AA3C8", "stroke-width": 2.2, "stroke-linecap": "round", transform: "translate(" + a[0] + " " + a[1] + ") rotate(" + ang + ")" }, T.gAide); });
  var d = el("circle", { cx: pts[0][0], cy: pts[0][1], r: 8, fill: "#3FCF6A", stroke: "#fff", "stroke-width": 2.5 }, T.gAide);
  el("animate", { attributeName: "r", values: "7;10;7", dur: "1.2s", repeatCount: "indefinite" }, d);
  el("text", { x: pts[0][0], y: pts[0][1] + 3.5, "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: "#fff", "font-family": "Fredoka,sans-serif" }, T.gAide).textContent = T.t + 1;
  T.chemin = el("polyline", { points: pts[0].join(","), fill: "none", stroke: c, "stroke-width": 11, "stroke-linecap": "round", "stroke-linejoin": "round" }, T.gTrace);
  T.i = 0;
}
function versSvg(e){ var svg = $("tSvg"), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
function avancer(e){
  var T = trace; if(!T || T.fini || T.t >= T.traits.length) return;
  var p = versSvg(e), pts = T.traits[T.t], avant = T.i;
  for(var k = T.i + 1; k <= Math.min(pts.length - 1, T.i + 4); k++){ if(Math.hypot(pts[k][0] - p.x, pts[k][1] - p.y) < 14) T.i = k; }
  if(T.i !== avant){ T.chemin.setAttribute("points", pts.slice(0, T.i + 1).map(function(q){ return q.join(","); }).join(" ")); }
  if(T.i >= pts.length - 2){
    T.chemin.setAttribute("points", pts.map(function(q){ return q.join(","); }).join(" ")); T.t++; T.actif = false; ding(2);
    if(T.t >= T.traits.length){ T.fini = true; T.gAide.innerHTML = ""; fete(14); ding(4); voixParler(hasard(BRAVOS)); var L2 = T.liste, n2 = T.n + 1, tr = tour; setTimeout(function(){ if(trace === T && tr === tour) tracer(L2, n2); }, 1600); }
    else aideTrait();
  }
}
$("tSvg").addEventListener("pointerdown", function(e){
  audio(); var T = trace; if(!T || T.fini) return; var p = versSvg(e), d0 = T.traits[T.t][T.i];
  if(Math.hypot(d0[0] - p.x, d0[1] - p.y) < 16){ T.actif = true; try{ this.setPointerCapture(e.pointerId); }catch(er){} avancer(e); }
  else { boup(); var c = T.gAide.querySelector("circle"); if(c){ c.setAttribute("r", 13); setTimeout(function(){ c.setAttribute("r", 8); }, 300); } }
  e.preventDefault();
});
$("tSvg").addEventListener("pointermove", function(e){ if(trace && trace.actif) avancer(e); });
$("tSvg").addEventListener("pointerup", function(){ if(trace) trace.actif = false; });
$("tEffacer").onclick = function(){ if(trace) tracer(trace.liste, trace.n); };
$("mTracer").onclick = function(){ audio(); tracer(); };

/* ---------- 3. la chasse aux lettres ---------- */
function chasse(manche){
  tour++; var monTour = tour; manche = manche || 0; afficher("vChasse");
  var ordre = ["b", "d", "p"]; if(manche >= 3) return bravoFin(function(){ chasse(0); }, "chasse");
  var cible = ordre[manche], autres = ordre.filter(function(x){ return x !== cible; }), nb = 5;
  var cases = []; for(var i = 0; i < 16; i++) cases.push(i < nb ? cible : hasard(autres)); cases = melanger(cases);
  $("cEtoiles").textContent = "⭐".repeat(manche) + "☆".repeat(3 - manche);
  $("cCible").innerHTML = 'Trouve tous les <b style="color:' + LETTRES[cible].couleur + '">' + cible + "</b>";
  var g = $("cGrille"); g.innerHTML = ""; var trouves = 0;
  cases.forEach(function(l){ var b = document.createElement("button"); b.textContent = l;
    b.onclick = function(){ if(b.classList.contains("bon") || monTour !== tour) return;
      if(l === cible){ b.classList.add("bon"); b.style.color = LETTRES[l].couleur; ding(2); trouves++;
        if(trouves === nb){ fete(16); ding(4); voixParler(hasard(BRAVOS)); setTimeout(function(){ if(monTour === tour) chasse(manche + 1); }, 1400); } }
      else { b.classList.remove("faux"); void b.offsetWidth; b.classList.add("faux"); boup(); voix("c-" + l); } };
    g.appendChild(b); });
  voix("t-" + cible);
}
$("mChasse").onclick = function(){ audio(); chasse(0); };

/* ---------- 4. le premier son : ballon commence par b, d ou p ? ---------- */
function debut(liste, n){
  tour++; var monTour = tour; afficher("vDebut");
  if(!liste){ var tous = []; ["b", "d", "p"].forEach(function(l){ MOTS[l].forEach(function(m){ tous.push({ l: l, m: m[0], e: m[1] }); }); }); liste = melanger(tous).slice(0, 8); n = 0; }
  if(n >= liste.length) return bravoFin(function(){ debut(); }, "debut");
  var Q = liste[n];
  $("dEtoiles").textContent = "⭐".repeat(n) + "☆".repeat(liste.length - n);
  $("dImage").textContent = Q.e; $("dImage").classList.remove("hop"); void $("dImage").offsetWidth; $("dImage").classList.add("hop");
  var dit = function(){ return voixParler("m-" + slug(Q.m)); };
  $("dImage").onclick = dit;
  var box = $("dChoix"); box.innerHTML = ""; var essais = 0;
  ["b", "d", "p"].forEach(function(l){ var b = document.createElement("button"); b.textContent = l; b.style.color = LETTRES[l].couleur;
    b.onclick = async function(){ if(monTour !== tour) return;
      if(l === Q.l){ b.classList.add("on"); ding(3); fete(8); await voixParler(hasard(BRAVOS)); if(monTour === tour) debut(liste, n + 1); }
      else { essais++; b.style.opacity = .35; boup(); await voix("c-" + l); if(monTour !== tour) return; await dit(); } };
    box.appendChild(b); });
  (async function(){ await dit(); if(monTour !== tour) return; if(n === 0) await voix("debut"); })();
}
$("mDebut").onclick = function(){ audio(); debut(); };

afficher("vMenu");
window.__jumelles = { LETTRES: LETTRES, get trace(){ return trace; } };
})();

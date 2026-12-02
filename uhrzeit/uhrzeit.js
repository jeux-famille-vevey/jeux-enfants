/* Die Uhrzeit : apprendre à dire l'heure en allemand (5P-8P).
   Les phrases sont enregistrées avec une voix allemande naturelle (Piper « thorsten », CC0) : sons/h3m15.mp3 = « Es ist Viertel nach drei. » */
(function(){
  "use strict";
  var $ = function(id){ return document.getElementById(id); };
  var app = $("app");
  var N = ["zwölf","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun","zehn","elf","zwölf"];
  var lire = function(k, d){ try{ var v = localStorage.getItem(k); return v === null ? d : v; }catch(e){ return d; } };
  var ecrire = function(k, v){ try{ localStorage.setItem(k, v); }catch(e){} };
  var alea = function(n){ return Math.floor(Math.random() * n); };
  var melanger = function(t){ t = t.slice(); for(var i = t.length - 1; i > 0; i--){ var j = alea(i + 1), x = t[i]; t[i] = t[j]; t[j] = x; } return t; };
  var suivanteH = function(h){ return h % 12 + 1; };
  var precedenteH = function(h){ return (h + 10) % 12 + 1; };

  /* ---------- la phrase allemande pour une heure (h de 1 à 12, m multiple de 5) ---------- */
  function mots(h, m){
    var s = suivanteH(h), H = N[h], S = N[s];
    switch(m){
      case 0: return [h === 1 ? "ein" : H, "Uhr"];
      case 5: return ["fünf", "nach", H]; case 10: return ["zehn", "nach", H]; case 15: return ["Viertel", "nach", H]; case 20: return ["zwanzig", "nach", H];
      case 25: return ["fünf", "vor", "halb", S]; case 30: return ["halb", S]; case 35: return ["fünf", "nach", "halb", S];
      case 40: return ["zwanzig", "vor", S]; case 45: return ["Viertel", "vor", S]; case 50: return ["zehn", "vor", S]; case 55: return ["fünf", "vor", S];
    }
  }
  function phrase(h, m){ return mots(h, m).join(" "); }
  function couleur(mot){ var c = { nach:"mot-nach", vor:"mot-vor", halb:"mot-halb", Viertel:"mot-viertel" }[mot]; return c ? '<span class="' + c + '">' + mot + "</span>" : mot; }
  function phraseHTML(h, m){ return "Es ist " + mots(h, m).map(couleur).join(" ") + "."; }
  function heureFR(h, m){
    var s = suivanteH(h), hh = function(x){ return x + (x === 1 ? " heure" : " heures"); };
    if(m === 0) return hh(h); if(m === 15) return hh(h) + " et quart"; if(m === 30) return hh(h) + " et demie";
    if(m === 45) return hh(s) + " moins le quart"; if(m >= 40) return hh(s) + " moins " + (60 - m);
    return hh(h) + " " + m;
  }
  function digital(h, m){ return h + ":" + (m < 10 ? "0" : "") + m; }
  function cle(h, m){ return "h" + h + "m" + (m < 10 ? "0" : "") + m; }
  function pourquoi(h, m){
    var s = suivanteH(h);
    if(m === 0) return "La grande aiguille est sur le <b>12</b> : on dit le nombre et <b>Uhr</b>" + (h === 1 ? " (et pour 1 h : <b>ein Uhr</b>, pas « eins Uhr »)." : ".");
    if(m === 30) return "La grande aiguille est sur le <b>6</b> : c'est la demie. ⚠️ En allemand on dit l'heure <b>qui vient</b> : " + digital(h, 30) + " = <b>halb " + N[s] + "</b> (la moitié vers " + s + ").";
    if(m === 15) return "La grande aiguille est sur le <b>3</b> : un quart <b>après</b> " + h + " → <b>Viertel nach " + N[h] + "</b>.";
    if(m === 45) return "La grande aiguille est sur le <b>9</b> : il manque un quart <b>avant</b> " + s + " → <b>Viertel vor " + N[s] + "</b>.";
    if(m === 25) return "Il est " + digital(h, 25) + " : il manque 5 minutes <b>avant la demie</b>, et la demie s'appelle <b>halb " + N[s] + "</b> → <b>fünf vor halb " + N[s] + "</b>.";
    if(m === 35) return "Il est " + digital(h, 35) + " : 5 minutes <b>après la demie</b> (<b>halb " + N[s] + "</b>) → <b>fünf nach halb " + N[s] + "</b>.";
    if(m < 30) return "La grande aiguille est à <b>droite</b> : on compte les minutes <b>après</b> " + h + " → <b>" + phrase(h, m) + "</b>.";
    return "La grande aiguille est à <b>gauche</b> : il manque " + (60 - m) + " minutes <b>avant</b> " + s + " → <b>" + phrase(h, m) + "</b>.";
  }

  /* ---------- le son ---------- */
  var sons = {}, sonCourant = null;
  function jouer(nom){ try{ if(sonCourant){ sonCourant.pause(); } var a = sons[nom] || (sons[nom] = new Audio("sons/" + nom + ".mp3")); a.currentTime = 0; a.play().catch(function(){}); sonCourant = a; }catch(e){} }
  function bip(bon){ try{ var A = window.AudioContext || window.webkitAudioContext; bip.ac = bip.ac || new A(); var c = bip.ac, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = "triangle"; (bon ? [660, 990] : [300, 220]).forEach(function(f, i){ o.frequency.setValueAtTime(f, t + i * .1); }); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .35);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .4); }catch(e){} }

  /* ---------- l'horloge (SVG) ---------- */
  function svgHorloge(h, m, opt){
    opt = opt || {};
    var s = '<svg viewBox="0 0 240 240" role="img" aria-label="Horloge ' + digital(h, m) + '">';
    s += '<circle cx="120" cy="120" r="112" fill="#FFF8E7" stroke="#FFD23F" stroke-width="8"/>';
    if(opt.aide){
      s += '<path d="M120 120 L120 14 A106 106 0 0 1 120 226Z" fill="#4CC9F0" opacity=".22"/><path d="M120 120 L120 226 A106 106 0 0 1 120 14Z" fill="#FF6F9F" opacity=".22"/>';
      s += '<text x="170" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="#1C86B0" font-family="Fredoka,sans-serif">nach</text><text x="70" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="#C2386A" font-family="Fredoka,sans-serif">vor</text>';
      s += '<text x="120" y="196" text-anchor="middle" font-size="14" font-weight="700" fill="#2E9E5B" font-family="Fredoka,sans-serif">halb</text>';
    }
    for(var i = 0; i < 60; i++){ var a = i * Math.PI / 30, l = i % 5 ? 6 : 12, r1 = 104, r2 = r1 - l;
      s += '<line x1="' + (120 + Math.sin(a) * r1).toFixed(1) + '" y1="' + (120 - Math.cos(a) * r1).toFixed(1) + '" x2="' + (120 + Math.sin(a) * r2).toFixed(1) + '" y2="' + (120 - Math.cos(a) * r2).toFixed(1) + '" stroke="#1D2357" stroke-width="' + (i % 5 ? 1.5 : 3) + '"/>'; }
    for(var n = 1; n <= 12; n++){ var b = n * Math.PI / 6; s += '<text x="' + (120 + Math.sin(b) * 76).toFixed(1) + '" y="' + (120 - Math.cos(b) * 76 + 8).toFixed(1) + '" text-anchor="middle" font-size="23" font-weight="700" fill="#1D2357" font-family="Fredoka,sans-serif">' + n + "</text>"; }
    if(opt.minutes) for(var k = 0; k < 12; k++){ var c = k * Math.PI / 6; s += '<text x="' + (120 + Math.sin(c) * 122).toFixed(1) + '" y="' + (120 - Math.cos(c) * 122 + 4).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#C9CCF2" font-family="Fredoka,sans-serif">' + (k * 5) + "</text>"; }
    var ah = ((h % 12) + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
    s += '<line class="aH" x1="120" y1="120" x2="' + (120 + Math.sin(ah) * 50).toFixed(1) + '" y2="' + (120 - Math.cos(ah) * 50).toFixed(1) + '" stroke="#1D2357" stroke-width="10" stroke-linecap="round"/>';
    s += '<line class="aM" x1="120" y1="120" x2="' + (120 + Math.sin(am) * 86).toFixed(1) + '" y2="' + (120 - Math.cos(am) * 86).toFixed(1) + '" stroke="#FF6F9F" stroke-width="6" stroke-linecap="round"/>';
    if(opt.interactif) s += '<circle cx="' + (120 + Math.sin(am) * 86).toFixed(1) + '" cy="' + (120 - Math.cos(am) * 86).toFixed(1) + '" r="11" fill="#FF6F9F" stroke="#fff" stroke-width="3"/>';
    return s + '<circle cx="120" cy="120" r="7" fill="#FFD23F" stroke="#1D2357" stroke-width="2"/></svg>';
  }
  // une horloge qu'on règle en tournant la grande aiguille (la petite suit toute seule)
  function horlogeReglable(box, h, m, opt, change){
    var etat = { h:h, m:m };
    var div = document.createElement("div"); div.className = "horlogeBox"; box.appendChild(div);
    var zone = document.createElement("div"); zone.style.width = "100%"; zone.style.display = "flex"; zone.style.justifyContent = "center"; div.appendChild(zone);
    var ctrl = document.createElement("div"); ctrl.className = "ctrl";
    ctrl.innerHTML = '<button data-d="-1" aria-label="Une heure de moins">◀ heure</button><button data-m="-5" aria-label="5 minutes de moins">−5 min</button><button data-m="5" aria-label="5 minutes de plus">+5 min</button><button data-d="1" aria-label="Une heure de plus">heure ▶</button>';
    div.appendChild(ctrl);
    function dessiner(){ zone.innerHTML = svgHorloge(etat.h, etat.m, Object.assign({ interactif:true }, opt)); }
    function bouger(dm){ var t = (etat.h % 12) * 60 + etat.m + dm; t = ((t % 720) + 720) % 720; etat.h = Math.floor(t / 60) || 12; etat.m = t % 60; dessiner(); change && change(etat.h, etat.m); }
    ctrl.addEventListener("click", function(e){ var b = e.target.closest("button"); if(!b) return; if(b.dataset.d) bouger(+b.dataset.d * 60); if(b.dataset.m) bouger(+b.dataset.m); });
    var tire = false;
    function viser(e){
      var svg = zone.querySelector("svg"), r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 240 - 120, y = (e.clientY - r.top) / r.height * 240 - 120;
      var mm = Math.round(((Math.atan2(x, -y) * 30 / Math.PI) + 60) % 60 / 5) * 5 % 60;
      if(mm === etat.m) return; var d = mm - etat.m; if(d > 30) d -= 60; if(d < -30) d += 60; bouger(d);
    }
    zone.addEventListener("pointerdown", function(e){ tire = true; try{ zone.setPointerCapture(e.pointerId); }catch(er){} viser(e); e.preventDefault(); });
    zone.addEventListener("pointermove", function(e){ if(tire) viser(e); });
    zone.addEventListener("pointerup", function(){ tire = false; }); zone.addEventListener("pointercancel", function(){ tire = false; });
    dessiner();
    return { get:function(){ return { h:etat.h, m:etat.m }; }, set:function(h2, m2){ etat.h = h2; etat.m = m2; dessiner(); change && change(h2, m2); }, aide:function(v){ opt.aide = v; dessiner(); } };
  }

  /* ---------- les leçons ---------- */
  var LECONS = [
    { titre:"Wie spät ist es ? Les heures pile", e:"🕒", aide:false,
      texte:'Pour demander l\'heure, on dit <b>Wie spät ist es ?</b> <button class="hautparleur" data-son="wie-spaet">🔊</button> ou <b>Wie viel Uhr ist es ?</b> <button class="hautparleur" data-son="wie-viel-uhr">🔊</button><br>On répond : <b>Es ist …</b> (= il est …).<br><br>Quand la grande aiguille est sur le <b>12</b>, on dit le nombre puis <b>Uhr</b> : <b>Es ist drei Uhr.</b><div class="piege">⚠️ Pour 1 heure, on dit <b>ein Uhr</b> (et pas « eins Uhr »).</div>',
      ex:[[3,0],[1,0],[7,0],[12,0]], tache:[5,0] },
    { titre:"nach = après", e:"➡️", aide:true,
      texte:'Quand la grande aiguille est du côté <b style="color:var(--nach)">droit</b> (entre le 12 et le 6), on compte les minutes <b style="color:var(--nach)">après</b> l\'heure : <b>nach</b>.<br><br><b>fünf nach drei</b> = 5 minutes après 3 heures = 3 h 05.',
      ex:[[3,5],[3,10],[3,20],[8,10]], tache:[6,20] },
    { titre:"Viertel = le quart", e:"🍰", aide:true,
      texte:'<b>Viertel</b> veut dire <b>quart</b> (15 minutes).<br><br><b>Viertel nach drei</b> = un quart après 3 heures = 3 h 15.<br><b>Viertel vor vier</b> = un quart avant 4 heures = 3 h 45 (4 h moins le quart).',
      ex:[[3,15],[3,45],[10,15],[10,45]], tache:[7,45] },
    { titre:"vor = avant", e:"⬅️", aide:true,
      texte:'Quand la grande aiguille est du côté <b style="color:var(--vor)">gauche</b> (entre le 6 et le 12), on dit combien de minutes il manque <b style="color:var(--vor)">avant</b> l\'heure suivante : <b>vor</b>.<br><br><b>zehn vor vier</b> = 10 minutes avant 4 heures = 3 h 50 (4 h moins 10).',
      ex:[[3,40],[3,50],[3,55],[11,50]], tache:[2,55] },
    { titre:"halb : le grand piège !", e:"⚠️", aide:true,
      texte:'<b>halb</b> veut dire <b>demi</b>. Mais attention :<div class="piege">En allemand, on dit l\'heure <b>qui vient</b> !<br><b>halb drei</b> = « la moitié vers trois » = <b>2 h 30</b> (et pas 3 h 30 !)</div>Le truc : <b>halb + le nombre</b>, puis tu enlèves une heure. <b>halb acht</b> → 7 h 30.',
      ex:[[2,30],[6,30],[12,30],[9,30]], tache:[7,30] },
    { titre:"Autour de la demie", e:"🎯", aide:true,
      texte:'Juste avant et juste après la demie, on se repère avec <b>halb</b> :<br><br><b>fünf vor halb drei</b> = 5 minutes avant 2 h 30 = <b>2 h 25</b>.<br><b>fünf nach halb drei</b> = 5 minutes après 2 h 30 = <b>2 h 35</b>.<br><br><small style="color:var(--doux)">(Certains disent aussi « fünfundzwanzig nach zwei », mais à l\'école on apprend surtout la façon avec <b>halb</b>.)</small>',
      ex:[[2,25],[2,35],[8,25],[8,35]], tache:[4,35] },
    { titre:"Bonus : l'heure de la gare", e:"🚆", digital:true,
      texte:'À la gare, à la radio ou sur un téléphone, on dit l\'heure <b>de 0 à 24</b>, comme elle est écrite. C\'est facile : <b>l\'heure + Uhr + les minutes</b>.<br><br><span class="digital">14:30</span> = <b>Es ist vierzehn Uhr dreissig.</b><br><span class="digital">7:00</span> = <b>Es ist sieben Uhr.</b>',
      dig:[["d0700","07:00","sieben Uhr"],["d0910","09:10","neun Uhr zehn"],["d1200","12:00","zwölf Uhr"],["d1430","14:30","vierzehn Uhr dreissig"],["d1605","16:05","sechzehn Uhr fünf"],["d1815","18:15","achtzehn Uhr fünfzehn"],["d2045","20:45","zwanzig Uhr fünfundvierzig"],["d2150","21:50","einundzwanzig Uhr fünfzig"]] }
  ];
  var faites = (function(){ try{ return JSON.parse(lire("uhrzeit-lecons", "[]")); }catch(e){ return []; } })();
  function marquerFaite(i){ if(faites.indexOf(i) < 0){ faites.push(i); ecrire("uhrzeit-lecons", JSON.stringify(faites)); } }

  function afficherLecon(i){
    var L = LECONS[i]; window.scrollTo(0, 0);
    var pas = LECONS.map(function(_, k){ return '<i class="' + (k === i ? "ici" : faites.indexOf(k) >= 0 ? "fait" : "") + '"></i>'; }).join("");
    app.innerHTML = '<div class="pastilles">' + pas + '</div><h2>' + L.e + " Leçon " + (i + 1) + " : " + L.titre + '</h2><div class="lecon"><div class="boite" id="hBox"></div><div class="boite"><div class="texte">' + L.texte + '</div><div class="exemples" id="ex"></div><div id="tache"></div></div></div>' +
      '<div class="nav"><button class="rond" id="prec">◀ ' + (i ? "Leçon précédente" : "Retour") + '</button><button class="rond jaune" id="suiv">' + (i < LECONS.length - 1 ? "Leçon suivante ▶" : "Le résumé 📋") + "</button></div>";
    var phraseEl = document.createElement("div"); phraseEl.className = "phrase";
    var montrer = function(h, m){ phraseEl.innerHTML = '<button class="hautparleur" aria-label="Écouter">🔊</button><span>' + phraseHTML(h, m) + '</span><span class="fr">' + digital(h, m) + " · " + heureFR(h, m) + "</span>"; phraseEl.firstChild.onclick = function(){ jouer(cle(h, m)); }; };
    if(L.digital){
      $("hBox").innerHTML = '<div class="phrase" id="dPh" style="flex-direction:column"><span class="digital" style="font-size:2.6rem" id="dAff">14:30</span><span id="dTxt"></span></div>';
      var ex = $("ex"); L.dig.forEach(function(d, k){ var b = document.createElement("button"); b.textContent = d[1]; b.onclick = function(){ [].forEach.call(ex.children, function(x){ x.classList.remove("on"); }); b.classList.add("on"); $("dAff").textContent = d[1]; $("dTxt").innerHTML = "Es ist " + d[2] + ". " + '<button class="hautparleur">🔊</button>'; $("dTxt").lastChild.onclick = function(){ jouer(d[0]); }; jouer(d[0]); }; ex.appendChild(b); if(k === 3) b.click(); });
      marquerFaite(i);
    } else {
      var hor = horlogeReglable($("hBox"), L.ex[0][0], L.ex[0][1], { aide:L.aide }, function(h, m){ montrer(h, m); });
      $("hBox").appendChild(phraseEl); montrer(L.ex[0][0], L.ex[0][1]);
      var lab = document.createElement("label"); lab.style.cssText = "display:flex;gap:6px;align-items:center;justify-content:center;margin-top:8px;color:var(--doux)"; lab.innerHTML = '<input type="checkbox"' + (L.aide ? " checked" : "") + "> Montrer « nach / vor »"; lab.firstChild.onchange = function(){ hor.aide(this.checked); }; $("hBox").appendChild(lab);
      var exBox = $("ex"); exBox.innerHTML = '<div style="width:100%;color:var(--doux)">Clique sur un exemple :</div>';
      L.ex.forEach(function(x){ var b = document.createElement("button"); b.innerHTML = digital(x[0], x[1]); b.onclick = function(){ [].forEach.call(exBox.querySelectorAll("button"), function(y){ y.classList.remove("on"); }); b.classList.add("on"); hor.set(x[0], x[1]); jouer(cle(x[0], x[1])); }; exBox.appendChild(b); });
      var t = L.tache, tb = $("tache");
      tb.innerHTML = '<div class="tache"><p>✋ <b>À toi !</b> Tourne la grande aiguille (ou utilise les boutons) pour mettre l\'horloge sur :<br><b style="font-size:1.25rem">Es ist ' + mots(t[0], t[1]).map(couleur).join(" ") + '.</b> <button class="hautparleur" id="tSon">🔊</button></p><button class="gros vert" id="tVerif">✔️ Vérifier</button><div class="retour" id="tRet"></div></div>';
      $("tSon").onclick = function(){ jouer(cle(t[0], t[1])); };
      $("tVerif").onclick = function(){ var g = hor.get(); if(g.h === t[0] && g.m === t[1]){ $("tRet").innerHTML = '<span class="ok">🎉 Bravo, c\'est juste !</span>'; bip(true); jouer("bravo"); marquerFaite(i); } else { $("tRet").innerHTML = '<span class="non">Pas encore… L\'horloge montre ' + digital(g.h, g.m) + ' = « ' + phrase(g.h, g.m) + ' ». Essaie encore !</span>'; bip(false); } };
    }
    [].forEach.call(app.querySelectorAll("[data-son]"), function(b){ b.onclick = function(){ jouer(b.dataset.son); }; });
    $("prec").onclick = function(){ i ? afficherLecon(i - 1) : accueil(); };
    $("suiv").onclick = function(){ i < LECONS.length - 1 ? afficherLecon(i + 1) : resume(); };
  }
  function resume(){
    window.scrollTo(0, 0);
    var lignes = [0,5,10,15,20,25,30,35,40,45,50,55].map(function(m){ return '<tr><td>' + digital(3, m) + '</td><td>Es ist ' + mots(3, m).map(couleur).join(" ") + '.</td><td><button class="hautparleur" data-son="' + cle(3, m) + '">🔊</button></td></tr>'; }).join("");
    app.innerHTML = '<h2>📋 Le résumé : toutes les heures autour de 3 heures</h2><div class="lecon"><div class="boite" id="hBox"></div><div class="boite"><table class="recap">' + lignes + '</table></div></div><div class="nav"><button class="rond" id="prec">◀ Les leçons</button><button class="rond jaune" id="suiv">🎯 Aux exercices !</button></div>';
    $("hBox").innerHTML = svgHorloge(3, 0, { aide:true, minutes:true }) + '<p class="texte" style="text-align:center">À <b style="color:var(--nach)">droite</b> : <b>nach</b> · à <b style="color:var(--vor)">gauche</b> : <b>vor</b><br>Sur le 6 : <b style="color:var(--halb)">halb</b> + l\'heure <b>qui vient</b></p>';
    [].forEach.call(app.querySelectorAll("[data-son]"), function(b){ b.onclick = function(){ jouer(b.dataset.son); }; });
    $("prec").onclick = function(){ afficherLecon(0); }; $("suiv").onclick = accueil;
  }

  /* ---------- les exercices ---------- */
  var EXOS = [
    { id:"lire", e:"👀", nom:"Je lis l'horloge", desc:"Regarde l'horloge et choisis la bonne phrase." },
    { id:"regler", e:"✋", nom:"Je règle l'horloge", desc:"Lis (ou écoute) la phrase et mets les aiguilles." },
    { id:"ecouter", e:"🎧", nom:"J'écoute", desc:"Écoute la phrase et trouve la bonne horloge." },
    { id:"ecrire", e:"🧩", nom:"Je construis la phrase", desc:"Remets les mots dans l'ordre." }
  ];
  var NIVEAUX = [{ nom:"1 · Uhr et halb", m:[0, 30] }, { nom:"2 · + Viertel", m:[0, 15, 30, 45] }, { nom:"3 · Toutes les 5 minutes", m:[0,5,10,15,20,25,30,35,40,45,50,55] }];
  var niveau = +lire("uhrzeit-niveau", "0") || 0;
  var etoiles = (function(){ try{ return JSON.parse(lire("uhrzeit-etoiles", "{}")); }catch(e){ return {}; } })();
  var partie = null;

  function tirer(){ var m = NIVEAUX[niveau].m[alea(NIVEAUX[niveau].m.length)], h = 1 + alea(12); if(partie && partie.der === h + ":" + m) return tirer(); if(partie) partie.der = h + ":" + m; return [h, m]; }
  function voisins(h, m){ // des réponses fausses qui ressemblent (le piège de halb, nach/vor…)
    var c = [[precedenteH(h), m], [suivanteH(h), m]];
    if(m === 30) c.push([suivanteH(h), 30], [precedenteH(h), 30]);
    if(m && m !== 30) c.push([h, 60 - m], [suivanteH(h), 60 - m]);
    if(m === 15) c.push([h, 45]); if(m === 45) c.push([h, 15]);
    if(m === 25) c.push([h, 35]); if(m === 35) c.push([h, 25]);
    var ms = NIVEAUX[niveau].m; c.push([h, ms[alea(ms.length)]], [1 + alea(12), m], [h, ms[alea(ms.length)]]);
    var vus = {}, res = []; vus[h + ":" + m] = 1;
    c.forEach(function(x){ var k = x[0] + ":" + x[1]; if(vus[k] || ms.indexOf(x[1]) < 0) return; vus[k] = 1; res.push(x); });
    while(res.length < 3){ var y = [1 + alea(12), ms[alea(ms.length)]], k2 = y[0] + ":" + y[1]; if(!vus[k2]){ vus[k2] = 1; res.push(y); } }
    return melanger(res.slice(0, 6)).slice(0, 3);
  }

  function lancer(id){ partie = { id:id, n:0, bons:0, total:10 }; question(); }
  function entete(){ return '<div class="haut"><button class="rond" id="quitter">✖ Arrêter</button><span class="score">Question ' + (partie.n + 1) + " / " + partie.total + " · ✅ " + partie.bons + "</span></div>"; }
  function question(){
    window.scrollTo(0, 0);
    if(partie.n >= partie.total) return fin();
    var q = tirer(), h = q[0], m = q[1], id = partie.id, repondu = false;
    var corriger = function(bon, texte){ repondu = true; if(bon){ partie.bons++; bip(true); } else bip(false);
      $("expl").innerHTML = (bon ? '<b class="ok">🎉 Richtig ! C\'est juste.</b><br>' : '<b class="non">❌ Pas tout à fait.</b><br>') + (texte || "") + '<br><b>' + digital(h, m) + "</b> = « Es ist " + mots(h, m).map(couleur).join(" ") + ' » <button class="hautparleur" id="reEc">🔊</button><div style="margin-top:10px"><button class="gros jaune" id="apres">' + (partie.n + 1 < partie.total ? "Question suivante ▶" : "Voir mon score ⭐") + "</button></div>";
      $("expl").hidden = false; $("reEc").onclick = function(){ jouer(cle(h, m)); }; $("apres").onclick = function(){ partie.n++; question(); }; $("apres").focus();
      if(!bon || id !== "ecouter") jouer(cle(h, m)); };
    if(id === "lire"){
      var opts = melanger([[h, m]].concat(voisins(h, m)));
      app.innerHTML = '<div class="exo">' + entete() + '<p class="question">Wie spät ist es ? Choisis la bonne phrase.</p><div class="boite" style="display:flex;justify-content:center">' + svgHorloge(h, m, {}) + '</div><div class="choix" id="ch"></div><div class="explication" id="expl" hidden></div></div>';
      opts.forEach(function(o){ var b = document.createElement("button"); b.innerHTML = "Es ist " + phrase(o[0], o[1]) + "."; b.onclick = function(){ if(repondu) return; var ok = o[0] === h && o[1] === m; b.classList.add(ok ? "bon" : "faux"); if(!ok) [].forEach.call($("ch").children, function(x, k){ if(opts[k][0] === h && opts[k][1] === m) x.classList.add("bon"); }); corriger(ok, ok ? "" : pourquoi(h, m)); }; $("ch").appendChild(b); });
    } else if(id === "ecouter"){
      var opts2 = melanger([[h, m]].concat(voisins(h, m)));
      app.innerHTML = '<div class="exo">' + entete() + '<p class="question">Écoute bien, puis choisis la bonne horloge.</p><div style="text-align:center"><button class="gros jaune" id="ec">🔊 Écouter</button></div><div class="choix horloges" id="ch"></div><div class="explication" id="expl" hidden></div></div>';
      $("ec").onclick = function(){ jouer(cle(h, m)); }; setTimeout(function(){ jouer(cle(h, m)); }, 350);
      opts2.forEach(function(o){ var b = document.createElement("button"); b.innerHTML = svgHorloge(o[0], o[1], {}); b.setAttribute("aria-label", digital(o[0], o[1])); b.onclick = function(){ if(repondu) return; var ok = o[0] === h && o[1] === m; b.classList.add(ok ? "bon" : "faux"); if(!ok) [].forEach.call($("ch").children, function(x, k){ if(opts2[k][0] === h && opts2[k][1] === m) x.classList.add("bon"); }); corriger(ok, ok ? "" : "Tu as choisi " + digital(o[0], o[1]) + " = « " + phrase(o[0], o[1]) + " ». " + pourquoi(h, m)); }; $("ch").appendChild(b); });
    } else if(id === "regler"){
      var h0 = 12, m0 = 0;
      app.innerHTML = '<div class="exo">' + entete() + '<p class="question">Mets l\'horloge sur :</p><div class="phrase">Es ist ' + mots(h, m).map(couleur).join(" ") + '. <button class="hautparleur" id="ec">🔊</button></div><div class="boite" id="hBox"></div><div style="text-align:center;margin-top:12px"><button class="gros vert" id="verif">✔️ Vérifier</button></div><div class="explication" id="expl" hidden></div></div>';
      $("ec").onclick = function(){ jouer(cle(h, m)); };
      var hor = horlogeReglable($("hBox"), h0, m0, {});
      $("verif").onclick = function(){ if(repondu) return; var g = hor.get(), ok = g.h === h && g.m === m; corriger(ok, ok ? "" : "Ton horloge montre " + digital(g.h, g.m) + " = « " + phrase(g.h, g.m) + " ». " + pourquoi(h, m)); if(!ok) hor.set(h, m); };
    } else if(id === "ecrire"){
      var bons = mots(h, m), pieges = [];
      if(bons.indexOf("nach") >= 0) pieges.push("vor"); else if(bons.indexOf("vor") >= 0) pieges.push("nach"); else pieges.push(m === 0 ? "halb" : "Uhr");
      var autre = bons[bons.length - 1] === N[h] || bons[bons.length - 1] === "Uhr" ? N[suivanteH(h)] : N[h]; if(bons.indexOf(autre) < 0) pieges.push(autre);
      var tuiles = melanger(bons.concat(pieges)), pris = [];
      app.innerHTML = '<div class="exo">' + entete() + '<p class="question">Construis la phrase pour cette horloge :</p><div class="boite" style="display:flex;justify-content:center">' + svgHorloge(h, m, {}) + '</div><div class="ligneReponse" id="rep"><i style="color:var(--doux);font-weight:500">Es ist …</i></div><div class="tuiles" id="tu"></div><div style="text-align:center"><button class="gros vert" id="verif">✔️ Vérifier</button></div><div class="explication" id="expl" hidden></div></div>';
      var maj = function(){ $("rep").innerHTML = '<i style="color:var(--doux);font-weight:500">Es ist</i>' + pris.map(function(p, k){ return '<span data-k="' + k + '">' + tuiles[p] + "</span>"; }).join("");
        [].forEach.call($("tu").children, function(b, k){ b.disabled = pris.indexOf(k) >= 0; }); };
      tuiles.forEach(function(t, k){ var b = document.createElement("button"); b.textContent = t; b.onclick = function(){ if(repondu) return; pris.push(k); maj(); }; $("tu").appendChild(b); });
      $("rep").onclick = function(e){ var s = e.target.closest("span"); if(!s || repondu) return; pris.splice(+s.dataset.k, 1); maj(); };
      $("verif").onclick = function(){ if(repondu) return; var r = pris.map(function(p){ return tuiles[p]; }).join(" "), ok = r === bons.join(" "); corriger(ok, ok ? "" : "Tu as écrit « Es ist " + (r || "…") + " ». " + pourquoi(h, m)); };
    }
    $("quitter").onclick = accueil;
  }
  function fin(){
    var n = partie.bons, e = n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0, k = partie.id + "-" + niveau;
    if(e > (etoiles[k] || 0)){ etoiles[k] = e; ecrire("uhrzeit-etoiles", JSON.stringify(etoiles)); }
    if(e === 3) jouer("bravo");
    app.innerHTML = '<div class="fin"><div class="grosE">' + "★".repeat(e) + '<span style="opacity:.25">' + "★".repeat(3 - e) + '</span></div><h2 style="margin:8px 0">' + n + " / " + partie.total + (e === 3 ? " — Super ! 🎉" : e ? " — Gut gemacht !" : " — Noch einmal ! 💪") + '</h2><p class="texte">' + (e < 3 ? "Tu peux revoir les leçons, puis réessayer pour gagner 3 étoiles." : niveau < 2 ? "Tu peux essayer le niveau suivant !" : "Tu sais dire l'heure en allemand comme un champion !") + '</p><div class="nav" style="justify-content:center"><button class="rond jaune" id="encore">🔁 Encore</button>' + (e === 3 && niveau < 2 ? '<button class="rond vert" id="niv">⬆️ Niveau ' + (niveau + 2) + "</button>" : "") + '<button class="rond" id="menu">🏠 Menu</button></div></div>';
    $("encore").onclick = function(){ lancer(partie.id); }; $("menu").onclick = accueil;
    if($("niv")) $("niv").onclick = function(){ niveau++; ecrire("uhrzeit-niveau", niveau); lancer(partie.id); };
  }

  /* ---------- l'accueil ---------- */
  function accueil(){
    window.scrollTo(0, 0); partie = null;
    var nbL = faites.length;
    app.innerHTML = '<p class="intro">Apprends à dire l\'heure en <b>allemand</b> : <i>Es ist Viertel nach drei !</i> 🇩🇪 Toutes les phrases sont lues à voix haute 🔊.</p>' +
      '<div class="cartes"><button class="carte grande" id="cours"><span class="e">📖</span><b>Le cours : 7 petites leçons</b><small>Uhr, nach, vor, Viertel, halb (le piège !), l\'heure de la gare. Avec une horloge à tourner.</small><span class="etoiles" style="color:#5A3A00">' + (nbL ? "✅ " + nbL + " / " + LECONS.length + " leçons faites" : "Commence ici !") + '</span></button>' +
      '<button class="carte" id="resumeB"><span class="e">📋</span><b>Le résumé</b><small>Toutes les façons de dire l\'heure, sur une seule page.</small></button></div>' +
      '<h2>🎯 Les exercices</h2><div class="niveaux" id="niv">' + NIVEAUX.map(function(n, k){ return '<button data-n="' + k + '"' + (k === niveau ? ' class="on"' : "") + ">" + n.nom + "</button>"; }).join("") + '</div>' +
      '<div class="cartes" id="exos">' + EXOS.map(function(x){ var e = etoiles[x.id + "-" + niveau] || 0; return '<button class="carte" data-id="' + x.id + '"><span class="e">' + x.e + "</span><b>" + x.nom + "</b><small>" + x.desc + '</small><span class="etoiles">' + (e ? "★".repeat(e) + '<span style="opacity:.25">' + "★".repeat(3 - e) + "</span>" : "") + "</span></button>"; }).join("") + "</div>";
    $("cours").onclick = function(){ var p = 0; while(faites.indexOf(p) >= 0 && p < LECONS.length - 1) p++; afficherLecon(nbL >= LECONS.length ? 0 : p); };
    $("resumeB").onclick = resume;
    [].forEach.call($("niv").children, function(b){ b.onclick = function(){ niveau = +b.dataset.n; ecrire("uhrzeit-niveau", niveau); accueil(); }; });
    [].forEach.call($("exos").children, function(b){ b.onclick = function(){ lancer(b.dataset.id); }; });
  }
  accueil();
  window.__uhr = { mots:mots, phrase:phrase, voisins:function(h, m, n){ niveau = n; return voisins(h, m); } };
})();

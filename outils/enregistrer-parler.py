#!/usr/bin/env python3
"""Enregistre les voix du jeu « Je répète » (parler/sons/).
Usage : VOIX_DIR=/chemin/vers/voix python3 outils/enregistrer-parler.py"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voix_piper import RACINE, slug, enregistrer  # noqa: E402

SONS = os.path.join(RACINE, "parler", "sons")
VOIX = "siwis"  # la voix la plus claire (jessica mangeait le début des phrases : « Regarde » → « dard »)

def charger():
    code = "global.window={};require(%s);process.stdout.write(JSON.stringify({m:window.MOTS,p:window.PHRASES_PARLER,s:window.SONS,pa:window.PAIRES}))" % json.dumps(os.path.join(RACINE, "parler", "mots.js"))
    return json.loads(subprocess.run(["node", "-e", code], check=True, capture_output=True, text=True).stdout)

def main():
    d = charger(); a_faire = {}
    for k, v in d["p"].items():
        for t in (v if isinstance(v, list) else [v]):
            a_faire["p-" + slug(t)] = (t, .9)
    for niv, liste in d["m"].items():
        for w in liste:
            a_faire["c-" + slug(w["m"])] = ("Regarde ! C'est " + w["c"] + " !", .85)
            a_faire["m-" + slug(w["m"])] = (w["m"] + ".", .75)
            for (ecrit, dit) in w.get("s") or []:
                a_faire["s-" + slug(dit)] = (dit + ".", .7)
    for k, S in d["s"].items():
        a_faire["a-" + k] = (S["aide"], .85)
        a_faire["i-" + k] = (S["intro"], .85)
        for (ecrit, dit) in S["syllabes"]:
            a_faire["s-" + slug(dit)] = (dit + ".", .7)
        for w in S["mots"]:
            a_faire["c-" + slug(w["m"])] = ("Regarde ! C'est " + w["c"] + " !", .85)
            a_faire["m-" + slug(w["m"])] = (w["m"] + ".", .75)
            for (ecrit, dit) in w.get("s") or []:
                a_faire["s-" + slug(dit)] = (dit + ".", .7)
    for P in d["pa"]:
        for w in (P["a"], P["b"]):
            a_faire["m-" + slug(w["m"])] = (w["m"] + ".", .75)
            a_faire["o-" + slug(w["m"])] = ("Où est " + w["c"] + " ?", .82)
            a_faire["x-" + slug(w["m"])] = ("Ça, c'est " + w["c"] + " !", .85)
    n = 0
    for nom, (texte, v) in sorted(a_faire.items()):
        sortie = os.path.join(SONS, nom + ".mp3")
        if os.path.exists(sortie): continue
        enregistrer(texte, VOIX, v, sortie); n += 1
    print("%d nouveaux enregistrements, %d au total" % (n, len(a_faire)))

if __name__ == "__main__":
    main()

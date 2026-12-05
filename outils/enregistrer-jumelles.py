#!/usr/bin/env python3
"""Enregistre les voix du jeu « Les lettres jumelles b d p » (jumelles/sons/).
Usage : VOIX_DIR=/chemin/vers/voix python3 outils/enregistrer-jumelles.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voix_piper import RACINE, enregistrer  # noqa: E402
SONS = os.path.join(RACINE, "jumelles", "sons")
TEXTES = {
  "l-b": "Le b. D'abord le grand bâton, puis le ventre. b comme ballon : le bâton, puis le ballon !",
  "l-d": "Le d. D'abord le rond, puis le grand bâton. d comme dé : le dé, puis le bâton !",
  "l-p": "Le p. Le bâton descend sous la ligne, comme une jambe, et le ventre est en haut. p comme pied !",
  "mains": "Un truc magique : fais deux poings, avec les pouces en l'air. Ta main gauche fait un b. Ta main droite fait un d. Comme dans l'alphabet : b, c, d !",
  "debut": "Ça commence par quelle lettre ?",
}
for l in "bdp":
    TEXTES["t-" + l] = "Trouve tous les %s !" % l
    TEXTES["c-" + l] = "Ça, c'est un %s." % l
    TEXTES["x-" + l] = "Trace un %s, en partant du point vert !" % l
if __name__ == "__main__":
    n = 0
    for k, t in TEXTES.items():
        f = os.path.join(SONS, k + ".mp3")
        if os.path.exists(f) and "--tout" not in sys.argv: continue
        enregistrer(t, "siwis", .85, f); n += 1
    print(n, "enregistrements")

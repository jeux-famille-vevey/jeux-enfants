/* Les mots du jeu « Je répète ».
   { e: image, c: "c'est …" (avec l'article), m: le mot, s: syllabes [écrit, prononcé] pour les mots difficiles }
   La colonne « prononcé » sert seulement à la voix (pour qu'un petit morceau seul soit bien dit). */
window.MOTS = {
  facile: [
    { e:"🐱", c:"un chat", m:"chat" }, { e:"🐶", c:"un chien", m:"chien" }, { e:"🌙", c:"la lune", m:"lune" }, { e:"🍞", c:"du pain", m:"pain" },
    { e:"🥛", c:"du lait", m:"lait" }, { e:"🍎", c:"une pomme", m:"pomme" }, { e:"🚌", c:"un bus", m:"bus" }, { e:"🚂", c:"un train", m:"train" },
    { e:"🌸", c:"une fleur", m:"fleur" }, { e:"✋", c:"une main", m:"main" }, { e:"👃", c:"un nez", m:"nez" }, { e:"🐻", c:"un ours", m:"ours" },
    { e:"🐮", c:"une vache", m:"vache" }, { e:"🛏️", c:"un lit", m:"lit" }, { e:"🔑", c:"une clé", m:"clé" }, { e:"❤️", c:"un cœur", m:"cœur" },
    { e:"🍓", c:"une fraise", m:"fraise" }, { e:"⭐", c:"une étoile", m:"étoile" }, { e:"🐟", c:"un poisson", m:"poisson" }, { e:"🚗", c:"une voiture", m:"voiture" }
  ],
  moyen: [
    { e:"🎈", c:"un ballon", m:"ballon", s:[["bal","bal"],["lon","lon"]] }, { e:"🏠", c:"une maison", m:"maison", s:[["mai","mè"],["son","zon"]] },
    { e:"🍌", c:"une banane", m:"banane", s:[["ba","ba"],["nane","nane"]] }, { e:"🐰", c:"un lapin", m:"lapin", s:[["la","la"],["pin","pin"]] },
    { e:"🎂", c:"un gâteau", m:"gâteau", s:[["gâ","ga"],["teau","tô"]] }, { e:"👶", c:"un bébé", m:"bébé", s:[["bé","bé"],["bé","bé"]] },
    { e:"🦆", c:"un canard", m:"canard", s:[["ca","ka"],["nard","nar"]] }, { e:"🐑", c:"un mouton", m:"mouton", s:[["mou","mou"],["ton","ton"]] },
    { e:"🐷", c:"un cochon", m:"cochon", s:[["co","ko"],["chon","chon"]] }, { e:"🚲", c:"un vélo", m:"vélo", s:[["vé","vé"],["lo","lo"]] },
    { e:"⛵", c:"un bateau", m:"bateau", s:[["ba","ba"],["teau","tô"]] }, { e:"☀️", c:"le soleil", m:"soleil", s:[["so","so"],["leil","lèille"]] },
    { e:"🎩", c:"un chapeau", m:"chapeau", s:[["cha","cha"],["peau","pô"]] }, { e:"✈️", c:"un avion", m:"avion", s:[["a","a"],["vion","vion"]] },
    { e:"🍋", c:"un citron", m:"citron", s:[["ci","si"],["tron","tron"]] }, { e:"🥕", c:"une carotte", m:"carotte", s:[["ca","ka"],["rotte","rote"]] },
    { e:"🌲", c:"un sapin", m:"sapin", s:[["sa","sa"],["pin","pin"]] }, { e:"🍅", c:"une tomate", m:"tomate", s:[["to","tô"],["mate","mate"]] },
    { e:"🐔", c:"une poule", m:"poule" }, { e:"🧸", c:"un nounours", m:"nounours", s:[["nou","nou"],["nours","nourse"]] }
  ],
  difficile: [
    { e:"🥜", c:"une cacahouète", m:"cacahouète", s:[["ca","ka"],["ca","ka"],["houète","ouète"]] },
    { e:"🦋", c:"un papillon", m:"papillon", s:[["pa","pa"],["pi","pi"],["llon","yon"]] },
    { e:"🐊", c:"un crocodile", m:"crocodile", s:[["cro","kro"],["co","ko"],["dile","dile"]] },
    { e:"🐘", c:"un éléphant", m:"éléphant", s:[["é","et"],["lé","lé"],["phant","fan"]] },
    { e:"🚁", c:"un hélicoptère", m:"hélicoptère", s:[["hé","et"],["li","li"],["cop","kop"],["tère","tère"]] },
    { e:"🦕", c:"un dinosaure", m:"dinosaure", s:[["di","di"],["no","no"],["saure","sore"]] },
    { e:"🍫", c:"du chocolat", m:"chocolat", s:[["cho","cho"],["co","ko"],["lat","la"]] },
    { e:"🐌", c:"un escargot", m:"escargot", s:[["es","èss"],["car","kar"],["got","go"]] },
    { e:"💻", c:"un ordinateur", m:"ordinateur", s:[["or","or"],["di","di"],["na","na"],["teur","teur"]] },
    { e:"🦘", c:"un kangourou", m:"kangourou", s:[["kan","kan"],["gou","gou"],["rou","rou"]] },
    { e:"🦒", c:"une girafe", m:"girafe", s:[["gi","ji"],["rafe","rafe"]] },
    { e:"🐢", c:"une tortue", m:"tortue", s:[["tor","tor"],["tue","tu"]] },
    { e:"👖", c:"un pantalon", m:"pantalon", s:[["pan","pan"],["ta","ta"],["lon","lon"]] },
    { e:"🍍", c:"un ananas", m:"ananas", s:[["a","a"],["na","na"],["nas","nasse"]] },
    { e:"☂️", c:"un parapluie", m:"parapluie", s:[["pa","pa"],["ra","ra"],["pluie","plui"]] },
    { e:"🐞", c:"une coccinelle", m:"coccinelle", s:[["coc","kok"],["ci","si"],["nelle","nèle"]] },
    { e:"🍝", c:"des spaghettis", m:"spaghettis", s:[["spa","spa"],["ghet","guè"],["tis","ti"]] },
    { e:"🐧", c:"un pingouin", m:"pingouin", s:[["pin","pin"],["gouin","gouin"]] },
    { e:"🦛", c:"un hippopotame", m:"hippopotame", s:[["hip","ip"],["po","po"],["po","po"],["tame","tame"]] },
    { e:"📱", c:"un téléphone", m:"téléphone", s:[["té","té"],["lé","lé"],["phone","fone"]] }
  ]
};
window.PHRASES_PARLER = {
  aToi: "À toi ! Dis-le !", encore: "Encore une fois !", bravo: ["Bravo !", "Super !", "Génial !", "Très bien !", "Tu parles très bien !", "Waouh, bravo !"],
  difficile: "Ce mot est un peu difficile. On le coupe en petits morceaux !", morceau: "Répète après moi :", ensemble: "Maintenant, tout ensemble !",
  etoile: "Tu as gagné une étoile !", fin: "Bravo ! Tu as gagné un autocollant !", bonjour: "Bonjour ! On va jouer à répéter les mots. Écoute bien !",
  parfait: "Parfait !", ecoute: "Je t'écoute !"
};

/* ---------- Les sons à travailler (comme chez la logopédiste) ----------
   Chaque paquet : un échauffement (le bruit + des syllabes), une aide « comment faire avec la bouche », puis des mots
   avec le son au début, au milieu et à la fin. */
window.SONS = {
  s: { e:"🐍", nom:"Le S", desc:"le serpent", bruit:"serpent",
       intro:"Fais comme le serpent !", bouche:["😬","🐍","💨"],
       aide:"Pour faire le S, on serre les dents, la langue reste cachée derrière les dents, et on souffle comme un serpent qui siffle.",
       syllabes:[["sa","sa"],["so","so"],["si","si"],["sou","sou"]],
       mots:[
    { e:"☀️", c:"le soleil", m:"soleil", s:[["so","so"],["leil","lèille"]] }, { e:"👜", c:"un sac", m:"sac" }, { e:"🐭", c:"une souris", m:"souris", s:[["sou","sou"],["ris","ri"]] },
    { e:"🥗", c:"une salade", m:"salade", s:[["sa","sa"],["lade","lade"]] }, { e:"🌲", c:"un sapin", m:"sapin", s:[["sa","sa"],["pin","pin"]] },
    { e:"🌭", c:"une saucisse", m:"saucisse", s:[["sau","so"],["cisse","sisse"]] }, { e:"🍋", c:"un citron", m:"citron", s:[["ci","si"],["tron","tron"]] },
    { e:"🍒", c:"une cerise", m:"cerise", s:[["ce","seu"],["rise","rise"]] }, { e:"🧂", c:"du sel", m:"sel" }, { e:"🐒", c:"un singe", m:"singe" },
    { e:"🍭", c:"une sucette", m:"sucette", s:[["su","su"],["cette","sète"]] }, { e:"🐻", c:"un ours", m:"ours" }, { e:"🚌", c:"un bus", m:"bus" },
    { e:"☕", c:"une tasse", m:"tasse" }, { e:"🍦", c:"une glace", m:"glace" }, { e:"🐌", c:"un escargot", m:"escargot", s:[["es","ès"],["car","kar"],["got","go"]] },
    { e:"🧜‍♀️", c:"une sirène", m:"sirène", s:[["si","si"],["rène","rène"]] }, { e:"🦢", c:"un cygne", m:"cygne" }, { e:"🪣", c:"un seau", m:"seau" } ] },
  r: { e:"🦁", nom:"Le R", desc:"le lion", bruit:"moteur",
       intro:"Fais comme un petit moteur !", bouche:["🦁","🚗","💧"],
       aide:"Le R se fait tout au fond de la gorge, comme quand on fait des gargarismes avec de l'eau. La pointe de la langue reste en bas, derrière les dents. Ça ronronne comme un petit moteur !",
       syllabes:[["ra","ra"],["ro","ro"],["ri","ri"],["rou","rou"]],
       mots:[
    { e:"🐀", c:"un rat", m:"rat" }, { e:"🤖", c:"un robot", m:"robot", s:[["ro","ro"],["bot","bo"]] }, { e:"🌹", c:"une rose", m:"rose" },
    { e:"🦊", c:"un renard", m:"renard", s:[["re","reu"],["nard","nar"]] }, { e:"🍚", c:"du riz", m:"riz" }, { e:"🍇", c:"du raisin", m:"raisin", s:[["rai","rè"],["sin","zin"]] },
    { e:"🦈", c:"un requin", m:"requin", s:[["re","reu"],["quin","kin"]] }, { e:"🦏", c:"un rhinocéros", m:"rhinocéros", s:[["rhi","ri"],["no","no"],["cé","sé"],["ros","rosse"]] },
    { e:"🥕", c:"une carotte", m:"carotte", s:[["ca","ka"],["rotte","rote"]] }, { e:"🦒", c:"une girafe", m:"girafe", s:[["gi","ji"],["rafe","rafe"]] },
    { e:"🍐", c:"une poire", m:"poire" }, { e:"🌸", c:"une fleur", m:"fleur" }, { e:"🍓", c:"une fraise", m:"fraise" }, { e:"🚂", c:"un train", m:"train" },
    { e:"🍊", c:"une orange", m:"orange", s:[["o","o"],["range","ranje"]] }, { e:"🐯", c:"un tigre", m:"tigre" }, { e:"🛞", c:"une roue", m:"roue" }, { e:"🤴", c:"un roi", m:"roi" } ] },
  bp: { e:"🎈", nom:"B ou P", desc:"ballon, pomme", bruit:null,
       intro:"Pose ta main sur ton cou, et écoute bien !", bouche:["💋","✋","🕯️"],
       aide:"Pour le B et le P, on ferme bien les lèvres, puis on les ouvre d'un coup. Pour le B, la gorge vibre : pose ta main sur ton cou, ça tremble ! Pour le P, ça ne vibre pas : c'est juste un petit souffle, comme pour éteindre une bougie.",
       syllabes:[["ba","ba"],["pa","pa"],["bo","bo"],["po","po"]],
       mots:[
    { e:"🎈", c:"un ballon", m:"ballon", s:[["bal","bal"],["lon","lon"]] }, { e:"🍌", c:"une banane", m:"banane", s:[["ba","ba"],["nane","nane"]] },
    { e:"👶", c:"un bébé", m:"bébé", s:[["bé","bé"],["bé","bé"]] }, { e:"⛵", c:"un bateau", m:"bateau", s:[["ba","ba"],["teau","tô"]] },
    { e:"🕯️", c:"une bougie", m:"bougie", s:[["bou","bou"],["gie","ji"]] }, { e:"🍼", c:"un biberon", m:"biberon", s:[["bi","bi"],["be","be"],["ron","ron"]] },
    { e:"🍬", c:"un bonbon", m:"bonbon", s:[["bon","bon"],["bon","bon"]] }, { e:"🐳", c:"une baleine", m:"baleine", s:[["ba","ba"],["leine","lène"]] },
    { e:"🍎", c:"une pomme", m:"pomme" }, { e:"🐔", c:"une poule", m:"poule" }, { e:"🍞", c:"du pain", m:"pain" }, { e:"🐟", c:"un poisson", m:"poisson", s:[["poi","poi"],["sson","son"]] },
    { e:"🦋", c:"un papillon", m:"papillon", s:[["pa","pa"],["pi","pi"],["llon","yon"]] }, { e:"🦶", c:"un pied", m:"pied" },
    { e:"☂️", c:"un parapluie", m:"parapluie", s:[["pa","pa"],["ra","ra"],["pluie","plui"]] }, { e:"🐧", c:"un pingouin", m:"pingouin", s:[["pin","pin"],["gouin","gouin"]] }, { e:"🍕", c:"une pizza", m:"pizza" } ] },
  dt: { e:"🦖", nom:"D ou T", desc:"dé, tomate", bruit:null,
       intro:"Le bout de la langue tape derrière les dents !", bouche:["👅","🦷","✋"],
       aide:"Pour le D et le T, le bout de la langue tape juste derrière les dents du haut. Pour le D, ça vibre dans la gorge : pose ta main sur ton cou ! Pour le T, ça ne vibre pas, c'est juste un petit bruit sec.",
       syllabes:[["da","da"],["ta","ta"],["do","dau"],["to","to"]],
       mots:[
    { e:"🎲", c:"un dé", m:"dé" }, { e:"🐬", c:"un dauphin", m:"dauphin", s:[["dau","do"],["phin","fin"]] }, { e:"🦕", c:"un dinosaure", m:"dinosaure", s:[["di","di"],["no","no"],["saure","sore"]] },
    { e:"🦷", c:"une dent", m:"dent" }, { e:"☝️", c:"un doigt", m:"doigt" }, { e:"🐉", c:"un dragon", m:"dragon", s:[["dra","dra"],["gon","gon"]] }, { e:"🚿", c:"une douche", m:"douche" },
    { e:"🐢", c:"une tortue", m:"tortue", s:[["tor","tor"],["tue","tu"]] }, { e:"🍅", c:"une tomate", m:"tomate", s:[["to","to"],["mate","mate"]] },
    { e:"⛺", c:"une tente", m:"tente" }, { e:"📞", c:"un téléphone", m:"téléphone", s:[["té","té"],["lé","lé"],["phone","fone"]] },
    { e:"🥁", c:"un tambour", m:"tambour", s:[["tam","tan"],["bour","bour"]] }, { e:"🚕", c:"un taxi", m:"taxi", s:[["ta","ta"],["xi","ksi"]] }, { e:"🐯", c:"un tigre", m:"tigre" } ] }
};

/* ---------- Le jeu des paires : deux mots qui ne changent que d'un son ---------- */
window.PAIRES = [
  { son:"r", a:{ e:"🍚", m:"riz", c:"le riz" }, b:{ e:"🛏️", m:"lit", c:"le lit" } },
  { son:"r", a:{ e:"🛞", m:"roue", c:"la roue" }, b:{ e:"🐺", m:"loup", c:"le loup" } },
  { son:"s", a:{ e:"🪙", m:"sou", c:"le sou" }, b:{ e:"🥬", m:"chou", c:"le chou" } },
  { son:"s", a:{ e:"🍰", m:"dessert", c:"le dessert" }, b:{ e:"🏜️", m:"désert", c:"le désert" } },
  { son:"bp", a:{ e:"🛁", m:"bain", c:"le bain" }, b:{ e:"🍞", m:"pain", c:"le pain" } },
  { son:"bp", a:{ e:"🎱", m:"boule", c:"la boule" }, b:{ e:"🐔", m:"poule", c:"la poule" } },
  { son:"dt", a:{ e:"🎲", m:"dé", c:"le dé" }, b:{ e:"🍵", m:"thé", c:"le thé" } },
  { son:"dt", a:{ e:"☝️", m:"doigt", c:"le doigt" }, b:{ e:"🏠", m:"toit", c:"le toit" } },
  { son:"bd", a:{ e:"👄", m:"bouche", c:"la bouche" }, b:{ e:"🚿", m:"douche", c:"la douche" } },
  { son:"bd", a:{ e:"💍", m:"bague", c:"la bague" }, b:{ e:"🗡️", m:"dague", c:"la dague" } }
];

Object.assign(window.PHRASES_PARLER, {
  echauffement: "On s'échauffe la bouche !", fais: "Fais comme moi :", lesMots: "Maintenant, les mots !",
  pEcoute: "Écoute bien, et touche la bonne image !", pDis: "À toi ! Dis le mot avec l'étoile !", pParent: "Papa ou maman : touchez l'image que vous avez entendue.",
  pAutre: "Oh ! J'ai entendu l'autre mot ! On réessaie ?", pBravo: "Bravo ! C'est le bon mot !", champion: "Cinquante mots aujourd'hui ! Tu es un champion !"
});

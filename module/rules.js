// ================================================
// RÈGLES PURES — Les Chants de Tindalos
// ------------------------------------------------
// Fonctions et constantes sans aucune dépendance à Foundry
// (pas de `game`, `Roll`, `foundry`…) pour être testables dans Node :
// voir test/rules.test.js. Les feuilles et jets de
// chants-de-tindalos.js s'appuient sur ces fonctions.
// ================================================

// ------------------------------------------------
// CARTES PLP (niveau 1 à 4)
// ------------------------------------------------
export const CARTES_PLP = {
  1: [
    { nom: "Il faut que ça sorte",        description: "Vous devez HURLER à pleins poumons." },
    { nom: "Un au-delà rassurant",         description: "Vous devez PRIER pour votre (vos) divinité(s)." },
    { nom: "Un monde d'imbéciles",         description: "Vous devez INSULTER quelqu'un." },
    { nom: "Je suis une terreur !",        description: "Vous devez MENACER quelqu'un." },
    { nom: "Ad nauseam.",                  description: "Vous devez VOMIR immédiatement." },
    { nom: "Jérémiades",                   description: "Vous devez PLEURER à chaudes larmes." },
    { nom: "Un oeil pour un oeil.",        description: "Vous devez immédiatement DIFFAMER un interlocuteur." },
    { nom: "Le meilleur.",                 description: "Vous devez vous VANTER de vos compétences." },
    { nom: "Expiation",                    description: "Vous devez CONFESSER à haute voix une mauvaise action." },
    { nom: "Oiseau de mauvais augure.",    description: "Vous devez IMAGINER le pire à haute voix." },
    { nom: "Maître des destins",           description: "Vous devez ECRASER un insecte ou une araignée." },
    { nom: "Disque rayé",                  description: "Vous devez CRIER 10 fois un mot." },
    { nom: "Colère théâtrale",             description: "Vous devez CASSER un objet." },
    { nom: "Monologue",                    description: "Vous devez DIALOGUER avec vous-même." },
    { nom: "Gênant",                       description: "Vous devez DENIGRER la tenue vestimentaire d'un interlocuteur." },
    { nom: "Rire nerveux",                 description: "Vous devez ECLATER d'un rire incontrôlable." },
    { nom: "Chuuuuut !",                   description: "Vous devez ORDONNER aux autres de se taire." },
    { nom: "Tout m'afflige et me nuit...", description: "Vous devez vous PLAINDRE de vos malheurs." },
    { nom: "Quoi ?!",                      description: "Vous devez CRIER aux autres de parler plus fort." },
  ],
  2: [
    { nom: "Soufflet",                     description: "Vous devez GIFLER quelqu'un." },
    { nom: "Courage, fuyons !",            description: "Vous devez vous ELOIGNER tout de suite." },
    { nom: "Le nourrisson",                description: "Vous devez vous PROSTRER en position foetale." },
    { nom: "Régression infantile.",        description: "Vous devez APPELER votre maman en criant." },
    { nom: "Le courroucé",                 description: "Vous devez REDUIRE EN MIETTES un objet." },
    { nom: "Le prophète",                  description: "Vous devez ANNONCER la fin du monde en public." },
    { nom: "Bouge de là !",                description: "Vous devez BOUSCULER quelqu'un." },
    { nom: "Rage Kick",                    description: "Vous devez DONNER un coup de pied." },
    { nom: "Le flagellant",                description: "Vous devez vous PUNIR." },
    { nom: "Trop bavard",                  description: "Vous devez REVELER immédiatement un secret." },
    { nom: "Le bouquetin",                 description: "Vous devez ASSENER un coup de tête à une surface solide." },
    { nom: "J'étais là",                   description: "Vous devez LAISSER votre trace dans votre environnement." },
    { nom: "Rhéteur",                      description: "Vous devez HUMILIER un contradicteur." },
    { nom: "Le lama",                      description: "Vous devez CRACHER sur quelqu'un." },
    { nom: "Calvitie précoce",             description: "Vous devez vous ARRACHER les cheveux." },
    { nom: "Impulsion brutale.",           description: "Vous devez FRAPPER quelqu'un." },
    { nom: "Animal",                       description: "Vous devez vous GRIFFER jusqu'au sang." },
    { nom: "Au centre de l'attention",     description: "Vous devez TOUT FAIRE pour attirer l'attention sur vous." },
  ],
  3: [
    { nom: "Le Dieu de la Destruction",   description: "Vous devez DEMOLIR votre environnement immédiat." },
    { nom: "Le Prédateur",                description: "Vous devez MORDRE quelqu'un jusqu'au sang." },
    { nom: "Voeu de pauvreté",            description: "Vous devez vous DEBARASSER de toutes vos possessions de valeur." },
    { nom: "Expert pyromane",             description: "Vous devez REDUIRE EN CENDRES un lieu." },
    { nom: "Un manager efficace",         description: "Vous devez ROUER DE COUPS quelqu'un." },
    { nom: "Le Grand Prêtre",             description: "Vous devez vous PRESENTER comme le prophète d'une entité supérieure." },
    { nom: "On étouffe !",                description: "Vous devez DECHIRER vos vêtements." },
    { nom: "Dans mon cocon",              description: "Vous devez LIGOTER quelqu'un." },
    { nom: "Faust",                       description: "Vous devez PACTISER avec le Diable." },
    { nom: "Héroïsme",                    description: "Vous devez ALLER à la rencontre du danger." },
  ],
  4: [
    { nom: "Tueur de sang-froid",         description: "Vous devez ABATTRE quelqu'un qui a exprimé un désaccord avec vous." },
    { nom: "Tu ne médiras plus",          description: "Vous devez ARRACHER une langue." },
    { nom: "Colère Divine",               description: "Vous devez MASSACRER un humain ou un animal." },
    { nom: "Tu ne me feras plus d'ombre !", description: "Vous devez DEFIGURER quelqu'un." },
    { nom: "L'Haruspice",                 description: "Vous devez SACRIFIER quelqu'un à votre cause." },
    { nom: "Double-face",                 description: "Vous devez TRAHIR votre camp." },
    { nom: "Le bourreau de soi-même",     description: "Vous devez vous MUTILER gravement." },
  ],
};

// ------------------------------------------------
// BLESSURES
// ------------------------------------------------
export const MALUS_SD_BLESSURE = {
  "Superficielle": 0,
  "Legere":        0,
  "Moderee":       1,
  "Serieuse":      2,
};

export const PERTE_RESERVE_BLESSURE = {
  "Superficielle": 1,
  "Legere":        2,
  "Moderee":       4,
  "Serieuse":      6,
};

// ------------------------------------------------
// MILIEUX SOCIAUX
// ------------------------------------------------
export const LABELS_MILIEUX = {
  academie:  "Académie",
  commerce:  "Commerce",
  culture:   "Culture",
  itinerant: "Itinérant",
  laborieux: "Laborieux",
  louche:    "Louche",
  occulte:   "Occulte",
  ordre:     "Ordre",
  politique: "Politique",
  sante:     "Santé",
};

// ------------------------------------------------
// SEUIL DE DIFFICULTÉ ET PALIER PLP
// ------------------------------------------------

/**
 * Modificateur de SD dû à la Tension (feuille officielle v1.0, Manuel p. 539-540) :
 * 18-20 → +2 ; 15-17 → +1 ; 14 → 0 ; 12-13 → −1 (Tension optimale) ; 5-11 → 0 ;
 * 3-4 → +1 ; 0-2 → +2.
 */
export function modificateurSDTension(tension) {
  if (tension >= 18) return 2;
  if (tension >= 15) return 1;
  if (tension === 14) return 0;
  if (tension >= 12) return -1;
  if (tension >= 5) return 0;
  if (tension >= 3) return 1;
  return 2;
}

/** Modificateur de SD dû à la Réserve : 0 → +2 ; 1-2 → +1 ; 3+ → 0. */
export function modificateurSDReserve(reserve) {
  if (reserve <= 0) return 2;
  if (reserve <= 2) return 1;
  return 0;
}

/**
 * SD de base : 3 + modificateur de Tension + modificateur de Réserve, borné 2..7
 * (7 = arrêt cardiaque). Les blessures et les dettes de sommeil s'ajoutent
 * ensuite via `malusSD`.
 */
export function calculerSD(tension, reserve = 3) {
  return Math.min(7, Math.max(2, 3 + modificateurSDTension(tension) + modificateurSDReserve(reserve)));
}

/** Palier (niveau) de carte PLP tirée sur un jet de Maîtrise raté. */
export function calculerPalierPLP(tension) {
  if (tension >= 20) return 4;
  if (tension >= 17) return 3;
  if (tension >= 14) return 2;
  return 1;
}

/**
 * Niveau de la carte PLP piochée selon le palier (11 / 14 / 17 / 20) et les
 * points de folie (Manuel p. 65, tableau p. 94). Lignes = folie.
 */
const TABLE_NIVEAU_PLP = [
  [1, 1, 2, 2], // folie 0
  [1, 2, 2, 2], // folie 1-3
  [1, 2, 3, 3], // folie 4-5
  [1, 2, 3, 4], // folie 6-7
  [2, 3, 4, 4], // folie 8
];

export function niveauPLP(tension, folie = 0) {
  const palier = calculerPalierPLP(tension);
  const ligne = folie <= 0 ? 0 : folie <= 3 ? 1 : folie <= 5 ? 2 : folie <= 7 ? 3 : 4;
  return TABLE_NIVEAU_PLP[ligne][palier - 1];
}

/** Formule de perte de Tension d'une carte PLP selon son niveau. */
export function formulePerteTension(niveau) {
  switch (niveau) {
    case 1: return "1d3";
    case 2: return "1d6";
    case 3: return "2d6";
    case 4: return "3d6";
    default: return "1d3";
  }
}

/**
 * Rang de richesse de départ (Manuel p. 92-93, p. 98-99) : profession +
 * milieu d'origine + expérience, borné 0-10. Le « min : 1 » des expériences
 * (Surendettement, Mis à la rue) est lu comme un plancher appliqué seulement
 * si la richesse courante est ≥ 1 : un rang 0 reste 0.
 */
export function calculerRichesse({ profession = 0, origine = 0, special = "" } = {}) {
  let richesse = profession + origine;
  if (special.includes("Richesse +1")) richesse += 1;
  if (special.includes("Richesse -1") && richesse > 0) richesse = Math.max(1, richesse - 1);
  return Math.max(0, Math.min(10, richesse));
}

// ------------------------------------------------
// BLESSURES : calcul des mises à jour d'un acteur
// ------------------------------------------------

/**
 * Calcule les mises à jour à appliquer sur `system` pour une blessure.
 * @returns {{ perteReserve: number, malusSD: number, updates: object, inconscient: boolean }}
 */
export function calculerApplicationBlessure(system, typeBlessure) {
  const perteReserve = PERTE_RESERVE_BLESSURE[typeBlessure] ?? 0;
  const malusSD = MALUS_SD_BLESSURE[typeBlessure] ?? 0;
  const reserveActuelle = system.jauges?.reserve?.valeur ?? 0;
  const malusSDActuel = system.malusSD ?? 0;

  const updates = {};
  if (perteReserve > 0) {
    updates["system.jauges.reserve.valeur"] = Math.max(0, reserveActuelle - perteReserve);
  }
  if (malusSD > 0) {
    updates["system.malusSD"] = malusSDActuel + malusSD;
  }
  return {
    perteReserve,
    malusSD,
    updates,
    inconscient: reserveActuelle - perteReserve <= 0,
  };
}

// ------------------------------------------------
// XP DE FOLIE ET D'ESPOIR
// ------------------------------------------------

/**
 * Gagne `montant` XP de Folie : 8 XP → +1 Folie, −1 Maîtrise, +1 Intuition ;
 * tous les 4 XP de Folie → nouvelle Révélation (Manuel p. 63, p. 456).
 * @returns {{ updates: object, messages: string[], nouvelXP: number, nouvelleFolie: number }}
 */
export function calculerGainXPFolie(system, montant = 1) {
  const xpActuel = system.jauges?.folie?.xp ?? 0;
  const folieActuelle = system.jauges?.folie?.valeur ?? 0;
  const maitriseActuelle = system.variables?.maitrise ?? 0;
  const intuitionActuelle = system.variables?.intuition ?? 0;

  let nouvelXP = xpActuel + montant;
  let nouvelleFolie = folieActuelle;
  let nouvelleMaitrise = maitriseActuelle;
  let nouvelleIntuition = intuitionActuelle;
  const messages = [];

  // Révélation à chaque case de 4 XP franchie (1 point de Folie = 8 XP).
  const totalAvant = folieActuelle * 8 + xpActuel;
  const totalApres = totalAvant + montant;
  const revelations = Math.floor(totalApres / 4) - Math.floor(totalAvant / 4);

  while (nouvelXP >= 8) {
    nouvelXP -= 8;
    nouvelleFolie += 1;
    nouvelleMaitrise -= 1;
    nouvelleIntuition += 1;
    messages.push(`💀 <b>+1 Folie !</b> Maîtrise -1, Intuition +1`);
  }
  for (let i = 0; i < revelations; i++) {
    messages.push(`🔮 <b>Nouvelle Révélation !</b> (${4 * (Math.floor(totalAvant / 4) + i + 1)} XP de Folie)`);
  }

  const updates = { "system.jauges.folie.xp": nouvelXP };
  if (nouvelleFolie !== folieActuelle) {
    updates["system.jauges.folie.valeur"] = nouvelleFolie;
    updates["system.variables.maitrise"] = nouvelleMaitrise;
    updates["system.variables.intuition"] = nouvelleIntuition;
  }

  return { updates, messages, nouvelXP, nouvelleFolie };
}

// ------------------------------------------------
// JETS DE DÉS
// ------------------------------------------------

/**
 * Réussites d'un jet de dé(s) de base : chaque dé ≥ SD compte 1 réussite,
 * et chaque paire de 6 ajoute 1 réussite bonus.
 */
export function compterReussitesJet(valeurs, sd) {
  const nb6 = valeurs.filter((v) => v === 6).length;
  return valeurs.filter((v) => v >= sd).length + Math.floor(nb6 / 2);
}

/**
 * Dé d'Espoir (1d8 explosif) : une suite de valeurs de d8 (relances 7-8 incluses).
 * Chaque dé ≥ SD = 1 réussite ; 3 explosifs consécutifs (7-8) ou plus = +2 Espoir.
 */
export function resoudreDesEspoir(valeurs, sd) {
  let consecutifs = 0;
  for (const v of valeurs) {
    if (v >= 7) consecutifs++;
    else break;
  }
  return {
    reussites: valeurs.filter((v) => v >= sd).length,
    explosifs: consecutifs,
    bonusObtenu: consecutifs >= 3,
  };
}

/**
 * Échecs d'un jet défensif : chaque dé < SD = 1 échec, et un double 1 compte
 * comme TROIS échecs au total (Manuel p. 60 : « Le double 1 compte comme trois
 * échecs », exemple de Kovar : 2d6 « un double 1 : cela fait 3 échecs ») —
 * soit +1 par rapport aux deux échecs naturels, pas +2. Chaque paire de 1 est
 * un double : `floor(n/2)` paires, comme les paires de 6 du jet simple
 * (lecture symétrique, monotone).
 */
export function compterEchecsDefensifs(valeurs, sd) {
  let echecs = valeurs.filter((v) => v < sd).length;
  echecs += Math.floor(valeurs.filter((v) => v === 1).length / 2);
  return echecs;
}

/** Échecs restants après soustraction de la Défense et des retraits (Espoir, etc.). */
export function appliquerDefense(echecs, defense, retraits = 0) {
  return Math.max(0, echecs - defense - retraits);
}

/** Dé d'Espoir au jet défensif : chaque d8 ≥ 7 retire 1 échec. */
export function retraitsEspoirDefensif(valeurs) {
  return valeurs.filter((v) => v >= 7).length;
}

/**
 * Jet défensif complet (Manuel p. 60) : échecs bruts (dé < SD, double 1 = 3
 * échecs au total), puis retraits — valeur défensive de la caractéristique,
 * points de compétence liés au jet (socle, spécialité nommée) et retraits du
 * dé d'Espoir. Le nombre de dés est la difficulté (1 dé par dose pour
 * l'intoxication, 2 puis +1 par tour pour l'arrêt cardiaque…) : la
 * caractéristique n'ajoute pas de dés.
 * @returns {{ echecs: number, retraits: number, echecsFinaux: number }}
 */
export function resoudreJetDefensif({
  valeurs,
  sd,
  defense = 0,
  pointsSocle = 0,
  pointsSpecialite = 0,
  retraitsEspoir = 0,
}) {
  const echecs = compterEchecsDefensifs(valeurs, sd);
  const retraits = defense + pointsSocle + pointsSpecialite + retraitsEspoir;
  return { echecs, retraits, echecsFinaux: Math.max(0, echecs - retraits) };
}

// ------------------------------------------------
// JET D'ARCANES
// ------------------------------------------------

/**
 * Résultat d'un jet d'arcanes : 1 sur n'importe quel dé = catastrophe (+2 Tension),
 * sinon paliers 2-8 / 9-11 / 12-15 / 16+.
 * @returns {{ effet: string, couleur: string, tensionAjoutee: number }}
 */
export function resoudreJetArcanes({ total, contientUn = false }) {
  if (contientUn) {
    return {
      effet: "💥 Catastrophe ou Incident ! La Tension augmente de 2.",
      couleur: "#8b0000",
      tensionAjoutee: 2,
    };
  }
  if (total <= 8) return { effet: "😶 Aucun effet — la réalité résiste.", couleur: "#5c3010", tensionAjoutee: 0 };
  if (total <= 11) return { effet: "✨ Altération mineure de la réalité !", couleur: "#c87010", tensionAjoutee: 0 };
  if (total <= 15) return { effet: "🌟 Altération majeure de la réalité !", couleur: "#2d6a2d", tensionAjoutee: 0 };
  return { effet: "⭐ Altération supérieure de la réalité !", couleur: "#1a4a8a", tensionAjoutee: 0 };
}

// ------------------------------------------------
// JET DE SOMMEIL
// ------------------------------------------------

/**
 * Résout une nuit : 1d12 + Sommeil + Dettes×5 vs Tension.
 * total ≤ Tension − 10 → Nuit Blanche ; total < Tension → Nuit Atroce ;
 * sinon Nuit Complète. Toutes les 2 dettes = +1 malusSD.
 * @returns {{ type: string, typeNuit: string, tensionReveil: number, modifReserve: number,
 *             modifDettes: number, nouvelleDettes: number, updates: object,
 *             malusDetteAvant: number, malusDetteApres: number }}
 */
export function resoudreNuitSommeil({ total, tension, angoisse, reserveBase, reserveActuelle, dettes, malusSD = 0 }) {
  let type, typeNuit, tensionReveil, modifReserve, modifDettes;

  if (total <= tension - 10) {
    type = "blanche";
    typeNuit = "Nuit Blanche 😩";
    tensionReveil = angoisse + 2;
    modifReserve = -4;
    modifDettes = 2;
  } else if (total < tension) {
    type = "atroce";
    typeNuit = "Nuit Atroce 😰";
    tensionReveil = angoisse + 1;
    modifReserve = 0;
    modifDettes = 1;
  } else {
    type = "complete";
    typeNuit = "Nuit Complète 😴";
    tensionReveil = angoisse;
    modifReserve = reserveBase;
    modifDettes = -1;
  }

  const updates = {};
  updates["system.jauges.tension.valeur"] = Math.max(0, Math.min(20, tensionReveil));

  const nouvelleDettes = Math.max(0, dettes + modifDettes);
  updates["system.variables.dettesSommeil"] = nouvelleDettes;

  if (modifReserve === reserveBase) {
    updates["system.jauges.reserve.valeur"] = reserveBase;
  } else if (modifReserve < 0) {
    updates["system.jauges.reserve.valeur"] = Math.max(0, reserveActuelle + modifReserve);
  }

  const malusDetteAvant = Math.floor(dettes / 2);
  const malusDetteApres = Math.floor(nouvelleDettes / 2);
  if (malusDetteApres !== malusDetteAvant) {
    updates["system.malusSD"] = Math.max(0, malusSD + (malusDetteApres - malusDetteAvant));
  }

  return {
    type, typeNuit, tensionReveil, modifReserve, modifDettes, nouvelleDettes, updates,
    malusDetteAvant, malusDetteApres,
  };
}

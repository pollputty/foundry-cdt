// ================================================================
// Règles pures (module/rules.js) — aucune instance Foundry requise.
// ================================================================
import { test } from "node:test";
import assert from "node:assert/strict";
import * as règles from "../module/rules.js";

test("calculerSD : 3 + modificateur de Tension (18-20 +2, 15-17 +1, 14 0, 12-13 −1, 5-11 0, 3-4 +1, 0-2 +2)", () => {
  const attendu = [
    [0, 5], [2, 5],
    [3, 4], [4, 4],
    [5, 3], [10, 3], [11, 3],
    [12, 2], [13, 2],
    [14, 3],
    [15, 4], [17, 4],
    [18, 5], [20, 5],
  ];
  for (const [tension, sd] of attendu) {
    assert.equal(règles.calculerSD(tension), sd, `Tension ${tension} → SD ${sd}`);
  }
});

test("calculerSD : modificateur de Réserve (0 → +2, 1-2 → +1, 3+ → 0) et bornes 2..7", () => {
  assert.equal(règles.calculerSD(10, 0), 5, "Réserve 0 : +2");
  assert.equal(règles.calculerSD(10, 1), 4, "Réserve 1 : +1");
  assert.equal(règles.calculerSD(10, 2), 4, "Réserve 2 : +1");
  assert.equal(règles.calculerSD(10, 3), 3, "Réserve 3 : 0");
  // Contrôle croisé Manuel p. 69 : Tension 17 (+1), Réserve 1 (+1), blessure sérieuse (+2) → 7+
  assert.equal(règles.calculerSD(17, 1) + 2, 7);
  assert.equal(règles.calculerSD(20, 0), 7, "plancher haut à 7");
});

test("niveauPLP : table paliers 11/14/17/20 × points de Folie", () => {
  assert.deepEqual([11, 14, 17, 20].map(t => règles.niveauPLP(t, 0)), [1, 1, 2, 2]);
  assert.deepEqual([11, 14, 17, 20].map(t => règles.niveauPLP(t, 2)), [1, 2, 2, 2]);
  assert.deepEqual([11, 14, 17, 20].map(t => règles.niveauPLP(t, 5)), [1, 2, 3, 3]);
  assert.deepEqual([11, 14, 17, 20].map(t => règles.niveauPLP(t, 7)), [1, 2, 3, 4]);
  assert.deepEqual([11, 14, 17, 20].map(t => règles.niveauPLP(t, 8)), [2, 3, 4, 4]);
});

test("calculerPalierPLP suit les paliers 11 / 14 / 17 / 20", () => {
  const attendu = [
    [0, 1], [10, 1], [13, 1],
    [14, 2], [16, 2],
    [17, 3], [19, 3],
    [20, 4],
  ];
  for (const [tension, palier] of attendu) {
    assert.equal(règles.calculerPalierPLP(tension), palier, `Tension ${tension} → palier ${palier}`);
  }
});

test("formulePerteTension : 1d3 / 1d6 / 2d6 / 3d6", () => {
  assert.equal(règles.formulePerteTension(1), "1d3");
  assert.equal(règles.formulePerteTension(2), "1d6");
  assert.equal(règles.formulePerteTension(3), "2d6");
  assert.equal(règles.formulePerteTension(4), "3d6");
  assert.equal(règles.formulePerteTension(99), "1d3", "niveau inconnu → repli 1d3");
});

test("les cartes PLP couvrent les 4 niveaux avec des cartes décrites", () => {
  for (const niveau of [1, 2, 3, 4]) {
    const cartes = règles.CARTES_PLP[niveau];
    assert.ok(cartes.length >= 7, `niveau ${niveau} : ${cartes.length} cartes`);
    for (const carte of cartes) {
      assert.ok(carte.nom?.trim());
      assert.ok(carte.description?.trim());
    }
  }
  assert.equal(règles.CARTES_PLP[1].length, 19);
  assert.equal(règles.CARTES_PLP[2].length, 18);
  assert.equal(règles.CARTES_PLP[3].length, 10);
  assert.equal(règles.CARTES_PLP[4].length, 7);
});

test("les 10 milieux ont un libellé", () => {
  assert.equal(Object.keys(règles.LABELS_MILIEUX).length, 10);
  for (const libelle of Object.values(règles.LABELS_MILIEUX)) assert.ok(libelle.trim());
});

function systemeAvecReserve(reserve, malusSD = 0) {
  return { jauges: { reserve: { valeur: reserve, max: 20 } }, malusSD };
}

test("calculerApplicationBlessure : pertes de Réserve et malus SD par type", () => {
  const attendu = [
    ["Superficielle", 1, 0],
    ["Legere", 2, 0],
    ["Moderee", 4, 1],
    ["Serieuse", 6, 2],
  ];
  for (const [type, perte, malus] of attendu) {
    const r = règles.calculerApplicationBlessure(systemeAvecReserve(10), type);
    assert.equal(r.perteReserve, perte, `${type} : perte Réserve`);
    assert.equal(r.malusSD, malus, `${type} : malus SD`);
    assert.equal(r.updates["system.jauges.reserve.valeur"], 10 - perte);
    if (malus > 0) assert.equal(r.updates["system.malusSD"], malus);
    else assert.ok(!("system.malusSD" in r.updates), `${type} : pas de malusSD`);
    assert.equal(r.inconscient, false);
  }
});

test("calculerApplicationBlessure : cumul du malusSD et plancher de Réserve à 0", () => {
  const r = règles.calculerApplicationBlessure(systemeAvecReserve(3, 1), "Serieuse");
  assert.equal(r.updates["system.jauges.reserve.valeur"], 0);
  assert.equal(r.updates["system.malusSD"], 3);
  assert.equal(r.inconscient, true);
});

test("calculerApplicationBlessure : type inconnu = aucune mise à jour", () => {
  const r = règles.calculerApplicationBlessure(systemeAvecReserve(5), "Bidon");
  assert.deepEqual(r.updates, {});
  assert.equal(r.inconscient, false);
});

test("calculerRichesse : profession + origine + expérience, plancher 1 si un −1 s'applique, borné 0-10", () => {
  assert.equal(règles.calculerRichesse({ profession: 5 }), 5);
  assert.equal(règles.calculerRichesse({ profession: 5, special: "Richesse +1" }), 6, "Héritage");
  assert.equal(règles.calculerRichesse({ profession: 5, special: "Richesse -1" }), 4, "Surendettement / Mis à la rue");
  assert.equal(règles.calculerRichesse({ profession: 2, origine: -1, special: "Richesse -1" }), 1, "plancher 1");
  assert.equal(règles.calculerRichesse({ profession: 1, origine: -1, special: "Richesse -1" }), 0, "un rang 0 reste 0 (lecture assumée)");
  assert.equal(règles.calculerRichesse({ profession: 10, special: "Richesse +1" }), 10, "borné à 10");
});

function systemeMental({ xpFolie = 0, folie = 0, xpEspoir = 0, espoir = 0, maitrise = -3, intuition = -6 } = {}) {
  return {
    variables: { maitrise, intuition },
    jauges: {
      folie: { xp: xpFolie, valeur: folie, max: 8 },
      espoir: { xp: xpEspoir, valeur: espoir, max: 8 },
    },
  };
}

test("calculerGainXPFolie : pas de montée sous 8 XP", () => {
  const r = règles.calculerGainXPFolie(systemeMental({ xpFolie: 6 }), 1);
  assert.equal(r.nouvelXP, 7);
  assert.equal(r.nouvelleFolie, 0);
  assert.deepEqual(r.updates, { "system.jauges.folie.xp": 7 });
  assert.deepEqual(r.messages, []);
});

test("calculerGainXPFolie : 8 XP → +1 Folie, Maîtrise −1, Intuition +1, Révélation à 8 XP", () => {
  const r = règles.calculerGainXPFolie(systemeMental({ xpFolie: 7 }), 1);
  assert.equal(r.nouvelXP, 0);
  assert.equal(r.nouvelleFolie, 1);
  assert.equal(r.updates["system.jauges.folie.valeur"], 1);
  assert.equal(r.updates["system.variables.maitrise"], -4);
  assert.equal(r.updates["system.variables.intuition"], -5);
  assert.equal(r.updates["system.jauges.folie.xp"], 0);
  assert.equal(r.messages.length, 2, "1 Folie + 1 Révélation (8 XP)");
});

test("calculerGainXPFolie : 16 XP d'un coup → 2 Folies, Maîtrise −2, Intuition +2, 4 Révélations", () => {
  const r = règles.calculerGainXPFolie(systemeMental({ xpFolie: 0 }), 16);
  assert.equal(r.nouvelXP, 0);
  assert.equal(r.nouvelleFolie, 2);
  assert.equal(r.updates["system.variables.maitrise"], -5);
  assert.equal(r.updates["system.variables.intuition"], -4);
  assert.equal(r.messages.length, 6, "2 montées de Folie + 4 Révélations (4, 8, 12, 16 XP)");
});

test("calculerGainXPFolie : Révélation tous les 4 XP de Folie (Manuel p. 63)", () => {
  // 3 XP + 1 = 4 XP : une Révélation, pas de point de Folie
  let r = règles.calculerGainXPFolie(systemeMental({ xpFolie: 3 }), 1);
  assert.equal(r.nouvelleFolie, 0);
  assert.ok(r.messages.some((m) => m.includes("Nouvelle Révélation")), "Révélation à 4 XP");
  assert.ok(!r.messages.some((m) => m.includes("+1 Folie")));

  // 2 XP + 1 = 3 XP : rien
  r = règles.calculerGainXPFolie(systemeMental({ xpFolie: 2 }), 1);
  assert.ok(!r.messages.some((m) => m.includes("Nouvelle Révélation")));

  // 3 points de Folie + 7 XP (31 XP) + 1 → 32 XP : 1 Révélation + 1 Folie
  r = règles.calculerGainXPFolie(systemeMental({ folie: 3, xpFolie: 7 }), 1);
  assert.equal(r.nouvelleFolie, 4);
  assert.equal(r.messages.filter((m) => m.includes("Nouvelle Révélation")).length, 1);
});

test("calculerGainXPFolie : 20 XP depuis 5 XP → 3 montées, 1 XP restant", () => {
  const r = règles.calculerGainXPFolie(systemeMental({ xpFolie: 5, folie: 0, maitrise: 1, intuition: 2 }), 20);
  assert.equal(r.nouvelXP, 1);
  assert.equal(r.nouvelleFolie, 3);
  assert.equal(r.updates["system.variables.maitrise"], -2);
  assert.equal(r.updates["system.variables.intuition"], 5);
});

// ------------------------------------------------
// Jets de dés
// ------------------------------------------------

test("compterReussitesJet : dé ≥ SD = réussite, paire de 6 = +1", () => {
  assert.equal(règles.compterReussitesJet([4, 6, 2], 4), 2);
  assert.equal(règles.compterReussitesJet([6, 6, 1], 4), 3);
  assert.equal(règles.compterReussitesJet([6, 6, 6, 6], 4), 6, "4 six = 4 réussites + 2 paires");
  assert.equal(règles.compterReussitesJet([1, 2, 3], 4), 0);
  assert.equal(règles.compterReussitesJet([2, 3], 7), 0, "SD 7 : aucun d6 ne suffit");
});

test("resoudreDesEspoir : réussites du d8, explosions et +2 Espoir à 3 explosifs", () => {
  // d8 4 puis 2 : pas d'explosion, 4 ≥ SD 4 → 1 réussite
  let r = règles.resoudreDesEspoir([4, 2], 4);
  assert.deepEqual([r.reussites, r.explosifs, r.bonusObtenu], [1, 0, false]);

  // 8 → 3 : un seul explosif
  r = règles.resoudreDesEspoir([8, 3], 4);
  assert.deepEqual([r.reussites, r.explosifs, r.bonusObtenu], [1, 1, false]);

  // 7 → 8 → 8 → 2 : trois explosifs consécutifs → +2 Espoir
  r = règles.resoudreDesEspoir([7, 8, 8, 2], 4);
  assert.deepEqual([r.reussites, r.explosifs, r.bonusObtenu], [3, 3, true]);

  // SD 7 : seuls 7 et 8 réussissent
  r = règles.resoudreDesEspoir([6, 8, 7, 2], 7);
  assert.deepEqual([r.reussites, r.explosifs, r.bonusObtenu], [2, 0, false]);
});

test("compterEchecsDefensifs : dé < SD = échec, double 1 = 3 échecs au total (+1)", () => {
  assert.equal(règles.compterEchecsDefensifs([4, 5, 6], 4), 0);
  assert.equal(règles.compterEchecsDefensifs([3, 2, 4], 4), 2);
  assert.equal(règles.compterEchecsDefensifs([1, 1, 4], 4), 3, "double 1 = 3 échecs (Manuel p. 60)");
  assert.equal(règles.compterEchecsDefensifs([1, 1, 1, 1, 5], 4), 6, "4 échecs + 2 paires × 1, comme les paires de 6");
  assert.equal(règles.compterEchecsDefensifs([1, 2, 5], 4), 2, "un 1 isolé ne surenchérit pas");
});

test("appliquerDefense : soustrait Défense et retraits, plancher à 0", () => {
  assert.equal(règles.appliquerDefense(5, 1, 1), 3);
  assert.equal(règles.appliquerDefense(2, 2, 0), 0);
  assert.equal(règles.appliquerDefense(1, 2, 3), 0);
});

test("retraitsEspoirDefensif : chaque d8 ≥ 7 retire 1 échec", () => {
  assert.equal(règles.retraitsEspoirDefensif([7, 8, 3, 1]), 2);
  assert.equal(règles.retraitsEspoirDefensif([]), 0);
});

test("resoudreJetDefensif : échecs bruts (double 1 inclus) puis retraits, plancher à 0", () => {
  // [1, 1, 2] SD 3 : 3 échecs + 1 (double 1 = 3 au total) = 4
  let r = règles.resoudreJetDefensif({ valeurs: [1, 1, 2], sd: 3, defense: 1, pointsSocle: 2 });
  assert.deepEqual([r.echecs, r.retraits, r.echecsFinaux], [4, 3, 1]);

  r = règles.resoudreJetDefensif({ valeurs: [1, 1, 2], sd: 3, defense: 1, pointsSocle: 2, pointsSpecialite: 1, retraitsEspoir: 1 });
  assert.deepEqual([r.retraits, r.echecsFinaux], [5, 0], "tous les retraits s'additionnent, plancher à 0");

  r = règles.resoudreJetDefensif({ valeurs: [4, 5], sd: 3 });
  assert.deepEqual([r.echecs, r.retraits, r.echecsFinaux], [0, 0, 0]);

  // 1 seul dé (1 dose d'intoxication) : jamais de double 1
  r = règles.resoudreJetDefensif({ valeurs: [1], sd: 3, defense: 1 });
  assert.deepEqual([r.echecs, r.echecsFinaux], [1, 0], "VIG 2-3 : une dose unique n'intoxique jamais (option A du Manuel)");
});

// ------------------------------------------------
// Arcanes et sommeil
// ------------------------------------------------

test("resoudreJetArcanes : catastrophe sur 1 prioritaire sur les paliers", () => {
  const r = règles.resoudreJetArcanes({ total: 20, contientUn: true });
  assert.equal(r.tensionAjoutee, 2);
  assert.match(r.effet, /Catastrophe/);
  assert.equal(r.couleur, "#8b0000");
});

test("resoudreJetArcanes : paliers 2-8, 9-11, 12-15, 16+", () => {
  const paliers = [[2, "Aucun effet"], [8, "Aucun effet"], [9, "mineure"], [11, "mineure"], [12, "majeure"], [15, "majeure"], [16, "supérieure"], [30, "supérieure"]];
  for (const [total, attendu] of paliers) {
    const r = règles.resoudreJetArcanes({ total });
    assert.ok(r.effet.includes(attendu), `total ${total} → ${r.effet}`);
    assert.equal(r.tensionAjoutee, 0);
  }
});

const baseNuit = { tension: 15, angoisse: 7, reserveBase: 10, reserveActuelle: 6, dettes: 0, malusSD: 0 };

test("resoudreNuitSommeil : Nuit Blanche (total ≤ Tension − 10)", () => {
  const r = règles.resoudreNuitSommeil({ ...baseNuit, total: 5 });
  assert.equal(r.type, "blanche");
  assert.equal(r.typeNuit, "Nuit Blanche 😩");
  assert.equal(r.tensionReveil, 9);
  assert.equal(r.updates["system.jauges.tension.valeur"], 9);
  assert.equal(r.updates["system.jauges.reserve.valeur"], 2);
  assert.equal(r.nouvelleDettes, 2);
  assert.equal(r.updates["system.variables.dettesSommeil"], 2);
});

test("resoudreNuitSommeil : Nuit Blanche plancher Tension 20 et Réserve 0", () => {
  const r = règles.resoudreNuitSommeil({ ...baseNuit, total: 0, angoisse: 20, reserveActuelle: 2 });
  assert.equal(r.updates["system.jauges.tension.valeur"], 20);
  assert.equal(r.updates["system.jauges.reserve.valeur"], 0);
});

test("resoudreNuitSommeil : Nuit Atroce (Tension − 10 < total < Tension)", () => {
  const r = règles.resoudreNuitSommeil({ ...baseNuit, total: 14 });
  assert.equal(r.type, "atroce");
  assert.equal(r.tensionReveil, 8);
  assert.equal(r.modifReserve, 0);
  assert.ok(!("system.jauges.reserve.valeur" in r.updates), "Réserve inchangée");
  assert.equal(r.nouvelleDettes, 1);
});

test("resoudreNuitSommeil : Nuit Complète (total ≥ Tension) restaure la Réserve et retire une dette", () => {
  const r = règles.resoudreNuitSommeil({ ...baseNuit, total: 15, dettes: 3 });
  assert.equal(r.type, "complete");
  assert.equal(r.typeNuit, "Nuit Complète 😴");
  assert.equal(r.tensionReveil, 7);
  assert.equal(r.updates["system.jauges.reserve.valeur"], 10);
  assert.equal(r.nouvelleDettes, 2);
});

test("resoudreNuitSommeil : dettes jamais négatives", () => {
  const r = règles.resoudreNuitSommeil({ ...baseNuit, total: 20, dettes: 0 });
  assert.equal(r.nouvelleDettes, 0);
  assert.equal(r.updates["system.variables.dettesSommeil"], 0);
});

test("resoudreNuitSommeil : toutes les 2 dettes = +1 malusSD (et seulement au franchissement)", () => {
  // 1 dette → 2 dettes : +1
  let r = règles.resoudreNuitSommeil({ ...baseNuit, total: 10, dettes: 1 });
  assert.equal(r.malusDetteAvant, 0);
  assert.equal(r.malusDetteApres, 1);
  assert.equal(r.updates["system.malusSD"], 1);

  // 0 dette → 1 dette : pas de changement
  r = règles.resoudreNuitSommeil({ ...baseNuit, total: 10, dettes: 0 });
  assert.equal(r.malusDetteAvant, 0);
  assert.equal(r.malusDetteApres, 0);
  assert.ok(!("system.malusSD" in r.updates));

  // 2 dettes → 3 (nuit complète) : malusSD −1, plancher 0
  r = règles.resoudreNuitSommeil({ ...baseNuit, total: 20, dettes: 2, malusSD: 1 });
  assert.equal(r.malusDetteAvant, 1);
  assert.equal(r.malusDetteApres, 0);
  assert.equal(r.updates["system.malusSD"], 0);
});

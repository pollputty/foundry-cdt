// ================================================================
// Jets de dés complets (lancerDesD6) avec un Roll déterministe :
// vérifie le câblage des règles pures dans chants-de-tindalos.js.
// ================================================================
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { installFoundryStub } from "./helpers/foundry-stub.js";
import { RACINE } from "./helpers/repo.js";

installFoundryStub();
const { lancerDesD6, CdTFeuillePersonnage } = await import(pathToFileURL(path.join(RACINE, "module/chants-de-tindalos.js")).href);

/**
 * Remplace globalThis.Roll par une version qui consomme une file de scénarios :
 * - tableau [v1, v2, …] → dés simples (Nd6 ou 1d8), total = somme ;
 * - objet { d6: [...], d8: v } → formule `Nd6 + 1d8`.
 */
function installerDes(scenarios) {
  const file = [...scenarios];
  globalThis.Roll = class RollScenarise {
    constructor(formule) {
      this.formule = formule;
      const scenario = file.shift();
      if (scenario === undefined) throw new Error(`Aucun scénario de dé prévu pour « ${formule} »`);
      this._scenario = scenario;
    }
    async evaluate() {
      const s = this._scenario;
      if (Array.isArray(s)) {
        this.total = s.reduce((a, b) => a + b, 0);
        this.dice = [{ results: s.map((result) => ({ result })) }];
      } else {
        this.total = s.d6.reduce((a, b) => a + b, 0) + s.d8;
        this.dice = [
          { results: s.d6.map((result) => ({ result })) },
          { results: [{ result: s.d8 }] },
        ];
      }
      return this;
    }
  };
  return () => { assert.equal(file.length, 0, "tous les scénarios de dé doivent être consommés"); };
}

test("lancerDesD6 : jet simple (dé ≥ SD = réussite, paire de 6 en bonus)", async () => {
  const verifier = installerDes([[4, 6, 2]]);
  const r = await lancerDesD6(3, 4, "Test");
  verifier();
  assert.equal(r.roll.formule, "3d6");
  assert.deepEqual(r.valeurs, [4, 6, 2]);
  assert.equal(r.reussites, 2);
  assert.equal(r.nbDes, 3);
  assert.equal(r.espoirBonusObtenu, false);
});

test("lancerDesD6 : minimum 1 dé même si nbDes = 0", async () => {
  const verifier = installerDes([[5]]);
  const r = await lancerDesD6(0, 4, "Test");
  verifier();
  assert.equal(r.roll.formule, "1d6");
  assert.equal(r.nbDes, 1);
  assert.equal(r.reussites, 1);
});

test("lancerDesD6 : Espoir dépensé, d8 sans explosion", async () => {
  const verifier = installerDes([{ d6: [4, 1], d8: 5 }]);
  const r = await lancerDesD6(2, 4, "Test", true);
  verifier();
  assert.equal(r.roll.formule, "2d6 + 1d8");
  assert.deepEqual(r.espoirValeurs, [5]);
  assert.equal(r.espoirReussites, 1, "d8 5 ≥ SD 4");
  assert.equal(r.reussites, 2, "1 réussite d6 + 1 réussite d'espoir");
  assert.equal(r.espoirBonusObtenu, false);
});

test("lancerDesD6 : d8 explosif 8 → 8 → 3 (deux relances, pas de bonus)", async () => {
  const verifier = installerDes([{ d6: [2, 1], d8: 8 }, [8], [3]]);
  const r = await lancerDesD6(2, 4, "Test", true);
  verifier();
  assert.deepEqual(r.espoirValeurs, [8, 8, 3]);
  assert.equal(r.espoirReussites, 2);
  assert.equal(r.reussites, 2);
  assert.equal(r.espoirBonusObtenu, false);
});

test("lancerDesD6 : trois 7-8 consécutifs → +2 Espoir", async () => {
  const verifier = installerDes([{ d6: [2, 1], d8: 7 }, [8], [8], [2]]);
  const r = await lancerDesD6(2, 4, "Test", true);
  verifier();
  assert.deepEqual(r.espoirValeurs, [7, 8, 8, 2]);
  assert.equal(r.espoirReussites, 3);
  assert.equal(r.reussites, 3, "aucune réussite d6, 3 d'espoir");
  assert.equal(r.espoirBonusObtenu, true);
});

test("lancerDesD6 : SD 6 sur d8 explosif (8 → 1)", async () => {
  const verifier = installerDes([{ d6: [3, 3], d8: 8 }, [1]]);
  const r = await lancerDesD6(2, 6, "Test", true);
  verifier();
  assert.deepEqual(r.espoirValeurs, [8, 1]);
  assert.equal(r.espoirReussites, 1);
  assert.equal(r.reussites, 1);
  assert.equal(r.espoirBonusObtenu, false);
});

// ------------------------------------------------
// Jets défensifs câblés : intoxication et arrêt cardiaque
// ------------------------------------------------

/** Acteur minimal : VIG 3 (défense 1), socle Survie 2, SD 3. */
function acteurDefensif() {
  const updates = [];
  return {
    updates,
    actor: {
      system: {
        seuilDifficulte: 3,
        caracteristiques: { vigueur: { valeur: 3, defense: 1 } },
        jauges: { tension: { valeur: 5 }, reserve: { valeur: 5, max: 10 } },
        variables: { maitrise: 0 },
        malusSD: 0,
      },
      items: [
        { type: "competence", name: "Survie", system: { categorie: "socle", cle: "survie", valeur: 2 } },
      ],
      update: async (u) => { updates.push(u); },
    },
  };
}

/** Exécute une méthode de fiche avec DialogV2.wait et ChatMessage.create simulés. */
async function avecDialogue(doses, methode, thisArg, ...args) {
  const dialogOrig = globalThis.foundry.applications.api.DialogV2.wait;
  const chatOrig = globalThis.ChatMessage.create;
  const messages = [];
  globalThis.foundry.applications.api.DialogV2.wait = async () => (doses === null ? null : { doses });
  globalThis.ChatMessage.create = async (m) => { messages.push(m); return {}; };
  try {
    await methode.call(thisArg, ...args);
  } finally {
    globalThis.foundry.applications.api.DialogV2.wait = dialogOrig;
    globalThis.ChatMessage.create = chatOrig;
  }
  return messages;
}

const substanceAlcool = {
  name: "Alcool",
  system: {
    seuilSurdose: 1, effetTension: 1, effetReserve: "", effetSommeil: 0, effetSpecial: "",
    intoReserve: 0, intoMaitrise: 0, intoSD: 0, intoSpecial: "",
  },
};

test("_consommerSubstance : 1 dé par dose, puis retrait de la défense VIG et du socle Survie", async () => {
  const { actor, updates } = acteurDefensif();
  const verifier = installerDes([[1, 1, 1]]); // 3 doses → 3d6
  const messages = await avecDialogue(3, CdTFeuillePersonnage.prototype._consommerSubstance, {
    actor,
  }, substanceAlcool);
  verifier();
  // [1,1,1] SD 3 : 3 échecs + 1 (double 1 = 3 au total) = 4 ; retraits 1 (défense) + 2 (Survie) = 3 → 1 échec
  // seuil de surdose 1 → intoxiqué
  assert.equal(messages.length, 1);
  assert.match(messages[0].content, /3d6/);
  assert.match(messages[0].content, /Échecs : <b>4<\/b> - Défense VIG : <b>1<\/b> - Survie : <b>2<\/b>\s*= <b>1<\/b>/);
  assert.match(messages[0].content, /Intoxiqué/);
  // Effet immédiat × 3 doses : Tension 5 + 3 = 8
  assert.equal(updates[0]["system.jauges.tension.valeur"], 8);
});

test("_consommerSubstance : une dose unique n'intoxique jamais à VIG 3 (option A du Manuel)", async () => {
  const { actor } = acteurDefensif();
  const verifier = installerDes([[1]]); // 1 dose → 1d6
  const messages = await avecDialogue(1, CdTFeuillePersonnage.prototype._consommerSubstance, {
    actor,
  }, substanceAlcool);
  verifier();
  // 1 échec − défense 1 = 0 → sous le seuil 1
  assert.match(messages[0].content, /1d6/);
  assert.match(messages[0].content, /Pas d'intoxication/);
});

test("_consommerSubstance : annuler la boîte de dialogue ne lance rien", async () => {
  const { actor } = acteurDefensif();
  const messages = await avecDialogue(null, CdTFeuillePersonnage.prototype._consommerSubstance, {
    actor,
  }, substanceAlcool);
  assert.equal(messages.length, 0);
});

test("_arretCardiaque : 2d6 au tour 1, retrait de la défense VIG et du socle Survie", async () => {
  const { actor } = acteurDefensif();
  const verifier = installerDes([[1, 1]]);
  const messages = await avecDialogue(1, CdTFeuillePersonnage.prototype._arretCardiaque, {
    actor,
  }, 1);
  verifier();
  // [1,1] : 2 échecs + 1 (double 1 = 3 au total) = 3 ; retraits 1 + 2 = 3 → 0 échec, pas de mort
  assert.match(messages[0].content, /2d6/);
  assert.match(messages[0].content, /Échecs : <b>3<\/b> - Défense : <b>1<\/b>\s*- Survie : <b>2<\/b>\s*= <b>0<\/b>/);
  assert.match(messages[0].content, /Survie ! Prochain tour : 3d6/);
});

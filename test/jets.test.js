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
const { lancerDesD6 } = await import(pathToFileURL(path.join(RACINE, "module/chants-de-tindalos.js")).href);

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

// ================================================================
// Compétences : helpers purs + intégrité du compendium (pack LevelDB).
// ================================================================
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { installFoundryStub } from "./helpers/foundry-stub.js";
import { RACINE, lirePack } from "./helpers/repo.js";

installFoundryStub();
const comp = await import(pathToFileURL(path.join(RACINE, "module/competences.js")).href);

const docs = await lirePack("packs/competences");

test("slugCompetence : accents, casse et ponctuation", () => {
  assert.equal(comp.slugCompetence("Équilibre"), "equilibre");
  assert.equal(comp.slugCompetence("Physique-Chimie"), "physiquechimie");
  assert.equal(comp.slugCompetence("Corps-à-corps"), "corpsacorps");
  assert.equal(comp.slugCompetence("  Art de la scène  "), "artdelascene");
  assert.equal(comp.slugCompetence(undefined), "");
});

test("normaliserNomCompetence : socle seul, précision entre parenthèses, alias médicaux", () => {
  assert.deepEqual(comp.normaliserNomCompetence("Art (Photographie)"), { nom: "Art", precision: "Photographie" });
  assert.deepEqual(comp.normaliserNomCompetence("Langues (SAV)"), { nom: "Langues", precision: "" });
  assert.deepEqual(comp.normaliserNomCompetence("Art de la scène - Chant (CHA)"), { nom: "Art de la scène", precision: "Chant" });
  assert.deepEqual(comp.normaliserNomCompetence("Neurologie"), { nom: "Spécialité médicale", precision: "Neurologie" });
});

test("libelleCompetence ajoute la précision entre parenthèses", () => {
  const item = (precision) => ({ name: "Langues", system: { precision } });
  assert.equal(comp.libelleCompetence(item("Allemand")), "Langues (Allemand)");
  assert.equal(comp.libelleCompetence(item("")), "Langues");
  assert.equal(comp.libelleCompetence({ name: "Langues" }), "Langues");
});

test("cleSocle : champ cle sinon slug du nom", () => {
  assert.equal(comp.cleSocle({ name: "Humanités", system: { cle: "humanites" } }), "humanites");
  assert.equal(comp.cleSocle({ name: "Corps-à-corps", system: {} }), "corpsacorps");
});

test("pointsDefensifsCompetences : socle nommé compté, spécialité seulement si nommée", () => {
  const survie = { type: "competence", name: "Survie", system: { categorie: "socle", cle: "survie", valeur: 2 } };
  const apnee = { type: "competence", name: "Apnée", system: { categorie: "specialite", socle: "survie", valeur: 1 } };
  const athletisme = { type: "competence", name: "Athlétisme", system: { categorie: "socle", cle: "athletisme", valeur: 3 } };
  const acteur = acteurCompetences([survie, apnee, athletisme]);

  assert.deepEqual(comp.pointsDefensifsCompetences(acteur, { socle: "survie" }), { socle: 2, specialite: 0, total: 2 });
  assert.deepEqual(comp.pointsDefensifsCompetences(acteur, { socle: "survie", specialite: "apnee" }), { socle: 2, specialite: 1, total: 3 });
  assert.deepEqual(comp.pointsDefensifsCompetences(acteur, {}), { socle: 0, specialite: 0, total: 0 });
  assert.deepEqual(comp.pointsDefensifsCompetences(acteurCompetences([]), { socle: "survie" }), { socle: 0, specialite: 0, total: 0 });
});

function acteurCompetences(liste, caracs = { savoir: 3, perception: 2, charisme: 1, agilite: 2, vigueur: 4 }) {
  const caracteristiques = {};
  for (const [id, valeur] of Object.entries(caracs)) {
    caracteristiques[id] = { valeur, cout: 3, label: comp.CDT_CARACS[id].label };
  }
  return {
    system: { caracteristiques },
    items: liste,
  };
}

test("calculerDesCompetence : socle seul = caractéristique + valeur du socle", () => {
  const socle = { type: "competence", name: "Humanités", system: { categorie: "socle", cle: "humanites", caracteristique: "savoir", valeur: 2 } };
  const resultat = comp.calculerDesCompetence(acteurCompetences([socle]), socle);
  assert.equal(resultat.nbDes, 5);
  assert.match(resultat.detail, /Savoir 3/);
  assert.match(resultat.detail, /Humanités 2/);
});

test("calculerDesCompetence : spécialité = caractéristique + socle parent + spécialité", () => {
  const socle = { type: "competence", name: "Humanités", system: { categorie: "socle", cle: "humanites", caracteristique: "savoir", valeur: 2 } };
  const spec = { type: "competence", name: "Folklore", system: { categorie: "specialite", socle: "humanites", caracteristique: "savoir", valeur: 1 } };
  const resultat = comp.calculerDesCompetence(acteurCompetences([socle, spec]), spec);
  assert.equal(resultat.nbDes, 6);
  assert.deepEqual(
    [resultat.carac.valeur, resultat.nbDes],
    [3, 6]
  );
});

test("calculerDesCompetence : spécialité sans socle possédé = caractéristique + spécialité", () => {
  const spec = { type: "competence", name: "Folklore", system: { categorie: "specialite", socle: "humanites", caracteristique: "savoir", valeur: 2 } };
  const resultat = comp.calculerDesCompetence(acteurCompetences([spec]), spec);
  assert.equal(resultat.nbDes, 5);
});

test("calculerDesCompetence : valeur 0 du socle n'empêche pas le jet", () => {
  const socle = { type: "competence", name: "Humanités", system: { categorie: "socle", cle: "humanites", caracteristique: "savoir", valeur: 0 } };
  const resultat = comp.calculerDesCompetence(acteurCompetences([socle]), socle);
  assert.equal(resultat.nbDes, 3);
});

test("itemsDepuisCompetencesLegacy convertit l'ancien schéma en items", () => {
  const legacy = {
    socle: {
      appreciation: { label: "Appréciation", valeur: 2, caracLiee: "perception" },
      humanites: { label: "Humanités", valeur: 0 },
    },
    specialite: {
      artvisuel: { label: "Art visuel (Photographie)", valeur: 1, caracLiee: "perception", compSocle: "appreciation" },
    },
  };
  const items = comp.itemsDepuisCompetencesLegacy(legacy, []);
  const parNom = Object.fromEntries(items.map((i) => [i.name, i]));
  assert.ok(parNom["Appréciation"], "socle non nul conservé (clé officielle evaluation)");
  assert.equal(parNom["Appréciation"].system.cle, "evaluation");
  assert.equal(parNom["Appréciation"].system.valeur, 2);
  assert.ok(!parNom["Humanités"], "valeur 0 ignorée avec inclureZero:false");
  const spec = Object.values(parNom).find((i) => i.system.categorie === "specialite");
  assert.ok(spec, "spécialité convertie");
  assert.equal(spec.system.socle, "evaluation");
  assert.equal(spec.system.valeur, 1);
});

test("itemsDepuisCompetencesLegacy : inclureZero conserve les valeurs 0", () => {
  const legacy = { socle: { humanites: { label: "Humanités", valeur: 0 } }, specialite: {} };
  const items = comp.itemsDepuisCompetencesLegacy(legacy, [], { inclureZero: true });
  assert.equal(items.length, 1);
  assert.equal(items[0].name, "Humanités");
});

test("compendium des compétences : 111 documents, 19 socles, 8 « au choix »", () => {
  assert.equal(docs.length, 111);
  const socles = docs.filter((d) => d.system.categorie === "socle");
  const specialites = docs.filter((d) => d.system.categorie === "specialite");
  assert.equal(socles.length, 19);
  assert.equal(specialites.length, 92);
  assert.equal(docs.filter((d) => d.system.auChoix).length, 8);
});

test("compendium : socles uniques, clés cohérentes avec CDT_SOCLES", () => {
  const socles = docs.filter((d) => d.system.categorie === "socle");
  const cles = socles.map((d) => d.system.cle);
  assert.equal(new Set(cles).size, 19, "clés de socles uniques");
  for (const socle of socles) {
    const officiel = comp.CDT_SOCLES[socle.system.cle];
    assert.ok(officiel, `socle inconnu de CDT_SOCLES : ${socle.name}`);
    assert.equal(socle.name, officiel.label, `libellé divergent pour ${socle.system.cle}`);
    assert.equal(socle.system.caracteristique, officiel.carac);
  }
  assert.equal(Object.keys(comp.CDT_SOCLES).length, 19, "CDT_SOCLES : 19 socles");
});

test("compendium : chaque spécialité pointe vers un socle existant et une caractéristique valide", () => {
  const specialites = docs.filter((d) => d.system.categorie === "specialite");
  for (const spec of specialites) {
    assert.ok(comp.CDT_SOCLES[spec.system.socle], `${spec.name} : socle inconnu « ${spec.system.socle} »`);
    assert.ok(comp.CDT_CARACS[spec.system.caracteristique], `${spec.name} : caractéristique invalide`);
  }
  for (const doc of docs) {
    assert.ok(comp.CDT_CARACS[doc.system.caracteristique], `${doc.name} : caractéristique invalide`);
    assert.ok(doc.system.valeur >= 0 && doc.system.valeur <= 5, `${doc.name} : valeur hors 0-5`);
  }
});

test("compendium : chaque socle a au moins une spécialité rattachée", () => {
  const specialites = docs.filter((d) => d.system.categorie === "specialite");
  for (const cle of Object.keys(comp.CDT_SOCLES)) {
    assert.ok(specialites.some((s) => s.system.socle === cle), `socle sans spécialité : ${cle}`);
  }
});

test("ajouterPointsCompetences : cumule les points sur une compétence déjà portée", async () => {
  const doc = (name) => ({
    name,
    system: { categorie: "specialite", valeur: 0 },
    toObject: () => ({ name, type: "competence", system: { categorie: "specialite", valeur: 0 } }),
  });
  game.packs.set("chants-de-tindalos.competences", {
    getDocuments: async () => [doc("Observer"), doc("Écouter")],
  });
  const items = [];
  const actor = {
    items,
    createEmbeddedDocuments: async (type, data) => data.map((d) => {
      const it = { name: d.name, type: "competence", system: { ...d.system } };
      it.update = async (u) => { it.system.valeur = u["system.valeur"]; };
      items.push(it);
      return it;
    }),
  };
  // Gardien : métier (Observer, Écouter) + profession (Observer, Écouter, Réparation)
  // + spécialité doublée (Observer) → Observer 3, Écouter 2
  const nb = await comp.ajouterPointsCompetences(actor, ["Observer", "Écouter", "Observer", "Écouter", "Observer"]);
  assert.equal(nb, 5);
  assert.equal(items.find((i) => i.name === "Observer").system.valeur, 3);
  assert.equal(items.find((i) => i.name === "Écouter").system.valeur, 2);
  assert.equal(items.length, 2, "aucun doublon d'item créé");
});

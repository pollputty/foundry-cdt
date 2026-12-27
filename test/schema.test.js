// ================================================================
// Cohérence schéma (TypeDataModel) ↔ templates : chaque champ
// name="system.…" d'un template doit exister dans le schéma du modèle.
// C'est ce test qui aurait attrapé « declencheur » vs « declencheurs ».
// ================================================================
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { installFoundryStub } from "./helpers/foundry-stub.js";
import { RACINE, lister } from "./helpers/repo.js";

installFoundryStub();
const { pathToFileURL } = await import("node:url");
const modeles = await import(pathToFileURL(path.join(RACINE, "module/datamodels.js")).href);

// Modèle porté par chaque template (les onglets/header sont des parts du personnage).
const MODELE_PAR_TEMPLATE = {
  "templates/actor/header.html": "PersonnageDataModel",
  "templates/actor/onglet-principal.html": "PersonnageDataModel",
  "templates/actor/onglet-competences.html": "PersonnageDataModel",
  "templates/actor/onglet-milieux.html": "PersonnageDataModel",
  "templates/actor/onglet-combat.html": "PersonnageDataModel",
  "templates/actor/onglet-inventaire.html": "PersonnageDataModel",
  "templates/actor/onglet-avance.html": "PersonnageDataModel",
  "templates/actor/onglet-notes.html": "PersonnageDataModel",
  "templates/actor/feuille-pnj.html": "PNJDataModel",
  "templates/actor/feuille-creature.html": "CreatureDataModel",
  "templates/item/feuille-arme.html": "ArmeDataModel",
  "templates/item/feuille-equipement.html": "EquipementDataModel",
  "templates/item/feuille-vehicule.html": "VehiculeDataModel",
  "templates/item/feuille-substance.html": "SubstanceDataModel",
  "templates/item/feuille-artefact.html": "ArtefactDataModel",
  "templates/item/feuille-revelation.html": "RevelationDataModel",
  "templates/item/feuille-competence.html": "CompetenceDataModel",
};

/** Suit un chemin « a.b.c » dans un schéma de champs stubbés (SchemaField.schema / ArrayField.element). */
function cheminExiste(schema, segments) {
  let champs = schema;
  for (let i = 0; i < segments.length; i++) {
    if (!champs || typeof champs !== "object") return false;
    const champ = champs[segments[i]];
    if (!champ) return false;
    if (i < segments.length - 1) {
      if (champ.schema) champs = champ.schema;           // SchemaField
      else if (champ.element?.schema) champs = champ.element.schema; // ArrayField de SchemaField
      else if (champ.element) champs = champ.element;     // ArrayField de champ simple (non indexé ici)
      else return false;
    }
  }
  return true;
}

test("chaque template est associé à un modèle connu", () => {
  const templates = lister("templates", (f) => f.endsWith(".html"));
  for (const fichier of templates) {
    const relatif = fichier.replace(/\\/g, "/");
    assert.ok(MODELE_PAR_TEMPLATE[relatif], `${relatif} n'a pas de modèle associé dans MODELE_PAR_TEMPLATE`);
  }
});

for (const [template, nomModele] of Object.entries(MODELE_PAR_TEMPLATE)) {
  test(`${template} : les champs system.* existent dans ${nomModele}`, () => {
    const modele = modeles[nomModele];
    assert.ok(modele, `modèle ${nomModele} introuvable`);
    const schema = modele.defineSchema();
    const source = fs.readFileSync(path.join(RACINE, template), "utf8");
    const chemins = new Set();
    // Les chemins dynamiques (ex. system.arcanes.{{id}}.ecole) ne sont pas vérifiables statiquement.
    for (const m of source.matchAll(/name="(system\.[^"]+)"/g)) {
      if (!m[1].includes("{{")) chemins.add(m[1]);
    }
    for (const chemin of chemins) {
      const segments = chemin.split(".").slice(1); // retire « system »
      assert.ok(cheminExiste(schema, segments),
        `${template} : champ ${chemin} absent du schéma ${nomModele}`);
    }
  });
}

test("les modèles déclarent les champs dérivés attendus", () => {
  const persoSchema = modeles.PersonnageDataModel.defineSchema();
  assert.ok(persoSchema.seuilDifficulte, "seuilDifficulte");
  assert.ok(persoSchema.malusSD, "malusSD");
  assert.ok(persoSchema.rangRichesse, "rangRichesse");
  assert.ok(persoSchema.declencheurs, "declencheurs");
  assert.ok(!persoSchema.armes, "system.armes (ancien schéma) ne doit pas exister côté personnage");
  const creatureSchema = modeles.CreatureDataModel.defineSchema();
  assert.ok(creatureSchema.seuilDifficulte, "seuilDifficulte de la créature");
});

// ================================================================
// Tests statiques : manifeste, syntaxe, templates, compendiums, assets.
// Aucune instance Foundry requise.
// ================================================================
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Handlebars from "handlebars";
import { RACINE, lireJson, lireSystem, lirePack, lister } from "./helpers/repo.js";

const system = lireSystem();

function cheminAbsolu(relatif) {
  return path.join(RACINE, relatif);
}

function existe(relatif) {
  return fs.existsSync(cheminAbsolu(relatif));
}

test("system.json et template.json sont valides et cohérents", () => {
  assert.equal(system.id, "chants-de-tindalos");
  assert.match(system.version, /^\d+\.\d+\.\d+$/);
  assert.equal(system.compatibility.minimum, "14");
  assert.ok(lireJson("template.json").Actor.personnage, "template.json déclare le type personnage");
  for (const etiquette of ["pnj", "creature"]) {
    assert.ok(lireJson("template.json").Actor[etiquette], `template.json déclare le type ${etiquette}`);
  }
  for (const item of Object.keys(lireJson("template.json").Item)) {
    assert.ok(item, "type d'item déclaré");
  }
});

test("tous les fichiers déclarés dans system.json existent", () => {
  for (const fichier of [...system.esmodules, ...system.styles]) {
    assert.ok(existe(fichier), `${fichier} devrait exister`);
  }
  for (const pack of system.packs) {
    assert.ok(existe(pack.path), `compendium ${pack.name} : dossier ${pack.path} absent`);
    assert.ok(existe(path.join(pack.path, "CURRENT")), `compendium ${pack.name} : base LevelDB incomplète`);
  }
  for (const langue of system.languages ?? []) {
    assert.ok(existe(langue.path), `fichier de langue ${langue.path} absent`);
  }
});

test("aucun module orphelin dans module/ (tout est chargé ou importé)", () => {
  const fichiers = lister("module", (f) => f.endsWith(".js"));
  const importes = new Set();
  for (const fichier of fichiers) {
    const source = fs.readFileSync(cheminAbsolu(fichier), "utf8");
    for (const m of source.matchAll(/from\s+["']\.\/([\w-]+\.js)["']/g)) {
      importes.add(`module/${m[1]}`);
    }
  }
  const racines = new Set(system.esmodules);
  for (const fichier of fichiers) {
    assert.ok(racines.has(fichier) || importes.has(fichier),
      `${fichier} n'est ni dans system.json esmodules ni importé par un autre module`);
  }
});

test("tous les modules JS sont syntaxiquement valides (ESM)", async () => {
  const { execFileSync } = await import("node:child_process");
  for (const fichier of lister("module", (f) => f.endsWith(".js"))) {
    const source = fs.readFileSync(cheminAbsolu(fichier), "utf8");
    // node --check refuse les import sur un fichier .js : on passe par stdin en mode module
    execFileSync(process.execPath, ["--input-type=module", "--check"], { input: source });
  }
});

test("les templates Handlebars compilent", () => {
  const templates = lister("templates", (f) => f.endsWith(".html"));
  assert.ok(templates.length >= 17, `17 templates attendus, ${templates.length} trouvés`);
  for (const fichier of templates) {
    const source = fs.readFileSync(cheminAbsolu(fichier), "utf8");
    assert.doesNotThrow(() => Handlebars.compile(source), `${fichier} ne compile pas`);
  }
});

test("tous les templates référencés par le code existent", () => {
  const references = new Set();
  for (const fichier of lister("module", (f) => f.endsWith(".js"))) {
    const source = fs.readFileSync(cheminAbsolu(fichier), "utf8");
    for (const m of source.matchAll(/systems\/chants-de-tindalos\/(templates\/[\w/-]+\.html)/g)) {
      references.add(m[1]);
    }
  }
  assert.ok(references.size > 0);
  for (const tpl of references) assert.ok(existe(tpl), `template référencé introuvable : ${tpl}`);
});

test("tous les templates du dossier sont préchargés ou utilisés par une fiche", () => {
  const source = fs.readFileSync(cheminAbsolu("module/chants-de-tindalos.js"), "utf8");
  const utilises = new Set([...source.matchAll(/templates\/(?:actor|item)\/([\w-]+\.html)/g)].map((m) => m[1]));
  for (const fichier of lister("templates", (f) => f.endsWith(".html"))) {
    const nom = path.basename(fichier);
    assert.ok(utilises.has(nom), `template orphelin : ${fichier}`);
  }
});

test("les JSON du dépôt sont valides", () => {
  for (const fichier of [...lister("packs", (f) => f.endsWith(".json")), ...lister("lang", (f) => f.endsWith(".json"))]) {
    assert.doesNotThrow(() => lireJson(fichier), `${fichier} JSON invalide`);
  }
});

test("les pré-tirés de packs/*.json sont des personnages complets", () => {
  const fichiers = lister("packs", (f) => f.endsWith(".json"));
  assert.equal(fichiers.length, 5);
  for (const fichier of fichiers) {
    const acteur = lireJson(fichier);
    assert.equal(acteur.type, "personnage", `${fichier} : type attendu personnage`);
    assert.ok(acteur.name);
    for (const carac of ["savoir", "perception", "charisme", "agilite", "vigueur"]) {
      assert.ok(acteur.system.caracteristiques?.[carac], `${fichier} : caractéristique ${carac} manquante`);
    }
  }
});

test("chaque compendium est lisible et cohérent", async () => {
  const typesAttendus = {
    armes: "arme", artefacts: "artefact", competences: "competence", equipements: "equipement",
    revelations: "revelation", substances: "substance", vehicules: "vehicule",
  };
  for (const pack of system.packs) {
    const docs = await lirePack(pack.path);
    assert.ok(docs.length > 0, `compendium ${pack.name} vide`);
    const ids = new Set();
    for (const doc of docs) {
      assert.ok(doc._id, `${pack.name} : document sans _id`);
      assert.ok(!ids.has(doc._id), `${pack.name} : _id dupliqué ${doc._id}`);
      ids.add(doc._id);
      assert.ok(doc.name?.trim(), `${pack.name} : document sans nom`);
      assert.equal(doc.type, typesAttendus[pack.name], `${pack.name} : ${doc.name} a le type ${doc.type}`);
      if (doc.img?.startsWith("systems/chants-de-tindalos/")) {
        const relatif = decodeURIComponent(doc.img.replace("systems/chants-de-tindalos/", ""));
        assert.ok(existe(relatif), `${pack.name} : ${doc.name} pointe vers une image absente (${doc.img})`);
      }
    }
  }
});

test("le fond du système et les polices déclarées existent", () => {
  assert.ok(existe(system.background.replace(/^systems\/chants-de-tindalos\//, "")), "image de fond absente");
  const css = fs.readFileSync(cheminAbsolu("css/chants-de-tindalos.css"), "utf8");
  const polices = new Set();
  for (const fichier of lister("css", (f) => f.endsWith(".css"))) {
    const contenu = fs.readFileSync(cheminAbsolu(fichier), "utf8");
    for (const m of contenu.matchAll(/url\(["']?\.\.\/(assets\/[^"')]+)["']?\)/g)) polices.add(m[1]);
  }
  assert.ok(css.length > 0);
  for (const police of polices) assert.ok(existe(police), `ressource css absente : ${police}`);
});

// ================================================
// SYSTÈME DE COMPÉTENCES (Items)
// Les Chants de Tindalos — Foundry VTT v14
// ------------------------------------------------
// - Item de type "competence" (socle ou spécialité)
// - Compendium "📜 Compétences" livré dans packs/competences (LevelDB)
// - Fiche d'item pour créer / modifier des compétences
// - Migration des anciennes compétences (schéma fixe) vers des items
// ================================================

import { CompetenceDataModel } from "./datamodels.js";

// ------------------------------------------------
// CONSTANTES
// ------------------------------------------------
const CDT_CARACS = {
  savoir:     { label: "Savoir",     icone: "📚" },
  perception: { label: "Perception", icone: "👁️" },
  charisme:   { label: "Charisme",   icone: "🗣️" },
  agilite:    { label: "Agilité",    icone: "⚡" },
  vigueur:    { label: "Vigueur",    icone: "💪" },
};

// Les 19 socles officiels (clé → libellé / caractéristique)
const CDT_SOCLES = {
  humanites:            { label: "Humanités",             carac: "savoir" },
  sciences:             { label: "Sciences",              carac: "savoir" },
  recherche:            { label: "Recherche",             carac: "savoir" },
  medecine:             { label: "Médecine",              carac: "savoir" },
  techniqueetindustrie: { label: "Technique et Industrie",carac: "savoir" },
  evaluation:           { label: "Évaluation",            carac: "perception" },
  enquete:              { label: "Enquête",               carac: "perception" },
  psychologie:          { label: "Psychologie",           carac: "perception" },
  apparence:            { label: "Apparence",             carac: "charisme" },
  autorite:             { label: "Autorité",              carac: "charisme" },
  eloquence:            { label: "Éloquence",             carac: "charisme" },
  bricolage:            { label: "Bricolage",             carac: "agilite" },
  conduite:             { label: "Conduite",              carac: "agilite" },
  discretion:           { label: "Discrétion",            carac: "agilite" },
  soins:                { label: "Soins",                 carac: "agilite" },
  tir:                  { label: "Tir",                   carac: "agilite" },
  athletisme:           { label: "Athlétisme",            carac: "vigueur" },
  corpsacorps:          { label: "Corps-à-corps",         carac: "vigueur" },
  survie:               { label: "Survie",                carac: "vigueur" },
};

/** Transforme un libellé en clé (sans accents, minuscules, alphanumérique). */
function slugCompetence(texte) {
  return (texte ?? "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/** Clé d'un item socle : son champ `cle` ou, à défaut, le slug de son nom. */
function cleSocle(item) {
  return item.system?.cle || slugCompetence(item.name);
}

/** Libellé complet d'une compétence (avec précision éventuelle). */
function libelleCompetence(item) {
  const p = item.system?.precision;
  return p ? `${item.name} (${p})` : item.name;
}

// ------------------------------------------------
// FICHE D'ITEM : COMPÉTENCE
// ------------------------------------------------
class CdTFeuilleCompetence extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["cdt", "competence-sheet"],
    position: { width: 480, height: 520 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
  };

  static PARTS = {
    body: { template: "systems/chants-de-tindalos/templates/item/feuille-competence.html" },
  };

  async _prepareContext(options) {
    const item = this.item;
    const system = item.system;

    // Liste des socles disponibles : les 19 officiels + les socles personnalisés
    // présents sur l'acteur porteur (ou dans le monde si l'item est libre)
    const socles = Object.entries(CDT_SOCLES).map(([cle, s]) => ({ cle, label: s.label, carac: s.carac }));
    const source = item.actor ? item.actor.items : game.items;
    for (const it of source) {
      if (it.type !== "competence" || it.system.categorie !== "socle") continue;
      const cle = cleSocle(it);
      if (!socles.some(s => s.cle === cle)) socles.push({ cle, label: it.name, carac: it.system.caracteristique });
    }
    socles.sort((a, b) => a.label.localeCompare(b.label, "fr"));

    return {
      item,
      system,
      estSocle: system.categorie === "socle",
      caracs: Object.entries(CDT_CARACS).map(([cle, c]) => ({ cle, label: c.label, icone: c.icone, selected: cle === system.caracteristique })),
      socles: socles.map(s => ({ ...s, selected: s.cle === system.socle })),
      cleAffichee: cleSocle(item),
      libelle: libelleCompetence(item),
      caracLabel: CDT_CARACS[system.caracteristique]?.label ?? system.caracteristique,
      socleLabel: CDT_SOCLES[system.socle]?.label ?? socles.find(s => s.cle === system.socle)?.label ?? "",
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;

    html.querySelector(".arme-portrait-wrapper")?.addEventListener("click", () => {
      new foundry.applications.apps.FilePicker.implementation({
        type: "image",
        current: this.item.img,
        callback: (path) => this.item.update({ img: path }),
      }).browse();
    });

    // Quand on choisit un socle pour une spécialité, on aligne la caractéristique
    html.querySelector("select[name='system.socle']")?.addEventListener("change", (ev) => {
      const cle = ev.currentTarget.value;
      const carac = CDT_SOCLES[cle]?.carac
        ?? context.socles.find(s => s.cle === cle)?.carac;
      if (carac) this.item.update({ "system.socle": cle, "system.caracteristique": carac });
    });

    // Bouton : lancer le jet depuis la fiche (si l'item est porté par un acteur)
    html.querySelector(".btn-jet-competence-item")?.addEventListener("click", () => {
      if (this.item.actor?.sheet?._jetCompetenceItem) this.item.actor.sheet._jetCompetenceItem(this.item.id);
      else ui.notifications.warn("Cette compétence n'est pas rattachée à un personnage.");
    });
  }
}

// ------------------------------------------------
// HELPERS PARTAGÉS (utilisés par la fiche PJ et l'assistant de création)
// ------------------------------------------------

/**
 * Regroupe les compétences d'un acteur pour l'affichage de l'onglet.
 * @returns {{ socles: Array, specialites: Array, total: number }}
 */
function regrouperCompetences(actor) {
  const items = actor.items.filter(i => i.type === "competence");
  const tri = (a, b) => a.name.localeCompare(b.name, "fr");

  const socleItems = items.filter(i => i.system.categorie === "socle").sort(tri);
  const specItems  = items.filter(i => i.system.categorie !== "socle").sort(tri);

  // Socles groupés par caractéristique
  const socles = Object.entries(CDT_CARACS).map(([cle, c]) => ({
    cle, label: c.label, icone: c.icone,
    items: socleItems.filter(i => i.system.caracteristique === cle).map(i => formaterLigne(i)),
  })).filter(g => g.items.length);

  // Spécialités groupées par socle parent
  const groupes = new Map();
  for (const it of specItems) {
    const cle = it.system.socle || "_sans";
    if (!groupes.has(cle)) {
      const socleItem = socleItems.find(s => cleSocle(s) === cle);
      const label = socleItem?.name ?? CDT_SOCLES[cle]?.label ?? (cle === "_sans" ? "Sans socle" : cle);
      const carac = socleItem?.system.caracteristique ?? CDT_SOCLES[cle]?.carac ?? it.system.caracteristique;
      groupes.set(cle, { cle, label, icone: CDT_CARACS[carac]?.icone ?? "", socleValeur: socleItem?.system.valeur ?? 0, items: [] });
    }
    groupes.get(cle).items.push(formaterLigne(it));
  }
  const specialites = [...groupes.values()].sort((a, b) => a.label.localeCompare(b.label, "fr"));

  return { socles, specialites, total: items.length };
}

function formaterLigne(item) {
  const carac = CDT_CARACS[item.system.caracteristique];
  return {
    id: item.id,
    name: item.name,
    img: item.img,
    libelle: libelleCompetence(item),
    valeur: item.system.valeur ?? 0,
    carac: item.system.caracteristique,
    caracIcone: carac?.icone ?? "",
    caracLabel: carac?.label ?? "",
    auChoix: item.system.auChoix,
    precision: item.system.precision,
    description: item.system.description,
  };
}

/**
 * Nombre de dés pour un jet de compétence : Carac + Socle (si spécialité) + Valeur.
 * @returns {{ nbDes:number, carac:object, caracId:string, detail:string }}
 */
function calculerDesCompetence(actor, item) {
  const caracId = item.system.caracteristique ?? "savoir";
  const carac = actor.system.caracteristiques?.[caracId] ?? { valeur: 1, cout: 3, label: caracId };
  const caracVal = carac.valeur ?? 1;
  const valeur = item.system.valeur ?? 0;

  let socleVal = 0;
  let socleNom = "";
  if (item.system.categorie !== "socle" && item.system.socle) {
    const socleItem = actor.items.find(i => i.type === "competence" && i.system.categorie === "socle" && cleSocle(i) === item.system.socle);
    socleVal = socleItem?.system.valeur ?? 0;
    socleNom = socleItem?.name ?? CDT_SOCLES[item.system.socle]?.label ?? "";
  }

  const parties = [`${CDT_CARACS[caracId]?.label ?? caracId} ${caracVal}`];
  if (socleNom) parties.push(`${socleNom} ${socleVal}`);
  parties.push(`${item.name} ${valeur}`);

  return { nbDes: Math.max(1, caracVal + socleVal + valeur), carac, caracId, detail: parties.join(" + ") };
}

/**
 * Points de compétence qui retirent des échecs sur un jet défensif
 * (Manuel p. 60 : « chaque point de compétence (socle et spécialité) liée au
 * jet permet de retirer un échec »). Le socle nommé compte toujours ; une
 * spécialité ne compte que si elle est nommée explicitement (p. 62 : « Courir »,
 * « Automobile ») — jamais par défaut.
 * @param {Actor} actor
 * @param {{ socle?: string, specialite?: string }} [cibles] clés (ex. "survie")
 * @returns {{ socle: number, specialite: number, total: number }}
 */
function pointsDefensifsCompetences(actor, { socle = "", specialite = "" } = {}) {
  const items = (actor.items ?? []).filter((i) => i.type === "competence");
  let ptsSocle = 0;
  let ptsSpecialite = 0;
  if (socle) {
    const item = items.find((i) => i.system.categorie === "socle" && cleSocle(i) === socle);
    ptsSocle = item?.system.valeur ?? 0;
  }
  if (specialite) {
    const item = items.find((i) => i.system.categorie !== "socle"
      && (i.system.cle === specialite || slugCompetence(i.name) === specialite));
    ptsSpecialite = item?.system.valeur ?? 0;
  }
  return { socle: ptsSocle, specialite: ptsSpecialite, total: ptsSocle + ptsSpecialite };
}

/**
 * Ajoute à un acteur des compétences du compendium à partir de leurs noms.
 * Les doublons (même nom déjà présent) sont ignorés.
 * @param {Actor} actor
 * @param {string[]} noms
 * @param {number} valeur  valeur initiale des compétences ajoutées
 * @returns {Promise<number>} nombre de compétences ajoutées
 */
/**
 * Normalise un libellé de l'assistant de création ("Art (Photographie)", "Langues (SAV)",
 * "Art de la scène - Chant (CHA)", "Neurologie"…) en { nom, precision }.
 */
const CDT_ALIAS_COMPETENCES = {
  neurologie: { nom: "Spécialité médicale", precision: "Neurologie" },
};

function normaliserNomCompetence(libelle) {
  let texte = (libelle ?? "").trim();
  if (!texte) return null;
  // Retire le suffixe de caractéristique : "(SAV)", "(PER)"…
  texte = texte.replace(/\s*\((SAV|PER|CHA|AGI|VIG)\)\s*$/i, "").trim();
  let precision = "";
  // "Nom (Précision)"
  let m = texte.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (m) { texte = m[1].trim(); precision = m[2].trim(); }
  // "Nom - Précision"
  m = texte.match(/^(.*?)\s+-\s+(.+)$/);
  if (m) { texte = m[1].trim(); precision = precision || m[2].trim(); }
  const alias = CDT_ALIAS_COMPETENCES[slugCompetence(texte)];
  if (alias) return { nom: alias.nom, precision: precision || alias.precision };
  return { nom: texte, precision };
}

async function ajouterCompetencesParNoms(actor, noms, valeur = 1) {
  const pack = game.packs.get("chants-de-tindalos.competences");
  if (!pack) return 0;
  const docs = await pack.getDocuments();
  const cleExistant = (nom, precision) => `${slugCompetence(nom)}|${slugCompetence(precision)}`;
  const existants = new Set(actor.items.filter(i => i.type === "competence").map(i => cleExistant(i.name, i.system.precision)));
  const aCreer = [];
  for (const libelle of noms) {
    const norm = normaliserNomCompetence(libelle);
    if (!norm) continue;
    const doc = docs.find(d => slugCompetence(d.name) === slugCompetence(norm.nom));
    if (!doc) { console.log(`CDT | Compétence introuvable dans le compendium : ${libelle}`); continue; }
    const cle = cleExistant(doc.name, norm.precision);
    if (existants.has(cle)) continue;
    const data = doc.toObject();
    data.system.valeur = valeur;
    if (norm.precision) data.system.precision = norm.precision;
    aCreer.push(data);
    existants.add(cle);
  }
  if (aCreer.length) await actor.createEmbeddedDocuments("Item", aCreer);
  return aCreer.length;
}

/**
 * Ajoute 1 point dans chaque compétence nommée, en cumulant avec l'existant
 * (une compétence déjà portée par l'acteur voit sa valeur augmenter de 1).
 * Les noms absents du compendium sont ignorés (journalisés).
 * @param {Actor} actor
 * @param {string[]} noms
 * @returns {Promise<number>} nombre de points ajoutés
 */
async function ajouterPointsCompetences(actor, noms) {
  const pack = game.packs.get("chants-de-tindalos.competences");
  if (!pack) return 0;
  const docs = await pack.getDocuments();
  const cleExistant = (nom, precision) => `${slugCompetence(nom)}|${slugCompetence(precision)}`;
  const parCle = new Map(actor.items.filter(i => i.type === "competence")
    .map(i => [cleExistant(i.name, i.system.precision), i]));
  let ajoutes = 0;
  for (const libelle of noms) {
    const norm = normaliserNomCompetence(libelle);
    if (!norm) continue;
    const doc = docs.find(d => slugCompetence(d.name) === slugCompetence(norm.nom));
    if (!doc) { console.log(`CDT | Compétence introuvable dans le compendium : ${libelle}`); continue; }
    const cle = cleExistant(doc.name, norm.precision);
    const existant = parCle.get(cle);
    if (existant) {
      await existant.update({ "system.valeur": (existant.system.valeur ?? 0) + 1 });
    } else {
      const data = doc.toObject();
      data.system.valeur = 1;
      if (norm.precision) data.system.precision = norm.precision;
      const [cree] = await actor.createEmbeddedDocuments("Item", [data]);
      parCle.set(cle, cree ?? { name: doc.name, system: { valeur: 1, precision: norm.precision } });
    }
    ajoutes++;
  }
  return ajoutes;
}

// ------------------------------------------------
// MIGRATION : anciennes compétences (schéma fixe) → items
// ------------------------------------------------
const CDT_MIGRATION_SOCLES = { appreciation: "evaluation" }; // anciens identifiants → nouvelles clés
const CDT_ICONES_CARAC = { savoir: "icons/svg/book.svg", perception: "icons/svg/eye.svg", charisme: "icons/svg/sound.svg", agilite: "icons/svg/lightning.svg", vigueur: "icons/svg/combat.svg" };

/**
 * Construit des données d'items "competence" à partir de l'ancien format
 * `{ socle: { id: {label, valeur, caracLiee, xp} }, specialite: { id: {label, valeur, caracLiee, compSocle, xp} } }`.
 * Les compétences connues sont prises dans le compendium (description, icône), les autres sont créées sur mesure.
 * @param {object} legacy   ancien objet competences
 * @param {Document[]} docs documents du compendium des compétences (optionnel)
 * @param {object} options  { inclureZero: false } pour garder aussi les compétences à 0
 */
function itemsDepuisCompetencesLegacy(legacy, docs = [], { inclureZero = false } = {}) {
  const aCreer = [];
  const trouver = (nom, categorie) => docs.find(d => d.system?.categorie === categorie && slugCompetence(d.name) === slugCompetence(nom));

  for (const [id, c] of Object.entries(legacy?.socle ?? {})) {
    if (!c) continue;
    const valeur = c.valeur ?? 0;
    if (!inclureZero && !(valeur > 0)) continue;
    const cle = CDT_MIGRATION_SOCLES[id] ?? slugCompetence(id);
    const nomOfficiel = CDT_SOCLES[cle]?.label;
    const doc = trouver(nomOfficiel ?? c.label ?? id, "socle");
    if (doc) {
      const data = doc.toObject();
      data.system.valeur = valeur; data.system.xp = c.xp ?? 0;
      aCreer.push(data);
    } else {
      const carac = c.caracLiee ?? CDT_SOCLES[cle]?.carac ?? "savoir";
      aCreer.push({
        name: c.label ?? nomOfficiel ?? id, type: "competence", img: CDT_ICONES_CARAC[carac] ?? "icons/svg/book.svg",
        system: { categorie: "socle", caracteristique: carac, cle, socle: "", valeur, xp: c.xp ?? 0, auChoix: false, precision: "", description: "" },
      });
    }
  }

  for (const [id, c] of Object.entries(legacy?.specialite ?? {})) {
    if (!c) continue;
    const valeur = c.valeur ?? 0;
    if (!inclureZero && !(valeur > 0)) continue;
    const socle = CDT_MIGRATION_SOCLES[c.compSocle] ?? (c.compSocle ? slugCompetence(c.compSocle) : "");
    const norm = normaliserNomCompetence(c.label ?? id) ?? { nom: c.label ?? id, precision: "" };
    const doc = trouver(norm.nom, "specialite");
    if (doc) {
      const data = doc.toObject();
      data.system.valeur = valeur; data.system.xp = c.xp ?? 0;
      if (norm.precision) data.system.precision = norm.precision;
      // On conserve le rattachement d'origine s'il existe sur la fiche, sinon celui du compendium
      if (socle) data.system.socle = socle;
      aCreer.push(data);
    } else {
      const carac = c.caracLiee ?? CDT_SOCLES[socle]?.carac ?? "savoir";
      aCreer.push({
        name: c.label ?? id, type: "competence", img: CDT_ICONES_CARAC[carac] ?? "icons/svg/book.svg",
        system: { categorie: "specialite", caracteristique: carac, cle: "", socle, valeur, xp: c.xp ?? 0, auChoix: false, precision: "", description: "" },
      });
    }
  }
  return aCreer;
}

async function migrerCompetencesActeur(actor) {
  if (actor.type !== "personnage") return false;
  if (actor.getFlag("chants-de-tindalos", "competencesMigrees")) return false;
  if (actor.items.some(i => i.type === "competence")) {
    await actor.setFlag("chants-de-tindalos", "competencesMigrees", true);
    return false;
  }

  const docs = await (game.packs.get("chants-de-tindalos.competences")?.getDocuments() ?? []);
  const aCreer = itemsDepuisCompetencesLegacy(actor.system.competences ?? {}, docs);

  if (aCreer.length) {
    await actor.createEmbeddedDocuments("Item", aCreer);
    console.log(`CDT | ${aCreer.length} compétence(s) migrée(s) pour ${actor.name}`);
  }
  await actor.setFlag("chants-de-tindalos", "competencesMigrees", true);
  return aCreer.length > 0;
}

async function migrerToutesLesCompetences() {
  if (!game.user.isGM) return;
  let n = 0;
  for (const actor of game.actors) {
    try { if (await migrerCompetencesActeur(actor)) n++; }
    catch (e) { console.error(`CDT | Migration des compétences de ${actor.name} :`, e); }
  }
  if (n) ui.notifications.info(`📜 Compétences migrées en items pour ${n} personnage(s).`);
}

// ------------------------------------------------
// ENREGISTREMENT
// ------------------------------------------------
Hooks.once("init", function () {
  CONFIG.Item.dataModels.competence = CompetenceDataModel;

  foundry.documents.collections.Items.registerSheet("chants-de-tindalos", CdTFeuilleCompetence, {
    types: ["competence"], makeDefault: true, label: "Fiche Compétence CDT",
  });

  // Rend les constantes accessibles ailleurs (console, macros, autres modules)
  globalThis.CDT = globalThis.CDT ?? {};
  Object.assign(globalThis.CDT, { CDT_CARACS, CDT_SOCLES, slugCompetence, cleSocle, regrouperCompetences, calculerDesCompetence, ajouterCompetencesParNoms, itemsDepuisCompetencesLegacy, migrerCompetencesActeur });
});

Hooks.once("ready", async function () {
  if (game.user.isGM) {
    await migrerToutesLesCompetences();
  }
});

// Personnages créés après le chargement (import de pré-tirés, etc.) : migration à la volée
Hooks.on("createActor", async (actor, options, userId) => {
  if (userId !== game.user.id || !game.user.isGM) return;
  if (actor.type !== "personnage") return;
  try { await migrerCompetencesActeur(actor); }
  catch (e) { console.error(`CDT | Migration des compétences de ${actor.name} :`, e); }
});

export {
  CDT_CARACS,
  CDT_SOCLES,
  slugCompetence,
  cleSocle,
  libelleCompetence,
  regrouperCompetences,
  calculerDesCompetence,
  pointsDefensifsCompetences,
  ajouterCompetencesParNoms,
  ajouterPointsCompetences,
  normaliserNomCompetence,
  itemsDepuisCompetencesLegacy,
  migrerCompetencesActeur,
};

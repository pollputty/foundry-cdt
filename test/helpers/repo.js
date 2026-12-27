// Accès en lecture au dépôt (JSON, packs LevelDB) pour les tests.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ClassicLevel } from "classic-level";

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export function lireJson(cheminRelatif) {
  return JSON.parse(fs.readFileSync(path.join(RACINE, cheminRelatif), "utf8"));
}

export function lireSystem() {
  return lireJson("system.json");
}

/**
 * Lit un compendium LevelDB sans toucher au dépôt.
 * classic-level n'a pas de mode lecture seule et réécrit LOG/MANIFEST à
 * l'ouverture : on ouvre donc une copie temporaire du dossier.
 */
export async function lirePack(cheminPack) {
  const temporaire = fs.mkdtempSync(path.join(os.tmpdir(), "cdt-pack-"));
  const copie = path.join(temporaire, "pack");
  fs.cpSync(path.join(RACINE, cheminPack), copie, { recursive: true });
  try {
    const db = new ClassicLevel(copie, { keyEncoding: "buffer", valueEncoding: "buffer" });
    await db.open();
    const docs = [];
    for await (const [cle, valeur] of db.iterator()) {
      if (!cle.toString("latin1").startsWith("!items!")) continue; // clés d'index
      docs.push(JSON.parse(valeur.toString("utf8")));
    }
    await db.close();
    return docs;
  } finally {
    fs.rmSync(temporaire, { recursive: true, force: true });
  }
}

/** Liste récursive de fichiers (chemins relatifs à la racine du dépôt). */
export function lister(relatif, filtre = () => true) {
  const absolu = path.join(RACINE, relatif);
  if (!fs.existsSync(absolu)) return [];
  return fs.readdirSync(absolu, { withFileTypes: true }).flatMap((entree) => {
    const chemin = path.join(relatif, entree.name);
    if (entree.isDirectory()) return lister(chemin, filtre);
    return filtre(chemin) ? [chemin] : [];
  });
}

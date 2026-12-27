// ================================================================
// Stub minimal de l'environnement Foundry VTT v14.
// Permet d'importer les modules du système dans Node (tests unitaires)
// sans instance Foundry : foundry.*, Hooks, CONFIG, game, Roll…
// À importer AVANT tout module de module/ (les classes étendent
// foundry.applications.* dès l'évaluation du module).
// ================================================================

const CARACTERES_HTML = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };

let installe = false;

export function installFoundryStub() {
  if (installe) return globalThis.foundry;
  installe = true;

  // --- foundry.data.fields : les champs retiennent simplement leurs options ---
  class DataField {
    constructor(options = {}) { this.options = options; }
  }
  class SchemaField extends DataField {
    constructor(schema = {}, options = {}) { super(options); this.schema = schema; }
  }
  class ArrayField extends DataField {
    constructor(element, options = {}) { super(options); this.element = element; }
  }
  class StringField extends DataField {}
  class NumberField extends DataField {}
  class BooleanField extends DataField {}
  class ObjectField extends DataField {}

  class TypeDataModel {}
  class ApplicationV2 {}
  const mixin = (Base) => class extends (Base ?? ApplicationV2) {};

  const instances = new Map();
  const hooks = [];

  globalThis.foundry = {
    data: { fields: { StringField, NumberField, BooleanField, SchemaField, ObjectField, ArrayField } },
    abstract: { TypeDataModel },
    applications: {
      api: {
        HandlebarsApplicationMixin: mixin,
        ApplicationV2,
        DialogV2: {
          wait: async () => null,
          confirm: async () => false,
          prompt: async () => null,
        },
      },
      sheets: { ActorSheetV2: ApplicationV2, ItemSheetV2: ApplicationV2 },
      apps: { FilePicker: { implementation: class { browse() {} } } },
      handlebars: { loadTemplates: async () => true },
      instances,
    },
    appv1: { sheets: { ActorSheet: ApplicationV2 } },
    documents: {
      collections: {
        Actors: { registerSheet() {}, unregisterSheet() {} },
        Items: { registerSheet() {}, unregisterSheet() {} },
      },
    },
    utils: {
      escapeHTML: (texte) => String(texte ?? "").replace(/[&<>"']/g, (c) => CARACTERES_HTML[c]),
      deepClone: (obj) => structuredClone(obj),
      getProperty: (obj, chemin) => chemin.split(".").reduce((o, k) => o?.[k], obj),
      fetchJsonWithTimeout: async () => undefined,
    },
  };

  globalThis.Hooks = {
    once: (nom, fn) => hooks.push({ nom, fn, once: true }),
    on: (nom, fn) => hooks.push({ nom, fn, once: false }),
  };
  globalThis.CONFIG = { Actor: { dataModels: {} }, Item: { dataModels: {} }, Combat: {} };
  globalThis.CONST = {
    JOURNAL_ENTRY_PAGE_FORMATS: { HTML: 1 },
    DOCUMENT_OWNERSHIP_LEVELS: { OBSERVER: 2 },
    TABLE_RESULT_TYPES: { TEXT: "text" },
  };
  globalThis.game = {
    settings: { get: () => undefined, register() {}, set: async () => {} },
    user: { isGM: true, id: "gm" },
    users: [],
    packs: new Map(),
    items: new Map(),
    actors: [],
    tables: [],
    journal: [],
    folders: [],
  };
  globalThis.ui = { notifications: { warn() {}, info() {}, error() {} } };
  globalThis.Roll = class Roll {
    constructor(formule) { this.formula = formule; }
    async evaluate() { this.total = 0; this.dice = []; return this; }
  };
  globalThis.ChatMessage = { create: async () => ({}), getSpeaker: () => ({}) };
  globalThis.Actor = class Actor {};
  globalThis.Item = { create: async () => ({}), createDocuments: async () => [] };
  globalThis.Scene = { create: async () => ({ activate: async () => {} }) };
  globalThis.JournalEntry = { create: async () => ({}) };
  globalThis.RollTable = { create: async () => ({}) };
  globalThis.Folder = { create: async () => ({}) };

  return globalThis.foundry;
}

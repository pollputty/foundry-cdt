// ================================================
// SYSTÈME D'ITEMS — ARMES & ÉQUIPEMENTS
// Les Chants de Tindalos — Foundry VTT
// ================================================

import { VehiculeDataModel, SubstanceDataModel } from "./datamodels.js";
// ------------------------------------------------
// FICHE D'ARME
// ------------------------------------------------
class CdTFeuilleArme extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["cdt", "arme-sheet"],
    position: { width: 520, height: 480 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
  };

  static PARTS = {
    body: { template: "systems/chants-de-tindalos/templates/item/feuille-arme.html" },
  };

  async _prepareContext(options) {
    return {
      item: this.item,
      system: this.item.system,
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;

    // Clic sur le portrait pour changer l'image
    html.querySelector(".arme-portrait-wrapper")?.addEventListener("click", () => {
      const fp = new foundry.applications.apps.FilePicker.implementation({
        type: "image",
        current: this.item.img,
        callback: (path) => this.item.update({ img: path }),
      });
      fp.browse();
    });

    // Bouton attaquer depuis la fiche arme
    html.querySelector(".btn-attaquer-item")?.addEventListener("click", () => {
      if (this.item.actor) {
        this.item.actor.sheet._attaquerItem(this.item.id);
      } else {
        ui.notifications.warn("Cette arme n'est pas équipée par un personnage.");
      }
    });
  }

}

// ------------------------------------------------
// FICHE VÉHICULE// ------------------------------------------------
// FICHE VÉHICULE
// ------------------------------------------------
class CdTFeuilleVehicule extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["cdt", "vehicule-sheet"],
    position: { width: 500, height: 460 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
  };

  static PARTS = {
    body: { template: "systems/chants-de-tindalos/templates/item/feuille-vehicule.html" },
  };

  async _prepareContext(options) {
    return { item: this.item, system: this.item.system };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;
    html.querySelector(".arme-portrait-wrapper")?.addEventListener("click", () => {
      new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.item.img, callback: (path) => this.item.update({ img: path }) }).browse();
    });
  }
}

// ------------------------------------------------
// FICHE SUBSTANCE
// ------------------------------------------------
class CdTFeuilleSubstance extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["cdt", "substance-sheet"],
    position: { width: 520, height: 600 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
  };

  static PARTS = {
    body: { template: "systems/chants-de-tindalos/templates/item/feuille-substance.html" },
  };

  async _prepareContext(options) {
    return { item: this.item, system: this.item.system };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;
    html.querySelector(".arme-portrait-wrapper")?.addEventListener("click", () => {
      new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.item.img, callback: (path) => this.item.update({ img: path }) }).browse();
    });
    html.querySelector(".btn-consommer")?.addEventListener("click", () => {
      if (this.item.actor) this.item.actor.sheet._consommerSubstance(this.item);
      else ui.notifications.warn("Cette substance n'est pas dans l'inventaire d'un personnage.");
    });
  }
}
// ------------------------------------------------
// FICHE ARTEFACT
// ------------------------------------------------
class CdTFeuilleArtefact extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["cdt", "artefact-sheet"],
    position: { width: 500, height: 480 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
  };
  static PARTS = { body: { template: "systems/chants-de-tindalos/templates/item/feuille-artefact.html" } };
  async _prepareContext(options) { return { item: this.item, system: this.item.system }; }
  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelector(".arme-portrait-wrapper")?.addEventListener("click", () => {
      new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.item.img, callback: (path) => this.item.update({ img: path }) }).browse();
    });
  }
}

// ------------------------------------------------
// FICHE RÉVÉLATION
// ------------------------------------------------
class CdTFeuilleRevelation extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["cdt", "revelation-sheet"],
    position: { width: 520, height: 560 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
  };
  static PARTS = { body: { template: "systems/chants-de-tindalos/templates/item/feuille-revelation.html" } };
  async _prepareContext(options) { return { item: this.item, system: this.item.system }; }
  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelector(".arme-portrait-wrapper")?.addEventListener("click", () => {
      new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.item.img, callback: (path) => this.item.update({ img: path }) }).browse();
    });
  }
}

// ------------------------------------------------
class CdTFeuilleEquipement extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.sheets.ItemSheetV2
) {
  static DEFAULT_OPTIONS = {
    classes: ["cdt", "equipement-sheet"],
    position: { width: 460, height: 380 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
  };

  static PARTS = {
    body: { template: "systems/chants-de-tindalos/templates/item/feuille-equipement.html" },
  };

  async _prepareContext(options) {
    return { item: this.item, system: this.item.system };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelector(".arme-portrait-wrapper")?.addEventListener("click", () => {
      new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.item.img, callback: (path) => this.item.update({ img: path }) }).browse();
    });
  }
}
// ------------------------------------------------
// ENREGISTREMENT
// ------------------------------------------------
Hooks.once("init", function () {
  CONFIG.Item.dataModels.vehicule  = VehiculeDataModel;
  CONFIG.Item.dataModels.substance = SubstanceDataModel;

  foundry.documents.collections.Items.registerSheet("chants-de-tindalos", CdTFeuilleArme, {
    types: ["arme"], makeDefault: true, label: "Fiche Arme CDT",
  });
  foundry.documents.collections.Items.registerSheet("chants-de-tindalos", CdTFeuilleVehicule, {
    types: ["vehicule"], makeDefault: true, label: "Fiche Véhicule CDT",
  });
  foundry.documents.collections.Items.registerSheet("chants-de-tindalos", CdTFeuilleSubstance, {
    types: ["substance"], makeDefault: true, label: "Fiche Substance CDT",
  });
  foundry.documents.collections.Items.registerSheet("chants-de-tindalos", CdTFeuilleArtefact, {
    types: ["artefact"], makeDefault: true, label: "Fiche Artefact CDT",
  });
  foundry.documents.collections.Items.registerSheet("chants-de-tindalos", CdTFeuilleRevelation, {
    types: ["revelation"], makeDefault: true, label: "Fiche Révélation CDT",
  });
  foundry.documents.collections.Items.registerSheet("chants-de-tindalos", CdTFeuilleEquipement, {
    types: ["equipement"], makeDefault: true, label: "Fiche Équipement CDT",
  });
});

// Le drop est géré directement dans CdTFeuillePersonnage._onRender

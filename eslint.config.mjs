import globals from "globals";

// Globals fournis par Foundry VTT v14 (non déclarés par le paquet `globals`).
const globalsFoundry = {
  Actor: "readonly",
  ActorSheet: "readonly",
  ChatMessage: "readonly",
  CONFIG: "readonly",
  CONST: "readonly",
  Folder: "readonly",
  fromUuid: "readonly",
  game: "readonly",
  globalThis: "readonly",
  Hooks: "readonly",
  Item: "readonly",
  JournalEntry: "readonly",
  Roll: "readonly",
  RollTable: "readonly",
  Scene: "readonly",
  ui: "readonly",
  foundry: "readonly",
};

const reglesCommunes = {
  "no-undef": "error",
  "no-const-assign": "error",
  "no-dupe-args": "error",
  "no-dupe-keys": "error",
  "no-fallthrough": "error",
  "no-redeclare": "error",
  "no-self-assign": "error",
  "no-unreachable": "error",
  "no-unused-vars": ["error", { args: "none", caughtErrors: "none", varsIgnorePattern: "^_" }],
  "no-var": "error",
  "prefer-const": "error",
  eqeqeq: ["error", "smart"],
  "no-empty": ["error", { allowEmptyCatch: true }],
};

export default [
  {
    files: ["module/**/*.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: { ...globals.browser, ...globalsFoundry },
    },
    rules: reglesCommunes,
  },
  {
    files: ["test/**/*.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: { ...globals.node, ...globalsFoundry },
    },
    rules: reglesCommunes,
  },
];

# Journal des modifications

## Non publié

### Corrections
- **Création de personnage** : budget de caractéristiques corrigé (12 points dont 5 déjà consommés par les rangs 1 → 7 restants, au lieu de 12) ; l'étape 1 affiche le vrai **Coût** (4/3/2/2/1) et non plus les points dépensés.
- **Création de personnage** : la Tension de départ est égale à l'Angoisse (au lieu de 0).
- **Création de personnage** : les **6 points de milieu** sont calculés et enregistrés (4 par le chaînage profession + 1 milieu d'origine + 1 expérience).
- **Création de personnage** : compétences du parcours complètes et cumulées — 2 socles de milieu (choisis parmi 3), 2 socles de champ, 2 spécialités de métier, 3 spécialités de profession + 1 dans la spécialité doublée, 2 spécialités d'expérience (`ajouterPointsCompetences`).
- **Création de personnage** : les effets « Spécial » de l'expérience singulière sont appliqués (Richesse ±1, Réserve max −1, Angoisse +1). Richesse : profession + origine + expérience, bornée 0-10 ; le « min : 1 » des expériences est lu comme un plancher appliqué seulement si la richesse courante est ≥ 1 (un rang 0 reste 0).
- **Création de personnage** : plafond d'Espoir à 6 (au lieu de 8), champ XP Espoir retiré.
- **Seuil de difficulté** : calcul conforme à la feuille officielle (Manuel p. 539-540) — 3 + modificateur de Tension (18-20 +2, 15-17 +1, 14 0, 12-13 −1, 5-11 0, 3-4 +1, 0-2 +2) + modificateur de Réserve (0 → +2, 1-2 → +1) + `malusSD` (blessures, dettes de sommeil), borné 2..7. L'ancien barème (0-10 → 3 … 20 → 7) était faux.
- **PLP** : niveau de la carte piochée selon le palier **et** les points de Folie (tableau p. 65/94) au lieu du seul palier.
- **Révélations** : gagnées tous les **4 XP de Folie** (et non tous les 4 points de Folie).
- **Espoir** : mécanique d'XP d'Espoir retirée (relique de l'ancienne règle ; le Manuel ne connaît que les XP de Folie).
- **Jet défensif** : les points de compétence liés au jet (socle nommé, spécialité nommée — Manuel p. 60) retirent désormais des échecs ; auparavant seul le jet défensif de fiche existait et ne retirait que la valeur défensive de la caractéristique. Un helper unique (`resoudreJetDefensif`) sert tous les jets défensifs.
- **Intoxication** : le jet est maintenant le jet défensif `[Vig▶Survie]` du Manuel p. 115 — 1 dé par dose consommée (un jet par épisode, le nombre de doses est demandé à la consommation), règle du double 1, retrait de la valeur défensive de VIG et des points de Survie, seuil de surdose comparé aux échecs restants. Lecture littérale : une dose unique n'intoxique jamais un personnage à VIG ≥ 2.
- **Arrêt cardiaque** : retrait des points de Survie en plus de la valeur défensive de VIG.
- **Double 1 (jets défensifs)** : un double 1 compte **3 échecs au total** (Manuel p. 60, exemple de Kovar), soit +1 par rapport aux deux échecs naturels et non +2 ; chaque paire de 1 est un double (`floor(n/2)` paires, comme les paires de 6 du jet simple).
- **Assistant de création** : le Déclencheur, la Richesse et d'autres champs étaient écrits sous des clés absentes du schéma (donc perdus silencieusement). Le Déclencheur et le rang de Richesse (avec l'effet du milieu d'origine, jusque-là ignoré) sont désormais enregistrés (`system.declencheurs`, `system.rangRichesse`) ; les champs sans équivalent dans le schéma (compétences clés, armes par défaut, description) ont été retirés.
- **Jet de Maîtrise** : un 1 naturel accordait 3 XP de Folie au lieu des +2 annoncés (1 naturel = +2 XP, PLP surclassé).
- **XP de Folie** : plusieurs montées d'un coup (16 XP ou plus) appliquent maintenant Maîtrise −1 / Intuition +1 à chaque montée.
- **Seuil de difficulté** : un seul calcul, celui du barème du manuel (0-10 → 3, 11-13 → 4, 14-16 → 5, 17-19 → 6, 20 → 7, + malusSD), borné 2-7 ; le champ est déclaré dans le schéma des créatures.
- **Cadenas** : le sélecteur de thème reste utilisable quand la fiche est verrouillée.
- **Jets de caractéristique** : le nom du jet s'affiche même sans libellé enregistré (personnages de l'assistant, PNJ, créatures).
- **Sécurité** : noms éditables (armes, items, compétences, personnages, effets de substances, écoles d'arcanes, saisies de l'assistant) échappés avant insertion dans les cartes de chat, dialogues et confirmations de suppression.
- **Compendium Substances** : icône de l'Alcool corrigée.
- **Paquetage** : suppression de `packs/armes.db` (fichier vide), du dossier `premade-characters/` (copie des pré-tirés), et `.gitignore` retiré du zip de release.

### Maintenance
- Règles pures isolées dans `module/rules.js` (SD, paliers PLP, blessures, XP, jets de dés, arcanes, sommeil) et couvertes par des tests.
- Les trois boîtes de dialogue de jet (jet standard, jet défensif, attaque) partagent un même code (`dialogueDeJet`).
- Code mort supprimé : module orphelin `plp.js`, ancien jet d'attaque PJ, gabarit `dialogue-jet.html`, tableaux de données dupliqués.
- Les compendiums livrés dans `packs/` sont l'unique source de vérité (plus de seed au démarrage).
- Le système est explicitement **français uniquement** : l'ancien `lang/fr.json` (61 clés jamais utilisées) et l'entrée `languages` sont retirés.
- **Tests** : harnais Node (`npm test`, 86 tests : statique, schéma ↔ templates, compétences, règles), ESLint 9 (`npm run lint`), workflow CI GitHub Actions. Aucune instance Foundry requise.

## 0.5.1

### Fiche PNJ
- La fiche PNJ **suit maintenant les 8 thèmes** (fond, chiffres, libellés, possessions, arme) et dispose du **sélecteur de thème**.
- **Cadenas 🔒/🔓** dans l'en-tête de la fenêtre (à côté des trois petits points), sur les fiches PJ et PNJ : une fois la fiche réglée, on la verrouille et plus rien ne se modifie par erreur (champs, cases, portrait, retrait d'objets) ; les jets restent possibles.

### Créatures
- Nouveau type d'acteur **Créature** (Bestiaire, p.397) avec sa fiche : caractéristiques 0–20, Sensibilité, Dés de Mort (+/−), vitesse, + Tension et + XP de Folie pour les joueurs, attaques en nombre libre avec jet d'attaque et de létalité, magie (dés d'arcanes, sorts). Cadenas et 8 thèmes comme les autres fiches. Nouvelle page de wiki « 14. Fiche Créature ».
- Caractéristiques PJ et PNJ libres de 0 à 20 (Coût et Défense restent calculés sur la table 1–5) ; le champ de saisie des caractéristiques redevient cliquable (il ignorait les clics). Verrouillée, la fiche relance le jet au clic.

### Lisibilité des thèmes
- Contrôle de contraste de tous les textes dans les 9 styles : textes secondaires (aides, « glissez ici », C/D, /20, Dés d'Arcanes…) assombris ou éclaircis selon le thème, zone Notes et boutons lisibles partout.

## 0.5.0

### Compétences
- Les compétences deviennent des **objets** (type `competence`) : compendium de 111 compétences, glisser-déposer sur la fiche, création de nouvelles compétences depuis la fiche, migration automatique des anciennes fiches.

### Fiche de personnage
- **8 thèmes visuels** au choix de chaque joueur (sélecteur dans l'en-tête de la fiche), appliqués aussi à la fiche PNJ et aux fiches d'objets.
- Texte agrandi (18 px), onglets compris ; fenêtres élargies.
- Caractéristiques modifiables à la main (Coût et Défense recalculés).
- **Encadré « Cartes PLP »** : la carte tirée après un jet de Maîtrise raté s'enregistre automatiquement sur la fiche (historique de 10).

### Table et chat
- Le **MJ choisit le thème des cartes de chat et des dialogues** pour toute la table (ou celui de chaque joueur).
- **Confidentialité** : jet de Maîtrise, carte PLP et gains d'XP de Folie/Espoir visibles uniquement par le joueur concerné et le MJ.

### Wiki et accueil
- Wiki ouvert à chaque lancement, nouvel habillage (dossier d'enquête + bandeaux Art Déco), page Compétences réécrite, nouvelle page **13. Personnaliser la fiche et la table**.
- Prétirés du kit de découverte importés automatiquement (dossier « 👥 Pré-tirés »).
- **Scène d'accueil** créée et activée au premier lancement ; image d'accueil du système fixée dans `system.json`.
- 29 polices libres (OFL) embarquées.

## 0.4
- Version précédente (Foundry v14).

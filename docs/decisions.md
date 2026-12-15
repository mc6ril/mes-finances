# Décisions

Règles validées du projet, une ligne chacune : la décision, puis pourquoi.
Une décision prise en conversation va d'abord dans [decisions-a-valider.md](decisions-a-valider.md).

## Architecture

- Hexagonale : `core/` (métier) ne connaît ni React, ni le navigateur, ni Firebase. Testable en node, fournisseur remplaçable.
- Firebase seulement dans `adapters/`, derrière les ports du core (`<domaine>/interface.ts`). Même raison.
- Le core ne capture aucune erreur ; les adapters traduisent les erreurs techniques en `PortFailure` typées ; l'UI choisit le message. Chaque couche ne gère que ce qu'elle comprend.
- `ui/pages/` assemble seulement ; les blocs reliés aux données sont des organismes. Pages courtes et lisibles.
- Trois couches : règles métier dans `core/`, état d'écran en fonctions pures dans `hooks/<domaine>/`, texte affiché dans `ui/labels/<domaine>/`. Le choix des mots relève de l'interface ; chaque couche se teste seule.
- Fonctions de texte nommées d'après ce qu'elles renvoient (`…Label`, `…Message`), pas « mapper ». « Mapper » désigne une conversion de données.

## Interface

- Unités en rem ; px seulement pour bordures, ombres et valeurs passées au JavaScript. Le rem suit la police choisie dans le navigateur.
- Toute grille déclare ses colonnes dès la plus petite taille (`grid-cols-1`). Une colonne implicite s'élargit au texte qui ne passe pas à la ligne et pousse la carte hors de l'écran.
- Seuils d'écran (`sm:`, `lg:`) réservés au cadre (menu, en-tête, fenêtres, marges, tailles de texte) ; la disposition d'une page, carte ou fenêtre suit sa place par container queries (`main`, `Card`, `Modal`). Une même carte change de largeur selon la page.
- Liste de cartes semblables en colonnes automatiques (`grid-fit-*`, `grid-fill-*`). Un nombre de colonnes par seuil laissait des colonnes vides.
- Pas de coupure silencieuse du débordement ; un tableau large défile dans sa carte. La coupure masquait les bugs.
- Téléphone : la réponse d'abord, le calcul au toucher (ligne de budget qui s'ouvre, « Voir le détail » au commun) ; les champs du mois restent visibles, l'ordinateur montre tout. Sur petit écran on cherche ce qui reste, pas le calcul.
- Design system d'abord : tout élément d'interface vient de `atoms/` ou `molecules/` ; un motif répété trois fois y entre. Chaque copie dérive ; un seul endroit à corriger.

## Calculs

- Montants en centimes entiers. Pas d'erreur d'arrondi.
- Virement interne et investissement : jamais dépense ni revenu. Sinon l'argent est compté deux fois.
- Dépense remboursée : saisie positive dans la même catégorie. La catégorie montre la dépense nette.
- Opération « prévue » hors du réel, passée automatiquement à sa date. Le budget compare au réel.
- Solde actuel : opérations vérifiées seulement. Il doit correspondre au relevé.
- Patrimoine : versements, intérêts, frais et plus-values séparés ; une valorisation n'est jamais un revenu. Savoir ce qui vient de soi et ce qui vient du marché.
- Catégories à budget annuel (voyages, cadeaux) hors du budget mensuel. Éviter les faux dépassements.
- Provision annuelle du mois = (budget − dépensé avant ce mois) ÷ mois restants, mois en cours compris, 0 si dépassé ; un mois futur reprend celle du mois en cours (janvier si l'année n'a pas commencé). Le douzième fixe sous-provisionnait une dépense tardive ; supposer vides les mois à venir gonflait la provision.
- Enveloppe du commun proposée arrondie aux 50 € les plus proches. Arrondir toujours vers le haut gonflait la part de chacun jusqu'à 50 €.
- Report du mois du commun au centime ; seules l'enveloppe et l'épargne qui en découle restent arrondies. Arrondir le report faisait dériver le solde du commun.

## Données

- Schéma versionné (`SCHEMA_VERSION`), migration à chaque évolution, appliquée à l'ouverture et à la restauration. Ne jamais casser une donnée enregistrée.
- Un appareil resté sur une ancienne version refuse d'ouvrir un espace écrit par une version plus récente. Pas d'écrasement.
- Récurrences retirées (v0.11). Elles créaient des doublons avec l'import CSV. À rouvrir après le rapprochement (piste F1).
- Sauvegarde complète chiffrée par mot de passe, dans le navigateur. Le fichier sort de l'app ; mot de passe perdu = fichier perdu.
- Compte obligatoire ; la saisie continue seulement pendant une coupure, « hors ligne » n'est pas un principe. La première connexion exige Internet.
- Préférences propres à une personne (thème, puis langue) dans `users/{uid}`, réglées dans « Mon compte », jamais dans les réglages de l'espace. Dans un espace commun, le thème changeait aussi pour l'autre membre, et d'un espace à l'autre.

## Sécurité

- `firestore.rules` : tout refusé sauf ce qui est permis, adresse e-mail confirmée obligatoire, règles testées sur l'émulateur en CI.
- Espace commun partagé avec une seule personne, par lien à usage unique (7 jours). Limiter qui voit des données financières.
- CSP limitée au site et aux seuls domaines Google nécessaires.
- Aucune donnée personnelle réelle dans le dépôt, les tests ou les captures.

## Tests

- On teste la logique (core, état d'écran), pas le rendu : pas de tests de composants ni d'architecture. Le rendu change souvent, la logique porte les bugs coûteux.
- TDD : test rouge, code, test vert.
- E2e limité à 2 ou 3 parcours critiques. Lents et fragiles à maintenir.
- Règles Firestore et adapters testés sur l'émulateur. Seul moyen de tester les règles pour de vrai.

## Outillage

- Dépendances à version exacte. Builds reproductibles ; Dependabot propose les mises à jour.
- Biome pour le formatage, l'ordre des imports et le lint, vérifié en CI. Un seul outil, rapide.

## Process

- Branches parties de `main-dev`, PR vers `main-dev`. `main` n'avance que par le workflow Release, qui déploie.
- Compte GitHub `mc6ril` uniquement. Projet personnel.
- Code, commits, PR et docs en français.
- README = le projet ; le reste dans `docs/decisions.md` et `docs/exploitation.md` ; règles IA dans `CLAUDE.md`. Le README expliquait le code et vieillissait mal.

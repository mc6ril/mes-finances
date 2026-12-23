# Décisions à valider

Décisions prises en conversation. Elles s'appliquent au chantier en cours, pas encore comme règles générales.
À relire dans une conversation dédiée : garder (passe dans [decisions.md](decisions.md)), reformuler ou jeter, puis retirer d'ici.

## Disponible du mois (2026-12-15)

- Tableau de bord perso : un seul chiffre, le disponible = revenus prévus − épargne prévue − provision des budgets annuels − dépenses fixes encore à payer (reste de leur budget) − déjà dépensé hors budgets annuels (non catégorisé compris). Le calcul est affiché ligne par ligne, puis un montant par jour jusqu'à la fin du mois. Remplace, pour le perso, les quatre cartes du 2026-12-01 ; solde et épargne restent en dessous ; le commun ne change pas.
  Pourquoi : les quatre cartes avaient des bases différentes (190 € de dépenses d'un côté, 202 € de l'autre) et aucune ne collait au Budget ; il fallait recomposer la réponse soi-même.
- Rythme : dépenses courantes (personnelles mensuelles et non catégorisées) cumulées, face à un rythme régulier de leur enveloppe (déjà dépensé + disponible) sur le mois. Mois en cours seulement.
  Pourquoi : les dépenses fixes tombent d'un bloc (loyer le 5) et fausseraient le rythme.

## Clarté web et mobile (2026-12-14)

- Tableau annuel du Bilan : les versements saisis sur un compte d'épargne s'ajoutent à la ligne du compte, fusionnée avec la catégorie d'épargne du même nom.
  Pourquoi : le tableau comptait 700 € quand la carte en comptait 1 010 € ; deux lignes « Trade Republic » se lisaient comme un doublon.
- Statuts au féminin, accordés avec « opération » : « Prévue », « Passée », « Vérifiée ». La carte « À venir » devient « En attente ».
  Pourquoi : « Passé · vérifiée » mélangeait les accords ; « À venir » comptait des opérations déjà passées.
- Mobile : le nom de la page quitte la barre du haut.
  Pourquoi : il doublait le titre de la page et faisait passer la barre sur deux lignes.

## Rendement des placements (2026-12-14)

- Rendement d'un placement sur la période du graphique d'évolution : gain (valeur de fin − valeur de départ − versé net) ÷ capital moyen, chaque versement ou retrait pondéré par le temps passé sur le compte (méthode de Dietz). Taux de la période, non annualisé. Comptes personnels seulement, comme la comparaison.
  Pourquoi : rapporter le gain au seul capital de départ gonfle le rendement d'un compte alimenté en cours de route ; un taux annualisé sur un mois exagère.
- Frais ramenés à un taux annuel : frais ÷ capital moyen × 365 ÷ jours de la période.
  Pourquoi : comparables aux frais annoncés par les contrats, quelle que soit la période choisie.

## Tableau de bord perso (2026-12-01)

- Le tableau de bord suit le mois choisi et répond à une question : comment se passe (ou s'est terminé) ce mois. Quatre cartes : résultat, écart au budget mensuel, épargne nette, solde. Le patrimoine reste sur sa page.
  Pourquoi : huit cartes donnaient les éléments sans la réponse ; un reste du budget perso à −51 € passait pour le résultat.
- Résultat du mois = revenus − dépenses, à la date d'achat comme le Budget ; budgets annuels inclus, épargne exclue.
  Pourquoi : avec le débit différé, le compte paie le mois précédent ; seul le résultat à la date d'achat dit si le mois est gagnant.
- Écart au budget sur les seules catégories mensuelles, budgets annuels cités à part.
  Pourquoi : mêmes groupes que l'écran Budget ; « Charges fixes » mélangeait impôts et fixes mensuelles.
- Épargne nette = versé − retiré, y compris un retrait saisi sur le compte d'épargne. Le Bilan annuel ne voit pas encore ce dernier cas.
  Pourquoi : 320 € « épargnés » alors que 600 € sortaient du LDDS donnaient un mois trop beau.
- Commun : mêmes quatre cartes. Résultat = enveloppe + autres entrées − épargne − dépenses, sans le report ; le reste cumulé (avec report) en détail. Les virements de fin de mois quittent le tableau de bord.
  Pourquoi : les revenus du compte commun ne disent pas comment s'est passé le mois, l'enveloppe si ; le report mélangeait ce mois et les précédents ; les virements se règlent depuis le Budget du commun.

## Répartition commun (2026-11-22)

- Budget du commun : le bandeau réel/prévu devient une répartition. À répartir = enveloppe + report + autres entrées − épargne prévue ; prévu = budgets fixes et communs + provision annuelle ; reste à prévoir = la différence.
  Pourquoi : le bandeau sert à remplir les budgets du mois ; le réel est déjà dans le récapitulatif, et le mélanger au prévu rendait les chiffres illisibles.
- Budget perso (2026-11-30) : même barre ; à répartir = revenus prévus − épargne prévue.
  Pourquoi : même illisibilité du bandeau réel/prévu ; le réel reste dans les tableaux.
- Les retraits d'épargne restent hors de « À répartir ».
  Pourquoi : ils financent des dépenses précises (vacances, impôts), pas le budget du mois.
- Un budget annuel à 0 € = catégorie suivie sans provision ni dépassement (« Non budgété »). Pas encore codé.
  Pourquoi : les vacances sont provisionnées par l'épargne ; une provision annuelle les compterait deux fois.

## Règlement commun (2026-11-21, 2026-11-22)

- Un remboursement « Reçu par » saisi sur un livret compte comme épargne versée par ce membre : son règlement s'annule, l'épargne du commun l'inclut, le disponible non.
  Pourquoi : l'argent est allé sur le livret, jamais sur le commun ; le compter dû faisait payer le membre deux fois.
- Un retrait sur un livret, quand un membre détient l'épargne, indique où l'argent est arrivé : chez un membre, qui le doit au commun (par défaut le détenteur), ou sur le commun, rien de dû. Dans tous les cas il alimente le disponible ; un virement miroir vaut « commun ».
  Pourquoi : l'argent ne passe pas toujours par le détenteur (versé à l'autre, ou viré sur le commun) ; sans ce choix, il fallait de faux ajustements.

## Historique épargne (2026-11-21)

- Libellé des versements de l'épargne du commun calculé à l'affichage (nom de la ligne, membre), pas recopié ; un mouvement d'épargne se modifie.
  Pourquoi : un renommage doit se voir partout, y compris dans l'historique passé.

## UI mobile (2026-11-24)

- Mobile (< 640 px) : les tableaux larges deviennent des listes, rendues à la place du tableau (`useIsMobile`), pas à côté en CSS. Le web ne change pas. Pas d'encadré dans une carte : des traits séparent les éléments.
  Pourquoi : deux vues dont une masquée doublaient le rendu des longues listes ; les encadrés imbriqués chargent un petit écran.
- Opérations sur mobile : filtres repliés derrière un bouton qui compte les critères actifs (période comptée une fois, recherche exclue car toujours visible).
  Pourquoi : sept champs occupaient la moitié de l'écran avant la première opération.

## Objectif PEA (2026-11-27)

- Objectif « investissement régulier » (`Goal.kind`) : jugé sur la régularité des versements lus dans les comptes liés (compte lié obligatoire), le marché montré en zones de probabilité (voir simulation). Cible facultative (0 = sans cible). Schéma v16.
  Pourquoi : juger un PEA sur une trajectoire de valeur le met au rouge pendant une baisse, alors que continuer à verser est le bon geste.
- Un mois est attendu une fois écoulé ; le mois en cours et le mois de départ ne comptent que s'ils sont versés.
  Pourquoi : pas de fausse alerte avant le prélèvement ni pour un départ choisi après celui du mois.
- Baisse du marché = valeur rapportée au total versé, comparée à son plus haut ; signalée à partir de −5 %, sans alerte.
  Pourquoi : sans quantités de titres, c'est la seule mesure que les versements ne faussent pas.
- Projection de l'investissement régulier par simulation de 1 000 parcours de marché (6 %/an en médiane, volatilité 15 %/an, loi de Student pour les krachs extrêmes, graine fixe), versements chaque mois jusqu'à l'horizon. Zones affichées : réaliste (25e–75e centile) et large (10e–90e), sans probabilités chiffrées. Remplace la fourchette 2 / 6 / 9 % et les scénarios de krach à choisir.
  Pourquoi : une baisse forte est quasi certaine sur des décennies : la choisir comme scénario ne dit rien ; la simulation l'intègre à chaque parcours. Les zones retombent sur les 5 à 7 %/an jugés réalistes.

## Débit différé (2026-11-29)

- Une opération peut porter une date de débit (`debitDate`, carte à débit différé) : les soldes la suivent, le budget et la liste du mois gardent la date d'achat. Schéma v17.
  Pourquoi : le solde actuel doit coller au relevé, qui ne voit la carte qu'au débit ; la dépense appartient au mois de l'achat.
- La date de débit se saisit à la main, une fois pour tout le fichier à l'import, ou dans l'opération. Elle ne s'applique qu'aux lignes payées avant ce jour. Pas d'import .xlsx.
  Pourquoi : le CSV du relevé carte ne porte pas la date de débit ; lire l'Excel ajoutait une dépendance.
  | 2026-11-30 | Un compte qui n'a jamais servi (aucune opération, virement, mouvement, valorisation, ligne d'épargne du commun, solde de départ à 0) se supprime, avec sa ligne d'épargne si aucun autre compte ne porte son nom ; objectifs et règles d'import sont détachés. Sinon il s'archive. Le compte principal ne se supprime pas. | Supprimer un compte qui a servi fausserait les soldes et courbes passés ; l'archiver garde un compte créé par erreur pour toujours. | Suppression de compte |
  | 2026-11-30 | Fenêtre d'un compte archivé : « Réactiver » remplace « Enregistrer » comme bouton principal. | « Enregistrer » sur un compte archivé semblait sans effet ; l'action attendue n'était pas visible. | Suppression de compte |

## Import Trade Republic (2026-12-03)

- Import CSV restauré, proposé seulement sur un compte d'investissement dont le nom contient « Trade Republic ».
  Pourquoi : seul ce format est lu ; affiché sur tous les placements (PEA, BSPCE), il avait été retiré.
- L'import propose de supprimer les frais et dividendes saisis à la main sur la période du fichier (coché par défaut).
  Pourquoi : le fichier les détaille opération par opération ; garder les deux les compterait deux fois.
- Import visible en mode dev seulement (`import.meta.env.DEV`) pour le moment.
  Pourquoi : à valider sur de vrais exports avant de l'ouvrir en production.

## Début du suivi du patrimoine (2026-12-05)

- Le suivi du patrimoine (courbe de la page Épargne, évolution du Bilan) part de l'ouverture du premier compte, plus du dernier. Un compte ouvert en cours de route entre avec son solde compté comme argent versé.
  Pourquoi : ouvrir un PEA ne recommence pas le suivi ; valeur et versements montent ensemble, la performance reste juste. Un compte existant avant sa date d'ouverture dans l'app doit être antidaté.

## App installable (2026-12-05)

- Service worker écrit à la main, liste des fichiers produite au build par un plugin Vite ; pas de `vite-plugin-pwa`.
  Pourquoi : une trentaine de lignes suffisent ; Workbox ajoutait une dépendance lourde pour ce seul usage.
- L'app démarre depuis l'appareil (version gardée en entier) ; Firebase passe toujours par le réseau.
  Pourquoi : ouverture immédiate et hors ligne ; les données ont déjà leur propre cache Firestore.
- Une nouvelle version s'installe en arrière-plan et s'applique quand l'utilisateur touche « Recharger ».
  Pourquoi : basculer seul mélangerait les fichiers de deux versions dans une page ouverte.
- Espace écrit par une version plus récente (2026-12-23) : l'écran d'erreur propose « Mettre à jour », qui cherche la nouvelle version, l'installe et recharge.
  Pourquoi : « Réessayer » relisait les données avec l'ancien code, et recharger la page resservait l'ancienne version gardée sur l'appareil.
- Installation proposée dans « Mon compte » (2026-12-23) : bouton là où le navigateur le permet, marche à suivre sur iPhone et iPad, rien ailleurs ni dans l'app installée.
  Pourquoi : Apple ne laisse pas un site ouvrir l'installation ; un bouton y serait sans effet.

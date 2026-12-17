# ExamFlow — frontend

Interface React + TypeScript basée sur les six écrans du fichier Figma `gestion-des-examens`, page **Ecrans** (`3:2`). Ce dossier est indépendant du backend Django présent dans le dépôt.

## Démarrer

Avec Node.js 20.19+ ou 22.12+ :

```bash
cd frontend
npm ci
npm run dev
```

Ouvrir `http://localhost:5173`. Dans cet environnement, le serveur écoute sur toutes les interfaces pour permettre l’aperçu cloud. La page de connexion propose quatre accès **démo**. Aucun mot de passe réel n’est demandé pour ces accès.

```bash
npm run build     # vérification TypeScript et compilation de production
npm run preview   # aperçu du résultat compilé
npm run test:e2e  # tests de navigation et des interactions dans Chromium
```

Les tests utilisent `/usr/bin/chromium` dans l’environnement fourni. Ailleurs, définir `CHROMIUM_PATH` vers l’exécutable Chromium/Chrome installé, par exemple `CHROMIUM_PATH=/chemin/chrome npm run test:e2e`.

## Écrans et accès

| Route | Écran | Accès |
| --- | --- | --- |
| `/login` | Connexion et cartes de démonstration | Tous |
| `/dashboard` | Vue d’ensemble, statistiques, progression, alertes | Responsable, chef |
| `/examens/nouveau` | Formulaire, salles, surveillants, résumé | Responsable |
| `/examens/:id/modifier` | Correction d’un examen existant | Responsable |
| `/planning` | Calendrier, filtres, détails, PDF et Excel | Tous, données limitées selon le rôle |
| `/validation` | Tableau de contrôle et publication | Chef |
| `/etudiant` | Prochains examens et PDF personnel | Étudiant |
| `/enseignant` | Examens et surveillances personnels | Enseignant |
| `/examens` | Liste des examens et détails | Responsable, chef, enseignant |
| `/modules`, `/salles`, `/surveillants` | Référentiels de démonstration | Administration ; surveillances personnelles pour l’enseignant |
| `/notifications`, `/profil` | Notifications et profil | Tous |
| `/historique` | Examens ajoutés dans la démonstration | Responsable, chef |

Quatre layouts indépendants dans `src/layouts/` définissent chacun une sidebar propre à leur rôle. Ils partagent uniquement les composants de présentation dans `src/components/LayoutShell.tsx`. Les protections React Router empêchent aussi l’accès direct aux pages administratives depuis un compte étudiant. Ces protections organisent **l’interface de démonstration** : les droits réels devront être vérifiés par le serveur après intégration. Le formulaire de connexion affiche cinq règles de complexité du mot de passe et bloque les saisies non conformes.

## Organisation et décisions

- `src/components/` : sidebar, header, boutons, champs, badges, tableaux, calendrier et fenêtres de détails réutilisables.
- `src/pages/` : six écrans principaux et pages secondaires pour rendre tous les liens de navigation utilisables.
- `src/types.ts` : interfaces TypeScript des utilisateurs, examens, salles et filtres. Elles rendent explicite la forme des données.
- `src/data/mock.ts` : données réalistes séparées des composants ; trois conflits volontaires pour tester les corrections.
- `src/data/ExamContext.tsx` : données partagées entre les pages. Créer un examen actualise donc la liste et le tableau de bord.
- `src/services/api.ts` : contrat `ExamService`, stockage local et détection des chevauchements de salles, groupes, enseignants et surveillants. Cet adaptateur sera remplacé par les requêtes DRF.
- `src/services/export.ts` : vrais fichiers PDF et XLSX générés dans le navigateur, à partir des données autorisées et filtrées.
- `src/auth/AuthContext.tsx` : sessions de démonstration. « Se souvenir de moi » utilise `localStorage`, sinon `sessionStorage`.
- `src/styles.css` : couleurs et géométrie de référence, règles mobiles. Tailwind est chargé par le plugin Vite ; les composants combinent les utilitaires et les styles spécifiques nécessaires à la maquette.
- `public/assets/` : ressources Figma originales enregistrées localement. Aucun lien d’asset Figma temporaire n’est utilisé à l’exécution.
- `tests/frontend.spec.ts` : parcours fonctionnels, permissions, exports, ressources et absence de débordement horizontal à 1440, 768 et 390 px.

Le bureau conserve la sidebar de 304 px et les dimensions principales de la référence 1440 × 1024. Sur tablette/mobile, les blocs s’empilent et la sidebar devient un menu ouvrable ; les tableaux et le calendrier conservent leur lisibilité par défilement horizontal interne.

## Tester les parcours

1. Choisir **Responsable** sur la connexion. Ouvrir « Nouvel examen ». Le créneau initial est volontairement en conflit.
2. Choisir une date libre, par exemple le 20 janvier 2027, puis une salle disponible. Les propositions automatiques choisissent une salle et des surveillants libres. Vérifier les étapes et enregistrer l’examen. Recharger : il est conservé localement.
3. Dans « Examens », cliquer un module puis « Modifier l’examen » pour corriger les conflits. Pour un parcours reproductible depuis les données initiales, déplacer `occupied`, `e13` et `e14` respectivement aux 20, 21 et 22 janvier 2027. Ces identifiants sont accessibles via `/examens/occupied/modifier`, `/examens/e13/modifier`, `/examens/e14/modifier`.
4. Se déconnecter puis choisir **Chef**. Depuis « Plannings », ouvrir la validation. La publication est bloquée tant qu’un conflit subsiste ; une fois corrigés, elle réussit et son état est conservé localement.
5. Choisir **Étudiant** pour vérifier les trois cartes principales, le PDF personnel, et l’absence de fonctions administratives. Le calendrier complet n’affiche que les examens du groupe de l’étudiante.
6. Utiliser les filtres, ouvrir les détails des cartes et télécharger PDF/Excel. Si plusieurs examens occupent une case du calendrier, « +1 autre examen » ouvre leur liste.

L’import Excel de « Modules & groupes » fournit un aperçu local des premières lignes. Il ne crée pas de données métier : les règles de colonnes et les endpoints d’import restent à définir avec le backend.

Pour retrouver les données initiales, supprimer uniquement les clés `examflow.exams.v1` et `examflow.published` du stockage local du navigateur puis recharger. Aucun service distant n’est modifié.

## Fidélité et limites

Les logos, illustrations de connexion, architecture de la sidebar, portrait, pictogrammes de navigation, statistiques et illustration étudiante proviennent du fichier Figma. Les fonds, bordures, espacements et typographies sont reproduits en CSS. Quelques pictogrammes de formulaires et de boutons utilisent Lucide : le quota MCP du plan Figma Starter a été atteint pendant la récupération des derniers éléments. Le rendu est proche de la référence, sans prétendre à une identité pixel par pixel. Les champs date/heure utilisent les contrôles natifs du navigateur et leur apparence dépend de sa langue.

La référence présente certaines données différentes entre les écrans (par exemple le groupe de Génie Logiciel). La démonstration conserve des données communes cohérentes entre le calendrier, les détails et l’espace étudiant. Les compteurs du tableau de bord sont désormais calculés à partir des données disponibles, plutôt que des valeurs illustratives de la maquette. La progression représente la proportion d’examens au statut « Prêt » ; les alertes illustratives restent des données de démonstration.

Le formulaire email/mot de passe indique explicitement que le serveur d’authentification n’est pas connecté. La réinitialisation de mot de passe, les notifications réelles, l’historique complet, la synchronisation multi-utilisateur et la publication serveur restent à intégrer. L’attribution automatique est une proposition locale simple, sans moteur d’optimisation global. Les chiffres de charge affichés sont illustratifs.

## Flowchart demandé

Le PDF `CDCING4` décrit la connexion selon quatre rôles, sans définir la double authentification. Le diagramme FigJam représente cette connexion et indique **« 2FA : à définir »**, conformément au choix confirmé.

[Ouvrir le flowchart dans FigJam](https://www.figma.com/board/B2UBRHrA4yo4bcQgsSXj02)

L’étape 2FA est une annotation de besoin à préciser, pas un mécanisme implémenté. La méthode, les conditions d’activation, les erreurs et la récupération du compte ne sont pas inventées.

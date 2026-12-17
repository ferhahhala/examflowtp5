# ExamFlow — explication et améliorations

## 1. Objectif de l'application

ExamFlow est le frontend d'une application de gestion des examens de l'université de Tlemcen. Il permet de créer des examens, organiser les salles et les surveillants, consulter un planning et contrôler les conflits. La maquette Figma est la référence graphique. Le frontend fonctionne actuellement avec des données de démonstration stockées dans le navigateur, sans véritable authentification Django.

**Darija :** had l'application tsayer les examens : wa9tach ydouzou, win ydouzou, chkoun ysurveilli w wach kayen conflit.

## 2. Technologies

| Technologie | Utilité |
| --- | --- |
| React | Construire les écrans et les composants interactifs. |
| TypeScript | Définir les types des examens, utilisateurs et salles. |
| Vite | Démarrer et compiler le frontend. |
| React Router | Passer d'un écran à un autre. |
| CSS et Tailwind | Appliquer les styles de la maquette et adapter le rendu aux écrans mobiles. |
| Lucide | Afficher les icônes complémentaires. |
| jsPDF et xlsx | Exporter le planning en PDF ou Excel. |

## 3. Structure

| Fichier ou dossier | Rôle |
| --- | --- |
| `src/main.tsx` | Point d'entrée : monte l'application React. |
| `src/App.tsx` | Routes, navigation et accès par rôle. |
| `src/pages/` | Login, dashboard, création, planning, validation, espace étudiant. |
| `src/components/` | Éléments réutilisables : menu, tableau, calendrier, boutons. |
| `src/data/ExamContext.tsx` | Partage la liste des examens entre les pages. |
| `src/data/mock.ts` | Données de démonstration. |
| `src/services/api.ts` | Service local : lecture, création, modification, contrôle des conflits et publication de démonstration. |
| `src/auth/AuthContext.tsx` | Gère la session de démonstration et le rôle. |
| `src/types.ts` | Décrit la structure des données. |
| `src/styles.css` | Styles globaux, couleurs, responsive. |
| `public/assets/` | Images locales issues de Figma. |

## 4. Fonctionnement

1. `main.tsx` lance `App.tsx`.
2. L'utilisateur sélectionne un rôle de démonstration à la connexion.
3. Le routeur affiche les pages autorisées pour ce rôle.
4. Lors d'une création, le formulaire construit un `ExamDraft`.
5. `examService.create()` vérifie les chevauchements de salle, groupe et personnel.
6. Si le créneau est valide, le service enregistre l'examen en local.
7. `ExamContext` actualise les données utilisées par les pages.
8. Le tableau de bord et la liste reflètent cette modification.

**Darija :** ki tzid examen, React yb3ath les informations l service. Ida ma kayench conflit, ysajjel l'examen f navigateur. Les pages li yesta3mlou ExamContext yetactualisaw.

## 5. Améliorations apportées

- L'entrée TypeScript et la configuration Vite sont explicites : les anciens fichiers JavaScript ne peuvent plus être sélectionnés à leur place.
- Les statistiques montrent les données réellement chargées : examens, salles, enseignants et conflits, plutôt que les nombres fictifs de Figma.
- Pourcentage du planning calculé avec `Math.round((ready / exams.length) * 100)` et protection contre la division par zéro.
- Les cartes et actions du dashboard sont générées avec `map()` ; moins de code JSX répétitif.
- Les dialogues possèdent un nom accessible ; les boutons ont un type explicite et un lien clavier permet d'atteindre directement le contenu principal.
- Le nombre d'éléments à vérifier est calculé dans la page de validation.
- Tests ajoutés pour les valeurs du tableau de bord et un planning vide.

La mise en page du tableau de bord, la palette bleue et les illustrations de Figma sont conservées. Les chiffres de démonstration peuvent donc différer des chiffres dessinés dans la maquette.

## 6. Lancer sous Windows

Extraire le ZIP, ouvrir le dossier `frontend` dans VS Code et saisir dans le terminal PowerShell :

```powershell
npm ci
npm run dev
```

Ouvrir http://localhost:5173 puis choisir **Responsable** dans les accès de démonstration.

Pour vérifier la compilation : `npm run build`.

## 7. Prochaine étape : backend

Le frontend n'est pas une application complète connectée à une base de données. Il faut intégrer les endpoints Django REST Framework, l'authentification côté serveur, les droits serveur et les données réelles. Les alertes illustratives et les propositions d'affectation locales devront également être connectées au backend.

## 8. Nouvelle architecture par rôle

Le routeur sélectionne un layout concret via `RoleLayout` dans `App.tsx`. Chaque layout réside dans un fichier indépendant et définit sa propre sidebar et sa liste de navigation. `LayoutShell.tsx` ne contient plus de conditions de navigation par rôle : il fournit la structure visuelle commune, le menu mobile et le header, évitant de dupliquer le code.

| Layout | Sidebar et fonctions principales |
| --- | --- |
| `ChefLayout.tsx` | Tableau de bord, validation, plannings, examens, historique, notifications, profil |
| `ResponsableLayout.tsx` | Tableau de bord, examens, nouvel examen, plannings, modules, salles, surveillants, notifications, historique |
| `EnseignantLayout.tsx` | Mes examens, plannings, mes surveillances, notifications, profil |
| `EtudiantLayout.tsx` | Mes examens, calendrier, notifications, profil |

Chaque sidebar affiche le nom de son espace et un accent de couleur propre. Les protections de routes existantes restent actives, mais ce sont des protections de démonstration côté client : les droits doivent être contrôlés par le backend.

**Darija :** kol rôle 3andou layout w sidebar ta3ou, ma ybanouch les actions li ma yesta3melhomch. Les éléments communs nعاودو نستعملوهم bla répétition du code.

## 9. Validation du mot de passe

Sur la page de connexion, les règles sont vérifiées au fur et à mesure de la saisie : huit caractères minimum, majuscule, minuscule, chiffre et caractère spécial. Les règles valides apparaissent en vert, les autres en rouge. Un mot de passe non conforme ne peut pas soumettre le formulaire. Exemple de démonstration conforme : `Exam@123`. Même conforme, il ne déclenche pas une authentification réelle en l'absence de backend. Les accès de démonstration restent disponibles sans mot de passe.

Pour une application réelle, la politique de complexité s'applique côté serveur à la création ou au changement du mot de passe.

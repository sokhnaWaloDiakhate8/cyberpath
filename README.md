# CyberPath

Plateforme de formation, d'évaluation des compétences et d'orientation professionnelle en cybersécurité.
Site en ligne : https://cyberpath-pearl.vercel.app (iPhone et ordinateur). Une version claude.ai existe aussi.

## Déploiement autonome

- **Hébergement** : Vercel (projet `cyberpath`), fichiers statiques et fonction `api/mentor.mjs`.
- **Base et comptes** : Supabase (projet `nsgltpvozabwzfswdrby`). Schéma, règles d'accès (RLS) et fonctions dans `supabase/schema.sql`.
- `platform.js` fournit à l'application la même interface que claude.ai (`db`, `user`, `sample`, `downloads`) en s'appuyant sur Supabase, et affiche l'écran de connexion.
- **Rôles** : le premier compte créé est administrateur. Les suivants sont étudiants ; l'administration les promeut dans Administration › Rôles et accès.
- **Mentor IA** (facultatif) : ajouter la variable `ANTHROPIC_API_KEY` dans Vercel (Settings › Environment Variables) puis redéployer. Le quota quotidien est appliqué côté serveur.
- **Test du site réel** : `node tests/live.mjs <url> <sortie> [libs]` (crée des comptes de test à supprimer ensuite).

## Architecture

Application web monopage sans étape de build, hébergée par claude.ai.

| Fichier | Rôle |
|---|---|
| `index.html` | Coquille : barre latérale, barre d'onglets mobile, fenêtre modale |
| `styles.css` | Thème sombre et clair (bleu nuit, vert cyber, cyan), responsive dès 360 px |
| `data.js` | Référentiel versionné : 12 domaines, 49 compétences (4 questions de quiz chacune), 12 métiers pondérés, 11 challenges sur données synthétiques, 7 projets de laboratoire, sources d'actualités |
| `engine.js` | Moteur de compétences (fonctions pures) : statut, niveau validé, score métier explicable, parcours ordonné par prérequis, correction des quiz et challenges |
| `app-core.js` | Stockage, rôles, navigation, formulaires génériques, couche IA, notifications, temps d'apprentissage |
| `app-views.js` | Accueil (assistant), tableau de bord, compétences, métiers, académie, profil |
| `app-more.js` | Challenges et labs, portfolio, CV (PDF/DOCX), stages, actualités, mentor IA, planning |
| `app-admin.js` | Espace formateur (validations) et administration |

Services de la plateforme claude.ai utilisés :

- `db` : base de documents synchronisée, avec des règles d'accès appliquées côté serveur.
- `user` : identité et rôle.
- `sample` : le mentor IA, Claude, appelé sans clé API exposée.
- `downloads` : export des fichiers PDF, DOCX et JSON.

## Règles métier clés

- **Niveau déclaré ≠ niveau validé.** Le niveau déclaré ne compte jamais pour le score métier ni pour le CV.
- **Validation :**
  - quiz réussi (≥ 75 %) : niveau 2 ;
  - quiz réussi et challenge associé réussi (≥ 70 %) : niveau 3 ;
  - formateur : niveau 1 à 5.
- Terminer une leçon ne valide rien.
- Une compétence validée depuis plus de 120 jours passe au statut « à réviser ».
- **Score métier :** Σ poids × min(validé / requis, 1) ÷ Σ poids. Les compétences obligatoires pèsent de 1 à 3, les complémentaires 0,5. Le détail du calcul est affiché pour chaque métier.
- **CV :** seules les compétences validées sont proposées, et l'étudiant confirme chaque ajout. Une compétence dont la validation a expiré est masquée.
- **IA :** elle propose mais n'écrit jamais dans les validations, les notes ou le CV.
  - Les consignes du mentor imposent les intertitres « Faits / Hypothèses / Recommandations ».
  - Les contenus externes sont encadrés comme des données, pour limiter l'injection de prompt.
  - Une limite quotidienne est réglable par l'administration.
  - Si l'IA est indisponible, tout le reste de l'application fonctionne.

## Données et permissions (règles côté serveur)

| Chemin | Lecture | Écriture |
|---|---|---|
| `data/users/<id>/state`, `/mentor` | l'étudiant seul | l'étudiant seul |
| `requests/<id>` | l'étudiant, les formateurs | l'étudiant, les formateurs |
| `validations/<id>` | l'étudiant, les formateurs | formateurs et administration uniquement |
| `directory/<id>` (si partage activé) | l'étudiant, l'administration | l'étudiant |
| `news`, `catalog`, `config` | tous | formateurs et administration |
| `audit` | administration | formateurs et administration |

Correspondance des rôles avec le menu Partager de claude.ai :

- Propriétaire : administration.
- Éditeur : formateur.
- Contributeur : étudiant.

## Tests

```bash
node tests/engine.test.js
```

Le test de bout en bout simule claude.ai et parcourt l'application sur iPhone et sur ordinateur. Il nécessite Playwright, ainsi que jspdf et jszip installés dans `<libs>` :

```bash
node tests/e2e.mjs <libs> <dossier-sortie>
```

## Limites connues

- Les quiz et challenges sont corrigés dans le navigateur. Un étudiant techniquement averti pourrait falsifier son propre score. Les validations formateur, elles, sont infalsifiables par l'étudiant.
- L'agrégation RSS automatique n'est pas possible depuis le navigateur, car la politique de sécurité de la page bloque les appels externes. Les actualités sont publiées par l'administration, ou importées par Claude dans la base.
- Les invités extérieurs à l'organisation claude.ai ne peuvent que lire. Pour une promotion entière, il faut un espace Claude Team ou Enterprise.
- L'interface est en français. Les libellés ne sont pas encore externalisés pour l'anglais.

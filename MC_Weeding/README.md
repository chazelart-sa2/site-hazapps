# Clément & Mélanie — 10 ans de mariage

Site web responsive (téléphone, tablette, ordinateur) pour l’anniversaire de mariage du **3 juillet 2027 à 16h00**.

## Contenu

- **Accès** : mot de passe demandé à l’arrivée, valable pour la session du navigateur
- **Accueil** (`index.html`) : titre, compte à rebours, boutons News & RSVP
- **News** : enveloppes débloquées chaque **20 du mois**, ouverture type booster (swipe haut → feux d’artifice → glisser vers le bas → papier)
- **RSVP** (`rsvp.html`) : réponse à l’invitation + prénoms de la famille, enregistrés dans Firestore (`mariage_presents`, 1 document par personne)
- **Qui est présent** (`presents.html`) : liste des réponses avec la correspondance du champ `choix`

## Palette

Blanc · gris argent · bleu roi

## Déploiement rapide

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
npx --yes serve .
```

Aucun build n’est requis : HTML, CSS et JS statiques.

Pour prévisualiser **toutes** les enveloppes avant leur date de déblocage :

```
index.html?preview=1
```

## Structure

```
SiteMariage/
├── index.html
├── rsvp.html
├── css/styles.css
├── js/
│   ├── news-data.js
│   ├── countdown.js
│   ├── fireworks.js
│   ├── envelope.js
│   ├── api.js
│   ├── main.js
│   ├── rsvp.js
│   └── presents.js
├── presents.html
└── README.md
```

## Firestore / API SA2

Collection `mariage_presents` (projet `sa2-game`) :

- `choix` : `1` présents · `2` présents + dormir sur place · `3` absents
- `prenom` : prénom de la personne
- 1 document par personne

API : `functions/apps/mariage` dans `C:\dev\SA2-BackEnd`.

Déployer les functions après modification :

```bash
firebase deploy --only functions
```

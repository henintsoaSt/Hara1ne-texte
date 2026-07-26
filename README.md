# Musée personnel d'écriture — Andrianasolo Henintsoa Fabio

Site statique en HTML / CSS / JavaScript vanilla — aucun framework, aucun backend.

## Structure

```
index.html      → page unique, toutes les vues sont gérées en JS (routing par #hash)
css/style.css   → tous les styles (palette indigo/nuit/or, typographie, animations)
js/data.js      → le contenu : textes classés par catégorie + fiches livres
js/app.js       → le routeur, le rendu des vues, la recherche, les animations
```

## Publier sur GitHub Pages

1. Crée un nouveau dépôt sur GitHub (public).
2. Mets ces 4 éléments (`index.html`, `css/`, `js/`, ce `README.md`) à la racine du dépôt.
3. Dans le dépôt : **Settings → Pages → Branch: main → dossier `/ (root)` → Save**.
4. Le site sera disponible à `https://TON-PSEUDO.github.io/NOM-DU-DEPOT/` après quelques minutes.

Aucune étape de build n'est nécessaire — le site fonctionne tel quel, en ouvrant directement `index.html` dans un navigateur ou en le servant depuis GitHub Pages.

## Modifier le contenu

Tout le texte vit dans `js/data.js`. Pour ajouter un poème, ouvre ce fichier et ajoute un objet dans le tableau `texts` de la catégorie voulue :

```js
{
  id: "identifiant-unique",
  title: "Titre du texte",
  kind: "Poème", // ou "Pensée", "Discours"
  text: `Le texte ici,
  avec des retours à la ligne conservés.`
}
```

Pour un livre, ajoute un objet dans le tableau `books` avec `title`, `status`, `summary` et `excerptText`.

## Notes techniques

- Routing interne via `location.hash` (`#/accueil`, `#/categorie/amour`, `#/texte/le-talent`, `#/livres`, `#/livre/mes-illusions`, `#/apropos`) — fonctionne nativement sur GitHub Pages sans configuration serveur.
- Recherche instantanée (raccourci clavier `/`), filtres par catégorie, temps de lecture estimé, curseur personnalisé, fond étoilé animé en `<canvas>`, respect de `prefers-reduced-motion`.
- Polices chargées depuis Google Fonts (Cormorant Garamond + Inter) — nécessite une connexion internet pour le rendu typographique complet ; le site reste lisible hors ligne grâce aux polices de repli.

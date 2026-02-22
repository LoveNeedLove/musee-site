# Parcours Digital Musée — Guide de contenu

## Comment fonctionne le site

Le site charge ses pages à partir de **fichiers JSON** stockés dans le dossier `content/`.
Chaque fichier correspond à une page accessible via un QR code.

Il n'y a qu'un seul fichier HTML (`index.html`). L'URL complète ressemble à :

```
index.html#/fr/ch4/focus/belkahia
           ↑   ↑    ↑     ↑
        langue chapitre type  slug (identifiant de page)
```

---

## Structure des dossiers

```
musee-site/
├── content/
│   ├── ch1/
│   │   ├── texte-salle.json
│   │   ├── pour-aller-plus-loin.json
│   │   └── focus-[artiste].json
│   ├── ch4/
│   │   ├── texte-salle.json
│   │   ├── pour-aller-plus-loin.json
│   │   ├── cartel-[artiste].json
│   │   └── focus-[artiste].json
│   └── … (un dossier par chapitre)
├── css/
│   ├── base.css         ← ne pas modifier sauf pour la mise en page globale
│   ├── themes.css       ← modifier ici pour changer les couleurs et polices
│   └── page-types.css   ← mise en page des 4 types de pages
├── images/              ← placer ici les photos des œuvres et artistes
├── js/
│   └── app.js           ← logique du site (router, chargeur, i18n)
└── index.html           ← page unique du site
```

---

## Les 4 types de pages

### 1. Texte de salle (`texte-salle.json`)
Le texte affiché dans la salle du musée, disponible en 3 langues.

**Nom du fichier :** `texte-salle.json` (un seul par chapitre)
**URL générée :** `index.html#/fr/ch1/texte-salle`

```json
{
  "type": "texte-salle",
  "chapter": "ch1",
  "chapter_label": { "fr": "Chapitre 1", "en": "Chapter 1", "ar": "الفصل الأول" },
  "fr": {
    "title": "Titre en français",
    "body": "Paragraphe 1.\n\nParagraphe 2 (séparé par une ligne vide)."
  },
  "en": { "title": "Title in English", "body": "..." },
  "ar": { "title": "العنوان بالعربية", "body": "..." }
}
```

---

### 2. Pour aller plus loin (`pour-aller-plus-loin.json`)
Texte d'approfondissement, un par chapitre.

**Nom du fichier :** `pour-aller-plus-loin.json`
**URL générée :** `index.html#/fr/ch1/pour-aller-plus-loin`

```json
{
  "type": "pour-aller-plus-loin",
  "chapter": "ch1",
  "chapter_label": { "fr": "Chapitre 1", "en": "Chapter 1", "ar": "الفصل الأول" },
  "fr": {
    "title": "Titre",
    "subtitle": "Sous-titre optionnel",
    "body": "Texte..."
  },
  "en": { "title": "...", "subtitle": "...", "body": "..." },
  "ar": { "title": "...", "subtitle": "...", "body": "..." }
}
```

---

### 3. Cartel développé (`cartel-[slug].json`)
Une œuvre avec ses informations de cartel + informations complémentaires.

**Nom du fichier :** `cartel-belkahia.json` (remplacer `belkahia` par l'identifiant de l'artiste)
**URL générée :** `index.html#/fr/ch4/cartel/belkahia`

```json
{
  "type": "cartel",
  "chapter": "ch4",
  "slug": "belkahia",
  "image": "images/ch4/Belkahia.jpg",
  "chapter_label": { "fr": "Chapitre 4", "en": "Chapter 4", "ar": "الفصل الرابع" },
  "fr": {
    "artist": "Farid Belkahia",
    "title_work": "Titre de l'œuvre",
    "date": "1965",
    "medium": "Cuivre martelé",
    "dimensions": "120 × 80 cm",
    "collection": "Collection privée",
    "cartel_text": "Texte du cartel tel qu'il figure au musée.",
    "extended_text": "Informations supplémentaires non présentes au musée."
  },
  "en": { "…": "…" },
  "ar": { "…": "…" }
}
```

**Champs optionnels :** Si un champ est absent (par ex. `collection`), il n'apparaît pas dans le tableau.

---

### 4. Focus artiste (`focus-[slug].json`)
Texte consacré à un artiste en particulier.

**Nom du fichier :** `focus-belkahia.json`
**URL générée :** `index.html#/fr/ch4/focus/belkahia`

```json
{
  "type": "focus",
  "chapter": "ch4",
  "slug": "belkahia",
  "image": "images/ch4/Belkahia.jpg",
  "chapter_label": { "fr": "Chapitre 4", "en": "Chapter 4", "ar": "الفصل الرابع" },
  "fr": {
    "title": "Farid Belkahia",
    "subtitle": "Casablanca, 1934 — Marrakech, 2014",
    "body": "Texte biographique..."
  },
  "en": { "…": "…" },
  "ar": { "…": "…" }
}
```

---

## Ajouter une nouvelle page

### Exemple : ajouter un cartel pour l'artiste Melehi au chapitre 4

1. Créer le fichier `content/ch4/cartel-melehi.json` (en s'inspirant de `cartel-belkahia.json`)
2. L'URL sera automatiquement : `index.html#/fr/ch4/cartel/melehi`
3. Générer le QR code à partir de cette URL (avec n'importe quel générateur en ligne)

### Exemple : ajouter un nouveau chapitre (ch5)

1. Créer le dossier `content/ch5/`
2. Y créer les fichiers JSON nécessaires
3. (Optionnel) Ajouter le chapitre dans la liste du menu dans `js/app.js` → section `MENU_STRUCTURE`

---

## Modifier la charte graphique d'un chapitre

Ouvrir `css/themes.css` et modifier les variables de la section correspondante :

```css
.chapter-ch4 {
  --color-accent:   #b5451b;   /* couleur principale du chapitre */
  --color-tag-bg:   #b5451b;   /* fond de l'étiquette de type */
  --font-heading:   'Playfair Display', serif;  /* police des titres */
}
```

Pour utiliser une police Google Fonts :
1. Aller sur [fonts.google.com](https://fonts.google.com)
2. Choisir une police, copier le lien `<link>`
3. Coller ce lien dans `index.html` (dans le `<head>`, avant les CSS)
4. Utiliser le nom de la police dans `themes.css`

---

## Images

- Placer les images dans `images/ch1/`, `images/ch4/`, etc.
- Dans le JSON, le chemin est relatif au fichier `index.html` : `"image": "images/ch4/Belkahia.jpg"`
- Formats recommandés : JPG pour les photos, PNG pour les images avec transparence
- Taille recommandée : max 1200px de large, optimisées pour le web

---

## Ajouter une page au menu

Dans `js/app.js`, trouver la section `MENU_STRUCTURE` et ajouter une entrée :

```js
{
  chapter: 'ch5',
  label: { fr: 'Chapitre 5', en: 'Chapter 5', ar: 'الفصل الخامس' },
  pages: [
    { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
    { type: 'focus', slug: 'kacimi', label: { fr: 'Mohamed Kacimi', en: 'Mohamed Kacimi', ar: 'محمد قاسمي' } }
  ]
}
```

---

## Générer un QR code

Une fois le site en ligne, pour chaque page, générez un QR code à partir de son URL complète.
Exemple avec le site hébergé sur `https://mon-musee.github.io/` :
```
https://mon-musee.github.io/#/fr/ch4/focus/belkahia
```

Outils gratuits de génération de QR codes : qr-code-generator.com, goqr.me, etc.

---

## Lancer le site en local (pour tester)

**Méthode simple :** Ouvrir directement `index.html` dans un navigateur.

> **Note :** Pour que le chargement des fichiers JSON fonctionne en local, il faut servir les fichiers via un serveur web local (pas simplement double-cliquer sur le fichier). Si vous avez VSCode, installez l'extension **Live Server** et cliquez sur "Go Live".

**Avec Python :**
```bash
cd musee-site
python -m http.server 8000
# Puis ouvrir http://localhost:8000
```

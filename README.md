# Mohamed Cosmétique — boutique bilingue FR / AR

Prototype de boutique e-commerce premium, mobile-first, pour **Mohamed Cosmétique**
(cosmétiques, maquillage & articles coiffure — Oued Djer, Algérie), avec un tableau de
bord gérant complet et une commande en **paiement à la livraison (COD) dans les 58 wilayas**.

> Prototype de démonstration : les données sont stockées dans le `localStorage` du navigateur.
> Aucune photo fournie par le client n'est utilisée — les visuels sont des placeholders générés
> (voir « Assets » plus bas). Le logo du header est un monogramme vectoriel original.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build
```

## Routes

| Route | Contenu |
| --- | --- |
| `/` | Vitrine : ticker, carrousel, univers, filtre teintes, catalogue, histoire de la boutique |
| `/produit/:id` | Fiche produit : galerie swipe, teintes, quantité, ajout panier, commande COD |
| `/favoris` | Mes favoris |
| `/admin` | Dashboard gérant (4 onglets) |

## Fonctionnalités clés

**Bilingue FR / AR**
- Switch `FR | AR` dans le header, `dir="rtl"` + typographies dédiées (Playfair Display / Plus Jakarta Sans
  côté FR, Cairo côté AR).
- **Prix toujours en LTR isolé** : chaque prix, ancien prix, remise et total est rendu dans un
  conteneur `dir="ltr"` + `unicode-bidi: isolate` (composant `<Price />` / classe `.price-ltr`),
  donc `1 400 DA` s'affiche exactement pareil en français et en arabe.

**Vitrine**
- Bandeau d'annonce défilant + liens sociaux (éditable).
- Carrousel hero illimité : auto-play, swipe, flèches, dots, CTA — desktop en split éditorial,
  mobile en plein écran.
- Univers dynamiques (chips horizontales) et rafraîchis depuis l'admin.
- **Filtre teinte** : sélectionne une couleur → filtre les modèles par proximité de teinte
  et **bascule chaque carte sur l'image de cette teinte**.
- Grille **2 colonnes mobile** (3–4 en desktop) avec une seule carte par modèle :
  swipe d'images, pastilles de teintes, badge remise `−%`, ancien prix barré, favori, ajout rapide.
- Fiche produit avec galerie, sélecteur de teinte, quantité, description, barre d'action mobile.
- Navigation basse type app (Boutique / Favoris / Panier) avec compteurs live + safe-area.

**Commande COD**
- Tiroir panier → formulaire : nom, téléphone (validation DZ), **58 wilayas**, commune, adresse,
  domicile / stop-desk avec frais calculés par zone, note, récapitulatif (teinte incluse), total.
- La commande est créée avec un numéro `MC-xxxx` et apparaît immédiatement dans l'admin.

**Dashboard `/admin`**
1. **Commandes & analyses** — filtres Aujourd'hui / Hier / 7 jours / Ce mois / période personnalisée,
   4 KPI (commandes, confirmées, CA, en attente/annulées) avec badge de croissance vs période
   précédente, tableau + cartes mobile, détail commande, changement de statut, suppression confirmée,
   **export CSV Excel-ready** des commandes confirmées de la période.
2. **Produits** — création / édition / suppression, images illimitées (URL ou upload compressé),
   teintes (nom FR/AR, couleur, image liée), prix + prix barré (remise calculée), stock, catégorie.
3. **Catégories** — ajout, renommage FR/AR, réordonnancement, suppression (bloquée si des produits
   y sont rattachés).
4. **Bannière & contenu** — édition des bannières (texte FR/AR, CTA, lien, image, ambiance,
   ajout/suppression/réordonnancement illimité), barre d'annonce, slogan, message de livraison,
   horaires, liens Instagram / Facebook / Google Maps, téléphone.

Le bouton ↻ du header admin réinitialise les données de démo (20 commandes réparties sur
aujourd'hui, hier, les 7 derniers jours et le mois en cours).

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 · React Router · état + persistance `localStorage`
(clé `mc-store-v1`). Aucun backend requis pour la démo. `vercel.json` inclut le rewrite SPA.

## Assets

- 10 photographies produits générées (brosse, fonds de teint, lip oils) + 1 déclinaison de teinte
  obtenue par étalonnage de la photo existante.
- 6 rendus studio vectoriels générés par `scripts/generate-product-art.py` (rouges à lèvres,
  palettes, mascara, sérum, blush) pour rester cohérent avec la lumière et le fonds des photos.
- Logo / favicon : monogramme vectoriel original aux couleurs de la marque.

Tous les visuels sont des placeholders modifiables depuis l'admin (URL ou upload).

## Pistes pour la suite

Branchement Supabase (produits, commandes, stock en temps réel), authentification gérant,
notifications de commande, pages livraison/retours, SEO multi-langues.

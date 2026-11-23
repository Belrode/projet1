# FitCoach : Chat IA (Mini-projet 1)

Application React Native (Expo + TypeScript) à écran unique pour discuter avec un **coach sportif** propulsé par l'IA.
Le coach propose des programmes d'entraînement adaptés au niveau et à l'objectif de l'utilisateur, explique la bonne exécution des exercices et motive, en renvoyant vers un professionnel de santé en cas de douleur ou de blessure.
Un **mode démo (mock)** permet de tester l'application sans clé d'API.

## 📸 Captures d'écran

<!-- TODO : ajouter les captures dans docs/ puis décommenter
| Accueil | Conversation | Erreur |
|---|---|---|
| ![Accueil](docs/accueil.png) | ![Conversation](docs/conversation.png) | ![Erreur](docs/erreur.png) |
-->

## 🚀 Installation et lancement

**Prérequis :** Node.js (LTS), npm, et l'app **Expo Go** sur votre téléphone (ou un émulateur).

```bash
git clone <url-du-depot>
cd rn-ia-projet1-chat
npm install
cp .env.example .env      # sous PowerShell : Copy-Item .env.example .env
```

Ouvrez `.env` et choisissez **une** des deux options :

- **Sans clé (mode démo)** : `EXPO_PUBLIC_USE_MOCK=true`
- **Avec la vraie IA** : `EXPO_PUBLIC_USE_MOCK=false` et `EXPO_PUBLIC_AI_API_KEY=<votre clé Gemini>`

Puis lancez :

```bash
npx expo start
```

Scannez le QR code avec Expo Go (le téléphone et le PC doivent être sur le même Wi-Fi).

> Après une modification de `.env`, relancez avec `npx expo start --clear` pour que la nouvelle valeur soit prise en compte.

## 🧪 Mode mock

Avec `EXPO_PUBLIC_USE_MOCK=true` :

- aucun appel réseau n'est fait, les réponses sont pré-écrites (`src/services/ai.ts`) ;
- un délai de 1,2 s simule le temps de réponse (l'indicateur de chargement s'affiche) ;
- **pour tester une erreur**, envoyez un message contenant le mot **« erreur »** : le bandeau rouge et le bouton « Réessayer » apparaissent ;
- l'en-tête affiche « Mode démo (réponses simulées) ».

Le reste de l'application fonctionne exactement comme avec la vraie IA : seule la source de la réponse change.

## 🤖 Fournisseur et modèle d'IA

- **Fournisseur :** Google Gemini (API REST `generateContent`)
- **Modèle par défaut :** `gemini-3.8-flash` (modifiable via `EXPO_PUBLIC_AI_MODEL`)
- **Pourquoi :** offre gratuite suffisante pour un projet de cours, modèle rapide (adapté au chat), et multimodal : la même clé servira pour le projet 3 (analyse d'images).

## 🗂️ Structure du projet

```text
App.tsx                      Point d'entrée (SafeAreaProvider + écran)
src/
├── screens/ChatScreen.tsx   État de la conversation, envoi, erreurs, défilement
├── components/
│   ├── MessageBubble.tsx    Bulle utilisateur / IA
│   ├── ChatInput.tsx        Champ de saisie + bouton Envoyer
│   ├── TypingIndicator.tsx  Indicateur de chargement
│   └── ErrorBanner.tsx      Message d'erreur + bouton Réessayer
├── services/
│   ├── ai.ts                Appel Gemini (fetch), gestion des erreurs, mode mock
│   └── prompts.ts           Prompt système du coach sportif
├── types/chat.ts            Types Message / Role
└── theme.ts                 Couleurs partagées
```

## ✅ Fonctionnalités

**Checklist fonctionnelle**

- [x] Écran de chat avec bulles utilisateur / IA visuellement différentes
- [x] Champ de saisie + bouton « Envoyer » désactivé si le champ est vide
- [x] Appel API avec `fetch` dans un fichier séparé (`src/services/ai.ts`)
- [x] Prompt système : rôle de coach sportif (`src/services/prompts.ts`)
- [x] Indicateur de chargement pendant la réponse
- [x] Erreurs visibles (réseau, timeout, clé invalide, quota, réponse vide) avec bouton « Réessayer »
- [x] `KeyboardAvoidingView` + défilement automatique vers le dernier message
- [x] Mode mock fonctionnel

**Checklist qualité**

- [x] Code découpé en composants
- [x] Aucune clé d'API dans le dépôt (`.env` ignoré, `.env.example` fourni)
- [x] TypeScript strict

**Bonus**

- [x] Historique envoyé au modèle (il garde le contexte de la conversation)
- [x] Bouton « Nouvelle conversation »
- [ ] Réponse en streaming

## ⚠️ Limites connues

- **La clé d'API est embarquée dans l'application** (variables `EXPO_PUBLIC_*`). C'est acceptable pour un exercice, mais en production il faudrait un serveur proxy qui garde la clé.
- La conversation n'est pas sauvegardée : elle disparaît à la fermeture de l'app.
- Tout l'historique est renvoyé à chaque message : une très longue conversation consomme plus de tokens.
- Le Markdown renvoyé par le modèle (`**gras**`, blocs de code) est affiché en texte brut.
- Pas de streaming : la réponse s'affiche d'un coup.
- Les conseils du coach sont générés par une IA : ils peuvent être imprécis et **ne remplacent pas l'avis d'un médecin ou d'un coach diplômé**.

## 👤 Auteur

<!-- TODO : compléter -->
Nom Prénom

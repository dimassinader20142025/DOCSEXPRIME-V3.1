# 🇹🇳 DocSexprime Tunisie — Version 4.0 (Mobile, Contenu Scientifique & Praticiens)

Plateforme d'éducation sexuelle clinique et d'accompagnement psychosocial pour la jeunesse tunisienne (15-25 ans) et les professionnels de santé. Adaptée au contexte socioculturel et au cadre légal tunisien, disponible en **Français**, **Arabe Tunisien (Dérja)** et **Anglais**.

---

## 🌟 Nouveautés de la Version 4.0

1. **Bibliothèque Scientifique Enrichie (13 articles trilingues)** :
   - Articles médicaux illustrés, vidéos YouTube pédagogiques intégrées et références scientifiques complètes (OMS, ONFP, PubMed, Loi Organique n° 58-2017) en Français, Arabe et Anglais.
2. **Assistant IA Amel avec Rendu Markdown** :
   - Propulsé par `@google/genai` (`gemini-3.1-flash-lite` avec bascule automatique sur `gemini-4-hydrogen`), avec mise en forme structurée (titres, listes à puces, mise en gras) adaptée à l'arabe RTL et au français/anglais LTR.
3. **Synthèse Vocale Médicale (TTS)** :
   - Lecture audio des articles via `gemini-3.8-flash-lite-tts` et bascule automatique sur l'API `SpeechSynthesis` du navigateur si la synthèse serveur est indisponible.
4. **Espace Praticien Sécurisé côté Serveur** :
   - Authentification vérifiée côté serveur via la variable `CLINICIAN_PASSCODE` ou via une configuration initiale sécurisée lors de la première connexion.
   - Protection des routes cliniques (réponses aux questions, gestion des articles, export JSON `/api/export/qa`) par jetons de session signés et révocation à la déconnexion.
5. **Discrétion, Recherche Globale & Urgence Nationale** :
   - Bouton d'urgence **Quick Exit** en haut de page, recherche temps réel (`Ctrl + K`), navigation mobile en bas d'écran et bannière permanente avec le numéro vert national **1899** et les centres régionaux de l'**ONFP**.

---

## 🛠️ Stack Technique

- **Frontend** : React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, Recharts, Motion.
- **Backend** : Node.js, Express 4, `tsx` (développement), `esbuild` (bundle production).
- **Base de données** : SQLite embarquée via `better-sqlite3` (`data/docsexprime.db` en mode WAL).
- **Intelligence Artificielle** : Google GenAI SDK (`@google/genai`) — `gemini-3.1-flash-lite`, `gemini-4-hydrogen` et `gemini-3.8-flash-lite-tts`.

---

## 🚀 Installation & Démarrage

### 1. Prérequis
- **Node.js** (v18 ou supérieur recommandé)

### 2. Configuration des variables d'environnement
Créez un fichier `.env` ou `.env.local` à la racine (voir `.env.example`) :
```env
# Clé API Google Gemini (requise pour l'assistant Amel IA et la synthèse vocale Gemini)
GEMINI_API_KEY=votre_cle_gemini_ici

# Code d'accès pour l'Espace Praticien (optionnel : si omis, défini lors de la première connexion)
CLINICIAN_PASSCODE=votre_code_praticien_secret
```

### 3. Lancer en développement
```bash
npm run dev
```
L'application démarre sur : **`http://localhost:3000`**

### 4. Vérification du typage (TypeScript)
```bash
npm run lint
```

### 5. Compiler pour la production (Full-Stack Render / Cloud Run)
```bash
npm run build
npm start
```

### 6. Déploiement Frontend Statique (Cloudflare Pages)
- **Build command** : `npm run build:static`
- **Build output directory** : `dist`
- **Variables d'environnement Cloudflare Pages** :
  - `VITE_API_BASE_URL` : URL du backend principal Render (ex. `https://docsexprime-v3-1.onrender.com`)
  - `VITE_API_FALLBACK_URL` : URL du backend de secours Cloud Run
- N'oubliez pas d'ajouter l'URL `https://<votre-projet>.pages.dev` dans la variable `ALLOWED_ORIGINS` sur Render.

---

## 📞 Ressources Publiques & Transparence

- **Statut du projet** : Initiative éducative indépendante et gratuite (sans affiliation gouvernementale ni commerciale).
- **Numéro d'urgence national Tunisie** : `1899` (Numéro vert gratuit 24/7 — écoute et protection contre les violences)
- **Références publiques citées** : [ONFP (Office National de la Famille et de la Population)](https://www.onfp.nat.tn), OMS et Loi Organique n° 58-2017.

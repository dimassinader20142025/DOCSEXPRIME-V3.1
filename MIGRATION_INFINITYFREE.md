# Guide de Migration, Clonage GitHub & Synchronisation InfinityFree

Ce guide explique comment cloner **DocSexprime Tunisie v4.0** sur votre nouveau domaine **`docsexprime-tunisie.site.je`** hébergé sur **InfinityFree** et synchronisé automatiquement avec **GitHub**, tout en conservant intact votre hébergement actuel (Cloud Run / Google AI Studio).

---

## ⚠️ Architecture importante (InfinityFree vs Node.js)

- **InfinityFree** est un hébergeur **statique + PHP/MySQL** : il ne peut pas exécuter un serveur Node.js (`server.ts`, Express, SQLite, `@google/genai`, Cloud SQL).
- **Solution hybride sans perte :**
  1. **Hébergement actuel (Cloud Run)** : reste en ligne et continue d'héberger le site original **ET** sert de backend API (`/api/amel-advisor`, `/api/articles/tts`, `/api/questions`, `/api/sql/journal`, `/api/auth/clinician`). Le serveur Express autorise déjà CORS pour `https://docsexprime-tunisie.site.je` et `https://www.docsexprime-tunisie.site.je`.
  2. **Nouveau site sur InfinityFree (`https://docsexprime-tunisie.site.je`)** : héberge le build statique (`dist/`) dans `/htdocs/`, déployé automatiquement depuis GitHub via `.github/workflows/deploy-infinityfree.yml`.

---

## Étape 1 : Pousser et synchroniser le projet sur GitHub

Dans un terminal à la racine du projet :

```bash
git init
git branch -M main
git add .
git commit -m "Initial commit: DocSexprime Tunisie v4.0 + InfinityFree CI/CD"
git remote add origin https://github.com/<VOTRE_COMPTE_GITHUB>/<VOTRE_DEPOT>.git
git push -u origin main
```

---

## Étape 2 : Vérifier le DNS & activer le SSL sur InfinityFree

1. Votre hébergement InfinityFree pour **`docsexprime-tunisie.site.je`** pointe vers le dossier **`/htdocs/`**.
2. Vérifiez que les DNS du domaine pointent bien vers InfinityFree (ou enregistrement `A` vers l'IP de votre compte InfinityFree).
3. Dans **InfinityFree Client Area → Free SSL Certificates**, générez et installez le certificat SSL gratuit pour `docsexprime-tunisie.site.je` (HTTPS est obligatoire pour le GPS, la PWA et la connexion Google).

---

## Étape 3 : Configurer la synchronisation automatique GitHub → InfinityFree

Dans votre dépôt GitHub : **Settings → Secrets and variables → Actions → New repository secret**, ajoutez :

| Secret GitHub | Valeur |
|---|---|
| `INFINITYFREE_FTP_SERVER` | Serveur FTP InfinityFree (ex. `ftpupload.net`, visible dans *Account Details*) |
| `INFINITYFREE_FTP_USERNAME` | Votre identifiant FTP InfinityFree |
| `INFINITYFREE_FTP_PASSWORD` | Votre mot de passe FTP InfinityFree |
| `VITE_API_BASE_URL` | URL publique HTTPS de votre backend Cloud Run actuel (sans `/` final) |
| `VITE_GOOGLE_MAPS_API_KEY` | Clé API navigateur Google Maps Platform |

Dès que vous exécutez `git push origin main` (ou lancez manuellement le workflow dans l'onglet **Actions**), GitHub compile `dist/` (avec `public/.htaccess` inclus) et synchronise `/htdocs/` sur InfinityFree.

---

## Étape 4 : Autoriser `docsexprime-tunisie.site.je` sur Google Cloud & Firebase

Pour que la connexion Google, Google Drive, Firestore et Google Maps fonctionnent sur `https://docsexprime-tunisie.site.je` :

1. **Firebase Authentication** : Console Firebase (`robust-descent-83n78`) → *Authentication* → *Settings* → *Authorized domains* → ajouter `docsexprime-tunisie.site.je` et `www.docsexprime-tunisie.site.je`.
2. **Google OAuth (Google Drive)** : Google Cloud Console (`robust-descent-83n78`) → *APIs & Services* → *Credentials* → Client OAuth 2.0 → ajouter `https://docsexprime-tunisie.site.je` et `https://www.docsexprime-tunisie.site.je` dans *Authorized JavaScript origins*.
3. **Google Maps API Key** : Google Cloud Console → *Credentials* → restreindre la clé par *HTTP referrers* en ajoutant `https://docsexprime-tunisie.site.je/*` et `https://www.docsexprime-tunisie.site.je/*`.

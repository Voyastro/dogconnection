# Guide de Déploiement sur Hostinger

## ⚠️ PROBLÈME ACTUEL

Votre site https://education-canine-vendee.fr/ ne charge pas car **Hostinger ne peut pas builder automatiquement les projets Node.js/Vite**.

Les variables d'environnement Supabase doivent être intégrées PENDANT le build, ce que Hostinger ne peut pas faire automatiquement.

### Action Rapide

**Pour réparer votre site IMMÉDIATEMENT :** Suivez la Solution 1 (Netlify) - c'est gratuit, rapide, et automatique. Vous pouvez tout configurer en 15 minutes.

## Solutions Disponibles

### ✅ Solution 1 : Netlify (RECOMMANDÉ - Gratuit et Automatique)

**Avantages :**
- Build automatique avec les variables d'environnement
- Déploiement automatique à chaque modification
- HTTPS gratuit
- CDN mondial
- Gratuit pour votre usage

**Inconvénient :**
- Vous devez pointer votre domaine vers Netlify (simple)

👉 **[Voir le guide Netlify complet ci-dessous](#solution-netlify-recommandé)**

---

### Solution 2 : Build Manuel sur Hostinger (Plus compliqué)

**Avantages :**
- Vous restez 100% sur Hostinger

**Inconvénients :**
- Vous devez rebuilder et réuploader à CHAQUE modification
- Chronophage et risque d'erreurs
- Pas de déploiement automatique

👉 **[Voir le guide manuel ci-dessous](#solution-build-manuel-sur-hostinger)**

---

## Solution Netlify (RECOMMANDÉ)

### Étape 1 : Créer un compte Netlify

1. Allez sur https://app.netlify.com/signup
2. Inscrivez-vous gratuitement (avec GitHub ou email)

### Étape 2 : Déployer votre site

#### Si vous avez votre code sur GitHub/GitLab :

1. Dans Netlify, cliquez sur **"Add new site"** → **"Import an existing project"**
2. Connectez votre compte GitHub/GitLab
3. Sélectionnez votre dépôt
4. Configuration du build :
   - **Build command :** `npm run build`
   - **Publish directory :** `dist`
5. Cliquez sur **"Add environment variables"** et ajoutez :
   ```
   VITE_SUPABASE_URL = https://uuoxnkplymdaxfpxztbd.supabase.co
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1b3hua3BseW1kYXhmcHh6dGJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4OTEwNTEsImV4cCI6MjA3ODQ2NzA1MX0.nhwQU2oySgEDi8FW-hApL4M9sGEUa1AK05LnTCwdtF4
   ```
6. Cliquez sur **"Deploy site"**

#### Si vous n'avez PAS de code sur Git :

1. Builder localement (voir la section build manuel ci-dessous)
2. Dans Netlify, cliquez sur **"Add new site"** → **"Deploy manually"**
3. Glissez-déposez le dossier `dist/` entier

### Étape 3 : Pointer votre domaine vers Netlify

1. Dans Netlify, allez dans **"Domain settings"**
2. Cliquez sur **"Add custom domain"**
3. Entrez `education-canine-vendee.fr`
4. Netlify vous demandera de vérifier la propriété du domaine

**Configuration DNS sur Hostinger :**

1. Connectez-vous à votre compte Hostinger
2. Allez dans **"Domaines"** → Sélectionnez `education-canine-vendee.fr`
3. Cliquez sur **"DNS / Nameservers"**

**Option A - Enregistrements DNS (Plus simple) :**
- Supprimez l'enregistrement A existant
- Ajoutez un enregistrement A :
  - **Type :** A
  - **Nom :** @ (ou laissez vide)
  - **Pointe vers :** `75.2.60.5` (IP de Netlify - vérifiez dans votre dashboard Netlify)
- Ajoutez un enregistrement CNAME :
  - **Type :** CNAME
  - **Nom :** www
  - **Pointe vers :** `votre-site.netlify.app`

**Option B - Nameservers Netlify (Plus automatique) :**
- Dans Netlify, utilisez leurs nameservers custom
- Dans Hostinger, remplacez les nameservers par ceux de Netlify
- Netlify gérera tout le DNS automatiquement

### Étape 4 : Activer HTTPS

1. Dans Netlify, HTTPS est automatiquement activé avec Let's Encrypt
2. Attendez quelques minutes après la configuration DNS
3. Netlify fournira automatiquement un certificat SSL

### Étape 5 : Vérifier

1. Attendez 5-30 minutes pour la propagation DNS
2. Visitez https://education-canine-vendee.fr/
3. Votre site devrait maintenant fonctionner parfaitement !
4. Ouvrez la console du navigateur (F12) pour vérifier qu'il n'y a pas d'erreurs

### Déploiements futurs

Si vous avez connecté un dépôt Git :
- Chaque fois que vous poussez du code, Netlify redéploie automatiquement
- Vous pouvez voir l'historique des déploiements dans le dashboard Netlify
- Possibilité de rollback vers une version précédente en un clic

---

## Solution Build Manuel sur Hostinger

### Prérequis

- Un compte Hostinger avec hébergement web actif
- Accès au panneau de contrôle Hostinger (hPanel)
- Node.js installé sur votre ordinateur local

### Étape 1 : Builder le projet localement

**Sur votre ordinateur :**

1. Assurez-vous que votre fichier `.env` contient les bonnes variables :
   ```env
   VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1b3hua3BseW1kYXhmcHh6dGJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4OTEwNTEsImV4cCI6MjA3ODQ2NzA1MX0.nhwQU2oySgEDi8FW-hApL4M9sGEUa1AK05LnTCwdtF4
   ```

2. Ouvrez un terminal dans le dossier du projet

3. Installez les dépendances (si pas déjà fait) :
   ```bash
   npm install
   ```

4. Buildez le projet :
   ```bash
   npm run build
   ```

5. Un dossier `dist/` sera créé avec tous les fichiers optimisés

### Étape 2 : Vérifier le contenu du dossier dist

Le dossier `dist/` doit contenir :
- `index.html`
- `assets/` (CSS et JS)
- `.htaccess` (créé automatiquement depuis le dossier public)
- `robots.txt`
- `logo.svg`
- Autres fichiers statiques

### Étape 3 : Uploader vers Hostinger

### Option A : Via le Gestionnaire de Fichiers (Recommandé)

1. **Connectez-vous à hPanel**
   - Allez sur https://hpanel.hostinger.com
   - Connectez-vous avec vos identifiants

2. **Accédez au Gestionnaire de Fichiers**
   - Dans le tableau de bord, cliquez sur "Gestionnaire de fichiers"
   - Naviguez vers le dossier `public_html`

3. **Supprimez les fichiers existants** (si c'est une nouvelle installation)
   - Sélectionnez tous les fichiers dans `public_html`
   - Cliquez sur "Supprimer"

4. **Uploadez les fichiers**
   - Cliquez sur "Upload"
   - Sélectionnez TOUT le contenu du dossier `dist/` (pas le dossier lui-même)
   - Attendez que l'upload soit terminé

5. **Vérifiez la structure**
   - Votre `public_html` doit contenir directement :
     - `index.html`
     - `assets/`
     - `.htaccess`
     - etc.

### Option B : Via FTP

1. **Obtenez vos identifiants FTP**
   - Dans hPanel, allez dans "Comptes FTP"
   - Notez : serveur, nom d'utilisateur, mot de passe, port

2. **Connectez-vous avec un client FTP** (FileZilla recommandé)
   - Hôte : ftp.votredomaine.com
   - Nom d'utilisateur : votre_utilisateur_ftp
   - Mot de passe : votre_mot_de_passe
   - Port : 21

3. **Uploadez les fichiers**
   - Naviguez vers `public_html`
   - Uploadez tout le contenu de `dist/`

## Étape 4 : Vérifications Post-Déploiement

### 4.1 Tester le site

1. Ouvrez votre navigateur
2. Visitez votre domaine : https://votredomaine.com
3. Vérifiez que la page d'accueil s'affiche correctement

### 4.2 Tester les fonctionnalités

- ✅ Navigation entre les pages
- ✅ Connexion admin (contact@dogconnection.fr / Admin2024)
- ✅ Inscription utilisateur
- ✅ Affichage des modules
- ✅ Formulaire de contact

### 4.3 Vérifier HTTPS

- Assurez-vous que votre site redirige automatiquement vers HTTPS
- Vérifiez le certificat SSL dans Hostinger (normalement automatique)

## Étape 5 : Configuration du Domaine (si nécessaire)

### Si vous utilisez un sous-domaine

1. Dans hPanel, allez dans "Domaines"
2. Cliquez sur "Créer un sous-domaine"
3. Entrez le nom (ex: formation)
4. Sélectionnez le domaine principal
5. Le document root doit pointer vers `public_html`

### Si vous utilisez un domaine externe

1. Configurez les DNS chez votre registrar
2. Pointez vers les serveurs DNS Hostinger :
   - ns1.dns-parking.com
   - ns2.dns-parking.com

## Étape 6 : Optimisations Recommandées

### 6.1 Activer la compression

Le fichier `.htaccess` inclut déjà la configuration de compression.

### 6.2 Configurer le cache

Dans hPanel :
1. Allez dans "Performance"
2. Activez le "Cache LiteSpeed" (si disponible)

### 6.3 Configurer les emails

Si vous utilisez des emails avec votre domaine :
1. Allez dans "Emails" dans hPanel
2. Créez contact@votredomaine.com
3. Configurez les redirections si nécessaire

## Dépannage

### Le site affiche une erreur 404

- Vérifiez que le fichier `.htaccess` est présent dans `public_html`
- Vérifiez que mod_rewrite est activé (normalement activé par défaut sur Hostinger)

### Les styles CSS ne s'appliquent pas

- Vérifiez que le dossier `assets/` a été uploadé
- Vérifiez les permissions des fichiers (644 pour les fichiers, 755 pour les dossiers)
- Videz le cache de votre navigateur (Ctrl + F5)

### Les redirections ne fonctionnent pas

- Vérifiez que le fichier `.htaccess` est bien présent
- Vérifiez qu'il n'y a pas de conflit avec d'autres règles .htaccess

### Erreurs de connexion à Supabase

- Vérifiez que les variables d'environnement sont correctement configurées dans le build
- Les variables doivent être présentes AVANT le build
- Rebuild si nécessaire après modification du .env

### Page blanche après déploiement

- Ouvrez la console du navigateur (F12) pour voir les erreurs
- Vérifiez que tous les fichiers ont été uploadés
- Vérifiez les permissions des fichiers

## Mise à jour du site

Pour mettre à jour votre site :

1. Faites vos modifications localement
2. Testez en local avec `npm run dev`
3. Buildez : `npm run build`
4. Uploadez uniquement les fichiers modifiés dans `dist/`
5. Videz le cache du navigateur pour voir les changements

## Support

### Hostinger
- Documentation : https://support.hostinger.com
- Support : Via ticket dans hPanel

### Supabase
- Documentation : https://supabase.com/docs
- Dashboard : https://app.supabase.com

## Checklist de Déploiement

- [ ] Variables d'environnement configurées
- [ ] Build réussi sans erreurs
- [ ] Fichier .htaccess présent
- [ ] Tous les fichiers du dossier dist/ uploadés
- [ ] Structure correcte dans public_html
- [ ] Site accessible via le domaine
- [ ] HTTPS fonctionnel
- [ ] Navigation entre pages OK
- [ ] Connexion admin testée
- [ ] Formulaires fonctionnels
- [ ] Images et styles chargés

## Notes Importantes

1. **Ne jamais committer le fichier .env** - Il contient vos clés secrètes
2. **Toujours tester en local** avant de déployer
3. **Gardez une sauvegarde** de vos fichiers avant chaque mise à jour
4. **Videz le cache** après chaque déploiement pour voir les changements

## Prochaines Étapes Recommandées

1. Configurer un nom de domaine personnalisé
2. Activer le CDN Cloudflare (gratuit avec Hostinger)
3. Configurer les sauvegardes automatiques
4. Installer Google Analytics (si souhaité)
5. Optimiser les images avec un CDN

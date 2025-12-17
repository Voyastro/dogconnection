# Guide de Déploiement - DogConnection

Ce guide vous explique comment déployer votre site sur différents hébergeurs.

## Prérequis

Avant de déployer, assurez-vous d'avoir :

1. ✅ Un compte Git (GitHub, GitLab ou Bitbucket)
2. ✅ Votre code poussé sur un repository Git
3. ✅ Vos variables d'environnement Supabase (dans `.env`)

## Option 1 : Netlify (Recommandé - Gratuit)

Netlify offre SSL gratuit, déploiement automatique et hébergement illimité pour les sites statiques.

### Étapes de déploiement sur Netlify :

1. **Créer un compte Netlify**
   - Allez sur https://www.netlify.com
   - Inscrivez-vous avec GitHub/GitLab/Bitbucket

2. **Connecter votre repository**
   - Cliquez sur "Add new site" > "Import an existing project"
   - Sélectionnez votre provider Git (GitHub/GitLab/Bitbucket)
   - Autorisez Netlify à accéder à vos repositories
   - Sélectionnez le repository de votre site

3. **Configurer le build**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Laissez les autres paramètres par défaut

4. **Ajouter les variables d'environnement**
   - Dans "Site settings" > "Environment variables"
   - Ajoutez ces variables :
     ```
     VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
     VITE_SUPABASE_ANON_KEY=votre_anon_key
     ```

5. **Déployer**
   - Cliquez sur "Deploy site"
   - Attendez 2-3 minutes que le build se termine
   - Votre site est en ligne !

6. **Configurer votre domaine personnalisé**
   - Dans "Domain settings" > "Add custom domain"
   - Entrez votre nom de domaine (ex: dogconnection.fr)
   - Suivez les instructions pour configurer vos DNS

### Configuration DNS pour Netlify

Chez votre registrar de domaine (OVH, Gandi, etc.) :

```
Type A     @ (ou dogconnection.fr)     75.2.60.5
Type CNAME www                          votre-site.netlify.app
```

**SSL sera automatiquement activé par Netlify (gratuit via Let's Encrypt)**

---

## Option 2 : Vercel (Alternative gratuite)

Vercel est aussi excellent pour les sites React/Vite.

### Étapes de déploiement sur Vercel :

1. **Créer un compte Vercel**
   - Allez sur https://vercel.com
   - Inscrivez-vous avec GitHub/GitLab/Bitbucket

2. **Importer votre projet**
   - Cliquez sur "Add New" > "Project"
   - Sélectionnez votre repository
   - Vercel détecte automatiquement Vite

3. **Configurer les variables d'environnement**
   - Dans la configuration du projet, section "Environment Variables"
   - Ajoutez :
     ```
     VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
     VITE_SUPABASE_ANON_KEY=votre_anon_key
     ```

4. **Déployer**
   - Cliquez sur "Deploy"
   - Le site se build et se déploie automatiquement

5. **Domaine personnalisé**
   - Dans "Settings" > "Domains"
   - Ajoutez votre domaine personnalisé

### Configuration DNS pour Vercel

```
Type A     @     76.76.21.21
Type CNAME www   cname.vercel-dns.com
```

---

## Option 3 : Cloudflare Pages (Gratuit)

### Étapes de déploiement sur Cloudflare Pages :

1. **Créer un compte Cloudflare**
   - Allez sur https://pages.cloudflare.com

2. **Créer un projet**
   - "Create a project" > "Connect to Git"
   - Sélectionnez votre repository

3. **Configuration du build**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variables :
     ```
     VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
     VITE_SUPABASE_ANON_KEY=votre_anon_key
     ```

4. **Déployer**
   - Le site se déploie automatiquement

---

## Option 4 : Hébergeur traditionnel (OVH, o2switch, etc.)

Pour un hébergeur web classique avec FTP/SFTP :

### Étape 1 : Build en local

```bash
# Installer les dépendances
npm install

# Créer le build de production
npm run build
```

Cela crée un dossier `dist/` avec tous les fichiers statiques.

### Étape 2 : Configuration du fichier .htaccess

Créez un fichier `.htaccess` dans le dossier `dist/` :

```apache
# Redirection HTTP vers HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# SPA Routing - Rediriger toutes les requêtes vers index.html
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# Headers de sécurité
<IfModule mod_headers.c>
  Header set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
  Header set X-Frame-Options "DENY"
  Header set X-Content-Type-Options "nosniff"
  Header set X-XSS-Protection "1; mode=block"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>

# Cache des assets
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/gif "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType application/font-woff2 "access plus 1 year"
</IfModule>
```

### Étape 3 : Upload via FTP

1. Connectez-vous à votre FTP avec FileZilla ou autre client FTP
2. Uploadez TOUT le contenu du dossier `dist/` vers le dossier `public_html/` ou `www/`
3. Uploadez aussi le fichier `.htaccess`

### Étape 4 : Variables d'environnement

Pour les hébergeurs traditionnels, les variables d'environnement sont intégrées dans le build.

**IMPORTANT** : Avant de faire `npm run build`, assurez-vous que votre fichier `.env` contient les bonnes valeurs :

```env
VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
VITE_SUPABASE_ANON_KEY=votre_anon_key
```

Ces valeurs seront compilées dans le JavaScript lors du build.

---

## Configuration SSL/HTTPS

### Hébergeurs avec SSL automatique
- ✅ Netlify : SSL gratuit automatique (Let's Encrypt)
- ✅ Vercel : SSL gratuit automatique
- ✅ Cloudflare Pages : SSL gratuit automatique

### Hébergeurs traditionnels
- Activez SSL dans votre panel d'hébergement
- La plupart offrent Let's Encrypt gratuit
- Chez OVH : "Sécurité" > "Certificat SSL"
- Chez o2switch : Inclus automatiquement

---

## Après le déploiement

### 1. Vérifier le site

- ✅ Le site s'affiche correctement
- ✅ HTTPS est actif (cadenas vert)
- ✅ La connexion fonctionne
- ✅ Les pages légales sont accessibles

### 2. Configuration Supabase

Dans votre dashboard Supabase (https://supabase.com/dashboard) :

1. **Authentication** > **URL Configuration**
   - Ajoutez votre domaine dans "Site URL" : `https://dogconnection.fr`
   - Ajoutez votre domaine dans "Redirect URLs" : `https://dogconnection.fr/**`

2. **Activer la protection des mots de passe**
   - Authentication > Policies
   - Activez "Password Protection" (HaveIBeenPwned)

### 3. Configuration Stripe (si paiements actifs)

Dans votre dashboard Stripe :
- Webhooks > Add endpoint
- URL : `https://dogconnection.fr/api/webhook`
- Événements : `checkout.session.completed`, `payment_intent.succeeded`

### 4. Tester les fonctionnalités

- ✅ Inscription / Connexion
- ✅ Achat de module
- ✅ Accès dashboard
- ✅ Accès admin
- ✅ Pages légales

---

## Mises à jour futures

### Avec Git (Netlify/Vercel/Cloudflare)

Les déploiements sont automatiques ! Il suffit de :

```bash
git add .
git commit -m "Description des modifications"
git push
```

Le site se met à jour automatiquement en 2-3 minutes.

### Avec FTP (hébergeurs traditionnels)

1. Modifier le code localement
2. Lancer `npm run build`
3. Uploader le nouveau contenu du dossier `dist/` via FTP

---

## Support et Dépannage

### Le site affiche une page blanche

- Vérifiez la console du navigateur (F12)
- Vérifiez que les variables d'environnement sont correctes
- Vérifiez que le fichier `.htaccess` est présent (hébergeurs traditionnels)

### Erreur "Missing Supabase environment variables"

- Les variables d'environnement ne sont pas configurées
- Pour Netlify/Vercel : ajoutez-les dans le dashboard
- Pour FTP : vérifiez votre `.env` avant le build

### Les routes ne fonctionnent pas (404)

- Le fichier `.htaccess` manque ou est mal configuré (hébergeurs traditionnels)
- Pour Netlify/Vercel : le fichier de config (`netlify.toml`/`vercel.json`) doit être présent

### HTTPS ne fonctionne pas

- Attendez 15-30 minutes après la configuration du domaine
- Vérifiez la configuration DNS
- Pour hébergeurs traditionnels : activez SSL dans le panel

---

## Recommandations

🎯 **Pour les débutants** : Utilisez Netlify (plus simple, interface intuitive)

🚀 **Pour la performance** : Vercel ou Cloudflare Pages (CDN mondial rapide)

💼 **Hébergeur existant** : FTP avec o2switch ou OVH (si vous avez déjà un hébergement)

---

Besoin d'aide ? Contactez votre hébergeur ou consultez leur documentation spécifique.

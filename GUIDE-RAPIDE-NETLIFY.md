# Guide Rapide : Déployer sur Netlify en 10 Minutes

Ce guide vous permet de publier votre site rapidement sur Netlify (gratuit, SSL automatique).

## Étape 1 : Préparer votre code (2 min)

### 1.1 Vérifier que tout est prêt

Ouvrez un terminal et exécutez :

```bash
# Vérifier que le fichier .env existe
cat .env

# Vous devez voir :
# VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
# VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

### 1.2 Pousser sur Git (si pas encore fait)

```bash
# Initialiser Git (si pas déjà fait)
git init

# Ajouter tous les fichiers
git add .

# Créer un commit
git commit -m "Initial commit - Site DogConnection"

# Créer un repository sur GitHub.com
# Puis lier votre repository local :
git remote add origin https://github.com/VOTRE-USERNAME/dogconnection.git
git push -u origin main
```

---

## Étape 2 : Créer un compte Netlify (1 min)

1. Allez sur https://www.netlify.com
2. Cliquez sur "Sign up"
3. Choisissez "Sign up with GitHub" (le plus simple)
4. Autorisez Netlify à accéder à vos repositories

---

## Étape 3 : Importer votre site (2 min)

1. Sur le dashboard Netlify, cliquez sur **"Add new site"**
2. Cliquez sur **"Import an existing project"**
3. Choisissez **"GitHub"**
4. Sélectionnez le repository **dogconnection**
5. Ne touchez à rien, Netlify détecte automatiquement Vite !

---

## Étape 4 : Ajouter les variables d'environnement (3 min)

⚠️ **IMPORTANT** : Ne cliquez pas encore sur "Deploy" !

### 4.1 Ouvrir la configuration

1. Avant de déployer, cliquez sur **"Add environment variables"** ou **"Show advanced"**
2. Cliquez sur **"New variable"**

### 4.2 Ajouter VITE_SUPABASE_URL

- **Key** : `VITE_SUPABASE_URL`
- **Value** : `https://uuoxnkplymdaxfpxztbd.supabase.co`

### 4.3 Ajouter VITE_SUPABASE_ANON_KEY

- **Key** : `VITE_SUPABASE_ANON_KEY`
- **Value** : Copiez la valeur depuis votre fichier `.env`

  Exemple : `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1b3hua3BseW1kYXhmcHh6dGJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4OTEwNTEsImV4cCI6MjA3ODQ2NzA1MX0.nhwQU2oySgEDi8FW-hApL4M9sGEUa1AK05LnTCwdtF4`

---

## Étape 5 : Déployer ! (2 min)

1. Cliquez sur **"Deploy site"**
2. Attendez que le build se termine (1-2 minutes)
3. Une barre de progression s'affiche

✅ **Quand vous voyez "Site is live", c'est bon !**

---

## Étape 6 : Tester votre site (1 min)

1. Cliquez sur le lien généré (ex: `random-name-123.netlify.app`)
2. Votre site s'ouvre dans un nouvel onglet
3. Vérifiez que :
   - La page d'accueil s'affiche
   - Le HTTPS est actif (cadenas vert)
   - La navigation fonctionne

---

## Étape 7 : Configurer Supabase (1 min)

Pour que l'authentification fonctionne :

1. Allez sur https://supabase.com/dashboard
2. Sélectionnez votre projet
3. Allez dans **Authentication** > **URL Configuration**
4. Dans **Site URL**, mettez : `https://votre-site.netlify.app`
5. Dans **Redirect URLs**, ajoutez : `https://votre-site.netlify.app/**`
6. Cliquez sur **Save**

---

## Étape 8 : Ajouter votre domaine personnalisé (Optionnel)

Si vous avez un nom de domaine (ex: dogconnection.fr) :

### 8.1 Dans Netlify

1. Sur votre site Netlify, allez dans **Domain settings**
2. Cliquez sur **Add custom domain**
3. Entrez votre domaine : `dogconnection.fr`
4. Netlify vous donne des instructions DNS

### 8.2 Chez votre registrar (OVH, Gandi, etc.)

Configurez ces enregistrements DNS :

```
Type A     @     75.2.60.5
Type CNAME www   votre-site.netlify.app
```

### 8.3 Attendre la propagation

- La propagation DNS prend 15 min à 24h
- Le SSL s'active automatiquement après
- Vous recevrez un email de confirmation

### 8.4 Mettre à jour Supabase

N'oubliez pas de mettre à jour les URLs dans Supabase avec votre nouveau domaine !

---

## ✅ C'est Terminé !

Votre site est maintenant en ligne avec :

- ✅ HTTPS activé automatiquement
- ✅ SSL gratuit via Let's Encrypt
- ✅ Déploiements automatiques à chaque push Git
- ✅ CDN mondial pour une vitesse optimale

---

## 🔄 Mettre à Jour le Site

Pour les futures modifications :

```bash
# Modifier votre code localement

# Puis :
git add .
git commit -m "Description des modifications"
git push

# Netlify rebuild et déploie automatiquement !
```

Aucun autre upload nécessaire, tout est automatique !

---

## 🆘 Problèmes Courants

### "Build failed" lors du déploiement

- Vérifiez que vous avez bien ajouté les 2 variables d'environnement
- Vérifiez les logs de build dans Netlify

### Site affiche une page blanche

- Ouvrez la console du navigateur (F12)
- Vérifiez les variables d'environnement dans Netlify
- Assurez-vous qu'elles n'ont pas d'espaces avant/après

### Authentification ne fonctionne pas

- Vérifiez la configuration Supabase (Site URL et Redirect URLs)
- Les URLs doivent correspondre exactement à votre domaine Netlify

---

## 📞 Besoin d'Aide ?

- Documentation Netlify : https://docs.netlify.com
- Support Netlify : https://answers.netlify.com
- Documentation Supabase : https://supabase.com/docs

---

**Profitez de votre site en ligne ! 🎉**

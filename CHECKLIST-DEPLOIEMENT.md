# Checklist de Déploiement - DogConnection

Utilisez cette checklist pour vous assurer que tout est prêt avant et après le déploiement.

## ✅ Avant le Déploiement

### 1. Code et Configuration

- [ ] Le code est poussé sur Git (GitHub/GitLab/Bitbucket)
- [ ] Le fichier `.env` contient les bonnes valeurs Supabase
- [ ] Le fichier `.env` n'est PAS commité (vérifié dans .gitignore)
- [ ] Les fichiers `netlify.toml` et `vercel.json` sont présents
- [ ] Le fichier `dist/.htaccess` est présent (pour FTP)

### 2. Base de Données Supabase

- [ ] Toutes les migrations ont été appliquées
- [ ] La migration de sécurité `20251116000000` est appliquée
- [ ] Les tables ont Row Level Security (RLS) activé
- [ ] Un compte admin a été créé via l'edge function

### 3. Variables d'Environnement

Vérifiez que vous avez ces informations :

```
VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

- [ ] URL Supabase correcte
- [ ] Clé ANON Supabase correcte (pas la SERVICE_ROLE)

### 4. Contenu Initial

- [ ] Au moins un formateur créé dans la base de données
- [ ] Au moins un module de formation créé
- [ ] Les pages légales (CGV, Confidentialité) sont configurées
- [ ] Le contenu de la page d'accueil est à jour

---

## 🚀 Déploiement

### Option A : Netlify (Recommandé)

1. [ ] Compte Netlify créé sur https://netlify.com
2. [ ] Repository Git connecté à Netlify
3. [ ] Build command configurée : `npm run build`
4. [ ] Publish directory configuré : `dist`
5. [ ] Variables d'environnement ajoutées dans Netlify
6. [ ] Premier déploiement lancé
7. [ ] Build réussi (vert)
8. [ ] Site accessible via URL .netlify.app

### Option B : Vercel

1. [ ] Compte Vercel créé sur https://vercel.com
2. [ ] Repository Git importé
3. [ ] Variables d'environnement ajoutées
4. [ ] Déploiement lancé
5. [ ] Site accessible via URL .vercel.app

### Option C : FTP (Hébergeur traditionnel)

1. [ ] Build local créé : `npm run build`
2. [ ] Dossier `dist/` généré avec succès
3. [ ] Fichier `.htaccess` copié dans `dist/`
4. [ ] Connexion FTP établie
5. [ ] Contenu de `dist/` uploadé vers `public_html/` ou `www/`
6. [ ] Fichier `.htaccess` uploadé
7. [ ] SSL activé dans le panel d'hébergement

---

## ✅ Après le Déploiement

### 1. Vérifications Basiques

- [ ] Le site s'affiche correctement (pas de page blanche)
- [ ] HTTPS est actif (cadenas vert dans le navigateur)
- [ ] La page d'accueil se charge
- [ ] Le menu de navigation fonctionne
- [ ] Les images s'affichent
- [ ] Le footer s'affiche avec les liens légaux

### 2. Configuration du Domaine

Si vous utilisez un domaine personnalisé :

- [ ] Domaine ajouté dans Netlify/Vercel
- [ ] DNS configurés chez le registrar
- [ ] Propagation DNS complète (24-48h max)
- [ ] SSL actif sur le domaine personnalisé

### 3. Configuration Supabase

Dans le dashboard Supabase (https://supabase.com) :

**Authentication > URL Configuration**

- [ ] Site URL ajoutée : `https://votredomaine.fr`
- [ ] Redirect URLs ajoutée : `https://votredomaine.fr/**`

**Authentication > Policies**

- [ ] Password Protection activée (HaveIBeenPwned)
- [ ] Email confirmations désactivée (ou activée si souhaité)

**Database**

- [ ] RLS vérifié sur toutes les tables
- [ ] Migration de sécurité confirmée

### 4. Tests Fonctionnels

**Navigation**

- [ ] Page d'accueil fonctionne
- [ ] Page Formateurs fonctionne
- [ ] Page Formations fonctionne
- [ ] Page CGV fonctionne
- [ ] Page Politique de Confidentialité fonctionne

**Authentification Utilisateur**

- [ ] Inscription fonctionne
- [ ] Connexion fonctionne
- [ ] Dashboard utilisateur accessible
- [ ] Déconnexion fonctionne

**Authentification Admin**

- [ ] Connexion admin fonctionne (/admin-login)
- [ ] 2FA fonctionne (si activé)
- [ ] Dashboard admin accessible
- [ ] Tous les onglets admin fonctionnent

**Fonctionnalités Admin**

- [ ] Gestion des paramètres
- [ ] Gestion du contenu de la page
- [ ] Gestion des pages légales
- [ ] Gestion des formations
- [ ] Gestion des formateurs
- [ ] Gestion des accès
- [ ] Visualisation des paiements
- [ ] Gestion du calendrier
- [ ] Gestion des vidéos
- [ ] Gestion des clients
- [ ] Configuration du chatbot

### 5. Sécurité

Vérifiez les en-têtes de sécurité avec https://securityheaders.com :

- [ ] Strict-Transport-Security présent
- [ ] X-Frame-Options présent
- [ ] X-Content-Type-Options présent
- [ ] Content-Security-Policy présent
- [ ] Score de sécurité acceptable (A ou B minimum)

### 6. Performance

Testez avec https://pagespeed.web.dev :

- [ ] Score Performance > 80
- [ ] Score Accessibilité > 90
- [ ] Score Best Practices > 90
- [ ] Score SEO > 80

---

## 🔧 Configuration Post-Déploiement

### 1. Google Analytics (Optionnel)

Si vous souhaitez suivre les statistiques :

- [ ] Compte Google Analytics créé
- [ ] Code de suivi ajouté dans `index.html`
- [ ] Build et redéploiement effectué

### 2. Stripe (Si paiements activés)

- [ ] Compte Stripe créé
- [ ] Clés API Stripe configurées
- [ ] Webhooks Stripe configurés : `https://votredomaine.fr/api/webhook`
- [ ] Mode test vérifié
- [ ] Passage en mode production quand prêt

### 3. Monitoring

- [ ] Compte Sentry ou autre outil de monitoring (optionnel)
- [ ] Alertes configurées pour les erreurs

---

## 📱 Communication

### Mise en ligne

- [ ] Informer les clients du lancement
- [ ] Post sur les réseaux sociaux
- [ ] Email aux abonnés newsletter (si applicable)

### Documentation

- [ ] Partager le lien du site avec l'équipe
- [ ] Documenter les identifiants admin en sécurité
- [ ] Créer des sauvegardes des codes 2FA

---

## 🆘 En Cas de Problème

### Le site ne s'affiche pas

1. Vérifier la console du navigateur (F12)
2. Vérifier les variables d'environnement
3. Vérifier les logs de build (Netlify/Vercel)
4. Vérifier que le fichier `.htaccess` est présent (FTP)

### Les utilisateurs ne peuvent pas se connecter

1. Vérifier la configuration Supabase
2. Vérifier les Redirect URLs dans Supabase
3. Vérifier que RLS est bien configuré

### Les paiements ne fonctionnent pas

1. Vérifier les clés Stripe
2. Vérifier les webhooks Stripe
3. Vérifier les logs Stripe

### 404 sur les routes

1. Vérifier le fichier `.htaccess` (FTP)
2. Vérifier `netlify.toml` ou `vercel.json`
3. Vérifier la configuration SPA de l'hébergeur

---

## 📞 Support

Si vous avez besoin d'aide :

- **Netlify** : https://answers.netlify.com/
- **Vercel** : https://vercel.com/support
- **Supabase** : https://supabase.com/docs
- **Stripe** : https://support.stripe.com/

---

**Félicitations ! Votre site est en ligne ! 🎉**

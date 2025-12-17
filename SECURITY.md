# Guide de Sécurité - DogConnection

## Configuration SSL/TLS

### Déploiement en Production

Lorsque vous déployez le site en production, assurez-vous que :

1. **HTTPS est activé** sur votre hébergeur
2. **Certificat SSL valide** est installé (Let's Encrypt recommandé)
3. **Redirection HTTP → HTTPS** est configurée

### Hébergeurs Recommandés avec SSL Automatique

- **Vercel** - SSL automatique avec Let's Encrypt
- **Netlify** - SSL automatique avec Let's Encrypt
- **Cloudflare Pages** - SSL automatique

Ces plateformes gèrent automatiquement les certificats SSL/TLS.

## En-têtes de Sécurité

Le fichier `public/_headers` configure les en-têtes de sécurité suivants :

### Strict-Transport-Security (HSTS)
Force l'utilisation de HTTPS pendant 1 an
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

### X-Frame-Options
Empêche l'embedding dans des iframes (protection contre le clickjacking)
```
X-Frame-Options: DENY
```

### X-Content-Type-Options
Empêche le MIME type sniffing
```
X-Content-Type-Options: nosniff
```

### Content Security Policy (CSP)
Contrôle les sources autorisées pour le contenu
- Scripts : self, Stripe
- Styles : self, Google Fonts
- Images : self, data URIs, HTTPS
- Connexions : self, Supabase, Stripe

## Variables d'Environnement

### Sécurité des Variables

✅ **SAFE pour le frontend** (préfixe VITE_)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

❌ **JAMAIS exposer côté client**
- Service role keys
- API secrets
- Clés privées Stripe

### Configuration

1. Copiez `.env.example` vers `.env`
2. Remplissez avec vos valeurs Supabase
3. Ne commitez JAMAIS le fichier `.env`

## Sécurité Supabase

### Row Level Security (RLS)

Toutes les tables utilisent RLS avec les principes suivants :

1. **Authentification requise** pour les données sensibles
2. **Vérification du propriétaire** pour les données utilisateur
3. **Rôle admin** vérifié via la fonction `is_admin()`
4. **Politiques optimisées** avec `(SELECT auth.uid())`

### Bonnes Pratiques RLS

- ✅ Toujours activer RLS sur les nouvelles tables
- ✅ Tester les politiques avec différents utilisateurs
- ✅ Utiliser `(SELECT auth.uid())` pour de meilleures performances
- ✅ Politiques restrictives par défaut

## Authentification

### Mots de Passe

- **Minimum 6 caractères** requis
- **Hachage bcrypt** géré par Supabase
- **Protection contre les mots de passe compromis** (HaveIBeenPwned)

### 2FA pour Administrateurs

- **TOTP recommandé** pour les comptes admin
- **QR Code** pour configuration avec Google Authenticator / Authy
- **Codes de récupération** à sauvegarder

## Paiements Stripe

### Sécurité des Paiements

- ✅ **Stripe Elements** pour la saisie sécurisée des cartes
- ✅ **Pas de données de carte** stockées sur nos serveurs
- ✅ **Webhooks signés** pour valider les événements
- ✅ **Clés publishable** uniquement côté client

### Configuration Stripe

1. Utilisez les clés de test en développement
2. Utilisez les clés de production uniquement en prod
3. Configurez les webhooks avec signature secrète

## Checklist de Déploiement

Avant de mettre en production :

- [ ] SSL/HTTPS activé avec certificat valide
- [ ] Variables d'environnement configurées sur l'hébergeur
- [ ] En-têtes de sécurité appliqués (vérifier via _headers)
- [ ] RLS activé sur toutes les tables Supabase
- [ ] Stripe configuré avec clés de production
- [ ] Webhooks Stripe configurés et testés
- [ ] 2FA activé pour les comptes administrateurs
- [ ] Sauvegardes de base de données configurées
- [ ] Monitoring et logs activés
- [ ] DNS configuré avec CAA records
- [ ] Politiques de confidentialité et CGV mises à jour

## Surveillance et Maintenance

### Logs à Surveiller

1. **Tentatives de connexion échouées** (potentielles attaques)
2. **Erreurs d'API** (problèmes de sécurité)
3. **Webhooks échoués** (problèmes de paiement)
4. **Accès admin** (audit trail)

### Mises à Jour

- Vérifier les dépendances mensuellement
- Appliquer les patches de sécurité rapidement
- Tester sur environnement de staging d'abord

## Signalement de Vulnérabilité

Si vous découvrez une vulnérabilité de sécurité, contactez :
**contact@dogconnection.fr**

Merci de ne pas divulguer publiquement avant résolution.

## Ressources

- [Supabase Security](https://supabase.com/docs/guides/platform/security)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Mozilla Observatory](https://observatory.mozilla.org/)
- [Let's Encrypt](https://letsencrypt.org/)

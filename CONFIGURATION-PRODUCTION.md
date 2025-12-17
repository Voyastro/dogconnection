# Configuration des Variables d'Environnement en Production

## Problème
Votre site https://education-canine-vendee.fr/ ne charge pas correctement car les variables d'environnement Supabase ne sont pas configurées sur votre hébergeur.

## Variables Requises

Vous devez configurer ces 2 variables d'environnement sur votre hébergeur :

```
VITE_SUPABASE_URL=https://uuoxnkplymdaxfpxztbd.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1b3hua3BseW1kYXhmcHh6dGJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4OTEwNTEsImV4cCI6MjA3ODQ2NzA1MX0.nhwQU2oySgEDi8FW-hApL4M9sGEUa1AK05LnTCwdtF4
```

## Configuration selon votre hébergeur

### Sur Netlify

1. Connectez-vous à votre compte Netlify
2. Allez dans votre site
3. Cliquez sur "Site settings" → "Environment variables"
4. Cliquez sur "Add a variable"
5. Ajoutez les 2 variables ci-dessus (nom et valeur)
6. Cliquez sur "Save"
7. **Redéployez votre site** : allez dans "Deploys" → "Trigger deploy" → "Deploy site"

### Sur Vercel

1. Connectez-vous à votre compte Vercel
2. Allez dans votre projet
3. Cliquez sur "Settings" → "Environment Variables"
4. Ajoutez les 2 variables (nom et valeur)
5. Sélectionnez tous les environnements (Production, Preview, Development)
6. Cliquez sur "Save"
7. **Redéployez** : allez dans "Deployments" et redéployez la dernière version

### Sur Hostinger (ou autre hébergeur cPanel)

Si votre site est hébergé sur Hostinger avec un hébergement web classique (pas de support Node.js), vous devrez :

1. **Option A - Utiliser un service de build externe:**
   - Créez un compte Netlify ou Vercel (gratuit)
   - Connectez votre dépôt GitHub/GitLab
   - Configurez les variables d'environnement comme indiqué ci-dessus
   - Laissez Netlify/Vercel déployer automatiquement votre site
   - Pointez votre domaine education-canine-vendee.fr vers Netlify/Vercel

2. **Option B - Build en local et upload:**
   - Configurez les variables dans votre fichier `.env` local
   - Exécutez `npm run build`
   - Uploadez le contenu du dossier `dist/` sur votre hébergement Hostinger
   - ⚠️ **Important:** Vous devrez répéter cette opération à chaque modification

## Vérification

Après avoir configuré les variables et redéployé :

1. Ouvrez votre site https://education-canine-vendee.fr/
2. Ouvrez la console du navigateur (F12)
3. Si vous voyez des erreurs Supabase, vérifiez que les variables sont correctement configurées
4. Le site devrait maintenant charger complètement

## Notes de Sécurité

- La clé `VITE_SUPABASE_ANON_KEY` est une clé publique, il est normal qu'elle soit visible dans le code frontend
- Les règles de sécurité (RLS) dans Supabase protègent vos données
- Ne partagez JAMAIS la clé `SERVICE_ROLE_KEY` (qui n'est pas utilisée ici)

## Support

Si vous avez des questions sur la configuration de votre hébergeur spécifique, consultez leur documentation :
- Netlify: https://docs.netlify.com/environment-variables/overview/
- Vercel: https://vercel.com/docs/projects/environment-variables
- Hostinger: https://support.hostinger.com/

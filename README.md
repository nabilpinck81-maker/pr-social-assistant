# PR Social Assistant

Tableau de bord mobile Node.js pour consulter les services/comptes PR.SOCIAL Worker et signaler manuellement les tâches.

## Sécurité
- Ne publiez jamais votre clé `PR_SOCIAL_API_TOKEN`.
- Configurez-la uniquement dans les variables d'environnement de l'hébergeur.
- Choisissez un `DASHBOARD_PASSWORD` long et unique.
- Ne saisissez jamais votre mot de passe Instagram dans ce projet.

## Déploiement
Hébergez ce projet sur un service compatible Node.js avec HTTPS.
Variables d'environnement requises :
- `PR_SOCIAL_API_TOKEN` : votre clé Worker API PR.SOCIAL
- `DASHBOARD_PASSWORD` : mot de passe du tableau de bord

Commande de démarrage : `npm start`

## Limites
Ce projet est un assistant semi-manuel. Il ne réalise pas automatiquement les likes, abonnements ou commentaires Instagram. Il récupère les tâches et permet de les signaler après réalisation manuelle. Vérifiez les règles PR.SOCIAL et Instagram avant utilisation.

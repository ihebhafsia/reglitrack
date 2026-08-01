# RegliTrack

Application web autonome de suivi des équipements et contrôles réglementaires.

## Lancement

1. Copier `.env.example` vers `.env` et renseigner les variables nécessaires.
2. Démarrer MongoDB ou autoriser l’adresse IP sur MongoDB Atlas.
3. Installer les dépendances : `npm install`.
4. Lancer l’application : `npm run dev`.

L’application est accessible sur `http://localhost:3000`.

## Comptes et rôles

L’authentification est activée dès que `AUTH_SECRET` est défini. Ajoutez aussi les variables `ADMIN_NAME`, `ADMIN_EMAIL` et `ADMIN_PASSWORD`, puis créez le premier compte :

```powershell
npm run create-admin
```

Les rôles disponibles sont : administrateur, responsable, chargé d’affaires et lecture seule.

## Alertes e-mail automatiques

Les alertes sont envoyées avec Resend. Ajoutez dans `.env` :

```env
RESEND_API_KEY=re_votre_cle
EMAIL_FROM=RegliTrack <onboarding@resend.dev>
EMAIL_REPLY_TO=votre-adresse@email.com
ALERT_TEST_RECIPIENT=votre-adresse@email.com
ALERT_CRON_SECRET=un-secret-long-et-prive
```

Le script `scripts/run-alerts.ps1` lit cette configuration sans afficher les secrets.
Dans le Planificateur de tâches Windows, créez deux tâches qui exécutent PowerShell depuis le dossier du projet :

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\run-alerts.ps1 -Mode daily
```

à exécuter chaque jour (un e-mail part uniquement à J-7), puis :

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\run-alerts.ps1 -Mode monthly
```

à exécuter le premier jour de chaque mois. L’application doit être démarrée et accessible sur `http://localhost:3000` au moment de l’exécution.

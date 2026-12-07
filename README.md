# MEON Frontend: Old Data Dashboard

This is the React + Vite frontend for the Old Data Dashboard. You can use it to browse, search and export the 13 legacy MEON KYC tables. It has light and dark modes, user management, and pages that work on a phone.

All data and logins are handled by a separate backend API, in a separate repository. **This repository contains no credentials, secrets or client data.**

## Develop locally

```bash
npm ci
cp .env.example .env     # VITE_API_BASE_URL=/api uses the Vite proxy to the local API on 127.0.0.1:5000
npm run dev              # http://localhost:5173
```

## Deploy on AWS Amplify Hosting

1. Connect this repository in Amplify. Amplify reads the build steps from `amplify.yml`.
2. Under **App settings → Environment variables**, add
   `VITE_API_BASE_URL` = `https://<function-url-id>.lambda-url.<region>.on.aws/api`.
   The build stops on purpose if this variable is missing or doesn't start with `https://`.
3. `customHttp.yml` sets the security headers: HSTS, CSP, no framing, and no indexing by search engines. It's generated from the backend project's deployment config, so update it there whenever the API URL changes.

Only variables that start with `VITE_` are built into the bundle, so never put a secret in one.

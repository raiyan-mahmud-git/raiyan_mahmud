# Portfolio with live GitHub statistics

This folder contains a static portfolio plus one Vercel serverless function. The public profile queried is `raiyan-mahmud-git`.

## Run locally

1. Install Node.js 18 or newer.
2. In this folder run `npm install` and `npx vercel login`.
3. Add a local `.env.local` file (never commit it) containing:

   ```dotenv
   GITHUB_TOKEN=github_pat_your_read_only_token
   ```

4. Run `npx vercel dev` and open the local URL it prints. The dashboard requests `/api/github-stats` from that same local server.

## Deploy to Vercel

1. Push this folder, including `index.html`, `api/github-stats.js`, `package.json`, and `vercel.json`, to a GitHub repository.
2. In Vercel choose **Add New → Project**, import that repository, and keep the default project settings. No framework or build command is needed.
3. In **Project Settings → Environment Variables**, add `GITHUB_TOKEN` with the token as its value. Apply it to Production (and Preview if desired), then redeploy.
4. Test `https://YOUR-DEPLOYMENT.vercel.app/api/github-stats`. A successful response is JSON containing public profile/repository statistics and contribution days. Without the environment variable the function returns `503` with a generic message.

## Token permissions

Create a GitHub fine-grained personal access token scoped to **Public repositories** with **Metadata: Read-only** (and no write permissions). This endpoint only reads public profile and repository data. The contribution calendar is fetched through GraphQL for the public user. If GitHub rejects the token, the endpoint returns a generic authorization error; grant no write permissions. Classic-token fallback, if needed for an account policy that blocks fine-grained token GraphQL use, should use only the minimum public-data access and must never receive write scopes.

## Security and verification

- The browser calls only `/api/github-stats`; it contains no token and never sends one to the client.
- The function reads `process.env.GITHUB_TOKEN`, logs only status codes, and returns generic errors.
- Vercel caches successful responses at the edge for 15 minutes, allowing stale data for up to an hour while revalidating.
- In browser DevTools, inspect **Sources** and search for `GITHUB_TOKEN` (it should not appear in served frontend files). In **Network**, inspect `/api/github-stats`: it should contain only public profile data, never the token. Do not open or share the Environment Variables page or `.env.local` contents.
- The dashboard displays a friendly fallback if configuration, network, or GitHub API requests fail; the rest of the portfolio remains usable.

# 40 for 40

A personal fitness commitment tracker — 40 goals, all targeting the number 40.

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Railway (free)

1. Push this repo to GitHub
2. Go to [railway.com](https://railway.com), sign in with GitHub, and click **New Project → Deploy from GitHub repo**
3. Select your repo — Railway auto-detects the config and deploys. Your app will be live in under a minute.

Railway provides a free tier with 500 hours/month, which is plenty for personal use.

## Password protection

Set the `PASSWORD` environment variable to enable HTTP Basic Auth:

- **Locally:** `PASSWORD=mysecret npm start`
- **Railway:** Go to your service → Variables → add `PASSWORD` = `your-secret`. Redeploy.

When enabled, the browser will prompt for credentials. Enter any username and your password.

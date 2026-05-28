# StoryPulse — Deploy Guide

## Run locally

```bash
cd storypulse
npm install
npm run dev
```

Open http://localhost:3000

---

## Deploy to Vercel (3 steps)

### Step 1 — Push to GitHub
```bash
cd storypulse
git init
git add .
git commit -m "Initial StoryPulse MVP"
# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/storypulse.git
git push -u origin main
```

### Step 2 — Connect to Vercel
1. Go to [vercel.com](https://vercel.com) → Sign in with GitHub
2. Click **"Add New Project"**
3. Import your `storypulse` repository
4. Leave all settings as default (Vercel auto-detects Next.js)
5. Click **Deploy**

### Step 3 — Done!
Your app will be live at `https://storypulse.vercel.app` (or your custom domain).

Every `git push` to main will auto-deploy.

---

## What's built

| Page | URL | Description |
|------|-----|-------------|
| Feed | `/` | Your tracked stories with latest updates |
| Story Timeline | `/story/[id]` | Full timeline + live GDELT news |
| Discover | `/discover` | Trending stories + search + add custom |
| Social | `/social` | Friends feed + global trending |

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **News API**: GDELT (free, 100+ languages)
- **Storage**: localStorage (no backend needed for MVP)
- **Hosting**: Vercel (free tier)

## Next steps after launch

- [ ] Add user authentication (Supabase Auth)
- [ ] Real social graph (Supabase database)
- [ ] AI-powered summaries (Claude API)
- [ ] Push notifications (web push API)
- [ ] Mobile app (React Native / Expo)
- [ ] AdSense integration

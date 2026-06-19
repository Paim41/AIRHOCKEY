# Air Hockey — Setup Guide

A complete multiplayer-ready Air Hockey game with user authentication, persistent stats, and a live leaderboard — powered by Supabase.

---

## What's Included

| File | Purpose |
|---|---|
| `index.html` | Main page (auth + game in one file) |
| `css/auth.css` | Sign-in / sign-up page styles |
| `css/game.css` | Game layout, top bar, ranking modal |
| `js/supabase-config.js` | Your Supabase keys (you fill this in) |
| `js/auth.js` | Login, signup, session restore |
| `js/ranking.js` | Leaderboard fetch and display |
| `js/game.js` | Full game engine with stats save hook |
| `supabase_setup.sql` | Run once in Supabase to create the DB |

---

## Step 1 — Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and click **Start your project**
2. Sign in with GitHub (or create an account)
3. Click **New project**
4. Fill in:
   - **Name:** `air-hockey` (or anything you like)
   - **Database password:** choose a strong password and save it
   - **Region:** pick the one closest to you
5. Click **Create new project** and wait ~1 minute for it to provision

---

## Step 2 — Run the Database Schema

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open `supabase_setup.sql` from this folder
4. Copy everything inside and paste it into the SQL editor
5. Click **Run** (or press Ctrl+Enter)

You should see a success message. This creates:
- The `profiles` table with columns: `id`, `username`, `total_wins`, `total_goals`, `total_win_streak`, `total_missed_goals`
- Row Level Security policies (players can only edit their own row; everyone can read for the leaderboard)
- Performance indexes on the stat columns

---

## Step 3 — Get Your API Keys

1. In Supabase, go to **Project Settings** (gear icon, bottom left)
2. Click **API** in the settings menu
3. You'll see two values you need:
   - **Project URL** — looks like `https://abcdefghij.supabase.co`
   - **anon public** key — a long JWT string

---

## Step 4 — Add Keys to the Project

Open `js/supabase-config.js` and replace the placeholder values:

```js
const SUPABASE_URL = 'https://YOUR-PROJECT-ID.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

Save the file. The anon key is safe to include in frontend code — Supabase's Row Level Security policies protect your data.

---

## Step 5 — Open the Game

You can open it in two ways:

### Option A — Directly in browser (simplest)
Just double-click `index.html` to open it. Most features work fine this way.

> **Note:** Some browsers block certain features when opening `file://` URLs directly. If you see errors, use Option B.

### Option B — Local web server (recommended)

If you have Node.js installed:
```bash
npx serve .
```
Then open [http://localhost:3000](http://localhost:3000)

Or with Python:
```bash
python3 -m http.server 8080
```
Then open [http://localhost:8080](http://localhost:8080)

---

## Step 6 — Create Your Account

1. The game opens on the Sign In page
2. Click **SIGN UP**
3. Enter your username, email, and password (min 6 characters)
4. Click **CREATE ACCOUNT** — you'll be taken straight into the game

Next time, use **SIGN IN** with your email and password.

---

## How Stats Are Saved

After every game (first to 7 goals), the following are automatically saved to your profile:

| Stat | Description |
|---|---|
| **Total Wins** | Cumulative wins against the CPU |
| **Total Goals** | Cumulative goals you've scored |
| **Best Win Streak** | Highest consecutive goals in a single game |
| **Goals Missed** | Cumulative goals the CPU scored on you |

You'll see a brief "Result saved!" message on the game-over screen.

---

## Leaderboard

Click **RANKING** in the top bar to open the leaderboard. Four tabs:

- **WINS** — most total wins (highest first)
- **GOALS** — most total goals scored (highest first)
- **STREAK** — highest best-streak ever (highest first)
- **MISSED** — fewest goals missed (lowest first)

Your own row is highlighted in blue. Your personal stats are shown at the bottom of the modal.

---

## Deploying Online (Optional)

To play from anywhere or share with friends, deploy the folder to any static host:

### Netlify (free, easiest)
1. Go to [netlify.com](https://netlify.com) and sign up
2. Drag the entire `air-hockey-auth` folder onto the Netlify dashboard
3. Done — you get a live URL instantly

### GitHub Pages
1. Push this folder to a GitHub repository
2. Go to Settings → Pages → Source: Deploy from branch → `main`
3. Your game will be at `https://yourusername.github.io/repo-name`

### Vercel
```bash
npm i -g vercel
vercel
```

> After deploying, add your live URL to Supabase under **Authentication → URL Configuration → Site URL** so login redirects work correctly.

---

## Troubleshooting

**"Invalid API key" error**
— Double-check you copied both values from the Supabase API settings correctly. No extra spaces.

**Sign up succeeds but profile not created**
— Run the SQL from Step 2 again and make sure all policies were created.

**Leaderboard shows nothing**
— Play at least one full game (first to 7) and check the Supabase Table Editor to confirm a row exists in `profiles`.

**Game doesn't start after login**
— Open browser DevTools (F12) → Console tab and check for errors. Most commonly a missing Supabase key.

**Styles look broken**
— Make sure you're serving from a local server (Option B in Step 5), not opening the HTML file directly.

---

## Controls

| Input | Action |
|---|---|
| Mouse / touch | Move your mallet (left half of table) |
| `S` key | Toggle sound on/off |
| `Space` | Restart after game over |

First player to score **7 goals** wins. The puck speeds up every 2 goals. At 6–x (game point), slow-motion activates for dramatic tension!

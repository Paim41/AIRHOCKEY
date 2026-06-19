<div align="center">

# 🏒 AIR HOCKEY

**A fast, physics-driven arcade game — playable in any browser.**
Beat the AI, track your stats, and climb the global leaderboard.

[![Live Demo](https://img.shields.io/badge/PLAY%20NOW-Live%20Demo-00d4ff?style=for-the-badge&logo=vercel&logoColor=black)](https://your-deploy-url.vercel.app)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![License](https://img.shields.io/badge/License-MIT-white?style=for-the-badge)](LICENSE)

</div>

---

## ✨ Features

| | |
|---|---|
| **Real Physics** | Authentic puck momentum, ricochet angles, and mallet collisions — no shortcuts, no fake physics |
| **Smart AI** | The CPU reads the table, predicts trajectories, and makes deliberate mistakes to keep games thrilling |
| **Global Leaderboard** | Every goal, win, and streak is recorded — four categories: Wins, Goals, Best Streak, Fewest Missed |
| **Speed Mode** | The puck accelerates every 2 goals. Survive long enough and things get seriously fast |
| **Game Point Drama** | At match point, slow-motion kicks in for cinematic tension |
| **Play Anywhere** | Fully touch-optimised for mobile. Stats sync across all your devices |
| **Google Login** | Sign in with Google or email — one click to play |
| **Custom Email** | Branded confirmation email with arcade styling |

---

## 🛠 Tech Stack

```
Frontend    →   Vanilla HTML · CSS · JavaScript (no framework)
Auth        →   Supabase Auth (email + Google OAuth)
Database    →   Supabase PostgreSQL (profiles + leaderboard)
Hosting     →   Vercel (static deploy)
```

---

## 📁 Project Structure

```
air-hockey/
├── index.html                  # Single page — landing + auth + game
├── css/
│   ├── auth.css                # Sign in / sign up styles
│   ├── game.css                # Game layout, top bar, ranking modal
│   └── landing.css             # Landing page styles & animations
├── js/
│   ├── supabase-config.js      # ← Add your Supabase keys here
│   ├── auth.js                 # Login, signup, Google OAuth, session
│   ├── game.js                 # Full game engine (physics, AI, audio)
│   ├── ranking.js              # Leaderboard fetch and display
│   └── landing.js              # Canvas background + scroll animations
├── email-templates/
│   └── confirmation.html       # Custom Supabase confirmation email
├── supabase_setup.sql          # Run once to create DB schema
├── supabase_diagnose.sql       # Debug queries
├── vercel.json                 # Vercel routing config
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- A [Supabase](https://supabase.com) account (free)
- A [Vercel](https://vercel.com) account (free)
- A [Google Cloud](https://console.cloud.google.com) account for Google login (optional)

---

### Step 1 — Set up Supabase

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Navigate to **SQL Editor → New query**
3. Paste the entire contents of `supabase_setup.sql` and click **Run**
4. Go to **Project Settings → API** and copy:
   - **Project URL** → `https://xxxx.supabase.co`
   - **anon / public key** → `eyJhbGci...`

---

### Step 2 — Add your keys

Open `js/supabase-config.js` and replace the placeholder values:

```js
const SUPABASE_URL      = 'https://xxxx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGci...';
```

> **Note:** The anon key is safe to commit — Supabase designed it to be public-facing. Row Level Security policies protect your data.

---

### Step 3 — Enable Google Login *(optional)*

1. Go to [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → Credentials → Create OAuth Client ID**
   - Type: **Web application**
   - Authorised JS origins: `https://xxxx.supabase.co`
   - Authorised redirect URIs: `https://xxxx.supabase.co/auth/v1/callback`
   - Copy the **Client ID** and **Client Secret**

2. In Supabase → **Authentication → Providers → Google** → Enable → paste your credentials → Save

---

### Step 4 — Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo
   - Framework: **Other**
   - Build command: *(leave blank)*
   - Output directory: *(leave blank)*
3. Click **Deploy**
4. After deploy, go to **Supabase → Authentication → URL Configuration**
   - Set **Site URL** to your Vercel URL: `https://your-game.vercel.app`
   - Add the same URL to **Redirect URLs**
   - Save, then redeploy on Vercel

---

### Step 5 — Run locally

```bash
npx serve .
# Open http://localhost:3000
```

---

## 🗄 Database Schema

```sql
table: profiles
├── id                 UUID  PRIMARY KEY  (linked to auth.users)
├── username           TEXT  UNIQUE NOT NULL
├── total_wins         INTEGER  DEFAULT 0
├── total_goals        INTEGER  DEFAULT 0
├── total_win_streak   INTEGER  DEFAULT 0
├── total_missed_goals INTEGER  DEFAULT 0
├── created_at         TIMESTAMPTZ
└── updated_at         TIMESTAMPTZ
```

**Row Level Security policies:**
- `SELECT` — public (anyone can read for leaderboard)
- `INSERT` — authenticated users can insert their own row only
- `UPDATE` — authenticated users can update their own row only

A PostgreSQL trigger (`handle_new_user`) automatically creates a profile row whenever a new user signs up, even when email confirmation is enabled.

---

## 🎮 Controls

| Input | Action |
|---|---|
| Mouse / Touch | Move your mallet (left half of table) |
| `S` key | Toggle sound on / off |
| `Space` | Restart after game over |

First to score **7 goals** wins. The puck speeds up every 2 goals. At 6–x (match point), slow-motion activates.

---

## 📊 Leaderboard Categories

| Tab | Ranks by |
|---|---|
| **WINS** | Most total match wins (highest first) |
| **GOALS** | Most total goals scored (highest first) |
| **STREAK** | Best consecutive goals in a single game (highest first) |
| **MISSED** | Fewest goals conceded (lowest first) |

---

## 📧 Custom Email Template

The confirmation email matches the game's arcade aesthetic — dark navy background, cyan glow, and a branded **CONFIRM & PLAY →** button.

To apply it:
1. Supabase → **Authentication → Email Templates → Confirm signup**
2. Switch to **Source** tab
3. Paste the contents of `email-templates/confirmation.html`
4. Update the **Subject** to: `⚡ Confirm your Air Hockey account`
5. Save

---

## 🔧 Troubleshooting

**Leaderboard data not saving**
→ Re-run `supabase_setup.sql` in the SQL Editor. The UPDATE policy needs both `USING` and `WITH CHECK` clauses — older versions were missing one.

**Google login does nothing**
→ Check that Google is enabled in Supabase → Authentication → Providers → Google, and that your Site URL in Supabase matches your Vercel URL exactly.

**"Account created but profile setup failed"**
→ Re-run `supabase_setup.sql` — the `handle_new_user` trigger creates the profile row automatically on signup.

**Game doesn't start after login**
→ Open browser DevTools (F12) → Console. A red `⚠️ SUPABASE NOT CONFIGURED` message means your keys in `supabase-config.js` are still placeholders.

**Styles broken / Google login not working locally**
→ You must serve via a local server, not open the file directly. Run `npx serve .` and open `http://localhost:3000`.

---

## 📄 License

MIT — free to use, modify, and deploy.

---

<div align="center">
  <sub>Built with Supabase · Deployed on Vercel · No ads · No tracking</sub>
</div>

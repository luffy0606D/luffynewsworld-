# ☠ LUFFY News World

> *The Grand Line's most feared news source. No censorship. No surrender.*

A fully static news website powered by **Decap CMS** (formerly Netlify CMS),
hosted on **GitHub Pages** and managed via **Netlify Identity** — no backend,
no database, no server costs.

---

## 📁 File Structure

```
luffy-news/
├── index.html                  ← Public homepage (Bento Grid)
├── admin/
│   └── index.html              ← CMS login page  (/admin)
├── static/
│   └── admin/
│       └── config.yml          ← Decap CMS configuration
├── content/
│   └── news/
│       ├── posts.json          ← Manifest of post filenames (keep updated!)
│       └── *.md                ← Individual news articles (CMS writes these)
├── js/
│   └── app.js                  ← Frontend post loader & renderer
├── netlify.toml                ← Netlify deploy settings
└── README.md
```

---

## 🚀 One-Time Setup (≈ 10 minutes)

### Step 1 — Push to GitHub

1. Create a new **public** GitHub repository (e.g. `luffy-news`).
2. Upload all these files (drag-and-drop on GitHub, or use Git).
3. In your repo **Settings → Pages**, set the source to **"Deploy from branch → main → / (root)"**.
   Your site will be live at `https://YOUR-USERNAME.github.io/luffy-news/`.

### Step 2 — Connect Netlify

1. Sign up free at [netlify.com](https://netlify.com).
2. Click **"Add new site → Import an existing project"** and choose your GitHub repo.
3. Build settings:
   - **Publish directory:** `.` (a single dot — the repo root)
   - Leave build command blank.
4. Click **Deploy**. Netlify gives you a free URL like `https://luffy-news.netlify.app`.

> 💡 **Use the Netlify URL** as your main domain, or point a custom domain to it.
> GitHub Pages hosting is optional — Netlify serves the site too.

### Step 3 — Enable Netlify Identity

1. In your Netlify dashboard → **Site configuration → Identity → Enable Identity**.
2. Under **Registration** → set to **Invite only** (so only you can log in).
3. Under **Services → Git Gateway** → click **Enable Git Gateway**.
   This lets the CMS push Markdown files to your GitHub on your behalf.
4. Click **Invite users** and enter your own email address.
5. Check your inbox and accept the invite — set a password when prompted.

---

## ✍️ Publishing a Story (Daily Workflow)

1. Go to `https://YOUR-NETLIFY-SITE.netlify.app/admin`
2. Log in with the email/password you set above.
3. Click **"New News"**.
4. Fill in:
   | Field | What to enter |
   |---|---|
   | **Title** | Your headline |
   | **Publish Date** | Pick the date/time |
   | **Category** | Select from the dropdown |
   | **Featured Image** | Upload a photo |
   | **Video URL** | Paste a YouTube embed URL (e.g. `https://www.youtube.com/embed/VIDEO_ID`) |
   | **Excerpt** | 1–2 sentence teaser |
   | **Body** | Full article (Markdown supported) |
   | **Featured Post** | Toggle ON to pin to the hero slot |
5. Click **Publish**. The CMS commits the `.md` file to GitHub automatically.

> ⚠️ **One extra step after publishing:**
> Open `content/news/posts.json` in GitHub and add the new filename to the array.
> This is how the homepage knows which posts to load.
> Example: `["2025-07-15-my-new-story.md", "2025-07-14-grand-line-breakthrough.md"]`

---

## 🎨 Customisation

| Thing | Where |
|---|---|
| Site name / tagline | `index.html` — search for `LUFFY News World` |
| Accent colour | `index.html` CSS variable `--red: #e63946` |
| Ticker headlines | `index.html` — `.ticker-track` section |
| CMS categories | `static/admin/config.yml` — `options` list under `category` |
| Post layout | `js/app.js` — `heroCard()` and `standardCard()` functions |

---

## ❓ FAQ

**Q: Why can't I see new posts on the homepage?**
A: Make sure you added the new filename to `content/news/posts.json`.

**Q: How do I get a custom domain?**
A: In Netlify → Domain management → Add custom domain. Free SSL included.

**Q: Can multiple editors log in?**
A: Yes — invite more users via Netlify Identity. Each gets their own login.

**Q: Is this free?**
A: Yes. GitHub (free), Netlify free tier (100 GB bandwidth/month), Decap CMS (free, open source).

---

*Set sail. The world needs to hear your news.*  ☠

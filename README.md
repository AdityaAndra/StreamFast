<div align="center">

<p>
  <a href="https://streamfast.pages.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/logo.svg">
      <img src="public/logo-light.svg" alt="StreamFast" width="360">
    </picture>
  </a>
</p>
<br>

**A Netflix-style streaming site for movies and TV shows, built with React.**

Browse like Netflix, press Play, and watch right in the site.

[![Live site](https://img.shields.io/badge/Live-streamfast.pages.dev-E50914?style=for-the-badge&logo=cloudflare&logoColor=white)](https://streamfast.pages.dev)
[![Discord](https://img.shields.io/badge/Discord-Join_the_server-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/ZRVPz8238F)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![TMDB](https://img.shields.io/badge/Data-TMDB-01B4E4?style=flat-square&logo=themoviedatabase&logoColor=white)

</div>

---

## ✨ What it is

StreamFast is a Netflix replica: the same dark look, billboard banner, sliding rows, hover previews, title windows and full-screen player. Everything (titles, artwork, cast, seasons, ratings) comes live from [TMDB](https://www.themoviedb.org/), and videos play through [VidFast](https://vidfast.vc) by default, with seven more third-party embed players (CineLite, VidGold, Cinezo, Vidora, VidRift, VidZee, VidRock) to switch to if one works better for a title. No account needed: your lists and progress are saved in your browser. Create a free account if you want them on all your devices.

> The site streams nothing itself and hosts no video files. It only shows public title data and embeds a third-party player.

---

## 🚀 Features

### 🏠 Browsing, the Netflix way
- **Billboard banner** with the title's logo, rating, genres and description, a slow zoom, an ambient glow taken from the artwork, and auto-rotating featured titles (with a pause button). On phones the dots sit under the buttons and you can swipe between titles
- **Sliding rows** with edge arrows, page dots and smooth GPU paging; native swiping on phones
- **Hover preview cards**: the card grows into a mini page with Play, My List, rating, runtime and genres, and after a second the title's trailer starts playing in it (muted, with a sound button)
- **Trailer previews** like Netflix: the billboard fades from the artwork into the muted trailer after a moment (sound and replay buttons), and pauses when you scroll away, open a title or switch tabs. Turn **Autoplay previews** on or off in the account menu or on My Content
- **Top 10** rows with big outlined rank numbers, plus *Recently added* and *New episode* badges
- **Title logos and IMDb ratings** on cards, like Netflix shows them
- **Pages for everything**: Home, Movies, TV Shows, Categories, New & Popular, My Content, Browse by Languages and Calendar
- **Genres list** on Movies and TV Shows (languages, holidays and every genre), which fits phone screens and works with the keyboard; the TV Shows billboard, Bingeworthy TV Shows (Home and TV Shows), the New Episodes / Airing Today rows on New & Popular and Popular TV Shows on Categories leave out talk and news shows
- **New & Popular** always opens with *New on StreamFast* (the other rows still reshuffle each visit), and its header turns solid black like the other pages without a banner
- **Brand pages** for studios, TV networks and streaming services (Netflix, Prime Video, Disney+, Marvel Studios, HBO…) and **franchise pages** for collections like *The Lord of the Rings*, shown with each franchise's own logo
- **Browse with filters**: type, genre, year or decade, language, rating, streaming service and sort order (popular, newest, oldest, top rated, A–Z, revenue…)
- **Steady endless scroll**: Trending with a language picked shows the most popular titles in that language, and Browse / View all pages stop loading after a few pages with nothing new instead of fetching page after page
- **Recommended for You** row on Home, seeded from your real Continue Watching / My List history (hidden until you have some)
- **Shuffle button** in the header to jump straight to a random trending title
- **Smooth scrolling**, and Back always returns you to exactly where you were on the page
- **Fast first load**: Home loads first; every other page, the title window and the dialogs load when needed (fetched quietly in the background so they still open instantly)
- **Your country, found for you**: on a first visit the site reads your country from your IP (Cloudflare's `/cdn-cgi/trace`, no function call) instead of guessing from your browser's language, and uses it everywhere — release dates, streaming services, age ratings. Pick another country any time on the Calendar or Streaming services page and it's saved for the whole site

### 📅 Calendar
- **Agenda** view (default) and a **Month** grid: movies coming to cinemas in your country, and the latest and next episodes of your shows and of popular shows (talk, news and soap shows are left out)
- Filters for **All / Movies / TV Shows / My shows** (titles in your Continue Watching or My List), and a **country picker**
- **Season Premiere, Series Premiere, Season Finale and Midseason Finale** badges
- **Show more** loads the next two months and scrolls down to them; the month arrows keep going as far ahead as TMDB has dates
- In Month view, **hover a day** to peek at its titles; click it, or keep hovering for 3 seconds, to glide down to that day's list
- On phones the whole month fits on screen (a dot per title: red = movie, white = show), and the view switch and filters sit on one line you can swipe
- **Remind me** (bell button on each card) puts the title in the notifications bell, and on the day it turns into *Out Now* / *New Episode*
- Loads two months at a time and keeps them in the browser for 6 hours, so it costs few requests

### 🔎 Search
- **Live search** in the top bar (press `/` or `Ctrl + K`), with recent searches. As the box opens, nav links that no longer fit fold smoothly into **More**, and More's list opens without closing the search
- Best matches first, then titles related to the top result, with **Movies / TV Shows / People** tabs
- Searching a person ("Christopher Nolan") shows their work first
- The People row above the results only shows people with a photo (everyone is on the People tab); screen readers hear how many results were found
- On phones the tabs and the *Explore titles related to* links sit on one line you can swipe, so results start higher up

### 🎞️ Title window
- Opens over the page you were on, like Netflix's *More Info*: the trailer plays behind the logo and buttons (muted, with sound and replay buttons), plus cast, genres, maturity rating and description
- **Episodes** list per season with stills, descriptions, air dates and your progress on each episode
- **More Like This**, trailers and full cast
- Screen readers announce the window by the title's name, and the Cast / Genres / Creators labels are light enough to read easily (WCAG AA contrast)

### 👤 People
- Full **person pages**: biography, photos, known-for titles, every credit (filter by department, movie or TV, search and sort), videos from their titles, and **awards and nominations** from Wikidata

### ▶️ Player
- Full-screen, in-site player with a Netflix-style back arrow, title and episode name
- **Episodes panel** (Netflix design) to jump to any season or episode, with a *Now playing* marker
- **Servers & Mode** picker: Direct (our own VidFast player, pick a server and star a default; subtitles default to English) or Embed (CineLite, VidGold, Cinezo, Vidora, VidRift, VidZee, VidRock, with automatic fallback to the next one if the current source is slow to load) — switches mid-episode, keeping your place
- **Pause screen** like Netflix: after a moment paused, the screen dims and shows *You're watching*, the logo, the episode and its description
- Our controls fade in and out together with the player's own controls
- **Resume where you left off** for movies and episodes, and **auto-play the next episode** — on Direct and on every Embed provider that supports it
- Pick the player's accent colour (Netflix Red, Prime Blue, Hulu Green or any colour you like)

### 📚 Your stuff
- **Continue Watching** with progress bars, filters (All / Movies / TV) and A–Z or recent sort
- **My List** to save titles for later
- **Notifications bell**: new episodes and seasons of shows you watch, release dates of titles on your list, your Calendar reminders, and what's new on StreamFast, with optional desktop alerts
- **Export and import** your lists as a file, or reset everything
- Saved in your browser (local storage) — and, if you sign in, synced to your account

### 🔐 Accounts & sync (optional)
- **Sign in with your username or your email** (Netflix-style Sign In / Sign Up pages, show/hide password, *Forgot password?* email link)
- **What syncs:** Continue Watching progress, My List, player theme, default server, recent searches, notification read marks (and the desktop-alerts switch) and your streaming region
- Changes upload a moment after you make them, and other devices catch up when you switch back to their tab. Lists are merged (the newest copy of each title wins, removals stick); settings follow your latest change
- Signing out stops syncing but keeps everything on that device; signing in on a new device brings everything over
- Usernames are turned into the account's email on the server (`/api/login`), so emails are never shown to anyone
- Without the Supabase settings, accounts simply don't appear and the site works exactly as before

### ⌨️ Accessible
- Keyboard friendly: windows close with Escape, focus stays inside open windows, rows slide to the card you Tab to, and every card and button can be reached without a mouse
- Clear focus outlines and labels for screen readers
- On touch screens, small links and buttons get a 44px tap area; the nav and footer are real links, so they open in a new tab too
- The Reset window starts on Cancel, the account forms jump to the first field that needs fixing, and every page (the player too) has a heading for screen readers
- On narrow phones (iPhone SE / mini) the header tightens up so *Browse* never runs under the search button

---

## 🧱 Built with

| Part | Technology |
|---|---|
| App | React 19, TypeScript (strict), Vite |
| Styling | Tailwind CSS (built at build time), custom Netflix-style CSS |
| Data | [TMDB API](https://developer.themoviedb.org/) and [Wikidata](https://www.wikidata.org/) (person facts and awards), IMDb ratings dataset (packed into a small file at build time and refreshed daily) |
| Player | [VidFast](https://vidfast.vc) by default, or an alternate embed (CineLite, VidGold, Cinezo, Vidora, VidRift, VidZee, VidRock) |
| Hosting | [Cloudflare Pages](https://pages.cloudflare.com) (static site + Pages Functions) — `streamfast.vercel.app` stays up as a legacy address that carries your saved lists over and then points here |
| Accounts & sync | [Supabase](https://supabase.com) (Auth + Postgres with row-level security) |
| Checks | GitHub Actions type check on every push, an hourly keep-awake check, and a daily rebuild that refreshes IMDb ratings |

**Security:** the TMDB API key and the Supabase secret key live only on the server, in Cloudflare Pages' environment variables, and never reach the browser. The same API logic also runs as Vercel serverless functions (`api/*.js`, sharing core logic with the Cloudflare adapters in `shared/api/*.js`) so the codebase isn't locked to one host, even though Cloudflare is the one actually serving traffic today. Every synced row is protected by row-level security (each account can only read and write its own data). The serverless proxy only allows the TMDB endpoints and parameters the site uses. The site sends strict security headers (Content Security Policy, HSTS, no-sniff, frame and referrer policies).

---

## 🛠️ Run it yourself

1. **Get a free TMDB API key:** https://www.themoviedb.org/settings/api
2. **Clone and install**
   ~~~bash
   git clone https://github.com/AdityaAndra/StreamFast.git
   cd StreamFast
   npm install
   ~~~
3. **Add the key:** copy `.env.example` to `.env.local` and set `TMDB_API_KEY` (and the Supabase values if you want accounts; see below).
4. **Start it**
   ~~~bash
   npm run dev        # http://localhost:3000
   npm run typecheck  # TypeScript check
   npm run build      # production build in dist/ (also downloads and packs IMDb ratings)
   ~~~
   In `npm run dev`, `/api/tmdb` goes straight to TMDB with your key, and the other API routes are served by the live site. To run every serverless function locally, use `vercel dev` instead.

### Deploy to Cloudflare Pages (the live site)
1. Create a Cloudflare Pages project connected to this repository (framework preset: React / Vite — build command `npm run build`, output `dist`). Cloudflare Pages Functions picks up the adapters under `functions/api/*.js` automatically; no extra config needed.
2. Project → Settings → Environment Variables → add the variables below (as **Text** or **Secret** per the table) for Production and Preview.
3. Deploy. Every push to `main` goes live; other branches get preview deployments.
4. Optional, to keep IMDb ratings fresh: Project → Settings → Builds → **Deploy hooks** → create one for `main`, then save its URL as the `CF_PAGES_DEPLOY_HOOK` repository secret on GitHub. `.github/workflows/refresh-ratings.yml` calls it every day at 09:00 IST.

| Variable | Where it's used | Secret? |
|---|---|---|
| `TMDB_API_KEY` | `functions/api/*` / `api/*` (TMDB proxy, logos, brands, people) — shared core in `shared/api/*.js` | Yes, server only |
| `VITE_SUPABASE_URL` | Browser + `api/login`, `api/ping` (`https://<project-ref>.supabase.co`) | No (public) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser + `api/login` (`sb_publishable_…`) | No (public by design; access is limited by row-level security) |
| `SUPABASE_SECRET_KEY` | `api/login` (username → email lookup) and `api/ping` only (`sb_secret_…`) | **Yes — never give it a `VITE_` prefix or put it in client code** |

The `VITE_` values are baked into the build, so redeploy after changing them. Leave the three Supabase variables out and the site runs without accounts.

### Legacy address (`streamfast.vercel.app`)
The site used to live on Vercel. `streamfast.vercel.app` is kept alive on purpose (deleting a Vercel project permanently reserves its subdomain), but it now builds and serves only `public/bridge.html` (see `vercel.json`'s `buildCommand`/`outputDirectory`) — a small page that, on every visit, packs that browser's saved Continue Watching / My List / settings into a compressed, signed link and redirects to `streamfast.pages.dev`, which unpacks and merges them in. This only matters for people without an account (their lists live purely in that browser's local storage); signed-in users already have their lists in the cloud and are unaffected. No action is needed to keep this working — it runs on every visit to the old address automatically.

### Accounts & sync setup (Supabase)
- Database: tables `profiles` (username, display name), `user_data` (one row per account per synced item: `progress`, `my_list`, `theme`, `default_server`, `recent_searches`, `notifications` (also carries the desktop-alerts and autoplay-previews switches), `region`) and `heartbeat`, all with row-level security, plus the `username_available` check.
- Authentication → URL Configuration: set **Site URL** to `https://streamfast.pages.dev` and add `https://streamfast.pages.dev/reset-password` (plus `http://localhost:3000/reset-password` for local testing) to **Redirect URLs**, so password-reset links land on the live site.
- Password-reset emails use Supabase's built-in mailer unless you add your own SMTP server (Authentication → Emails). The built-in one is heavily rate-limited and may only deliver to your project team's addresses, so set up custom SMTP before relying on password resets.

### IMDb ratings
`npm run build` runs `scripts/build-ratings.mjs` after Vite: it downloads IMDb's daily `title.ratings.tsv.gz` once and packs every title into `dist/imdb-ratings.bin`, a sorted binary file served with the site. The logos function (`shared/api/logos.js`) reads that file and binary-searches it, instead of downloading and unzipping the whole dataset on every cold start, which used to go over Cloudflare's free 10 ms CPU limit. If the download fails, the build still succeeds and cards just show no IMDb rating until the next build.

### Keep-awake check
Free Supabase projects pause after a week without activity. `.github/workflows/keep-awake.yml` runs every hour: it calls `/api/ping` (which writes a heartbeat row) and, if the site doesn't answer, touches the database directly with the public key. If the database can't be reached the run fails, GitHub emails you, and the run summary links to the Supabase dashboard (click **Restore**). Run it by hand from the Actions tab with **test_alert** ticked to check that the email reaches you.

---

## 📁 Project structure

~~~
shared/api/        Platform-neutral core logic for every endpoint (fetch-based, returns {status, headers, body});
                   the single source of truth that both adapters below call into
api/               Thin Vercel adapters over shared/api/* — unused in production now that
                   streamfast.vercel.app only serves public/bridge.html, kept for portability
functions/api/     Thin Cloudflare Pages Functions adapters over shared/api/* — what the live site runs
components/        Header, billboard, rows, hover preview, cards, bell, filters, dialogs…
contexts/          Continue Watching, My List and player theme (AppContext), accounts (AuthContext), player state
data/              VidFast server list for the player's server menu
pages/             Home, Movies, TV, Categories, New & Popular, My Content, Languages, Calendar, Browse,
                   brand and franchise pages, Search, Title window, Person, Watch (player),
                   Sign In, Sign Up, Forgot / Reset password
services/          TMDB client (with cache), browser storage, Supabase client and cloud sync
utils/             Router, rows, browse filters, artwork and logos, search ranking, smooth scroll,
                   Calendar data (calendar.ts) and reminders (reminders.ts)…
scripts/
  build-ratings.mjs  Build step: packs IMDb's ratings dataset into dist/imdb-ratings.bin
public/
  bridge.html      What streamfast.vercel.app now serves: carries saved lists over to streamfast.pages.dev
  robots.txt       Allows indexing, points to sitemap.xml
  sitemap.xml      The site's static routes, for Google and other crawlers
.github/workflows/ Type check on every push, hourly keep-awake check, daily ratings rebuild
index.html         App page (also moves saved lists over from the old address, canonical tag + structured data)
tailwind.colors.js The site's colours, in one place (Tailwind classes, index.css and app code all read them)
DESIGN.md          Design system: colours, type, spacing, motion and patterns
vercel.json        Builds and serves only public/bridge.html as the legacy address's output
~~~

---

## 💬 Community

Join the [StreamFast Discord](https://discord.gg/ZRVPz8238F) for announcements, help, bug reports, title requests and feature ideas. No GitHub account needed. If you do have one, you can also [open an issue](https://github.com/AdityaAndra/StreamFast/issues). Both links are in the site's footer too.

---

## ⚠️ Disclaimer

StreamFast is a personal, non-commercial project made to recreate the Netflix experience. It is not affiliated with Netflix, TMDB, VidFast, or any of its alternate third-party embed players. It does not host, upload or control any video content: all playback comes from a third-party embed. This product uses the TMDB API but is not endorsed or certified by TMDB.

<div align="center">

Made with <img src="https://cdn.simpleicons.org/claude" width="16" height="16" alt="Claude"> [Claude](https://github.com/claude) by [Aditya Andra](https://github.com/AdityaAndra) · [streamfast.pages.dev](https://streamfast.pages.dev) · [Discord](https://discord.gg/ZRVPz8238F)

</div>
# Munshi launch kit: 3 days, real users

Everything here is ready to paste. **You post it yourself**; it goes out under your name.

**Assets**
- `video/promo/out/munshi-promo-16x9-upload.mp4`: for LinkedIn, X and YouTube.
- `video/promo/out/munshi-promo-4x5-upload.mp4`: for Instagram and mobile-first LinkedIn.
- Share card: https://munshi.shop/opengraph-image.jpg. It appears automatically when you paste the link.
- **Record four short phone screen clips before Day 1.** They are the strongest proof you have:
  1. Photograph a real bill via `+ → Photo of a bill or register`, show the ✓ checks and save it.
  2. Switch the workspace language to **Kannada** (from the 10-language picker), ask a question by voice or typing, and show the checked answer in Kannada.
  3. Tap **"Install Munshi app"** (or iPhone `Share → Add to Home Screen`) to show Munshi ji's face appearing as the home-screen app icon with `Ask` and `Upload` shortcuts.
  4. Upload a messy CSV or paste a Google Sheet link and show the instant **"First look"** card (row count, date range, total in ₹, what was interpreted, 3 suggested questions).

**What Munshi does today** (every claim below is verified in `docs/_brief.md`; keep it that way)
- **The munshi who never makes up a number.** Every figure in an answer is checked by code against your own data before you see it. If a figure can't be verified, Munshi shows your raw rows instead.
- **Four ways to add data (`+` menu):** upload a CSV or Excel file (up to 20 MB), **photograph a bill or register**, **paste a Google Sheet link** (free; contacts only Google hosts, with sharing instructions for private sheets), or load the demo.
- **Instant "First look" after every upload** (no AI involved): row count, date range, total in Indian format, what the cleaner interpreted (like `"Read 'Tarikh' as dates (day/month/year)"`), and 3 suggested questions built from your own columns.
- **Understands messy Indian sheets:** cleans Hinglish headers (`Tarikh`, `Saman`, `Rakam`, `Grahak`), day-first dates (`14/11/2026`), and `"₹1,260"` / `Rs` / `"(500)"` amounts automatically.
- **10 Indian languages across UI, answers, and voice:** English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, and Punjabi (plus sign-in pages).
- **Clean chat answers:** shows `"How I read your question"`, charts with `₹` and lakh/crore labels, Copy, Download CSV (opens in Excel with `₹` and Indic text), 👍/👎 feedback, follow-up chips, and `"How Munshi calculated this"` (SQL collapsed by default — one tap for CAs).
- **Honest refusals:** when your sheet cannot answer (like profit without a cost column, or asking for customer phone numbers), Munshi refuses instead of guessing.
- **Privacy and safety:** customer phone numbers and personal columns are hidden from the AI, queries are read-only, each user has an isolated database, and markdown never renders raw HTML.
- **Installable phone app (PWA):** Munshi ji's face as the app icon, `"Install Munshi app"` button (one tap on Android/desktop; `Share → Add to Home Screen` on iPhone), offline page, and home-screen shortcuts (`Ask`, `Upload`).
- **Free during early access:** billing is not live yet, so everything is free with no card needed.

**Why Munshi vs ChatGPT / Julius / Copilot** *(paste in comments and DMs when people ask)*
- **vs ChatGPT (Free):** ChatGPT free limits you to about 3 file uploads a day, writes code without verifying numbers against your data, and pasting a sheet sends every customer phone number to the AI. Munshi cleans messy Indian sheets, hides PII columns from the AI, and checks every figure in code before you see it.
- **vs Julius AI:** Julius offers a small free trial (about 15 messages a month or a daily credit allowance), costs roughly $20–45/month after that, and is English-first. Munshi works in 10 Indian languages (UI, answers, and voice), reads bill photos, and is free during early access (priced in rupees later).
- **vs Microsoft Copilot in Excel / Gemini in Google Sheets:** Copilot needs Microsoft 365 Personal (about ₹689/month in India; free Excel web/mobile does not include it) and Gemini in Google Sheets requires paid Workspace or Google AI plans. Neither cleans Hinglish headers and day-first dates out of the box, reads paper bill photos, or verifies every number in code across 10 Indian languages.
- *(If someone asks about TallyIra, Vyapar TaxOne, or AccBrain: those are tied to their accounting software or aimed at CAs, while Munshi works on any CSV, Excel, Google Sheet, or bill photo you already have.)*

**Honest expectation:** most early traction comes from LinkedIn, personal DMs, and one good Reddit thread. Directories and SEO pay off over weeks, not days. The biggest lever is **replying to every comment within an hour**. Watch `munshi.shop/admin` for 👍/👎 counts and the questions people disliked.

---

## Day 0: before you post (45 minutes)

1. **Smoke test on your phone.** Sign up with a fresh Gmail, then:
   - upload a sheet (or load demo) and check the **"First look"** summary;
   - paste a Google Sheet link;
   - photograph a bill via `+`;
   - switch language to **Kannada** or **Hindi** and ask one question by voice;
   - tap **"Install Munshi app"** (or `Share → Add to Home Screen` on iPhone) and check Munshi ji's face icon;
   - try `"Forgot password?"`.
   Fix anything odd before strangers arrive.
2. **Analytics, Search Console and Bing:** follow `docs/SEO-AND-ANALYTICS.md` (about 20 minutes).
3. **LinkedIn profile:**
   - Headline: `Building Munshi (munshi.shop): AI data analyst for Indian shops · CS '27`.
   - Add Munshi under **Projects** and **Featured**, with the link and a screenshot of a checked answer.

---

## Day 1 (Tuesday or Wednesday, 9:00–10:00 IST)

### LinkedIn post (attach the 16:9 video, or the Kannada / install clip)

> The munshi who never makes up a number.
>
> Every shop owner asks the same questions: how much was udhaar this month, which item sold the most, who is my top customer? The answers are already sitting in an Excel sheet, a Google Sheet, or a pile of paper bills — usually with Hinglish headers like `Tarikh` and `Rakam`, day-first dates, and `₹` signs that break normal tools.
>
> So I built **Munshi** (`munshi.shop`), an AI munshi for Indian shops and D2C teams.
>
> Add your data in one tap from the `+` menu: upload a CSV or Excel, **click a photo of a bill**, or **paste a Google Sheet link**. Right away you get a **"First look"** summary (row count, date range, total in ₹, what it interpreted, and 3 suggested questions) before any AI even runs.
>
> Then ask by typing or by **voice** across **10 Indian languages** — English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, and Punjabi — with the whole workspace, answers, and sign-in pages in your language.
>
> Here is the part I care about most: **Munshi doesn't trust its own AI with math.** Every figure in an answer is checked by plain code against your data before you see it. If a figure can't be verified, Munshi shows your raw rows instead. If your sheet doesn't have a cost column for profit, it says so instead of guessing.
>
> Customer phone numbers and personal columns stay hidden from the AI, queries are read-only, and you can install it on your phone with Munshi ji's face right on your home screen.
>
> Free during early access, no card needed: **munshi.shop**
>
> If you run a shop, help your family with their sheets, or work with Indian SMEs, try it with a messy sheet or bill photo and tell me where it breaks.
>
> #IndianStartups #SmallBusiness #AI #Kirana #BuildInPublic

*(If there's a real person behind this, like a relative's or neighbour's shop, add that true story right after the opening line. Real stories get far more reach. Don't invent one.)*

**First comment (post it yourself right after):**
> Try it in 30 seconds without your own data: sign up → `+` → Load demo data, or paste a Google Sheet link. Under the hood: deterministic upload cleaning + instant "First look", a LangGraph + DuckDB read-only agent, code-based verification of every rupee figure, 10 Indian languages, and SQL tucked under "How Munshi calculated this" (hidden by default so shop owners get clean answers, one tap away for CAs). Happy to talk through the architecture or compare notes vs ChatGPT / Julius / Copilot.

### X / Twitter thread (attach the bill-photo or Kannada clip to tweet 1)

1. The munshi who never makes up a number. I built Munshi for Indian shops: upload a messy CSV/Excel, photograph a bill, or paste a Google Sheet link — and ask by voice or text in 10 Indian languages. Free during early access: munshi.shop 🧵
2. Most Indian sheets have Hinglish headers (`Tarikh`, `Rakam`), `14/11/2026` dates, and `"₹1,260"` text. Before any AI runs, Munshi cleans those, hides customer phone numbers, and gives an instant "First look" (rows, date range, ₹ total, 3 suggested questions).
3. In real user chats, math and date questions are where AI hallucinates most (about 60% in one study). So Munshi runs a read-only query, then **plain code** checks every number against the result. Can't verify? You get the raw rows instead.
4. Works in 10 Indian languages across the whole UI, answers, and voice: English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, and Punjabi. Charts use ₹ and lakh/crore labels, and CSV exports open cleanly in Excel.
5. For shop owners: SQL stays collapsed under "How Munshi calculated this" (one tap for CAs). For phones: installable web app with Munshi ji's face icon, home-screen shortcuts (`Ask`, `Upload`), and offline fallback.
6. Privacy & safety: PII columns hidden from the AI, read-only DuckDB per user, 20 MB upload cap, per-email login rate limits, and 111 backend tests + 18/18 live evals passing. Free during early access — try it and roast it: munshi.shop

### Personal DMs (WhatsApp: send 30–50 today)

**Shop owners and family**
> The munshi who never makes up a number. Namaste [name] ji! Maine apni dukan aur business ke hisaab ke liye **Munshi** banaya hai. Aap apni Excel sheet daal sakte ho, **Google Sheet ka link** paste kar sakte ho, ya sirf **bill ki photo** khinch sakte ho. Upload karte hi turant "First look" milta hai, aur aap **10 Indian languages** (Hindi, Kannada, Tamil, Gujarati, Marathi, English wagairah) mein type ya bolke sawaal pooch sakte ho. Har number aapke data se code check karta hai, customer ke phone number AI se chhupaye jaate hain, aur phone par Munshi ji ke icon ke saath app ki tarah install bhi ho jaata hai. Abhi early access mein bilkul free hai: munshi.shop 🙏 Ek baar try karke batayiye kaisa laga?

**Friends and classmates**
> The munshi who never makes up a number. Hey! Just launched Munshi (`munshi.shop`) — an AI analyst built for Indian shops. You can upload messy CSV/Excel files, click a bill photo, or paste a Google Sheet link, get an instant "First look", and ask in 10 Indian languages (UI + answers + voice). Every rupee figure is code-checked against the data, PII stays hidden from the AI, and it installs as a PWA with Munshi ji's face as the icon. Free during early access. Would mean a lot if you tried it and commented on my LinkedIn post: [link]. Brutal feedback welcome!

Ask **five** shop owners if you can sit with them for 15 minutes while they try it, with a photo of one of their own bills or a sheet on their phone. Their words become your next posts.

---

## Day 2

### Reddit (one subreddit per hour; read each sub's rules first; reply to every comment)

**r/developersIndia** (flair *I Made This*, or the weekly showcase thread if the rules require it)

Title: `I built an AI analyst for Indian shops in 10 languages where code verifies every number`

Body:
> The munshi who never makes up a number. Live at `munshi.shop` (free during early access).
>
> Upload a messy CSV/Excel (up to 20 MB), photograph a paper bill, or paste a Google Sheet link (free; only Google hosts contacted). You immediately get a deterministic **"First look"** (row count, date range, total in ₹, what was cleaned, and 3 suggested questions from your columns) before any LLM runs. Then ask by text or voice across **10 Indian languages** (UI, sign-in, answers, and voice).
>
> Engineering details I'd love feedback on:
> - **Indian upload cleaner:** parses day-first dates (`14/11/2026`), strips `₹`/`Rs`/commas/`"(500)"`, renames Hinglish headers (`Tarikh`, `Rakam`), detects PII columns (like `Mobile No`) and hides them from the LLM, and tells the user what it interpreted.
> - **Agent flow:** LangGraph schema retrieval → SQL → `sqlglot` guard (single read-only `SELECT`) → per-user DuckDB (`read_only=True`) → up to 2 repair attempts → answer (respecting user language setting or script detection) → **code verifier** (or raw-rows fallback if a figure can't be verified).
> - **UX & PWA:** SQL tucked under `"How Munshi calculated this"` (hidden by default for owners, one tap for CAs), `"How I read your question"` shown once, ₹/lakh/crore charts, Excel-safe Indic CSV download, 👍/👎 tracked in `/admin`, and an installable PWA with Munshi ji's face icon + `Ask`/`Upload` shortcuts.
> - **Security & tests:** per-email login rate limit, session revocation on password reset, `/docs` & `/metrics` off in prod, security headers, bcrypt, no raw HTML in markdown. 111 backend tests pass; earlier live eval 18/18; tested end-to-end on a 240-row messy kirana CSV (9/10 first run; the one failure passes after fixes).
>
> Honest limit right now: answers take 2–15 s when free-tier rate limits switch models, and billing is off. Where does it break?

**r/IndianEntrepreneur** and **r/smallbusinessindia**

Title: `Free during early access: upload sheets, Google Sheets or bill photos, ask in 10 Indian languages, get code-checked numbers`

Body:
> The munshi who never makes up a number.
>
> *(Follow with the rest of the LinkedIn post above, then end with:)*
> No card, free during early access. What would you want to ask your sales or udhaar data?

**r/StartUpIndia**

Title: `Building an AI munshi for Indian shops that never makes up a number`

Body:
> The munshi who never makes up a number.
>
> *(Follow with the LinkedIn post above, and add one short note on why verification matters: in an AuthenHallu study of real user chats, math and date/time questions had about 60% hallucination rates — so Munshi checks every rupee figure in code against the sheet, or shows the raw rows instead.)*

### Hacker News (Show HN), 8:30–9:30 pm IST (US morning)

Title: `Show HN: Munshi – sales Q&A for Indian shops where code verifies every number`

Text: the `r/developersIndia` body (which opens with `The munshi who never makes up a number.`). Stay online for two hours to answer comments.

### Peerlist (peerlist.io → Project Spotlight)

Use the `r/developersIndia` copy plus the bill-photo, Kannada-switch, and install-to-home-screen clips.

---

## Day 3

### Product Hunt (schedule for 12:01 am PT = 1:31 pm IST)

- **Name:** Munshi
- **Tagline (60 chars):** `The munshi who never makes up a number. 10 Indian languages.`
- **Description:** `The munshi who never makes up a number. Upload messy CSV/Excel sheets, photograph a paper bill, or paste a Google Sheet link. Get an instant First look summary, then ask by text or voice in 10 Indian languages (UI + answers). Code checks every rupee figure against your data or shows raw rows instead. SQL is one tap away for CAs, customer phone numbers stay hidden from the AI, and you can install it as an app with Munshi ji's face icon. Free during early access.`
- **Topics:** Analytics, Artificial Intelligence, Small Business
- **Gallery:**
  - the share card;
  - the **"First look"** screen after uploading a messy sheet;
  - switching to **Kannada** and getting a checked answer with `"How I read your question"`;
  - the bill photo review screen with its ✓ checks;
  - the **"Install Munshi app"** clip showing Munshi ji's face icon on the home screen;
  - the 16:9 video.
- **First comment:** lead with `The munshi who never makes up a number.`, share your real reason for building it (no invented story), explain the code checker in two lines, and ask what breaks for them.

Tell your LinkedIn and WhatsApp circles **when** it's live. Don't ask them to upvote; ask them to try it and comment.

### Directories (submit all in one sitting, about 45 minutes)

Use the Product Hunt tagline and description everywhere:
- There's An AI For That
- Futurepedia
- Toolify
- AI Tools Directory
- BetaList
- SaaSHub
- Microlaunch
- Uneed
- IndieHackers (Products)
- Launching Next
- StartupStash
- AlternativeTo, listed as an alternative to "Julius AI", "ChatGPT data analysis", and "Microsoft Copilot in Excel"
- Inc42 Datalabs (submit form)

### Day-3 LinkedIn follow-up (screenshot of a real checked answer)

> The munshi who never makes up a number.
>
> 72 hours since launching Munshi (`munshi.shop`, free during early access). [N from /admin] people signed up and asked [N] questions. The most common question wasn't what I expected: "[real question]". One bug you found that I fixed: [real fix]. What I'm building next: [one thing]. Thank you to everyone who tried it 🙏

Only post real numbers from `munshi.shop/admin`. Never invent numbers, user counts, or stories.

---

## After launch (weekly, 1 hour)

- **Mondays:** check `munshi.shop/admin` for signups, 👍/👎 counts, and the exact questions people disliked. Check Vercel Analytics for which posts sent visitors, and Search Console for what people searched to find you.
- **One blog post a week.** Topics: GST sales summaries, dead stock, festive-season planning, Tally export tips, "digitise your bills with a phone photo". Share each one on LinkedIn with one chart.
- **Answer Quora and Reddit questions** like "how to analyse sales data in Excel" with a genuinely useful answer and a link to the relevant blog post.
- **Post a 60-second regional phone screen video** (Hindi or Kannada) of a real bill photo or Google Sheet → instant First look → voice question → code-checked answer, as a YouTube Short and an Instagram Reel.

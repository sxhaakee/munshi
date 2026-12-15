# Munshi launch kit: 3 days, real users

Everything here is ready to paste. **You post it yourself**; it goes out under your name.

**Assets**
- `video/promo/out/munshi-promo-16x9-upload.mp4`: for LinkedIn, X and YouTube.
- `video/promo/out/munshi-promo-4x5-upload.mp4`: for Instagram and mobile-first LinkedIn.
- Share card: https://munshi.shop/opengraph-image.jpg. It appears automatically when you paste the link.
- **Record two 20-second phone screen recordings before Day 1.** They're the strongest proof you have:
  1. Photograph a real bill, open "Photo of a bill or register", show the ✓ checks and save it.
  2. Tap the mic, ask in Hindi, and show the answer with "✓ Every figure checked against your data".

**What Munshi does today** (every claim below is true; keep it that way)
- Upload a CSV or Excel file, **or a photo of a bill or register page**. Ask in Hindi, English or Hinglish, by
  typing **or by voice**.
- Answers give the exact ₹ figure, a chart and the SQL. **Every figure in the answer is checked by code
  against your data before you see it.** If a figure can't be verified, Munshi shows your raw rows instead.
- Honest refusals: when the data can't answer (no cost column for profit, a city that isn't in the
  sheet), it says so instead of guessing.
- Customer phone numbers, emails, Aadhaar and PAN in spreadsheets are hidden from the AI. Queries are
  read-only.
- Photos: the AI copies the table, code checks qty × rate = amount and the printed total, and you edit
  anything before saving.
- Free during early access (payments are off): 50 questions a month, no card.

**Honest expectation:** launches that work get 50–300 signups in 3 days, mostly from LinkedIn, personal DMs
and one good Reddit thread. Directories and SEO pay off over weeks, not days. The biggest lever is **replying
to every comment within an hour**. Watch munshi.shop/admin to see what's working.

---

## Day 0: before you post (45 minutes)

1. **Smoke test on your phone.** Sign up with a fresh Gmail, then:
   - load the demo and ask "Total revenue from our Bangalore stores?" (expect ₹3,24,042 and the ✓ badge);
   - photograph a bill;
   - ask one question by voice;
   - try "Forgot password?".
   Fix anything odd before strangers arrive.
2. **Analytics, Search Console and Bing:** follow `docs/SEO-AND-ANALYTICS.md` (about 20 minutes).
3. **LinkedIn profile:**
   - Headline: `Building Munshi (munshi.shop): AI data analyst for Indian shops · CS '27`.
   - Add Munshi under **Projects** and **Featured**, with the link and a screenshot of a checked answer.

---

## Day 1 (Tuesday or Wednesday, 9:00–10:00 IST)

### LinkedIn post (attach the 16:9 video, or recording 1)

> Every shop owner asks the same question every month: "kaunsa maal sabse zyada bika?"
>
> The answer is already sitting in an Excel export, or in a pile of bills. Most owners don't know pivot
> tables, and they shouldn't have to.
>
> So I built **Munshi**, an AI munshi for Indian shops.
>
> Upload your sales sheet, or just **click a photo of a bill**. Then ask in Hindi, English or Hinglish, by
> typing or by voice: "Sabse zyada bikri kis sheher mein hui?"
>
> You get the exact rupee figure, a chart, and the SQL it ran.
>
> The part I'm proudest of: **Munshi doesn't trust its own AI.** Before you see an answer, plain code checks
> every number in it against your actual data. If a figure isn't really in your data, it's removed, or you
> see the raw rows instead. When your data can't answer a question, it says so instead of guessing.
>
> Also: customers' phone numbers, emails, Aadhaar and PAN in your sheets are hidden from the AI, and it
> can only read your data, never change it.
>
> Free during early access, no card: **munshi.shop**
>
> If you run a shop, a D2C brand or a distribution business, or you're the family member who does "the
> computer work" for one, try it and tell me what breaks.
>
> #IndianStartups #SmallBusiness #AI #Kirana #BuildInPublic

*(If there's a real person behind this, like a relative's or neighbour's shop, replace the first two
paragraphs with that true story. Real stories get far more reach. Don't invent one.)*

**First comment (post it yourself right after):**
> Try it in 30 seconds without your own data: sign up → "Load demo retail data" → ask "top 3 products by
> sales". Under the hood: Next.js, FastAPI, a LangGraph agent, DuckDB, and a code-based checker that
> verifies every figure. Happy to talk about the architecture.

### X / Twitter thread (attach recording 1 to tweet 1)

1. I built an AI munshi for Indian shops. Photograph a bill or upload a sales sheet, ask "sabse zyada kya
   bika?" in Hindi, and get the exact ₹ figure, a chart and the SQL. Free: munshi.shop 🧵
2. The problem: every kirana and D2C brand has its data in Excel exports and paper bills. Nobody has time for
   pivot tables at 10 pm after closing the shutter.
3. The hard part is trust. AI tools happily invent totals. Munshi runs a real read-only query, then
   **code** checks every number in the answer against the result (₹, lakh/crore, %). Unverifiable answer?
   You get the raw rows instead.
4. Photos too: a free vision model copies the bill, code checks qty × rate = amount and the printed total,
   and you fix any cell before it's saved.
5. Privacy: personal columns (phone, email, Aadhaar, PAN) in spreadsheets are hidden from the model. Voice
   questions use Whisper, so you can just say it in Hindi.
6. Stack: Next.js 16, FastAPI, LangGraph (schema retrieval → SQL → sqlglot guard → DuckDB → self-repair →
   answer → verify), all on free tiers. Try it and roast it: munshi.shop

### Personal DMs (WhatsApp: the highest-converting channel; send 30–50 today)

**Shop owners and family**
> Namaste [name] ji! Maine ek tool banaya hai: apni sales ki Excel sheet daalo ya bill ki photo khicho, aur
> Hindi mein bolke poocho "sabse zyada kya bika?". Turant jawab, chart ke saath, aur har number aapke data
> se check hota hai. Free hai. Ek baar try karke batayiye? munshi.shop 🙏

**Friends and classmates**
> Hey! Just launched my project Munshi: an AI analyst for shop sales. Sheets, bill photos, voice in Hindi,
> and every number is code-checked against the data. Would mean a lot if you tried the demo (2 min) and
> commented on my LinkedIn post: [link]. Brutal feedback welcome.

Ask **five** shop owners if you can sit with them for 15 minutes while they try it, with a photo of one of
their own bills. Their words become your next posts.

---

## Day 2

### Reddit (one subreddit per hour; read each sub's rules first; reply to every comment)

**r/developersIndia** (flair *I Made This*, or the weekly showcase thread if the rules require it)

Title: `I built an AI analyst for kirana sales that checks every number it says against the data`

Body:
> Live at munshi.shop. Upload a CSV/Excel or a photo of a bill, ask in Hindi/English/Hinglish (typed or by
> voice), and get the number, a chart and the SQL.
>
> The engineering bits I'd love feedback on:
> - LangGraph agent: schema retrieval (with every value of small text columns and date ranges, so
>   "Bangalore" maps to "Bengaluru") → SQL → sqlglot guard (single read-only SELECT) → DuckDB → one
>   self-repair pass → answer → **verify**
> - The verify step is plain code: it parses every figure in the answer (Indian grouping, lakh/crore, %)
>   and bold names, and matches each against the result with only rounding allowed. Fail → one rewrite with
>   the bad figures named → still failing → render the actual rows. Empty result → answered without the LLM.
> - Photo → table with a free vision model, then qty × rate and printed-total checks, then human review
> - PII columns detected at upload and hidden from the model; per-user DuckDB mirrored to Supabase Storage so
>   it runs on free hosting
> - Evals: 18/18 on cases including spelling variants, Hinglish, relative dates and "data can't answer this"
>
> Free during early access. Where does it break?

**r/IndianEntrepreneur** and **r/smallbusinessindia**

Title: `Free tool: photograph your bills or upload your sales Excel, ask in Hindi, get checked numbers`

Body: the first six paragraphs of the LinkedIn post, then:
> No card, free while in early access. What would you want to ask your sales data?

**r/StartUpIndia:** same as above, with a focus on what you learned building it ("making an AI that
doesn't make things up").

### Hacker News (Show HN), 8:30–9:30 pm IST (US morning)

Title: `Show HN: Munshi – sales Q&A for Indian shops where code verifies every number`

Text: the r/developersIndia body. Stay online for two hours to answer comments.

### Peerlist (peerlist.io → Project Spotlight)

Use the r/developersIndia copy plus recording 1.

---

## Day 3

### Product Hunt (schedule for 12:01 am PT = 1:31 pm IST)

- **Name:** Munshi
- **Tagline (60 chars):** `Ask your shop's sales in Hindi. Every number checked.`
- **Description:** `Upload a CSV or Excel, or photograph a bill. Ask in Hindi, English or Hinglish, typed or by voice. Get the exact ₹ figure, a chart and the SQL, and code checks every number in the answer against your data before you see it. Customer phone numbers, emails, Aadhaar and PAN are hidden from the AI, and every query is read-only. Free during early access.`
- **Topics:** Analytics, Artificial Intelligence, Small Business
- **Gallery:**
  - the share card;
  - a checked answer with the ✓ badge;
  - the photo review screen with its ✓ checks;
  - the voice button;
  - the 16:9 video.
- **First comment:** why you built it (your real reason), how the checker works in two lines, and what
  feedback you'd love.

Tell your LinkedIn and WhatsApp circles **when** it's live. Don't ask them to upvote; ask them to try it
and comment.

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
- AlternativeTo, listed as an alternative to "Julius AI" and "ChatGPT data analysis"
- Inc42 Datalabs (submit form)

### Day-3 LinkedIn follow-up (screenshot of a real checked answer)

> 72 hours since launching Munshi. [N from /admin] people signed up and asked [N] questions. The most
> common question wasn't what I expected: "[real question]". The bug you found that I fixed: [real fix].
> What I'm building next: [one thing]. Thank you to everyone who tried it 🙏 munshi.shop

Only post real numbers from munshi.shop/admin. If they're small, say so: "12 real shop owners" beats a
vague "lots".

---

## After launch (weekly, 1 hour)

- **Mondays:** check munshi.shop/admin for signups, active users and grounding. Check Vercel Analytics for
  which posts sent visitors, and Search Console for what people searched to find you.
- **One blog post a week.** Topics: GST sales summaries, dead stock, festive-season planning, Tally export
  tips, "digitise your bills with a phone photo". Share each one on LinkedIn with one chart.
- **Answer Quora and Reddit questions** like "how to analyse sales data in Excel" with a genuinely useful
  answer and a link to the relevant blog post.
- **Post a 60-second Hindi screen video** of a real photo → question → checked answer, as a YouTube Short
  and an Instagram Reel.

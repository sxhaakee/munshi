# Munshi launch kit: 3 days, real users

Everything here is ready to paste. **You post it yourself** (it goes out under your name). Attach the promo
video where it says so:
- `video/promo/out/munshi-promo-16x9-upload.mp4` (LinkedIn, X, YouTube)
- `video/promo/out/munshi-promo-4x5-upload.mp4` (Instagram, LinkedIn mobile-first)
- Share image: https://munshi.shop/opengraph-image.jpg (appears automatically when you paste the link)

**Honest expectation:** launches that work get 50–300 signups in 3 days, mostly from LinkedIn, one good
Reddit thread and personal DMs. Directories and SEO pay off over weeks, not days. The single biggest lever is
**you replying to every comment within an hour**.

Payments are off, so everything says *free during early access*. That's a feature: no card, no risk.

---

## Before you post (30 minutes, Day 0)

1. Make sure the latest deploy is live: munshi.shop/login should show Munshi ji and the shop photo.
2. Sign up with a fresh Gmail, load the demo, ask 3 questions. Fix anything odd before strangers arrive.
3. **Google Search Console** → Add property `munshi.shop` (Domain) → add the TXT record at GoDaddy →
   Sitemaps → submit `https://munshi.shop/sitemap.xml`. Then URL Inspection → `https://munshi.shop` →
   Request indexing.
4. Bing Webmaster Tools → Import from Search Console (one click).
5. Update your LinkedIn headline: `Building Munshi (munshi.shop): AI data analyst for Indian shops · CS '27`.
   Add Munshi under **Projects** and **Featured** with the link.

---

## Day 1 (Tuesday or Wednesday, 9:00–10:00 IST)

### LinkedIn post (attach the 16:9 video)

> Every shop owner asks the same question every month: "kaunsa maal sabse zyada bika?"
>
> The answer is already sitting in an Excel export from the billing app. Thousands of rows. Most owners
> don't know pivot tables, and they shouldn't have to.
>
> So I built **Munshi**, an AI munshi for Indian shops.
>
> Upload your sales sheet. Ask in Hindi, English or Hinglish:
> "Sabse zyada bikri kis sheher mein hui?"
>
> Munshi answers with the exact rupee figure, a chart, and the SQL it ran, so your CA can check the math.
>
> Three things I cared about:
> → It never guesses. It runs a real query on your whole file and only reports numbers from the result.
> → Your customers' phone numbers, emails, Aadhaar and PAN are hidden from the AI. It only sees column names.
> → It's read-only. It can't change or delete anything.
>
> It's free during early access, no card needed: **munshi.shop**
>
> If you run a shop, a D2C brand or a distribution business, or you're the family member who does "the
> computer work" for one, I'd love for you to try it and tell me what breaks.
>
> #IndianStartups #SmallBusiness #AI #Kirana #BuildInPublic

*(If you have a real person behind this, like a relative's or neighbour's shop, replace the first two
paragraphs with that true story. Real stories get far more reach. Don't invent one.)*

**First comment (post it yourself right after):**
> Try it in 30 seconds without your own data: sign up → "Load demo retail data" → ask "top 3 products by
> sales". Built with Next.js, FastAPI, LangGraph and DuckDB; happy to talk about the architecture.

### X / Twitter thread (attach video to tweet 1)

1. I built an AI munshi for Indian shops. Upload a sales sheet, ask "sabse zyada kya bika?", and get the exact
   ₹ figure, a chart and the SQL behind it. Free: munshi.shop 🧵
2. The problem: every kirana and D2C brand has its data in Excel exports. Nobody has time for pivot tables at
   10 pm after closing the shutter.
3. Why not ChatGPT? It estimates totals on long sheets, and pasting a sheet sends every customer's phone
   number to the model.
4. Munshi runs a real read-only DuckDB query on the full file. Personal columns (phone, email, Aadhaar, PAN)
   are detected on upload and never shown to the AI.
5. Stack: Next.js 16, FastAPI, a LangGraph agent (schema retrieval → SQL → sqlglot guard → run → self-repair),
   DuckDB per user, Groq. Every step is logged and shown to the user.
6. It's free during early access. If you run a shop, or do the "computer work" for someone who does, try it
   and roast it: munshi.shop

### Personal DMs (WhatsApp, the highest-converting channel; send 30–50 today)

Shop owners and family:
> Namaste [name] ji! Maine ek chhota sa tool banaya hai: apni sales ki Excel sheet upload karo aur Hindi mein
> poocho "sabse zyada kya bika?", turant jawab milta hai, chart ke saath. Free hai. Ek baar try karke batayiye
> kaisa laga? munshi.shop 🙏

Friends and classmates:
> Hey! Just launched my project Munshi: an AI analyst for shop sales sheets (Hindi + English). Would mean a lot
> if you tried the demo (2 min) and liked/commented on my LinkedIn post: [link]. Brutal feedback welcome.

Ask **five** shop owners if you can sit with them for 15 minutes while they try it. Their words become your
next posts.

---

## Day 2

### Reddit (one subreddit per hour; read each sub's rules first; reply to every comment)

**r/developersIndia** (Saturday's "Showcase" thread if the sub requires it; flair: *I Made This*)
Title: `I built an AI analyst for kirana sales sheets that answers in Hindi and never sees customer phone numbers`
Body:
> Side project that's now live: munshi.shop. You upload a CSV/Excel, ask in Hindi/English/Hinglish, and it
> answers with the number, a chart and the SQL.
>
> Some engineering bits people might find interesting:
> - LangGraph agent: schema retrieval → SQL drafting → sqlglot guard (single read-only SELECT only, no file
>   functions) → DuckDB run → one self-repair pass on errors → chart → answer
> - PII columns detected at upload and stripped from what the model sees; queries touching them are blocked
> - Per-user DuckDB files mirrored to Supabase Storage so it runs on free hosting with no disk
> - The answer prompt forbids the model from computing new numbers; it may only state what the query returned
>
> Free during early access. Would love feedback on the agent design, or on where it breaks.

**r/IndianEntrepreneur** and **r/smallbusinessindia**
Title: `Free tool: ask your shop's sales Excel questions in Hindi, get the exact number + chart`
Body: the first five paragraphs of the LinkedIn post, then:
> No card, free while in early access. What questions would you want to ask your sales data?

**r/StartUpIndia**: same as above, with a focus on what you learned building it.

### Hacker News (Show HN), 8:30–9:30 pm IST (US morning)
Title: `Show HN: Munshi – ask a shop's sales sheet questions in Hindi, PII never reaches the LLM`
Text: the r/developersIndia body. Stay online for 2 hours to answer.

### Peerlist (peerlist.io → Project Spotlight)
Same copy as Reddit (developersIndia). Peerlist's audience is Indian builders and it ranks weekly.

---

## Day 3

### Product Hunt (schedule for 12:01 am PT = 1:31 pm IST)
- Name: **Munshi**
- Tagline (60 chars): `Ask your shop's sales sheet questions in Hindi or English`
- Description: `Upload a CSV or Excel. Ask in Hindi, English or Hinglish. Get the exact ₹ figure, a chart and the SQL behind it. Customer phone numbers, emails, Aadhaar and PAN are hidden from the AI, and every query is read-only. Free during early access.`
- Topics: Analytics, Artificial Intelligence, Small Business
- Gallery: OG image, 3 screenshots (answer with chart, SQL panel, sign-in page), the 16:9 video
- First comment: why you built it (your real reason) plus "what I'd love feedback on".
Tell your LinkedIn and WhatsApp circles **when** it's live (not "upvote me"; ask them to try it and comment).

### Directories (submit all in one sitting, about 45 minutes)
There's An AI For That · Futurepedia · Toolify · AI Tools Directory · BetaList · SaaSHub · Microlaunch ·
Uneed · IndieHackers (Products) · Launching Next · StartupStash · AlternativeTo (as an alternative to
"Julius AI", "ChatGPT data analysis") · Indian Startup directory listings (Inc42 Datalabs submit form).
Use the Product Hunt tagline and description everywhere.

### Day-3 LinkedIn follow-up (screenshot of a real result)
> 72 hours since launching Munshi. [N] shop owners and builders signed up. The most asked question wasn't
> what I expected: "[real question]". The bug you found that I fixed: [real fix]. What I'm building next:
> [one thing]. Thank you to everyone who tried it 🙏 munshi.shop

(Only post real numbers. If they're small, say so; "12 real shop owners" beats a vague "lots".)

---

## After launch (weekly, 1 hour)
- One blog post a week (topics: GST sales summaries, dead stock, festive season planning, Tally export tips).
  Share each on LinkedIn with one chart.
- Answer Quora/Reddit questions like "how to analyse sales data in Excel" with a genuinely useful answer and
  a link to the relevant blog post.
- Record a 60-second screen video in Hindi of a real question; post as a YouTube Short and an Instagram Reel.
- Check Search Console every Monday; write the next post for whatever query people are finding you with.

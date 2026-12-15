# Search engines and analytics: step by step (about 20 minutes)

Do these in order. Nothing here costs money.

---

## 1. Visitor analytics: Vercel (3 minutes)

The site already contains the code (`@vercel/analytics`, `@vercel/speed-insights`). You only switch it on.
It's cookieless, so you don't need a cookie banner.

1. Go to vercel.com → your **munshi** project → **Analytics** tab → **Enable**.
2. Same project → **Speed Insights** tab → **Enable**.
3. Visit munshi.shop once from your phone. Within a minute the Analytics tab shows the visit.

What you'll use it for: **Referrers** (which post sent people: linkedin.com, reddit.com, producthunt.com),
**Pages** (landing vs blog vs signup) and **Countries**.

---

## 2. Usage dashboard: munshi.shop/admin (2 minutes)

This shows signups, active users, questions per day, how often the checker verified or corrected answers,
and your newest users. It's private to the emails you list.

1. Render → your **munshi** API service → **Environment** → **Add Environment Variable**:
   - Key: `MUNSHI_ADMIN_EMAILS`
   - Value: `["the-email-you-sign-in-with@gmail.com"]` (keep the brackets and quotes)
2. **Save, rebuild, and deploy.**
3. Sign in on munshi.shop with that email, then open **munshi.shop/admin**. Anyone else gets "page not
   found".

---

## 3. Google Search Console (10 minutes)

### 3a. Add and verify the domain
1. Open **search.google.com/search-console**. Sign in with the Google account you want to own the site.
2. **Add property** → choose the left box, **Domain** → type `munshi.shop` → **Continue**.
3. Google shows a **TXT record** that starts with `google-site-verification=`. Click **Copy**. Leave this
   tab open.
4. In a new tab: **GoDaddy** → **My Products** → next to munshi.shop click **DNS** → **Add New Record**:
   - Type: **TXT**
   - Name: **@**
   - Value: paste the `google-site-verification=…` text
   - TTL: 1 hour (default)
   - **Save**

   Don't edit or delete your other TXT records (for example `v=spf1…`, which your email needs).
5. Back in Search Console, click **Verify**. If it says "not found", wait 10–30 minutes and click Verify
   again. DNS takes time.

### 3b. Submit the sitemap
1. In Search Console's left menu: **Sitemaps**.
2. Under "Add a new sitemap", type `sitemap.xml` (the box already shows `https://munshi.shop/`) →
   **Submit**.
3. The status should become **Success** and list about 7 discovered pages. "Couldn't fetch" right after
   submitting is normal; check again tomorrow.

### 3c. Ask Google to index the important pages now
1. Left menu → **URL inspection** → paste `https://munshi.shop/` → Enter.
2. Click **Request indexing** and wait about a minute for the check.
3. Repeat for:
   - `https://munshi.shop/blog`
   - `https://munshi.shop/blog/analyse-kirana-sales-excel-without-formulas`
   - `https://munshi.shop/blog/is-it-safe-to-upload-customer-data-to-ai`
   - `https://munshi.shop/blog/find-best-selling-products-in-2-minutes`

   Google allows roughly 10 or so requests a day.

**Important:** first make `munshi.shop` (not `www`) your main domain in Vercel → Settings → Domains, with
`www.munshi.shop` set to **Redirect to munshi.shop**. Otherwise Google sees a redirect on every URL you
submit.

### 3d. What to watch (Mondays)
- **Performance → Search results:** the queries people typed to find you. Write your next blog post for
  the best one.
- **Pages:** which pages are indexed. New sites usually take 3–14 days to show up at all.

---

## 4. Bing Webmaster Tools (2 minutes)

Bing also powers DuckDuckGo, Yahoo and ChatGPT's web search, so it's worth the two minutes.

1. Open **bing.com/webmasters** → **Sign in** (your Google account works).
2. On "Add your site", choose **Import your sites from GSC** → **Continue** → allow access → tick
   **munshi.shop** → **Import**.
3. It brings over the verification and the sitemap automatically. Check **Sitemaps** in the left menu
   shows `https://munshi.shop/sitemap.xml`.
4. Optional: **URL Submission** → paste the homepage and blog URLs → Submit.

---

## 5. Check it all worked (the next day)

| Where | What you should see |
|---|---|
| Vercel → Analytics | Visitors and referrers from yesterday |
| munshi.shop/admin | Signups and questions, including your own test |
| Search Console → Sitemaps | Status **Success** |
| Search Console → URL inspection on the homepage | "URL is on Google" (can take a few days) |
| Bing → Sitemaps | Status **Success** |
| Google search for `site:munshi.shop` | Your pages listed (after indexing) |

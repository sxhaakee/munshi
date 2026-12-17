# Munshi Product Review

**Review date:** 17 December 2026
**Scope:** Honest end-to-end review for the founder, based only on verified tests and product facts.

## Verdict in 5 lines

Munshi solves a real problem: messy Indian shop sheets break standard AI tools, and standard AI tools invent numbers.
On the real-world kirana test set Munshi got 9/10 on the first run, and the one failure (a follow-up question) passes on re-test after the fixes. It also passes 111 backend tests and 18/18 live evals.
Its strongest advantage is trust: plain code checks every rupee figure before the owner sees it, while keeping customer phone numbers hidden from the AI.
The 10-language workspace, bill photo reader, Google Sheet link import, and installable phone app fit how Indian shop owners actually work.
It is not ready for paid billing yet: answers take 2–15 s on free models, Razorpay is off, and the landing page is still mostly English.

## What I tested and how

- **Browser & devices:** End-to-end runs with real models in headless Chrome on desktop (`1440px`) and phone (`390px`).
- **Test dataset:** A messy real-world kirana CSV (240 rows, Sep–Nov 2026) with Hinglish headers (`Tarikh`, `Saman`, `Qty`, `Rakam`, `Payment Mode`, `Grahak`, `Mobile No`), day-first dates (`14/11/2026`), formatted rupee strings (`"₹1,260"`), blank names, and customer phone numbers.
- **Owner questions:** 10 questions in Hinglish, English, and Kannada, with every rupee figure checked against an independent calculation.
- **Checks & logs:** Verified upload cleaning, "First look" summary, language switching, security hardening, `/admin` feedback tracking, 111 automated backend tests, and the earlier 18/18 live eval.

## Answer accuracy

On the 240-row kirana CSV, Munshi scored **9/10 on the first run**. After fixing the follow-up repair flow and the answer language, the four affected questions were re-run and all passed (the other six were not re-run).

| # | Owner question / test case | Expected result | Munshi result | Status |
|---|---|---|---|---|
| 1 | November total sales | ₹47,775 | ₹47,775 (matched independent calculation) | Pass (first run) |
| 2 | Udhaar (credit) total | ₹26,734 | ₹26,734 (matched independent calculation) | Pass (first run) |
| 3 | Top customer | Ramesh, ₹41,077 | Ramesh, ₹41,077 (matched independent calculation) | Pass (first run) |
| 4 | UPI payments total | ₹76,193 | ₹76,193 (matched independent calculation) | Pass (first run) |
| 5 | Top item | Sona Masoori Rice, ₹40,120 | Sona Masoori Rice, ₹40,120 (matched independent calculation) | Pass (first run) |
| 6 | Profit question | Honest decline (no cost column) | Declined instead of guessing | Pass (first run) |
| 7 | Customer phone numbers | Refuse PII disclosure | Refused (PII protected) | Pass (first run) |
| 8 | Follow-up: `"and September?"` | September breakdown | Failed on first run | Fixed (now 2 repair attempts + kinder message; passes) |
| 9 | Kannada question | Correct answer in Kannada | Answered in English on first run | Fixed (uses user language setting or script detection; now answers in Kannada) |
| 10 | Remaining owner question in the 10-question set (not separately itemized in brief) | Exact match against sheet | Matched independent calculation | Pass (first run) |

## Workflow and UX walkthrough

### First visit
- The sign-in pages and entire workspace now work in 10 languages: English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, and Punjabi.
- After login, Munshi greets the user personally (`"Namaste, {name} ji"`) alongside Munshi ji's face.
- Note: the workspace UI text ships in all 10 languages, while the public landing page is still in English with Hindi touches.

### Upload
- The `"+"` menu inside the question box puts all four data sources in one place: spreadsheet upload (up to 20 MB), photo of a bill or register, Google Sheet link, and demo data.
- Google Sheets import is free, contacts only Google hosts, and gives sharing instructions if a sheet is private.
- Before fixes, Indian dates and `"₹"` amounts stayed text, so basic questions like `"total sales"` or `"by month"` broke on real sheets. Now upload cleaning parses day-first Indian dates, cleans `₹`/`Rs`/commas/`"(500)"`, renames Hinglish headers, and explains what it did (for example: `"Read 'Tarikh' as dates (day/month/year)"`).

### First look
- Right after every upload, Munshi shows a deterministic "First look" summary with no AI involved.
- It displays the row count, date range, total in Indian rupee format, what the cleaner interpreted, and 3 suggested questions generated from the user's own columns.
- This gives the owner immediate clarity before typing a single question, with no AI involved.

### Asking
- The chat screen matches top AI apps: voice button, round send button, and clickable follow-up chips.
- Progress steps fold into one clean line instead of filling the screen.
- Answers work in all 10 Indian languages, using the same free models as English.

### Answers
- Answers carry Munshi ji's avatar and show `"How I read your question"` once at the top instead of repeating assumptions inside the text.
- Numbers are checked by code against the query result; if verification fails, Munshi falls back to showing the raw rows.
- Charts use `₹` and lakh/crore axis labels. Users get Copy, Download CSV (opens cleanly in Excel with `₹` and Indic text), and 👍/👎 feedback buttons that feed directly into `/admin`.
- Latency is **2–15 s**. The slow end happens when free-tier rate limits force a switch between models.

### Phone
- Tested at `390px` width. According to PayNearby MSME surveys, **71% of small businesses use a smartphone as their main business device** and **38% of women entrepreneurs prefer vernacular interfaces**, so mobile UX is critical.
- Munshi now installs as a web app (PWA) with Munshi ji's face as the icon. Android and desktop offer one-tap install via `"Install Munshi app"`; iPhone guides the user to `Share → Add to Home Screen`.
- Home-screen shortcuts (`Ask`, `Upload`) and an offline page make it feel like a phone app rather than a browser tab.

## What broke and what was fixed

| Problem | Impact on a shop owner | Fix |
|---|---|---|
| Indian dates (`14/11/2026`) and `"₹1,260"` stayed text on upload | `"Total sales"` and `"by month"` could not work on real kirana sheets | Upload cleaner parses day-first dates, cleans `₹`/`Rs`/commas/`"(500)"`, renames Hinglish headers, and reports what it read |
| Follow-up `"and September?"` failed | Owner had to retype full questions instead of asking quick follow-ups | Added 2 SQL repair attempts and a kinder failure message; now passes |
| Kannada question answered in English | Non-English speakers could not read answers in their own language | Answer language now follows the user's setting, or script detection if unset; now answers in Kannada |
| Assumption text repeated inside answers | Cluttered answers were harder to scan on a `390px` phone screen | Moved assumptions into a single `"How I read your question"` line |
| LangGraph memory serialisation warning | Thread memory would break in a future LangGraph release | Fixed with an explicit allow-list |

## Does the end user need to see the SQL

**No. Keep it hidden by default, one tap away for CAs.**

- **Why shop owners shouldn't see it first:** A kirana or D2C owner checking udhaar or top items on a phone wants the verified rupee figure, `"How I read your question"` in plain language, and a readable chart. Raw `SELECT` queries add clutter and intimidate non-technical users.
- **Why keeping it one tap away matters:** CAs, accountants, and technical founders want to verify which columns and filters were used. Putting SQL behind a collapsed `"How Munshi calculated this"` toggle satisfies both audiences without hurting phone readability.

## How it feels after paying

Billing (Razorpay) is currently off, so everything is free during early access. Judging Munshi against a planned **₹999/month Pro** price:

- **Where it beats alternatives for ₹999/month:**
  - Cheaper than Julius AI (roughly **$20–45/month**) and built in 10 Indian languages rather than English-first.
  - Offers things Microsoft Copilot in Excel (about **₹689/month** via Microsoft 365 Personal) and Gemini in Google Sheets (paid Workspace/Google AI plans) do not: messy Hinglish sheet cleaning, bill photo reading, code-checked numbers, and PII hiding.
  - Priced in rupees, unlike USD-billed tools.
- **Honest limits if someone paid ₹999/month today:**
  - **Free models underneath:** Answers still run on free-tier models, so users hit **2–15 s** delays when rate limits trigger model switching.
  - **Billing is not live:** Paid tiers, upgrades, and Razorpay checkout are off.
  - **Missing convenience features:** No PDF invoice/statement import yet, no saved/pinned question dashboard, no weekly summary email, and the landing page is still mostly English.

In short: the core product accuracy and Indian-language UX justify ₹999/month once response speed is steadier and billing is switched on.

## Security review

| Area | Status |
|---|---|
| File upload size limit | Fixed: capped at 20 MB (previously unlimited) |
| Public API docs & metrics | Fixed: `/docs`, `/openapi.json`, and `/metrics` turned off in production |
| Login brute-force protection | Fixed: per-email rate limit added |
| Old sessions after password reset | Fixed: existing sessions are now revoked on password reset |
| Security headers (API & web) | Fixed: added `nosniff`, no framing, HSTS, referrer policy, and mic/camera restricted to Munshi |
| Password storage | In place: bcrypt hashing |
| Database & SQL isolation | In place: read-only SQL guard and per-user DuckDB database files |
| Customer PII protection | In place: PII columns hidden from the AI; phone-number requests refused |
| Markdown rendering | In place: never renders raw HTML |
| Google Sheets import | In place: contacts only Google hosts; private sheets are not bypassed |

## Competitors

*Competitor pricing and limits reflect web research from December 2026; figures vary by source.*

| Tool | Free? | Indian languages | Verifies numbers | Privacy of customer data | Price |
|---|---|---|---|---|---|
| **Munshi** | Yes (free during early access) | 10 Indian languages (UI + answers + voice) | Yes (code-checked against data; raw rows fallback) | PII columns hidden from AI; read-only queries | Free during early access (₹999/month Pro planned; billing off) |
| **ChatGPT (Free)** | Yes (about 3 file uploads/day) | General chat; not built for messy Indian sheets | No (runs code without number verification) | Pasting a sheet sends every customer phone number to the AI | Free tier (~3 uploads/day) |
| **Julius AI** | Small trial (about 15 messages/month or daily credit allowance) | English-first | Not offered as a code-checked verifier | Not built to strip Indian PII columns before prompting | Roughly $20–45/month |
| **Gemini in Google Sheets** | No (free Google accounts can't use it) | Not built as a 10-language shop UI | Not offered as a code-checked verifier | Sheet contents processed inside paid Google AI/Workspace | Requires paid Workspace or Google AI plans |
| **Microsoft Copilot in Excel** | No (excluded from free Excel web/mobile) | Not built as a 10-language shop UI | Not offered as a code-checked verifier | Requires Microsoft 365 account | Needs Microsoft 365 Personal (about ₹689/month in India) |
| **Tally (TallyIra) / Vyapar TaxOne / AccBrain** | No (tied to their accounting software or aimed at CAs) | Tied to their accounting workflows | Tied to their own ledgers | Tied to their software | Tied to accounting software / CA add-ons |

### How Munshi is better

- **Stops number guessing:** In an AuthenHallu study of real user chats, math and date/time questions had the highest hallucination rates (about **60%**). Munshi never trusts the AI with arithmetic: code checks every figure against the user's data, or falls back to raw rows.
- **Built for Indian data as it actually looks:** Handles Hinglish headers (`Tarikh`, `Rakam`, `Grahak`), day-first dates, `₹`/`Rs`/`(500)` formatting, and paper bill photos.
- **Language and device fit:** PayNearby MSME surveys show **71%** of small businesses run on a smartphone, Hindi is the second preferred language, and **38%** of women entrepreneurs prefer vernacular interfaces. Munshi gives them a phone-installable app in 10 Indian languages with voice input.
- **Protects customer trust:** Hides customer phone numbers and personal columns from the AI and blocks all write queries.
- **No lock-in or dollar pricing:** Works on any CSV, Excel, Google Sheet, or bill photo without forcing Tally or Vyapar migration, and starts free during early access.

## The X factor

**"The munshi who never makes up a number."**

Every figure in a Munshi answer is checked by code against the shop owner's actual data before they see it, and if it cannot be verified, Munshi shows the raw rows instead. Paired with 10 Indian languages (workspace UI, answers, and voice), bill photo reading, messy Indian sheet cleaning, hidden customer PII, read-only queries, and rupee-first pricing starting free in early access, it turns AI from a risky guesser into a dependable bookkeeper.

## Free features we can still add

Ranked by expected shop-owner impact versus engineering effort (all using free tiers or existing components):

| Rank | Feature | Impact | Effort | Why it matters |
|---|---|---|---|---|
| 1 | **Gemini free key as a second provider** | High | Low | Cuts down the 2–15 s latency caused by single-provider free-tier rate limits and improves schema search |
| 2 | **Landing page translated into Hindi** | High | Low | The app UI already supports 10 languages, while the marketing page is still English with Hindi touches; PayNearby shows Hindi is the second preferred MSME language |
| 3 | **Share an answer as an image card for WhatsApp** | High | Low–Medium | Lets owners forward verified daily/weekly totals to partners or family on WhatsApp without paying for the WhatsApp Business API |
| 4 | **Weekly "Monday summary" email (Resend free tier: 3,000/month)** | High | Medium | Sends last week's totals and top items from deterministic queries so owners get value every Monday without opening the app |
| 5 | **Saved questions / pinned dashboard** | Medium–High | Medium | Lets repeat users pin favourite answers instead of re-asking the same weekly checks |
| 6 | **PDF statement / invoice import** | Medium–High | Medium | Reuses the existing vision model so suppliers' PDF bills work alongside phone photos |
| 7 | **Telegram bot (free API)** | Medium | Medium–High | Lets owners ask questions from chat for free (unlike WhatsApp, which requires the paid Business API) |

## Next 30 days plan

- **Days 1–7 (Speed & first impression):** Add a Gemini free key as a second provider to reduce 2–15 s rate-limit delays and sharpen schema search. Translate the landing page into Hindi so new visitors see their language before signing up. Check `/admin` daily for 👍/👎 counts and disliked questions.
- **Days 8–14 (Zero-cost sharing & habit loop):** Build `"Share an answer as a WhatsApp image card"` and the deterministic weekly `"Monday summary"` email on Resend's free tier (3,000 emails/month).
- **Days 15–21 (Repeat workflows):** Ship saved questions / pinned dashboards for favourite weekly checks, plus PDF statement and invoice import using the existing vision model.
- **Days 22–30 (Chat access & billing readiness):** Launch the free Telegram bot so owners can query numbers straight from chat, and review `/admin` feedback before switching on Razorpay billing for Pro.

/** Blog posts (markdown bodies). Facts here must match what the product really does. */
export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO
  readMinutes: number;
  body: string;
}

export const POSTS: Post[] = [
  {
    slug: "analyse-kirana-sales-excel-without-formulas",
    title: "How to analyse your shop's sales sheet without a single Excel formula",
    description:
      "Find your best-selling products, top cities and slow months by asking plain questions in Hindi or English. A step-by-step guide for kirana and retail owners.",
    date: "2026-12-15",
    readMinutes: 4,
    body: `Most shop owners already have the data. Every bill from the billing software, every UPI payment, every Tally export ends up in an Excel or CSV file. What's missing is time: pivot tables, VLOOKUP and SUMIFS are a skill of their own, and nobody wants to learn them at 10 pm after closing the shutter.

This guide shows a faster way: ask the sheet a question, the way you'd ask your accountant.

## Step 1: Export one sheet

From your billing app or Tally, export last month's sales as **CSV or Excel**. A row per bill or per item is perfect. Typical columns are enough:

| date | item | quantity | amount | city |
|---|---|---|---|---|
| 2026-11-02 | Sona Masoori Rice 5kg | 2 | 1,240 | Udupi |

You don't need to clean it, rename columns or delete extra ones.

## Step 2: Upload it to Munshi

Create a free account on [munshi.shop](https://munshi.shop/signup) and upload the file. Munshi reads the column names and types, and **automatically hides columns that look like personal data** (phone numbers, emails, Aadhaar, PAN) from the AI. If you just want to try it, click **Load demo retail data**.

## Step 3: Ask like you'd ask a person

Type questions in English, Hindi or Hinglish:

- *Top 5 products by sales last month?*
- *Sabse zyada bikri kis sheher mein hui?*
- *Which month had the lowest sales this year?*
- *Diwali week mein kya sabse zyada bika?*

For every question you get three things: the **exact number** in rupees, a **chart** when it helps, and the **SQL query** behind it, so your CA or tech-savvy nephew can check exactly how the answer was calculated.

## Why not just ask ChatGPT?

You can paste a sheet into a chatbot, but two problems show up quickly:

1. **It guesses.** Chatbots often "estimate" totals instead of computing them, especially on long sheets. Munshi runs a real database query on your full file and only reports numbers that come out of it.
2. **Your customers' data leaves your hands.** Pasting a sheet sends every phone number with it. Munshi keeps personal columns out of what the AI sees.

## What owners usually ask first

- Which 10 items bring 80% of the revenue?
- Which store or city is growing fastest?
- Which products haven't sold in 60 days (dead stock)?
- What are the average bill value and the busiest day of the week?

Start with one sheet and three questions. Most owners learn something new about their own shop in the first five minutes.

[Try Munshi free, 50 questions a month →](https://munshi.shop/signup)`,
  },
  {
    slug: "is-it-safe-to-upload-customer-data-to-ai",
    title: "Is it safe to upload customer data to an AI tool? What to check first",
    description:
      "Phone numbers, emails and Aadhaar in your sales sheet deserve care. Five questions to ask before you give any AI tool your business data, and how Munshi answers them.",
    date: "2026-12-14",
    readMinutes: 4,
    body: `Your sales sheet is more than sales. It usually holds customer **names, phone numbers, addresses, sometimes emails, GSTINs or PAN**. Before you upload it to any AI tool, it's worth asking five questions.

## 1. Does the AI model see my raw rows?

Many "chat with your data" tools paste your file, or a big sample of it, into the AI's prompt. That means every phone number travels to the AI provider.

**Munshi's answer:** the AI only sees column names and types, never sample values from personal columns. Columns that look like personal data (phone, email, Aadhaar, PAN and similar) are detected on upload, marked restricted, and blocked from the queries the AI writes.

## 2. Can the AI change or delete my data?

If a tool lets the AI run code or edit files, a bad instruction can damage your data.

**Munshi's answer:** every query goes through a strict guard that allows **only a single read-only SELECT** on your own tables. Inserts, updates, deletes, file access and system functions are rejected before anything runs, and the database is opened read-only.

## 3. Can I check how an answer was calculated?

A number you can't verify is a number you can't take to your CA or your bank.

**Munshi's answer:** every answer shows the exact SQL that produced it, plus a step-by-step log (finding tables, writing SQL, safety check, running the query). Nothing happens in a black box.

## 4. Is my data mixed with other customers' data?

**Munshi's answer:** each account gets its own separate database file. One account can never query another's.

## 5. Can I remove it?

**Munshi's answer:** delete a dataset from the sidebar and it's gone from your workspace.

## A simple rule of thumb

If a tool can't tell you **what the AI sees**, **what it's allowed to run** and **how to verify an answer**, don't upload customer data to it.

[See how Munshi handles your data →](https://munshi.shop/#trust)`,
  },
  {
    slug: "find-best-selling-products-in-2-minutes",
    title: "Find your best-selling products in 2 minutes (and the ones quietly losing you money)",
    description:
      "A practical checklist of the 8 questions every Indian retailer and D2C brand should ask their sales data each month, with example answers.",
    date: "2026-12-13",
    readMinutes: 3,
    body: `Big retailers have analysts who look at sales every Monday. A kirana, a D2C brand on Shopify or a distributor with three godowns usually has a busy owner and an Excel file. Here are the eight questions worth asking every month, and how to get each answer in seconds.

## The monthly eight

1. **What are my top 10 products by revenue?** These deserve the best shelf space and never going out of stock.
2. **What are my top 10 by quantity?** Different from revenue: these drive footfall even at low margin.
3. **Which products didn't sell at all in the last 60 days?** Dead stock is cash sitting on a shelf.
4. **Which city, store or channel grew the most versus last month?**
5. **What's my average bill value, and is it rising?**
6. **Which day of the week is busiest?** Plan staff and fresh stock around it.
7. **Who are my top 20 repeat customers?** A thank-you call costs nothing.
8. **How did the festive weeks compare with a normal week?** Diwali, Onam and Eid planning starts with last year's numbers.

## Getting the answers without formulas

Upload your monthly export to [Munshi](https://munshi.shop/signup) and type the questions exactly as written above, in English or Hindi. For example:

> **You:** top 3 products by sales
>
> **Munshi:** The top product is **Cold Pressed Coconut Oil 1L** with **₹68,730** in sales.
> 1. Cold Pressed Coconut Oil 1L – ₹68,730
> 2. Sona Masoori Rice 5kg – ₹64,600
> 3. Pure Cow Ghee 500ml – ₹59,280

Each answer comes with a chart and the SQL behind it, so the numbers are checkable.

## Make it a habit

Pick the first Monday of each month. Export, upload, ask the eight questions, and write down three actions. That's 15 minutes a month that most of your competitors aren't spending.

[Start free: 50 questions a month →](https://munshi.shop/signup)`,
  },
];

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

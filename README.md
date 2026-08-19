<div align="center">

# ⚡ Tavyn Newsletter

### High Signal. Zero Noise. The AI Newsletter For Builders.

An automated, AI-powered newsletter engine and neo-brutalist subscription platform for AI founders, researchers, and engineers.

[![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Google Gemini](https://img.shields.io/badge/AI-Google_Gemini_2.5_Flash-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Groq](https://img.shields.io/badge/Fallback-Groq_Llama_3.3_70B-F55036?style=for-the-badge&logo=groq&logoColor=white)](https://groq.com/)
[![Resend](https://img.shields.io/badge/Email-Resend-000000?style=for-the-badge&logo=resend&logoColor=white)](https://resend.com/)

[Live Site](https://news.tavyn.in) • [Tavyn AI](https://tavyn.in) • [API Reference](#-api-reference) • [Getting Started](#-getting-started) • [Deployment](#-deployment--architecture)

---

</div>

## 📌 Overview

**Tavyn Newsletter** is a modern, end-to-end newsletter management platform built to capture, summarize, and deliver high-signal AI developments to thousands of technical readers. 

The platform automates the curation pipeline: capture raw notes or article links on the go via secured webhooks, automatically scrape article content, summarize them into concise developer takeaways using **Google Gemini 2.5 Flash** (with resilient fallback to **Groq Llama 3.3 70B**), and dispatch beautifully formatted batch emails to active subscribers using **Resend**.

---

## ✨ Features

- 🎨 **Neo-Brutalist Aesthetic UI**: Distinctive tactile design featuring chunky borders, bold typography, hard drop shadows, and responsive interactions.
- 🌐 **Automatic Web Scraping**: Ingest any URL; the webhook automatically scrapes page HTML, strips clutter, extracts title and metadata, and prepares clean text for the LLM.
- 🤖 **Multi-LLM Summarization Engine**:
  - **Primary**: Google Gemini 2.5 Flash for high-speed, insightful summaries.
  - **Fallback**: Groq (`llama-3.3-70b-versatile` / `llama-3.1-8b-instant`) ensures zero downtime even during provider rate limits or outages.
- 📥 **Instant Content Ingestion**: Ingest raw text snippets or URLs from Raycast, Apple Shortcuts, Telegram bots, or Chrome extensions via webhook.
- 📬 **Batch Email Dispatch**: Broadcast styled HTML newsletter issues in batches using Resend with subscriber status tracking.
- 🚫 **Unsubscribe & Preference Center**: Built-in 1-click unsubscribe API (`/api/unsubscribe`) and dedicated confirmation UI (`/unsubscribe`) with `List-Unsubscribe` headers for high email deliverability.
- ⏰ **Scheduled Crons**: Automated weekly Friday newsletter dispatch via `vercel.json` cron jobs.
- 🗄️ **Robust MongoDB Architecture**: Connection caching singleton with schemas for subscribers (`Subscriber`) and curated insights (`ContentDump`).
- 🔒 **Secured Admin Endpoints**: Token-authenticated webhook and broadcast routes protected by Bearer authentication (`ADMIN_SECRET` / `CRON_SECRET`).
- ⚡ **Production Ready**: Optimized for Next.js App Router, React 19, TypeScript, and unified serverless deployment on Vercel.

---

## 🏗️ Architecture & Workflow

```
 ┌─────────────────────────────────────────────────────────────┐
 │                      CONTENT INGESTION                      │
 └─────────────────────────────────────────────────────────────┘
  Raw Text / URL
        │
        ▼
 [POST /api/webhooks/incoming]  ──► (Auth: ADMIN_SECRET)
        │
        ├──► 1. Automatic Web Scraper (if URL provided)
        │         └── Extracts article title, meta description, and clean text
        │
        ├──► 2. Google Gemini 2.5 Flash (Summarize technical insight)
        │         │
        │         └──► [Fallback on failure] ──► Groq (Llama 3.3 70B)
        │
        └──► 3. Save to MongoDB (ContentDump: usedInIssue = false)

 ┌─────────────────────────────────────────────────────────────┐
 │                     ISSUE BROADCAST                         │
 └─────────────────────────────────────────────────────────────┘
  Trigger (Vercel Cron / Manual API Call)
        │
        ▼
 [POST/GET /api/admin/send-issue]   ──► (Auth: ADMIN_SECRET / CRON_SECRET)
        │
        ├──► 1. Fetch unused dumps (ContentDump.find({ usedInIssue: false }))
        ├──► 2. Compile responsive HTML newsletter template with personalized unsubscribe links
        ├──► 3. Fetch active subscribers (Subscriber.find({ status: 'active' }))
        ├──► 4. Resend Batch API (`resend.batch.send`) + List-Unsubscribe headers
        └──► 5. Update DB (ContentDump: usedInIssue = true)
```

---

## 📁 Project Structure

```text
tavyn-newsletter/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   └── send-issue/
│   │   │   │       └── route.ts         # Broadcast newsletter (GET/POST for Cron & Admin)
│   │   │   ├── subscribe/
│   │   │   │   └── route.ts             # Public email subscription & re-subscription handler
│   │   │   ├── unsubscribe/
│   │   │   │   └── route.ts             # Unsubscribe API handler
│   │   │   └── webhooks/
│   │   │       └── incoming/
│   │   │           └── route.ts         # Webhook with web scraper & AI summarizer
│   │   ├── unsubscribe/
│   │   │   └── page.tsx                 # Neo-brutalist unsubscribe confirmation page
│   │   ├── favicon.ico                  # Site favicon
│   │   ├── globals.css                  # Neo-brutalist design system & tokens
│   │   ├── layout.tsx                   # Root layout with OpenGraph / Twitter metadata
│   │   ├── page.module.css              # Page-level styles
│   │   └── page.tsx                     # Landing page & subscription form
│   ├── lib/
│   │   ├── mongodb.ts                   # Cached Mongoose client singleton
│   │   └── scraper.ts                   # Web content extraction & HTML sanitization helper
│   └── models/
│       ├── ContentDump.ts               # Mongoose schema for curated content
│       └── Subscriber.ts                # Mongoose schema for newsletter subscribers
├── public/                              # Static public assets
├── .env.example                         # Environment variables template
├── eslint.config.mjs                    # ESLint configuration
├── next.config.ts                       # Next.js configuration
├── package.json                         # Dependencies & scripts
├── tsconfig.json                        # TypeScript configuration
└── vercel.json                          # Vercel configuration & Cron schedule
```

---

## 🔌 API Reference

### 1. Subscribe to Newsletter

*Add a new reader to the mailing list (or re-activate an existing subscriber).*

- **Endpoint:** `POST /api/subscribe`
- **Auth:** None (Public)
- **Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "email": "builder@example.com"
}
```

**Responses:**
- `200 OK`: `{"success": true, "message": "Subscribed successfully"}`
- `400 Bad Request`: `{"error": "Valid email is required"}` or `{"error": "You are already subscribed!"}`
- `500 Internal Server Error`: `{"error": "Internal server error"}`

---

### 2. Unsubscribe

*Unsubscribe a user from future newsletter transmissions.*

- **Endpoint:** `POST /api/unsubscribe` or `GET /api/unsubscribe?email=...`
- **Auth:** None (Public)

**POST Body:**
```json
{
  "email": "builder@example.com"
}
```

**Responses:**
- `200 OK`: `{"success": true, "message": "Unsubscribed successfully"}`
- `GET`: Redirects to `/unsubscribe?email=...&status=done`

---

### 3. Ingest Content & Summarize (Webhook)

*Ingest an article URL or text snippet. Automatically scrapes the URL content, summarizes via Gemini/Groq, and stores for the next newsletter issue.*

- **Endpoint:** `POST /api/webhooks/incoming`
- **Auth:** `Bearer <ADMIN_SECRET>`
- **Headers:** 
  - `Authorization: Bearer <ADMIN_SECRET>`
  - `Content-Type: application/json`

**Request Body:**
```json
{
  "url": "https://arxiv.org/abs/2401.00000",
  "text": "Optional notes or raw excerpt"
}
```

**Sample cURL:**
```bash
curl -X POST https://news.tavyn.in/api/webhooks/incoming \
  -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://github.com/features/actions",
    "text": "Check out the new multi-agent benchmarks"
  }'
```

**Responses:**
- `200 OK`: `{"success": true, "scraped": {"title": "...", "hasContent": true}, "dump": { "_id": "...", "url": "...", "summary": "...", "usedInIssue": false }}`
- `401 Unauthorized`: `{"error": "Unauthorized"}`
- `400 Bad Request`: `{"error": "Text or URL required"}`

---

### 4. Dispatch Newsletter Issue

*Fetch all pending summaries, assemble the email issue with personalized unsubscribe links, send via Resend to all active subscribers, and mark summaries as used.*

- **Endpoint:** `POST /api/admin/send-issue` or `GET /api/admin/send-issue`
- **Auth:** `Bearer <ADMIN_SECRET>` or `Bearer <CRON_SECRET>` or Vercel Cron
- **Headers:**
  - `Authorization: Bearer <ADMIN_SECRET>`

**Sample cURL:**
```bash
curl -X POST https://news.tavyn.in/api/admin/send-issue \
  -H "Authorization: Bearer YOUR_ADMIN_SECRET"
```

**Responses:**
- `200 OK`: `{"success": true, "message": "Successfully dispatched issue to 1420 subscriber(s)"}`
- `200 OK`: `{"message": "No new content to send"}`
- `401 Unauthorized`: `{"error": "Unauthorized"}`

---

## ⚙️ Environment Variables

Create a `.env.local` file in the project root based on [`.env.example`](.env.example):

| Variable | Description | Required | Example |
| :--- | :--- | :---: | :--- |
| `MONGODB_URI` | MongoDB connection string with credentials | **Yes** | `mongodb+srv://user:pass@cluster.mongodb.net/newsletter` |
| `RESEND_API_KEY` | Resend API key for email delivery | **Yes** | `re_123456789abcdef` |
| `GEMINI_API_KEY` | Google Gemini API Key for primary summarization (Gemini 2.5 Flash) | **Yes** | `AIzaSyD...` |
| `GROQ_API_KEY` | Groq API Key for fallback summarization (Llama 3.3 70B) | **Optional** | `gsk_...` |
| `ADMIN_SECRET` | Secret token used in `Authorization: Bearer <SECRET>` | **Yes** | `your-secure-random-secret` |
| `CRON_SECRET` | Secret token used for Vercel Cron verification | **Optional** | `your-vercel-cron-secret` |
| `NEXT_PUBLIC_APP_URL` | Base public URL of your newsletter application | **Optional** | `https://news.tavyn.in` |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `v20.x` or later
- **npm**, **pnpm**, or **yarn**
- **MongoDB Database**: Local instance or [MongoDB Atlas](https://www.mongodb.com/atlas)
- API Keys for **Google AI Studio**, **Groq Cloud**, and **Resend**

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/kr812345/newsletter.git
cd newsletter
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm run start
```

---

## ☁️ Deployment & Architecture

### How Full-Stack Next.js Deploys on Vercel

In Next.js App Router, **both the frontend and the backend reside in the same repository**:
1. **Frontend**: The user interface (`page.tsx`, `unsubscribe/page.tsx`, `globals.css`) is deployed and served instantly across global edge CDNs.
2. **Backend**: Every API route (`src/app/api/*`) is automatically built into **Vercel Serverless Functions**. When an API request or webhook arrives, Vercel spins up a secure, auto-scaling Node.js execution environment that connects directly to MongoDB, Google Gemini, Groq, and Resend.
3. **Crons**: `vercel.json` automatically registers the weekly cron job on Vercel's infrastructure without requiring any external cron servers.

**To Deploy:**
1. Push your repository to GitHub.
2. Import the repo in the [Vercel Dashboard](https://vercel.com/new).
3. Add the environment variables from `.env.local` to **Project Settings → Environment Variables**.
4. Click **Deploy**. Both frontend, backend API routes, and cron jobs go live simultaneously!

---

## 🤖 Automation Ideas

- **Apple Shortcuts / Raycast**: Create a quick action on macOS/iOS that takes the active browser URL and sends a `POST` request to `/api/webhooks/incoming`.
- **Scheduled Cron**: Automated via `vercel.json` (every Friday at 13:00 UTC) to compile and broadcast the weekly issue.
- **Telegram / Discord Bot**: Forward interesting links into a private channel hooked up to the incoming webhook endpoint.

---

## 🎨 Design System

The front-end uses a **Neo-Brutalist** aesthetic defined in [`globals.css`](src/app/globals.css):

- **Palette**:
  - Background: `#F3F1EB` (Aesthetic paper tone with subtle radial overlay grid)
  - Text & Border: `#222222` (High-contrast charcoal)
  - Primary Accent: `#8C9BAB` (Muted slate blue)
  - Secondary Accent: `#D9C5B2` (Pale warm sand)
- **Geometry**: Hard `3px solid #222222` borders with `4px 4px 0px` hard drop shadows and tactile hover offset transitions (`translate(-4px, -4px)`).
- **Typography**: Inter (Weights: 500, 700, 900) with uppercase headers and highlighted title cutouts.

---

## 📄 License & Credits

- Curated and maintained by **[Krishna Yadav](https://tavyn.in)**.
- Built for the **[Tavyn AI](https://tavyn.in)** builder community.
- Open source under the [MIT License](LICENSE).

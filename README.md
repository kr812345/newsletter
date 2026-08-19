<div align="center">

# ⚡ Tavyn Newsletter

### High Signal. Zero Noise. The AI Newsletter For Builders.

An automated, AI-powered newsletter engine and neo-brutalist subscription platform for AI founders, researchers, and engineers.

[![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Google Gemini](https://img.shields.io/badge/AI-Google_Gemini_1.5-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Groq](https://img.shields.io/badge/Fallback-Groq_Llama3-F55036?style=for-the-badge&logo=groq&logoColor=white)](https://groq.com/)
[![Resend](https://img.shields.io/badge/Email-Resend-000000?style=for-the-badge&logo=resend&logoColor=white)](https://resend.com/)

[Live Site](https://news.tavyn.in) • [Tavyn AI](https://tavyn.in) • [API Reference](#-api-reference) • [Getting Started](#-getting-started)

---

</div>

## 📌 Overview

**Tavyn Newsletter** is a modern, end-to-end newsletter management platform built to capture, summarize, and deliver high-signal AI developments to thousands of technical readers. 

The platform automates the curation pipeline: capture raw notes or article links on the go via secured webhooks, automatically summarize them into concise developer takeaways using **Google Gemini 1.5 Flash** (with resilient fallback to **Groq Llama 3**), and dispatch beautifully formatted batch emails to active subscribers using **Resend**.

---

## ✨ Features

- 🎨 **Neo-Brutalist Aesthetic UI**: Distinctive tactile design featuring chunky borders, bold typography, hard drop shadows, and responsive interactions.
- 🤖 **Multi-LLM Summarization Engine**:
  - **Primary**: Google Gemini 1.5 Flash for high-speed, insightful summaries.
  - **Fallback**: Groq (`llama3-8b-8192`) ensures zero downtime even during provider rate limits or outages.
- 📥 **Instant Content Ingestion**: Ingest raw text snippets or URLs from Raycast, Apple Shortcuts, Telegram bots, or Chrome extensions via webhook.
- 📬 **Batch Email Dispatch**: Broadcast styled HTML newsletter issues in batches using Resend with subscriber status tracking.
- 🗄️ **Robust MongoDB Architecture**: Connection caching singleton with schemas for subscribers (`Subscriber`) and curated insights (`ContentDump`).
- 🔒 **Secured Admin Endpoints**: Token-authenticated webhook and broadcast routes protected by Bearer authentication.
- ⚡ **Production Ready**: Optimized for Next.js App Router, React 19, TypeScript, and deployment on Vercel.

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
        ├──► 1. Google Gemini 1.5 Flash (Summarize insight)
        │         │
        │         └──► [Fallback on failure] ──► Groq (Llama-3-8b)
        │
        └──► 2. Save to MongoDB (ContentDump: usedInIssue = false)

 ┌─────────────────────────────────────────────────────────────┐
 │                     ISSUE BROADCAST                         │
 └─────────────────────────────────────────────────────────────┘
  Trigger (Cron / Manual API Call)
        │
        ▼
 [POST /api/admin/send-issue]   ──► (Auth: ADMIN_SECRET)
        │
        ├──► 1. Fetch unused dumps (ContentDump.find({ usedInIssue: false }))
        ├──► 2. Compile responsive HTML newsletter template
        ├──► 3. Fetch active subscribers (Subscriber.find({ status: 'active' }))
        ├──► 4. Resend Batch API (`resend.batch.send`)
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
│   │   │   │       └── route.ts         # Broadcast newsletter to subscribers
│   │   │   ├── subscribe/
│   │   │   │   └── route.ts             # Public email subscription handler
│   │   │   └── webhooks/
│   │   │       └── incoming/
│   │   │           └── route.ts         # Ingestion webhook with AI summarization
│   │   ├── favicon.ico                  # Site favicon
│   │   ├── globals.css                  # Neo-brutalist design system & tokens
│   │   ├── layout.tsx                   # Root layout with OpenGraph / Twitter metadata
│   │   ├── page.module.css              # Page-level styles
│   │   └── page.tsx                     # Landing page & subscription form
│   ├── lib/
│   │   └── mongodb.ts                   # Cached Mongoose client singleton
│   └── models/
│       ├── ContentDump.ts               # Mongoose schema for curated content
│       └── Subscriber.ts                # Mongoose schema for newsletter subscribers
├── public/                              # Static public assets
├── .env.example                         # Environment variables template
├── eslint.config.mjs                    # ESLint configuration
├── next.config.ts                       # Next.js configuration
├── package.json                         # Dependencies & scripts
└── tsconfig.json                        # TypeScript configuration
```

---

## 🔌 API Reference

### 1. Subscribe to Newsletter

*Add a new reader to the mailing list.*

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
- `400 Bad Request`: `{"error": "Email is required"}` or `{"error": "Already subscribed"}`
- `500 Internal Server Error`: `{"error": "Internal server error"}`

---

### 2. Ingest Content & Summarize (Webhook)

*Ingest an article URL or text snippet, summarize via Gemini/Groq, and store for the next newsletter issue.*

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
    "text": "New benchmark shows 40% speedup in multi-agent routing"
  }'
```

**Responses:**
- `200 OK`: `{"success": true, "dump": { "_id": "...", "url": "...", "summary": "...", "usedInIssue": false }}`
- `401 Unauthorized`: `{"error": "Unauthorized"}`
- `400 Bad Request`: `{"error": "Text or URL required"}`

---

### 3. Dispatch Newsletter Issue

*Fetch all pending summaries, assemble the email issue, send via Resend to all active subscribers, and mark summaries as used.*

- **Endpoint:** `POST /api/admin/send-issue`
- **Auth:** `Bearer <ADMIN_SECRET>`
- **Headers:**
  - `Authorization: Bearer <ADMIN_SECRET>`

**Sample cURL:**
```bash
curl -X POST https://news.tavyn.in/api/admin/send-issue \
  -H "Authorization: Bearer YOUR_ADMIN_SECRET"
```

**Responses:**
- `200 OK`: `{"success": true, "message": "Sent to 1420 subscribers"}`
- `400 Bad Request`: `{"error": "No new content to send"}` or `{"error": "No active subscribers"}`
- `401 Unauthorized`: `{"error": "Unauthorized"}`

---

## ⚙️ Environment Variables

Create a `.env.local` file in the project root based on [`.env.example`](.env.example):

| Variable | Description | Required | Example |
| :--- | :--- | :---: | :--- |
| `MONGODB_URI` | MongoDB connection string with credentials | **Yes** | `mongodb+srv://user:pass@cluster.mongodb.net/newsletter` |
| `RESEND_API_KEY` | Resend API key for email delivery | **Yes** | `re_123456789abcdef` |
| `GEMINI_API_KEY` | Google Gemini API Key for primary summarization | **Yes** | `AIzaSyD...` |
| `GROQ_API_KEY` | Groq API Key for fallback summarization (Llama 3) | **Yes** | `gsk_...` |
| `ADMIN_SECRET` | Secret token used in `Authorization: Bearer <SECRET>` | **Yes** | `your-secure-random-secret` |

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

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### 4. Build for Production

```bash
npm run build
npm run start
```

---

## 🤖 Automation Ideas

- **Apple Shortcuts / Raycast**: Create a quick action on macOS/iOS that takes the active browser URL and sends a `POST` request to `/api/webhooks/incoming`.
- **Scheduled Cron (Vercel Cron / GitHub Actions)**: Run `/api/admin/send-issue` every Friday at 9:00 AM UTC to automatically compile and send the weekly edition.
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

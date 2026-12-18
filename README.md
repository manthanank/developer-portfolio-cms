# Developer Portfolio CMS

> Dynamic portfolio, MDX technical blog, and GitHub API dashboard built with Next.js 15, TypeScript, Tailwind CSS, and gray-matter.

**Live Demo:** [https://developer-portfolio-cms-app.netlify.app](https://developer-portfolio-cms-app.netlify.app)

## 🚀 Features

- **Server-Rendered Project Directory**: Features all 12 projects across the portfolio suite (10 full-stack Next.js apps, `gemini-decisions-studio`, and `blogs`) rendered server-side via Next.js App Router with category filters (Full-Stack, AI & Data, Real-Time, SaaS & Enterprise) and architecture disclosure cards.
- **MDX Technical Blog**: Markdown & MDX blogging engine with frontmatter parsing, reading time estimates, syntax highlighting, and SEO tags.
- **Live GitHub Sync**: Server helper and REST API endpoint (`/api/github`, `/api/projects`) fetching live user profile metrics, repositories, stars, and activity with graceful local fallbacks on non-200 or network errors.
- **Contact Inquiry System**: API endpoint (`/api/contact`) with schema validation, honeypot spam protection, per-IP rate limiting, and optional Resend/webhook delivery.
- **Modern Dark UI**: Designed with glassmorphic cards, gradient accents, responsive mobile navigation drawer, and animated terminal preview.
- **Full SEO & Social Suite**: OpenGraph cards, Twitter cards, dynamic `sitemap.xml`, `robots.txt`, and JSON-LD schema markup.

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router, React Server Components)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, PostCSS, Lucide Icons
- **Content Engine**: gray-matter (MDX)
- **API**: Next.js Edge / Node Route Handlers
- **Deployment**: Netlify (`@netlify/plugin-nextjs`)

## 📦 Getting Started

1. Navigate to the project directory:
   ```bash
   cd developer-portfolio-cms
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Configure environment variables in `.env.local`:
   ```bash
   NEXT_PUBLIC_SITE_URL=https://developer-portfolio-cms-app.netlify.app
   NEXT_PUBLIC_GITHUB_USERNAME=manthanank
   GITHUB_TOKEN=your_personal_access_token_if_needed
   RESEND_API_KEY=your_resend_api_key
   CONTACT_TO_EMAIL=manthan.ank46@gmail.com
   CONTACT_WEBHOOK_URL=
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.


# SEOZilla + Next.js Example

A minimal Next.js 15 starter that pulls blog posts from the [SEOZilla](https://www.seozilla.ai) API and renders them with full SEO metadata support.

## About SEOZilla

[SEOZilla](https://www.seozilla.ai) is an AI-powered SEO content writing platform that helps businesses scale their organic search presence. It generates fully optimized, publish-ready articles — complete with meta titles, meta descriptions, structured headings, and keyword targeting — all driven by real search data.

Whether you're looking to automate AI SEO content at scale, build a programmatic blog, or integrate a managed content pipeline directly into your Next.js site, SEOZilla handles the writing while you own the delivery. This example project shows exactly how to do that: pull your SEOZilla articles via the REST API and render them in a fast, SEO-friendly Next.js app with proper Open Graph tags, a dynamic sitemap, and clean URLs out of the box.

## What's included

| File | Purpose |
|---|---|
| `src/lib/seozilla.ts` | API client — `getAllArticles`, `getArticleById`, `getArticleBySlug`, `getFeaturedArticles` |
| `src/lib/markdown-renderer.ts` | Converts SEOZilla markdown (including MDX components) to HTML |
| `src/app/blog/page.tsx` | Blog list page |
| `src/app/blog/[slug]/page.tsx` | Individual post page with full OG/Twitter metadata |

## Quick start

### 1. Clone and install

```bash
git clone https://github.com/DKTK-Tech/seozilla-nextjs-ai-seo-blog-example.git
cd seozilla-nextjs-ai-seo-blog-example
npm install
```

### 2. Add your credentials

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

```
SEOZILLA_API_KEY=your_api_key_here
SEOZILLA_API_BASE_URL=https://www.seozilla.ai/api/rest
SEOZILLA_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_SITE_NAME=My Blog
```

Find your API key and project ID in the SEOZilla dashboard under **Settings → API**.

### 3. Add your image domain

In `next.config.js`, add your CDN or image host to the `images.domains` array so Next.js `<Image>` can render article thumbnails:

```js
images: {
  domains: ['seozillastorage.blob.core.windows.net', 'your-image-host.com'],
},
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000/blog](http://localhost:3000/blog).

## Content rendering

Each article exposes two HTML payloads:

- `post.html` — markdown rendered to HTML via the local `markdown-renderer` (default)
- `post.contentHtml` — raw HTML from the SEOZilla API

The `[slug]` page defaults to `post.html`. Append `?showHtml=true` to a post URL to switch to `post.contentHtml` instead.

## Markdown components supported

The markdown renderer handles SEOZilla's extended MDX syntax:

- `<YouTube videoId="..." />` — responsive YouTube embeds
- `<DataTable headers={[...]} rows={[...]} />` — styled tables
- `<Blockquote author="..." source="...">...</Blockquote>` — styled pull quotes
- Legacy `{{video:youtube:ID}}`, `{{table:base64}}`, `{{blockquote:...:cite=...}}` markers

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `SEOZILLA_API_KEY` | Yes | Bearer token for the SEOZilla REST API |
| `SEOZILLA_API_BASE_URL` | Yes | Base URL (`https://www.seozilla.ai/api/rest`) |
| `SEOZILLA_PROJECT_ID` | Yes | Your SEOZilla project ID |
| `NEXT_PUBLIC_SITE_NAME` | No | Site name shown in the header and as fallback author |
| `NEXT_PUBLIC_SITE_URL` | No | Production domain used for sitemap URLs (no trailing slash) |

## License

MIT

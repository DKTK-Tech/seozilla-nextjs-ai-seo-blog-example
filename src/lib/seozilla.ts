import { renderMarkdownToHtml } from "./markdown-renderer";

// Type for raw API response
interface RawSeozillaArticle {
  id: string;
  title: string;
  slug: string;
  content?: string;
  html?: string;
  contentHtml?: string;
  summary: string;
  topic: string;
  metaDescription: string;
  seoTitle: string;
  keywords?: string[];
  status: string;
  featuredImage?: string | { url: string };
  featuredImg?: string;
  wordCount: number;
  readingTime: number;
  seoScore: number;
  readabilityScore: number;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  cmsStatus?: {
    ghost?: string;
    wordpress?: string;
    webflow?: string;
  };
  cmsUrls?: {
    ghost?: string;
    wordpress?: string;
    webflow?: string;
  };
  author?: {
    name: string;
    profile_image?: string;
    bio?: string;
  };
}

export interface SeozillaArticle {
  id: string;
  title: string;
  slug: string;
  content?: string;
  html?: string;
  contentHtml?: string;
  summary: string;
  topic: string;
  metaDescription: string;
  seoTitle: string;
  keywords?: string[];
  status: string;
  featuredImage?: string;
  wordCount: number;
  readingTime: number;
  seoScore: number;
  readabilityScore: number;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  cmsStatus?: {
    ghost?: string;
    wordpress?: string;
    webflow?: string;
  };
  cmsUrls?: {
    ghost?: string;
    wordpress?: string;
    webflow?: string;
  };
  // Convenience aliases
  feature_image?: string;
  excerpt?: string;
  reading_time?: number;
  created_at?: string;
  updated_at?: string;
  published_at?: string;
  meta_title?: string;
  meta_description?: string;
  og_image?: string;
  og_title?: string;
  og_description?: string;
  twitter_image?: string;
  twitter_title?: string;
  twitter_description?: string;
  author?: {
    name: string;
    profile_image?: string;
    bio?: string;
  };
  tags?: Array<{
    name: string;
    slug: string;
  }>;
}

const API_KEY = process.env.SEOZILLA_API_KEY!;
const API_BASE_URL = process.env.SEOZILLA_API_BASE_URL!;
const PROJECT_ID = process.env.SEOZILLA_PROJECT_ID!;
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "My Blog";

function extractImageUrl(article: RawSeozillaArticle): string {
  if (typeof article.featuredImage === "object" && article.featuredImage?.url) {
    return article.featuredImage.url;
  }
  if (typeof article.featuredImage === "string") {
    return article.featuredImage;
  }
  return article.featuredImg || "";
}

function mapArticle(article: RawSeozillaArticle): SeozillaArticle {
  const imageUrl = extractImageUrl(article);
  return {
    ...article,
    featuredImage: imageUrl,
    feature_image: imageUrl,
    excerpt: article.summary,
    reading_time: article.readingTime,
    created_at: article.createdAt,
    updated_at: article.updatedAt,
    published_at: article.publishedAt,
    meta_title: article.seoTitle,
    meta_description: article.metaDescription,
    og_image: imageUrl,
    og_title: article.seoTitle,
    og_description: article.metaDescription,
    twitter_image: imageUrl,
    twitter_title: article.seoTitle,
    twitter_description: article.metaDescription,
    author: article.author || { name: SITE_NAME },
    tags:
      article.keywords?.map((keyword: string) => ({
        name: keyword,
        slug: keyword.toLowerCase().replace(/\s+/g, "-"),
      })) || [],
  };
}

export async function getAllArticles(): Promise<SeozillaArticle[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/articles?projectId=${PROJECT_ID}&limit=100`,
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("SEOZilla API Error:", {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });
      throw new Error(`Failed to fetch articles: ${response.statusText}`);
    }

    const data = await response.json();
    const articles: RawSeozillaArticle[] = data.data || [];
    return articles.map(mapArticle);
  } catch (error) {
    console.error("Error fetching articles:", error);
    return [];
  }
}

export async function getArticleById(
  id: string
): Promise<SeozillaArticle | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/articles/${id}?projectId=${PROJECT_ID}`,
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch article: ${response.statusText}`);
    }

    const data = await response.json();
    const article: RawSeozillaArticle = data.data || data;
    const imageUrl = extractImageUrl(article);

    const resolvedContent = article.content || article.html || "";
    const resolvedHtml =
      article.contentHtml || renderMarkdownToHtml(resolvedContent);

    return {
      ...mapArticle(article),
      contentHtml: article.contentHtml,
      html: resolvedHtml,
      content: resolvedContent,
      featuredImage: imageUrl,
      feature_image: imageUrl,
    };
  } catch (error) {
    console.error("Error fetching article:", error);
    return null;
  }
}

export async function getArticleBySlug(
  slug: string
): Promise<SeozillaArticle | null> {
  try {
    const articles = await getAllArticles();
    const article = articles.find((a) => a.slug === slug);
    if (!article) return null;
    return await getArticleById(article.id);
  } catch (error) {
    console.error("Error fetching article by slug:", error);
    return null;
  }
}

export async function getFeaturedArticles(count = 5): Promise<SeozillaArticle[]> {
  try {
    const allArticles = await getAllArticles();
    const shuffled = allArticles.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  } catch (error) {
    console.error("Error fetching featured articles:", error);
    return [];
  }
}

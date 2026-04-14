import React from "react";
import Image from "next/image";
import { getArticleBySlug } from "@/lib/seozilla";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export const dynamic = "force-dynamic"; // Always fetch fresh data from the API

interface Tag {
  name: string;
  slug: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getArticleBySlug(slug);

  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post could not be found.",
    };
  }

  return {
    title: post.meta_title || post.title,
    description: post.meta_description || post.excerpt,
    keywords: post.keywords?.join(", ") || "",
    openGraph: {
      title: post.og_title || post.title,
      description: post.og_description || post.meta_description || post.excerpt,
      images: [{ url: post.og_image || post.feature_image || "" }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.twitter_title || post.title,
      description: post.twitter_description || post.meta_description || post.excerpt,
      images: [post.twitter_image || post.feature_image || ""],
    },
  };
}

export default async function BlogPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ showHtml?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const post = await getArticleBySlug(slug);

  if (!post) {
    notFound();
  }

  // ?showHtml=true uses the raw contentHtml from SEOZilla instead of the markdown renderer
  const useContentHtml = resolvedSearchParams?.showHtml === "true" && post.contentHtml;

  return (
    <article className="min-h-screen bg-gray-50">
      {post.feature_image && (
        <div className="relative h-[400px] w-full">
          <Image
            src={post.feature_image}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>

        <div className="flex items-center gap-4 mb-8 text-sm text-gray-500">
          {post.author && (
            <div className="flex items-center gap-2">
              {post.author.profile_image && (
                <Image
                  src={post.author.profile_image}
                  alt={post.author.name}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              )}
              <div>
                <div className="font-medium text-gray-900">{post.author.name}</div>
                <div>
                  {post.published_at &&
                    new Date(post.published_at).toLocaleDateString()}
                  {post.updated_at &&
                    post.published_at &&
                    new Date(post.updated_at).toLocaleDateString() !==
                      new Date(post.published_at).toLocaleDateString() && (
                      <> · Updated {new Date(post.updated_at).toLocaleDateString()}</>
                    )}
                  {post.reading_time && ` · ${post.reading_time} min read`}
                </div>
              </div>
            </div>
          )}
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map((tag: Tag) => (
              <span
                key={tag.slug}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        {useContentHtml ? (
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: post.contentHtml || "" }}
          />
        ) : (
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: post.html || "" }}
          />
        )}
      </div>
    </article>
  );
}

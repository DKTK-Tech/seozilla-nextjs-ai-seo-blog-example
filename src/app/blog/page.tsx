import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getAllArticles } from "@/lib/seozilla";
import type { SeozillaArticle } from "@/lib/seozilla";

export const dynamic = "force-dynamic"; // Always fetch fresh data from the API

export default async function BlogPage() {
  const posts = await getAllArticles();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Blog</h1>

      {posts.length === 0 && (
        <p className="text-gray-500">
          No articles found. Check your SEOZilla credentials in <code>.env.local</code>.
        </p>
      )}

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post: SeozillaArticle) => (
          <Link
            href={`/blog/${post.slug}`}
            key={post.id}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            {post.feature_image && (
              <div className="relative h-48 w-full">
                <Image
                  src={post.feature_image}
                  alt={post.title}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
              <p className="text-gray-600 mb-4 line-clamp-3">{post.excerpt}</p>

              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  {post.author?.profile_image && (
                    <Image
                      src={post.author.profile_image}
                      alt={post.author.name}
                      width={24}
                      height={24}
                      className="rounded-full"
                    />
                  )}
                  {post.author && <span>{post.author.name}</span>}
                </div>
                {post.published_at && (
                  <span>{new Date(post.published_at).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

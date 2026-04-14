import Link from "next/link";
import Image from "next/image";
import { getFeaturedArticles } from "@/lib/seozilla";
import type { SeozillaArticle } from "@/lib/seozilla";

export const dynamic = "force-dynamic"; // Shuffle changes on each request

export default async function Home() {
  const featured = await getFeaturedArticles(3);

  return (
    <div className="max-w-6xl mx-auto px-4 py-20">
      {/* Hero */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-6">
          {process.env.NEXT_PUBLIC_SITE_NAME || "My Blog"}
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Articles fetched live from the SEOZilla API.
        </p>
        <Link
          href="/blog"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Read the Blog
        </Link>
      </div>

      {/* Featured Articles */}
      {featured.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Featured Articles</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {featured.map((post: SeozillaArticle) => (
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
                <div className="p-5">
                  <h3 className="font-semibold text-lg mb-2">{post.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-3">{post.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import Link from "next/link";

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-20 text-center">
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
  );
}

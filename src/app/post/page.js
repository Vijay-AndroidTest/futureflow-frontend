import { client } from "../../sanity/client";
import LoadMoreGrid from "../../components/LoadMoreGrid";

export async function generateMetadata() {
  const config = await client.fetch(`*[_type == "siteSettings"][0]{ siteName, siteTagline }`);

  return {
    title: `The Archive | ${config?.siteName || "FutureFlow AI"}`,
    description: config?.siteTagline || "Explore practical SEO guides and digital marketing strategies.",
    alternates: {
      canonical: "https://futureflowai.in/post",
    },
  };
}

export default async function PostIndex() {
  const data = await client.fetch(`{
    "posts": *[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] | order(publishedAt desc) {
      _id,
      title,
      slug,
      mainImage,
      publishedAt,
      readTime,
      description,
      tags,
      "category": category->{ title, slug },
      "categories": categories[defined(@)]->{ title, slug }
    },
    "home": *[_type == "homepageSettings"][0]{
      featuredPosts[]->{
        _id,
        title,
        slug,
        mainImage,
        publishedAt,
        readTime,
        "category": category->{ title, slug },
        "categories": categories[defined(@)]->{ title, slug }
      }
    }
  }`);

  const posts = data.posts || [];
  const featured = data.home?.featuredPosts || [];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
      <div className="mb-12 md:mb-20">
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black brand-header tracking-tight mb-4 text-[#0B1739]">
          The Archive
        </h1>
        <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl">
          Deep dives into digital marketing, SEO strategies, AI search research, and online growth.
        </p>
      </div>

      {/* Grid of posts with Static HTML + Client-side filtering & Load More */}
      <section>
        <LoadMoreGrid
          initialPosts={posts}
          featuredPosts={featured}
          postsPerPage={30}
          currentPage={1}
          basePath="/post"
        />
      </section>
    </div>
  );
}

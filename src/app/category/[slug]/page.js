import { client } from "../../../sanity/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import LoadMoreGrid from "../../../components/LoadMoreGrid";

export async function generateStaticParams() {
  const categories = await client.fetch(`*[_type == "category" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current }`);
  return (categories || []).filter(cat => cat?.slug).map((cat) => ({
    slug: cat.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await client.fetch(
    `*[_type == "category" && !(_id in path("drafts.**")) && slug.current == $slug && defined(slug.current)][0]{
      title,
      description
    }`,
    { slug }
  );
  if (!data || !data.title) {
    return {
      title: 'Category Not Found',
      robots: {
        index: false,
        follow: false,
      },
    };
  }
  const siteConfig = await client.fetch(`*[_type == "siteSettings"][0]{ siteName }`);
  const baseUrl = "https://futureflowai.in";
  const categoryTitle = data.title;
  const description = data.description?.trim()
    || `Explore practical ${categoryTitle} guides, strategies, tutorials, and actionable insights on ${siteConfig?.siteName || "FutureFlow AI"}.`;

  return {
    title: `${categoryTitle} Guides & Insights`,
    description,
    alternates: {
      canonical: `${baseUrl}/category/${slug}`,
    },
    openGraph: {
      title: `${categoryTitle} | ${siteConfig?.siteName || "FutureFlow AI"}`,
      description,
      url: `${baseUrl}/category/${slug}`,
      type: 'website',
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const data = await client.fetch(
    `*[_type == "category" && !(_id in path("drafts.**")) && slug.current == $slug && defined(slug.current)][0] {
      title,
      description,
      "posts": *[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && references(^._id)] | order(publishedAt desc) {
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
      }
    }`,
    { slug: slug }
  );

  if (!data || !data.title) {
    notFound();
  }

  const fallbackCategory = { title: data.title, slug: { current: slug } };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
      <div className="mb-12 md:mb-20 border-b border-slate-100 pb-12 md:pb-16">
        <span className="text-[#0878F9] text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">
          Category Archive
        </span>
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black brand-header tracking-tight mb-6 text-[#0B1739]">
          {data.title}
        </h1>
        {data.description && (
          <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl">
            {data.description}
          </p>
        )}
      </div>

      {data.posts && data.posts.length > 0 ? (
        <LoadMoreGrid
          initialPosts={data.posts}
          postsPerPage={30}
          currentPage={1}
          basePath={`/category/${slug}`}
          fallbackCategory={fallbackCategory}
        />
      ) : (
        <div className="py-20 text-center">
          <p className="text-slate-400 font-bold uppercase tracking-widest">No articles found in this category.</p>
          <Link href="/" className="mt-8 inline-block bg-[#0878F9] hover:bg-[#0660c8] text-white px-8 py-3 rounded-lg font-black text-[10px] uppercase tracking-widest transition-colors">Back to Home</Link>
        </div>
      )}
    </div>
  );
}

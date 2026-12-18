import { client } from "../../../../../sanity/client";
import { notFound } from "next/navigation";
import LoadMoreGrid from "../../../../../components/LoadMoreGrid";

const POSTS_PER_PAGE = 30;

export async function generateStaticParams() {
  const categories = await client.fetch(
    `*[_type == "category" && !(_id in path("drafts.**")) && defined(slug.current)]{
      "slug": slug.current,
      "postCount": count(*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && references(^._id)])
    }`
  );
  const params = [];
  for (const cat of categories || []) {
    if (!cat?.slug) continue;
    const totalPages = Math.ceil((cat.postCount || 0) / POSTS_PER_PAGE);
    for (let p = 2; p <= totalPages; p++) {
      params.push({ slug: cat.slug, page: String(p) });
    }
  }
  if (params.length === 0) {
    return [{ slug: '_placeholder', page: '1' }];
  }
  return params;
}

export async function generateMetadata({ params }) {
  const { slug, page } = await params;
  const pageNum = Number(page);
  if (!slug || !Number.isInteger(pageNum) || pageNum < 2) {
    return {
      title: 'Page Not Found',
      robots: { index: false, follow: false },
    };
  }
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
      robots: { index: false, follow: false },
    };
  }
  const siteConfig = await client.fetch(`*[_type == "siteSettings"][0]{ siteName }`);
  const baseUrl = "https://futureflowai.in";
  const categoryTitle = data.title;
  const description = data.description?.trim()
    || `Explore practical ${categoryTitle} guides, strategies, tutorials, and actionable insights on ${siteConfig?.siteName || "FutureFlow AI"}.`;

  return {
    title: `${categoryTitle} Guides & Insights — Page ${pageNum}`,
    description,
    alternates: {
      canonical: `${baseUrl}/category/${slug}/page/${pageNum}`,
    },
  };
}

export default async function CategoryPaginatedPage({ params }) {
  const { slug, page } = await params;
  const pageNum = Number(page);

  if (!slug || !Number.isInteger(pageNum) || pageNum < 2) {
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
    { slug }
  );

  if (!data || !data.title) {
    notFound();
  }

  const totalPages = Math.ceil((data.posts?.length || 0) / POSTS_PER_PAGE);
  if (pageNum > totalPages) {
    notFound();
  }

  const fallbackCategory = { title: data.title, slug: { current: slug } };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
      <div className="mb-12 md:mb-20 border-b border-slate-100 pb-12 md:pb-16">
        <span className="text-[#0878F9] text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">
          Category Archive — Page {pageNum}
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

      <LoadMoreGrid
        initialPosts={data.posts || []}
        postsPerPage={POSTS_PER_PAGE}
        currentPage={pageNum}
        basePath={`/category/${slug}`}
        fallbackCategory={fallbackCategory}
      />
    </div>
  );
}

import { client } from "../../../../sanity/client";
import LoadMoreGrid from "../../../../components/LoadMoreGrid";
import { notFound } from "next/navigation";

const POSTS_PER_PAGE = 30;

export async function generateStaticParams() {
  const totalPosts = await client.fetch(
    `count(*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)])`
  );
  const totalPages = Math.ceil((totalPosts || 0) / POSTS_PER_PAGE);
  const params = [];
  for (let p = 2; p <= totalPages; p++) {
    params.push({ page: String(p) });
  }
  return params;
}

export async function generateMetadata({ params }) {
  const { page } = await params;
  const pageNum = Number(page);
  const config = await client.fetch(`*[_type == "siteSettings"][0]{ siteName, siteTagline }`);

  return {
    title: `The Archive — Page ${pageNum} | ${config?.siteName || "FutureFlow AI"}`,
    description: config?.siteTagline || "Explore practical SEO guides and digital marketing strategies.",
    alternates: {
      canonical: `https://futureflowai.in/post/page/${pageNum}`,
    },
  };
}

export default async function PostArchivePaginatedPage({ params }) {
  const { page } = await params;
  const pageNum = Number(page);

  if (!Number.isInteger(pageNum) || pageNum < 2) {
    notFound();
  }

  const posts = await client.fetch(
    `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] | order(publishedAt desc) {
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
    }`
  );

  const totalPages = Math.ceil((posts?.length || 0) / POSTS_PER_PAGE);
  if (pageNum > totalPages) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
      <div className="mb-12 md:mb-20">
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black brand-header tracking-tight mb-4 text-[#0B1739]">
          The Archive — Page {pageNum}
        </h1>
        <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl">
          Deep dives into digital marketing, SEO strategies, AI search research, and online growth.
        </p>
      </div>

      <section>
        <LoadMoreGrid
          initialPosts={posts || []}
          postsPerPage={POSTS_PER_PAGE}
          currentPage={pageNum}
          basePath="/post"
        />
      </section>
    </div>
  );
}

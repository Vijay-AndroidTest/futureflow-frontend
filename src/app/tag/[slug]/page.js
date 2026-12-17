import { client } from "../../../sanity/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import LoadMoreGrid from "../../../components/LoadMoreGrid";

function slugifyTag(tag) {
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export async function generateStaticParams() {
  const posts = await client.fetch(`*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && defined(tags)]{ "tags": tags }`);
  const tagSlugs = new Set();
  (posts || []).forEach(post => {
    (post.tags || []).forEach((tag) => {
      if (tag && typeof tag === 'string') {
        const slug = slugifyTag(tag);
        if (slug) tagSlugs.add(slug);
      }
    });
  });
  return Array.from(tagSlugs).map(slug => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const rawTag = slug ? slug.replace(/-/g, ' ') : '';
  const siteConfig = await client.fetch(`*[_type == "siteSettings"][0]{ siteName }`);
  const baseUrl = "https://futureflowai.in";

  return {
    title: `Articles tagged #${rawTag} | ${siteConfig?.siteName || "FutureFlow AI"}`,
    description: `Explore practical digital marketing guides, SEO strategies, and insights tagged with #${rawTag}.`,
    alternates: {
      canonical: `${baseUrl}/tag/${slug}`,
    },
  };
}

export default async function TagPage({ params }) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const allTaggedPosts = await client.fetch(
    `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && defined(tags)] | order(publishedAt desc) {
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

  const posts = (allTaggedPosts || []).filter((post) =>
    (post.tags || []).some((tag) => typeof tag === 'string' && slugifyTag(tag) === slug)
  );
  const matchedLabel =
    posts
      .flatMap((post) => post.tags || [])
      .find((tag) => typeof tag === 'string' && slugifyTag(tag) === slug) || '';

  const displayTag = (matchedLabel || slug.replace(/-/g, ' ')).toUpperCase();

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
      <div className="mb-12 md:mb-20 border-b border-slate-100 pb-12 md:pb-16">
        <div className="flex items-center gap-2 mb-4">
          <Link href="/post" className="text-xs font-bold text-slate-400 hover:text-[#0B1739] uppercase tracking-widest transition-colors">
            Archive
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-[#0878F9] text-[10px] font-black uppercase tracking-[0.4em]">
            Topic Tag
          </span>
        </div>
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black brand-header tracking-tight mb-4 text-[#0B1739]">
          {displayTag}
        </h1>
        <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl">
          Showing {posts.length} article{posts.length === 1 ? '' : 's'} tagged with {displayTag}.
        </p>
      </div>

      {posts.length > 0 ? (
        <LoadMoreGrid initialPosts={posts} postsPerPage={30} />
      ) : (
        <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[3rem]">
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No articles found tagged with #{displayTag}.</p>
          <Link href="/post" className="mt-8 inline-block bg-[#0878F9] hover:bg-[#0660c8] text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-colors">
            Browse All Articles
          </Link>
        </div>
      )}
    </div>
  );
}

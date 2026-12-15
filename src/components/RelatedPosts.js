import Link from "next/link";
import { client } from "../sanity/client";
import { urlFor } from "../sanity/imageBuilder";

const STOP_WORDS = new Set([
  "about", "after", "and", "are", "can", "could", "does", "for", "from",
  "gets", "have", "how", "into", "more", "new", "now", "our", "out",
  "over", "should", "than", "that", "the", "their", "them", "these",
  "this", "turn", "use", "using", "what", "when", "where", "which",
  "who", "why", "will", "with", "you", "your"
]);

let cachedPostsPromise = null;

async function getAllCandidatePosts() {
  const query = `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] | order(publishedAt desc) {
    _id,
    title,
    slug,
    mainImage,
    publishedAt,
    readTime,
    tags,
    "category": category->{ title, slug },
    "categories": categories[defined(@)]->{ title, slug }
  }`;

  if (process.env.NODE_ENV === "production") {
    if (!cachedPostsPromise) {
      cachedPostsPromise = client.fetch(query).catch((err) => {
        cachedPostsPromise = null;
        throw err;
      });
    }
    return cachedPostsPromise;
  }

  return client.fetch(query);
}

function getKeywords(text) {
  if (!text) return new Set();
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w))
  );
}

export default async function RelatedPosts({
  currentSlug = "",
  categorySlugs = [],
  tags = [],
  currentTitle = "",
}) {
  const allPosts = await getAllCandidatePosts();
  if (!allPosts || allPosts.length === 0) return null;

  const cleanCurrentSlug = decodeURIComponent(currentSlug || "").trim();
  const normalizedCurrentTags = new Set(
    (tags || []).map((t) => t?.toLowerCase().trim()).filter(Boolean)
  );
  const normalizedCurrentCats = new Set(
    (categorySlugs || []).map((c) => c?.toLowerCase().trim()).filter(Boolean)
  );
  const currentTitleKeywords = getKeywords(currentTitle);

  const scoredPosts = allPosts
    .filter((post) => {
      const candidateSlug = post?.slug?.current?.trim();
      return candidateSlug && candidateSlug !== cleanCurrentSlug;
    })
    .map((post) => {
      let score = 0;

      const postTags = (post.tags || [])
        .map((t) => t?.toLowerCase().trim())
        .filter(Boolean);
      for (const tag of postTags) {
        if (normalizedCurrentTags.has(tag)) score += 10;
      }

      const postCatSlugs = new Set(
        [
          post.category?.slug?.current,
          ...(post.categories || []).map((c) => c?.slug?.current),
        ]
          .map((s) => s?.toLowerCase().trim())
          .filter(Boolean)
      );
      for (const catSlug of postCatSlugs) {
        if (normalizedCurrentCats.has(catSlug)) score += 6;
      }

      if (currentTitleKeywords.size > 0) {
        const candidateKeywords = getKeywords(post.title);
        for (const kw of candidateKeywords) {
          if (currentTitleKeywords.has(kw)) score += 2;
        }
      }

      return {
        post,
        score,
        publishedTime: new Date(post.publishedAt || 0).getTime(),
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.publishedTime - a.publishedTime;
    })
    .slice(0, 2)
    .map((item) => item.post);

  if (scoredPosts.length === 0) return null;

  return (
    <>
      {scoredPosts.map((post) => {
        const category = post.category || post.categories?.[0];
        const categoryTitle = category?.title || "Digital Marketing";
        const categorySlug = category?.slug?.current || "digital-marketing";

        return (
          <div
            key={post._id}
            className="group flex flex-col bg-white rounded-3xl border border-slate-100 overflow-hidden hover:shadow-xl hover:border-[#0878F9]/30 transition-all"
          >
            <Link href={`/post/${post.slug?.current?.trim()}`} className="aspect-video w-full overflow-hidden bg-slate-100 block">
              {post.mainImage && (
                <img
                  src={urlFor(post.mainImage).width(600).height(338).fit('crop').auto('format').url()}
                  alt={post.mainImage.alt || post.mainImage.caption || post.title || 'Related article thumbnail'}
                  width={600}
                  height={338}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
            </Link>
            <div className="p-6 flex flex-col flex-grow">
              <div className="mb-2">
                <Link href={`/category/${categorySlug}`} className="text-[#0878F9] text-xs font-black uppercase tracking-widest hover:underline inline-block">
                  {categoryTitle}
                </Link>
              </div>
              <Link href={`/post/${post.slug?.current?.trim()}`}>
                <h3 className="text-lg font-black leading-snug text-[#0B1739] group-hover:text-[#0878F9] transition-colors brand-header line-clamp-2">
                  {post.title}
                </h3>
              </Link>
            </div>
          </div>
        );
      })}
    </>
  );
}

import { client } from "../sanity/client";
import { getEffectiveModifiedDate } from "../sanity/postDates";

export const dynamic = "force-static";

function slugifyTag(tag) {
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default async function sitemap() {
  const baseUrl = "https://futureflowai.in";

  // 1. Fetch Posts with effective content modification dates & category/tag relations (exclude drafts)
  const posts = await client.fetch(`*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)]{
    "slug": slug.current,
    publishedAt,
    contentUpdatedAt,
    _updatedAt,
    tags,
    "categorySlug": category->slug.current,
    "categorySlugs": categories[defined(@)]->slug.current
  }`);

  const validPosts = (posts || []).filter(post => post?.slug?.trim());
  let latestSiteMs = 0;
  const categoryLastMod = new Map();
  const tagLastMod = new Map();

  const postUrls = validPosts.map((post) => {
    const effectiveDateStr = getEffectiveModifiedDate(post);
    const effectiveDate = effectiveDateStr ? new Date(effectiveDateStr) : new Date();
    const effectiveMs = effectiveDate.getTime();
    if (!Number.isNaN(effectiveMs) && effectiveMs > latestSiteMs) {
      latestSiteMs = effectiveMs;
    }

    const catSlugs = new Set([post.categorySlug, ...(post.categorySlugs || [])].filter(Boolean));
    catSlugs.forEach((catSlug) => {
      const prev = categoryLastMod.get(catSlug) || 0;
      if (effectiveMs > prev) categoryLastMod.set(catSlug, effectiveMs);
    });

    (post.tags || []).forEach((tag) => {
      if (tag && typeof tag === 'string') {
        const slug = slugifyTag(tag);
        if (slug) {
          const prev = tagLastMod.get(slug) || 0;
          if (effectiveMs > prev) tagLastMod.set(slug, effectiveMs);
        }
      }
    });

    return {
      url: `${baseUrl}/post/${post.slug.trim()}`,
      lastModified: effectiveDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    };
  });

  const latestSiteDate = latestSiteMs > 0 ? new Date(latestSiteMs) : new Date();

  // 2. Fetch Categories (exclude drafts)
  const categories = await client.fetch(`*[_type == "category" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current, _updatedAt }`);
  const categoryUrls = (categories || []).filter(cat => cat?.slug).map((cat) => {
    const postMaxMs = categoryLastMod.get(cat.slug) || 0;
    const catDate = postMaxMs > 0 ? new Date(postMaxMs) : new Date(cat._updatedAt || latestSiteDate);
    return {
      url: `${baseUrl}/category/${cat.slug}`,
      lastModified: catDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    };
  });

  // 3. Tag URLs derived from published posts
  const tagUrls = Array.from(tagLastMod.entries()).map(([slug, maxMs]) => ({
    url: `${baseUrl}/tag/${slug}`,
    lastModified: maxMs > 0 ? new Date(maxMs) : latestSiteDate,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  // 4. Static Pages & CMS Pages (only valid 200 OK routes on futureflowai.in)
  const pages = await client.fetch(`*[_type == "page" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current, _updatedAt }`);
  const cmsPageUrls = (pages || [])
    .filter(p => p?.slug && !p.slug.includes('aura') && !p.slug.includes('safereply'))
    .map((p) => ({
      url: `${baseUrl}/${p.slug}`,
      lastModified: new Date(p._updatedAt || latestSiteDate),
      changeFrequency: 'monthly',
      priority: 0.4,
    }));

  const routes = ["", "/post"].map((route) => ({
    url: route === "" ? `${baseUrl}/` : `${baseUrl}${route}`,
    lastModified: latestSiteDate,
    changeFrequency: 'daily',
    priority: 1.0,
  }));

  return [...routes, ...postUrls, ...categoryUrls, ...tagUrls, ...cmsPageUrls];
}

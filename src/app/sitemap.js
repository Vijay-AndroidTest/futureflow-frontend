import { client } from "../sanity/client";

export const dynamic = "force-static";

export default async function sitemap() {
  const baseUrl = "https://futureflowai.in";

  // 1. Fetch Posts (exclude drafts)
  const posts = await client.fetch(`*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current, _updatedAt }`);
  const postUrls = (posts || []).filter(post => post?.slug?.trim()).map((post) => ({
    url: `${baseUrl}/post/${post.slug.trim()}`,
    lastModified: new Date(post._updatedAt || new Date()),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // 2. Fetch Categories (exclude drafts)
  const categories = await client.fetch(`*[_type == "category" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current, _updatedAt }`);
  const categoryUrls = (categories || []).filter(cat => cat?.slug).map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(cat._updatedAt || new Date()),
    changeFrequency: 'monthly',
    priority: 0.5,
  }));

  // 3. Fetch Dynamic Tag Slugs (exclude drafts)
  const taggedPosts = await client.fetch(`*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && defined(tags)]{ "tags": tags, _updatedAt }`);
  const tagSlugs = new Set();
  (taggedPosts || []).forEach(post => {
    (post.tags || []).forEach((tag) => {
      if (tag && typeof tag === 'string') {
        const slug = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (slug) tagSlugs.add(slug);
      }
    });
  });

  const tagUrls = Array.from(tagSlugs).map((slug) => ({
    url: `${baseUrl}/tag/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  // 4. Static Pages & CMS Pages (only valid 200 OK routes on futureflowai.in)
  const pages = await client.fetch(`*[_type == "page" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current, _updatedAt }`);
  const cmsPageUrls = (pages || [])
    .filter(p => p?.slug && !p.slug.includes('aura') && !p.slug.includes('safereply'))
    .map((p) => ({
      url: `${baseUrl}/${p.slug}`,
      lastModified: new Date(p._updatedAt || new Date()),
      changeFrequency: 'monthly',
      priority: 0.4,
    }));

  const routes = ["", "/post"].map((route) => ({
    url: route === "" ? `${baseUrl}/` : `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 1.0,
  }));

  return [...routes, ...postUrls, ...categoryUrls, ...tagUrls, ...cmsPageUrls];
}

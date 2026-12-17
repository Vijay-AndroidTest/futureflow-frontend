// Genuine significant content modification dates (used until Sanity's optional editorial
// `contentUpdatedAt` field is populated on rewritten posts). Bulk CMS maintenance edits
// (e.g., Dec 15 category/link cleanup) are intentionally excluded so dateModified and sitemap
// lastmod reflect real editorial updates rather than routine maintenance.
const VERIFIED_CONTENT_UPDATES = {
  "5-best-free-ai-video-generators-for-youtube-shorts-2025-review": "2026-12-17T03:07:35Z",
  "10-ai-chrome-extensions-that-will-save-you-100-hours-in-2026": "2026-12-17T02:54:17Z",
  "20-copy-paste-chatgpt-prompts-that-will-save-you-hours-this-week": "2026-12-17T02:42:53Z",
  "ai-automation-workflows-anyone-can-set-up-no-coding-required": "2026-12-16T16:25:24Z",
  "10-best-ai-tools-for-graphic-designers-in-2025-logos-posters-and-mockups": "2026-12-16T15:51:55Z",
  "7-free-ai-tools-every-content-creator-needs-in-2025": "2026-12-16T15:40:22Z",
  "5-best-ai-writing-tools-to-write-10x-faster-in-2025": "2026-12-16T14:20:46Z",
  "7-best-ai-seo-tools-to-rank-1-on-google-in-2025-free-and-paid": "2026-12-16T14:06:44Z",
};

export function getEffectiveModifiedDate(post) {
  const cleanSlug =
    typeof post?.slug === "string"
      ? post.slug.trim()
      : post?.slug?.current?.trim() || "";

  return (
    post?.contentUpdatedAt ||
    (cleanSlug ? VERIFIED_CONTENT_UPDATES[cleanSlug] : null) ||
    post?.publishedAt ||
    post?._updatedAt ||
    null
  );
}

export function hasSignificantContentUpdate(post) {
  if (!post?.publishedAt) return false;
  const modified = getEffectiveModifiedDate(post);
  if (!modified) return false;

  const publishedMs = new Date(post.publishedAt).getTime();
  const modifiedMs = new Date(modified).getTime();
  if (Number.isNaN(publishedMs) || Number.isNaN(modifiedMs)) return false;

  return modifiedMs - publishedMs > 24 * 60 * 60 * 1000;
}

import { client } from "../../../sanity/client";
import { redirect } from 'next/navigation';

export async function generateStaticParams() {
  const posts = await client.fetch(`*[_type == "post" && defined(slug.current)]{ "slug": slug.current }`);
  const slugs = new Set((posts || []).map(p => p?.slug?.trim()).filter(Boolean));
  return Array.from(slugs).map((slug) => ({ slug }));
}

export default async function LegacyArticleRedirect({ params }) {
  const { slug } = await params;
  if (slug) {
    let clean = slug;
    try { clean = decodeURIComponent(slug).trim(); } catch {}
    redirect(`/post/${clean}`);
  }
  redirect('/post');
}

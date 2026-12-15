import { client } from "../../../../sanity/client";
import Link from "next/link";

const LEGACY_CATEGORY_MAP = {
  'ai-seo': 'ai-marketing',
  'content-marketing': 'digital-marketing',
};

function resolveCategorySlug(slug) {
  let clean = slug || '';
  try { clean = decodeURIComponent(clean).trim(); } catch {}
  return LEGACY_CATEGORY_MAP[clean] || clean;
}

export async function generateStaticParams() {
  const categories = await client.fetch(`*[_type == "category" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current }`);
  const slugs = new Set((categories || []).map(c => c?.slug).filter(Boolean));
  Object.keys(LEGACY_CATEGORY_MAP).forEach((s) => slugs.add(s));
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const resolved = resolveCategorySlug(slug);
  const targetUrl = resolved ? `https://futureflowai.in/category/${resolved}` : `https://futureflowai.in/post`;

  return {
    title: resolved ? `Redirecting to ${resolved.replace(/-/g, ' ')}` : 'Redirecting',
    description: resolved ? `Moved permanently to ${targetUrl}.` : 'Moved permanently to FutureFlow AI archive.',
    robots: {
      index: false,
      follow: true,
    },
    alternates: {
      canonical: targetUrl,
    },
  };
}

export default async function LegacyCategoryRedirect({ params }) {
  const { slug } = await params;
  const resolved = resolveCategorySlug(slug);
  const targetPath = resolved ? `/category/${resolved}` : '/post';

  return (
    <main className="min-h-[50vh] flex flex-col items-center justify-center px-6 text-center">
      <meta httpEquiv="refresh" content={`0;url=${targetPath}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.location.replace(${JSON.stringify(targetPath)});`,
        }}
      />
      <p className="text-sm font-bold text-slate-600 mb-3">Redirecting to the updated category archive...</p>
      <Link href={targetPath} className="text-xs font-black uppercase tracking-widest text-[#0878F9] hover:underline">
        Continue to Category →
      </Link>
    </main>
  );
}

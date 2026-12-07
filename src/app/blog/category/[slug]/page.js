import { client } from "../../../../sanity/client";
import Link from "next/link";

export async function generateStaticParams() {
  const categories = await client.fetch(`*[_type == "category" && defined(slug.current)]{ "slug": slug.current }`);
  return (categories || []).filter(c => c?.slug).map((cat) => ({
    slug: cat.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  let clean = slug || '';
  try { clean = decodeURIComponent(clean).trim(); } catch {}
  const targetUrl = clean ? `https://futureflowai.in/category/${clean}` : `https://futureflowai.in/post`;

  return {
    title: clean ? `Redirecting to ${clean.replace(/-/g, ' ')}` : 'Redirecting',
    description: clean ? `Moved permanently to ${targetUrl}.` : 'Moved permanently to FutureFlow AI archive.',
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
  let clean = slug || '';
  try { clean = decodeURIComponent(clean).trim(); } catch {}
  const targetPath = clean ? `/category/${clean}` : '/post';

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

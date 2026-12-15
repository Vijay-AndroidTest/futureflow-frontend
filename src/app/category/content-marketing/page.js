import Link from "next/link";

const TARGET_PATH = "/category/digital-marketing";
const TARGET_URL = "https://futureflowai.in/category/digital-marketing";

export const metadata = {
  title: "Redirecting to Digital Marketing",
  description: `Moved permanently to ${TARGET_URL}.`,
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: TARGET_URL,
  },
};

export default function LegacyContentMarketingCategoryRedirect() {
  return (
    <main className="min-h-[50vh] flex flex-col items-center justify-center px-6 text-center">
      <meta httpEquiv="refresh" content={`0;url=${TARGET_PATH}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.location.replace(${JSON.stringify(TARGET_PATH)});`,
        }}
      />
      <p className="text-sm font-bold text-slate-600 mb-3">
        This category has moved permanently to Digital Marketing.
      </p>
      <Link
        href={TARGET_PATH}
        className="text-xs font-black uppercase tracking-widest text-[#0878F9] hover:underline"
      >
        Continue to Digital Marketing →
      </Link>
    </main>
  );
}

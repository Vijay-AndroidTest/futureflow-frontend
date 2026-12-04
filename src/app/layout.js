import "./globals.css";
import Link from "next/link";
import Script from "next/script";
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from 'next/font/google';
import { client } from "../sanity/client";
import { urlFor } from "../sanity/imageBuilder";
import MobileMenu from "../components/MobileMenu";
import SearchBar from "../components/SearchBar";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-header',
  display: 'swap',
});

export async function generateMetadata() {
  const config = await client.fetch(`*[_type == "siteSettings"][0]{ defaultSeoTitle, defaultSeoDescription, favicon, ogImage, siteName, "faviconUrl": favicon.asset->url, "ogImageUrl": ogImage.asset->url }`);
  const baseUrl = "https://futureflowai.in";

  const title = config?.defaultSeoTitle || "SEO & Digital Marketing Strategies | FutureFlow AI";
  const description = config?.defaultSeoDescription || "Practical SEO guides and digital marketing strategies covering content, social media, paid advertising, analytics, and website growth.";
  const faviconUrl = config?.faviconUrl || (config?.favicon ? urlFor(config.favicon).url() : "/favicon.ico");
  const ogImageUrl = config?.ogImage
    ? urlFor(config.ogImage).width(1200).height(630).fit('crop').auto('format').url()
    : (config?.ogImageUrl || null);

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: title,
      template: `%s | ${config?.siteName || "FutureFlow AI"}`
    },
    description: description,
    alternates: {
      canonical: "https://futureflowai.in/",
    },
    openGraph: {
      title: title,
      description: description,
      url: "https://futureflowai.in/",
      siteName: config?.siteName || "FutureFlow AI",
      locale: 'en_US',
      type: 'website',
      ...(ogImageUrl ? {
        images: [{
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: config?.siteName || "FutureFlow AI",
        }]
      } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: title,
      description: description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
    icons: {
      icon: [
        {
          url: faviconUrl,
          type: "image/png",
          sizes: "any",
        },
      ],
      shortcut: [
        {
          url: faviconUrl,
          type: "image/png",
        },
      ],
      apple: faviconUrl,
    },
  };
}

export default async function RootLayout({ children }) {
  // Fetch Singletons and Categories
  const categories = await client.fetch(`*[_type == "category" && defined(slug.current) && defined(title)] | order(title asc) { title, slug }`);
  const nav = await client.fetch(`*[_type == "navigationSettings"][0]`, {}, { next: { revalidate: 60 } });
  const config = await client.fetch(`*[_type == "siteSettings"][0]{
    siteName,
    siteTagline,
    "logoUrl": logo.asset->url,
    "logoDarkUrl": logoDark.asset->url,
    "faviconUrl": favicon.asset->url,
    logo,
    favicon,
    showAnnouncement,
    announcementBar,
    footerTagline,
    footerLinks,
    footerCopyright,
    googleAnalyticsId,
    adsensePublisherId
  }`, {}, { next: { revalidate: 60 } });

  const faviconUrl = config?.faviconUrl || (config?.favicon ? urlFor(config.favicon).width(32).height(32).auto('format').url() : "/favicon.ico");
  const logoUrl = config?.logoDarkUrl || config?.logoUrl || (config?.logo ? urlFor(config.logo).url() : "https://futureflowai.in/favicon.ico");

  const rootSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://futureflowai.in/#website",
        "url": "https://futureflowai.in/",
        "name": config?.siteName || "FutureFlow AI",
        "description": config?.siteTagline || "SEO, Digital Marketing Insights, Strategies and Tools",
        "publisher": {
          "@id": "https://futureflowai.in/#organization"
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": "https://futureflowai.in/post?search={search_term_string}"
          },
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "@id": "https://futureflowai.in/#organization",
        "name": config?.siteName || "FutureFlow AI",
        "url": "https://futureflowai.in/",
        "logo": {
          "@type": "ImageObject",
          "@id": "https://futureflowai.in/#logo",
          "url": logoUrl,
          "contentUrl": logoUrl,
          "caption": config?.siteName || "FutureFlow AI"
        },
        "sameAs": [
          "https://twitter.com/futureflowai",
          "https://www.linkedin.com/company/futureflowai"
        ]
      }
    ]
  };

  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${bricolageGrotesque.variable}`}>
      <head>
        <link rel="icon" href={faviconUrl} type="image/png" sizes="any" />
        <link rel="shortcut icon" href={faviconUrl} type="image/png" />
        <link rel="apple-touch-icon" href={faviconUrl} />

        {/* DNS Preconnect for Sanity Image CDN */}
        <link rel="preconnect" href="https://cdn.sanity.io" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(rootSchema) }}
        />

        {/* AdSense loaded safely if publisher ID is explicitly set */}
        {config?.adsensePublisherId && (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.adsensePublisherId}`}
            strategy="lazyOnload"
            crossOrigin="anonymous"
          />
        )}

        {/* Deferred Non-Blocking Google Analytics */}
        {config?.googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${config.googleAnalyticsId}`}
              strategy="lazyOnload"
            />
            <Script
              id="google-analytics"
              strategy="lazyOnload"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${config.googleAnalyticsId}');
                `,
              }}
            />
          </>
        )}
      </head>
      <body className="min-h-screen">
        {/* Announcement Bar */}
        {nav?.showAnnouncement && (
          <div className="bg-[#0878F9] text-white py-2 text-center text-[10px] font-black uppercase tracking-[0.2em]">
            {nav.announcementBar}
          </div>
        )}

        {/* Main Navigation */}
        <nav className="sticky top-0 z-50 bg-white border-b border-slate-100 h-20 flex items-center">
          <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              {config?.logoUrl || config?.logo ? (
                <img src={config?.logoUrl || urlFor(config.logo).height(40).url()} alt={config?.siteName || "Logo"} width={160} height={40} className="h-10 w-auto object-contain" />
              ) : (
                <span className="text-lg font-black tracking-tighter text-slate-900 uppercase italic">
                  {config?.siteName?.toUpperCase().replace(/\bAI\b/g, '').trim() || "FUTUREFLOW"} <span className="text-[#0878F9]">AI</span>
                </span>
              )}
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-10">
              {nav?.navItems?.map((item, idx) => (
                <div key={idx} className="relative group/menu">
                  <Link href={item.link || "#"} className="text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-[0.2em] transition-all flex items-center gap-1">
                    {item.label}
                    {item.dropdown && item.dropdown.length > 0 && (
                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                    )}
                  </Link>

                  {/* Dropdown Menu */}
                  {item.dropdown && item.dropdown.length > 0 && (
                    <div className="absolute top-full left-0 pt-4 hidden group-hover/menu:block min-w-[200px] z-50">
                      <div className="bg-white border border-slate-100 shadow-2xl rounded-xl p-4 flex flex-col gap-3">
                        {item.dropdown.map((sub, sIdx) => (
                          <Link key={sIdx} href={sub.link || "#"} className="text-[10px] font-bold text-slate-400 hover:text-[#0878F9] uppercase tracking-widest transition-colors block py-1">
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {nav?.ctaLabel && (
                <Link href={nav.ctaLink || "#"} className="bg-[#0878F9] text-[#ffffff] px-6 py-2.5 rounded-lg text-[10px] font-black hover:bg-[#0660c8] transition-all shadow-lg shadow-blue-500/20 uppercase tracking-[0.2em]">
                  {nav.ctaLabel}
                </Link>
              )}
            </div>

            <div className="flex items-center gap-4">
              <SearchBar />
              {/* Mobile Menu */}
              <MobileMenu nav={nav} categories={categories} />
            </div>
          </div>
        </nav>

        <main>{children}</main>

        {/* Footer */}
        <footer className="bg-[#0B1739] text-white py-16 md:py-32 px-6 mt-16 md:mt-32 relative overflow-hidden">
          {/* Decorative Background Element */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#00C7E8]/10 rounded-full blur-[120px] -mr-48 -mt-48"></div>

          <div className="max-w-7xl mx-auto relative z-10">
             <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 mb-12 md:mb-24">
               {/* Brand Column */}
               <div className="md:col-span-5">
                 <Link href="/" className="inline-block mb-6 md:mb-8">
                    {config?.logoDarkUrl || config?.logoUrl || config?.logo ? (
                      <img src={config?.logoDarkUrl || config?.logoUrl || urlFor(config.logo).height(40).url()} alt={config?.siteName || "Logo"} width={160} height={40} loading="lazy" decoding="async" className="h-10 w-auto object-contain" />
                    ) : (
                      <span className="text-3xl font-black italic-header italic tracking-tighter uppercase block">
                          {config?.siteName?.toUpperCase().replace(/\bAI\b/g, '').trim() || "FUTUREFLOW"} <span className="text-[#0878F9]">AI</span>
                      </span>
                    )}
                 </Link>
                 <p className="text-sm text-slate-400 leading-relaxed max-w-sm font-medium mb-8 md:mb-10">
                   {config?.footerTagline || config?.siteTagline || "Practical SEO insights, digital marketing strategies, AI search research, and real-world experiments to help websites grow visibility, traffic, and conversions."}
                 </p>
               </div>

               {/* Navigation / Topic Library Column */}
               <div className="md:col-span-3 md:col-start-6">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 md:mb-10">
                    {nav?.navItems && nav.navItems.length > 0 ? "Navigation" : "Topic Library"}
                  </h4>
                  <ul className="space-y-4">
                    {nav?.navItems && nav.navItems.length > 0 ? (
                      nav.navItems.flatMap((item, idx) => {
                        const items = [{ key: `nav-${idx}`, label: item.label, link: item.link || "#" }];
                        if (item.dropdown && item.dropdown.length > 0) {
                          item.dropdown.forEach((sub, sIdx) => {
                            items.push({ key: `sub-${idx}-${sIdx}`, label: sub.label, link: sub.link || "#" });
                          });
                        }
                        return items;
                      }).map((linkItem) => (
                        <li key={linkItem.key}>
                          <Link href={linkItem.link} className="text-xs font-bold text-slate-300 hover:text-[#0878F9] transition-colors uppercase tracking-widest">
                              {linkItem.label}
                          </Link>
                        </li>
                      ))
                    ) : (
                      (categories || []).filter(cat => cat?.slug?.current && cat?.title).map((cat, idx) => (
                        <li key={idx}>
                          <Link href={`/category/${cat.slug.current}`} className="text-xs font-bold text-slate-300 hover:text-[#0878F9] transition-colors uppercase tracking-widest">
                              {cat.title}
                          </Link>
                        </li>
                      ))
                    )}
                  </ul>
               </div>

               {/* Navigation Column */}
               <div className="md:col-span-3">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-10">Organization</h4>
                  <ul className="space-y-4">
                    <li>
                      <Link href="https://seo.futureflowai.in/" target="_blank" className="text-xs font-bold text-[#00C7E8] hover:text-[#0878F9] transition-colors uppercase tracking-widest flex items-center gap-2">
                          SEO Audit Tool <span className="text-[10px]">↗</span>
                      </Link>
                    </li>
                    {config?.footerLinks?.map((link, idx) => (
                      <li key={idx}>
                        <Link href={link.url || "#"} className="text-xs font-bold text-slate-300 hover:text-[#0878F9] transition-colors uppercase tracking-widest">
                            {link.label}
                        </Link>
                      </li>
                    )) || (
                        <>
                            <li><Link href="/about" className="text-xs font-bold text-slate-300 hover:text-[#0878F9] transition-colors uppercase tracking-widest">About Us</Link></li>
                            <li><Link href="/contact" className="text-xs font-bold text-slate-300 hover:text-[#0878F9] transition-colors uppercase tracking-widest">Contact</Link></li>
                        </>
                    )}
                  </ul>
               </div>
             </div>

             {/* Bottom Bar */}
             <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
               <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                 {config?.footerCopyright || `© ${new Date().getFullYear()} FUTUREFLOW AI — ALL RIGHTS RESERVED`}
               </p>
               <div className="flex gap-10">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em]">Built for the AI Era</span>
               </div>
             </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

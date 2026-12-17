import "./globals.css";
import Link from "next/link";
import Script from "next/script";
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from 'next/font/google';
import { client } from "../sanity/client";
import { urlFor } from "../sanity/imageBuilder";
import MobileMenu from "../components/MobileMenu";
import SearchBar from "../components/SearchBar";
import ConsentBanner, { ConsentPreferencesButton } from "../components/ConsentBanner";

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
  const categories = await client.fetch(`*[_type == "category" && !(_id in path("drafts.**")) && defined(slug.current) && defined(title)] | order(title asc) { title, slug }`);
  const nav = await client.fetch(`*[_type == "navigationSettings"][0]`, {}, { next: { revalidate: 60 } });
  const config = await client.fetch(`*[_type == "siteSettings"][0]{
    siteName,
    siteTagline,
    "logoUrl": logo.asset->url,
    "logoDarkUrl": logoDark.asset->url,
    "faviconUrl": favicon.asset->url,
    "ogImageUrl": ogImage.asset->url,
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
  const logoUrl = config?.logoDarkUrl || config?.logoUrl || (config?.logo ? urlFor(config.logo).url() : config?.ogImageUrl || "https://cdn.sanity.io/images/rrjf4tuc/production/f70b4cf43cee6222378900370b0f8a8658d75c50-1200x630-png");
  const announcementLink =
    nav?.announcementLink ||
    (/chatgpt,\s*gemini\s*(?:and|&)\s*perplexity/i.test(nav?.announcementBar || "")
      ? "/post/get-website-recommended-by-chatgpt-gemini-perplexity"
      : null);
  const enableAdSenseScript =
    Boolean(config?.adsensePublisherId) &&
    process.env.NEXT_PUBLIC_ENABLE_ADSENSE === "true";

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
          "https://www.linkedin.com/company/futureflowai"
        ]
      }
    ]
  };

  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${bricolageGrotesque.variable}`}>
      <head>
        <meta name="google-adsense-account" content="ca-pub-8050029657155057" />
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

        {/* Google Consent Mode v2 defaults before Analytics or AdSense scripts load */}
        <script
          id="google-consent-mode-default"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                functionality_storage: 'granted',
                security_storage: 'granted',
                wait_for_update: 500
              });
            `,
          }}
        />

        {/* AdSense script stays disabled until AdSense approval and explicit NEXT_PUBLIC_ENABLE_ADSENSE=true opt-in */}
        {enableAdSenseScript && (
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
          <div className="bg-[#0878F9] text-white py-2 px-4 text-center text-[10px] font-black uppercase tracking-[0.2em]">
            {announcementLink ? (
              <Link href={announcementLink} className="hover:underline inline-block">
                {nav.announcementBar}
              </Link>
            ) : (
              nav.announcementBar
            )}
          </div>
        )}

        {/* Main Navigation */}
        <nav className="sticky top-0 z-50 bg-white border-b border-slate-100 h-20 flex items-center">
          <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              {config?.logoUrl || config?.logo ? (
                <img src={config?.logoUrl || urlFor(config.logo).height(40).url()} alt={config?.siteName || "Logo"} width={160} height={40} className="h-9 xl:h-10 w-auto object-contain" />
              ) : (
                <span className="text-lg font-black tracking-tighter text-slate-900 uppercase italic whitespace-nowrap">
                  {config?.siteName?.toUpperCase().replace(/\bAI\b/g, '').trim() || "FUTUREFLOW"} <span className="text-[#0878F9]">AI</span>
                </span>
              )}
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-5 xl:gap-7">
              {nav?.navItems?.map((item, idx) => (
                <div key={idx} className="relative group/menu shrink-0">
                  <Link href={item.link || "#"} className="text-[10px] font-black text-slate-500 hover:text-slate-900 uppercase tracking-[0.14em] xl:tracking-[0.18em] transition-all flex items-center gap-1 whitespace-nowrap">
                    {item.label}
                  </Link>
                </div>
              ))}

              {nav?.ctaLabel && (
                <Link
                  href={nav.ctaLink || "#"}
                  target={nav.ctaLink?.startsWith("http") ? "_blank" : undefined}
                  rel={nav.ctaLink?.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="bg-[#0878F9] text-[#ffffff] px-4 py-2 xl:px-5 xl:py-2.5 rounded-lg text-[10px] font-black hover:bg-[#0660c8] transition-all shadow-lg shadow-blue-500/20 uppercase tracking-[0.16em] whitespace-nowrap shrink-0"
                >
                  {nav.ctaLabel}
                </Link>
              )}
            </div>

            <div className="flex items-center gap-4 shrink-0">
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
                      <Link href="https://seo.futureflowai.in/" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#00C7E8] hover:text-[#0878F9] transition-colors uppercase tracking-widest flex items-center gap-2">
                          Free SEO Tools <span className="text-[10px]">↗</span>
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
               <div className="flex items-center gap-6">
                  <ConsentPreferencesButton />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em]">Built for the AI Era</span>
               </div>
             </div>
          </div>
        </footer>
        <ConsentBanner />
      </body>
    </html>
  );
}

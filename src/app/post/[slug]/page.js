import { urlFor } from "../../../sanity/imageBuilder"; 
import { client } from "../../../sanity/client";       
import { PortableText } from "@portabletext/react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShareButtons from "../../../components/ShareButtons";
import { CalloutBox, CustomTable, StatCallout, FaqSection, PromptBox, AffiliateCard, SocialEmbed } from "../../../components/EditorialBlocks";
import RelatedPosts from "../../../components/RelatedPosts";
import TableOfContents from "../../../components/TableOfContents";
import { getEffectiveModifiedDate, hasSignificantContentUpdate } from "../../../sanity/postDates";

function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

function getValidSocialUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, '');
    if (!path && (host === 'linkedin.com' || host === 'twitter.com' || host === 'x.com')) {
      return null;
    }
    if (host === 'linkedin.com' && (path === '/in' || path === '/company')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function getSanityImageDimensions(imageValue, maxWidth = 1400, defaultWidth = 1200, defaultHeight = 675) {
  const ref = imageValue?.asset?._ref;
  if (typeof ref === 'string') {
    const match = ref.match(/-(\d+)x(\d+)-[a-z0-9]+$/i);
    if (match) {
      const origW = Number(match[1]);
      const origH = Number(match[2]);
      if (origW > 0 && origH > 0) {
        if (origW <= maxWidth) return { width: origW, height: origH };
        return { width: maxWidth, height: Math.round((origH * maxWidth) / origW) };
      }
    }
  }
  return { width: defaultWidth, height: defaultHeight };
}

function isPseudoHeadingCandidate(block) {
  if (!block || block._type !== 'block' || block.style !== 'normal' || block.listItem) {
    return false;
  }
  if (!Array.isArray(block.children) || block.children.length === 0) {
    return false;
  }
  const nonEmptyChildren = block.children.filter((c) => (c?.text || '').trim().length > 0);
  if (nonEmptyChildren.length === 0) return false;

  const allBoldOnly = nonEmptyChildren.every(
    (c) =>
      Array.isArray(c.marks) &&
      c.marks.includes('strong') &&
      !c.marks.some((m) => m !== 'strong' && m !== 'em' && m !== 'underline')
  );
  if (!allBoldOnly) return false;

  const text = block.children.map((c) => c?.text || '').join('').trim();
  if (text.length < 5 || text.length > 110) return false;
  if (/[\n\r]/.test(text)) return false;
  if (/[→≠]/.test(text)) return false;
  if (/^["“].*["”]$/.test(text)) return false;
  if (/[.,;:!]$/.test(text)) return false;
  if (!/^\d+\.\s+/.test(text) && /\.\s+[A-Z]/.test(text)) return false;

  return true;
}

function normalizeBodyHeadings(body) {
  if (!Array.isArray(body) || body.length === 0) return [];

  const hasExplicitHeadings = body.some(
    (b) => b?._type === 'block' && (b.style === 'h2' || b.style === 'h3')
  );

  if (hasExplicitHeadings) {
    return body.map((block, index) => {
      if (!isPseudoHeadingCandidate(block)) return block;
      const prevBlock = body[index - 1];
      const nextBlock = body[index + 1];
      // Avoid promoting consecutive bold-only list labels (e.g. stacked channel names)
      if (isPseudoHeadingCandidate(prevBlock) || isPseudoHeadingCandidate(nextBlock)) {
        return block;
      }
      // Require an explanatory paragraph/list after the subheading
      if (!nextBlock || nextBlock._type !== 'block' || nextBlock.style !== 'normal') {
        return block;
      }
      return {
        ...block,
        style: 'h3',
      };
    });
  }

  const candidateTexts = body
    .filter(isPseudoHeadingCandidate)
    .map((b) => b.children.map((c) => c?.text || '').join('').trim());

  if (candidateTexts.length === 0) return body;

  const unnumberedMajorCount = candidateTexts.filter(
    (text) =>
      !/^\d+\.\s+/.test(text) &&
      !/^step\s+\d+\b/i.test(text) &&
      !/^(final thoughts|conclusion\b)/i.test(text)
  ).length;

  return body.map((block) => {
    if (!isPseudoHeadingCandidate(block)) return block;
    const text = block.children.map((c) => c?.text || '').join('').trim();
    const isStep = /^step\s+\d+\b/i.test(text);
    const isNumbered = /^\d+\.\s+/.test(text);

    const style =
      (isStep && candidateTexts.length > 1) || (isNumbered && unnumberedMajorCount >= 2)
        ? 'h3'
        : 'h2';

    return {
      ...block,
      style,
    };
  });
}

const myPortableTextComponents = {
  types: {
    image: ({ value }) => {
      const imageUrl = urlFor(value).width(1400).fit('max').auto('format').url();
      const { width, height } = getSanityImageDimensions(value, 1400);
      return (
        <figure className="my-8 w-full flex flex-col items-center bg-transparent p-0 border-0 shadow-none">
          <img
            src={imageUrl}
            alt={value.alt || value.caption || 'Article image'}
            width={width}
            height={height}
            className="w-full h-auto max-w-full object-contain rounded-xl shadow-sm"
            loading="lazy"
            decoding="async"
          />
          {value.caption && (
            <figcaption className="mt-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
    calloutBox: ({ value }) => (
      <CalloutBox type={value.type} title={value.title} text={value.text} />
    ),
    customTable: ({ value }) => (
      <CustomTable title={value.title} headers={value.headers} rows={value.rows} />
    ),
    statCallout: ({ value }) => (
      <StatCallout stat={value.stat} label={value.label} description={value.description} />
    ),
    faqSection: ({ value }) => (
      <FaqSection title={value.title} faqs={value.faqs} />
    ),
    socialEmbed: ({ value }) => (
      <SocialEmbed
        platform={value.platform}
        url={value.url}
        embedCode={value.embedCode}
        caption={value.caption}
      />
    ),
    promptBox: ({ value }) => (
      <PromptBox prompt={value.prompt} title={value.title} />
    ),
    affiliateCard: ({ value }) => (
      <AffiliateCard
        name={value.name}
        rating={value.rating}
        pros={value.pros}
        link={value.link}
        description={value.description}
        image={value.image ? urlFor(value.image).width(400).url() : null}
      />
    ),
    authorCredits: ({ value }) => {
      const linkedinUrl = getValidSocialUrl(value.author?.linkedinUrl);
      const twitterUrl = getValidSocialUrl(value.author?.twitterUrl);
      const bioText = value.authorBio || value.author?.bio || null;
      const showCredentials = Boolean(bioText && value.author?.credentials);

      return (
        <div className="my-16 p-8 sm:p-10 bg-slate-50 rounded-2xl md:rounded-3xl border border-slate-100 flex flex-col md:flex-row items-center md:items-start gap-8">
          {value.author?.image && (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-white shadow-xl flex-shrink-0">
              <img
                src={urlFor(value.author.image).width(200).height(200).url()}
                alt={value.author.name || 'Article author profile photo'}
                width={200}
                height={200}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex-grow text-center md:text-left">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2 block">Written By</span>
            <h3 className="text-xl sm:text-2xl font-black brand-header text-[#0B1739] mb-1">{value.author?.name}</h3>
            {(value.author?.jobTitle || showCredentials) && (
              <p className="text-xs font-bold text-[#0878F9] uppercase tracking-wider mb-3">
                {[value.author?.jobTitle, showCredentials ? value.author?.credentials : null].filter(Boolean).join(" • ")}
              </p>
            )}
            {bioText && (
              <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-xl mb-4">
                {bioText}
              </p>
            )}
            {(linkedinUrl || twitterUrl) && (
              <div className="flex items-center justify-center md:justify-start gap-4">
                {linkedinUrl && (
                  <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-slate-500 hover:text-[#0878F9] uppercase tracking-wider transition-colors">
                    LinkedIn ↗
                  </a>
                )}
                {twitterUrl && (
                  <a href={twitterUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-slate-500 hover:text-[#0878F9] uppercase tracking-wider transition-colors">
                    Twitter / X ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      );
    },
    table: ({ value }) => {
      if (!value?.rows || value.rows.length === 0) return null;
      const [headerRow, ...bodyRows] = value.rows;

      const renderCellContent = (cell) => {
        if (typeof cell !== 'string') return cell;
        const normalized = cell.trim().toLowerCase();

        if (normalized === 'yes' || normalized === 'required' || normalized === 'included') {
          return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0878F9] border border-blue-200/80 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0878F9]" aria-hidden="true" />
              {cell.trim()}
            </span>
          );
        }
        if (normalized === 'no' || normalized === 'not required') {
          return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              {cell.trim()}
            </span>
          );
        }
        if (normalized === 'generally no' || normalized === 'optional' || normalized === 'depends' || normalized === 'sometimes') {
          return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" aria-hidden="true" />
              {cell.trim()}
            </span>
          );
        }
        return cell;
      };

      return (
        <div className="my-10 overflow-hidden rounded-2xl border border-slate-200 shadow-md bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              {headerRow?.cells && (
                <thead className="bg-[#0B1739] text-white">
                  <tr>
                    {headerRow.cells.map((cell, j) => (
                      <th
                        key={j}
                        scope="col"
                        className="px-4 sm:px-6 py-3.5 sm:py-4 text-[11px] font-black uppercase tracking-[0.15em] text-[#00C7E8] border-r border-white/10 last:border-r-0"
                      >
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              {bodyRows.length > 0 && (
                <tbody className="divide-y divide-slate-100 bg-white">
                  {bodyRows.map((row, i) => (
                    <tr
                      key={row._key || i}
                      className="odd:bg-white even:bg-slate-50/70 hover:bg-blue-50/30 transition-colors"
                    >
                      {row.cells?.map((cell, j) => (
                        <td
                          key={j}
                          className={`px-4 sm:px-6 py-3.5 sm:py-4 text-sm border-r border-slate-100 last:border-r-0 leading-relaxed ${
                            j === 0 ? 'font-semibold text-[#0B1739]' : 'font-medium text-slate-600'
                          }`}
                        >
                          {j === 0 ? cell : renderCellContent(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
        </div>
      );
    },
  },
  block: {
    h2: ({ value, children }) => {
      const text = value?.children?.map(c => c.text).join('') || '';
      const slug = slugify(text);
      return (
        <h2 id={slug || undefined} className="group text-2xl lg:text-3xl font-black mt-12 mb-6 tracking-tight brand-header border-l-4 border-[#0878F9] pl-6 text-[#0B1739] scroll-mt-24 flex items-center justify-between">
          <span>{children}</span>
          {slug && (
            <a href={`#${slug}`} aria-label={`Direct link to section ${text}`} className="opacity-0 group-hover:opacity-100 text-[#0878F9] text-base transition-opacity ml-2 select-none">
              #
            </a>
          )}
        </h2>
      );
    },
    h3: ({ value, children }) => {
      const text = value?.children?.map(c => c.text).join('') || '';
      const slug = slugify(text);
      return (
        <h3 id={slug || undefined} className="group text-xl lg:text-2xl font-black mt-10 mb-4 tracking-tight brand-header text-[#0B1739] scroll-mt-24 flex items-center justify-between">
          <span>{children}</span>
          {slug && (
            <a href={`#${slug}`} aria-label={`Direct link to section ${text}`} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-[#0878F9] text-sm transition-opacity ml-2 select-none">
              #
            </a>
          )}
        </h3>
      );
    },
    normal: ({ children }) => <p className="text-lg leading-relaxed mb-8 text-slate-600 font-medium">{children}</p>,
    blockquote: ({ children }) => (
        <blockquote className="bg-slate-50 rounded-2xl p-10 border-l-4 border-[#0B1739] my-12 italic-header italic text-2xl text-[#0B1739]">
            {children}
        </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc ml-5 my-8 space-y-4">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal ml-5 my-8 space-y-4">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li className="text-lg text-slate-600 font-medium leading-relaxed">{children}</li>,
    number: ({ children }) => <li className="text-lg text-slate-600 font-medium leading-relaxed">{children}</li>,
  },
  marks: {
    link: ({ children, value }) => {
      const rel = !value.href.startsWith("/") ? "noreferrer noopener" : undefined;
      return (
        <a
          href={value.href}
          rel={rel}
          target={!value.href.startsWith("/") ? "_blank" : undefined}
          className="text-[#0878F9] underline font-bold hover:text-[#0B1739] transition-colors"
        >
          {children}
        </a>
      );
    },
  },
};

function getSlugLookup(slug) {
  let decoded = slug || '';
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep original if malformed URI sequence
  }
  const cleanSlug = decoded.trim();
  const candidates = Array.from(
    new Set([slug, decoded, cleanSlug, ` ${cleanSlug}`, `${cleanSlug} `].filter(Boolean))
  );
  return { cleanSlug, candidates };
}

export async function generateStaticParams() {
  const posts = await client.fetch(`*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current }`);
  const allSlugs = new Set();
  (posts || []).forEach((post) => {
    if (!post?.slug) return;
    const trimmed = post.slug.trim();
    if (trimmed) allSlugs.add(trimmed);
    if (post.slug !== trimmed) allSlugs.add(post.slug);
  });
  return Array.from(allSlugs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { cleanSlug, candidates } = getSlugLookup(slug);
  const post = await client.fetch(
    `*[_type == "post" && !(_id in path("drafts.**")) && slug.current in $candidates && defined(slug.current)][0]{
      title,
      seoTitle,
      seoDescription,
      description,
      mainImage,
      publishedAt,
      body,
      author->{ name }
    }`,
    { candidates }
  );

  if (!post) {
    return {
      title: 'Article Not Found',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const siteConfig = await client.fetch(`*[_type == "siteSettings"][0]{ siteName, defaultSeoTitle, defaultSeoDescription, ogImage, "ogImageUrl": ogImage.asset->url }`);
  const baseUrl = "https://futureflowai.in";

  const metaTitle = post?.seoTitle || post?.title || siteConfig?.defaultSeoTitle || siteConfig?.siteName || "FutureFlow AI";

  // Intelligent Meta Description (prevent boilerplate low-CTR snippets in Google)
  let metaDescription = post?.seoDescription;

  if (!metaDescription && post?.description) {
    const isBoilerplate = post.description.toLowerCase().includes("explore actionable seo insights") ||
                          post.description.toLowerCase().includes("practical seo insights");
    if (!isBoilerplate) {
      metaDescription = post.description;
    }
  }

  // Extract from intro paragraphs if description is missing or generic
  if (!metaDescription && Array.isArray(post?.body)) {
    const introText = post.body
      .filter(b => b._type === 'block' && b.style === 'normal' && !b.listItem && Array.isArray(b.children))
      .slice(0, 4)
      .map(b => b.children.map(c => c.text).join('').trim())
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (introText.length > 30) {
      metaDescription = introText.length > 155 ? introText.slice(0, 152) + '...' : introText;
    }
  }

  if (!metaDescription) {
    metaDescription = post?.description
      || (post?.title ? `Read ${post.title} on FutureFlow AI — practical digital marketing, SEO, and AI search insights.` : null)
      || siteConfig?.defaultSeoDescription
      || "Practical SEO guides and digital marketing strategies.";
  }

  const imageUrl = post?.mainImage
    ? urlFor(post.mainImage).width(1200).height(630).fit('crop').auto('format').url()
    : (siteConfig?.ogImage
        ? urlFor(siteConfig.ogImage).width(1200).height(630).fit('crop').auto('format').url()
        : (siteConfig?.ogImageUrl || null));

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: `${baseUrl}/post/${cleanSlug}`,
    },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${baseUrl}/post/${cleanSlug}`,
      type: 'article',
      publishedTime: post?.publishedAt,
      images: imageUrl ? [{
        url: imageUrl,
        width: 1200,
        height: 630,
        alt: post?.mainImage?.alt || post?.title || "Article social share image",
      }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const { cleanSlug, candidates } = getSlugLookup(slug);

  const [post, siteSettings] = await Promise.all([
    client.fetch(
      `*[_type == "post" && !(_id in path("drafts.**")) && slug.current in $candidates && defined(slug.current)][0]{
        title,
        body[]{
          ...,
          _type == "authorCredits" => {
            ...,
            author->{
              name,
              image,
              bio,
              jobTitle,
              credentials,
              linkedinUrl,
              twitterUrl
            }
          }
        },
        mainImage,
        publishedAt,
        contentUpdatedAt,
        _updatedAt,
        readTime,
        description,
        seoTitle,
        seoDescription,
        tags,
        author->{
          name,
          image,
          bio,
          jobTitle,
          credentials,
          linkedinUrl,
          twitterUrl
        },
        "categories": categories[defined(@)]->{ title, slug },
        "category": category->{ title, slug }
      }`,
      { candidates }
    ),
    client.fetch(`*[_type == "siteSettings"][0]{ ogImage, "ogImageUrl": ogImage.asset->url }`),
  ]);

  if (!post) {
    notFound();
  }

  const validCategories = (post.categories || []).filter(Boolean).filter(c => c?.title && c?.slug?.current);
  const category = validCategories[0] || (post.category?.title && post.category?.slug?.current ? post.category : null);
  const baseUrl = "https://futureflowai.in";
  const postUrl = `${baseUrl}/post/${cleanSlug}`;
  const imageUrl = post.mainImage ? urlFor(post.mainImage).width(1200).height(630).url() : null;
  const publisherLogoUrl = siteSettings?.ogImage
    ? urlFor(siteSettings.ogImage).width(600).height(315).format('png').url()
    : (siteSettings?.ogImageUrl || "https://cdn.sanity.io/images/rrjf4tuc/production/f70b4cf43cee6222378900370b0f8a8658d75c50-1200x630-png");

  const effectiveModifiedAt = getEffectiveModifiedDate({ ...post, slug: cleanSlug }) || post.publishedAt;
  const showUpdatedDate = hasSignificantContentUpdate({ ...post, slug: cleanSlug });

  const normalizedBody = normalizeBodyHeadings(post.body);

  // Extract headings for Table of Contents
  const headings = normalizedBody
    .filter(block => block._type === 'block' && (block.style === 'h2' || block.style === 'h3'))
    .map(block => {
      const text = block.children?.map(c => c.text).join('') || '';
      return {
        text,
        slug: slugify(text),
        level: block.style === 'h2' ? 2 : 3
      };
    })
    .filter(h => h.text.trim().length > 0 && h.slug.length > 0);

  // Extract FAQs from body to generate FAQPage Schema for Google Rich Snippets
  const faqBlocks = (post.body || []).filter(block => block._type === 'faqSection' && Array.isArray(block.faqs) && block.faqs.length > 0);
  const allFaqs = faqBlocks.flatMap(block => block.faqs);

  const faqSchema = allFaqs.length > 0 ? {
    "@type": "FAQPage",
    "@id": `${postUrl}#faq`,
    "mainEntity": allFaqs.map(item => ({
      "@type": "Question",
      "name": item.question || item.q || "",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer || item.a || ""
      }
    }))
  } : null;

  const authorLinkedinUrl = getValidSocialUrl(post.author?.linkedinUrl);
  const authorTwitterUrl = getValidSocialUrl(post.author?.twitterUrl);
  const authorSameAs = [authorLinkedinUrl, authorTwitterUrl].filter(Boolean);
  const showAuthorCredentials = Boolean(post.author?.bio && post.author?.credentials);

  const postAuthor = post.author?.name ? {
    "@type": "Person",
    "name": post.author.name,
    ...(post.author.jobTitle ? { "jobTitle": post.author.jobTitle } : {}),
    ...(authorSameAs.length > 0 ? { "sameAs": authorSameAs } : {})
  } : {
    "@type": "Organization",
    "name": "FutureFlow AI",
    "url": baseUrl
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${postUrl}#article`,
        "headline": post.title,
        "description": post.seoDescription || post.description || "",
        "image": imageUrl ? [imageUrl] : [],
        "datePublished": post.publishedAt,
        "dateModified": effectiveModifiedAt,
        "author": postAuthor,
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": postUrl
        },
        "publisher": {
          "@type": "Organization",
          "name": "FutureFlow AI",
          "url": baseUrl,
          "logo": {
            "@type": "ImageObject",
            "url": publisherLogoUrl,
            "width": 600,
            "height": 315
          }
        },
        "articleSection": category?.title || "Digital Marketing"
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${postUrl}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": baseUrl
          },
          ...(category ? [{
            "@type": "ListItem",
            "position": 2,
            "name": category.title,
            "item": `${baseUrl}/category/${category.slug?.current}`
          }] : []),
          {
            "@type": "ListItem",
            "position": category ? 3 : 2,
            "name": post.title,
            "item": postUrl
          }
        ]
      },
      ...(faqSchema ? [faqSchema] : [])
    ]
  };

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Article Header */}
      <div className="max-w-4xl mx-auto px-6 pt-8 sm:pt-14 pb-4 sm:pb-6">
        {/* Visual Breadcrumbs */}
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 flex-wrap">
          <Link href="/" className="hover:text-[#0B1739] transition-colors">Home</Link>
          <span>/</span>
          {category && (
            <>
              <Link href={`/category/${category.slug?.current}`} className="hover:text-[#0878F9] transition-colors text-[#0878F9]">
                {category.title}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-slate-600 line-clamp-1 max-w-[200px] md:max-w-[300px]">{post.title}</span>
        </nav>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black mb-6 md:mb-8 leading-[1.05] text-[#0B1739] brand-header tracking-tight">
            {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-6 md:gap-8 py-5 md:py-6 border-y border-slate-100 mb-6 md:mb-8">
            {post.author?.name && (
              <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Author</span>
                  <span className="text-xs font-black text-[#0878F9] uppercase">{post.author.name}</span>
              </div>
            )}
            <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Published</span>
                <span className="text-xs font-black text-[#0B1739] uppercase">
                    {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
            </div>
            {showUpdatedDate && (
              <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Updated</span>
                  <span className="text-xs font-black text-[#0878F9] uppercase">
                      {new Date(effectiveModifiedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
              </div>
            )}
            <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Reading time</span>
                <span className="text-xs font-black text-[#0B1739] uppercase">{post.readTime || 5} Minutes</span>
            </div>
            <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Topic</span>
                {category ? (
                  <Link href={`/category/${category.slug?.current}`} className="text-xs font-black text-[#0878F9] uppercase hover:underline">
                    {category.title}
                  </Link>
                ) : (
                  <span className="text-xs font-black text-[#0878F9] uppercase">Digital Marketing</span>
                )}
            </div>
        </div>

        {/* Key Takeaways Callout Box at top of article */}
        {post.description && (
          <div className="my-6 p-6 sm:p-7 rounded-2xl md:rounded-3xl border-l-4 border-[#0878F9] bg-blue-50/50 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-lg">📌</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-[#0878F9] text-white">
                Key Takeaways / Summary
              </span>
            </div>
            {post.description.includes('•') || post.description.includes('\n') ? (
              <ul className="mt-3 space-y-2.5">
                {post.description
                  .split(/\n|•/)
                  .map((item) => item.trim())
                  .filter(Boolean)
                  .map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-base sm:text-lg font-medium text-[#0B1739] leading-relaxed">
                      <span className="text-[#0878F9] text-base font-black mt-0.5 select-none leading-none">•</span>
                      <span className="flex-1">{point}</span>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-base sm:text-lg font-medium text-[#0B1739] leading-relaxed mt-2 whitespace-pre-line">
                {post.description}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Hero Image - Edge-to-Edge Flush Container (No Gap / No Letterboxing) */}
      {post.mainImage && (
        <div className="max-w-4xl mx-auto px-6 mb-10 md:mb-14">
          <div className="aspect-[16/9] w-full rounded-2xl md:rounded-3xl overflow-hidden shadow-xl border border-slate-100 bg-slate-100">
            <img
              src={urlFor(post.mainImage).width(1400).height(788).fit('crop').auto('format').url()}
              width={1400}
              height={788}
              className="w-full h-full object-cover"
              alt={post.mainImage.alt || post.mainImage.caption || post.title || 'Article hero image'}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </div>
      )}

      {/* Content Area */}
      <article className="max-w-3xl mx-auto px-6 pb-28">
        {/* Table of Contents for quick navigation and Google Jump Sitelinks */}
        {headings && headings.length >= 2 && (
          <TableOfContents headings={headings} />
        )}

        <div className="prose prose-lg max-w-none prose-slate">
          <PortableText value={normalizedBody} components={myPortableTextComponents} />
        </div>

        {/* In-Article Tool Bridge Card (Engineering as Marketing) */}
        <div className="my-14 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-blue-50 via-indigo-50/40 to-blue-50 border border-blue-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-sm">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#0878F9] block mb-1">
              Live Free Technical SEO Tool
            </span>
            <h4 className="text-base sm:text-lg font-black brand-header text-[#0B1739]">
              Audit Your Core Web Vitals & AI Search Readiness
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              Test your site against Google Lighthouse 12 and LLM answer engine directives with zero paywalls.
            </p>
          </div>
          <a
            href="https://seo.futureflowai.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#0878F9] hover:bg-[#0660c8] text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/20 shrink-0 whitespace-nowrap"
          >
            Run Audit Free ↗
          </a>
        </div>

        {/* Clickable Tag Links */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-100">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 block mb-4">
              Tags
            </span>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag, idx) => {
                const tagSlug = tag ? tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '';
                return (
                  <Link
                    key={idx}
                    href={`/tag/${tagSlug}`}
                    className="text-xs font-bold bg-blue-50/80 hover:bg-[#0878F9] text-[#0878F9] hover:text-white border border-blue-100/80 px-3.5 py-1.5 rounded-lg uppercase tracking-wider transition-all shadow-sm"
                  >
                    {tag}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Author E-E-A-T Profile Card */}
        {post.author && (
          <div className="mt-14 p-8 sm:p-10 bg-slate-50 rounded-2xl md:rounded-3xl border border-slate-100 flex flex-col md:flex-row items-center md:items-start gap-8">
            {post.author.image && (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-white shadow-xl flex-shrink-0">
                <img
                  src={urlFor(post.author.image).width(200).height(200).url()}
                  alt={post.author.name || 'Article author profile photo'}
                  width={200}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-grow text-center md:text-left">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2 block">Written By</span>
              <h3 className="text-xl sm:text-2xl font-black brand-header text-[#0B1739] mb-1">{post.author.name}</h3>
              {(post.author.jobTitle || showAuthorCredentials) && (
                <p className="text-xs font-bold text-[#0878F9] uppercase tracking-wider mb-3">
                  {[post.author.jobTitle, showAuthorCredentials ? post.author.credentials : null].filter(Boolean).join(" • ")}
                </p>
              )}
              {post.author.bio && (
                <p className="text-sm text-slate-600 font-medium leading-relaxed mb-4 max-w-xl">
                  {post.author.bio}
                </p>
              )}
              {(authorLinkedinUrl || authorTwitterUrl) && (
                <div className="flex items-center justify-center md:justify-start gap-4">
                  {authorLinkedinUrl && (
                    <a href={authorLinkedinUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-slate-500 hover:text-[#0878F9] uppercase tracking-wider transition-colors">
                      LinkedIn ↗
                    </a>
                  )}
                  {authorTwitterUrl && (
                    <a href={authorTwitterUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-slate-500 hover:text-[#0878F9] uppercase tracking-wider transition-colors">
                      Twitter / X ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Read Next CTA Card */}
        <div className="mt-14 p-8 sm:p-10 bg-[#0B1739] text-white rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-white/10">
          <div>
            <span className="text-[#00C7E8] text-[10px] font-black uppercase tracking-[0.3em] block mb-2">Continue Reading</span>
            <h3 className="text-xl sm:text-2xl font-black brand-header tracking-tight">Ready for More Growth Strategies?</h3>
            <p className="text-slate-300 text-sm font-medium mt-1">Explore our complete archive of SEO and digital marketing playbooks.</p>
          </div>
          <Link href="/post" className="bg-[#0878F9] text-white px-8 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-[#0660c8] transition-colors shrink-0">
            Browse All Guides →
          </Link>
        </div>

        {/* You May Also Like Section */}
        <div className="mt-20 pt-14 border-t border-slate-100">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#0878F9] mb-10 text-center">You May Also Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <RelatedPosts
                  currentSlug={cleanSlug}
                  categorySlugs={Array.from(new Set([...validCategories, category].filter(Boolean).map((c) => c.slug.current)))}
                  tags={post.tags || []}
                  currentTitle={post.title || ""}
                />
            </div>
        </div>

        {/* Article Footer with Share Buttons */}
        <div className="mt-24 pt-14 border-t border-slate-100 text-center">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6">Share This Insight</h2>
            <ShareButtons title={post.title} url={postUrl} />
        </div>
      </article>
    </div>
  );
}

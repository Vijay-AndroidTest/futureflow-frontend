'use client';

import { useState, useEffect, useRef } from 'react';

// 1. Callout Box (Strategy / Key Takeaways Box)
export function CalloutBox({ type = 'takeaway', title, text }) {
  const getTheme = () => {
    switch (type) {
      case 'tip':
        return {
          border: 'border-emerald-500 bg-emerald-50/50 text-emerald-950',
          badge: 'bg-emerald-500 text-white',
          icon: '💡',
          label: title || 'Pro Tip'
        };
      case 'warning':
        return {
          border: 'border-amber-500 bg-amber-50/50 text-amber-950',
          badge: 'bg-amber-500 text-white',
          icon: '⚠️',
          label: title || 'Important Warning'
        };
      case 'insight':
        return {
          border: 'border-[#00C7E8] bg-[#0B1739] text-white',
          badge: 'bg-[#00C7E8] text-[#0B1739]',
          icon: '✨',
          label: title || 'Key Insight'
        };
      case 'takeaway':
      default:
        return {
          border: 'border-[#0878F9] bg-blue-50/50 text-[#0B1739]',
          badge: 'bg-[#0878F9] text-white',
          icon: '📌',
          label: title || 'Key Takeaway'
        };
    }
  };

  const theme = getTheme();

  return (
    <div className={`my-8 p-6 sm:p-8 rounded-2xl md:rounded-3xl border-l-4 shadow-lg ${theme.border}`}>
      <div className="flex items-center gap-3 mb-3">
        <span className="text-xl">{theme.icon}</span>
        <span className={`text-[10px] font-black uppercase tracking-[0.25em] px-3 py-1 rounded-full ${theme.badge}`}>
          {theme.label}
        </span>
      </div>
      {text && <p className="text-base sm:text-lg font-medium leading-relaxed mt-2">{text}</p>}
    </div>
  );
}

// 2. Custom Comparison & Metrics Table
export function CustomTable({ title, headers = [], rows = [] }) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className="my-10 overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-100 shadow-xl bg-white">
      {title && (
        <div className="bg-[#0B1739] px-6 py-4 border-b border-white/10">
          <h4 className="text-sm font-black uppercase tracking-widest text-[#00C7E8] brand-header">{title}</h4>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 text-left">
          {headers && headers.length > 0 && (
            <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-[#0B1739]">
              <tr>
                {headers.map((head, idx) => (
                  <th key={idx} className="px-6 py-4 border-r border-slate-100 last:border-r-0">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-slate-100 text-sm font-medium">
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}>
                {row.label && (
                  <td className="px-6 py-4 font-bold text-[#0B1739] border-r border-slate-100">
                    {row.label}
                  </td>
                )}
                {row.cells?.map((cell, cIdx) => (
                  <td key={cIdx} className="px-6 py-4 border-r border-slate-100 last:border-r-0">
                    {typeof cell === 'object' ? (
                      cell.highlight ? (
                        <span className="inline-block bg-blue-100 text-[#0878F9] px-3 py-1 rounded-full text-xs font-bold">
                          {cell.text}
                        </span>
                      ) : (
                        <span className={cell.isBold ? 'font-bold text-[#0B1739]' : 'text-slate-700'}>
                          {cell.text}
                        </span>
                      )
                    ) : (
                      <span className="text-slate-700">{cell}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 3. Key Stat Number Callout
export function StatCallout({ stat, label, description }) {
  return (
    <div className="my-10 p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#F4F7FC] to-blue-50/50 border border-blue-100 shadow-xl flex flex-col items-center sm:items-start text-center sm:text-left">
      {stat && (
        <span className="text-5xl sm:text-6xl font-black brand-header text-[#0878F9] tracking-tight mb-2">
          {stat}
        </span>
      )}
      {label && (
        <h4 className="text-lg sm:text-xl font-bold brand-header text-[#0B1739] mb-2">
          {label}
        </h4>
      )}
      {description && (
        <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed max-w-xl">
          {description}
        </p>
      )}
    </div>
  );
}

// 4. FAQ Accordion Grid with Google FAQPage Schema
export function FaqSection({ title = "Frequently Asked Questions", faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(null);

  if (!faqs || faqs.length === 0) return null;

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="my-12 w-full">
      <div className="mb-6 border-b border-slate-100 pb-4">
        <span className="text-[#0878F9] text-[10px] font-black uppercase tracking-[0.4em] block mb-1">Q&A</span>
        <h3 className="text-2xl sm:text-3xl font-black brand-header text-[#0B1739] tracking-tight">
          {title}
        </h3>
      </div>

      <div className="flex flex-col gap-4">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          const question = item.question || item.q || "";
          const answer = item.answer || item.a || "";

          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isOpen ? 'border-[#0878F9] bg-blue-50/20 shadow-md' : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 focus:outline-none"
                aria-expanded={isOpen}
              >
                <span className="text-base sm:text-lg font-bold brand-header text-[#0B1739] leading-snug">
                  {question}
                </span>
                <span className={`w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 transition-transform duration-300 text-xs font-black text-[#0B1739] ${isOpen ? 'rotate-180 bg-[#0878F9] text-white' : ''}`}>
                  ▼
                </span>
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-slate-100/60 text-slate-600 font-medium text-base leading-relaxed animate-in fade-in duration-200">
                  {answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Legacy Prompt Box Backup
export function PromptBox({ prompt, title = "Optimized Prompt" }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-10 bg-[#0B1739] rounded-3xl overflow-hidden border border-white/10 shadow-2xl group">
      <div className="px-8 py-4 bg-white/5 border-b border-white/5 flex justify-between items-center">
        <span className="text-[10px] font-black text-[#00C7E8] uppercase tracking-[0.3em]">{title}</span>
        <button
            onClick={copy}
            className="text-[9px] font-black text-white uppercase tracking-widest hover:text-[#00C7E8] transition-colors"
        >
            {copied ? "✓ Copied" : "Copy Prompt"}
        </button>
      </div>
      <div className="p-8">
        <p className="text-slate-300 font-mono text-sm leading-relaxed whitespace-pre-wrap">{prompt}</p>
      </div>
    </div>
  );
}

// Legacy Affiliate Card Backup
export function AffiliateCard({ name, rating, pros, link, image, description }) {
  return (
    <div className="my-12 bg-white rounded-[2.5rem] border-2 border-slate-100 p-8 md:p-12 shadow-xl hover:border-[#0878F9] transition-all relative overflow-hidden group">
      <div className="absolute top-0 right-0 bg-[#0878F9] text-white px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-bl-2xl">
        Editor&apos;s Choice
      </div>

      <div className="flex flex-col md:flex-row gap-10 items-center">
        {image && (
            <div className="w-32 h-32 flex-shrink-0 bg-slate-50 rounded-3xl border border-slate-100 p-4">
                <img src={image} alt={name} loading="lazy" decoding="async" className="w-full h-full object-contain" />
            </div>
        )}
        <div className="flex-grow">
            <div className="flex items-center gap-4 mb-2">
                <h3 className="text-2xl font-black brand-header text-[#0B1739]">{name}</h3>
                <div className="flex text-[#0878F9] text-xs">
                    {[...Array(5)].map((_, i) => (
                        <span key={i}>{i < rating ? "★" : "☆"}</span>
                    ))}
                </div>
            </div>
            <p className="text-slate-500 text-sm font-medium mb-6">{description}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {pros?.map((pro, i) => (
                    <div key={i} className="flex items-center gap-2 text-[10px] font-bold text-slate-700 uppercase tracking-widest">
                        <span className="text-[#0878F9]">✓</span> {pro}
                    </div>
                ))}
            </div>
            <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-[#0878F9] text-white px-10 py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-[#0660c8] transition-all shadow-xl shadow-blue-500/20"
            >
                Get Started with {name} →
            </a>
        </div>
      </div>
    </div>
  );
}

// 5. Hybrid Social / Media Embed (URL Auto-Detect + Raw Embed Code)
function detectEmbedPlatform(url = '', explicitPlatform = 'auto') {
  if (explicitPlatform && explicitPlatform !== 'auto') return explicitPlatform;
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('twitter.com') || lower.includes('x.com')) return 'twitter';
  if (lower.includes('instagram.com')) return 'instagram';
  if (lower.includes('facebook.com') || lower.includes('fb.watch')) return 'facebook';
  if (lower.includes('linkedin.com')) return 'linkedin';
  if (lower.includes('tiktok.com')) return 'tiktok';
  return 'custom';
}

function getYouTubeId(url = '') {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0];
    if (u.pathname.includes('/shorts/')) return u.pathname.split('/shorts/')[1]?.split('/')[0];
    if (u.pathname.includes('/embed/')) return u.pathname.split('/embed/')[1]?.split('/')[0];
    if (u.pathname.includes('/live/')) return u.pathname.split('/live/')[1]?.split('/')[0];
    return u.searchParams.get('v');
  } catch {
    return null;
  }
}

function getTikTokId(url = '') {
  const match = url.match(/\/video\/(\d+)/);
  return match ? match[1] : null;
}

function loadExternalScript(src, onLoad) {
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) {
    if (existing.dataset.loaded === 'true') {
      if (onLoad) onLoad();
    } else if (onLoad) {
      existing.addEventListener('load', onLoad, { once: true });
    }
    return;
  }
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.charset = 'utf-8';
  script.addEventListener('load', () => {
    script.dataset.loaded = 'true';
    if (onLoad) onLoad();
  });
  document.body.appendChild(script);
}

export function SocialEmbed({ platform = 'auto', url, embedCode, caption }) {
  const wrapperRef = useRef(null);
  const customContainerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  const hasCustomCode = Boolean(embedCode && embedCode.trim().length > 0);
  const detected = url ? detectEmbedPlatform(url, platform) : 'custom';

  useEffect(() => {
    if (!hasCustomCode && !url) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timer = setTimeout(() => setIsVisible(true), 0);
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    if (wrapperRef.current) observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, [hasCustomCode, url]);

  // Execute custom HTML embed code & re-initialize scripts safely
  useEffect(() => {
    if (!isVisible || !hasCustomCode || !customContainerRef.current) return;

    const container = customContainerRef.current;
    container.innerHTML = embedCode;

    // React/innerHTML does not execute <script> tags automatically; recreate them
    const scripts = Array.from(container.querySelectorAll('script'));
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) =>
        newScript.setAttribute(attr.name, attr.value)
      );
      if (oldScript.innerHTML) {
        newScript.appendChild(document.createTextNode(oldScript.innerHTML));
      }
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    });

    // Re-parse if official SDKs are already loaded on the page
    if (window.twttr?.widgets?.load) window.twttr.widgets.load(container);
    if (window.instgrm?.Embeds?.process) window.instgrm.Embeds.process();
    if (window.FB?.XFBML?.parse) window.FB.XFBML.parse(container);
  }, [isVisible, hasCustomCode, embedCode]);

  // Load official widget scripts for URL-based embeds
  useEffect(() => {
    if (!isVisible || hasCustomCode || !url) return;

    if (detected === 'twitter') {
      loadExternalScript('https://platform.twitter.com/widgets.js', () => {
        if (window.twttr?.widgets?.load && wrapperRef.current) {
          window.twttr.widgets.load(wrapperRef.current);
        }
      });
    } else if (detected === 'instagram') {
      loadExternalScript('https://www.instagram.com/embed.js', () => {
        if (window.instgrm?.Embeds?.process) {
          window.instgrm.Embeds.process();
        }
      });
    } else if (detected === 'tiktok') {
      loadExternalScript('https://www.tiktok.com/embed.js', () => {
        if (window.tiktokEmbed?.lib?.render && wrapperRef.current) {
          const el = wrapperRef.current.querySelector('.tiktok-embed');
          if (el) window.tiktokEmbed.lib.render([el]);
        }
      });
    }
  }, [isVisible, hasCustomCode, url, detected]);

  if (!hasCustomCode && !url) return null;

  const renderUrlEmbed = () => {
    if (!url) return null;

    if (detected === 'youtube') {
      const videoId = getYouTubeId(url);
      if (videoId) {
        return (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-lg bg-slate-900">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title={caption || 'YouTube video embed'}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        );
      }
    }

    if (detected === 'twitter') {
      const normalizedUrl = url.replace(/^https?:\/\/(www\.)?x\.com\//i, 'https://twitter.com/');
      return (
        <div className="flex justify-center w-full overflow-hidden">
          <blockquote className="twitter-tweet" data-dnt="true">
            <a href={normalizedUrl} target="_blank" rel="noopener noreferrer">
              View post on X: {url}
            </a>
          </blockquote>
        </div>
      );
    }

    if (detected === 'instagram') {
      const cleanUrl = url.split('?')[0].replace(/\/?$/, '/');
      return (
        <div className="flex justify-center w-full overflow-hidden">
          <blockquote
            className="instagram-media w-full max-w-[540px]"
            data-instgrm-permalink={cleanUrl}
            data-instgrm-version="14"
          >
            <a href={cleanUrl} target="_blank" rel="noopener noreferrer">
              View post on Instagram
            </a>
          </blockquote>
        </div>
      );
    }

    if (detected === 'facebook') {
      const isVideo = url.includes('/videos/') || url.includes('/reel/') || url.includes('fb.watch');
      const pluginEndpoint = isVideo ? 'video.php' : 'post.php';
      const pluginSrc = `https://www.facebook.com/plugins/${pluginEndpoint}?href=${encodeURIComponent(url)}&show_text=true&width=500`;
      return (
        <div className="flex justify-center w-full overflow-x-auto">
          <iframe
            src={pluginSrc}
            title={caption || 'Facebook embed'}
            className="w-full max-w-[500px] min-h-[380px] border-0 rounded-xl bg-white shadow-sm"
            scrolling="no"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>
      );
    }

    if (detected === 'tiktok') {
      const videoId = getTikTokId(url);
      return (
        <div className="flex justify-center w-full overflow-hidden">
          <blockquote
            className="tiktok-embed"
            cite={url}
            data-video-id={videoId || undefined}
            style={{ maxWidth: '605px', minWidth: '325px' }}
          >
            <section>
              <a href={url} target="_blank" rel="noopener noreferrer">
                View video on TikTok
              </a>
            </section>
          </blockquote>
        </div>
      );
    }

    if (detected === 'linkedin' && url.includes('/embed/')) {
      return (
        <div className="flex justify-center w-full">
          <iframe
            src={url}
            title={caption || 'LinkedIn embed'}
            className="w-full max-w-[550px] min-h-[450px] border-0 rounded-xl bg-white shadow-sm"
            allowFullScreen
            loading="lazy"
          />
        </div>
      );
    }

    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="block p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:border-[#0878F9] transition-colors text-sm font-bold text-[#0878F9] break-all"
      >
        View Embedded Content ↗ ({url})
      </a>
    );
  };

  return (
    <figure ref={wrapperRef} className="my-10 w-full flex flex-col items-center">
      <div className="w-full max-w-2xl mx-auto">
        {!isVisible ? (
          <div className="w-full h-48 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-xs font-bold uppercase tracking-widest text-slate-400">
            Loading embed...
          </div>
        ) : hasCustomCode ? (
          <div
            ref={customContainerRef}
            className="w-full flex justify-center overflow-x-auto [&_iframe]:max-w-full [&_iframe]:rounded-xl"
          />
        ) : (
          renderUrlEmbed()
        )}
      </div>
      {caption && (
        <figcaption className="mt-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

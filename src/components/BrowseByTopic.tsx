import Link from "next/link";
import {
  Search,
  Megaphone,
  Share2,
  BarChart3,
  Sparkles,
  TrendingUp,
  FileText,
  Compass,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

export interface TopicCategory {
  _id?: string;
  title: string;
  slug: { current: string };
  description?: string | null;
  articleCount?: number;
}

interface TopicVisualConfig {
  Icon: LucideIcon;
  iconBoxClass: string;
}

const TOPIC_VISUALS: Record<string, TopicVisualConfig> = {
  seo: {
    Icon: Search,
    iconBoxClass:
      "bg-blue-50/80 text-[#0878F9] border-blue-100 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900/60",
  },
  "paid-advertising": {
    Icon: Megaphone,
    iconBoxClass:
      "bg-amber-50/80 text-amber-600 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/60",
  },
  "social-media": {
    Icon: Share2,
    iconBoxClass:
      "bg-violet-50/80 text-violet-600 border-violet-100 dark:bg-violet-950/40 dark:text-violet-400 dark:border-violet-900/60",
  },
  analytics: {
    Icon: BarChart3,
    iconBoxClass:
      "bg-teal-50/80 text-teal-600 border-teal-100 dark:bg-teal-950/40 dark:text-teal-400 dark:border-teal-900/60",
  },
  "ai-marketing": {
    Icon: Sparkles,
    iconBoxClass:
      "bg-sky-50/80 text-sky-600 border-sky-100 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-900/60",
  },
  "ai-seo": {
    Icon: Sparkles,
    iconBoxClass:
      "bg-sky-50/80 text-sky-600 border-sky-100 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-900/60",
  },
  "ai-search": {
    Icon: Sparkles,
    iconBoxClass:
      "bg-sky-50/80 text-sky-600 border-sky-100 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-900/60",
  },
  "digital-marketing": {
    Icon: TrendingUp,
    iconBoxClass:
      "bg-emerald-50/80 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/60",
  },
  "content-marketing": {
    Icon: FileText,
    iconBoxClass:
      "bg-rose-50/80 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/60",
  },
};

const DEFAULT_VISUAL: TopicVisualConfig = {
  Icon: Compass,
  iconBoxClass:
    "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

export default function BrowseByTopic({
  categories = [],
}: {
  categories: TopicCategory[];
}) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="mb-16 md:mb-24" aria-labelledby="browse-by-topic-heading">
      <div className="mb-8 px-1 sm:px-2">
        <h2
          id="browse-by-topic-heading"
          className="text-xl sm:text-2xl font-black tracking-tight text-[#0B1739] dark:text-slate-100 brand-header"
        >
          Browse by Topic
        </h2>
        <p className="mt-2 text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400 max-w-2xl">
          Explore practical guides, industry updates and marketing insights.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
        {categories.slice(0, 6).map((cat) => {
          const slug = cat.slug?.current || "";
          const { Icon, iconBoxClass } = TOPIC_VISUALS[slug] || DEFAULT_VISUAL;
          const count = typeof cat.articleCount === "number" ? cat.articleCount : 0;

          return (
            <Link
              key={slug}
              href={`/category/${slug}`}
              className="group h-full flex flex-col justify-between rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 transition-colors duration-200 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
            >
              <div>
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center mb-4 ${iconBoxClass}`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </div>

                <h3 className="text-[15px] sm:text-base font-extrabold brand-header leading-snug text-[#0B1739] dark:text-slate-100 group-hover:text-[#0878F9] dark:group-hover:text-[#00C7E8] transition-colors duration-200">
                  {cat.title}
                </h3>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {count} {count === 1 ? "Article" : "Articles"}
                </span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-[#0878F9] dark:group-hover:text-[#00C7E8] group-hover:translate-x-0.5 transition-all duration-200 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

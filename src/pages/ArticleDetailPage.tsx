import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateShort } from '../utils/commerce';

export const ArticleDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { store, navigate, language, t } = useApp();
  const article = store.articles.find((a) => a.slug === slug && a.status === 'Published');

  useEffect(() => {
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') ?? '';

    if (article) {
      const title = language === 'sw' ? article.titleSw : article.titleEn;
      const excerpt = language === 'sw' ? article.excerptSw : article.excerptEn;
      document.title = `${title} — ${store.settings.brandName}`;
      metaDesc?.setAttribute('content', excerpt);
    }

    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
    };
  }, [article, language, store.settings.brandName]);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0A2540]">Article not found</h1>
        <button
          type="button"
          onClick={() => navigate('/insights')}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[#00D4FF] px-4 text-sm font-semibold text-[#0A2540]"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.insights.backToInsights}
        </button>
      </div>
    );
  }

  const title = language === 'sw' ? article.titleSw : article.titleEn;
  const excerpt = language === 'sw' ? article.excerptSw : article.excerptEn;
  const paragraphs = language === 'sw' ? article.bodySw : article.bodyEn;
  const ctaLabel =
    language === 'sw'
      ? article.relatedLabelSw ?? t.nav.services
      : article.relatedLabelEn ?? t.nav.services;

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-8">
      <button
        type="button"
        onClick={() => navigate('/insights')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#335C67] hover:text-[#0A2540]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {t.insights.backToInsights}
      </button>

      <header className="space-y-4 border-b border-[#E2E8F0] pb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono font-semibold text-[#335C67]">{article.category}</span>
          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
          <span className="font-mono text-[#64748B]">
            {formatDateShort(article.publishedAt, language)}
          </span>
          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
          <span className="inline-flex items-center gap-1 font-mono text-[#64748B]">
            <Clock className="w-3.5 h-3.5" />
            {article.readTimeMin} {t.insights.minRead}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540] leading-tight">
          {title}
        </h1>
        <p className="text-base text-[#335C67] leading-relaxed">{excerpt}</p>
        <p className="text-xs font-medium text-[#64748B]">{article.author}</p>
      </header>

      <div className="space-y-5 text-[15px] text-[#335C67] leading-relaxed">
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[#F8FAFC]">
        <div className="space-y-1">
          <p className="text-sm font-bold">
            {language === 'sw' ? 'Unahitaji msaada wa utekelezaji?' : 'Need help implementing this?'}
          </p>
          <p className="text-xs text-[#94A3B8]">
            {language === 'sw'
              ? 'Timu yetu ya kihandisi iko tayari kukusaidia.'
              : 'Our engineering team can configure and support your deployment.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(article.relatedRoute ?? '/services')}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#00D4FF] px-4 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] whitespace-nowrap"
        >
          {ctaLabel}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};

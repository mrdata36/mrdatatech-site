import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PortfolioProject } from '../types';
import {
  EASE_ENGINEERING,
  SpotlightCard,
  StatusLabel,
} from '../components/MotionPrimitives';

const PORTFOLIO_FILTERS = ['All', 'Software', 'Websites', 'Networking', 'Security', 'Graphics & Motion'] as const;

export const PortfolioPage: React.FC = () => {
  const { store, t, language, openBookingModal } = useApp();
  const [filter, setFilter] = useState<string>('All');
  const [selected, setSelected] = useState<PortfolioProject | null>(null);

  const visibleProjects = useMemo(() => {
    if (filter === 'All') return store.projects;
    return store.projects.filter((p) => p.category === filter);
  }, [filter, store.projects]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-10">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
          {t.portfolio.title}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">{t.portfolio.subtitle}</p>
      </div>

      {/* Category Filters */}
      <div
        role="tablist"
        aria-label="Portfolio categories"
        className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1 w-fit"
      >
        {PORTFOLIO_FILTERS.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setFilter(cat)}
              className={`relative px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="portfolio-filter-pill"
                  transition={{ duration: 0.24, ease: EASE_ENGINEERING }}
                  className="absolute inset-0 rounded-md bg-white shadow-xs"
                />
              )}
              <span className="relative z-10">{cat === 'All' ? t.software.allCategories : cat}</span>
            </button>
          );
        })}
      </div>

      {/* Project Grid */}
      {visibleProjects.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-12 text-center space-y-3">
          <p className="text-sm text-[#64748B]">
            No published entries in {filter} yet. Real projects will appear here as they are scoped or delivered.
          </p>
          <button
            type="button"
            onClick={() => setFilter('All')}
            className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs font-semibold text-[#0A2540]"
          >
            {t.software.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <SpotlightCard key={project.id} className="p-6 flex flex-col justify-between gap-6 shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <StatusLabel status={project.status} />
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] text-[#335C67]">{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] tabular-nums">{project.year}</span>
                </div>
                <h2 className="text-xl font-bold text-[#0A2540]">{project.title}</h2>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {language === 'sw' ? project.summarySw : project.summaryEn}
                </p>
                <p className="font-mono text-[11px] text-[#94A3B8] pt-1">
                  {project.techStack.join(' · ')}
                </p>
              </div>

              <div className="border-t border-[#E2E8F0] pt-4 flex items-center justify-between">
                <span className="text-xs text-[#64748B]">{project.capabilitiesEn.length} deliverables</span>
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2540] hover:text-[#335C67] underline decoration-[#00D4FF] decoration-2 underline-offset-4"
                >
                  {t.portfolio.inspectCase}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}

      {/* Case Study Slide-Over Drawer */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="portfolio-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs"
          />
        )}
        {selected && (
          <motion.aside
            key="portfolio-panel"
            initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: EASE_ENGINEERING }}
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-xl flex-col border-l border-[#E2E8F0] bg-[#F8FAFC] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] bg-white px-6 py-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <StatusLabel status={selected.status} />
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-[#335C67]">{selected.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] tabular-nums">{selected.year}</span>
                  </div>
                  <h2 className="text-xl font-bold text-[#0A2540]">{selected.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close case study drawer"
                  className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:text-[#0A2540]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                <section className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#335C67]">{t.portfolio.problem}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {language === 'sw' ? selected.problemSw : selected.problemEn}
                  </p>
                </section>

                <section className="space-y-2 border-t border-[#E2E8F0] pt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#335C67]">{t.portfolio.solution}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {language === 'sw' ? selected.solutionSw : selected.solutionEn}
                  </p>
                </section>

                <section className="space-y-3 border-t border-[#E2E8F0] pt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#335C67]">
                    {t.portfolio.capabilities}
                  </h3>
                  <ul className="space-y-2 text-sm text-[#0A2540]">
                    {(language === 'sw' ? selected.capabilitiesSw : selected.capabilitiesEn).map((cap) => (
                      <li key={cap} className="flex items-start gap-2.5">
                        <span className="font-mono font-bold text-[#00BFE6]">—</span>
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-2 border-t border-[#E2E8F0] pt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#335C67]">{t.portfolio.techStack}</h3>
                  <p className="font-mono text-xs text-[#64748B]">
                    {selected.techStack.join(' · ')}
                  </p>
                </section>
              </div>

              <div className="border-t border-[#E2E8F0] bg-white px-6 py-4">
                <button
                  type="button"
                  onClick={() => {
                    const name = selected.title;
                    setSelected(null);
                    openBookingModal(`Similar to: ${name}`);
                  }}
                  className="h-11 w-full rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
                >
                  {t.portfolio.requestSimilar}
                </button>
              </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { Reveal } from './Reveal';

export function PortfolioSection({ projects = [], isRevealed, sectionRef, revealRef }) {
  const [activeFilter, setActiveFilter] = useState('All');

  const filterTabs = useMemo(() => {
    const counts = {
      All: projects.length,
      'Full-Stack': projects.filter((p) =>
        `${p.category || ''} ${p.role || ''}`.toLowerCase().includes('full-stack')
      ).length,
      'Distributed Systems': projects.filter((p) =>
        `${p.category || ''}`.toLowerCase().includes('distributed')
      ).length,
      'Backend & Cloud': projects.filter((p) =>
        `${p.category || ''} ${(p.techStack || []).join(' ')}`.toLowerCase().match(/backend|aws|docker|spring/)
      ).length,
    };

    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([label, count]) => ({ label, count }));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projects;
    if (activeFilter === 'Full-Stack') {
      return projects.filter((p) =>
        `${p.category || ''} ${p.role || ''}`.toLowerCase().includes('full-stack')
      );
    }
    if (activeFilter === 'Distributed Systems') {
      return projects.filter((p) =>
        `${p.category || ''}`.toLowerCase().includes('distributed')
      );
    }
    if (activeFilter === 'Backend & Cloud') {
      return projects.filter((p) =>
        `${p.category || ''} ${(p.techStack || []).join(' ')}`.toLowerCase().match(/backend|aws|docker|spring/)
      );
    }
    return projects;
  }, [projects, activeFilter]);

  const getHostname = (url) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  return (
    <section id="portfolio" ref={sectionRef} className="py-section-margin section-anchor">
      <div
        ref={revealRef}
        className={`transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        <div className="text-center mb-10">
          <span className="font-label-caps text-xs text-primary mb-3 block tracking-[0.4em]">LATEST WORKS</span>
          <h3 className="font-headline-md text-3xl sm:text-4xl font-bold text-on-surface mb-3">
            Featured <span className="text-primary neon-text-glow">Projects</span>
          </h3>
          <p className="font-body-md text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto">
            Production web platforms, microservices architectures, and fault-tolerant systems.
          </p>
        </div>

        {/* ── Category Filter Tabs ── */}
        {filterTabs.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2.5 mb-12">
            {filterTabs.map(({ label, count }) => {
              const isActive = activeFilter === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveFilter(label)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-label-caps transition-all cursor-pointer ${
                    isActive
                      ? 'bg-primary text-on-primary font-bold shadow-[0_0_18px_rgba(0,210,255,0.45)] scale-105'
                      : 'bg-white/5 border border-white/10 text-on-surface-variant hover:bg-white/10 hover:text-on-surface'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-black/20 text-on-primary' : 'bg-white/10 text-on-surface-variant'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-10 max-w-6xl mx-auto">
          {filteredProjects.map((project, i) => {
            const isEven = i % 2 === 0;
            const hasLiveUrl = Boolean(project.liveUrl);
            const isPlaceholderLive = project.liveUrl === '#';
            const isRealLive = hasLiveUrl && !isPlaceholderLive;
            const hasGithubUrl = Boolean(project.githubUrl && project.githubUrl !== '#');

            return (
              <Reveal key={project.title ?? i} delay={60} direction={i % 2 === 0 ? 'up' : 'scale'}>
                <article
                  className="group glass-card rounded-3xl border border-white/10 overflow-hidden transition-all duration-500 hover:border-primary/40 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(0,210,255,0.14)]"
                >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  {/* ── Project Details Column ── */}
                  <div
                    className={`lg:col-span-6 p-7 sm:p-9 md:p-11 flex flex-col justify-between gap-6 ${
                      isEven ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="space-y-5">
                      {/* Category Eyebrow + Live Pill */}
                      <div className="flex flex-wrap items-center gap-3">
                        {project.category && (
                          <span className="inline-block font-label-caps text-[11px] text-primary tracking-[0.25em] uppercase">
                            {project.category}
                          </span>
                        )}
                        {isRealLive && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-label-caps text-emerald-300 uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                            Live
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h4 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight group-hover:text-primary transition-colors">
                        {project.title}
                      </h4>

                      {/* Summary */}
                      {project.description && (
                        <p className="font-body-md text-sm sm:text-base text-on-surface-variant leading-relaxed">
                          {project.description}
                        </p>
                      )}

                      {/* Key Highlights */}
                      {Array.isArray(project.highlights) && project.highlights.length > 0 && (
                        <ul className="space-y-2.5 pt-1">
                          {project.highlights.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed">
                              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary shrink-0 shadow-[0_0_8px_rgba(0,210,255,0.8)]" />
                              <span className="text-on-surface-variant">
                                {item.label && (
                                  <strong className="text-on-surface font-semibold">{item.label}: </strong>
                                )}
                                {item.text}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Tech Stack + Action Buttons */}
                    <div className="space-y-5 pt-2">
                      {Array.isArray(project.techStack) && project.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {project.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="px-3.5 py-1 rounded-full text-xs font-label-caps bg-white/5 border border-white/10 text-on-surface-variant hover:border-primary/40 hover:text-primary transition-colors"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {(hasLiveUrl || hasGithubUrl) && (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {hasLiveUrl && (
                            <a
                              href={project.liveUrl}
                              target={isPlaceholderLive ? undefined : '_blank'}
                              rel={isPlaceholderLive ? undefined : 'noopener noreferrer'}
                              onClick={isPlaceholderLive ? (e) => e.preventDefault() : undefined}
                              aria-disabled={isPlaceholderLive ? 'true' : undefined}
                              title={isPlaceholderLive ? 'Live demo URL coming soon' : `Open ${project.title} live demo`}
                              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-label-caps font-bold transition-all ${
                                isPlaceholderLive
                                  ? 'bg-primary/20 text-primary border border-primary/30 cursor-default'
                                  : 'bg-primary text-on-primary neon-glow hover:scale-105 hover:shadow-[0_0_24px_rgba(0,210,255,0.6)] cursor-pointer'
                              }`}
                            >
                              <span>{isPlaceholderLive ? 'Live preview' : 'Live demo'}</span>
                              <span className="material-symbols-outlined text-sm">arrow_outward</span>
                            </a>
                          )}

                          {hasGithubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-label-caps font-semibold border border-white/15 bg-white/5 text-on-surface hover:border-primary/50 hover:text-primary transition-all"
                            >
                              <span>GitHub</span>
                              <span className="material-symbols-outlined text-sm">code</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ── Visual Preview Column ── */}
                  <div
                    className={`lg:col-span-6 relative p-6 sm:p-8 md:p-10 flex flex-col items-center justify-center gap-5 overflow-hidden bg-surface-container/40 border-t lg:border-t-0 ${
                      isEven ? 'lg:order-2 lg:border-l border-white/10' : 'lg:order-1 lg:border-r border-white/10'
                    }`}
                  >
                    {/* Subtle Cyan Ambient Glow */}
                    <div
                      className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-75 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 50%, rgba(0, 210, 255, 0.16) 0%, rgba(0, 210, 255, 0.04) 45%, transparent 75%)',
                      }}
                    />

                    {/* Optional Architecture / Flow Pipeline */}
                    {Array.isArray(project.pipeline) && project.pipeline.length > 0 && (
                      <div className="relative z-10 flex items-center justify-center flex-wrap gap-y-2 w-full max-w-lg">
                        {project.pipeline.map((step, stepIdx) => (
                          <React.Fragment key={step}>
                            <span className="px-3 py-1 rounded-full text-[11px] font-label-caps bg-surface-container-high/90 border border-white/15 text-on-surface shadow-sm group-hover:border-primary/35 transition-colors">
                              {step}
                            </span>
                            {stepIdx < project.pipeline.length - 1 && (
                              <span className="w-5 sm:w-7 h-px bg-primary/40 mx-1 relative overflow-visible">
                                <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    )}

                    {/* Framed Project Preview */}
                    <div className="relative z-10 w-full rounded-2xl overflow-hidden border border-white/15 bg-background/85 shadow-[0_20px_50px_rgba(0,0,0,0.45)] group-hover:border-primary/35 transition-colors duration-500">
                      {/* Minimal Window Chrome */}
                      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-surface-container-high/80 border-b border-white/10">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                          <span className="w-2.5 h-2.5 rounded-full bg-primary/70" />
                          <span className="ml-2 text-[10px] font-label-caps text-on-surface-variant/80 truncate">
                            {isRealLive ? getHostname(project.liveUrl) : project.title}
                          </span>
                        </div>

                        {isRealLive && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-label-caps text-primary hover:underline shrink-0"
                          >
                            <span>Visit</span>
                            <span className="material-symbols-outlined text-xs">open_in_new</span>
                          </a>
                        )}
                      </div>

                      <div className="relative aspect-[16/10] overflow-hidden">
                        {project.imageUrl ? (
                          <img
                            src={project.imageUrl}
                            alt={`${project.title} — ${project.category} preview`}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full p-5 sm:p-6 flex flex-col justify-between bg-gradient-to-br from-surface-container via-background to-surface-container-high relative">
                            {/* Subtle Blueprint Grid */}
                            <div
                              className="absolute inset-0 opacity-20 group-hover:opacity-35 transition-opacity duration-500 pointer-events-none"
                              style={{
                                backgroundImage:
                                  'linear-gradient(to right, rgba(0,210,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,210,255,0.18) 1px, transparent 1px)',
                                backgroundSize: '28px 28px',
                              }}
                            />

                            {/* Top Role Badge */}
                            <div className="relative z-10 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-[10px] font-label-caps text-primary">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                {project.role || project.category}
                              </span>
                              <span className="material-symbols-outlined text-primary/60 text-lg group-hover:rotate-12 group-hover:text-primary transition-all duration-500">
                                deployed_code
                              </span>
                            </div>

                            {/* Center Architecture / Metrics Grid */}
                            {Array.isArray(project.metrics) && project.metrics.length > 0 && (
                              <div className="relative z-10 grid grid-cols-3 gap-2.5 my-auto">
                                {project.metrics.map((m) => (
                                  <div
                                    key={m.label}
                                    className="p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm group-hover:border-primary/35 group-hover:-translate-y-0.5 transition-all duration-300"
                                  >
                                    <div className="text-[9px] font-label-caps text-on-surface-variant uppercase tracking-wider mb-1">
                                      {m.label}
                                    </div>
                                    <div className="text-xs sm:text-sm font-bold text-primary truncate">
                                      {m.value}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Bottom Terminal-Style Summary */}
                            <div className="relative z-10 flex items-center justify-between text-[10px] font-label-caps text-on-surface-variant/80 border-t border-white/10 pt-3">
                              <span className="truncate">
                                stack://{(project.techStack || []).slice(0, 3).join(' · ')}
                              </span>
                              <span className={`shrink-0 ml-2 ${isRealLive ? 'text-emerald-400' : 'text-primary'}`}>
                                {isRealLive ? '● ONLINE' : 'READY'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Optional Preview Caption */}
                    {project.previewCaption && (
                      <p className="relative z-10 font-label-caps text-[10px] tracking-[0.25em] uppercase text-on-surface-variant/75 text-center">
                        {project.previewCaption}
                      </p>
                    )}
                  </div>
                </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

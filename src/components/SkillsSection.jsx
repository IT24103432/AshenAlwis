import { useState, useMemo } from 'react';
import { Reveal } from './Reveal';

export function SkillsSection({
  skillCategories = [],
  isRevealed,
  sectionRef,
  revealRef,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState(null);

  const totalSkillCount = useMemo(
    () => skillCategories.reduce((acc, cat) => acc + (cat.items?.length || 0), 0),
    [skillCategories]
  );

  const visibleCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skillCategories
      .filter((cat) => activeCategory === 'all' || cat.id === activeCategory)
      .map((cat) => {
        if (!q) return cat;
        const matchedItems = (cat.items || []).filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.note.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
        );
        return { ...cat, items: matchedItems };
      })
      .filter((cat) => (cat.items || []).length > 0);
  }, [skillCategories, activeCategory, searchQuery]);

  const handleSelectSkill = (item, cat) => {
    setSelectedSkill((prev) =>
      prev?.name === item.name && prev?.categoryTitle === cat.title
        ? null
        : { ...item, categoryTitle: cat.title, icon: cat.icon }
    );
  };

  return (
    <section id="skills" ref={sectionRef} className="py-section-margin section-anchor">
      <div
        ref={revealRef}
        className={`transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {/* ── Header ── */}
        <div className="text-center mb-10">
          <span className="font-label-caps text-xs text-primary mb-3 block tracking-[0.4em]">
            TECHNICAL EXPERTISE
          </span>
          <h3 className="font-headline-md text-3xl sm:text-4xl font-bold text-on-surface mb-3">
            Technical <span className="text-primary neon-text-glow">Skills</span>
          </h3>
          <p className="font-body-md text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto">
            Click any skill below to inspect how I apply it across projects, coursework, and cloud deployments.
          </p>
        </div>

        {/* ── Search + Category Filter Bar ── */}
        <div className="max-w-5xl mx-auto mb-8 space-y-4">
          {/* Search Input */}
          <div className="relative max-w-md mx-auto">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-primary/70 text-lg pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter skills (e.g. React, AWS, OpenGL, Spring)..."
              aria-label="Filter technical skills"
              className="w-full pl-11 pr-10 py-2.5 rounded-full bg-white/5 border border-white/10 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm text-on-surface placeholder-on-surface-variant/50 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear skill search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-label-caps transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-primary text-on-primary font-bold shadow-[0_0_18px_rgba(0,210,255,0.45)] scale-105'
                  : 'bg-white/5 border border-white/10 text-on-surface-variant hover:bg-white/10 hover:text-on-surface'
              }`}
            >
              <span>All Domains</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeCategory === 'all' ? 'bg-black/20 text-on-primary' : 'bg-white/10 text-on-surface-variant'
                }`}
              >
                {totalSkillCount}
              </span>
            </button>

            {skillCategories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-label-caps transition-all cursor-pointer ${
                    isActive
                      ? 'bg-primary text-on-primary font-bold shadow-[0_0_18px_rgba(0,210,255,0.45)] scale-105'
                      : 'bg-white/5 border border-white/10 text-on-surface-variant hover:bg-white/10 hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{cat.icon}</span>
                  <span>{cat.title}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-black/20 text-on-primary' : 'bg-white/10 text-on-surface-variant'
                    }`}
                  >
                    {cat.items?.length || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Interactive Skill Category Grid ── */}
        {visibleCategories.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-12 glass-card rounded-2xl border border-white/10">
            <span className="material-symbols-outlined text-3xl text-primary/60 mb-2">search_off</span>
            <p className="text-sm text-on-surface-variant">
              No skills matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-3 text-xs font-label-caps text-primary hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div
            className={`grid gap-6 mx-auto ${
              visibleCategories.length === 1
                ? 'grid-cols-1 max-w-3xl'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-6xl'
            }`}
          >
            {visibleCategories.map((cat, idx) => (
              <Reveal key={cat.id} delay={(idx % 3) * 90} direction="up" className="h-full">
                <div
                  className="h-full glass-card rounded-2xl border border-white/10 p-6 flex flex-col justify-between gap-5 hover:border-primary/35 transition-all duration-300"
                >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-lg">{cat.icon}</span>
                      </div>
                      <h4 className="font-headline-md text-base font-bold text-on-surface">
                        {cat.title}
                      </h4>
                    </div>
                    <span className="text-[10px] font-label-caps text-on-surface-variant px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                      {cat.items.length}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant/85 leading-relaxed mb-4">
                    {cat.summary}
                  </p>
                </div>

                {/* Clickable Floating Skill Pills */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2.5 py-1.5">
                    {cat.items.map((item, itemIdx) => {
                      const isSelected =
                        selectedSkill?.name === item.name &&
                        selectedSkill?.categoryTitle === cat.title;
                      const floatDuration = `${3.4 + ((itemIdx + idx) % 4) * 0.55}s`;
                      const floatDelay = `-${((itemIdx * 0.75 + idx * 0.4) % 4).toFixed(2)}s`;
                      const floatDir = (itemIdx + idx) % 2 === 0 ? 'normal' : 'reverse';
                      return (
                        <button
                          key={`${cat.id}-${item.name}`}
                          type="button"
                          onClick={() => handleSelectSkill(item, cat)}
                          style={
                            isSelected
                              ? undefined
                              : {
                                  animationDuration: floatDuration,
                                  animationDelay: floatDelay,
                                  animationDirection: floatDir,
                                }
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-label-caps transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-primary text-on-primary font-bold shadow-[0_0_14px_rgba(0,210,255,0.5)] scale-[1.04]'
                              : 'skill-pill-float bg-white/5 border border-white/10 text-on-surface-variant hover:border-primary/50 hover:text-primary hover:bg-primary/10 hover:scale-105'
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>

                  {selectedSkill?.categoryTitle === cat.title && (
                    <p className="text-xs text-primary/90 bg-primary/10 border border-primary/25 rounded-xl px-3 py-2 leading-relaxed">
                      <strong className="text-on-surface">{selectedSkill.name}:</strong> {selectedSkill.note}
                    </p>
                  )}
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

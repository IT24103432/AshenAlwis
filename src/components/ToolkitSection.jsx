import React, { useState, useMemo } from 'react';
import { techIcons } from './TechIcons';
import { Reveal } from './Reveal';

export function ToolkitSection({ toolkit = [], developmentPhilosophy = [], isRevealed, sectionRef, revealRef }) {

  const [activeCategory, setActiveCategory] = useState('All Tools');

  /* Calculate category counts */
  const categoryCounts = useMemo(() => {
    const counts = { 'All Tools': toolkit.length };
    toolkit.forEach(item => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [toolkit]);

  const categories = ['All Tools', 'Frontend', 'Design', 'Backend', 'Database'];

  /* Filtered items */
  const filteredTools = useMemo(() => {
    if (activeCategory === 'All Tools') return toolkit;
    return toolkit.filter(item => item.category === activeCategory);
  }, [toolkit, activeCategory]);

  return (
    <section id="toolkit" ref={sectionRef} className="py-section-margin section-anchor">
      <div
        ref={revealRef}
        className={`transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {/* ── Section Header ── */}
        <div className="text-center mb-12">
          <h3 className="font-headline-lg text-4xl sm:text-5xl font-extrabold text-on-surface mb-3 inline-block relative">
            My <span className="text-primary neon-text-glow">Toolkit</span>
            <div className="h-1 w-16 bg-primary rounded-full mx-auto mt-2 shadow-[0_0_12px_rgba(0,210,255,0.8)]" />
          </h3>
          <p className="font-body-lg text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto mt-3">
            Technologies and tools I use to bring ideas to life, from frontend development to backend systems and design.
          </p>
        </div>

        {/* ── Category Filter Tabs ── */}
        <div className="flex flex-wrap justify-center items-center gap-3 mb-16 px-2">
          {categories.map(cat => {
            const isActive = activeCategory === cat;
            const count = categoryCounts[cat] || 0;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full text-xs font-label-caps tracking-wide transition-all duration-300 cursor-pointer ${isActive
                  ? 'bg-primary text-on-primary font-bold shadow-[0_0_20px_rgba(0,210,255,0.5)] scale-105'
                  : 'bg-white/5 border border-white/10 text-on-surface-variant hover:bg-white/10 hover:text-on-surface'
                  }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive
                    ? 'bg-black/20 text-on-primary'
                    : 'bg-white/10 text-on-surface-variant'
                    }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Hexagonal Cards Grid ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-y-10 gap-x-4 max-w-6xl mx-auto items-center justify-items-center mb-20">
          {filteredTools.map((tool, i) => (
            <div
              key={tool.name}
              className="flex flex-col items-center group cursor-pointer transition-all duration-300 hover:-translate-y-1.5 w-full max-w-[130px]"
              style={{ transitionDelay: `${i * 30}ms` }}
            >
              {/* Hexagonal container with SVG outer border */}
              <div className="relative w-24 h-28 flex items-center justify-center mb-3">
                {/* SVG Hexagon background with glow */}
                <svg
                  className="absolute inset-0 w-full h-full text-surface-container-high group-hover:text-primary/20 transition-all duration-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
                  viewBox="0 0 100 115"
                >
                  <polygon
                    points="50 3, 97 30, 97 85, 50 112, 3 85, 3 30"
                    fill="currentColor"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth="2"
                    className="group-hover:stroke-[#00d2ff] transition-colors duration-300"
                  />
                </svg>

                {/* Ambient Hexagon Inner Glow on Hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-primary/10 blur-md rounded-full pointer-events-none" />

                {/* Tech Icon inside Hexagon */}
                <div className="relative z-10 transform group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                  {techIcons[tool.iconKey] || (
                    <span className="material-symbols-outlined text-primary text-3xl">terminal</span>
                  )}
                </div>
              </div>

              {/* Technology Title */}
              <h4 className="font-bold text-sm text-on-surface text-center mb-1 group-hover:text-primary transition-colors">
                {tool.name}
              </h4>

              {/* Proficiency Bar */}
              <div className="w-16 h-1.5 bg-surface-container-high rounded-full overflow-hidden mb-1 p-0.5 border border-white/5">
                <div
                  className="h-full bg-gradient-to-r from-[#00d2ff] to-[#00f2fe] rounded-full shadow-[0_0_8px_rgba(0,210,255,0.8)] transition-all duration-1000"
                  style={{
                    width: isRevealed ? `${tool.value}%` : '0%',
                    transitionDelay: `${i * 40}ms`,
                  }}
                />
              </div>

              {/* Percentage */}
              <span className="text-[10px] font-label-caps text-on-surface-variant font-medium">
                {tool.value}%
              </span>
            </div>
          ))}
        </div>

        {/* ── My Development Philosophy Card ── */}
        <Reveal delay={80} direction="scale">
          <div className="glass-card max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl border-white/10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <h4 className="font-headline-md text-2xl font-bold text-center text-on-surface mb-10">
              My Development Philosophy
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              {developmentPhilosophy.map((item, idx) => (
                <Reveal key={item.title} delay={idx * 110} direction="up">
                  <div className="flex flex-col items-center space-y-3 group">
                    <div className="w-14 h-14 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 shadow-[0_0_15px_rgba(0,210,255,0.2)]">
                      <span className="material-symbols-outlined text-2xl font-bold">{item.icon}</span>
                    </div>
                    <h5 className="font-bold text-base text-on-surface group-hover:text-primary transition-colors">
                      {item.title}
                    </h5>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

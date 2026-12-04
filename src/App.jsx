import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { defaultPortfolioData } from './portfolioData';
import { ToolkitSection } from './components/ToolkitSection';
import { PortfolioSection } from './components/PortfolioSection';
import { SkillsSection } from './components/SkillsSection';
import { Reveal } from './components/Reveal';



/* ─────────────────────────────────────────────
   useReveal — fires `revealed` class when the
   element enters the viewport (once only)
───────────────────────────────────────────── */
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setRevealed(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, revealed];
}

/* ─────────────────────────────────────────────
   Tilt card component – self-contained so it
   can call useRef legally (not inside a map)
───────────────────────────────────────────── */
function TiltCard({ children, className = '' }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotateX = (y - cy) / 15;
    const rotateY = (cx - x) / 15;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02,1.02,1.02)`;
    card.style.boxShadow = '0 15px 35px rgba(0,210,255,0.15)';
    card.style.borderColor = 'rgba(0,210,255,0.3)';
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    card.style.boxShadow = 'none';
    card.style.borderColor = 'rgba(255,255,255,0.08)';
  };

  return (
    <div
      ref={cardRef}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────
   DraggableSidebar — interactive pill nav with
   PointerEvents drag-to-scroll + scroll spy sync
───────────────────────────────────────────── */
/* ─────────────────────────────────────────────
   DraggableSidebar — interactive pill nav with
   PointerEvents drag-to-scroll + scroll spy sync
───────────────────────────────────────────── */
function DraggableSidebar({ menuItems, activeSection, scrollToSection }) {
  const trackRef = useRef(null);  // the nav container that wraps all icon slots
  const pillRef = useRef(null);   // the floating active indicator pill
  const dragState = useRef(null); // { startY, pillStartY, hasMoved, clickedItemId } while dragging
  const isMounted = useRef(true);

  const ITEM_H = 52;
  const numItems = menuItems.length;

  const indexToY = useCallback(
    (idx) => Math.max(0, idx) * ITEM_H,
    [ITEM_H]
  );

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* Sync pill position with activeSection when not dragging */
  useEffect(() => {
    const pill = pillRef.current;
    if (!pill || dragState.current) return;
    const idx = menuItems.findIndex((m) => m.id === activeSection);
    if (idx < 0) return;
    pill.style.transition = 'transform 0.35s cubic-bezier(0.4,0,0.2,1)';
    pill.style.transform = `translateY(${indexToY(idx)}px)`;
  }, [activeSection, menuItems, indexToY]);

  /* Scroll spy position sync */
  useEffect(() => {
    isMounted.current = true;
    const pill = pillRef.current;

    const onScroll = () => {
      if (dragState.current || !pill || !isMounted.current) return;
      const idx = menuItems.findIndex((m) => m.id === activeSection);
      if (idx < 0) return;
      pill.style.transition = 'transform 0.2s ease';
      pill.style.transform = `translateY(${indexToY(idx)}px)`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      isMounted.current = false;
      window.removeEventListener('scroll', onScroll);
    };
  }, [activeSection, menuItems, indexToY]);

  /* Unified PointerDown handler for track, pill, and icon buttons */
  const handlePointerDown = useCallback(
    (e, clickedItemId = null) => {
      if (e.button && e.button !== 0) return;

      const track = trackRef.current;
      const pill = pillRef.current;
      if (!track || !pill) return;

      const trackRect = track.getBoundingClientRect();
      const clickYInTrack = e.clientY - trackRect.top;

      const matrix = new DOMMatrix(getComputedStyle(pill).transform);
      const pillStartY = matrix.m42;

      dragState.current = {
        startY: e.clientY,
        pillStartY,
        hasMoved: false,
        clickedItemId,
      };

      document.documentElement.style.scrollBehavior = 'auto';
      pill.style.transition = 'none';
      pill.style.cursor = 'grabbing';

      const maxPillY = (numItems - 1) * ITEM_H;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      // Jump pill directly to click position if clicked on empty track space
      if (!clickedItemId && Math.abs(clickYInTrack - (pillStartY + 22)) > 22) {
        const targetPillY = clamp(clickYInTrack - 22, 0, maxPillY);
        pill.style.transform = `translateY(${targetPillY}px)`;
        dragState.current.pillStartY = targetPillY;
        const ratio = maxPillY > 0 ? targetPillY / maxPillY : 0;
        window.scrollTo(0, ratio * maxScroll);
      }

      const onPointerMove = (ev) => {
        if (!dragState.current || !pill || !isMounted.current) return;
        const deltaY = ev.clientY - dragState.current.startY;
        if (Math.abs(deltaY) > 4) {
          dragState.current.hasMoved = true;
        }

        const newPillY = clamp(dragState.current.pillStartY + deltaY, 0, maxPillY);
        pill.style.transform = `translateY(${newPillY}px)`;

        const ratio = maxPillY > 0 ? newPillY / maxPillY : 0;
        window.scrollTo(0, ratio * maxScroll);
      };

      const onPointerUp = () => {
        const state = dragState.current;
        dragState.current = null;
        document.documentElement.style.scrollBehavior = '';

        if (pill) {
          pill.style.cursor = 'grab';
          pill.style.transition = 'transform 0.35s cubic-bezier(0.4,0,0.2,1)';
        }

        if (state && !state.hasMoved && state.clickedItemId) {
          scrollToSection(state.clickedItemId);
        }

        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    },
    [numItems, ITEM_H, scrollToSection]
  );

  const initialIdx = menuItems.findIndex((m) => m.id === activeSection);
  const initialY = indexToY(initialIdx >= 0 ? initialIdx : 0);

  return (
    <aside
      id="sidebar-nav"
      className="fixed left-6 top-1/2 -translate-y-1/2 hidden sm:flex flex-col items-center gap-3 py-6 px-3 z-50 select-none cursor-grab active:cursor-grabbing"
      style={{
        background: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.09)',
        borderRadius: '9999px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
      }}
      title="Click and drag up or down to navigate pages"
    >
      {/* Logo dot */}
      <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary mb-1">
        <span className="material-symbols-outlined text-lg">bolt</span>
      </div>

      {/* Nav track */}
      <div
        ref={trackRef}
        onPointerDown={(e) => handlePointerDown(e, null)}
        className="relative flex flex-col gap-2 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
      >
        {/* Floating draggable active pill */}
        <div
          ref={pillRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            handlePointerDown(e, null);
          }}
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 44,
            height: 44,
            borderRadius: '9999px',
            background: '#00d2ff',
            boxShadow: '0 0 22px rgba(0,210,255,0.65)',
            transform: `translateY(${initialY}px)`,
            transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
            willChange: 'transform',
            cursor: 'grab',
            zIndex: 0,
            pointerEvents: 'auto',
          }}
        />

        {/* Nav icon buttons */}
        {menuItems.map((item) => (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              handlePointerDown(e, item.id);
            }}
            title={`Drag or click to visit ${item.label}`}
            aria-label={`Navigate to ${item.label}`}
            className="group relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 select-none cursor-grab active:cursor-grabbing"
            style={{
              position: 'relative',
              zIndex: 1,
              color: activeSection === item.id ? '#003543' : '#859399',
              background: 'transparent',
            }}
          >
            <span
              className="material-symbols-outlined text-[22px] transition-all duration-200 group-hover:scale-110 pointer-events-none"
              style={activeSection === item.id ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            {/* Tooltip */}
            <span className="absolute left-14 px-3 py-1.5 bg-surface-container text-primary text-[10px] font-label-caps rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10 pointer-events-none shadow-lg">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}

/* ─────────────────────────────────────────────
   DraggableMobileMenu — swipe/drag downward sheet
───────────────────────────────────────────── */
function DraggableMobileMenu({ menuItems, activeSection, scrollToSection, onClose }) {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef(0);

  const handlePointerDown = (e) => {
    startYRef.current = e.clientY;
    setIsDragging(true);
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDragging) return;
      const deltaY = e.clientY - startYRef.current;
      setDragY(Math.max(-30, deltaY));
    };

    const handlePointerUp = () => {
      if (!isDragging) return;
      setIsDragging(false);
      if (dragY > 100 || dragY < -80) {
        onClose();
      } else {
        setDragY(0);
      }
    };

    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, dragY, onClose]);

  return (
    <div
      className="fixed inset-0 bg-background/90 backdrop-blur-xl z-50 flex flex-col items-center justify-end sm:hidden p-4 select-none"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        style={{
          transform: `translateY(${dragY}px)`,
          transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.35s ease',
          opacity: isDragging ? Math.max(0.3, 1 - dragY / 300) : 1,
        }}
        className={`w-full max-w-md bg-surface-container/95 border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col items-center relative ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
      >
        {/* Top Handle indicator */}
        <div className="w-full flex flex-col items-center pb-4 cursor-grab">
          <div className="w-14 h-1.5 bg-primary/40 rounded-full mb-2" />
          <span className="font-label-caps text-[9px] text-on-surface-variant tracking-widest uppercase">
            ↕ Drag down to dismiss
          </span>
        </div>

        <nav className="flex flex-col items-center gap-5 w-full py-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className={`font-label-caps tracking-widest text-lg py-1 transition-all ${activeSection === item.id
                ? 'text-primary neon-text-glow font-bold scale-105'
                : 'text-on-surface-variant hover:text-on-surface'
                }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main App
───────────────────────────────────────────── */
function App() {
  const [data] = useState(defaultPortfolioData);
  const [loadingData] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [honeypot, setHoneypot] = useState('');        // spam trap — bots fill this, humans never see it
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [roleIndex, setRoleIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const lastSubmitRef = useRef(0);                      // throttle: track last submit timestamp

  /* ── Reveal refs for each section ── */
  const [skillsRevealRef, skillsRevealed] = useReveal(0.1);
  const [eduRevealRef, eduRevealed] = useReveal(0.1);
  const [portfolioRevealRef, portfolioRevealed] = useReveal(0.1);
  const [toolkitRevealRef, toolkitRevealed] = useReveal(0.1);
  const [contactRevealRef, contactRevealed] = useReveal(0.1);

  const sectionRefs = {
    hero: useRef(null),
    skills: useRef(null),
    education: useRef(null),
    portfolio: useRef(null),
    toolkit: useRef(null),
    contact: useRef(null),
  };

  /* ── Portfolio data is loaded from portfolioData.js (Supabase is used for contact_messages) ── */


  /* ── Theme Toggle ── */
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  /* ── Scroll Spy ── */
  useEffect(() => {
    const sectionVisibility = {};

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => { sectionVisibility[e.target.id] = e.intersectionRatio; });
        let maxRatio = -1;
        let mostVisible = '';
        for (const [id, ratio] of Object.entries(sectionVisibility)) {
          if (ratio > maxRatio && ratio > 0.05) { maxRatio = ratio; mostVisible = id; }
        }
        if (mostVisible) setActiveSection(mostVisible);
      },
      { rootMargin: '-20% 0px -20% 0px', threshold: [0, 0.2, 0.4, 0.6, 0.8, 1.0] }
    );

    Object.values(sectionRefs).forEach(ref => { if (ref.current) observer.observe(ref.current); });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Back-to-top & scroll progress ── */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setShowBackToTop(y > 400);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docH > 0 ? Math.min(100, (y / docH) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Cycle hero role badge ── */
  useEffect(() => {
    const roles = data.profile.roles || defaultPortfolioData.profile.roles || [];
    if (roles.length <= 1) return;
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [data.profile.roles]);

  const handleCopyEmail = () => {
    const email = data.profile.email || defaultPortfolioData.profile.email;
    if (!email) return;
    navigator.clipboard?.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    sectionRefs[id]?.current?.scrollIntoView({ behavior: 'smooth' });
  };

  /* ── Contact form ── */
  const handleInputChange = (e) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  /* ── Email validation (RFC 5322 simplified) ── */
  const isValidEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    return emailRegex.test(email);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    /* ── Honeypot check: if the hidden field was filled, silently reject ── */
    if (honeypot) {
      // Fake success so bots think it worked
      setFormStatus({ type: 'success', message: 'Message sent successfully!' });
      setFormData({ name: '', email: '', message: '' });
      return;
    }

    /* ── Rate limiting: 30-second cooldown between submissions ── */
    const now = Date.now();
    const cooldownMs = 30_000;
    if (now - lastSubmitRef.current < cooldownMs) {
      const secondsLeft = Math.ceil((cooldownMs - (now - lastSubmitRef.current)) / 1000);
      setFormStatus({ type: 'error', message: `Please wait ${secondsLeft}s before sending another message.` });
      return;
    }

    if (!formData.name || !formData.email || !formData.message) {
      setFormStatus({ type: 'error', message: 'All fields are required.' });
      return;
    }

    /* ── Email validation ── */
    if (!isValidEmail(formData.email)) {
      setFormStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    setLoading(true);
    setFormStatus({ type: '', message: '' });

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('contact_messages').insert([formData]);
        if (error) throw error;
        lastSubmitRef.current = Date.now();
        setFormStatus({ type: 'success', message: 'Message sent successfully!' });
        setFormData({ name: '', email: '', message: '' });
      } catch (_err) {
        setFormStatus({ type: 'error', message: 'Failed to send. Please try again.' });
      } finally {
        setLoading(false);
      }
    } else {
      setTimeout(() => {
        setLoading(false);
        lastSubmitRef.current = Date.now();
        setFormStatus({ type: 'success', message: 'Message simulated! (Connect Supabase for live storage)' });
        setFormData({ name: '', email: '', message: '' });
      }, 1000);
    }
  };

  const menuItems = [
    { id: 'hero', label: 'HOME', icon: 'home' },
    { id: 'skills', label: 'SKILLS', icon: 'psychology' },
    { id: 'education', label: 'EDUCATION', icon: 'school' },
    { id: 'portfolio', label: 'PORTFOLIO', icon: 'grid_view' },
    { id: 'toolkit', label: 'TOOLKIT', icon: 'handyman' },
    { id: 'contact', label: 'CONTACT', icon: 'mail' },
  ];


  return (
    <div className="bg-background min-h-screen relative font-sans text-on-surface antialiased custom-scrollbar">

      {/* ── Top Scroll Progress Bar ── */}
      <div
        className="fixed top-0 left-0 h-[2px] bg-gradient-to-r from-primary via-secondary to-primary z-[60] transition-[width] duration-150"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* ── Subtle Dot Grid + Ambient background glows ── */}
      <div className="fixed inset-0 bg-tech-grid opacity-40 pointer-events-none -z-20" />
      <div className="fixed top-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/10 atmospheric-glow rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-secondary/5 atmospheric-glow rounded-full pointer-events-none -z-10" />

      {/* ══════════════════════════════════════════
          SIDEBAR NAVIGATION — draggable pill variant
          positioned OUTSIDE of main so ml-* never shifts it
      ══════════════════════════════════════════ */}
      <DraggableSidebar
        menuItems={menuItems}
        activeSection={activeSection}
        scrollToSection={scrollToSection}
      />

      {/* ── Mobile menu overlay ── */}
      {mobileMenuOpen && (
        <DraggableMobileMenu
          menuItems={menuItems}
          activeSection={activeSection}
          scrollToSection={scrollToSection}
          onClose={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ══════════════════════════════════════════
          MAIN CONTENT — offset right so it clears the sidebar
      ══════════════════════════════════════════ */}
      <main className="pl-6 sm:pl-24 md:pl-28 pr-6 md:pr-10 max-w-7xl mx-auto">

        {/* ── Top header bar ── */}
        <header className="flex justify-between items-center w-full py-8 border-b border-white/5">
          <h1
            className="font-headline-md text-2xl font-extrabold text-primary tracking-tighter neon-text-glow cursor-pointer"
            onClick={() => scrollToSection('hero')}
          >
            {data.profile.logoName}
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="text-primary p-2 glass-card rounded-full hover:bg-primary/10 transition-colors flex items-center justify-center"
            >
              <span className="material-symbols-outlined">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="sm:hidden text-primary p-2 glass-card rounded-full hover:bg-primary/10 transition-colors"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
          </div>
        </header>

        {/* ══ HERO ══ */}
        <section id="hero" ref={sectionRefs.hero} className="min-h-[90vh] flex flex-col items-center justify-center text-center relative section-anchor fade-in-up py-12">
          <div className="relative w-44 h-44 md:w-56 md:h-56 mb-8">
            <div className="absolute inset-0 rounded-full bg-primary/25 atmospheric-glow blur-3xl scale-125" />
            <div className="relative w-full h-full rounded-full border-2 border-primary/40 overflow-hidden glass-card p-1">
              <img
                src={data.profile.avatarUrl}
                alt={`${data.profile.name} Profile`}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-2.5 shadow-[0_0_15px_rgba(0,210,255,0.5)]">
              <span className="material-symbols-outlined text-on-primary text-base font-bold">verified</span>
            </div>
          </div>

          {/* Animated Role Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-5">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            <span className="font-label-caps text-[11px] text-primary tracking-[0.2em] uppercase">
              {(data.profile.roles || defaultPortfolioData.profile.roles)[roleIndex]}
            </span>
          </div>

          <h2 className="font-headline-lg text-4xl md:text-6xl font-extrabold text-on-surface mb-6 leading-tight">
            Hi, I'm <span className="text-primary neon-text-glow">{data.profile.name}</span>. <br className="hidden md:block" />
            {data.profile.tagline}
          </h2>
          <p className="font-body-lg text-base md:text-lg text-on-surface-variant max-w-2xl mb-10 leading-relaxed">
            {data.profile.description}
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            <button
              onClick={() => scrollToSection('portfolio')}
              className="bg-primary text-on-primary font-label-caps text-xs px-9 py-4 rounded-full neon-glow hover:scale-105 hover:shadow-[0_0_25px_rgba(0,210,255,0.6)] transition-all font-bold cursor-pointer"
            >
              VIEW PROJECTS
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="border border-white/20 text-on-surface font-label-caps text-xs px-9 py-4 rounded-full hover:bg-white/5 hover:border-primary/50 transition-colors cursor-pointer"
            >
              GET IN TOUCH
            </button>
            {data.profile.githubUrl && data.profile.githubUrl !== '#' && (
              <a
                href={data.profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/15 bg-white/5 text-on-surface-variant hover:text-primary hover:border-primary/40 font-label-caps text-xs px-6 py-4 rounded-full transition-colors inline-flex items-center gap-2"
              >
                <span>GITHUB</span>
                <span className="material-symbols-outlined text-sm">arrow_outward</span>
              </a>
            )}
          </div>

          {/* Quick CV Highlights Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl w-full">
            {[
              { label: 'University', value: 'SLIIT · 3rd Year' },
              { label: 'Current GPA', value: '3.28 / 4.00' },
              { label: 'Cloud Certs', value: 'AWS & Google Cloud' },
              { label: 'Location', value: data.profile.location || 'Malabe, LK' },
            ].map((stat, idx) => (
              <Reveal key={stat.label} delay={idx * 80} direction="up">
                <div
                  className="glass-card px-4 py-3 rounded-2xl border border-white/10 text-left hover:border-primary/30 transition-colors"
                >
                  <div className="font-label-caps text-[9px] text-on-surface-variant uppercase tracking-widest mb-0.5">
                    {stat.label}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-on-surface truncate">
                    {stat.value}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ══ SKILLS ══ */}
        <SkillsSection
          skillCategories={data.skillCategories || defaultPortfolioData.skillCategories}
          isRevealed={skillsRevealed}
          // eslint-disable-next-line react-hooks/refs
          sectionRef={sectionRefs.skills}
          revealRef={skillsRevealRef}
        />

        {/* ══ EDUCATION ══ */}
        {/* eslint-disable-next-line react-hooks/refs */}
        <section id="education" ref={sectionRefs.education} className="py-section-margin section-anchor">
          <div
            ref={eduRevealRef}
            className={`transition-all duration-700 ${eduRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          >
            <div className="text-center mb-16">
              <span className="font-label-caps text-xs text-primary mb-3 block tracking-[0.4em]">ACADEMIC JOURNEY</span>
              <h3 className="font-headline-md text-3xl font-bold text-on-surface">Education &amp; Certs</h3>
            </div>

            <div className="max-w-5xl mx-auto space-y-10">
              {/* Education — Full-width balanced card */}
              <div>
                <div className="flex items-center gap-3 mb-4 px-1">
                  <span className="material-symbols-outlined text-primary">menu_book</span>
                  <h4 className="font-label-caps text-sm text-on-surface-variant uppercase tracking-widest">Education</h4>
                </div>
                <div className="space-y-4">
                  {(data.education || []).map((edu, i) => (
                    <Reveal key={i} delay={60} direction="up">
                      <div
                        className="glass-card p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-primary/35 transition-all duration-300"
                      >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        <div className="lg:col-span-7 space-y-2">
                          <div className="flex flex-wrap items-center gap-3">
                            <h5 className="text-primary font-bold text-lg sm:text-xl">{edu.degree}</h5>
                            <span className="text-[10px] font-label-caps text-primary px-2.5 py-1 bg-primary/10 border border-primary/25 rounded-full whitespace-nowrap">
                              {edu.period}
                            </span>
                          </div>
                          <p className="text-sm text-on-surface opacity-90">{edu.institution}</p>
                          {edu.details && (
                            <p className="text-xs font-label-caps text-on-surface-variant pt-1">{edu.details}</p>
                          )}
                        </div>

                        {Array.isArray(edu.coursework) && edu.coursework.length > 0 && (
                          <div className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-6">
                            <span className="block font-label-caps text-[10px] text-on-surface-variant uppercase tracking-widest mb-2.5">
                              Key Coursework
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {edu.coursework.map((course) => (
                                <span
                                  key={course}
                                  className="text-[11px] font-label-caps px-3 py-1 rounded-full bg-white/5 border border-white/10 text-on-surface-variant"
                                >
                                  {course}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* Certifications — Equal-height 3-column grid */}
              <div>
                <div className="flex items-center gap-3 mb-4 px-1">
                  <span className="material-symbols-outlined text-primary">verified_user</span>
                  <h4 className="font-label-caps text-sm text-on-surface-variant uppercase tracking-widest">Certifications</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  {(data.certifications || []).map((cert, i) => (
                    <Reveal key={i} delay={i * 100} direction="up" className="h-full">
                      <div
                        className="glass-card p-6 rounded-2xl border border-white/10 h-full flex flex-col justify-between gap-5 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_14px_30px_rgba(0,210,255,0.1)] transition-all duration-300"
                      >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-base">workspace_premium</span>
                          </span>
                          <span className="text-[10px] font-label-caps text-on-surface-variant px-2.5 py-1 bg-white/5 border border-white/10 rounded-full whitespace-nowrap">
                            {cert.period}
                          </span>
                        </div>
                        <h5 className="text-primary font-bold text-sm sm:text-base leading-snug">
                          {cert.name}
                        </h5>
                      </div>

                      <p className="text-xs font-label-caps text-on-surface-variant border-t border-white/10 pt-3">
                        {cert.issuer}
                      </p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>{/* end edu reveal wrapper */}
        </section>

        {/* ══ PORTFOLIO ══ */}
        <PortfolioSection
          projects={data.projects || defaultPortfolioData.projects}
          isRevealed={portfolioRevealed}
          // eslint-disable-next-line react-hooks/refs
          sectionRef={sectionRefs.portfolio}
          revealRef={portfolioRevealRef}
        />

        {/* ══ TOOLKIT ══ */}
        <ToolkitSection
          toolkit={data.toolkit || defaultPortfolioData.toolkit}
          developmentPhilosophy={data.developmentPhilosophy || defaultPortfolioData.developmentPhilosophy}
          isRevealed={toolkitRevealed}
          sectionRef={sectionRefs.toolkit}
          revealRef={toolkitRevealRef}
        />



        {/* ══ CONTACT ══ */}
        {/* eslint-disable-next-line react-hooks/refs */}
        <section id="contact" ref={sectionRefs.contact} className="py-section-margin section-anchor">
          <div
            ref={contactRevealRef}
            className={`transition-all duration-700 ${contactRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          >
            <div className="text-center mb-12">
              <span className="font-label-caps text-xs text-primary mb-3 block tracking-[0.4em]">LET'S CONNECT</span>
              <h3 className="font-headline-md text-3xl font-bold text-on-surface">Get In Touch</h3>
            </div>

            {/* Direct Contact Quick-Bar */}
            <div className="max-w-2xl mx-auto mb-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-white/10 hover:border-primary/40 text-xs font-label-caps text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm text-primary">
                  {copiedEmail ? 'check' : 'content_copy'}
                </span>
                <span>{copiedEmail ? 'Copied email!' : (data.profile.email || defaultPortfolioData.profile.email)}</span>
              </button>
              <a
                href={`tel:${(data.profile.phone || defaultPortfolioData.profile.phone).replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-white/10 hover:border-primary/40 text-xs font-label-caps text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-sm text-primary">call</span>
                <span>{data.profile.phone || defaultPortfolioData.profile.phone}</span>
              </a>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-white/10 text-xs font-label-caps text-on-surface-variant">
                <span className="material-symbols-outlined text-sm text-primary">location_on</span>
                <span>{data.profile.location || defaultPortfolioData.profile.location}</span>
              </span>
            </div>

            <Reveal delay={80} direction="scale">
              <div className="glass-card max-w-2xl mx-auto p-10 rounded-3xl border-white/10">
              <form onSubmit={handleFormSubmit} className="space-y-6">
                {/* Honeypot field — invisible to humans, bots auto-fill it */}
                <div className="absolute opacity-0 -z-10 h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    type="text"
                    id="website"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {formStatus.message && (
                  <div className={`p-4 rounded-xl border text-sm ${formStatus.type === 'success'
                    ? 'bg-primary/10 border-primary/20 text-primary'
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}>
                    {formStatus.message}
                  </div>
                )}

                {[
                  { label: 'Full Name', name: 'name', type: 'text', placeholder: 'John Doe' },
                  { label: 'Email Address', name: 'email', type: 'email', placeholder: 'john@example.com' },
                ].map(({ label, name, type, placeholder }) => (
                  <div key={name}>
                    <label className="block font-label-caps text-[10px] text-on-surface-variant mb-2 uppercase tracking-widest">{label}</label>
                    <input
                      type={type}
                      name={name}
                      value={formData[name]}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface placeholder-on-surface-variant/30"
                      placeholder={placeholder}
                    />
                  </div>
                ))}

                <div>
                  <label className="block font-label-caps text-[10px] text-on-surface-variant mb-2 uppercase tracking-widest">Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows="5"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface min-h-[150px] placeholder-on-surface-variant/30"
                    placeholder="Tell me about your project..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-on-primary font-label-caps text-xs py-4 rounded-xl neon-glow hover:scale-[1.02] active:scale-[0.98] transition-all font-bold flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'SENDING...' : 'SEND MESSAGE'}
                  <span className="material-symbols-outlined text-sm">send</span>
                </button>
              </form>
              </div>
            </Reveal>
          </div>{/* end contact reveal wrapper */}
        </section>

        {/* ── Footer ── */}
        <footer className="py-20 border-t border-white/10 text-center mt-20">
          <div className="flex justify-center gap-10 mb-10">
            {data.profile.dribbbleUrl && data.profile.dribbbleUrl !== '#' && (
              <a href={data.profile.dribbbleUrl} target="_blank" rel="noopener noreferrer" aria-label="Dribbble profile" className="text-on-surface-variant hover:text-primary transition-colors text-xs font-label-caps tracking-wider">DRIBBBLE</a>
            )}
            {data.profile.linkedinUrl && data.profile.linkedinUrl !== '#' && (
              <a href={data.profile.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="text-on-surface-variant hover:text-primary transition-colors text-xs font-label-caps tracking-wider">LINKEDIN</a>
            )}
            {data.profile.githubUrl && data.profile.githubUrl !== '#' && (
              <a href={data.profile.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="text-on-surface-variant hover:text-primary transition-colors text-xs font-label-caps tracking-wider">GITHUB</a>
            )}
          </div>
          <p className="font-label-caps text-[10px] text-on-surface-variant/40 tracking-widest uppercase">
            © {new Date().getFullYear()} {data.profile.logoName} // Crafted with precision
          </p>
        </footer>
      </main>

      {/* ── Back to Top Button ── */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed bottom-8 right-8 z-50 w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center neon-glow transition-all duration-300 hover:scale-110 active:scale-95 ${showBackToTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
      >
        <span className="material-symbols-outlined text-lg">arrow_upward</span>
      </button>

      {/* ── Loading Overlay ── */}
      <div
        className={`fixed inset-0 bg-background z-[100] flex flex-col items-center justify-center gap-4 transition-opacity duration-700 ${loadingData ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
      >
        <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
        <p className="text-on-surface-variant font-label-caps tracking-widest text-sm animate-pulse">
          INITIALIZING_
        </p>
      </div>
    </div>
  );
}

export default App;

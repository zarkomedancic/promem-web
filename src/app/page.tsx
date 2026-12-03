'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import { useLanguage, type Locale } from '@/context/LanguageContext';
import { PromemLogo } from '@/components/PromemLogo';
import { GlowText, GlowCellSweep } from '@/components/BlueGlowSweep';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

/** Minimal segmented HR | EN toggle pill for the dark smoked-glass header. */
function LanguageToggle({
  locale,
  setLocale,
  ariaLabel,
}: {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center border border-white/15 bg-white/5 rounded-full px-2.5 py-1 text-xs font-medium tracking-wider"
    >
      <button
        type="button"
        onClick={() => setLocale('hr')}
        aria-pressed={locale === 'hr'}
        className={`px-1.5 py-0.5 rounded-full transition-colors cursor-pointer ${locale === 'hr'
          ? 'text-white font-bold bg-white/15'
          : 'text-slate-200 hover:text-white'
          }`}
      >
        HR
      </button>
      <span aria-hidden="true" className="text-white/25 px-1 select-none">
        |
      </span>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`px-1.5 py-0.5 rounded-full transition-colors cursor-pointer ${locale === 'en'
          ? 'text-white font-bold bg-white/15'
          : 'text-slate-200 hover:text-white'
          }`}
      >
        EN
      </button>
    </div>
  );
}

export default function Home() {
  const { locale, setLocale, t } = useLanguage();

  const [isSticky, setIsSticky] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(0);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitErrorType, setSubmitErrorType] = useState<
    'validation' | 'submission' | null
  >(null);

  const submitError =
    submitErrorType === 'validation'
      ? t.contact.validationError
      : submitErrorType === 'submission'
        ? t.contact.submissionError
        : '';

  // Refs for discrete Peek + Feather-Glide section controller
  const isAnimatingRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const accumDeltaRef = useRef(0);
  const currentIdxRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const snapBackTimerRef = useRef<number | null>(null);

  const animateToY = useCallback((targetY: number, duration = 680) => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
    }
    isAnimatingRef.current = true;
    const startY = window.scrollY;
    const diff = targetY - startY;

    if (Math.abs(diff) < 2) {
      window.scrollTo(0, targetY);
      isAnimatingRef.current = false;
      accumDeltaRef.current = 0;
      return;
    }

    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Feather-soft easeOutQuart curve
      const eased = 1 - Math.pow(1 - progress, 4);
      window.scrollTo(0, startY + diff * eased);

      if (progress < 1) {
        rafIdRef.current = window.requestAnimationFrame(step);
      } else {
        window.scrollTo(0, targetY);
        isAnimatingRef.current = false;
        accumDeltaRef.current = 0;
        cooldownUntilRef.current = performance.now() + 280;
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, []);

  // Discrete section-by-section scroll with subtle peek lift (down & up)
  useEffect(() => {
    const getSections = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-snap-section]'));

    const syncClosestSection = () => {
      const sections = getSections();
      if (!sections.length) return 0;
      const y = window.scrollY;
      let bestIdx = 0;
      let bestDist = Infinity;
      sections.forEach((sec, idx) => {
        const dist = Math.abs(sec.offsetTop - y);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      currentIdxRef.current = bestIdx;
      setActiveSection(bestIdx);
      setIsSticky(y > 20);
      return bestIdx;
    };

    const handleScroll = () => {
      setIsSticky(window.scrollY > 20);
      if (!isAnimatingRef.current) {
        const sections = getSections();
        const y = window.scrollY + window.innerHeight * 0.45;
        sections.forEach((sec, idx) => {
          if (y >= sec.offsetTop && y < sec.offsetTop + sec.offsetHeight) {
            currentIdxRef.current = idx;
            setActiveSection(idx);
          }
        });
      }
    };

    const handleWheel = (e: WheelEvent) => {
      // Allow natural touch/scroll on narrow mobile viewports or inside textareas
      if (window.innerWidth < 1024) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('textarea')) return;

      const sections = getSections();
      if (!sections.length) return;

      const now = performance.now();
      if (isAnimatingRef.current || now < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      const idx = currentIdxRef.current;
      const currentSec = sections[idx];
      if (!currentSec) return;

      // If a section is slightly taller than a small laptop screen, allow internal edge reach first
      if (currentSec.offsetHeight > window.innerHeight + 12) {
        const secTop = currentSec.offsetTop;
        const secBottom = secTop + currentSec.offsetHeight;
        if (e.deltaY > 0 && window.scrollY + window.innerHeight < secBottom - 6) {
          return;
        }
        if (e.deltaY < 0 && window.scrollY > secTop + 6) {
          return;
        }
      }

      e.preventDefault();

      if (snapBackTimerRef.current !== null) {
        window.clearTimeout(snapBackTimerRef.current);
      }

      accumDeltaRef.current += e.deltaY;

      // Stage 1: Subtle peek lift (~25px) so the incoming section visibly rises/lowers first
      const peekOffset = Math.max(-42, Math.min(42, accumDeltaRef.current * 0.55));
      const baseTop =
        e.deltaY >= 0
          ? currentSec.offsetTop + currentSec.offsetHeight - window.innerHeight
          : currentSec.offsetTop;
      const anchorTop =
        currentSec.offsetHeight > window.innerHeight + 12
          ? baseTop
          : currentSec.offsetTop;

      window.scrollTo(0, Math.max(0, anchorTop + peekOffset));

      // Stage 2: Gentle automatic jump to the full target section
      const THRESHOLD = 34;
      if (accumDeltaRef.current >= THRESHOLD && idx < sections.length - 1) {
        const nextIdx = idx + 1;
        currentIdxRef.current = nextIdx;
        setActiveSection(nextIdx);
        animateToY(sections[nextIdx].offsetTop, 680);
        return;
      }

      if (accumDeltaRef.current <= -THRESHOLD && idx > 0) {
        const prevIdx = idx - 1;
        currentIdxRef.current = prevIdx;
        setActiveSection(prevIdx);
        animateToY(sections[prevIdx].offsetTop, 680);
        return;
      }

      snapBackTimerRef.current = window.setTimeout(() => {
        if (!isAnimatingRef.current) {
          accumDeltaRef.current = 0;
          animateToY(anchorTop, 300);
        }
      }, 140);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 1024) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const sections = getSections();
      if (!sections.length || isAnimatingRef.current) return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const nextIdx = Math.min(sections.length - 1, currentIdxRef.current + 1);
        if (nextIdx !== currentIdxRef.current) {
          currentIdxRef.current = nextIdx;
          setActiveSection(nextIdx);
          animateToY(sections[nextIdx].offsetTop, 680);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const prevIdx = Math.max(0, currentIdxRef.current - 1);
        if (prevIdx !== currentIdxRef.current) {
          currentIdxRef.current = prevIdx;
          setActiveSection(prevIdx);
          animateToY(sections[prevIdx].offsetTop, 680);
        }
      }
    };

    syncClosestSection();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (snapBackTimerRef.current !== null) {
        window.clearTimeout(snapBackTimerRef.current);
      }
    };
  }, [animateToY]);

  // Smooth navigation jump aligned with section snap
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-snap-section]')
    );
    const element = document.getElementById(id);
    if (element) {
      const foundIdx = sections.findIndex((s) => s.id === id);
      if (foundIdx !== -1) {
        currentIdxRef.current = foundIdx;
        setActiveSection(foundIdx);
      }
      animateToY(element.offsetTop, 720);
    }
  };

  const scrollToTop = () => {
    setMobileMenuOpen(false);
    currentIdxRef.current = 0;
    setActiveSection(0);
    animateToY(0, 720);
  };

  // Form submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setSubmitErrorType('validation');
      return;
    }

    setSubmitErrorType(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, message }),
      });
      if (!res.ok) {
        throw new Error('Submission failed');
      }
      setSubmitSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setSubmitErrorType('submission');
    } finally {
      setIsSubmitting(false);
    }
  };

  const panelMotion = (idx: number) =>
    `transition-all duration-700 ease-out ${activeSection === idx
      ? 'opacity-100 translate-y-0'
      : activeSection > idx
        ? 'opacity-85 -translate-y-4'
        : 'opacity-85 translate-y-6'
    }`;

  return (
    <div
      lang={locale}
      className={`${inter.className} bg-slate-950 text-slate-100 min-h-screen selection:bg-[#00A870]/30 selection:text-white antialiased relative overflow-x-clip`}
    >
      {/* Sticky Smart Menu / Navbar — Dark Smoked Glass */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-slate-950/70 backdrop-blur-md border-b border-white/10 ${isSticky ? 'shadow-lg shadow-slate-950/30 py-3' : 'py-3.5'
          }`}
      >
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center cursor-pointer transition-opacity hover:opacity-90"
            aria-label={t.header.logoAlt}
          >
            <PromemLogo dark height={28} />
          </button>

          {/* Desktop Navigation links */}
          <nav className="hidden md:flex items-center space-x-8">
            <button
              type="button"
              onClick={() => scrollToSection('kako-pomazemo')}
              className="text-sm font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              {t.header.nav.diagnosis}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('usluge')}
              className="text-sm font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              {t.header.nav.architecture}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('o-nama')}
              className="text-sm font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              {t.header.nav.about}
            </button>
          </nav>

          {/* Desktop Switcher & CTA */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageToggle
              locale={locale}
              setLocale={setLocale}
              ariaLabel={t.header.langSwitcherAria}
            />
            <button
              type="button"
              onClick={() => scrollToSection('kontakt')}
              className="text-sm font-semibold px-4 py-2 border border-white/20 hover:border-[#34d399] bg-white/5 hover:bg-white/10 text-slate-100 hover:text-white rounded-[8px] transition-all duration-200 cursor-pointer"
            >
              {t.header.cta}
            </button>
          </div>

          {/* Mobile Language Toggle & Hamburger menu */}
          <div className="flex md:hidden items-center gap-3">
            <LanguageToggle
              locale={locale}
              setLocale={setLocale}
              ariaLabel={t.header.langSwitcherAria}
            />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-200 hover:text-white focus:outline-none cursor-pointer"
              aria-label={t.header.mobileMenuAria}
              aria-expanded={mobileMenuOpen}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                {mobileMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-slate-950/95 backdrop-blur-md border-b border-white/10 shadow-xl px-6 py-8 flex flex-col space-y-6">
            <button
              type="button"
              onClick={() => scrollToSection('kako-pomazemo')}
              className="text-left text-lg font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              {t.header.nav.diagnosis}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('usluge')}
              className="text-left text-lg font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              {t.header.nav.architecture}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('o-nama')}
              className="text-left text-lg font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              {t.header.nav.about}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('kontakt')}
              className="w-full text-center py-3 border border-white/20 bg-white/5 text-slate-100 font-semibold rounded-[8px] hover:border-[#34d399] hover:text-white transition-colors cursor-pointer"
            >
              {t.header.cta}
            </button>
          </div>
        )}
      </header>

      {/* Main Discrete Full-Viewport Sections */}
      <main className="w-full">
        {/* 0. Opening Full-Page Animated Logo Section — Mountains Backdrop */}
        <section
          id="uvod"
          data-snap-section
          className="relative w-full min-h-dvh flex flex-col items-center justify-center px-6 pt-16 pb-12 bg-slate-950 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/Mountains.png"
              alt=""
              fill
              priority
              className="object-cover object-center"
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-slate-950/30 bg-[radial-gradient(circle_at_center,_rgba(2,6,23,0.52)_0%,_rgba(2,6,23,0.18)_55%,_rgba(2,6,23,0.6)_100%)]"
          />

          <div className={`relative z-20 flex flex-col items-center justify-center ${panelMotion(0)}`}>
            <PromemLogo
              dark
              animateWordmark
              svgClassName="h-20 sm:h-28 md:h-36 w-auto drop-shadow-[0_10px_28px_rgba(2,6,23,0.75)]"
              wordmarkClassName="text-3xl sm:text-5xl md:text-6xl tracking-[0.28em] drop-shadow-[0_6px_20px_rgba(2,6,23,0.75)]"
              gapClassName="gap-5 sm:gap-8"
            />
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            aria-label={locale === 'hr' ? 'Pomakni se na sadržaj' : 'Scroll to content'}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 p-3 rounded-full bg-slate-950/30 backdrop-blur-sm border border-white/10 text-slate-200 hover:text-white hover:bg-slate-950/50 transition-all cursor-pointer"
          >
            <svg
              className="w-6 h-6 motion-safe:animate-bounce"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.75}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </section>
        {/* 1. Glavna (Hero) Sekcija */}
        <section
          id="hero"
          data-snap-section
          className="relative w-full min-h-dvh flex flex-col items-center justify-start px-6 pt-20 sm:pt-24 md:pt-26 pb-10 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/Endless Seas Cropped.png"
              alt=""
              fill
              priority
              className="object-cover object-center"
            />
          </div>

          {/* Blagi svijetli veo u zoni neba radi vrhunske čitljivosti charcoal slova */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_bottom,rgba(248,250,252,0.34)_0%,rgba(248,250,252,0.18)_48%,transparent_76%)]"
          />

          <div
            className={`max-w-3xl w-full mx-auto px-4 sm:px-8 pt-2 pb-6 text-center relative z-20 flex flex-col items-center ${panelMotion(1)}`}
          >
            <span className="text-[11px] font-bold tracking-[0.22em] text-[#006B48] uppercase mb-2">
              {t.hero.eyebrow}
            </span>

            <h1
              className={`${plusJakartaSans.className} text-2xl sm:text-3xl md:text-[36px] font-extrabold tracking-tight leading-[1.18] max-w-2xl drop-shadow-[0_1px_12px_rgba(255,255,255,0.4)]`}
            >
              <span className="block text-[#182026]">
                <GlowText text={t.hero.h1Line1} variant="light" delayMs={180} />
              </span>
              <span className="block mt-1.5 text-[#2C3742]">
                <GlowText text={t.hero.h1Line2} variant="light" delayMs={180} afterTexts={[t.hero.h1Line1]} />
              </span>
            </h1>

            <div className="mt-4 space-y-3 text-sm sm:text-[15.5px] text-[#1E262E] leading-relaxed font-medium max-w-2xl text-justify hyphens-none drop-shadow-[0_1px_10px_rgba(255,255,255,0.35)]">
              <p>{t.hero.bodyParagraph1}</p>
              <p>{t.hero.bodyParagraph2}</p>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => scrollToSection('kontakt')}
                className="relative overflow-hidden inline-flex items-center justify-center px-7 py-3.5 bg-[#182026] text-slate-50 text-sm sm:text-base font-semibold rounded-[8px] hover:bg-[#008F5F] transition-all duration-200 shadow-lg shadow-slate-950/25 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <GlowCellSweep delayMs={180} afterTexts={[t.hero.h1Line1, t.hero.h1Line2]} />
                <span className="relative z-20">{t.hero.cta}</span>
              </button>
            </div>

            <p className="mt-3 text-xs sm:text-sm text-[#232D36] font-semibold max-w-xl text-justify [text-align-last:center] hyphens-none drop-shadow-[0_1px_8px_rgba(255,255,255,0.4)]">
              {t.hero.subtext}
            </p>
          </div>
        </section>
        {/* 2. Sekcija Transformacije (Prije i Poslije) — Frameless Organic Composition */}
        <section
          id="kako-pomazemo"
          data-snap-section
          className="relative w-full min-h-dvh flex flex-col justify-end px-6 pt-24 pb-10 sm:pb-14 lg:pb-16 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/Working Bees Macro.png"
              alt=""
              fill
              className="object-cover object-center"
            />
          </div>

          {/* Prirodna kinematografska sjena u donjoj polovici saća (bez okvira, gornji makro kadar ostaje potpuno čist) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_bottom,rgba(12,10,9,0.06)_0%,rgba(12,10,9,0.28)_34%,rgba(12,10,9,0.78)_64%,rgba(12,10,9,0.92)_100%)]"
          />

          <div className={`max-w-6xl w-full mx-auto relative z-20 ${panelMotion(2)}`}>
            {/* Editorial Header — lijevo poravnat da ostavi pčelu gore desno potpuno otvorenu */}
            <div className="max-w-2xl mb-8 sm:mb-10">
              <span className="text-[11px] font-bold tracking-[0.24em] text-amber-300/95 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                {t.transformation.eyebrow}
              </span>
              <h2
                className={`${plusJakartaSans.className} text-2xl sm:text-3xl md:text-[36px] font-extrabold text-[#FAF8F5] mt-1.5 tracking-tight leading-[1.16] drop-shadow-[0_4px_20px_rgba(0,0,0,0.92)]`}
              >
                <GlowText text={t.transformation.heading} delayMs={180} />
              </h2>
              <div className="w-14 h-[2px] bg-gradient-to-r from-amber-300/90 via-[#34d399] to-transparent mt-3.5" />
            </div>

            {/* Frameless Two-Column Split s diskretnom okomitom linijom */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-stretch relative pt-2 border-t border-white/15">
              {/* Tanka okomita arhitektonska podjela na desktopu */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 top-6 bottom-2 w-px bg-gradient-to-b from-white/25 via-white/10 to-transparent"
              />

              {/* BEFORE Column */}
              <div className="flex flex-col justify-between pt-4 md:pr-4">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3
                      className={`${plusJakartaSans.className} text-lg sm:text-xl font-bold text-[#F5F5F4] drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]`}
                    >
                      <GlowText text={t.transformation.before.heading} delayMs={180} afterTexts={[t.transformation.heading]} />
                    </h3>
                    <span
                      aria-hidden="true"
                      className="text-amber-300/85 text-xs font-bold tracking-widest uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                    >
                      01
                    </span>
                  </div>

                  <ul className="space-y-3.5">
                    {t.transformation.before.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start">
                        <span
                          aria-hidden="true"
                          className="flex-shrink-0 text-amber-400/95 text-sm font-bold mr-3.5 mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                        >
                          ✕
                        </span>
                        <span className="text-[#E7E5E4] text-sm sm:text-[15px] leading-relaxed text-justify hyphens-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                          {bullet}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-3 border-t border-white/10 text-[11px] text-amber-200/80 font-bold tracking-[0.2em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {t.transformation.before.footerLabel}
                </div>
              </div>

              {/* AFTER Column */}
              <div className="flex flex-col justify-between pt-4 md:pl-4">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3
                      className={`${plusJakartaSans.className} text-lg sm:text-xl font-bold text-[#FAF8F5] drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]`}
                    >
                      <GlowText text={t.transformation.after.heading} delayMs={180} afterTexts={[t.transformation.heading, t.transformation.before.heading]} />
                    </h3>
                    <span
                      aria-hidden="true"
                      className="text-[#34d399] text-xs font-bold tracking-widest uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                    >
                      02
                    </span>
                  </div>

                  <ul className="space-y-3.5">
                    {t.transformation.after.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start">
                        <span
                          aria-hidden="true"
                          className="flex-shrink-0 text-[#34d399] text-sm font-bold mr-3.5 mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                        >
                          ✓
                        </span>
                        <span className="text-[#FAF8F5] text-sm sm:text-[15px] font-medium leading-relaxed text-justify hyphens-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                          {bullet}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-3 border-t border-[#34d399]/25 text-[11px] text-[#34d399] font-bold tracking-[0.2em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {t.transformation.after.footerLabel}
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* 3. Usluge Sekcija — Frameless Architectural Composition */}
        <section
          id="usluge"
          data-snap-section
          className="relative w-full min-h-dvh flex flex-col justify-between px-6 pt-24 pb-12 sm:pb-14 lg:pb-16 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/Limestone Platinum Merge Wave.png"
              alt=""
              fill
              className="object-cover object-center"
            />
          </div>

          {/* Neprimjetna sjena u gornjem lijevom kutu i donjoj trećini dok središnja skulptura ostaje potpuno čista */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_bottom,rgba(2,6,23,0.52)_0%,rgba(2,6,23,0.08)_34%,rgba(2,6,23,0.76)_66%,rgba(2,6,23,0.94)_100%)]"
          />

          <div
            className={`max-w-6xl w-full mx-auto flex-1 flex flex-col justify-between relative z-20 ${panelMotion(3)}`}
          >
            {/* Top-Left Editorial Header u tamnom prostoru iznad stijene */}
            <div className="max-w-xl pt-1 sm:pt-3">
              <span className="text-[11px] font-bold tracking-[0.24em] text-amber-200/95 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                {t.services.eyebrow}
              </span>
              <h2
                className={`${plusJakartaSans.className} text-2xl sm:text-3xl md:text-[38px] font-extrabold text-slate-50 mt-1.5 tracking-tight leading-[1.15] drop-shadow-[0_4px_22px_rgba(0,0,0,0.95)]`}
              >
                <GlowText text={t.services.heading} delayMs={180} />
              </h2>
              <div className="w-14 h-[2px] bg-gradient-to-r from-amber-200/90 via-[#34d399] to-transparent mt-3.5" />
            </div>

            {/* Bottom Three Frameless Architectural Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 items-stretch border-t border-white/20 pt-6 mt-10 md:divide-x md:divide-white/15">
              {t.services.cards.map((card, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col justify-between ${idx === 0
                    ? 'md:pr-8'
                    : idx === 1
                      ? 'md:px-8'
                      : 'md:pl-8'
                    }`}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => scrollToSection('kontakt')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        scrollToSection('kontakt');
                      }
                    }}
                    className="relative overflow-hidden rounded-xl p-3 -m-3 flex-1 flex flex-col justify-between transition-colors duration-300 hover:bg-sky-400/[0.06] focus:outline-none focus-visible:ring-1 focus-visible:ring-sky-400/60 cursor-pointer"
                  >
                    <GlowCellSweep
                      delayMs={180}
                      afterTexts={[
                        t.services.heading,
                        ...t.services.cards.slice(0, idx + 1).map((c) => c.title),
                      ]}
                      afterCellsCount={idx}
                    />
                    <div className="relative z-20">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <span className="text-[11px] font-bold text-[#34d399] uppercase tracking-[0.2em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                          {card.badge}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-xs font-bold tracking-widest text-amber-200/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                        >
                          0{idx + 1}
                        </span>
                      </div>

                      <h3
                        className={`${plusJakartaSans.className} text-lg sm:text-xl font-bold text-slate-50 leading-snug drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]`}
                      >
                        <GlowText
                          text={card.title}
                          delayMs={180}
                          afterTexts={[
                            t.services.heading,
                            ...t.services.cards.slice(0, idx).map((c) => c.title),
                          ]}
                          afterCellsCount={idx}
                        />
                      </h3>

                      <p className="mt-3 text-slate-200 leading-relaxed text-sm text-justify hyphens-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                        {card.body}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. O nama — Frameless Valley Foresight Composition */}
        <section
          id="o-nama"
          data-snap-section
          className="relative w-full min-h-dvh flex flex-col justify-end px-6 pt-24 pb-10 sm:pb-12 lg:pb-14 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/Valley Foresight.png"
              alt=""
              fill
              className="object-cover object-center"
            />
          </div>

          {/* Svijetli horizont gore ostaje otvoren, dok desna i donja zona stijena dobivaju meku dubinu za bijeli tekst */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_bottom,rgba(8,13,23,0.05)_0%,rgba(8,13,23,0.42)_34%,rgba(8,13,23,0.84)_68%,rgba(8,13,23,0.94)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_72%_58%,rgba(8,13,23,0.58)_0%,transparent_68%)]"
          />

          <div className={`max-w-6xl w-full mx-auto relative z-20 ${panelMotion(4)}`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              {/* Left Side: Clean Staggered Team Portraits */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-5 max-w-md w-full mx-auto lg:mx-0">
                <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(2,6,23,0.75)] ring-1 ring-white/15">
                  <Image
                    src="/images/Zarko Medancic Photo.jpeg"
                    sizes="(max-width: 1024px) 45vw, 220px"
                    alt={t.about.members.zarko.name}
                    fill
                    className="object-cover object-top"
                  />
                </div>
                <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(2,6,23,0.75)] ring-1 ring-white/15 mt-8 lg:mt-12">
                  <Image
                    src="/images/Masa Medancic Photo.jpeg"
                    sizes="(max-width: 1024px) 45vw, 220px"
                    alt={t.about.members.masa.name}
                    fill
                    className="object-cover object-top"
                  />
                </div>
              </div>

              {/* Right Side: Pure Frameless Leadership Typography */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <span className="text-[11px] font-bold tracking-[0.24em] text-[#34d399] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                  {t.about.eyebrow}
                </span>
                <h2
                  className={`${plusJakartaSans.className} text-2xl sm:text-3xl md:text-[34px] font-extrabold text-slate-50 mt-1.5 mb-3.5 tracking-tight leading-[1.16] drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]`}
                >
                  <GlowText text={t.about.heading} delayMs={180} />
                </h2>

                <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed font-normal mb-5 text-justify hyphens-none drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]">
                  {t.about.intro}
                </p>

                <div className="space-y-4 pt-4 border-t border-white/20">
                  {/* Zarko CV */}
                  <div className="flex flex-col">
                    <h3
                      className={`${plusJakartaSans.className} text-base sm:text-lg font-bold text-slate-50 flex items-center drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#34d399] mr-2.5 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
                      <GlowText text={t.about.members.zarko.name} delayMs={180} afterTexts={[t.about.heading]} />
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-[13.5px] text-slate-100 leading-relaxed pl-4.5 text-justify hyphens-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                      {t.about.members.zarko.bio}
                    </p>
                  </div>

                  {/* Masa CV */}
                  <div className="flex flex-col pt-3.5 border-t border-white/15">
                    <h3
                      className={`${plusJakartaSans.className} text-base sm:text-lg font-bold text-slate-50 flex items-center drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#34d399] mr-2.5 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
                      <GlowText text={t.about.members.masa.name} delayMs={180} afterTexts={[t.about.heading, t.about.members.zarko.name]} />
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-[13.5px] text-slate-100 leading-relaxed pl-4.5 text-justify hyphens-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                      {t.about.members.masa.bio}
                    </p>
                  </div>

                  {/* Locations info */}
                  <div className="pt-3.5 border-t border-white/15 flex items-center justify-between gap-4 flex-wrap text-xs font-semibold text-slate-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                    <div>{t.about.locationsLabel}</div>
                    <div className="text-[#34d399]">{t.about.locationsValue}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Kontakt Obrazac + Integrated Footer — Frameless Forest Canopy & Floor */}
        <section
          id="kontakt"
          data-snap-section
          className="relative w-full min-h-dvh flex flex-col justify-between pt-20 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/Woods.png"
              alt=""
              fill
              className="object-cover object-center"
            />
          </div>

          {/* Meka šumska sjena u središtu i uz tamno tlo paprati bez ikakvog pravokutnog okvira */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_bottom,rgba(4,12,10,0.16)_0%,rgba(4,12,10,0.52)_42%,rgba(4,12,10,0.82)_80%,rgba(2,6,23,0.95)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_50%_54%,rgba(4,12,10,0.52)_0%,transparent_66%)]"
          />

          {/* Centered Frameless Form Area */}
          <div
            className={`flex-1 flex flex-col items-center justify-end pb-6 sm:pb-8 px-6 relative z-20 ${panelMotion(5)}`}
          >
            <div className="max-w-3xl w-full mx-auto">
              {/* Frameless Header */}
              <div className="text-center max-w-2xl mx-auto mb-7">
                <span className="text-[11px] font-bold tracking-[0.24em] text-[#34d399] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                  {t.contact.eyebrow}
                </span>

                <h2
                  className={`${plusJakartaSans.className} text-xl sm:text-2xl md:text-[32px] font-extrabold text-slate-50 mt-1.5 tracking-tight leading-[1.18] drop-shadow-[0_4px_22px_rgba(0,0,0,0.95)]`}
                >
                  <GlowText text={t.contact.heading} delayMs={180} />
                </h2>

                <p className="mt-2.5 text-xs sm:text-sm text-slate-100 max-w-xl mx-auto text-justify [text-align-last:center] hyphens-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                  {t.contact.subheading}
                </p>
              </div>

              {/* Frameless Minimal Architectural Form */}
              <div className="pt-2">
                {submitSuccess ? (
                  <div className="text-center py-8 flex flex-col items-center justify-center space-y-4 border-t border-b border-white/20">
                    <div className="w-12 h-12 rounded-full bg-[#00A870]/25 text-[#34d399] flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <h3
                      className={`${plusJakartaSans.className} text-xl font-bold text-slate-50 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]`}
                    >
                      <GlowText text={t.contact.successHeading} delayMs={180} />
                    </h3>
                    <p className="text-slate-100 max-w-md text-sm leading-relaxed text-justify [text-align-last:center] hyphens-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                      {t.contact.successBody}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitSuccess(false)}
                      className="mt-2 text-sm font-semibold text-[#34d399] hover:underline cursor-pointer"
                    >
                      {t.contact.successReset}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    {submitError && (
                      <div
                        role="alert"
                        className="py-2 px-3 border-l-2 border-red-400 bg-red-950/50 text-xs sm:text-sm text-red-100 font-medium"
                      >
                        {submitError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="flex flex-col">
                        <label
                          htmlFor="name"
                          className="text-[11px] font-bold text-slate-100 mb-1 tracking-wider uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                        >
                          {t.contact.fields.nameLabel}
                        </label>
                        <input
                          type="text"
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t.contact.fields.namePlaceholder}
                          autoComplete="name"
                          required
                          className="bg-transparent border-0 border-b border-white/40 focus:outline-none focus:border-[#34d399] px-0.5 py-2.5 text-slate-50 placeholder-slate-300/65 transition-colors text-sm w-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                        />
                      </div>

                      <div className="flex flex-col">
                        <label
                          htmlFor="email"
                          className="text-[11px] font-bold text-slate-100 mb-1 tracking-wider uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                        >
                          {t.contact.fields.emailLabel}
                        </label>
                        <input
                          type="email"
                          id="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={t.contact.fields.emailPlaceholder}
                          autoComplete="email"
                          required
                          className="bg-transparent border-0 border-b border-white/40 focus:outline-none focus:border-[#34d399] px-0.5 py-2.5 text-slate-50 placeholder-slate-300/65 transition-colors text-sm w-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                        />
                      </div>

                      <div className="flex flex-col">
                        <label
                          htmlFor="phone"
                          className="text-[11px] font-bold text-slate-100 mb-1 tracking-wider uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                        >
                          {t.contact.fields.phoneLabel}
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={t.contact.fields.phonePlaceholder}
                          autoComplete="tel"
                          className="bg-transparent border-0 border-b border-white/40 focus:outline-none focus:border-[#34d399] px-0.5 py-2.5 text-slate-50 placeholder-slate-300/65 transition-colors text-sm w-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col">
                      <label
                        htmlFor="message"
                        className="text-[11px] font-bold text-slate-100 mb-1 tracking-wider uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                      >
                        {t.contact.fields.messageLabel}
                      </label>
                      <textarea
                        id="message"
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={t.contact.fields.messagePlaceholder}
                        required
                        className="bg-transparent border-0 border-b border-white/40 focus:outline-none focus:border-[#34d399] px-0.5 py-2 text-slate-50 placeholder-slate-300/65 transition-colors text-sm w-full resize-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                      />
                    </div>

                    <div className="pt-2 flex justify-center">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="relative overflow-hidden w-full sm:w-auto sm:min-w-[280px] px-10 py-3.5 bg-[#00A870] text-white font-bold rounded-[8px] hover:bg-[#009060] transition-all transform hover:-translate-y-0.5 duration-200 shadow-[0_12px_32px_rgba(0,0,0,0.55)] flex items-center justify-center space-x-2 disabled:opacity-85 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <GlowCellSweep delayMs={180} afterTexts={[t.contact.heading]} />
                        {isSubmitting ? (
                          <>
                            <svg
                              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                            <span>{t.contact.submitLoading}</span>
                          </>
                        ) : (
                          <span>{t.contact.submitDefault}</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Frameless Footer Bar Merged into the Dark Forest Floor */}
          <footer className="relative z-20 border-t border-white/15 py-4 px-6">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={scrollToTop}
                className="flex items-center cursor-pointer hover:opacity-90 transition-opacity"
              >
                <PromemLogo dark height={22} />
              </button>

              <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-xs sm:text-sm text-slate-300">
                <button
                  type="button"
                  onClick={() => scrollToSection('kako-pomazemo')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.footer.links.diagnosis}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('usluge')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.footer.links.architecture}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('o-nama')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.footer.links.about}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('kontakt')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.footer.links.contact}
                </button>
              </div>

              <p className="text-xs text-slate-400 font-medium text-center sm:text-right">
                &copy; {new Date().getFullYear()} {t.footer.rights}
              </p>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  AUTHORS_NOTE,
  BookPart,
  CHAPTERS,
  ChapterItem,
  PARTS,
  TOTAL_WORDS,
} from './data/bookData';
import { ChapterProse } from './components/ChapterProse';

type ViewMode = 'manuscript' | 'contents' | 'wordcount' | 'search';
type FontScale = 'sm' | 'md' | 'lg';

const FONT_CLASS_MAP: Record<FontScale, string> = {
  sm: 'text-[16px]',
  md: 'text-[18px]',
  lg: 'text-[20px]',
};

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('manuscript');
  const [activeChapterNum, setActiveChapterNum] = useState<number>(1);
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const readingTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeChapterNum, viewMode]);

  const activeChapter: ChapterItem = useMemo(
    () => CHAPTERS.find((c) => c.number === activeChapterNum) || CHAPTERS[0],
    [activeChapterNum]
  );

  const activePart: BookPart = useMemo(
    () => PARTS.find((p) => p.number === activeChapter.partNumber) || PARTS[0],
    [activeChapter]
  );

  const prevChapter = useMemo(
    () => CHAPTERS.find((c) => c.number === activeChapter.number - 1) || null,
    [activeChapter]
  );

  const nextChapter = useMemo(
    () => CHAPTERS.find((c) => c.number === activeChapter.number + 1) || null,
    [activeChapter]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: Array<{
      chapter: ChapterItem;
      part: BookPart;
      matches: number;
      snippet: string;
    }> = [];

    for (const ch of CHAPTERS) {
      const haystack = `${ch.fullHeading}\n${ch.body}`;
      const lower = haystack.toLowerCase();
      let idx = lower.indexOf(q);
      if (idx === -1) continue;
      let count = 0;
      let firstIdx = idx;
      while (idx !== -1) {
        count++;
        idx = lower.indexOf(q, idx + q.length);
      }
      const start = Math.max(0, firstIdx - 70);
      const end = Math.min(haystack.length, firstIdx + q.length + 130);
      const snippet =
        (start > 0 ? '...' : '') +
        haystack.slice(start, end).replace(/\n+/g, ' ').trim() +
        (end < haystack.length ? '...' : '');
      const part = PARTS.find((p) => p.number === ch.partNumber) || PARTS[0];
      results.push({ chapter: ch, part, matches: count, snippet });
    }
    return results;
  }, [searchQuery]);

  const selectChapter = (num: number) => {
    setActiveChapterNum(num);
    setViewMode('manuscript');
    setMobileTocOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadManuscript = () => {
    const link = document.createElement('a');
    link.href = '/The_Life_of_Vladimir_Vladimirovich_Putin.txt';
    link.download = 'The_Life_of_Vladimir_Vladimirovich_Putin.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141311] text-[#1C1917] dark:text-[#F5F2EB] transition-colors duration-200 selection:bg-[#1E3A8A]/20 dark:selection:bg-sky-400/25">
      {/* Slim Top Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-[#1E3A8A] dark:bg-sky-400 transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Primary Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E5DFD5] dark:border-[#2C2925] bg-[#FBF9F5]/95 dark:bg-[#141311]/95 backdrop-blur-sm">
        <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => selectChapter(1)}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F2EB] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] cursor-pointer"
          >
            The Life of Vladimir Vladimirovich Putin
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-sans font-medium text-stone-600 dark:text-stone-400"
          >
            {(
              [
                ['manuscript', 'Manuscript'],
                ['contents', 'Contents'],
                ['wordcount', 'Word Count'],
                ['search', 'Search'],
              ] as Array<[ViewMode, string]>
            ).map(([mode, label]) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setViewMode(mode);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] ${
                    active
                      ? 'text-[#1E3A8A] dark:text-sky-300 border-[#1E3A8A] dark:border-sky-300'
                      : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadManuscript}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-sans font-medium tracking-wide bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-sky-700 dark:hover:bg-sky-600 text-white rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download .TXT</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip */}
      <div className="md:hidden border-b border-[#E5DFD5] dark:border-[#2C2925] bg-[#F4EFE6] dark:bg-[#1A1815] px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 overflow-x-auto text-xs font-sans font-medium">
          {(
            [
              ['manuscript', 'Manuscript'],
              ['contents', 'Contents'],
              ['wordcount', 'Word Count'],
              ['search', 'Search'],
            ] as Array<[ViewMode, string]>
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-2.5 py-1.5 rounded whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === mode
                  ? 'bg-[#1E3A8A] text-white dark:bg-sky-700'
                  : 'text-stone-700 dark:text-stone-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {viewMode === 'manuscript' && (
          <button
            type="button"
            onClick={() => setMobileTocOpen((v) => !v)}
            aria-label="Toggle episode index"
            className="p-2 text-stone-700 dark:text-stone-300 shrink-0 cursor-pointer"
          >
            {mobileTocOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Editorial Masthead */}
      <section className="border-b border-[#E5DFD5] dark:border-[#2C2925] bg-[#F6F2EA] dark:bg-[#191714]">
        <div className="max-w-[1380px] mx-auto px-6 py-8 md:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="font-sans text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>Walusimbi Leon</span>
              <span aria-hidden="true">·</span>
              <span>Motivational Biography</span>
              <span aria-hidden="true">·</span>
              <span className="font-data">{TOTAL_WORDS.toLocaleString()} Words</span>
              <span aria-hidden="true">·</span>
              <span>4 Parts, 22 Chapters</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F2EB] mt-2 leading-[1.15] [text-wrap:balance]">
              The Life of Vladimir Vladimirovich Putin Manuscript
            </h1>
            <p className="font-prose text-base text-stone-600 dark:text-stone-300 mt-3 leading-relaxed">
              From Baskov Lane in 1952 through Dresden, St. Petersburg, Moscow, and Arctic infrastructure corridors—twenty-two chapters spanning{' '}
              <span className="font-data text-sm font-medium text-[#1E3A8A] dark:text-sky-300">
                {TOTAL_WORDS.toLocaleString()}
              </span>{' '}
              words of biographical prose.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              className="inline-flex items-center p-1 bg-[#EAE4D9] dark:bg-[#23201C] rounded-md border border-[#DDD5C7] dark:border-[#322E29]"
              role="group"
              aria-label="Text size"
            >
              {(
                [
                  ['sm', 'Small'],
                  ['md', 'Standard'],
                  ['lg', 'Large'],
                ] as Array<[FontScale, string]>
              ).map(([scale, label]) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setFontScale(scale)}
                  className={`px-3 py-1.5 text-xs font-sans font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    fontScale === scale
                      ? 'bg-[#FBF9F5] dark:bg-[#141311] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-[#1C1917] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-sans font-medium rounded-md border border-[#DDD5C7] dark:border-[#322E29] bg-[#FBF9F5] dark:bg-[#23201C] text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-stone-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Paper Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Night Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-[1380px] mx-auto px-6 py-10">
        {viewMode === 'manuscript' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start" ref={readingTopRef}>
            <aside
              className={`${
                mobileTocOpen ? 'block' : 'hidden'
              } lg:block lg:col-span-3 lg:sticky lg:top-24 border border-[#E5DFD5] dark:border-[#2C2925] bg-[#F6F2EA]/70 dark:bg-[#191714] rounded-md p-5 max-h-[calc(100vh-8rem)] overflow-y-auto`}
              aria-label="Book table of contents"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5DFD5] dark:border-[#2C2925]">
                <span className="font-sans text-xs uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">
                  Table of Contents
                </span>
                <span className="font-data text-xs text-stone-500 dark:text-stone-400">
                  22 Ch.
                </span>
              </div>

              <div className="space-y-6">
                {PARTS.map((part) => (
                  <div key={part.number}>
                    <div className="mb-2">
                      <div className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#1E3A8A] dark:text-sky-300 font-semibold">
                        Part {part.roman}
                      </div>
                      <div className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                        {part.title}
                      </div>
                    </div>
                    <ul className="space-y-1">
                      {part.chapters.map((ch) => {
                        const isActive = ch.number === activeChapter.number;
                        return (
                          <li key={ch.number}>
                            <button
                              type="button"
                              onClick={() => selectChapter(ch.number)}
                              className={`w-full text-left px-2.5 py-2 rounded transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#1E3A8A]/10 dark:bg-sky-400/15 text-[#1E3A8A] dark:text-sky-300'
                                  : 'hover:bg-[#ECE6DA] dark:hover:bg-[#24211D] text-stone-700 dark:text-stone-300'
                              }`}
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-sans text-xs font-medium truncate">
                                  {String(ch.number).padStart(2, '0')}. {ch.title}
                                </span>
                                <span className="font-data text-[11px] text-stone-500 dark:text-stone-400 shrink-0">
                                  {ch.wordCount.toLocaleString()}
                                </span>
                              </div>
                              <div className="font-sans text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                                {ch.readingMinutes} min read
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </aside>

            <article className="lg:col-span-6 lg:col-start-4">
              <div className="max-w-prose mx-auto">
                <div className="pb-6 mb-8 border-b border-[#E5DFD5] dark:border-[#2C2925]">
                  <div className="font-sans text-xs uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[#1E3A8A] dark:text-sky-300 font-semibold">
                      Part {activePart.roman}: {activePart.title}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-data">{activeChapter.wordCount.toLocaleString()} words</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeChapter.readingMinutes} min read</span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5F2EB] mt-3 leading-tight [text-wrap:balance]">
                    Chapter {activeChapter.number}: {activeChapter.title}
                  </h2>
                  <p className="font-prose italic text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-3">
                    {activePart.epigraph}
                  </p>
                </div>

                <ChapterProse body={activeChapter.body} fontSizeClass={FONT_CLASS_MAP[fontScale]} />

                {activeChapter.number === 22 && (
                  <aside className="mt-14 pt-8 border-t border-[#E5DFD5] dark:border-[#2C2925]">
                    <div className="font-sans text-xs uppercase tracking-[0.16em] text-[#1E3A8A] dark:text-sky-300 font-semibold mb-3">
                      End of Volume
                    </div>
                    <div className="font-prose italic text-base leading-relaxed text-stone-700 dark:text-stone-300 space-y-4">
                      {AUTHORS_NOTE.split('\n\n').map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </aside>
                )}

                <nav
                  aria-label="Chapter pagination"
                  className="mt-14 pt-8 border-t border-[#E5DFD5] dark:border-[#2C2925] grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {prevChapter ? (
                    <button
                      type="button"
                      onClick={() => selectChapter(prevChapter.number)}
                      className="flex items-start gap-3 p-4 rounded-md border border-[#E5DFD5] dark:border-[#2C2925] bg-[#F6F2EA]/50 dark:bg-[#191714] hover:border-[#1E3A8A] dark:hover:border-sky-400 text-left transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 mt-1 text-stone-500 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-sans text-[11px] uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">
                          Previous Chapter
                        </div>
                        <div className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F2EB] truncate mt-0.5">
                          {prevChapter.number}. {prevChapter.title}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextChapter ? (
                    <button
                      type="button"
                      onClick={() => selectChapter(nextChapter.number)}
                      className="flex items-start justify-end gap-3 p-4 rounded-md border border-[#E5DFD5] dark:border-[#2C2925] bg-[#F6F2EA]/50 dark:bg-[#191714] hover:border-[#1E3A8A] dark:hover:border-sky-400 text-right transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-sans text-[11px] uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">
                          Next Chapter
                        </div>
                        <div className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F2EB] truncate mt-0.5">
                          {nextChapter.number}. {nextChapter.title}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 mt-1 text-stone-500 shrink-0" aria-hidden="true" />
                    </button>
                  ) : (
                    <div />
                  )}
                </nav>
              </div>
            </article>
          </div>
        )}

        {viewMode === 'contents' && (
          <section className="max-w-4xl mx-auto space-y-10">
            <div className="pb-6 border-b border-[#E5DFD5] dark:border-[#2C2925]">
              <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                Table of Contents
              </h2>
              <p className="font-prose text-base text-stone-600 dark:text-stone-300 mt-2">
                Select any episode to jump directly into reading mode.
              </p>
            </div>

            <div className="space-y-10">
              {PARTS.map((part) => (
                <div
                  key={part.number}
                  className="border border-[#E5DFD5] dark:border-[#2C2925] bg-[#F6F2EA]/50 dark:bg-[#191714] rounded-md p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 mb-4 border-b border-[#E5DFD5] dark:border-[#2C2925]">
                    <div>
                      <span className="font-sans text-xs uppercase tracking-[0.16em] text-[#1E3A8A] dark:text-sky-300 font-semibold">
                        Part {part.roman}
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F5F2EB] mt-1">
                        {part.title}
                      </h3>
                    </div>
                    <div className="font-data text-xs text-stone-500 dark:text-stone-400">
                      {part.totalWords.toLocaleString()} words
                    </div>
                  </div>
                  <p className="font-prose italic text-sm text-stone-600 dark:text-stone-400 mb-5">
                    {part.epigraph}
                  </p>
                  <div className="divide-y divide-[#E5DFD5] dark:divide-[#2C2925]">
                    {part.chapters.map((ch) => (
                      <button
                        key={ch.number}
                        type="button"
                        onClick={() => selectChapter(ch.number)}
                        className="w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left hover:bg-[#ECE6DA]/70 dark:hover:bg-[#23201C] rounded transition-colors cursor-pointer"
                      >
                        <div className="flex items-baseline gap-3 min-w-0">
                          <BookOpen className="w-4 h-4 text-[#1E3A8A] dark:text-sky-300 shrink-0 translate-y-0.5" />
                          <span className="font-display text-lg text-[#1C1917] dark:text-[#F5F2EB] truncate">
                            Chapter {ch.number}: {ch.title}
                          </span>
                        </div>
                        <div className="font-data text-xs text-stone-500 dark:text-stone-400 shrink-0">
                          {ch.wordCount.toLocaleString()} words · {ch.readingMinutes} min
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {viewMode === 'wordcount' && (
          <section className="max-w-4xl mx-auto space-y-8">
            <div className="pb-6 border-b border-[#E5DFD5] dark:border-[#2C2925]">
              <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                Word Count Breakdown
              </h2>
              <p className="font-prose text-base text-stone-600 dark:text-stone-300 mt-2">
                Full biography word count across all four audiobook parts and twenty-two chapters ({TOTAL_WORDS.toLocaleString()} words total).
              </p>
            </div>

            <div className="overflow-x-auto border border-[#E5DFD5] dark:border-[#2C2925] rounded-md">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5DFD5] dark:border-[#2C2925] bg-[#F4EFE6] dark:bg-[#211E1A] font-sans text-xs uppercase tracking-[0.12em] text-stone-600 dark:text-stone-300">
                    <th className="py-3.5 px-4">Part / Chapter</th>
                    <th className="py-3.5 px-4 text-right">Reading Time</th>
                    <th className="py-3.5 px-4 text-right">Words</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFD5] dark:divide-[#2C2925] text-sm">
                  {PARTS.map((part) => (
                    <React.Fragment key={part.number}>
                      <tr className="bg-[#F8F5EE] dark:bg-[#1D1B18] font-medium">
                        <td className="py-3 px-4 font-display text-[#1E3A8A] dark:text-sky-300">
                          Part {part.roman}: {part.title}
                        </td>
                        <td className="py-3 px-4 font-data text-right text-stone-500 dark:text-stone-400">
                          {Math.max(1, Math.round(part.totalWords / 235))} min
                        </td>
                        <td className="py-3 px-4 font-data text-right font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                          {part.totalWords.toLocaleString()}
                        </td>
                      </tr>
                      {part.chapters.map((ch) => (
                        <tr
                          key={ch.number}
                          className="hover:bg-[#F4EFE6]/60 dark:hover:bg-[#23201C] transition-colors"
                        >
                          <td className="py-2.5 px-4 pl-8">
                            <button
                              type="button"
                              onClick={() => selectChapter(ch.number)}
                              className="font-prose text-left hover:text-[#1E3A8A] dark:hover:text-sky-300 hover:underline cursor-pointer"
                            >
                              Chapter {ch.number}: {ch.title}
                            </button>
                          </td>
                          <td className="py-2.5 px-4 font-data text-right text-stone-500 dark:text-stone-400">
                            {ch.readingMinutes} min
                          </td>
                          <td className="py-2.5 px-4 font-data text-right text-[#1C1917] dark:text-[#F5F2EB]">
                            {ch.wordCount.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {viewMode === 'search' && (
          <section className="max-w-3xl mx-auto space-y-8">
            <div className="pb-6 border-b border-[#E5DFD5] dark:border-[#2C2925]">
              <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                Search Manuscript
              </h2>
              <p className="font-prose text-base text-stone-600 dark:text-stone-300 mt-2">
                Search across all 22 chapters and {TOTAL_WORDS.toLocaleString()} words for characters,
                places, or specific passages.
              </p>
              <div className="mt-5 relative">
                <Search
                  className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try searching for Leningrad, Baskov Lane, Rakhlin, Dresden, Kursk, Yamal, or Stolypin..."
                  className="w-full pl-10 pr-4 py-3 text-sm font-sans rounded-md border border-[#D6CEBE] dark:border-[#3A352E] bg-[#FBF9F5] dark:bg-[#191714] text-[#1C1917] dark:text-[#F5F2EB] placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-sky-400"
                />
              </div>
            </div>

            {searchQuery.trim().length < 2 ? (
              <div className="py-12 text-center font-prose text-stone-500 dark:text-stone-400">
                Enter at least two characters to search the full manuscript.
              </div>
            ) : searchResults.length === 0 ? (
              <div className="py-12 text-center font-prose text-stone-500 dark:text-stone-400">
                No passages matched &ldquo;{searchQuery.trim()}&rdquo;.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="font-sans text-xs uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">
                  Found in {searchResults.length}{' '}
                  {searchResults.length === 1 ? 'chapter' : 'chapters'}
                </div>
                {searchResults.map(({ chapter, part, matches, snippet }) => (
                  <button
                    key={chapter.number}
                    type="button"
                    onClick={() => selectChapter(chapter.number)}
                    className="w-full text-left border border-[#E5DFD5] dark:border-[#2C2925] bg-[#F6F2EA]/60 dark:bg-[#191714] hover:border-[#1E3A8A] dark:hover:border-sky-400 rounded-md p-5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="font-sans text-xs uppercase tracking-[0.14em] text-[#1E3A8A] dark:text-sky-300 font-semibold">
                        Part {part.roman} · Chapter {chapter.number}
                      </div>
                      <div className="font-data text-xs text-stone-500 dark:text-stone-400">
                        {matches} {matches === 1 ? 'match' : 'matches'}
                      </div>
                    </div>
                    <div className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F5F2EB] mt-1">
                      {chapter.title}
                    </div>
                    <p className="font-prose text-sm text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
                      {snippet}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mt-16 border-t border-[#E5DFD5] dark:border-[#2C2925] py-8">
        <div className="max-w-[1380px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-stone-500 dark:text-stone-400">
          <div>
            The Life of Vladimir Vladimirovich Putin · by Walusimbi Leon ·{' '}
            <span className="font-data">{TOTAL_WORDS.toLocaleString()} words</span>
          </div>
          <button
            type="button"
            onClick={handleDownloadManuscript}
            className="hover:text-[#1E3A8A] dark:hover:text-sky-300 underline underline-offset-4 cursor-pointer"
          >
            Export Complete Text File (.TXT)
          </button>
        </div>
      </footer>
    </div>
  );
}

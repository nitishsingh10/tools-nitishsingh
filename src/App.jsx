import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  Download,
  ExternalLink,
  Github,
  Layers,
  Maximize2,
  Menu,
  Pause,
  Play,
  Plug,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import {
  AnimatedContent,
  BlurText,
  CountUp,
  DecryptedText,
  ShinyText,
  SpotlightCard,
} from './components/ReactBits';
import {
  GITHUB_REPO_URL,
  LATEST_RELEASE_PAGE_URL,
  RELEASES_PAGE_URL,
  detectClientPlatform,
  fetchLatestReleaseInfo,
  mapReleaseAssets,
} from './releases';

const ENGINE_SNIPPETS = [
  {
    id: 'mysql',
    name: 'MySQL 9.7',
    label: 'Local MySQL + TCP Wire Bridge (:3307)',
    snippet: 'mysql -h 127.0.0.1 -P 3307 -u root -p local_db',
  },
  {
    id: 'pgsql',
    name: 'PostgreSQL',
    label: 'Embedded PostgreSQL + Wire Bridge (:5433)',
    snippet: 'psql postgresql://postgres@127.0.0.1:5433/postgres',
  },
  {
    id: 'mongo',
    name: 'MongoDB',
    label: 'Embedded Document Store & External Mongo Shell',
    snippet: 'db.orders.find({ status: "Delivered" }).limit(10)',
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    label: 'Local File-Based Relational SQLite Studio',
    snippet: 'SELECT name, sql FROM sqlite_master WHERE type="table";',
  },
  {
    id: 'duckdb',
    name: 'DuckDB',
    label: 'In-Process Analytical OLAP Engine',
    snippet: 'SELECT category, SUM(total_amount) FROM orders GROUP BY 1;',
  },
  {
    id: 'redis',
    name: 'Redis / KV',
    label: 'Local Key-Value Inspector & Command Runner',
    snippet: 'PING && KEYS session:*',
  },
];

const SHOWCASE_SLIDES = [
  {
    id: 'sql-runner',
    title: 'Multi-Statement SQL Runner & Results',
    tag: 'SQL Editor',
    src: '/screenshots/sql-runner.png',
    caption: 'FreshMart.sql running cleanly with tabular & JSON inspection',
    description:
      'Write and execute multi-statement scripts across MySQL, PostgreSQL, SQLite, DuckDB, MongoDB, and Redis with timing metrics and instant CSV/JSON export.',
  },
  {
    id: 'autocomplete',
    title: 'Schema-Aware SQL Autocomplete',
    tag: 'CodeMirror 6',
    src: '/screenshots/autocomplete.png',
    caption: 'Alias-aware table, view, and column completions (PK & types)',
    description:
      'Press Space or . on any table or SQL alias to get context-aware suggestions showing column names, primary keys, and exact column data types.',
  },
  {
    id: 'data-grid',
    title: 'TablePlus-Style Inline Data Grid',
    tag: 'Data Grid',
    src: '/screenshots/data-grid.png',
    caption: 'FreshMart.CATEGORY grid with WHERE filter, + Row, and live TCP :3396',
    description:
      'Click any cell to edit inline, press Tab to step across new rows, filter with native SQL WHERE expressions, and inspect Schema structure in one click.',
  },
  {
    id: 'connections',
    title: 'Zero-Install Engines & Local TCP Bridges',
    tag: 'Auto-Discovery',
    src: '/screenshots/connections.png',
    caption: 'Quick start engines, Docker process scan, and localhost URI copy',
    description:
      'Auto-detect running Docker DB containers and local servers, launch instant password-protected local instances, and expose real localhost TCP URIs for your code.',
  },
  {
    id: 'import',
    title: 'Batch SQL, CSV, TSV & JSON Import',
    tag: 'Data Import',
    src: '/screenshots/import-modal.png',
    caption: 'Editable 472-line SQL dump preview before executing against local DB',
    description:
      'Drop in full .sql dumps with CREATE TABLE, VIEWS, and INSERT blocks or load .csv/.tsv/.json spreadsheets straight into existing or new tables.',
  },
  {
    id: 'themes',
    title: '6 Built-in Presets & Custom Theme Studio',
    tag: 'Themes',
    src: '/screenshots/themes.png',
    caption: 'Tune accent colors, canvas contrast, border radius, and SQL font size',
    description:
      'Switch cleanly between Midnight Charcoal, Crisp Paper, Nordic Slate, Tokyo Ink, Warm Espresso, or Soft Sage — or craft your own color palette.',
  },
];

const CAPABILITIES = [
  {
    id: 'engines',
    title: 'Zero-Install Local Engines + External Drivers',
    icon: Database,
    description:
      'Spin up local MySQL 9.7, PostgreSQL (PGlite), MongoDB collections, SQLite, DuckDB, and Redis with zero external installs — or connect directly to Docker and remote servers.',
  },
  {
    id: 'workbench',
    title: 'TablePlus-Style Grid, Schema Designer & Autocomplete',
    icon: Layers,
    description:
      'Edit rows inline, create tables, inspect views/procedures/ER diagrams, import .sql / .csv / .tsv / .json dumps, and write queries with schema-aware SQL autocomplete.',
  },
  {
    id: 'bridges',
    title: 'Wire-Compatible Localhost TCP Bridges',
    icon: Plug,
    description:
      'Expose Local MySQL (127.0.0.1:3307) and PostgreSQL (127.0.0.1:5433) over wire protocol so Node.js, Python, Go, Prisma, or mysql/psql CLIs query the exact same data.',
  },
  {
    id: 'local',
    title: 'Local-First, Open Source & GitHub Updates',
    icon: ShieldCheck,
    description:
      'MIT licensed. All database files, connection credentials, and diagrams stay on your machine, with built-in release update checks from GitHub Releases.',
  },
];

function CopyCodeBlock({ title, code, description }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="terminal-card">
      <div className="terminal-card-head">
        <span className="terminal-title">
          <Terminal size={13} />
          {title}
        </span>
        <button type="button" className="copy-btn" onClick={handleCopy}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="code-block">
        <code>{code}</code>
      </pre>
      <p className="terminal-desc">{description}</p>
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [release, setRelease] = useState(() => mapReleaseAssets(null));
  const [activeEngineId, setActiveEngineId] = useState('mysql');
  const [engineCopied, setEngineCopied] = useState(false);

  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const [tourSlideIdx, setTourSlideIdx] = useState(0);
  const [tourPaused, setTourPaused] = useState(false);

  const [lightboxIdx, setLightboxIdx] = useState(null);

  const [cliTab, setCliTab] = useState(() => {
    const p = detectClientPlatform();
    return p === 'windows-x64' ? 'windows' : 'unix';
  });

  const clientPlatformId = useMemo(() => detectClientPlatform(), []);
  const primaryPlatform =
    release.platforms.find((p) => p.id === clientPlatformId) || release.platforms[0];

  const activeEngine =
    ENGINE_SNIPPETS.find((e) => e.id === activeEngineId) || ENGINE_SNIPPETS[0];

  useEffect(() => {
    fetchLatestReleaseInfo().then(setRelease);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (heroPaused || lightboxIdx !== null) return undefined;
    const timer = setInterval(() => {
      setHeroSlideIdx((idx) => (idx + 1) % SHOWCASE_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [heroPaused, lightboxIdx]);

  useEffect(() => {
    if (tourPaused || lightboxIdx !== null) return undefined;
    const timer = setInterval(() => {
      setTourSlideIdx((idx) => (idx + 1) % SHOWCASE_SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [tourPaused, lightboxIdx]);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % SHOWCASE_SLIDES.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  const currentHeroSlide = SHOWCASE_SLIDES[heroSlideIdx];
  const currentTourSlide = SHOWCASE_SLIDES[tourSlideIdx];

  const handleCopyEngineSnippet = () => {
    navigator.clipboard?.writeText(activeEngine.snippet).catch(() => {});
    setEngineCopied(true);
    setTimeout(() => setEngineCopied(false), 1400);
  };

  return (
    <div className="tools-app" id="top">
      <div className="tech-grid-bg" aria-hidden="true" />

      <header className="site-header">
        <nav className="nav-inner" aria-label="Primary">
          <a className="brand" href="#top">
            <img src="/logo.png" alt="DbWorkspace Logo" className="brand-logo" />
            <span className="brand-meta">
              <span className="brand-name">DbWorkspace</span>
              <DecryptedText text="tools.nitishsingh.in" className="brand-sub" />
            </span>
          </a>

          <div className="desktop-links">
            <a href="#tour">Tour</a>
            <a href="#download">Download</a>
            <a href="#terminal">Terminal CLI</a>
            <a href="#features">Features</a>
            <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight size={13} />
            </a>
            <a href="https://www.nitishsingh.in" target="_blank" rel="noopener noreferrer">
              nitishsingh.in <ArrowUpRight size={13} />
            </a>
          </div>

          <div className="nav-cta-desktop">
            <a
              className="btn btn-primary btn-sm btn-shimmer"
              href={primaryPlatform.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Download size={13} />
              <span>Download {primaryPlatform.os}</span>
            </a>
          </div>

          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="mobile-menu">
            <a href="#tour" onClick={() => setMenuOpen(false)}>
              <span>Studio Tour</span>
              <Sparkles size={14} />
            </a>
            <a href="#download" onClick={() => setMenuOpen(false)}>
              <span>Download Installers</span>
              <Download size={14} />
            </a>
            <a href="#terminal" onClick={() => setMenuOpen(false)}>
              <span>Terminal &amp; CLI</span>
              <Terminal size={14} />
            </a>
            <a href="#features" onClick={() => setMenuOpen(false)}>
              <span>Features</span>
              <Layers size={14} />
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span>GitHub Repository</span>
              <ArrowUpRight size={14} />
            </a>
            <a
              href="https://www.nitishsingh.in"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span>www.nitishsingh.in</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        )}
      </header>

      <main>
        {/* HERO WITH ANIMATED CYCLING SCREENSHOT */}
        <section className="hero-section">
          <div className="layout-shell hero-grid">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="version-chip"
              >
                <span className="status-beacon" aria-hidden="true" />
                <ShinyText text={`${release.version} · Zero-Install DB Studio · MIT`} />
              </motion.div>

              <h1 className="hero-title">
                <BlurText text="DbWorkspace" delay={0.05} />
              </h1>

              <motion.p
                className="hero-subline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14 }}
              >
                SQL, NoSQL &amp; Local TCP Bridges in one workspace.
              </motion.p>

              <motion.p
                className="hero-sub"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
              >
                Practice and ship with <strong>MySQL</strong>, <strong>PostgreSQL</strong>,{' '}
                <strong>MongoDB</strong>, <strong>SQLite</strong>, <strong>DuckDB</strong>, and{' '}
                <strong>Redis</strong> cleanly on your machine — then connect external CLIs and
                backend apps straight over localhost ports.
              </motion.p>

              {/* Interactive Engine Selector Pills */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.25 }}
              >
                <div className="engine-bar" role="tablist" aria-label="Database engine examples">
                  {ENGINE_SNIPPETS.map((engine) => {
                    const isActive = engine.id === activeEngineId;
                    return (
                      <button
                        key={engine.id}
                        type="button"
                        className={`engine-chip-btn${isActive ? ' is-active' : ''}`}
                        onClick={() => setActiveEngineId(engine.id)}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="active-engine-pill"
                            className="engine-chip-bg"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span>{engine.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="engine-snippet-box">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeEngine.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="engine-snippet-left"
                    >
                      <span className="engine-snippet-label">{activeEngine.label}</span>
                      <code className="engine-snippet-code">$ {activeEngine.snippet}</code>
                    </motion.div>
                  </AnimatePresence>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={handleCopyEngineSnippet}
                    aria-label="Copy engine command"
                  >
                    {engineCopied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{engineCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </motion.div>

              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3 }}
              >
                <a
                  className="btn btn-primary btn-shimmer"
                  href={primaryPlatform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download size={14} />
                  <span>
                    Download for {primaryPlatform.os} ({primaryPlatform.ext})
                  </span>
                </a>

                <a className="btn btn-secondary" href="#terminal">
                  <Terminal size={14} />
                  <span>Install from Terminal</span>
                </a>

                <a
                  className="btn btn-ghost"
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={14} />
                  <span>Source</span>
                </a>
              </motion.div>

              <motion.div
                className="hero-stats"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.38 }}
              >
                <div className="stat-item">
                  <span className="stat-val">
                    <CountUp to={6} />
                  </span>
                  <span className="stat-label">Built-in engines</span>
                </div>
                <div className="stat-item">
                  <span className="stat-val">
                    <CountUp to={4} />
                  </span>
                  <span className="stat-label">Desktop targets</span>
                </div>
                <div className="stat-item">
                  <span className="stat-val">:3307 / :5433</span>
                  <span className="stat-label">Local TCP bridges</span>
                </div>
                <div className="stat-item">
                  <span className="stat-val">
                    <CountUp to={100} suffix="%" />
                  </span>
                  <span className="stat-label">Local-first data</span>
                </div>
              </motion.div>
            </div>

            {/* Auto-Cycling Real App Screenshot Showcase */}
            <motion.div
              className="app-window-frame"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
            >
              <div className="app-window-bar">
                <div className="window-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="window-title">
                  DbWorkspace · {currentHeroSlide.tag} ({heroSlideIdx + 1}/{SHOWCASE_SLIDES.length})
                </span>
                <div className="window-controls">
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Previous screenshot"
                    onClick={() =>
                      setHeroSlideIdx(
                        (i) => (i - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length
                      )
                    }
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label={heroPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    onClick={() => setHeroPaused((p) => !p)}
                  >
                    {heroPaused ? <Play size={11} /> : <Pause size={11} />}
                  </button>
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Next screenshot"
                    onClick={() => setHeroSlideIdx((i) => (i + 1) % SHOWCASE_SLIDES.length)}
                  >
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Expand screenshot"
                    onClick={() => setLightboxIdx(heroSlideIdx)}
                  >
                    <Maximize2 size={11} />
                  </button>
                </div>
              </div>

              <div
                className="screenshot-viewport"
                onClick={() => setLightboxIdx(heroSlideIdx)}
                title="Click to inspect full screenshot"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentHeroSlide.id}
                    src={currentHeroSlide.src}
                    alt={currentHeroSlide.caption}
                    className="hero-screenshot-img"
                    initial={{ opacity: 0, scale: 1.02, x: 14 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.985, x: -14 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  />
                </AnimatePresence>
              </div>

              <div className="window-progress-bar" aria-hidden="true">
                {!heroPaused && (
                  <motion.div
                    key={heroSlideIdx}
                    className="window-progress-fill"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 4.2, ease: 'linear' }}
                  />
                )}
              </div>

              <div className="window-bottom-strip">
                <span className="window-caption-text">{currentHeroSlide.caption}</span>
                <div className="slide-dots" aria-label="Choose hero preview screenshot">
                  {SHOWCASE_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`slide-dot${idx === heroSlideIdx ? ' is-active' : ''}`}
                      aria-label={`View ${s.title}`}
                      onClick={() => setHeroSlideIdx(idx)}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* INTERACTIVE MULTI-SCREENSHOT STUDIO TOUR */}
        <section className="section-block" id="tour">
          <div className="layout-shell">
            <AnimatedContent>
              <div className="section-head">
                <div>
                  <p className="section-tag">
                    <Sparkles size={12} />
                    <span>Live Product Walkthrough</span>
                  </p>
                  <h2>Inside DbWorkspace</h2>
                  <p className="section-sub">
                    Every screen below is captured directly from the running app — select any workflow
                    or let the gallery auto-cycle.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setTourPaused((p) => !p)}
                  >
                    {tourPaused ? <Play size={13} /> : <Pause size={13} />}
                    <span>{tourPaused ? 'Play Tour' : 'Auto-Cycling'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setLightboxIdx(tourSlideIdx)}
                  >
                    <Maximize2 size={13} />
                    <span>Zoom</span>
                  </button>
                </div>
              </div>
            </AnimatedContent>

            <div
              className="tour-grid"
              onMouseEnter={() => setTourPaused(true)}
              onMouseLeave={() => setTourPaused(false)}
            >
              <div className="tour-steps-col">
                {SHOWCASE_SLIDES.map((slide, idx) => {
                  const isActive = idx === tourSlideIdx;
                  return (
                    <SpotlightCard
                      key={slide.id}
                      as="button"
                      type="button"
                      className={`tour-step-card${isActive ? ' is-active' : ''}`}
                      onClick={() => setTourSlideIdx(idx)}
                    >
                      <div className="tour-step-inner">
                        <div className="tour-step-top">
                          <span className="tour-step-title">{slide.title}</span>
                          <span className="tour-step-tag">{slide.tag}</span>
                        </div>
                        <p className="tour-step-desc">{slide.description}</p>
                        {isActive && (
                          <div className="tour-step-progress" aria-hidden="true">
                            {!tourPaused ? (
                              <motion.div
                                key={slide.id}
                                className="tour-step-progress-fill"
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 5.2, ease: 'linear' }}
                              />
                            ) : (
                              <div className="tour-step-progress-fill" style={{ width: '100%' }} />
                            )}
                          </div>
                        )}
                      </div>
                    </SpotlightCard>
                  );
                })}
              </div>

              <div className="tour-stage">
                <div className="app-window-frame">
                  <div className="app-window-bar">
                    <div className="window-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="window-title">{currentTourSlide.title}</span>
                    <div className="window-controls">
                      <button
                        type="button"
                        className="icon-mini-btn"
                        aria-label="Previous tour screen"
                        onClick={() =>
                          setTourSlideIdx(
                            (i) => (i - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length
                          )
                        }
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-mini-btn"
                        aria-label="Next tour screen"
                        onClick={() => setTourSlideIdx((i) => (i + 1) % SHOWCASE_SLIDES.length)}
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>

                  <div
                    className="screenshot-viewport"
                    onClick={() => setLightboxIdx(tourSlideIdx)}
                    title="Click to inspect full screenshot"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentTourSlide.id}
                        src={currentTourSlide.src}
                        alt={currentTourSlide.caption}
                        className="hero-screenshot-img"
                        initial={{ opacity: 0, y: 12, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -12, scale: 0.99 }}
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </AnimatePresence>
                  </div>

                  <div className="window-bottom-strip">
                    <span className="window-caption-text">{currentTourSlide.caption}</span>
                    <span className="platform-version">
                      {tourSlideIdx + 1} / {SHOWCASE_SLIDES.length}
                    </span>
                  </div>
                </div>

                <div className="tour-thumbs" aria-label="Screenshot thumbnails">
                  {SHOWCASE_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      className={`thumb-btn${idx === tourSlideIdx ? ' is-active' : ''}`}
                      onClick={() => setTourSlideIdx(idx)}
                      aria-label={`Select ${slide.title}`}
                    >
                      <img src={slide.src} alt={slide.title} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DOWNLOAD PLATFORMS */}
        <section className="section-block" id="download">
          <div className="layout-shell">
            <AnimatedContent>
              <div className="section-head">
                <div>
                  <p className="section-tag">
                    <Download size={12} />
                    <span>Native Desktop Bundles</span>
                  </p>
                  <h2>Download Desktop App</h2>
                  <p className="section-sub">
                    Standalone desktop installers bundle a local database runtime — no external MySQL
                    or PostgreSQL server required.
                  </p>
                </div>

                <a
                  className="btn btn-secondary btn-sm"
                  href={RELEASES_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={13} />
                  <span>All Releases</span>
                </a>
              </div>
            </AnimatedContent>

            <div className="platform-grid">
              {release.platforms.map((item, idx) => {
                const isRec = item.id === clientPlatformId;
                return (
                  <AnimatedContent key={item.id} delay={idx * 0.06} distance={18}>
                    <SpotlightCard
                      as="article"
                      className={`platform-card${isRec ? ' is-recommended' : ''}`}
                    >
                      <div className="platform-card-inner">
                        <div className="platform-top">
                          <span className="platform-badge">{isRec ? 'Recommended' : item.ext}</span>
                          <span className="platform-version">{release.version}</span>
                        </div>

                        <h3 className="platform-os">{item.os}</h3>
                        <p className="platform-arch">{item.arch}</p>
                        <p className="platform-note">{item.note}</p>

                        <div className="platform-meta">
                          <span>{item.fileName}</span>
                          <span>{item.size}</span>
                        </div>

                        <a
                          className={`btn btn-sm ${isRec ? 'btn-primary btn-shimmer' : 'btn-secondary'}`}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download size={13} />
                          <span>Download {item.ext}</span>
                        </a>

                        {item.altUrl && (
                          <a
                            className="platform-alt-link"
                            href={item.altUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Also available: {item.altLabel} →
                          </a>
                        )}
                      </div>
                    </SpotlightCard>
                  </AnimatedContent>
                );
              })}
            </div>

            <div className="release-hint-strip">
              <span>
                <strong>First open note (unsigned open-source build):</strong> On macOS right-click{' '}
                <code>DbWorkspace.app</code> → <strong>Open</strong>; on Windows click{' '}
                <strong>More info → Run anyway</strong>.
              </span>
              <a href={LATEST_RELEASE_PAGE_URL} target="_blank" rel="noopener noreferrer">
                github.com/nitishsingh10/DbWorkspace/releases →
              </a>
            </div>
          </div>
        </section>

        {/* TERMINAL & CLI */}
        <section className="section-block" id="terminal">
          <div className="layout-shell">
            <AnimatedContent>
              <div className="section-head">
                <div>
                  <p className="section-tag">
                    <Terminal size={12} />
                    <span>Shell Install &amp; Wire Protocol</span>
                  </p>
                  <h2>Terminal &amp; CLI</h2>
                  <p className="section-sub">
                    Install from shell, start the local engine headless, or point existing database
                    clients and backend ORMs straight at local ports.
                  </p>
                </div>
              </div>
            </AnimatedContent>

            <div className="segmented-tabs" role="tablist" aria-label="Terminal setup modes">
              {[
                { id: 'unix', label: 'macOS / Linux' },
                { id: 'windows', label: 'Windows PowerShell' },
                { id: 'source', label: 'From Source' },
                { id: 'backend', label: 'Backend Code (Node / Python)' },
              ].map((t) => {
                const isActive = cliTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`tab-btn${isActive ? ' is-active' : ''}`}
                    onClick={() => setCliTab(t.id)}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="terminal-active-pill"
                        className="tab-pill-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={cliTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <div className="terminal-grid">
                  {cliTab === 'unix' && (
                    <>
                      <CopyCodeBlock
                        title="One-Line Install (macOS & Linux)"
                        code={`curl -fsSL https://tools.nitishsingh.in/install.sh | sh`}
                        description="Downloads the matching GitHub Release for Apple Silicon, Intel Mac, or Linux and adds dbworkspace to PATH."
                      />
                      <CopyCodeBlock
                        title="Launch App or Headless Engine"
                        code={`# Open DbWorkspace desktop app\ndbworkspace\n\n# Run only the local engine server (127.0.0.1:4310)\ndbworkspace --engine`}
                        description="Runs the bundled engine without requiring a system Node.js or database installation."
                      />
                    </>
                  )}

                  {cliTab === 'windows' && (
                    <>
                      <CopyCodeBlock
                        title="PowerShell One-Line Install"
                        code={`irm https://tools.nitishsingh.in/install.ps1 | iex`}
                        description="Downloads the latest Windows x64 installer (.exe / .msi) from GitHub Releases and starts setup."
                      />
                      <CopyCodeBlock
                        title="Connect Terminal SQL Clients"
                        code={`# MySQL client -> Local MySQL bridge\nmysql -h 127.0.0.1 -P 3307 -u root -p\n\n# psql -> Local PostgreSQL bridge\npsql postgresql://postgres@127.0.0.1:5433/postgres`}
                        description="Enable Local TCP Port inside DbWorkspace to connect mysql, psql, Prisma, Express, or FastAPI."
                      />
                    </>
                  )}

                  {cliTab === 'source' && (
                    <>
                      <CopyCodeBlock
                        title="Run Locally From Source"
                        code={`git clone https://github.com/nitishsingh10/DbWorkspace.git\ncd DbWorkspace\npnpm install && pnpm build && pnpm start`}
                        description="Starts the local database engine and browser studio at http://127.0.0.1:4310."
                      />
                      <CopyCodeBlock
                        title="Connect Backends via Local TCP Bridges"
                        code={`# Node.js / Prisma / Python / Go\nDATABASE_URL="mysql://root@127.0.0.1:3307/local_db"\n# or PostgreSQL:\nDATABASE_URL="postgresql://postgres@127.0.0.1:5433/postgres"`}
                        description="Copy exact localhost connection URIs from DbWorkspace's sidebar."
                      />
                    </>
                  )}

                  {cliTab === 'backend' && (
                    <>
                      <CopyCodeBlock
                        title="Node.js (mysql2 / pg / Prisma)"
                        code={`import mysql from 'mysql2/promise';\n\nconst pool = mysql.createPool({\n  host: '127.0.0.1',\n  port: 3307,\n  user: 'root',\n  database: 'FreshMart',\n});`}
                        description="Your Node/Express/Prisma server queries the exact same local data live in the GUI."
                      />
                      <CopyCodeBlock
                        title="Python (FastAPI / SQLAlchemy / psycopg)"
                        code={`# .env or SQLAlchemy URI\nDATABASE_URL = "mysql+pymysql://root@127.0.0.1:3307/FreshMart"\n# Or Local PostgreSQL:\nDATABASE_URL = "postgresql://postgres@127.0.0.1:5433/postgres"`}
                        description="Standard SQL drivers talk directly to DbWorkspace's local TCP wire listeners."
                      />
                    </>
                  )}
                </div>

                {cliTab === 'unix' && (
                  <div className="terminal-full">
                    <CopyCodeBlock
                      title="Connect Backend Code or Terminal SQL Clients"
                      code={`# Standard MySQL CLI against DbWorkspace Local MySQL bridge:\nmysql -h 127.0.0.1 -P 3307 -u root -p local_db\n\n# Standard PostgreSQL CLI against DbWorkspace Local PostgreSQL bridge:\npsql postgresql://postgres@127.0.0.1:5433/postgres`}
                      description="Every Local MySQL & Local PostgreSQL instance can expose a wire-compatible TCP listener on 127.0.0.1."
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* CAPABILITIES */}
        <section className="section-block" id="features">
          <div className="layout-shell">
            <AnimatedContent>
              <div className="section-head">
                <div>
                  <p className="section-tag">
                    <Layers size={12} />
                    <span>Architecture</span>
                  </p>
                  <h2>What&apos;s Included</h2>
                  <p className="section-sub">
                    Built for learning SQL/NoSQL and developing local backends with real wire
                    protocols.
                  </p>
                </div>
              </div>
            </AnimatedContent>

            <div className="features-grid">
              {CAPABILITIES.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <AnimatedContent key={card.id} delay={idx * 0.06} distance={18}>
                    <SpotlightCard as="article">
                      <div className="feature-card-inner">
                        <div className="feature-head">
                          <div className="feature-icon-box">
                            <Icon size={16} />
                          </div>
                          <h3>{card.title}</h3>
                        </div>
                        <p>{card.description}</p>
                      </div>
                    </SpotlightCard>
                  </AnimatedContent>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <AnimatePresence>
        {showTop && (
          <motion.a
            href="#top"
            className="floating-top-btn"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
          >
            <ArrowUp size={13} />
            <span>Top</span>
          </motion.a>
        )}
      </AnimatePresence>

      {/* FULLSCREEN SCREENSHOT LIGHTBOX */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
          >
            <motion.div
              className="lightbox-modal"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="app-window-bar">
                <span className="window-title">
                  {SHOWCASE_SLIDES[lightboxIdx].title} ({lightboxIdx + 1}/{SHOWCASE_SLIDES.length})
                </span>
                <div className="window-controls">
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIdx(
                        (i) => (i - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length
                      )
                    }
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Next image"
                    onClick={() => setLightboxIdx((i) => (i + 1) % SHOWCASE_SLIDES.length)}
                  >
                    <ChevronRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Close zoom modal"
                    onClick={() => setLightboxIdx(null)}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
              <img
                src={SHOWCASE_SLIDES[lightboxIdx].src}
                alt={SHOWCASE_SLIDES[lightboxIdx].caption}
                className="lightbox-img"
              />
              <div className="window-bottom-strip">
                <span className="window-caption-text">
                  {SHOWCASE_SLIDES[lightboxIdx].caption}
                </span>
                <span className="platform-version">Esc to close · ←/→ to browse</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="site-footer">
        <div className="layout-shell footer-inner">
          <span>DbWorkspace · MIT Licensed · tools.nitishsingh.in</span>

          <div className="footer-links">
            <a href="https://www.nitishsingh.in" target="_blank" rel="noopener noreferrer">
              nitishsingh.in
            </a>
            <a href="https://python.nitishsingh.in" target="_blank" rel="noopener noreferrer">
              python.nitishsingh.in
            </a>
            <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="mailto:connect@nitishsingh.in">connect@nitishsingh.in</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

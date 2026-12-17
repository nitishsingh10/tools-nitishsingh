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
  Globe,
  Images,
  Layers,
  Maximize2,
  Menu,
  Pause,
  Play,
  Plug,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import {
  AnimatedContent,
  BlurText,
  CountUp,
  DecryptedText,
  Dock,
  GradientText,
  Magnet,
  RotatingText,
  ShinyText,
  SpotlightCard,
  Squares,
  StarBorder,
  TiltedCard,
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

const HERO_SCREENSHOTS = [
  {
    id: 'sql-runner',
    short: 'SQL Runner',
    tag: 'SQL Editor',
    src: '/screenshots/sql-runner.png',
    caption: 'FreshMart.sql executing cleanly with tabular & JSON inspection',
  },
  {
    id: 'autocomplete',
    short: 'Autocomplete',
    tag: 'CodeMirror 6',
    src: '/screenshots/autocomplete.png',
    caption: 'Schema-aware SQL completions showing PK & exact column types',
  },
  {
    id: 'data-grid',
    short: 'Data Grid',
    tag: 'Inline Edit',
    src: '/screenshots/data-grid.png',
    caption: 'Inline editing grid with SQL WHERE filtering & TCP :3396',
  },
  {
    id: 'connections',
    short: 'Connections',
    tag: 'TCP & Docker',
    src: '/screenshots/connections.png',
    caption: 'Quick start engines, Docker discovery & localhost URI copy',
  },
  {
    id: 'import',
    short: 'SQL Import',
    tag: 'Data Import',
    src: '/screenshots/import-modal.png',
    caption: 'Editable .sql, .csv, .tsv & .json batch import preview',
  },
  {
    id: 'themes',
    short: 'Themes',
    tag: 'Custom UI',
    src: '/screenshots/themes.png',
    caption: '6 built-in themes & custom accent, canvas, and typography controls',
  },
];

const ROTATING_PHRASES = [
  'MySQL 9.7 & TCP :3307',
  'Embedded PostgreSQL',
  'MongoDB Collections',
  'SQLite & DuckDB OLAP',
  'Redis Key-Value Studio',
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
  const [release, setRelease] = useState(() => mapReleaseAssets(null));
  const [activeEngineId, setActiveEngineId] = useState('mysql');
  const [engineCopied, setEngineCopied] = useState(false);

  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [downloadingKey, setDownloadingKey] = useState(null);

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
    if (heroPaused || lightboxIdx !== null) return undefined;
    const timer = setInterval(() => {
      setHeroSlideIdx((idx) => (idx + 1) % HERO_SCREENSHOTS.length);
    }, 3900);
    return () => clearInterval(timer);
  }, [heroPaused, lightboxIdx]);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % HERO_SCREENSHOTS.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + HERO_SCREENSHOTS.length) % HERO_SCREENSHOTS.length
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  const currentSlide = HERO_SCREENSHOTS[heroSlideIdx];

  const handleCopyEngineSnippet = () => {
    navigator.clipboard?.writeText(activeEngine.snippet).catch(() => {});
    setEngineCopied(true);
    setTimeout(() => setEngineCopied(false), 1400);
  };

  const handleDirectDownload = (e, url, key) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    if (!url || !url.startsWith('/')) {
      return;
    }
    e.preventDefault();
    setDownloadingKey(key);
    setTimeout(() => setDownloadingKey((curr) => (curr === key ? null : curr)), 2200);

    const frame = document.createElement('iframe');
    frame.style.display = 'none';
    frame.setAttribute('aria-hidden', 'true');
    frame.src = url;
    document.body.appendChild(frame);
    setTimeout(() => {
      frame.remove();
    }, 60000);
  };

  const dockItems = useMemo(
    () => [
      { id: 'top', label: 'Top', icon: ArrowUp, href: '#top' },
      { id: 'gallery', label: 'Zoom Gallery', icon: Images, onClick: () => setLightboxIdx(heroSlideIdx) },
      { id: 'download', label: 'Installers', icon: Download, href: '#download' },
      { id: 'terminal', label: 'Terminal CLI', icon: Terminal, href: '#terminal' },
      { id: 'features', label: 'Features', icon: Layers, href: '#features' },
      { id: 'github', label: 'GitHub', icon: Github, href: GITHUB_REPO_URL, external: true },
      { id: 'site', label: 'nitishsingh.in', icon: Globe, href: 'https://www.nitishsingh.in', external: true },
    ],
    [heroSlideIdx]
  );

  return (
    <div className="tools-app" id="top">
      <Squares
        direction="diagonal"
        speed={0.35}
        squareSize={44}
        borderColor="rgba(45, 51, 64, 0.55)"
        hoverFillColor="rgba(59, 130, 246, 0.16)"
      />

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
              download={primaryPlatform.fileName}
              onClick={(e) => handleDirectDownload(e, primaryPlatform.url, 'nav')}
            >
              <Download size={13} />
              <span>
                {downloadingKey === 'nav' ? 'Starting...' : `Download ${primaryPlatform.os}`}
              </span>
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
        {/* HERO SECTION WITH SINGLE INTERACTIVE 6-SCREENSHOT DECK */}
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

              <motion.div
                className="hero-subline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14 }}
              >
                <GradientText>Run local</GradientText>
                <RotatingText texts={ROTATING_PHRASES} rotationInterval={2400} />
                <span>with zero setup.</span>
              </motion.div>

              <motion.p
                className="hero-sub"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
              >
                Built for learning and backend development on <strong>MySQL</strong>,{' '}
                <strong>PostgreSQL</strong>, <strong>MongoDB</strong>, <strong>SQLite</strong>,{' '}
                <strong>DuckDB</strong>, and <strong>Redis</strong> — edit rows inline, run SQL
                with autocomplete, and connect CLIs or ORMs over localhost ports.
              </motion.p>

              {/* Interactive Engine Selector Pills + StarBorder Snippet */}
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

                <StarBorder className="engine-star-wrap" style={{ marginTop: 10 }}>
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
                </StarBorder>
              </motion.div>

              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3 }}
              >
                <Magnet magnetStrength={6} padding={40}>
                  <a
                    className="btn btn-primary btn-shimmer"
                    href={primaryPlatform.url}
                    download={primaryPlatform.fileName}
                    onClick={(e) => handleDirectDownload(e, primaryPlatform.url, 'hero')}
                  >
                    <Download size={14} />
                    <span>
                      {downloadingKey === 'hero'
                        ? `Starting ${primaryPlatform.ext} download...`
                        : `Download for ${primaryPlatform.os} (${primaryPlatform.ext})`}
                    </span>
                  </a>
                </Magnet>

                <Magnet magnetStrength={7} padding={36}>
                  <a className="btn btn-secondary" href="#terminal">
                    <Terminal size={14} />
                    <span>Install from Terminal</span>
                  </a>
                </Magnet>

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

            {/* Single Hero 3D Tilted + Stacked Auto-Cycling Screenshot Deck */}
            <motion.div
              className="hero-deck-wrap"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
            >
              <div className="deck-back-layer-2" aria-hidden="true" />
              <div className="deck-back-layer-1" aria-hidden="true" />

              <TiltedCard rotateAmplitude={4} scaleOnHover={1.012}>
                <div className="app-window-frame">
                  <div className="app-window-bar">
                    <div className="window-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="window-title">
                      DbWorkspace · {currentSlide.tag} ({heroSlideIdx + 1}/{HERO_SCREENSHOTS.length})
                    </span>
                    <div className="window-controls">
                      <button
                        type="button"
                        className="icon-mini-btn"
                        aria-label="Previous screenshot"
                        onClick={() =>
                          setHeroSlideIdx(
                            (i) => (i - 1 + HERO_SCREENSHOTS.length) % HERO_SCREENSHOTS.length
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
                        onClick={() =>
                          setHeroSlideIdx((i) => (i + 1) % HERO_SCREENSHOTS.length)
                        }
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
                        key={currentSlide.id}
                        src={currentSlide.src}
                        alt={currentSlide.caption}
                        className="hero-screenshot-img"
                        initial={{ opacity: 0, scale: 1.03, x: 18 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.98, x: -18 }}
                        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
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
                        transition={{ duration: 3.9, ease: 'linear' }}
                      />
                    )}
                  </div>

                  <div className="window-bottom-strip">
                    <span className="window-caption-text">{currentSlide.caption}</span>
                    <span className="platform-version">Click to zoom</span>
                  </div>
                </div>
              </TiltedCard>

              {/* Clickable 6-Picture Thumbnail Switcher directly on Main */}
              <div className="hero-thumbs-row" aria-label="Switch app screenshots">
                {HERO_SCREENSHOTS.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    className={`thumb-btn${idx === heroSlideIdx ? ' is-active' : ''}`}
                    onClick={() => setHeroSlideIdx(idx)}
                    aria-label={`Preview ${slide.short}`}
                  >
                    <img src={slide.src} alt={slide.short} />
                    <span className="thumb-label">{slide.short}</span>
                  </button>
                ))}
              </div>
            </motion.div>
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
                const cardBody = (
                  <SpotlightCard
                    as="article"
                    className={`platform-card${isRec ? ' is-recommended' : ''}`}
                  >
                    <div className="platform-card-inner">
                      <div className="platform-top">
                        <span className={`platform-badge${isRec ? ' is-rec' : ''}`}>
                          {isRec ? 'Recommended' : item.ext}
                        </span>
                        <span className="platform-version">{release.version}</span>
                      </div>

                      <h3 className="platform-os">{item.os}</h3>
                      <p className="platform-arch">{item.arch}</p>
                      <p className="platform-note">{item.note}</p>

                      <div className="platform-meta">
                        <span className="platform-filename" title={item.fileName}>
                          {item.fileName}
                        </span>
                        <span className="platform-size">{item.size}</span>
                      </div>

                      <a
                        className={`btn btn-sm ${isRec ? 'btn-primary btn-shimmer' : 'btn-secondary'}`}
                        href={item.url}
                        download={item.fileName}
                        onClick={(e) => handleDirectDownload(e, item.url, item.id)}
                      >
                        <Download size={13} />
                        <span>
                          {downloadingKey === item.id
                            ? 'Starting download...'
                            : `Download ${item.ext}`}
                        </span>
                      </a>

                      <div className="platform-alt-slot">
                        {item.altUrl && (
                          <a
                            className="platform-alt-link"
                            href={item.altUrl}
                            download={item.altFileName}
                            onClick={(e) => handleDirectDownload(e, item.altUrl, `${item.id}-alt`)}
                          >
                            {downloadingKey === `${item.id}-alt`
                              ? 'Starting .deb download...'
                              : `Also available: ${item.altLabel} →`}
                          </a>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                );

                return (
                  <AnimatedContent
                    key={item.id}
                    delay={idx * 0.06}
                    distance={18}
                    className="platform-card-slot"
                  >
                    {isRec ? (
                      <StarBorder className="platform-card-star">{cardBody}</StarBorder>
                    ) : (
                      cardBody
                    )}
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

      {/* React Bits: Floating macOS Magnification Dock */}
      {lightboxIdx === null && <Dock items={dockItems} />}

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
                  {HERO_SCREENSHOTS[lightboxIdx].tag} ({lightboxIdx + 1}/{HERO_SCREENSHOTS.length})
                </span>
                <div className="window-controls">
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIdx(
                        (i) => (i - 1 + HERO_SCREENSHOTS.length) % HERO_SCREENSHOTS.length
                      )
                    }
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-mini-btn"
                    aria-label="Next image"
                    onClick={() => setLightboxIdx((i) => (i + 1) % HERO_SCREENSHOTS.length)}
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
                src={HERO_SCREENSHOTS[lightboxIdx].src}
                alt={HERO_SCREENSHOTS[lightboxIdx].caption}
                className="lightbox-img"
              />
              <div className="window-bottom-strip">
                <span className="window-caption-text">
                  {HERO_SCREENSHOTS[lightboxIdx].caption}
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

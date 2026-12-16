import React, { useEffect, useMemo, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  Github,
  Laptop,
  Layers,
  Menu,
  Network,
  Plug,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import {
  GITHUB_REPO_URL,
  LATEST_RELEASE_PAGE_URL,
  RELEASES_PAGE_URL,
  detectClientPlatform,
  fetchLatestReleaseInfo,
  mapReleaseAssets,
} from './releases';

const RIBBON_ITEMS = [
  'ZERO-INSTALL MYSQL 9.7',
  'EMBEDDED POSTGRESQL',
  'MONGODB DOCUMENT STORE',
  'SQLITE & DUCKDB',
  'REDIS / KV ENGINE',
  'LOCALHOST TCP WIRE BRIDGES',
  'INTERACTIVE ER DIAGRAMS',
  'INLINE EDITING & SQL AUTOCOMPLETE',
];

const ARCHITECTURE_CARDS = [
  {
    id: 'engines',
    category: '01 · Zero-Install Engines',
    title: 'Practice Real Databases Instantly',
    icon: Database,
    description:
      'Start MySQL 9.7, PostgreSQL (PGlite), MongoDB document collections, SQLite, DuckDB, and Redis locally without running heavy installers — or connect directly to external and Docker database servers.',
    tags: ['MySQL 9.7', 'PostgreSQL', 'MongoDB', 'SQLite', 'DuckDB', 'Redis'],
  },
  {
    id: 'workbench',
    category: '02 · Clean Multi-Pane Studio',
    title: 'Data Grid, Inline Edits & SQL Autocomplete',
    icon: Layers,
    description:
      'Single-click cell editing, Tab-navigable row entry, decimal-safe updates, batch .sql / .csv / .tsv / .json file imports, and context-aware SQL autocomplete across tables, aliases, and views.',
    tags: ['CodeMirror 6', 'Dockview', 'CSV / SQL Import', 'ER Diagrams', 'Custom Themes'],
  },
  {
    id: 'bridges',
    category: '03 · Terminal & Backend Ready',
    title: 'Real Localhost TCP Bridges & Auth',
    icon: Plug,
    description:
      'Expose Local MySQL (127.0.0.1:3307) and Local PostgreSQL (127.0.0.1:5433) over wire protocol so Express, FastAPI, Django, Prisma, Go, or mysql/psql CLIs connect straight to your workbench data.',
    tags: ['Wire Protocol', 'mysql:// URI', 'postgresql:// URI', 'Node / Python / Prisma', 'Docker Auto-Detect'],
  },
  {
    id: 'opensource',
    category: '04 · Open Source & Auto-Updating',
    title: 'Free Under MIT · Signed GitHub Updates',
    icon: ShieldCheck,
    description:
      'Built with Tauri 2 + bundled Node sidecar so every connection profile, ER diagram, and database snapshot stays strictly on your machine with built-in update checks via GitHub Releases.',
    tags: ['MIT License', 'macOS / Windows / Linux', 'Local Storage', 'Auto-Updater'],
  },
];

function CopyCodeBlock({ title, code, description }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="terminal-card">
      <div className="terminal-card-head">
        <span className="terminal-title">
          <Terminal size={14} />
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
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [release, setRelease] = useState(() => mapReleaseAssets(null));
  const [cliTab, setCliTab] = useState(() => {
    const p = detectClientPlatform();
    return p === 'windows-x64' ? 'windows' : 'unix';
  });

  const clientPlatformId = useMemo(() => detectClientPlatform(), []);
  const primaryPlatform =
    release.platforms.find((p) => p.id === clientPlatformId) || release.platforms[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    fetchLatestReleaseInfo().then(setRelease);
  }, []);

  return (
    <div className="tools-app" id="top">
      <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />

      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <nav className="nav-inner" aria-label="Primary">
          <a className="brand" href="#top">
            <span className="brand-monogram">
              N<span>.</span>
            </span>
            <span className="brand-meta">
              <span className="brand-name">Nitish Tools</span>
              <span className="brand-sub">tools.nitishsingh.in</span>
            </span>
          </a>

          <div className="desktop-links">
            <a href="#download">Download</a>
            <a href="#terminal">Terminal CLI</a>
            <a href="#features">Architecture</a>
            <a href="https://python.nitishsingh.in" target="_blank" rel="noopener noreferrer">
              Python Lab <ArrowUpRight size={13} />
            </a>
            <a href="https://www.nitishsingh.in" target="_blank" rel="noopener noreferrer">
              Portfolio <ArrowUpRight size={13} />
            </a>
          </div>

          <div className="nav-cta-desktop">
            <a
              className={`pill-cta ${scrolled ? 'pill-cta-dark' : 'pill-cta-white'}`}
              href={primaryPlatform.url}
              target={primaryPlatform.url.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
            >
              <span className="pill-cta-icon">
                <Download size={13} />
              </span>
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
            <a href="#download" onClick={() => setMenuOpen(false)}>
              <span>Download Installers</span>
              <ArrowRight size={15} />
            </a>
            <a href="#terminal" onClick={() => setMenuOpen(false)}>
              <span>Terminal &amp; CLI</span>
              <ArrowRight size={15} />
            </a>
            <a href="#features" onClick={() => setMenuOpen(false)}>
              <span>Architecture</span>
              <ArrowRight size={15} />
            </a>
            <a
              href="https://www.nitishsingh.in"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span>www.nitishsingh.in</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        )}
      </header>

      <main>
        {/* Editorial Dark Crimson Hero */}
        <section className="hero-section">
          <div className="hero-glow-one" aria-hidden="true" />
          <div className="hero-glow-two" aria-hidden="true" />
          <div className="hero-bottom-fade" aria-hidden="true" />

          <div className="layout-shell hero-grid">
            <div>
              <div className="hero-badge">
                <span className="hero-role-dot" aria-hidden="true" />
                <span>DEVELOPER TOOLS · FREE &amp; OPEN SOURCE · MIT LICENSE</span>
              </div>

              <div className="hero-brand-row">
                <img src="/logo.png" alt="DbWorkspace App Icon" className="hero-app-logo" />
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'rgba(255,255,255,0.72)' }}>
                  01 · FEATURED TOOL · DESKTOP + TERMINAL
                </span>
              </div>

              <h1 className="hero-title">
                DbWorkspace<em>.</em>
              </h1>

              <p className="hero-sub">
                A zero-install universal database studio for learning &amp; building with{' '}
                <strong>MySQL</strong>, <strong>PostgreSQL</strong>, <strong>MongoDB</strong>,{' '}
                <strong>SQLite</strong>, <strong>DuckDB</strong>, and <strong>Redis</strong> — with
                live localhost TCP bridges so your backend code and terminal CLIs connect straight to it.
              </p>

              <div className="hero-actions">
                <a
                  className="pill-cta pill-cta-coral"
                  href={primaryPlatform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="pill-cta-icon">
                    <Download size={14} />
                  </span>
                  <span>
                    Download for {primaryPlatform.os} ({primaryPlatform.ext})
                  </span>
                </a>

                <a className="pill-cta pill-cta-glass" href="#terminal">
                  <span className="pill-cta-icon">
                    <Terminal size={14} />
                  </span>
                  <span>Install from Terminal</span>
                </a>

                <a
                  className="pill-cta pill-cta-glass"
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="pill-cta-icon">
                    <Github size={14} />
                  </span>
                  <span>Source</span>
                </a>
              </div>

              <div className="hero-meta-bar">
                <span>
                  <Laptop size={13} /> macOS · Windows · Linux
                </span>
                <span>·</span>
                <span>
                  <Network size={13} /> Built-in TCP Bridges (:3307 / :5433)
                </span>
                <span>·</span>
                <span>Release {release.version}</span>
              </div>
            </div>

            <div className="hero-preview-shell">
              <img
                src="/dbworkspace-preview.jpg"
                alt="DbWorkspace desktop multi-engine SQL workspace preview"
                className="hero-preview-img"
              />
              <div className="hero-preview-caption">
                <span>Multi-engine schema explorer, inline editing &amp; SQL autocomplete</span>
                <span className="hero-preview-version">
                  {release.isLiveRelease ? `${release.version} Live` : `${release.version} Ready`}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="editorial-canvas">
          {/* Animated Ribbon matching portfolio */}
          <div className="discipline-ribbon" aria-hidden="true">
            <div className="discipline-ribbon-track">
              {[0, 1].map((copy) => (
                <div className="discipline-ribbon-group" key={copy}>
                  {RIBBON_ITEMS.map((item) => (
                    <React.Fragment key={`${copy}-${item}`}>
                      <span>{item}</span>
                      <i />
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 01: DOWNLOAD PLATFORMS */}
          <section className="section-block" id="download">
            <div className="layout-shell">
              <div className="section-header-grid">
                <p className="section-eyebrow">
                  <span className="section-eyebrow-dot" aria-hidden="true" />
                  <span>01 · Desktop Installers</span>
                </p>

                <div className="section-heading-col">
                  <h2>
                    Pick Your <em>Platform.</em>
                  </h2>
                  <p className="section-subtitle">
                    Standalone desktop bundles include a self-contained database runtime — no external MySQL or PostgreSQL installation needed.
                  </p>
                </div>

                <div>
                  <a
                    className="pill-cta pill-cta-outline"
                    href={RELEASES_PAGE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="pill-cta-icon">
                      <ExternalLink size={13} />
                    </span>
                    <span>All Releases</span>
                  </a>
                </div>
              </div>

              <div className="platform-grid">
                {release.platforms.map((item) => {
                  const isRec = item.id === clientPlatformId;
                  return (
                    <article
                      key={item.id}
                      className={`platform-card${isRec ? ' is-recommended' : ''}`}
                    >
                      <div className="platform-top">
                        <span className="platform-badge">
                          {isRec ? 'Recommended' : item.ext}
                        </span>
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--subtle)' }}>
                          {release.version}
                        </span>
                      </div>

                      <h3 className="platform-os">{item.os}</h3>
                      <p className="platform-arch">{item.arch}</p>
                      <p className="platform-note">{item.note}</p>

                      <div className="platform-meta">
                        <span>{item.fileName}</span>
                        <span>{item.size}</span>
                      </div>

                      <a
                        className={`pill-cta ${isRec ? 'pill-cta-coral' : 'pill-cta-dark'}`}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ justifyContent: 'center' }}
                      >
                        <span className="pill-cta-icon">
                          <Download size={13} />
                        </span>
                        <span>Download {item.ext}</span>
                      </a>

                      {item.altUrl && (
                        <a
                          href={item.altUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            marginTop: 10,
                            textAlign: 'center',
                            fontFamily: 'var(--mono)',
                            fontSize: 11,
                            color: 'var(--muted)',
                          }}
                        >
                          Also available: {item.altLabel} →
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>

              <div className="release-hint-strip">
                <span>
                  <strong>First open note (unsigned open-source build):</strong> On macOS right-click{' '}
                  <code>DbWorkspace.app</code> → <strong>Open</strong>; on Windows click{' '}
                  <strong>More info → Run anyway</strong>.
                </span>
                <a
                  href={LATEST_RELEASE_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--accent)' }}
                >
                  github.com/nitishsingh10/DbWorkspace/releases →
                </a>
              </div>
            </div>
          </section>

          {/* SECTION 02: TERMINAL & CLI USAGE */}
          <section className="section-block" id="terminal">
            <div className="layout-shell">
              <div className="section-header-grid">
                <p className="section-eyebrow">
                  <span className="section-eyebrow-dot" aria-hidden="true" />
                  <span>02 · Terminal &amp; CLI</span>
                </p>

                <div className="section-heading-col">
                  <h2>
                    Works Right From <em>Terminal.</em>
                  </h2>
                  <p className="section-subtitle">
                    Install in one command, launch the desktop GUI or headless database engine from your shell, and connect external backend code directly via MySQL &amp; PostgreSQL wire protocols.
                  </p>
                </div>

                <div />
              </div>

              <div className="terminal-tabs" role="tablist" aria-label="Terminal setup modes">
                <button
                  type="button"
                  className={`tab-btn${cliTab === 'unix' ? ' is-active' : ''}`}
                  onClick={() => setCliTab('unix')}
                >
                  macOS / Linux Installer
                </button>
                <button
                  type="button"
                  className={`tab-btn${cliTab === 'windows' ? ' is-active' : ''}`}
                  onClick={() => setCliTab('windows')}
                >
                  Windows PowerShell
                </button>
                <button
                  type="button"
                  className={`tab-btn${cliTab === 'source' ? ' is-active' : ''}`}
                  onClick={() => setCliTab('source')}
                >
                  Run Local Server From Source
                </button>
              </div>

              <div className="terminal-grid">
                {cliTab === 'unix' && (
                  <>
                    <CopyCodeBlock
                      title="One-Line Install (macOS & Linux)"
                      code={`curl -fsSL https://tools.nitishsingh.in/install.sh | sh`}
                      description="Downloads the matching GitHub Release for Apple Silicon, Intel Mac, or Linux, installs DbWorkspace, and adds the dbworkspace command to your PATH."
                    />
                    <CopyCodeBlock
                      title="Launch Desktop or Local Engine CLI"
                      code={`# Open DbWorkspace desktop app\ndbworkspace\n\n# Or run just the local database engine in terminal\ndbworkspace --engine`}
                      description="Starts the self-contained database engine server (127.0.0.1:4310) without needing external Node.js or database servers installed."
                    />
                  </>
                )}

                {cliTab === 'windows' && (
                  <>
                    <CopyCodeBlock
                      title="PowerShell One-Line Install"
                      code={`irm https://tools.nitishsingh.in/install.ps1 | iex`}
                      description="Fetches the latest Windows x64 installer (.exe / .msi) from GitHub Releases and launches setup cleanly."
                    />
                    <CopyCodeBlock
                      title="Connect Terminal CLI Clients"
                      code={`# MySQL client -> DbWorkspace Local MySQL bridge\nmysql -h 127.0.0.1 -P 3307 -u root -p\n\n# psql -> DbWorkspace Local PostgreSQL bridge\npsql postgresql://postgres@127.0.0.1:5433/postgres`}
                      description="Toggle Expose Local TCP Port in DbWorkspace to connect mysql, psql, Prisma, Express, or FastAPI straight to local databases."
                    />
                  </>
                )}

                {cliTab === 'source' && (
                  <>
                    <CopyCodeBlock
                      title="Clone & Serve Web Studio Locally"
                      code={`git clone https://github.com/nitishsingh10/DbWorkspace.git\ncd DbWorkspace\npnpm install && pnpm build && pnpm start`}
                      description="Starts both the local engine API and web UI directly in terminal at http://127.0.0.1:4310."
                    />
                    <CopyCodeBlock
                      title="Connect Backends via Local TCP Bridges"
                      code={`# Node.js / Prisma / Python / Go\nDATABASE_URL="mysql://root@127.0.0.1:3307/local_db"\n# or PostgreSQL:\nDATABASE_URL="postgresql://postgres@127.0.0.1:5433/postgres"`}
                      description="Copy the exact localhost connection URI directly from DbWorkspace's sidebar or Connections screen."
                    />
                  </>
                )}
              </div>

              {cliTab === 'unix' && (
                <div style={{ marginTop: 20 }}>
                  <CopyCodeBlock
                    title="Connect Backend Code or Terminal SQL Clients"
                    code={`# Standard MySQL CLI against DbWorkspace Local MySQL bridge:\nmysql -h 127.0.0.1 -P 3307 -u root -p local_db\n\n# Standard PostgreSQL CLI against DbWorkspace Local PostgreSQL bridge:\npsql postgresql://postgres@127.0.0.1:5433/postgres`}
                    description="Every Local MySQL & Local PostgreSQL connection can expose a wire-compatible TCP listener on 127.0.0.1 so external apps and scripts query the exact same data."
                  />
                </div>
              )}
            </div>
          </section>

          {/* SECTION 03: ARCHITECTURE & CAPABILITIES */}
          <section className="section-block" id="features">
            <div className="layout-shell">
              <div className="section-header-grid">
                <p className="section-eyebrow">
                  <span className="section-eyebrow-dot" aria-hidden="true" />
                  <span>03 · Built For Builders</span>
                </p>

                <div className="section-heading-col">
                  <h2>
                    Engineered for Learning &amp; <em>Shipping.</em>
                  </h2>
                  <p className="section-subtitle">
                    Designed to eliminate setup friction while giving real wire-level database semantics across SQL and NoSQL workflows.
                  </p>
                </div>

                <div>
                  <a
                    className="pill-cta pill-cta-dark"
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="pill-cta-icon">
                      <Github size={13} />
                    </span>
                    <span>Star on GitHub</span>
                  </a>
                </div>
              </div>

              <div className="features-grid">
                {ARCHITECTURE_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <article className="feature-card" key={card.id}>
                      <div className="feature-icon-box">
                        <Icon size={20} />
                      </div>
                      <p className="feature-category">{card.category}</p>
                      <h3>{card.title}</h3>
                      <p>{card.description}</p>
                      <div className="feature-tags">
                        {card.tags.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="layout-shell footer-main">
          <a className="footer-brand-wrap" href="#top">
            <span className="footer-brand">
              N<span>.</span>
            </span>
            <span style={{ fontWeight: 600, fontSize: 14, letterSpacing: '-0.02em' }}>
              tools.nitishsingh.in
            </span>
          </a>

          <p className="footer-tagline">
            Developer Tools by{' '}
            <a
              href="https://www.nitishsingh.in"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent)', fontWeight: 500 }}
            >
              Nitish Singh
            </a>{' '}
            · Free &amp; Open Source
          </p>

          <a className="pill-cta pill-cta-outline" href="#top">
            <span className="pill-cta-icon">
              <ArrowUp size={13} />
            </span>
            <span>Back to top</span>
          </a>
        </div>

        <div className="layout-shell footer-bottom">
          <span>© {new Date().getFullYear()} Nitish Singh · MIT Licensed Tools</span>
          <span>BENGALURU, INDIA · connect@nitishsingh.in</span>
        </div>
      </footer>
    </div>
  );
}

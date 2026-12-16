import React, { useMemo, useState } from 'react';
import {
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

const ENGINES = ['MySQL 9.7', 'PostgreSQL', 'MongoDB', 'SQLite', 'DuckDB', 'Redis / KV'];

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
  const [cliTab, setCliTab] = useState(() => {
    const p = detectClientPlatform();
    return p === 'windows-x64' ? 'windows' : 'unix';
  });

  const clientPlatformId = useMemo(() => detectClientPlatform(), []);
  const primaryPlatform =
    release.platforms.find((p) => p.id === clientPlatformId) || release.platforms[0];

  React.useEffect(() => {
    fetchLatestReleaseInfo().then(setRelease);
  }, []);

  return (
    <div className="tools-app" id="top">
      <header className="site-header">
        <nav className="nav-inner" aria-label="Primary">
          <a className="brand" href="#top">
            <img src="/logo.png" alt="DbWorkspace Logo" className="brand-logo" />
            <span className="brand-meta">
              <span className="brand-name">DbWorkspace</span>
              <span className="brand-sub">tools.nitishsingh.in</span>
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
              className="btn btn-primary btn-sm"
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
        <section className="hero-section">
          <div className="layout-shell hero-grid">
            <div>
              <div className="version-chip">
                <strong>{release.version}</strong>
                <span>· MIT Open Source</span>
                <span>· macOS / Windows / Linux</span>
              </div>

              <h1 className="hero-title">DbWorkspace</h1>

              <p className="hero-sub">
                A zero-install database studio for learning and building with{' '}
                <strong>MySQL</strong>, <strong>PostgreSQL</strong>, <strong>MongoDB</strong>,{' '}
                <strong>SQLite</strong>, <strong>DuckDB</strong>, and <strong>Redis</strong> — with
                live localhost TCP bridges so terminal CLIs and backends connect straight to it.
              </p>

              <div className="engine-strip" aria-label="Supported engines">
                {ENGINES.map((engine) => (
                  <span className="engine-pill" key={engine}>
                    {engine}
                  </span>
                ))}
              </div>

              <div className="hero-actions">
                <a
                  className="btn btn-primary"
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
              </div>

              <div className="hero-meta">
                <span>
                  <Laptop size={13} /> Native Desktop + Web Studio
                </span>
                <span>·</span>
                <span>
                  <Network size={13} /> Local TCP Bridges (:3307 / :5433)
                </span>
              </div>
            </div>

            <div className="app-window-frame">
              <div className="app-window-bar">
                <div className="window-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="window-title">DbWorkspace — SQL &amp; Multi-Engine Studio</span>
                <span style={{ width: 32 }} aria-hidden="true" />
              </div>
              <img
                src="/dbworkspace-preview.png"
                alt="DbWorkspace desktop studio screenshot showing sidebar schemas, SQL procedure editor, and live result grid"
                className="hero-screenshot-img"
              />
            </div>
          </div>
        </section>

        <section className="section-block" id="download">
          <div className="layout-shell">
            <div className="section-head">
              <div>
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

            <div className="platform-grid">
              {release.platforms.map((item) => {
                const isRec = item.id === clientPlatformId;
                return (
                  <article
                    key={item.id}
                    className={`platform-card${isRec ? ' is-recommended' : ''}`}
                  >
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
                      className={`btn btn-sm ${isRec ? 'btn-primary' : 'btn-secondary'}`}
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
              <a href={LATEST_RELEASE_PAGE_URL} target="_blank" rel="noopener noreferrer">
                github.com/nitishsingh10/DbWorkspace/releases →
              </a>
            </div>
          </div>
        </section>

        <section className="section-block" id="terminal">
          <div className="layout-shell">
            <div className="section-head">
              <div>
                <h2>Terminal &amp; CLI</h2>
                <p className="section-sub">
                  Install from shell, start the local engine headless, or point existing database
                  clients and backend ORMs straight at local ports.
                </p>
              </div>
            </div>

            <div className="segmented-tabs" role="tablist" aria-label="Terminal setup modes">
              <button
                type="button"
                className={`tab-btn${cliTab === 'unix' ? ' is-active' : ''}`}
                onClick={() => setCliTab('unix')}
              >
                macOS / Linux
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
                From Source
              </button>
            </div>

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
          </div>
        </section>

        <section className="section-block" id="features">
          <div className="layout-shell">
            <div className="section-head">
              <div>
                <h2>What&apos;s Included</h2>
                <p className="section-sub">
                  Built for learning SQL/NoSQL and developing local backends with real wire
                  protocols.
                </p>
              </div>
            </div>

            <div className="features-grid">
              {CAPABILITIES.map((card) => {
                const Icon = card.icon;
                return (
                  <article className="feature-card" key={card.id}>
                    <div className="feature-head">
                      <div className="feature-icon-box">
                        <Icon size={16} />
                      </div>
                      <h3>{card.title}</h3>
                    </div>
                    <p>{card.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="layout-shell footer-inner">
          <span>
            DbWorkspace · MIT Licensed · tools.nitishsingh.in
          </span>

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

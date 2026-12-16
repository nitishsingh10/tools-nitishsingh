export const REPO_SLUG = 'nitishsingh10/DbWorkspace';
export const RELEASES_PAGE_URL = `https://github.com/${REPO_SLUG}/releases`;
export const LATEST_RELEASE_PAGE_URL = `https://github.com/${REPO_SLUG}/releases/latest`;
export const GITHUB_REPO_URL = `https://github.com/${REPO_SLUG}`;

const DEFAULT_ASSETS = {
  version: 'v0.1.0',
  publishedAt: '2026-12-16T10:46:47Z',
  macosArm64: {
    name: 'DbWorkspace_0.1.0_aarch64.dmg',
    size: 102655590,
    url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_aarch64.dmg`,
  },
  macosX64: {
    name: 'DbWorkspace_0.1.0_x64.dmg',
    size: 106745036,
    url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_x64.dmg`,
  },
  windowsX64: {
    name: 'DbWorkspace_0.1.0_x64-setup.exe',
    size: 62704844,
    url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_x64-setup.exe`,
  },
  linuxAppImage: {
    name: 'DbWorkspace_0.1.0_amd64.AppImage',
    size: 206674329,
    url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_amd64.AppImage`,
  },
  linuxDeb: {
    name: 'DbWorkspace_0.1.0_amd64.deb',
    size: 118279372,
    url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_amd64.deb`,
  },
};

export function detectClientPlatform() {
  if (typeof navigator === 'undefined') return 'macos-arm64';
  const ua = navigator.userAgent.toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();

  if (ua.includes('win') || platform.includes('win')) return 'windows-x64';
  if (ua.includes('linux') && !ua.includes('android')) return 'linux-appimage';
  if (ua.includes('mac') || platform.includes('mac')) {
    return 'macos-arm64';
  }
  return 'macos-arm64';
}

export function isDeployedHost() {
  if (typeof window === 'undefined') return false;
  return !['localhost', '127.0.0.1'].includes(window.location.hostname);
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function mapReleaseAssets(release) {
  const assets = Array.isArray(release?.assets) ? release.assets : [];
  const findAsset = (pattern) => assets.find((a) => pattern.test(a.name || ''));
  const useSiteRedirect = isDeployedHost();

  const macArm = findAsset(/(aarch64|arm64).*\.dmg$/i) || findAsset(/\.dmg$/i);
  const macIntel = findAsset(/(x64|x86_64).*\.dmg$/i);
  const winExe = findAsset(/-setup\.exe$|\.exe$/i) || findAsset(/\.msi$/i);
  const linuxAppImage = findAsset(/\.AppImage$/i);
  const linuxDeb = findAsset(/\.deb$/i);

  const linkFor = (id, directUrl) => (useSiteRedirect ? `/download/${id}` : directUrl);

  return {
    version: release?.tag_name || DEFAULT_ASSETS.version,
    publishedAt: release?.published_at || DEFAULT_ASSETS.publishedAt,
    isLiveRelease: true,
    platforms: [
      {
        id: 'macos-arm64',
        os: 'macOS',
        arch: 'Apple Silicon (M1–M4)',
        ext: '.dmg',
        fileName: macArm?.name || DEFAULT_ASSETS.macosArm64.name,
        url: linkFor('macos-arm64', macArm?.browser_download_url || DEFAULT_ASSETS.macosArm64.url),
        size: formatBytes(macArm?.size || DEFAULT_ASSETS.macosArm64.size),
        note: 'macOS 12+ · Zero-config bundled Node & database engines',
      },
      {
        id: 'macos-x64',
        os: 'macOS',
        arch: 'Intel (x86_64)',
        ext: '.dmg',
        fileName: macIntel?.name || DEFAULT_ASSETS.macosX64.name,
        url: linkFor('macos-x64', macIntel?.browser_download_url || DEFAULT_ASSETS.macosX64.url),
        size: formatBytes(macIntel?.size || DEFAULT_ASSETS.macosX64.size),
        note: 'macOS 12+ · Universal standalone desktop studio',
      },
      {
        id: 'windows-x64',
        os: 'Windows',
        arch: 'Windows 10 / 11 (x64)',
        ext: '.exe',
        fileName: winExe?.name || DEFAULT_ASSETS.windowsX64.name,
        url: linkFor('windows-x64', winExe?.browser_download_url || DEFAULT_ASSETS.windowsX64.url),
        size: formatBytes(winExe?.size || DEFAULT_ASSETS.windowsX64.size),
        note: 'NSIS Installer · Includes local MySQL & PostgreSQL bridges',
      },
      {
        id: 'linux-appimage',
        os: 'Linux',
        arch: 'x86_64 AppImage / .deb',
        ext: '.AppImage',
        fileName: linuxAppImage?.name || linuxDeb?.name || DEFAULT_ASSETS.linuxAppImage.name,
        url: linkFor(
          'linux-appimage',
          linuxAppImage?.browser_download_url ||
            linuxDeb?.browser_download_url ||
            DEFAULT_ASSETS.linuxAppImage.url
        ),
        size: formatBytes(linuxAppImage?.size || linuxDeb?.size || DEFAULT_ASSETS.linuxAppImage.size),
        altUrl: linkFor('linux-deb', linuxDeb?.browser_download_url || DEFAULT_ASSETS.linuxDeb.url),
        altFileName: linuxDeb?.name || DEFAULT_ASSETS.linuxDeb.name,
        altLabel: '.deb package',
        note: 'Ubuntu 22.04+, Debian, Fedora, Arch',
      },
    ],
  };
}

export async function fetchLatestReleaseInfo() {
  if (isDeployedHost()) {
    try {
      const edgeRes = await fetch('/api/release');
      if (edgeRes.ok) {
        const edgeData = await edgeRes.json();
        if (Array.isArray(edgeData?.assets) && edgeData.assets.length > 0) {
          return mapReleaseAssets(edgeData);
        }
      }
    } catch {
      // Fall through to GitHub API fallback
    }
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return mapReleaseAssets(null);
    const data = await res.json();
    return mapReleaseAssets(data);
  } catch {
    return mapReleaseAssets(null);
  }
}

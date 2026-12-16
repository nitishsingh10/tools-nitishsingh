export const REPO_SLUG = 'nitishsingh10/DbWorkspace';
export const RELEASES_PAGE_URL = `https://github.com/${REPO_SLUG}/releases`;
export const LATEST_RELEASE_PAGE_URL = `https://github.com/${REPO_SLUG}/releases/latest`;
export const GITHUB_REPO_URL = `https://github.com/${REPO_SLUG}`;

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

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function mapReleaseAssets(release) {
  const assets = Array.isArray(release?.assets) ? release.assets : [];

  const findAsset = (pattern) => assets.find((a) => pattern.test(a.name || ''));

  const macArm = findAsset(/(aarch64|arm64).*\.dmg$/i) || findAsset(/\.dmg$/i);
  const macIntel = findAsset(/(x64|x86_64).*\.dmg$/i);
  const winExe = findAsset(/-setup\.exe$|\.exe$/i) || findAsset(/\.msi$/i);
  const linuxAppImage = findAsset(/\.AppImage$/i);
  const linuxDeb = findAsset(/\.deb$/i);

  return {
    version: release?.tag_name || 'v0.1.0',
    publishedAt: release?.published_at || null,
    isLiveRelease: Boolean(release?.tag_name && assets.length > 0),
    platforms: [
      {
        id: 'macos-arm64',
        os: 'macOS',
        arch: 'Apple Silicon (M1–M4)',
        ext: '.dmg',
        fileName: macArm?.name || 'DbWorkspace_aarch64.dmg',
        url: macArm?.browser_download_url || LATEST_RELEASE_PAGE_URL,
        size: formatBytes(macArm?.size) || '~180 MB',
        note: 'macOS 12+ · Zero-config bundled Node & database engines',
      },
      {
        id: 'macos-x64',
        os: 'macOS',
        arch: 'Intel (x86_64)',
        ext: '.dmg',
        fileName: macIntel?.name || 'DbWorkspace_x64.dmg',
        url: macIntel?.browser_download_url || LATEST_RELEASE_PAGE_URL,
        size: formatBytes(macIntel?.size) || '~185 MB',
        note: 'macOS 12+ · Universal standalone desktop studio',
      },
      {
        id: 'windows-x64',
        os: 'Windows',
        arch: 'Windows 10 / 11 (x64)',
        ext: '.exe',
        fileName: winExe?.name || 'DbWorkspace-setup.exe',
        url: winExe?.browser_download_url || LATEST_RELEASE_PAGE_URL,
        size: formatBytes(winExe?.size) || '~160 MB',
        note: 'NSIS Installer · Includes local MySQL & PostgreSQL bridges',
      },
      {
        id: 'linux-appimage',
        os: 'Linux',
        arch: 'x86_64 AppImage / .deb',
        ext: '.AppImage',
        fileName: linuxAppImage?.name || linuxDeb?.name || 'DbWorkspace.AppImage',
        url: linuxAppImage?.browser_download_url || linuxDeb?.browser_download_url || LATEST_RELEASE_PAGE_URL,
        size: formatBytes(linuxAppImage?.size || linuxDeb?.size) || '~175 MB',
        altUrl: linuxDeb?.browser_download_url || null,
        altLabel: linuxDeb ? '.deb package' : null,
        note: 'Ubuntu 22.04+, Debian, Fedora, Arch',
      },
    ],
  };
}

export async function fetchLatestReleaseInfo() {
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

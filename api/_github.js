export const REPO_SLUG = 'nitishsingh10/DbWorkspace';

export const FALLBACK_RELEASE = {
  tag_name: 'v0.1.0',
  published_at: '2026-12-16T10:46:47Z',
  assets: [
    {
      name: 'DbWorkspace_0.1.0_aarch64.dmg',
      size: 102655590,
      browser_download_url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_aarch64.dmg`,
    },
    {
      name: 'DbWorkspace_0.1.0_x64.dmg',
      size: 106745036,
      browser_download_url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_x64.dmg`,
    },
    {
      name: 'DbWorkspace_0.1.0_x64-setup.exe',
      size: 62704844,
      browser_download_url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_x64-setup.exe`,
    },
    {
      name: 'DbWorkspace_0.1.0_amd64.AppImage',
      size: 206674329,
      browser_download_url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_amd64.AppImage`,
    },
    {
      name: 'DbWorkspace_0.1.0_amd64.deb',
      size: 118279372,
      browser_download_url: `https://github.com/${REPO_SLUG}/releases/download/v0.1.0/DbWorkspace_0.1.0_amd64.deb`,
    },
  ],
};

export async function getLatestGitHubRelease() {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases/latest`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'tools-nitishsingh-in',
      },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.assets) && data.assets.length > 0) {
        return data;
      }
    }
  } catch {
    // Fall back to static latest binary manifest below
  }
  return FALLBACK_RELEASE;
}

export function resolveDownloadUrlForPlatform(release, platformKey) {
  const assets = Array.isArray(release?.assets) ? release.assets : FALLBACK_RELEASE.assets;
  const findAsset = (pattern) => assets.find((a) => pattern.test(a.name || ''));

  const map = {
    'macos-arm64': findAsset(/(aarch64|arm64).*\.dmg$/i) || findAsset(/\.dmg$/i),
    'macos-x64': findAsset(/(x64|x86_64).*\.dmg$/i),
    'windows-x64': findAsset(/-setup\.exe$|\.exe$/i) || findAsset(/\.msi$/i),
    'windows-msi': findAsset(/\.msi$/i) || findAsset(/-setup\.exe$|\.exe$/i),
    'linux-appimage': findAsset(/\.AppImage$/i),
    'linux-deb': findAsset(/\.deb$/i),
    'linux-rpm': findAsset(/\.rpm$/i),
  };

  const matched = map[platformKey];
  if (matched?.browser_download_url) {
    return matched.browser_download_url;
  }

  return FALLBACK_RELEASE.assets[0].browser_download_url;
}

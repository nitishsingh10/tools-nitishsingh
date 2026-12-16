import { getLatestGitHubRelease, resolveDownloadUrlForPlatform } from './_github.js';

async function resolveDirectCdnUrl(githubAssetUrl) {
  try {
    const res = await fetch(githubAssetUrl, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'User-Agent': 'tools-nitishsingh-in' },
    });
    const cdnLocation = res.headers.get('location');
    if (cdnLocation && cdnLocation.startsWith('https://')) {
      return cdnLocation;
    }
  } catch {
    // Fall back to asset URL if CDN pre-resolution fails
  }
  return githubAssetUrl;
}

export default async function handler(req, res) {
  const rawPlatform = Array.isArray(req.query?.platform)
    ? req.query.platform[0]
    : req.query?.platform || 'macos-arm64';
  const platformKey = String(rawPlatform).trim().toLowerCase();

  const release = await getLatestGitHubRelease();
  const githubAssetUrl = resolveDownloadUrlForPlatform(release, platformKey);
  const directUrl = await resolveDirectCdnUrl(githubAssetUrl);

  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Location', directUrl);
  return res.status(302).end();
}

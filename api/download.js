import { getLatestGitHubRelease, resolveDownloadUrlForPlatform } from './_github.js';

export default async function handler(req, res) {
  const rawPlatform = Array.isArray(req.query?.platform)
    ? req.query.platform[0]
    : req.query?.platform || 'macos-arm64';
  const platformKey = String(rawPlatform).trim().toLowerCase();

  const release = await getLatestGitHubRelease();
  const targetUrl = resolveDownloadUrlForPlatform(release, platformKey);

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.setHeader('Location', targetUrl);
  return res.status(302).end();
}

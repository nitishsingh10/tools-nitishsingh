import { getLatestGitHubRelease } from './_github.js';

export default async function handler(_req, res) {
  const release = await getLatestGitHubRelease();
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(200).json({
    tag_name: release.tag_name,
    published_at: release.published_at,
    assets: (release.assets || []).map((a) => ({
      name: a.name,
      size: a.size,
      browser_download_url: a.browser_download_url,
    })),
  });
}

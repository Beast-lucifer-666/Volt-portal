const DEFAULT_OWNER = 'Beast-lucifer-666';
const DEFAULT_REPO = 'Volt-v1';

/**
 * Formats byte size into a human-readable string.
 */
export function formatBytes(bytes) {
  if (!bytes || Number.isNaN(bytes)) return 'Unknown size';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
}

/**
 * Fetches the latest release and its .bin firmware asset from GitHub Releases.
 */
export async function fetchLatestFirmware(owner = DEFAULT_OWNER, repo = DEFAULT_REPO) {
  const baseUrl = `https://api.github.com/repos/${owner}/${repo}/releases`;

  let response = await fetch(`${baseUrl}/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  // Fallback to /releases list if /latest returns 404 (e.g. only prereleases exist)
  if (response.status === 404) {
    const listResponse = await fetch(`${baseUrl}?per_page=1`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!listResponse.ok) {
      throw new Error(`GitHub API error (${listResponse.status})`);
    }
    const releases = await listResponse.json();
    if (!Array.isArray(releases) || releases.length === 0) {
      throw new Error('No releases published yet in this repository.');
    }
    return normalizeRelease(releases[0], owner, repo);
  }

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error('GitHub API rate limit reached. Please try again in a few minutes.');
    }
    throw new Error(`GitHub API error (${response.status})`);
  }

  const release = await response.json();
  return normalizeRelease(release, owner, repo);
}

function normalizeRelease(release, owner, repo) {
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const binAssets = assets.filter((asset) =>
    asset.name?.toLowerCase().endsWith('.bin')
  );
  const apkAssets = assets.filter((asset) =>
    asset.name?.toLowerCase().endsWith('.apk')
  );

  // Prefer oled_video.ino.bin if present, otherwise the first .bin asset
  const primaryAsset =
    binAssets.find((a) => a.name.toLowerCase() === 'oled_video.ino.bin') ||
    binAssets[0] ||
    null;

  const apkAsset = apkAssets[0] || null;

  return {
    tagName: release.tag_name || 'Unknown',
    name: release.name || release.tag_name || 'Latest Release',
    publishedAt: release.published_at || null,
    htmlUrl: release.html_url || `https://github.com/${owner}/${repo}/releases`,
    body: release.body || '',
    primaryAsset,
    binAssets,
    apkAsset,
  };
}

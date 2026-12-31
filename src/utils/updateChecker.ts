export const GITHUB_REPO = 'jahagir980096-beep/nepali-calendar-pro';
export const CURRENT_APP_VERSION =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.1.0';

export interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

export interface UpdateInfo {
  latestVersion: string;
  releaseUrl: string;
  notes: string;
  publishedAt: string;
  windowsExeUrl: string | null;
  androidApkUrl: string | null;
}

function normalizeVersion(raw: string): number[] {
  return raw
    .trim()
    .replace(/^v/i, '')
    .split('.')
    .map((part) => {
      const n = parseInt(part, 10);
      return Number.isFinite(n) ? n : 0;
    });
}

export function isNewerVersion(latest: string, current: string): boolean {
  const a = normalizeVersion(latest);
  const b = normalizeVersion(current);
  const len = Math.max(a.length, b.length, 3);
  for (let i = 0; i < len; i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av > bv) return true;
    if (av < bv) return false;
  }
  return false;
}

/**
 * Checks the public GitHub Releases API for a newer version of NEPALI CALENDAR PRO.
 * Returns UpdateInfo if a newer release is available, or null if up-to-date / offline.
 */
export async function checkForGitHubUpdate(): Promise<UpdateInfo | null> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
        },
        cache: 'no-store',
      }
    );
    if (!res.ok) return null;

    const data = await res.json();
    const tag = typeof data?.tag_name === 'string' ? data.tag_name : '';
    if (!tag || !isNewerVersion(tag, CURRENT_APP_VERSION)) {
      return null;
    }

    const assets: GitHubReleaseAsset[] = Array.isArray(data?.assets) ? data.assets : [];
    const exeAsset = assets.find((a) => a.name.toLowerCase().endsWith('.exe'));
    const apkAsset = assets.find((a) => a.name.toLowerCase().endsWith('.apk'));

    return {
      latestVersion: tag.replace(/^v/i, ''),
      releaseUrl:
        typeof data?.html_url === 'string'
          ? data.html_url
          : `https://github.com/${GITHUB_REPO}/releases/latest`,
      notes: typeof data?.body === 'string' ? data.body.trim().slice(0, 220) : '',
      publishedAt: typeof data?.published_at === 'string' ? data.published_at : '',
      windowsExeUrl: exeAsset ? exeAsset.browser_download_url : null,
      androidApkUrl: apkAsset ? apkAsset.browser_download_url : null,
    };
  } catch {
    return null;
  }
}

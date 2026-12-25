const USERNAME = 'Greeezzz';
const CACHE_KEY = 'archive_gh_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;
const API_BASE = 'https://api.github.com';
const HEADERS = { Accept: 'application/vnd.github+json' };

function readCache() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.data || typeof parsed.fetchedAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(data) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ fetchedAt: Date.now(), data }),
    );
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export function getCachedGithub() {
  return readCache();
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '—';
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'JUST NOW';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}M AGO`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}H AGO`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}D AGO`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}MO AGO`;
}

function buildActivityDays(events = []) {
  const counts = new Map();
  for (const ev of events) {
    if (!ev?.created_at) continue;
    const day = ev.created_at.slice(0, 10);
    counts.set(day, (counts.get(day) || 0) + 1);
  }

  const days = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let i = 27; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const count = counts.get(key) || 0;
    const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : 3;
    days.push({ date: key, count, level });
  }
  return days;
}

function computeLanguages(repos = []) {
  const counts = new Map();
  for (const r of repos) {
    if (r.fork || !r.language) continue;
    counts.set(r.language, (counts.get(r.language) || 0) + 1);
  }
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, n]) => sum + n, 0) || 1;
  return entries.slice(0, 5).map(([name, count]) => ({
    name,
    count,
    pct: Math.round((count / total) * 100),
  }));
}

async function fetchJson(url, signal) {
  const res = await fetch(url, { headers: HEADERS, signal });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}`);
  }
  return res.json();
}

/**
 * Fetches public GitHub telemetry for Greeezzz with a 15-minute localStorage cache.
 * Falls back to stale cached data if GitHub rate-limits or the client is offline.
 */
export async function fetchGithubProfile({ force = false, signal } = {}) {
  const cached = readCache();
  if (!force && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return { data: cached.data, fetchedAt: cached.fetchedAt, stale: false };
  }

  const [userRes, reposRes, commitsRes, eventsRes] = await Promise.allSettled([
    fetchJson(`${API_BASE}/users/${USERNAME}`, signal),
    fetchJson(`${API_BASE}/users/${USERNAME}/repos?sort=pushed&per_page=100`, signal),
    fetchJson(
      `${API_BASE}/search/commits?q=author:${USERNAME}&sort=author-date&order=desc&per_page=12`,
      signal,
    ),
    fetchJson(`${API_BASE}/users/${USERNAME}/events/public?per_page=100`, signal),
  ]);

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const allFailed =
    userRes.status === 'rejected' &&
    reposRes.status === 'rejected' &&
    commitsRes.status === 'rejected' &&
    eventsRes.status === 'rejected';

  if (allFailed) {
    if (cached) {
      return { data: cached.data, fetchedAt: cached.fetchedAt, stale: true };
    }
    throw new Error('Unable to reach GitHub API');
  }

  const user = userRes.status === 'fulfilled' ? userRes.value : null;
  const rawRepos = reposRes.status === 'fulfilled' && Array.isArray(reposRes.value)
    ? reposRes.value
    : [];
  const rawCommits = commitsRes.status === 'fulfilled' ? commitsRes.value : null;
  const rawEvents = eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value)
    ? eventsRes.value
    : [];

  const totalStars = rawRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const languages = computeLanguages(rawRepos);
  const recentRepos = rawRepos
    .filter((r) => !r.fork)
    .slice(0, 4)
    .map((r) => ({
      name: r.name,
      language: r.language || null,
      stars: r.stargazers_count || 0,
      pushedAt: r.pushed_at,
      url: r.html_url,
      description: r.description || '',
    }));

  const rawItems = Array.isArray(rawCommits?.items) ? rawCommits.items : [];
  const nonMerge = rawItems.filter(
    (item) => !(item.commit?.message || '').startsWith('Merge pull request #'),
  );
  const chosenCommits = (nonMerge.length >= 4 ? nonMerge : rawItems).slice(0, 6);
  const commits = chosenCommits.map((item) => ({
    sha: (item.sha || '').slice(0, 7),
    repo: item.repository?.name || USERNAME,
    message: (item.commit?.message || '').split('\n')[0],
    date: item.commit?.author?.date || null,
    url: item.html_url || `https://github.com/${USERNAME}`,
  }));

  const data = {
    login: user?.login || cached?.data?.login || USERNAME,
    htmlUrl: user?.html_url || `https://github.com/${USERNAME}`,
    publicRepos: user?.public_repos ?? (rawRepos.length || cached?.data?.publicRepos || 0),
    followers: user?.followers ?? cached?.data?.followers ?? 0,
    totalStars: reposRes.status === 'fulfilled' ? totalStars : (cached?.data?.totalStars ?? 0),
    totalCommits: rawCommits?.total_count ?? cached?.data?.totalCommits ?? null,
    languages: languages.length ? languages : (cached?.data?.languages || []),
    recentRepos: recentRepos.length ? recentRepos : (cached?.data?.recentRepos || []),
    commits: commits.length ? commits : (cached?.data?.commits || []),
    days: eventsRes.status === 'fulfilled' ? buildActivityDays(rawEvents) : (cached?.data?.days || buildActivityDays([])),
    recentEventsCount: eventsRes.status === 'fulfilled' ? rawEvents.length : (cached?.data?.recentEventsCount ?? 0),
  };

  writeCache(data);
  return { data, fetchedAt: Date.now(), stale: false };
}

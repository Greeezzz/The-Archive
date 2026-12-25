import { useState, useEffect, useCallback } from 'react';
import { Frame } from './lines';
import Reveal from './motion/Reveal';
import { useCopy } from '../lib/copy';
import {
  fetchGithubProfile,
  getCachedGithub,
  formatRelativeTime,
} from '../lib/github';
import { playTick } from '../lib/sfx';
import './GithubActivity.css';

export default function GithubActivity() {
  const c = useCopy().about.github;
  const initialCache = getCachedGithub();

  const [data, setData] = useState(initialCache?.data || null);
  const [fetchedAt, setFetchedAt] = useState(initialCache?.fetchedAt || null);
  const [loading, setLoading] = useState(!initialCache);
  const [stale, setStale] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async ({ force = false, signal } = {}) => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetchGithubProfile({ force, signal });
      setData(res.data);
      setFetchedAt(res.fetchedAt);
      setStale(res.stale);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchGithubProfile({ force: false, signal: controller.signal })
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setFetchedAt(res.fetchedAt);
        setStale(res.stale);
        setError(false);
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleRefresh = () => {
    playTick();
    load({ force: true });
  };

  const metrics = data
    ? [
        { label: c.metrics.commits, value: data.totalCommits ?? '—' },
        { label: c.metrics.repos, value: data.publicRepos },
        { label: c.metrics.stars, value: data.totalStars },
        { label: c.metrics.followers, value: data.followers },
      ]
    : [];

  return (
    <Reveal delay={0.15} className="gh">
      <div className="gh__header">
        <div className="gh__heading">
          <span className="gh__label">{c.section}</span>
          {loading ? (
            <span className="gh__badge">{c.loading}</span>
          ) : data ? (
            <span className={`gh__badge${stale ? '' : ' gh__badge--live'}`}>
              <span className="gh__dot" aria-hidden="true" />
              {stale ? c.stale : c.live}
              {fetchedAt ? ` · ${formatRelativeTime(new Date(fetchedAt).toISOString())}` : ''}
            </span>
          ) : null}
        </div>

        <div className="gh__actions">
          <button
            type="button"
            className="gh__btn"
            onClick={handleRefresh}
            disabled={loading}
          >
            {c.refresh}
          </button>
          <a
            href={data?.htmlUrl || 'https://github.com/Greeezzz'}
            target="_blank"
            rel="noreferrer"
            className="gh__profile-link"
          >
            {c.openProfile}
          </a>
        </div>
      </div>

      {error && !data ? (
        <div className="gh__offline">
          <span className="gh__offline-code">{c.offline}</span>
          <div className="gh__offline-actions">
            <button type="button" className="gh__btn" onClick={handleRefresh}>
              {c.refresh}
            </button>
            <a
              href="https://github.com/Greeezzz"
              target="_blank"
              rel="noreferrer"
              className="gh__profile-link"
            >
              {c.openProfile}
            </a>
          </div>
        </div>
      ) : data ? (
        <Frame className="gh__panel" hoverable={false}>
          <div className="gh__metrics">
            {metrics.map((m) => (
              <div className="gh__metric" key={m.label}>
                <span className="gh__metric-val">{m.value}</span>
                <span className="gh__metric-label">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="gh__insights">
            <div className="gh__block">
              <span className="gh__sub-label">{c.pulse}</span>
              <div className="gh__pulse" role="img" aria-label="28-day public GitHub activity">
                {data.days.map((d) => (
                  <span
                    key={d.date}
                    className={`gh__cell gh__cell--l${d.level}`}
                    title={`${d.date}: ${d.count} event${d.count === 1 ? '' : 's'}`}
                  />
                ))}
              </div>
            </div>

            {data.languages.length > 0 && (
              <div className="gh__block">
                <span className="gh__sub-label">{c.languages}</span>
                <div className="gh__lang-bar" aria-hidden="true">
                  {data.languages.map((lang, i) => (
                    <span
                      key={lang.name}
                      className={`gh__lang-seg gh__lang-seg--${i}`}
                      style={{ width: `${Math.max(lang.pct, 4)}%` }}
                      title={`${lang.name}: ${lang.pct}%`}
                    />
                  ))}
                </div>
                <div className="gh__lang-legend">
                  {data.languages.map((lang, i) => (
                    <span className="gh__lang-item" key={lang.name}>
                      <span className={`gh__lang-dot gh__lang-seg--${i}`} aria-hidden="true" />
                      <span>{lang.name} {lang.pct}%</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="gh__body">
            <div className="gh__col">
              <span className="gh__sub-label">{c.commitsTitle}</span>
              {data.commits.length === 0 ? (
                <p className="gh__empty">{c.noCommits}</p>
              ) : (
                <ul className="gh__list">
                  {data.commits.map((cm) => (
                    <li key={`${cm.repo}-${cm.sha}`} className="gh__commit-item">
                      <a
                        href={cm.url}
                        target="_blank"
                        rel="noreferrer"
                        className="gh__commit"
                      >
                        <span className="gh__commit-top">
                          <span className="gh__sha">{cm.sha}</span>
                          <span className="gh__repo-tag">{cm.repo}</span>
                          <span className="gh__time">{formatRelativeTime(cm.date)}</span>
                        </span>
                        <span className="gh__msg">{cm.message}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="gh__col">
              <span className="gh__sub-label">{c.reposTitle}</span>
              <ul className="gh__list">
                {data.recentRepos.map((repo) => (
                  <li key={repo.name} className="gh__repo-item">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="gh__repo"
                    >
                      <span className="gh__repo-head">
                        <span className="gh__repo-name">{repo.name}</span>
                        <span className="gh__repo-meta">
                          {repo.stars > 0 && <span>★ {repo.stars}</span>}
                          <span aria-hidden="true">↗</span>
                        </span>
                      </span>
                      <span className="gh__repo-foot">
                        {repo.language && <span className="gh__lang-pill">{repo.language}</span>}
                        <span className="gh__time">{formatRelativeTime(repo.pushedAt)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Frame>
      ) : (
        <div className="gh__loading">
          <span>{c.loading}</span>
        </div>
      )}
    </Reveal>
  );
}

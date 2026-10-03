import { useEffect, useState } from 'react';
import { OPEN_SOURCE } from '../data';

type PR = { repo: string; title: string; status: string; url: string };

const QUERY =
  'https://api.github.com/search/issues?q=author:1sakshm+type:pr+-user:1sakshm+-user:saksh2&per_page=60&sort=updated';
const CACHE = 'saksham.prs';
const MAX = 8;

/** Merged and open pull requests in other people's repositories, newest first, merged ones on top. */
async function loadPRs(): Promise<PR[]> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE) || 'null');
    if (cached && Date.now() - cached.at < 15 * 60 * 1000) return cached.prs;
  } catch {
    /* no cache */
  }
  const res = await fetch(QUERY, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const items: any[] = (await res.json()).items ?? [];
  const prs = items
    .map((i) => ({
      repo: String(i.repository_url).split('/repos/')[1],
      title: i.title as string,
      url: i.html_url as string,
      merged: i.pull_request?.merged_at as string | null,
      open: i.state === 'open',
      updated: i.updated_at as string,
    }))
    .filter((p) => (p.merged || p.open) && !/hacktober/i.test(p.repo))
    .sort((a, b) => Number(!!b.merged) - Number(!!a.merged) || (b.merged ?? b.updated).localeCompare(a.merged ?? a.updated))
    .slice(0, MAX)
    .map(({ repo, title, url, merged }) => ({ repo, title, url, status: merged ? 'merged' : 'in review' }));
  if (!prs.length) throw new Error('empty');
  try {
    sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), prs }));
  } catch {
    /* ignore */
  }
  return prs;
}

/** Live from GitHub on every visit; falls back to the saved list in data.ts if the request fails. */
export function OpenSource() {
  const [prs, setPrs] = useState<PR[]>(OPEN_SOURCE);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let dead = false;
    loadPRs()
      .then((p) => {
        if (dead) return;
        setPrs(p);
        setLive(true);
      })
      .catch(() => {});
    return () => {
      dead = true;
    };
  }, []);
  return (
    <>
      <ul className="log">
        {prs.map((o) => (
          <li key={o.url}>
            <span className={`status ${o.status === 'merged' ? 'merged' : ''}`}>{o.status}</span>
            <span className="repo">{o.repo}</span>
            <a href={o.url} target="_blank" rel="noopener noreferrer">
              {o.title}
            </a>
          </li>
        ))}
      </ul>
      <p className="log-note">
        {live ? 'Live from GitHub.' : 'Saved list; GitHub could not be reached just now.'}{' '}
        <a href="https://github.com/pulls?q=is%3Apr+author%3A1sakshm" target="_blank" rel="noopener noreferrer">
          See all pull requests
        </a>
      </p>
    </>
  );
}

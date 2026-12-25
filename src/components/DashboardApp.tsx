import { useState, useEffect } from 'react';
import { Activity, Shield, Terminal, Layers } from 'lucide-react';

interface TagStat {
  name: string;
  count: number;
}

interface PostSummary {
  title: string;
  url: string;
  date: string;
  category: string;
  summary: string;
}

interface DashboardData {
  site_stats: {
    total_posts: number;
    total_tags: number;
    total_categories: number;
    last_build: string;
    top_tags: TagStat[];
  };
  latest_posts: PostSummary[];
}

interface DashboardProps {
  initialData?: DashboardData;
}

function formatTitle(title: string): string {
  return title.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

function getUrlSlug(url: string): string {
  if (!url) return 'UNKNOWN';
  const parts = url.split('/').filter(Boolean);
  return parts[parts.length - 1] || 'ROOT';
}

export default function DashboardApp({ initialData }: DashboardProps) {
  const [data, setData] = useState<DashboardData | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch('/assets/data/dashboard.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP_${res.status}`);
        return res.json() as Promise<DashboardData>;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setLoading(false);
          setError(null);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch dashboard data:', err);
        if (active) {
          if (!initialData) {
            setError(err?.message || 'FETCH_ERROR');
          }
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [initialData]);

  const totalPosts = data?.site_stats?.total_posts || 0;
  const totalTags = data?.site_stats?.total_tags || 0;
  const densityScore = totalPosts > 0 ? ((totalTags / totalPosts) * 10).toFixed(1) : '0.0';
  const topTags = [...(data?.site_stats?.top_tags || [])].sort((a, b) => b.count - a.count);
  const latestPost = data?.latest_posts?.[0];

  return (
    <div className="dashboard-shell">
      <header className="glass-panel dashboard-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--accent-green)', padding: '0.5rem', borderRadius: '4px', display: 'flex' }}>
            <Terminal size={24} color="#0D1117" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.2rem' }} className="cursor-blink">
              ATAZ_COMMAND_CENTER
            </h1>
            <div style={{ fontSize: '0.65rem', color: error ? 'var(--accent-red)' : 'var(--accent-green)', opacity: 0.8 }}>
              SYSTEM_STATUS: {loading ? 'FETCHING...' : error ? 'LINK_DEGRADED' : 'NOMINAL'} // {error ? error : 'LINK_ESTABLISHED'}
            </div>
          </div>
        </div>
        <div className="dashboard-header-meta">
          <div>
            Last Build: <span style={{ color: 'var(--accent-green)' }}>{data?.site_stats?.last_build || '--'}</span>
          </div>
          <div>
            Location: <span style={{ color: 'var(--accent-blue)' }}>ATAKUZI_COM_V5</span>
          </div>
        </div>
      </header>

      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent-green)' }}>
            <h2 style={{ fontSize: '0.9rem', marginTop: 0, marginBottom: '1.5rem', color: 'var(--accent-green)' }}>
              // OPERATOR_PROFILE
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>ID:</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>ATAZ_DEV</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>ROLE:</span>
                <span>SEC_OPS_ARCHITECT</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>ENGINE:</span>
                <span style={{ color: 'var(--accent-blue)' }}>ASTRO_UNIFIED</span>
              </div>
            </div>
          </section>

          <section className="glass-panel" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '0.9rem', marginTop: 0, marginBottom: '1.5rem' }}>
              // VIBE_ANALYSIS_DENSITY
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {topTags.map((tag, idx) => (
                <div key={tag.name || idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.7rem' }}>
                    <span style={{ textTransform: 'uppercase' }}>{tag.name}</span>
                    <span style={{ color: idx % 2 === 0 ? 'var(--accent-green)' : 'var(--accent-blue)' }}>{tag.count}</span>
                  </div>
                  <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${totalPosts > 0 ? Math.min((tag.count / totalPosts) * 100, 100) : 0}%`,
                        height: '100%',
                        background: idx % 2 === 0 ? 'var(--accent-green)' : 'var(--accent-blue)',
                        boxShadow: `0 0 10px ${idx % 2 === 0 ? 'rgba(0,255,136,0.3)' : 'rgba(0,170,255,0.3)'}`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
              {loading && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CALCULATING_DENSITY...</div>}
              {!loading && topTags.length === 0 && (
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {error ? 'TELEMETRY_UNAVAILABLE' : 'NO_TAGS_INDEXED'}
                </div>
              )}
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section
            className="glass-panel tactical-panel"
            style={{ flex: 1, padding: '1.5rem', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
          >
            <h2 style={{ fontSize: '0.9rem', marginTop: 0, marginBottom: '1rem' }}>// TACTICAL_GRID_VIEW</h2>

            <div className="radar-sweep"></div>

            <div
              style={{
                flex: 1,
                minHeight: '320px',
                background:
                  'linear-gradient(rgba(0,255,136,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.05) 1px, transparent 1px)',
                backgroundSize: '30px 30px',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 1,
                padding: '1.5rem',
              }}
            >
              <Activity size={120} color="var(--accent-green)" style={{ opacity: 0.1, position: 'absolute', pointerEvents: 'none' }} />

              <div style={{ position: 'relative', textAlign: 'center', width: '100%', maxWidth: '520px' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--accent-green)', letterSpacing: '0.35em', marginBottom: '1.5rem', opacity: 0.8 }}>
                  {loading ? 'SYSTEM_SCAN_IN_PROGRESS...' : error ? 'TELEMETRY_SIGNAL_LOST' : 'PRIORITY_FEED_LOCKED'}
                </div>

                {latestPost && (
                  <a
                    href={latestPost.url}
                    style={{
                      display: 'block',
                      textDecoration: 'none',
                      border: '1px solid var(--accent-green)',
                      padding: '1.5rem',
                      background: 'rgba(0,0,0,0.8)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                    }}
                    className="intel-card"
                  >
                    <div style={{ fontSize: '0.65rem', color: 'var(--accent-green)', marginBottom: '0.5rem', fontFamily: 'var(--font-mono)' }}>
                      // PRIORITY_TRANSMISSION
                    </div>
                    <div style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 'bold', lineHeight: '1.4' }}>
                      {formatTitle(latestPost.title)}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1rem', fontFamily: 'var(--font-mono)' }}>
                      SOURCE: {getUrlSlug(latestPost.url)}
                    </div>
                  </a>
                )}
              </div>
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="glass-panel" style={{ flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '0.9rem', marginTop: 0, marginBottom: '1.5rem', color: 'var(--accent-blue)' }}>
              // DATA_FEED_STREAMS
            </h2>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.2rem', overflowY: 'auto', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
              {data?.latest_posts?.map((post, idx) => (
                <a
                  key={post.url || idx}
                  href={post.url}
                  style={{
                    display: 'block',
                    textDecoration: 'none',
                    color: 'inherit',
                    borderLeft: `2px solid ${idx === 0 ? 'var(--accent-green)' : 'var(--border)'}`,
                    paddingLeft: '0.8rem',
                    transition: 'all 0.2s ease',
                    opacity: Math.max(0.9 - idx * 0.1, 0.5),
                  }}
                  className="transmission-link"
                >
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginBottom: '0.2rem' }}>{post.date}</div>
                  <div style={{ lineHeight: '1.4' }}>{formatTitle(post.title)}</div>
                </a>
              ))}
              {loading && <div style={{ color: 'var(--text-muted)' }}>RECEIVING_STREAMS...</div>}
              {!loading && !data?.latest_posts?.length && (
                <div style={{ color: 'var(--text-muted)' }}>NO_TRANSMISSIONS_FOUND...</div>
              )}
            </div>
          </section>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <a href="/" className="glass-panel nav-action-link">
              <Shield size={16} color="var(--accent-green)" />
              <span style={{ fontSize: '0.7rem' }}>DE-AUTH_HOME</span>
            </a>
            <a href="/projects/" className="glass-panel nav-action-link">
              <Layers size={16} color="var(--accent-blue)" />
              <span style={{ fontSize: '0.7rem' }}>SEC_PROJECTS</span>
            </a>
          </div>
        </div>
      </div>

      <footer className="dashboard-footer">
        <div>CORE_V.5.0.0_ASTRO // SYSTEM_UPTIME: 99.9%</div>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <span>TOTAL_ESSAYS: {totalPosts}</span>
          <span>DENSITY_SCORE: {densityScore}</span>
          <span style={{ color: error ? 'var(--accent-red)' : 'var(--accent-green)' }}>
            SYNC_STATUS: {loading ? 'SYNCING' : error ? 'OFFLINE' : 'ACTIVE'}
          </span>
        </div>
      </footer>
    </div>
  );
}

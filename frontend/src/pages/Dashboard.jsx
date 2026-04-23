import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';
import StatCard from '../components/UI/StatCard';
import { StageBadge, StatusBadge } from '../components/UI/Badge';
import client from '../api/client';
import useAuthStore from '../store/authStore';

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = dateStr.includes('T')
    ? new Date(dateStr)
    : new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const STAGE_COLORS = {
  planted: '#3b82f6',
  growing: '#f59e0b',
  ready: '#10b981',
  harvested: '#6b7280',
};

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get('/fields')
      .then((res) => setFields(res.data.fields))
      .catch(() => setError('Failed to load fields'))
      .finally(() => setLoading(false));
  }, []);

  const total = fields.length;
  const activeCount = fields.filter((f) => f.status === 'active').length;
  const atRiskCount = fields.filter((f) => f.status === 'at-risk').length;
  const completedCount = fields.filter((f) => f.status === 'completed').length;

  const stageCount = {
    planted: fields.filter((f) => f.stage === 'planted').length,
    growing: fields.filter((f) => f.stage === 'growing').length,
    ready: fields.filter((f) => f.stage === 'ready').length,
    harvested: fields.filter((f) => f.stage === 'harvested').length,
  };

  const recentFields = [...fields]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5);

  const subtitle =
    user.role === 'admin'
      ? 'Overview of all fields across agents'
      : 'Overview of your assigned fields';

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <TopBar title="Dashboard" subtitle={subtitle} />
        <main className="page-content">
          {loading && (
            <div className="loading-container">
              <div className="loading-spinner" role="status" aria-label="Loading" />
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="stats-grid">
                <StatCard
                  value={total}
                  label="Total Fields"
                  color="#10b981"
                  iconSvg={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                  }
                />
                <StatCard
                  value={activeCount}
                  label="Active"
                  sub="Updated within 7 days"
                  color="#10b981"
                  iconSvg={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  }
                />
                <StatCard
                  value={atRiskCount}
                  label="At Risk"
                  sub="Needs attention"
                  color="#f97316"
                  iconSvg={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  }
                />
                <StatCard
                  value={completedCount}
                  label="Completed"
                  sub="Harvested fields"
                  color="#6b7280"
                  iconSvg={
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  }
                />
              </div>

              {atRiskCount > 0 && (
                <div className="alert alert-warning mb-6" role="status">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '1px' }}>
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  <span>
                    {atRiskCount} field{atRiskCount !== 1 ? 's are' : ' is'} at risk and may need immediate attention. Visit the Fields page for details.
                  </span>
                </div>
              )}

              <div className="dashboard-grid">
                {/* Stage breakdown */}
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Stage Breakdown</h2>
                      <p className="card-subtitle">
                        Distribution across crop lifecycle stages
                      </p>
                    </div>
                  </div>

                  {total === 0 ? (
                    <p className="no-data">No fields to display.</p>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'var(--space-4)',
                      }}
                    >
                      {Object.entries(stageCount).map(([stage, count]) => (
                        <div
                          key={stage}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-3)',
                          }}
                        >
                          <div style={{ width: '90px', flexShrink: 0 }}>
                            <StageBadge stage={stage} />
                          </div>
                          <div
                            style={{
                              flex: 1,
                              height: '6px',
                              background: 'var(--color-bg-elevated)',
                              borderRadius: '9999px',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                height: '100%',
                                width:
                                  total > 0
                                    ? `${(count / total) * 100}%`
                                    : '0%',
                                background: STAGE_COLORS[stage],
                                borderRadius: '9999px',
                                transition: 'width 0.6s ease',
                              }}
                            />
                          </div>
                          <span
                            style={{
                              minWidth: '22px',
                              textAlign: 'right',
                              fontSize: 'var(--font-size-sm)',
                              fontWeight: 700,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent activity */}
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Recent Activity</h2>
                      <p className="card-subtitle">Most recently updated fields</p>
                    </div>
                  </div>

                  {recentFields.length === 0 ? (
                    <p className="no-data">No recent activity.</p>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                      }}
                    >
                      {recentFields.map((field) => (
                        <div
                          key={field.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-3)',
                            padding: 'var(--space-3)',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            transition: 'background var(--transition-fast)',
                          }}
                          onClick={() => navigate(`/fields/${field.id}`)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) =>
                            e.key === 'Enter' && navigate(`/fields/${field.id}`)
                          }
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background =
                              'rgba(148,163,184,0.05)')
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = 'transparent')
                          }
                        >
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 'var(--font-size-sm)',
                                fontWeight: 600,
                                color: 'var(--text-primary)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {field.name}
                            </div>
                            <div
                              style={{
                                fontSize: 'var(--font-size-xs)',
                                color: 'var(--text-muted)',
                                marginTop: '2px',
                              }}
                            >
                              {field.crop_type} &middot; {formatDate(field.updated_at)}
                            </div>
                          </div>
                          <StatusBadge status={field.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';
import { StageBadge, StatusBadge } from '../components/UI/Badge';
import UpdateForm from '../components/Updates/UpdateForm';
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

function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function FieldDetail() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [field, setField] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadField = useCallback(() => {
    setLoading(true);
    client
      .get(`/fields/${id}`)
      .then((res) => {
        setField(res.data.field);
        setUpdates(res.data.updates);
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('You do not have access to this field.');
        } else if (err.response?.status === 404) {
          setError('Field not found.');
        } else {
          setError('Failed to load field details.');
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    loadField();
  }, [loadField]);

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="app-main">
          <TopBar title="Field Detail" />
          <main className="page-content">
            <div className="loading-container">
              <div className="loading-spinner" role="status" aria-label="Loading" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="app-main">
          <TopBar title="Field Detail" />
          <main className="page-content">
            <div className="alert alert-error" role="alert">
              {error}
            </div>
            <button
              className="btn btn-secondary mt-4"
              onClick={() => navigate('/fields')}
            >
              Back to Fields
            </button>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <TopBar
          title={field.name}
          subtitle={`${field.crop_type}${field.assigned_agent ? ' · ' + field.assigned_agent.name : ''}`}
        />
        <main className="page-content">
          {/* Page header */}
          <div className="page-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => navigate('/fields')}
                aria-label="Back to fields"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Back
              </button>
              <h1 className="page-title">{field.name}</h1>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexShrink: 0 }}>
              <StageBadge stage={field.stage} />
              <StatusBadge status={field.status} />
            </div>
          </div>

          <div className="field-detail-grid">
            {/* Left column */}
            <div>
              {/* Field info card */}
              <div className="card">
                <h2 className="card-title">Field Information</h2>
                <div className="field-meta-grid">
                  <div className="field-meta-item">
                    <div className="field-meta-label">Crop Type</div>
                    <div className="field-meta-value">{field.crop_type}</div>
                  </div>
                  <div className="field-meta-item">
                    <div className="field-meta-label">Planting Date</div>
                    <div className="field-meta-value">
                      {formatDate(field.planting_date)}
                    </div>
                  </div>
                  <div className="field-meta-item">
                    <div className="field-meta-label">Assigned Agent</div>
                    <div className="field-meta-value">
                      {field.assigned_agent?.name || (
                        <span className="no-data">Unassigned</span>
                      )}
                    </div>
                  </div>
                  <div className="field-meta-item">
                    <div className="field-meta-label">Last Updated</div>
                    <div className="field-meta-value">
                      {formatDateTime(field.updated_at)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Update history card */}
              <div className="card mt-6">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Update History</h2>
                    <p className="card-subtitle">
                      {updates.length} update{updates.length !== 1 ? 's' : ''}{' '}
                      recorded
                    </p>
                  </div>
                </div>

                {updates.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    <p className="empty-state-title">No updates yet</p>
                    <p className="empty-state-description">
                      Updates posted by field agents will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="update-list">
                    {updates.map((update) => (
                      <div key={update.id} className="update-item">
                        <div className="update-dot" />
                        <div className="update-content">
                          <div className="update-header">
                            <span className="update-agent">
                              {update.agent_name}
                            </span>
                            <StageBadge stage={update.stage} />
                            <span className="update-time">
                              {formatDateTime(update.created_at)}
                            </span>
                          </div>
                          {update.notes && (
                            <p className="update-notes">{update.notes}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right column — update form */}
            <div>
              <div className="card">
                <UpdateForm
                  fieldId={id}
                  currentStage={field.stage}
                  onSuccess={loadField}
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

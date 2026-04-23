import React from 'react';
import { useNavigate } from 'react-router-dom';
import { StageBadge, StatusBadge } from '../UI/Badge';
import useAuthStore from '../../store/authStore';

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

export default function FieldTable({ fields, onEdit, onDelete }) {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  if (fields.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
        <p className="empty-state-title">No fields found</p>
        <p className="empty-state-description">
          {user.role === 'admin'
            ? 'Create your first field to get started.'
            : 'You have no fields assigned yet. Contact your coordinator.'}
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="table" aria-label="Fields list">
        <thead>
          <tr>
            <th>Field</th>
            <th>Crop</th>
            <th>Planted</th>
            <th>Stage</th>
            <th>Status</th>
            <th>Assigned To</th>
            <th>Last Update</th>
            {user.role === 'admin' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field.id}>
              <td>
                <span
                  className="table-cell-link"
                  onClick={() => navigate(`/fields/${field.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === 'Enter' && navigate(`/fields/${field.id}`)
                  }
                >
                  {field.name}
                </span>
              </td>
              <td className="table-cell-primary">{field.crop_type}</td>
              <td>{formatDate(field.planting_date)}</td>
              <td>
                <StageBadge stage={field.stage} />
              </td>
              <td>
                <StatusBadge status={field.status} />
              </td>
              <td>
                {field.assigned_agent?.name || (
                  <span className="no-data">Unassigned</span>
                )}
              </td>
              <td>
                {field.latest_update ? (
                  formatDate(field.latest_update.created_at)
                ) : (
                  <span className="no-data">Never</span>
                )}
              </td>
              {user.role === 'admin' && (
                <td>
                  <div className="table-actions">
                    <button
                      id={`edit-field-${field.id}`}
                      className="btn btn-ghost btn-sm"
                      onClick={() => onEdit(field)}
                      aria-label={`Edit ${field.name}`}
                    >
                      Edit
                    </button>
                    <button
                      id={`delete-field-${field.id}`}
                      className="btn btn-danger btn-sm"
                      onClick={() => onDelete(field)}
                      aria-label={`Delete ${field.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import React from 'react';

const STAGE_LABELS = {
  planted: 'Planted',
  growing: 'Growing',
  ready: 'Ready',
  harvested: 'Harvested',
};

const STATUS_LABELS = {
  active: 'Active',
  'at-risk': 'At Risk',
  completed: 'Completed',
};

export function StageBadge({ stage }) {
  return (
    <span
      className={`badge badge-${stage}`}
      aria-label={`Stage: ${STAGE_LABELS[stage] || stage}`}
    >
      <span className="badge-dot" aria-hidden="true" />
      {STAGE_LABELS[stage] || stage}
    </span>
  );
}

export function StatusBadge({ status }) {
  const key = status ? status.replace(/\s+/g, '-').toLowerCase() : '';
  return (
    <span
      className={`badge badge-${key}`}
      aria-label={`Status: ${STATUS_LABELS[key] || status}`}
    >
      <span className="badge-dot" aria-hidden="true" />
      {STATUS_LABELS[key] || status}
    </span>
  );
}

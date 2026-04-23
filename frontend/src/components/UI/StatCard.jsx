import React from 'react';

export default function StatCard({ value, label, sub, color, iconSvg }) {
  return (
    <div
      className="stat-card"
      style={{
        '--stat-color': color,
        '--stat-bg': `${color}22`,
      }}
    >
      {iconSvg && (
        <div className="stat-card-icon" aria-hidden="true">
          {iconSvg}
        </div>
      )}
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

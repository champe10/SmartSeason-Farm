import React from 'react';
import useAuthStore from '../../store/authStore';
import useLayoutStore from '../../store/layoutStore';

function IconMenu() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

export default function TopBar({ title, subtitle }) {
  const { user } = useAuthStore();
  const { openSidebar } = useLayoutStore();

  return (
    <header className="topbar" aria-label="Page header">
      <div className="topbar-left">
        <button
          className="topbar-menu-btn"
          onClick={openSidebar}
          aria-label="Open navigation menu"
        >
          <IconMenu />
        </button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        <span className="topbar-badge">{user?.role}</span>
      </div>
    </header>
  );
}

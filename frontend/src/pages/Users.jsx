import React, { useEffect, useState, useCallback } from 'react';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';
import Modal from '../components/UI/Modal';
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

function UserForm({ initial, onSuccess, onCancel }) {
  const isEdit = !!initial;
  const [form, setForm] = useState({
    name: initial?.name || '',
    email: initial?.email || '',
    password: '',
    role: initial?.role || 'agent',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        const payload = { name: form.name, email: form.email, role: form.role };
        if (form.password) payload.password = form.password;
        await client.put(`/users/${initial.id}`, payload);
      } else {
        await client.post('/users', form);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="user-name">
          Full Name
        </label>
        <input
          id="user-name"
          name="name"
          className="form-input"
          type="text"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. James Mwangi"
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="user-email">
          Email Address
        </label>
        <input
          id="user-email"
          name="email"
          className="form-input"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="james@smartseason.farm"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="user-password">
            {isEdit ? 'New Password' : 'Password'}
          </label>
          <input
            id="user-password"
            name="password"
            className="form-input"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder={isEdit ? 'Leave blank to keep current' : 'Min 8 characters'}
            required={!isEdit}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="user-role">
            Role
          </label>
          <select
            id="user-role"
            name="role"
            className="form-select"
            value={form.role}
            onChange={handleChange}
          >
            <option value="agent">Field Agent</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end',
          marginTop: '8px',
        }}
      >
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Create User'}
        </button>
      </div>
    </form>
  );
}

export default function Users() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadUsers = useCallback(() => {
    setLoading(true);
    client
      .get('/users')
      .then((res) => setUsers(res.data.users))
      .catch(() => setError('Failed to load agents'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function openCreate() {
    setEditingUser(null);
    setShowForm(true);
  }

  function openEdit(u) {
    setEditingUser(u);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingUser(null);
  }

  async function confirmDelete() {
    if (!deletingUser) return;
    setDeleteLoading(true);
    setDeleteError('');

    try {
      await client.delete(`/users/${deletingUser.id}`);
      setDeletingUser(null);
      loadUsers();
    } catch (err) {
      setDeleteError(err.response?.data?.error || 'Failed to remove user');
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <TopBar title="Agents" subtitle="Manage field agents and access" />
        <main className="page-content">
          <div className="page-header">
            <div>
              <h1 className="page-title">Field Agents</h1>
              <p className="page-description">
                Manage agent accounts and field assignments
              </p>
            </div>
            <button
              id="create-agent-btn"
              className="btn btn-primary"
              onClick={openCreate}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              New Agent
            </button>
          </div>

          {loading && (
            <div className="loading-container">
              <div className="loading-spinner" role="status" aria-label="Loading agents" />
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {users.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                    </svg>
                  </div>
                  <p className="empty-state-title">No agents yet</p>
                  <p className="empty-state-description">
                    Add field agents to assign them to crop fields.
                  </p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="table" aria-label="Agents list">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="table-cell-primary">{u.name}</td>
                          <td>{u.email}</td>
                          <td>
                            <span
                              style={{
                                fontSize: 'var(--font-size-xs)',
                                fontWeight: 700,
                                textTransform: 'capitalize',
                                color:
                                  u.role === 'admin'
                                    ? 'var(--color-accent)'
                                    : 'var(--text-secondary)',
                              }}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td>{formatDate(u.created_at)}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                id={`edit-agent-${u.id}`}
                                className="btn btn-ghost btn-sm"
                                onClick={() => openEdit(u)}
                                aria-label={`Edit ${u.name}`}
                              >
                                Edit
                              </button>
                              <button
                                id={`delete-agent-${u.id}`}
                                className="btn btn-danger btn-sm"
                                onClick={() => {
                                  setDeletingUser(u);
                                  setDeleteError('');
                                }}
                                disabled={u.id === currentUser.id}
                                aria-label={`Remove ${u.name}`}
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Create / Edit modal */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingUser ? `Edit — ${editingUser.name}` : 'Create New Agent'}
      >
        <UserForm
          initial={editingUser}
          onSuccess={() => {
            closeForm();
            loadUsers();
          }}
          onCancel={closeForm}
        />
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        title="Remove Agent"
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setDeletingUser(null)}
              disabled={deleteLoading}
            >
              Cancel
            </button>
            <button
              id="confirm-delete-agent-btn"
              className="btn btn-danger"
              onClick={confirmDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? 'Removing...' : 'Remove Agent'}
            </button>
          </>
        }
      >
        {deleteError && (
          <div className="alert alert-error" role="alert">
            {deleteError}
          </div>
        )}
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
          Are you sure you want to remove{' '}
          <strong style={{ color: 'var(--text-primary)' }}>
            {deletingUser?.name}
          </strong>
          ? They will be unassigned from all fields. This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

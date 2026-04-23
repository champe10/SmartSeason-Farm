import React, { useEffect, useState, useCallback } from 'react';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';
import FieldTable from '../components/Fields/FieldTable';
import FieldForm from '../components/Fields/FieldForm';
import Modal from '../components/UI/Modal';
import client from '../api/client';
import useAuthStore from '../store/authStore';

export default function Fields() {
  const { user } = useAuthStore();
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [deletingField, setDeletingField] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadFields = useCallback(() => {
    setLoading(true);
    client
      .get('/fields')
      .then((res) => setFields(res.data.fields))
      .catch(() => setError('Failed to load fields'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadFields();
  }, [loadFields]);

  function openCreate() {
    setEditingField(null);
    setShowForm(true);
  }

  function openEdit(field) {
    setEditingField(field);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingField(null);
  }

  function handleFormSuccess() {
    closeForm();
    loadFields();
  }

  function openDelete(field) {
    setDeletingField(field);
    setDeleteError('');
  }

  function closeDelete() {
    setDeletingField(null);
    setDeleteError('');
  }

  async function confirmDelete() {
    if (!deletingField) return;
    setDeleteLoading(true);
    setDeleteError('');

    try {
      await client.delete(`/fields/${deletingField.id}`);
      closeDelete();
      loadFields();
    } catch (err) {
      setDeleteError(err.response?.data?.error || 'Failed to delete field');
    } finally {
      setDeleteLoading(false);
    }
  }

  const subtitle =
    user.role === 'admin'
      ? 'Manage and monitor all crop fields'
      : 'Your assigned fields';

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <TopBar title="Fields" subtitle={subtitle} />
        <main className="page-content">
          <div className="page-header">
            <div>
              <h1 className="page-title">
                {user.role === 'admin' ? 'All Fields' : 'My Fields'}
              </h1>
              <p className="page-description">{subtitle}</p>
            </div>
            {user.role === 'admin' && (
              <button
                id="create-field-btn"
                className="btn btn-primary"
                onClick={openCreate}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                New Field
              </button>
            )}
          </div>

          {loading && (
            <div className="loading-container">
              <div
                className="loading-spinner"
                role="status"
                aria-label="Loading fields"
              />
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <FieldTable
                fields={fields}
                onEdit={openEdit}
                onDelete={openDelete}
              />
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingField ? 'Edit Field' : 'Create New Field'}
      >
        <FieldForm
          field={editingField}
          onSuccess={handleFormSuccess}
          onCancel={closeForm}
        />
      </Modal>

      <Modal
        isOpen={!!deletingField}
        onClose={closeDelete}
        title="Delete Field"
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={closeDelete}
              disabled={deleteLoading}
            >
              Cancel
            </button>
            <button
              id="confirm-delete-btn"
              className="btn btn-danger"
              onClick={confirmDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? 'Deleting...' : 'Delete Field'}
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
          Are you sure you want to delete{' '}
          <strong style={{ color: 'var(--text-primary)' }}>
            {deletingField?.name}
          </strong>
          ? This will permanently remove the field and all its update history.
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

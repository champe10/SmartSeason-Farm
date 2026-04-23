import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import client from '../../api/client';
import useAuthStore from '../../store/authStore';

export default function ProfileModal({ isOpen, onClose }) {
  const { user, token, setAuth } = useAuthStore();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync form when modal opens
  useEffect(() => {
    if (isOpen && user) {
      setForm({ name: user.name, email: user.email, password: '', confirmPassword: '' });
      setError('');
      setSuccess('');
    }
  }, [isOpen, user]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.password && form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const payload = { name: form.name, email: form.email };
      if (form.password) {
        payload.password = form.password;
      }

      const res = await client.put('/users/me', payload);

      // Update auth store so sidebar name refreshes immediately
      setAuth(res.data.user, token);
      setSuccess('Profile updated successfully.');
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile">
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="profile-name">
            Full Name
          </label>
          <input
            id="profile-name"
            name="name"
            className="form-input"
            type="text"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="profile-email">
            Email Address
          </label>
          <input
            id="profile-email"
            name="email"
            className="form-input"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="profile-divider">
          <span className="profile-divider-label">Change Password</span>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="profile-password">
              New Password
            </label>
            <input
              id="profile-password"
              name="password"
              className="form-input"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Leave blank to keep current"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="profile-confirm">
              Confirm Password
            </label>
            <input
              id="profile-confirm"
              name="confirmPassword"
              className="form-input"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat new password"
            />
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
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

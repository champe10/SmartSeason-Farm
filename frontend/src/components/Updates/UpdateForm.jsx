import React, { useState } from 'react';
import client from '../../api/client';

const STAGES = ['planted', 'growing', 'ready', 'harvested'];

export default function UpdateForm({ fieldId, currentStage, onSuccess }) {
  const [form, setForm] = useState({
    stage: currentStage || 'planted',
    notes: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await client.post(`/fields/${fieldId}/updates`, form);
      setSuccess('Update posted successfully.');
      setForm((prev) => ({ ...prev, notes: '' }));
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post update');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h3
        style={{
          fontSize: 'var(--font-size-md)',
          fontWeight: 700,
          marginBottom: 'var(--space-5)',
          color: 'var(--text-primary)',
        }}
      >
        Post Field Update
      </h3>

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
        <label className="form-label" htmlFor="update-stage">
          Current Stage
        </label>
        <select
          id="update-stage"
          name="stage"
          className="form-select"
          value={form.stage}
          onChange={handleChange}
        >
          {STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage.charAt(0).toUpperCase() + stage.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="update-notes">
          Observations and Notes
        </label>
        <textarea
          id="update-notes"
          name="notes"
          className="form-textarea"
          value={form.notes}
          onChange={handleChange}
          placeholder="Describe the current state of the field, issues observed, actions taken..."
          rows={4}
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={loading}
      >
        {loading ? 'Submitting...' : 'Submit Update'}
      </button>
    </form>
  );
}

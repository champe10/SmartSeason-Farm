import React, { useState, useEffect } from 'react';
import client from '../../api/client';

const STAGES = ['planted', 'growing', 'ready', 'harvested'];

const CROP_TYPES = [
  'Maize',
  'Beans',
  'Wheat',
  'Sorghum',
  'Barley',
  'Sunflower',
  'Tomatoes',
  'Potatoes',
  'Rice',
  'Millet',
  'Other',
];

export default function FieldForm({ field, onSuccess, onCancel }) {
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState({
    name: field?.name || '',
    crop_type: field?.crop_type || '',
    planting_date: field?.planting_date || '',
    stage: field?.stage || 'planted',
    assigned_to: field?.assigned_to != null ? String(field.assigned_to) : '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    client
      .get('/users')
      .then((res) => setAgents(res.data.users))
      .catch(() => {});
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        ...form,
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      };

      if (field?.id) {
        await client.put(`/fields/${field.id}`, payload);
      } else {
        await client.post('/fields', payload);
      }

      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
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
        <label className="form-label" htmlFor="field-name">
          Field Name
        </label>
        <input
          id="field-name"
          name="name"
          className="form-input"
          type="text"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. Kiambu North Plot"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="field-crop-type">
            Crop Type
          </label>
          <select
            id="field-crop-type"
            name="crop_type"
            className="form-select"
            value={form.crop_type}
            onChange={handleChange}
            required
          >
            <option value="">Select crop type</option>
            {CROP_TYPES.map((crop) => (
              <option key={crop} value={crop}>
                {crop}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="field-stage">
            Initial Stage
          </label>
          <select
            id="field-stage"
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
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="field-planting-date">
            Planting Date
          </label>
          <input
            id="field-planting-date"
            name="planting_date"
            className="form-input"
            type="date"
            value={form.planting_date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="field-assigned-to">
            Assigned Agent
          </label>
          <select
            id="field-assigned-to"
            name="assigned_to"
            className="form-select"
            value={form.assigned_to}
            onChange={handleChange}
          >
            <option value="">Unassigned</option>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name}
              </option>
            ))}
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
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : field?.id ? 'Update Field' : 'Create Field'}
        </button>
      </div>
    </form>
  );
}

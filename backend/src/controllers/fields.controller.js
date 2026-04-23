const { prepare } = require('../db/database');
const { computeStatus } = require('../utils/statusEngine');

function enrichField(field) {
  if (!field) return null;

  // sql.js may return BigInt for AUTOINCREMENT ids; normalise to Number
  const fieldId = Number(field.id);

  const latestUpdate = prepare(
    'SELECT * FROM field_updates WHERE field_id = ? ORDER BY created_at DESC LIMIT 1'
  ).get(fieldId);

  const assignedAgent = field.assigned_to != null
    ? prepare('SELECT id, name, email FROM users WHERE id = ?').get(Number(field.assigned_to))
    : null;

  return {
    ...field,
    id: fieldId,
    status: computeStatus(field, latestUpdate),
    assigned_agent: assignedAgent,
    latest_update: latestUpdate || null,
  };
}

function listFields(req, res) {
  let fields;

  if (req.user.role === 'admin') {
    fields = prepare('SELECT * FROM fields ORDER BY created_at DESC').all();
  } else {
    fields = prepare(
      'SELECT * FROM fields WHERE assigned_to = ? ORDER BY created_at DESC'
    ).all(req.user.id);
  }

  res.json({ fields: fields.map(enrichField) });
}

function getField(req, res) {
  const field = prepare('SELECT * FROM fields WHERE id = ?').get(req.params.id);

  if (!field) {
    return res.status(404).json({ error: 'Field not found' });
  }

  if (req.user.role === 'agent' && field.assigned_to !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const updates = prepare(
    `SELECT fu.*, u.name AS agent_name
     FROM field_updates fu
     JOIN users u ON fu.agent_id = u.id
     WHERE fu.field_id = ?
     ORDER BY fu.created_at DESC`
  ).all(field.id);

  res.json({ field: enrichField(field), updates });
}

function createField(req, res) {
  const { name, crop_type, planting_date, stage, assigned_to } = req.body;

  if (!name || !crop_type || !planting_date) {
    return res
      .status(400)
      .json({ error: 'Name, crop type, and planting date are required' });
  }

  const validStages = ['planted', 'growing', 'ready', 'harvested'];
  const fieldStage = stage || 'planted';

  if (!validStages.includes(fieldStage)) {
    return res.status(400).json({ error: 'Invalid stage value' });
  }

  if (assigned_to) {
    const agent = prepare(
      'SELECT id FROM users WHERE id = ? AND role = ?'
    ).get(assigned_to, 'agent');

    if (!agent) {
      return res.status(400).json({ error: 'Assigned user must be a field agent' });
    }
  }

  const now = new Date().toISOString();

  const result = prepare(
    `INSERT INTO fields
       (name, crop_type, planting_date, stage, assigned_to, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(name, crop_type, planting_date, fieldStage, assigned_to || null, req.user.id, now, now);

  const newField = prepare('SELECT * FROM fields WHERE id = ?').get(
    result.lastInsertRowid
  );

  res.status(201).json({ field: enrichField(newField) });
}

function updateField(req, res) {
  const field = prepare('SELECT * FROM fields WHERE id = ?').get(req.params.id);

  if (!field) {
    return res.status(404).json({ error: 'Field not found' });
  }

  const { name, crop_type, planting_date, stage, assigned_to } = req.body;
  const validStages = ['planted', 'growing', 'ready', 'harvested'];

  if (stage && !validStages.includes(stage)) {
    return res.status(400).json({ error: 'Invalid stage value' });
  }

  if (assigned_to !== undefined && assigned_to !== null) {
    const agent = prepare(
      'SELECT id FROM users WHERE id = ? AND role = ?'
    ).get(assigned_to, 'agent');

    if (!agent) {
      return res.status(400).json({ error: 'Assigned user must be a field agent' });
    }
  }

  const now = new Date().toISOString();
  const resolvedAssignedTo =
    assigned_to !== undefined ? assigned_to : field.assigned_to;

  prepare(
    `UPDATE fields
     SET name          = COALESCE(?, name),
         crop_type     = COALESCE(?, crop_type),
         planting_date = COALESCE(?, planting_date),
         stage         = COALESCE(?, stage),
         assigned_to   = ?,
         updated_at    = ?
     WHERE id = ?`
  ).run(
    name || null,
    crop_type || null,
    planting_date || null,
    stage || null,
    resolvedAssignedTo,
    now,
    req.params.id
  );

  const updatedField = prepare('SELECT * FROM fields WHERE id = ?').get(req.params.id);

  res.json({ field: enrichField(updatedField) });
}

function deleteField(req, res) {
  const field = prepare('SELECT * FROM fields WHERE id = ?').get(req.params.id);

  if (!field) {
    return res.status(404).json({ error: 'Field not found' });
  }

  prepare('DELETE FROM fields WHERE id = ?').run(req.params.id);

  res.json({ message: 'Field deleted successfully' });
}

function assignField(req, res) {
  const field = prepare('SELECT * FROM fields WHERE id = ?').get(req.params.id);

  if (!field) {
    return res.status(404).json({ error: 'Field not found' });
  }

  const { agent_id } = req.body;

  if (agent_id !== null && agent_id !== undefined) {
    const agent = prepare(
      'SELECT id FROM users WHERE id = ? AND role = ?'
    ).get(agent_id, 'agent');

    if (!agent) {
      return res.status(400).json({ error: 'User must be a field agent' });
    }
  }

  const now = new Date().toISOString();

  prepare(
    'UPDATE fields SET assigned_to = ?, updated_at = ? WHERE id = ?'
  ).run(agent_id || null, now, req.params.id);

  const updatedField = prepare('SELECT * FROM fields WHERE id = ?').get(req.params.id);

  res.json({ field: enrichField(updatedField) });
}

module.exports = {
  listFields,
  getField,
  createField,
  updateField,
  deleteField,
  assignField,
};

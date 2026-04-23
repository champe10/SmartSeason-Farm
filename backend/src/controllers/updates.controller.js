const { prepare } = require('../db/database');

function createUpdate(req, res) {
  const field = prepare('SELECT * FROM fields WHERE id = ?').get(req.params.id);

  if (!field) {
    return res.status(404).json({ error: 'Field not found' });
  }

  if (req.user.role === 'agent' && field.assigned_to !== req.user.id) {
    return res.status(403).json({ error: 'You are not assigned to this field' });
  }

  const { stage, notes } = req.body;

  if (!stage) {
    return res.status(400).json({ error: 'Stage is required' });
  }

  const validStages = ['planted', 'growing', 'ready', 'harvested'];

  if (!validStages.includes(stage)) {
    return res.status(400).json({ error: 'Invalid stage value' });
  }

  const now = new Date().toISOString();

  const result = prepare(
    'INSERT INTO field_updates (field_id, agent_id, stage, notes, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(field.id, req.user.id, stage, notes || null, now);

  prepare(
    'UPDATE fields SET stage = ?, updated_at = ? WHERE id = ?'
  ).run(stage, now, field.id);

  const update = prepare(
    `SELECT fu.*, u.name AS agent_name
     FROM field_updates fu
     JOIN users u ON fu.agent_id = u.id
     WHERE fu.id = ?`
  ).get(result.lastInsertRowid);

  res.status(201).json({ update });
}

function listUpdates(req, res) {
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

  res.json({ updates });
}

module.exports = { createUpdate, listUpdates };

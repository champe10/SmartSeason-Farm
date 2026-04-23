const bcrypt = require('bcryptjs');
const { prepare } = require('../db/database');

function listUsers(req, res) {
  const users = prepare(
    'SELECT id, name, email, role, created_at FROM users WHERE role = ? ORDER BY name ASC'
  ).all('agent');

  res.json({ users });
}

function createUser(req, res) {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const validRoles = ['admin', 'agent'];
  const userRole = role || 'agent';

  if (!validRoles.includes(userRole)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const existing = prepare('SELECT id FROM users WHERE email = ?').get(
    email.trim().toLowerCase()
  );

  if (existing) {
    return res.status(409).json({ error: 'A user with this email already exists' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const now = new Date().toISOString();

  const result = prepare(
    'INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(name, email.trim().toLowerCase(), hashed, userRole, now);

  const user = prepare(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?'
  ).get(result.lastInsertRowid);

  res.status(201).json({ user });
}

function updateMe(req, res) {
  const { name, email, password } = req.body;

  if (!name && !email && !password) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  const currentUser = prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

  if (email && email.trim().toLowerCase() !== currentUser.email) {
    const existing = prepare(
      'SELECT id FROM users WHERE email = ? AND id != ?'
    ).get(email.trim().toLowerCase(), req.user.id);

    if (existing) {
      return res.status(409).json({ error: 'This email is already in use' });
    }
  }

  const hashedPassword = password ? bcrypt.hashSync(password, 10) : null;

  prepare(
    `UPDATE users
     SET name     = COALESCE(?, name),
         email    = COALESCE(?, email),
         password = COALESCE(?, password)
     WHERE id = ?`
  ).run(
    name || null,
    email ? email.trim().toLowerCase() : null,
    hashedPassword,
    req.user.id
  );

  const updatedUser = prepare(
    'SELECT id, name, email, role FROM users WHERE id = ?'
  ).get(req.user.id);

  res.json({ user: updatedUser });
}

function updateUser(req, res) {
  const userId = req.params.id;
  const { name, email, password, role } = req.body;

  const user = prepare('SELECT * FROM users WHERE id = ?').get(userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (email && email.trim().toLowerCase() !== user.email) {
    const existing = prepare(
      'SELECT id FROM users WHERE email = ? AND id != ?'
    ).get(email.trim().toLowerCase(), userId);

    if (existing) {
      return res.status(409).json({ error: 'This email is already in use' });
    }
  }

  const validRoles = ['admin', 'agent'];
  if (role && !validRoles.includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const hashedPassword = password ? bcrypt.hashSync(password, 10) : null;

  prepare(
    `UPDATE users
     SET name     = COALESCE(?, name),
         email    = COALESCE(?, email),
         password = COALESCE(?, password),
         role     = COALESCE(?, role)
     WHERE id = ?`
  ).run(
    name || null,
    email ? email.trim().toLowerCase() : null,
    hashedPassword,
    role || null,
    userId
  );

  const updatedUser = prepare(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?'
  ).get(userId);

  res.json({ user: updatedUser });
}

function deleteUser(req, res) {
  const user = prepare('SELECT id, role FROM users WHERE id = ?').get(
    req.params.id
  );

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (user.role === 'admin') {
    return res.status(400).json({ error: 'Cannot delete an admin account' });
  }

  if (user.id === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }

  prepare('DELETE FROM users WHERE id = ?').run(req.params.id);

  res.json({ message: 'User deleted successfully' });
}

module.exports = { listUsers, createUser, updateMe, updateUser, deleteUser };

const bcrypt = require('bcryptjs');
const { prepare, exec, initDb } = require('./database');

async function daysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

function datetimeAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

async function seed() {
  await initDb();

  console.log('Clearing existing data...');
  exec('DELETE FROM field_updates');
  exec('DELETE FROM fields');
  exec('DELETE FROM users');

  const hashPassword = (password) => bcrypt.hashSync(password, 10);

  const insertUser = prepare(
    'INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, ?)'
  );

  const adminId = insertUser.run(
    'Sarah Coordinator',
    'admin@smartseason.farm',
    hashPassword('Admin1234!'),
    'admin',
    datetimeAgo(90)
  ).lastInsertRowid;

  const agent1Id = insertUser.run(
    'James Mwangi',
    'agent1@smartseason.farm',
    hashPassword('Agent1234!'),
    'agent',
    datetimeAgo(85)
  ).lastInsertRowid;

  const agent2Id = insertUser.run(
    'Grace Achieng',
    'agent2@smartseason.farm',
    hashPassword('Agent1234!'),
    'agent',
    datetimeAgo(85)
  ).lastInsertRowid;

  const today = new Date();
  function daysBefore(n) {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
  }

  const insertField = prepare(
    `INSERT INTO fields
       (name, crop_type, planting_date, stage, assigned_to, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  // Field 1: Active - maize, growing, updated 2 days ago
  const field1Id = insertField.run(
    'Kiambu North Plot', 'Maize', daysBefore(45), 'growing',
    agent1Id, adminId, datetimeAgo(45), datetimeAgo(2)
  ).lastInsertRowid;

  // Field 2: At Risk - beans, planted, last updated 10 days ago
  const field2Id = insertField.run(
    'Thika River Block', 'Beans', daysBefore(30), 'planted',
    agent1Id, adminId, datetimeAgo(30), datetimeAgo(10)
  ).lastInsertRowid;

  // Field 3: Active - wheat, ready, updated 1 day ago
  const field3Id = insertField.run(
    'Nakuru Highland Farm', 'Wheat', daysBefore(80), 'ready',
    agent2Id, adminId, datetimeAgo(80), datetimeAgo(1)
  ).lastInsertRowid;

  // Field 4: Completed - sunflower, harvested
  const field4Id = insertField.run(
    'Eldoret Plains East', 'Sunflower', daysBefore(120), 'harvested',
    agent2Id, adminId, datetimeAgo(120), datetimeAgo(5)
  ).lastInsertRowid;

  // Field 5: At Risk - sorghum planted 95 days ago, no harvest yet
  const field5Id = insertField.run(
    'Kisumu Lakeside Block', 'Sorghum', daysBefore(95), 'growing',
    agent1Id, adminId, datetimeAgo(95), datetimeAgo(3)
  ).lastInsertRowid;

  // Field 6: Active - tomatoes, growing, updated 3 days ago
  const field6Id = insertField.run(
    'Meru Central Plot', 'Tomatoes', daysBefore(25), 'growing',
    agent2Id, adminId, datetimeAgo(25), datetimeAgo(3)
  ).lastInsertRowid;

  const insertUpdate = prepare(
    'INSERT INTO field_updates (field_id, agent_id, stage, notes, created_at) VALUES (?, ?, ?, ?, ?)'
  );

  insertUpdate.run(field1Id, agent1Id, 'planted', 'Seeds planted in rows. Soil moisture is good.', datetimeAgo(45));
  insertUpdate.run(field1Id, agent1Id, 'growing', 'Seedlings emerged. Growth looks uniform. No pest signs.', datetimeAgo(20));
  insertUpdate.run(field1Id, agent1Id, 'growing', 'Crop at knee height. Applied top dressing fertilizer. Healthy leaf color.', datetimeAgo(2));

  insertUpdate.run(field2Id, agent1Id, 'planted', 'Beans planted. Awaiting germination.', datetimeAgo(30));
  insertUpdate.run(field2Id, agent1Id, 'planted', 'Germination at 70%. Some patchy areas. Will monitor.', datetimeAgo(10));

  insertUpdate.run(field3Id, agent2Id, 'planted', 'Wheat sown. Field prepared with basal fertilizer.', datetimeAgo(80));
  insertUpdate.run(field3Id, agent2Id, 'growing', 'Tillering stage. Crop looks healthy. Applied weed control.', datetimeAgo(40));
  insertUpdate.run(field3Id, agent2Id, 'ready', 'Grain filling complete. Ready for harvest within 2 weeks.', datetimeAgo(1));

  insertUpdate.run(field4Id, agent2Id, 'planted', 'Sunflower seeds sown at correct spacing.', datetimeAgo(120));
  insertUpdate.run(field4Id, agent2Id, 'growing', 'Plants at 60cm height. Healthy and flowering.', datetimeAgo(70));
  insertUpdate.run(field4Id, agent2Id, 'ready', 'Heads fully formed. Ready to harvest.', datetimeAgo(20));
  insertUpdate.run(field4Id, agent2Id, 'harvested', 'Harvest complete. Yield approximately 1.8 tonnes. Good quality seeds.', datetimeAgo(5));

  insertUpdate.run(field5Id, agent1Id, 'planted', 'Sorghum planted. Dry spell expected, will monitor closely.', datetimeAgo(95));
  insertUpdate.run(field5Id, agent1Id, 'growing', 'Growth delayed due to irregular rainfall. Monitoring closely.', datetimeAgo(3));

  insertUpdate.run(field6Id, agent2Id, 'planted', 'Tomato seedlings transplanted. Drip irrigation set up.', datetimeAgo(25));
  insertUpdate.run(field6Id, agent2Id, 'growing', 'Flowering started. Pest control applied. Looking healthy.', datetimeAgo(3));

  console.log('');
  console.log('Database seeded successfully.');
  console.log('');
  console.log('Demo credentials:');
  console.log('  Admin : admin@smartseason.farm  / Admin1234!');
  console.log('  Agent1: agent1@smartseason.farm / Agent1234!');
  console.log('  Agent2: agent2@smartseason.farm / Agent1234!');
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});

/**
 * Computes a field's status from its current data.
 *
 * Rules (evaluated in order):
 *   1. stage === 'harvested'           -> 'completed'
 *   2. No update in 7+ days            -> 'at-risk'
 *   3. Planted 90+ days without harvest-> 'at-risk'
 *   4. Otherwise                       -> 'active'
 *
 * Status is never stored; it is derived on every request.
 */
function computeStatus(field, latestUpdate) {
  if (field.stage === 'harvested') {
    return 'completed';
  }

  const now = new Date();
  const plantingDate = new Date(field.planting_date);
  const daysSincePlanting = Math.floor((now - plantingDate) / (1000 * 60 * 60 * 24));

  let daysSinceUpdate;

  if (latestUpdate && latestUpdate.created_at) {
    const lastUpdateDate = new Date(latestUpdate.created_at);
    daysSinceUpdate = Math.floor((now - lastUpdateDate) / (1000 * 60 * 60 * 24));
  } else {
    // No updates recorded; treat planting date as the last activity
    daysSinceUpdate = daysSincePlanting;
  }

  if (daysSinceUpdate > 7 || daysSincePlanting > 90) {
    return 'at-risk';
  }

  return 'active';
}

module.exports = { computeStatus };

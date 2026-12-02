function isAuthenticated(req, res, next) {
  if (req.session && req.session.userId) return next();
  return res.status(401).json({ error: 'Not authenticated' });
}
function isOwner(req, res, next) {
  if (req.session && req.session.role === 'owner') return next();
  return res.status(403).json({ error: 'Owner only' });
}
module.exports = { isAuthenticated, isOwner };

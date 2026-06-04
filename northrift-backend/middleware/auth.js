const jwt = require('jsonwebtoken');

function getBearerToken(req) {
  const header = req.headers.authorization || req.headers.Authorization;
  if (!header || typeof header !== 'string') return null;
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}

function requireAuth(req, res, next) {
  const token = getBearerToken(req);
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    if (!['admin', 'superadmin'].includes(req.user?.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    return next();
  });
}

function requireSuperAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    if (req.user?.role !== 'superadmin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    return next();
  });
}

module.exports = { requireAuth, requireAdmin, requireSuperAdmin };


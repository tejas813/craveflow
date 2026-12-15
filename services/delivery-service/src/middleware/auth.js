const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token is required' });
  }
  try {
    req.user = jwt.verify(authHeader.slice(7), JWT_SECRET);
    return next();
  } catch (_err) {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }
    return next();
  };
}

function verifyInternalOrAdmin(req, res, next) {
  const expected = process.env.INTERNAL_SERVICE_KEY || 'dev_internal_service_key';
  if (req.headers['x-internal-key'] === expected) {
    return next();
  }
  return authenticateToken(req, res, () => authorizeRoles('restaurant_admin', 'devops_admin')(req, res, next));
}

module.exports = { authenticateToken, authorizeRoles, verifyInternalOrAdmin };

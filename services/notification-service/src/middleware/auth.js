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

function verifyInternalOrToken(req, res, next) {
  const expected = process.env.INTERNAL_SERVICE_KEY || 'dev_internal_service_key';
  if (req.headers['x-internal-key'] === expected) {
    return next();
  }
  return authenticateToken(req, res, next);
}

module.exports = { authenticateToken, verifyInternalOrToken };

const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../logs');
const logFile = path.join(logDir, 'admin-audit.log');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logAdminAction = (action, req, entity, entityId) => {
  const entry = {
    timestamp: new Date().toISOString(),
    action,
    entity,
    entityId: entityId || null,
    user: req.user?._id || null,
    email: req.user?.email || null,
    ip: req.ip || req.socket?.remoteAddress || 'unknown'
  };

  fs.appendFileSync(logFile, `${JSON.stringify(entry)}\n`);
};

module.exports = { logAdminAction };

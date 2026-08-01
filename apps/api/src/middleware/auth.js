function requireRole(roles = []) {
  return (req, res, next) => {
    const role = req.header('x-role');

    if (!role) {
      return res.status(401).json({ message: 'Missing role header' });
    }

    if (roles.length > 0 && !roles.includes(role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    req.userRole = role;
    return next();
  };
}

module.exports = { requireRole };

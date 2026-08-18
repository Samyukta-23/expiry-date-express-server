const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
  let token;

  // Check Authorization header for Bearer token
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.jwtToken) {
    // Check cookie fallback
    token = req.cookies.jwtToken;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Token missing.'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey_expiry_manager_2026');
    
    // Attach decoded user info to request
    req.user = {
      _id: decoded.id || decoded._id,
      name: decoded.name,
      email: decoded.email
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Token verification failed.'
    });
  }
};

module.exports = {
  protect
};

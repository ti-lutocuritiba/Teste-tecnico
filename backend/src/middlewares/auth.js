const jwt = require("jsonwebtoken");
const { AuthenticationError } = require('../utils/errors');
const logger = require('../utils/logger');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    logger.warn('Token de autenticação ausente');
    return next(new AuthenticationError('Token de autenticação ausente'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    logger.warn('Erro ao validar token', { error: error.message, name: error.name });

    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Token expirado. Faça login novamente.'));
    }

    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Token inválido'));
    }

    return next(new AuthenticationError('Erro ao validar token'));
  }
};

module.exports = authMiddleware;
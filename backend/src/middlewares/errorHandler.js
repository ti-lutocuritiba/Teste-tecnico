const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

const errorHandler = (error, req, res, next) => {
  logger.error('Error Handler capturou erro', {
    error: error.message,
    stack: error.stack,
    path: req.path
  });

  if (error.isOperational) {
    return res.status(error.statusCode).json({
      error: error.message
    });
  }

  if (error.name === 'SequelizeValidationError') {
    const messages = error.errors.map(e => e.message);
    return res.status(400).json({
      error: 'Erro de validação',
      details: messages.join(', ')
    });
  }

  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Registro duplicado',
      details: error.errors[0].message
    });
  }

  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'Arquivo muito grande',
      details: 'Tamanho máximo: 5MB'
    });
  }

  if (error.code === 'INVALID_FILE_TYPE') {
    return res.status(400).json({
      error: 'Tipo de arquivo inválido',
      details: 'Apenas PDFs são aceitos'
    });
  }

  logger.error('Erro não esperado', {
    error: error.message,
    stack: error.stack
  });

  res.status(500).json({
    error: 'Erro interno do servidor',
    details: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
};

module.exports = errorHandler;
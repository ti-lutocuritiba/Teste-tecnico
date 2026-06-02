const { validate: isUuid } = require("uuid");
const { ValidationError } = require('../utils/errors');
const logger = require('../utils/logger');

function validateUuid(req, res, next) {
  const id = req.params.id;

  if (!isUuid(id)) {
    logger.warn('UUID inválido recebido', { id });
    return next(new ValidationError('O parâmetro "id" deve ser um UUID válido.'));
  }

  next();
}

module.exports = validateUuid;
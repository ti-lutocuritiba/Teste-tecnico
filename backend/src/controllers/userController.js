const User = require('../models/User');
const logger = require('../utils/logger');
const { NotFoundError } = require('../utils/errors');

exports.getMe = async (req, res, next) => {
  try {
    logger.info('Buscando dados do usuário', { userId: req.userId });

    const user = await User.findByPk(req.userId);

    if (!user) {
      logger.warn('Usuário não encontrado', { userId: req.userId });
      throw new NotFoundError('Usuário não encontrado');
    }

    logger.info('Dados do usuário retornados', { userId: user.id });

    res.json({ user });

  } catch (error) {
    logger.error('Erro ao buscar usuário', {
      error: error.message,
      userId: req.userId
    });
    next(error);
  }
};
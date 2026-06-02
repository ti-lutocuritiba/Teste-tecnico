const User = require('../models/User');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const { ValidationError, ConflictError, AuthenticationError } = require('../utils/errors');

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

exports.register = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            throw new ValidationError('Username, email e senha são obrigatórios');
        }

        logger.info('Tentativa de registro', { email });

        const existingUser = await User.findOne({ where: { email } });

        if (existingUser) {
            logger.warn('Tentativa de registro com email existente', { email });
            throw new ConflictError('E-mail já cadastrado');
        }

        const user = await User.create({ username, email, password });

        const token = generateToken(user);

        logger.info('Usuário registrado com sucesso', {
            userId: user.id,
            email: user.email
        });

        res.status(201).json({
            message: 'Usuário registrado com sucesso!',
            token,
            user
        });

    } catch (error) {
        logger.error('Erro ao registrar usuário', {
            error: error.message,
            email: req.body.email
        });
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            throw new ValidationError('Email e senha são obrigatórios');
        }

        logger.info('Tentativa de login', { email });

        const user = await User.scope('withPassword').findOne({ where: { email } });

        if (!user) {
            logger.warn('Login falhou: usuário não encontrado', { email });
            throw new AuthenticationError('Credenciais inválidas');
        }

        const isMatch = await user.validatePassword(password);

        if (!isMatch) {
            logger.warn('Login falhou: senha incorreta', { email });
            throw new AuthenticationError('Credenciais inválidas');
        }

        const token = generateToken(user);

        logger.info('Login realizado com sucesso', {
            userId: user.id,
            email: user.email
        });

        res.status(200).json({
            message: 'Login realizado com sucesso!',
            token,
            user: user.toJSON()
        });

    } catch (error) {
        logger.error('Erro ao fazer login', {
            error: error.message,
            email: req.body.email
        });
        next(error);
    }
};
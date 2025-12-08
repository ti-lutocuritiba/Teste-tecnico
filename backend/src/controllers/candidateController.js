const candidateRepository = require('../repositories/candidateRepository');
const { buildCandidateDataFromPdf } = require('../services/pdf/pdfPipeline');
const { getAddressByCep } = require('../services/viaCep/viaCepService');
const { deleteFile } = require('../services/files/fileService');
const logger = require('../utils/logger');
const {
    ValidationError,
    NotFoundError,
    ForbiddenError,
    ConflictError
} = require('../utils/errors');
const { sanitizeText, sanitizeName, sanitizeEmail, sanitizePhone } = require('../services/pdf/textSanitizer');
const { normalizeFileName } = require("../utils/fileName");

const isValidCep = (cep) => /^\d{8}$/.test(cep?.replace(/\D/g, ''));

exports.createCandidate = async (req, res, next) => {
    try {
        if (!req.file) {
            throw new ValidationError('Arquivo PDF obrigatório');
        }

        const { cep } = req.body;
        if (!cep) {
            deleteFile(req.file.path);
            throw new ValidationError('CEP é obrigatório');
        }

        if (!isValidCep(cep)) {
            deleteFile(req.file.path);
            throw new ValidationError('CEP inválido. Use formato: 12345678');
        }

        logger.info('Iniciando criação de candidato', {
            userId: req.userId,
            cep,
            fileName: req.file.originalname
        });

        let viaCepAddress = null;
        try {
            viaCepAddress = await getAddressByCep(cep);
            logger.info('Endereço encontrado via CEP', { cep, city: viaCepAddress.city });
        } catch (err) {
            logger.warn('ViaCEP indisponível', { cep, error: err.message });
        }

        let candidateData;
        try {
            const result = await buildCandidateDataFromPdf({
                filePath: req.file.path,
                fileOriginalName: req.file.originalname,
                userId: req.userId,
                body: req.body,
                viaCepAddress
            });

            candidateData = result.candidateData;

            candidateData.fileName = normalizeFileName(req.file.originalname, candidateData.name);
            candidateData.filePath = req.file.path;

            if (result.isScanned && (!req.body.name || !req.body.email)) {
                deleteFile(req.file.path);
                throw new ValidationError(
                    'PDF escaneado detectado. ' +
                    'Por favor, informe nome e email manualmente.'
                );
            }

            logger.info('PDF processado com sucesso', {
                name: candidateData.name,
                email: candidateData.email
            });

        } catch (err) {
            deleteFile(req.file.path);
            logger.error('Falha ao processar PDF', { error: err.message });
            throw new ValidationError(`Falha ao processar PDF: ${err.message}`);
        }

        if (!candidateData.name) {
            deleteFile(req.file.path);
            throw new ValidationError('Nome não encontrado no PDF. Informe manualmente.');
        }

        if (!candidateData.email) {
            deleteFile(req.file.path);
            throw new ValidationError('Email não encontrado no PDF. Informe manualmente.');
        }

        const existing = await candidateRepository.findByEmailAndUser(
            candidateData.email,
            req.userId
        );

        if (existing) {
            deleteFile(req.file.path);
            logger.warn('Tentativa de cadastro duplicado', {
                email: candidateData.email,
                userId: req.userId
            });
            throw new ConflictError('Já existe um candidato cadastrado com este e-mail');
        }

        const candidate = await candidateRepository.create(candidateData);

        logger.info('Candidato criado com sucesso', {
            candidateId: candidate.id,
            userId: req.userId
        });

        res.status(201).json({
            message: 'Candidato criado com sucesso!',
            candidate
        });

    } catch (error) {
        deleteFile(req.file?.path);
        logger.error('Erro ao criar candidato', {
            error: error.message,
            userId: req.userId
        });
        next(error);
    }
};

exports.getAllCandidates = async (req, res, next) => {
    try {
        logger.info('Listando candidatos', {
            filters: req.query,
            userId: req.userId
        });

        const result = await candidateRepository.findAll(req.query);

        logger.info('Candidatos listados', {
            total: result.total,
            page: result.page
        });

        res.json(result);

    } catch (error) {
        logger.error('Erro ao listar candidatos', { error: error.message });
        next(error);
    }
};

exports.getCandidateById = async (req, res, next) => {
    try {
        const { id } = req.params;

        logger.info('Buscando candidato', { candidateId: id });

        const candidate = await candidateRepository.findById(id);

        if (!candidate) {
            throw new NotFoundError('Candidato não encontrado');
        }

        res.json({ candidate });

    } catch (error) {
        logger.error('Erro ao buscar candidato', {
            error: error.message,
            candidateId: req.params.id
        });
        next(error);
    }
};

exports.updateCandidate = async (req, res, next) => {
    try {
        const { id } = req.params;

        logger.info('Atualizando candidato', {
            candidateId: id,
            userId: req.userId
        });

        const candidate = await candidateRepository.findById(id);

        if (!candidate) {
            throw new NotFoundError('Candidato não encontrado');
        }

        if (!candidateRepository.belongsToUser(candidate, req.userId)) {
            logger.warn('Tentativa de atualização não autorizada', {
                candidateId: id,
                userId: req.userId,
                ownerId: candidate.userId
            });
            throw new ForbiddenError('Você não pode atualizar candidatos de outro usuário');
        }

        const {
            name, email, phoneNumber, cep,
            street, neighborhood, city, state,
            complement, number
        } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (phoneNumber) updateData.phoneNumber = phoneNumber;
        if (cep) updateData.cep = cep;
        if (street) updateData.street = street;
        if (neighborhood) updateData.neighborhood = neighborhood;
        if (city) updateData.city = city;
        if (state) updateData.state = state;
        if (complement) updateData.complement = complement;
        if (number) updateData.number = number;

        await candidateRepository.update(candidate, updateData);
        await candidate.reload();

        logger.info('Candidato atualizado', {
            candidateId: id,
            updatedFields: Object.keys(updateData)
        });

        res.json({
            message: 'Candidato atualizado com sucesso',
            candidate
        });

    } catch (error) {
        logger.error('Erro ao atualizar candidato', {
            error: error.message,
            candidateId: req.params.id
        });
        next(error);
    }
};

exports.deleteCandidate = async (req, res, next) => {
    try {
        const { id } = req.params;

        logger.info('Deletando candidato', {
            candidateId: id,
            userId: req.userId
        });

        const candidate = await candidateRepository.findById(id);

        if (!candidate) {
            throw new NotFoundError('Candidato não encontrado');
        }

        if (!candidateRepository.belongsToUser(candidate, req.userId)) {
            logger.warn('Tentativa de deleção não autorizada', {
                candidateId: id,
                userId: req.userId
            });
            throw new ForbiddenError('Você não tem permissão para deletar este candidato');
        }

        deleteFile(candidate.filePath);

        await candidateRepository.delete(candidate);

        logger.info('Candidato deletado com sucesso', { candidateId: id });

        res.json({ message: 'Candidato deletado com sucesso' });

    } catch (error) {
        logger.error('Erro ao deletar candidato', {
            error: error.message,
            candidateId: req.params.id
        });
        next(error);
    }
};

exports.updateCandidateFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updateFromPdf = req.query.updateFromPdf === 'true';

        if (!req.file) {
            throw new ValidationError('Arquivo PDF obrigatório');
        }

        logger.info('Atualizando arquivo do candidato', {
            candidateId: id,
            updateFromPdf
        });

        const candidate = await candidateRepository.findById(id);

        if (!candidate) {
            deleteFile(req.file.path);
            throw new NotFoundError('Candidato não encontrado');
        }

        if (!candidateRepository.belongsToUser(candidate, req.userId)) {
            deleteFile(req.file.path);
            logger.warn('Tentativa de atualização não autorizada', {
                candidateId: id,
                userId: req.userId
            });
            throw new ForbiddenError('Você não tem permissão para alterar este candidato');
        }

        let pdfData;
        try {
            const result = await buildCandidateDataFromPdf({
                filePath: req.file.path,
                fileOriginalName: req.file.originalname,
                userId: candidate.userId,
                body: {},
                viaCepAddress: {}
            });

            pdfData = result.pdfData;

        } catch (err) {
            deleteFile(req.file.path);
            logger.error('Falha ao processar PDF', { error: err.message });
            throw new ValidationError(`Falha ao processar PDF: ${err.message}`);
        }

        const updateData = {
            filePath: req.file.path,
            resumeContent: sanitizeText(pdfData.text) || pdfData.text || ""
        };

        if (updateFromPdf) {
            if (pdfData.name) updateData.name = sanitizeName(pdfData.name);
            if (pdfData.email) updateData.email = sanitizeEmail(pdfData.email);
            if (pdfData.phone) updateData.phoneNumber = sanitizePhone(pdfData.phone);
        }

        updateData.fileName = normalizeFileName(
            req.file.originalname,
            updateData.name || candidate.name
        );

        deleteFile(candidate.filePath);

        await candidateRepository.update(candidate, updateData);
        await candidate.reload();

        logger.info('Arquivo atualizado com sucesso', {
            candidateId: id,
            updatedFromPdf: updateFromPdf
        });

        res.json({
            message: 'Arquivo atualizado com sucesso',
            updatedFields: Object.keys(updateData),
            updatedFromPdf: updateFromPdf,
            candidate
        });

    } catch (error) {
        deleteFile(req.file?.path);
        logger.error('Erro ao atualizar arquivo', {
            error: error.message,
            candidateId: req.params.id
        });
        next(error);
    }
};

exports.deleteCandidateFile = async (req, res, next) => {
    try {
        const { id } = req.params;

        logger.info('Removendo arquivo do candidato', { candidateId: id });

        const candidate = await candidateRepository.findById(id);

        if (!candidate) {
            throw new NotFoundError('Candidato não encontrado');
        }

        if (!candidateRepository.belongsToUser(candidate, req.userId)) {
            logger.warn('Tentativa de remoção não autorizada', {
                candidateId: id,
                userId: req.userId
            });
            throw new ForbiddenError('Você não tem permissão para alterar este candidato');
        }

        if (!candidate.filePath) {
            throw new ValidationError('Candidato não possui arquivo para remover');
        }

        deleteFile(candidate.filePath);

        logger.info('Arquivo removido com sucesso', { candidateId: id });

        res.json({
            message: 'Arquivo removido com sucesso',
            candidate
        });

    } catch (error) {
        logger.error('Erro ao remover arquivo', {
            error: error.message,
            candidateId: req.params.id
        });
        next(error);
    }
};
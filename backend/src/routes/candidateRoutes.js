const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidateController');
const authenticate = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const validateUuid = require('../middlewares/validateUuid');

router.get('/', authenticate, candidateController.getAllCandidates);
router.get('/:id', authenticate, validateUuid, candidateController.getCandidateById);
router.post('/', authenticate, upload.single('pdf'), candidateController.createCandidate);
router.put('/:id', authenticate, validateUuid, candidateController.updateCandidate);
router.delete('/:id', authenticate, validateUuid, candidateController.deleteCandidate);

router.put(
    '/:id/file',
    authenticate,
    upload.single('pdf'),
    candidateController.updateCandidateFile
);

router.delete(
    '/:id/file',
    authenticate,
    candidateController.deleteCandidateFile
);

module.exports = router;
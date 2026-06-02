const sequelize = require('../config/database');
const User = require('./User');
const Candidates = require('./Candidate');

User.associate({ Candidates });
Candidates.associate({ User });

module.exports = {
    sequelize,
    User,
    Candidates
};
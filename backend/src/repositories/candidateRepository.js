const Candidates = require('../models/Candidate');
const User = require('../models/User');
const { Op, literal } = require('sequelize');

class CandidateRepository {
  async create(candidateData) {
    return await Candidates.create(candidateData);
  }

  async findById(id, options = {}) {
    const defaultOptions = {
      include: [{
        model: User,
        as: 'user',
        attributes: ['username', 'email']
      }]
    };

    return await Candidates.findByPk(id, { ...defaultOptions, ...options });
  }

  async findByEmailAndUser(email, userId) {
    return await Candidates.findOne({
      where: { email, userId }
    });
  }

  async findAll({ name, email, search, page = 1, limit = 10 }) {
    const pageNumber = Number(page) || 1;
    const pageSize = Number(limit) || 10;
    const offset = (pageNumber - 1) * pageSize;

    const where = {};

    if (name) {
      where.name = { [Op.iLike]: `%${name}%` };
    }

    if (email) {
      where.email = { [Op.iLike]: `%${email}%` };
    }

    let attributes;
    let order = [['createdAt', 'DESC']];

    if (search && String(search).trim().length > 0) {
      const term = String(search).trim();
      const escapedSearch = term.replace(/'/g, "''");

      const tsvector = `
        setweight(to_tsvector('portuguese', coalesce("Candidates"."name", '')), 'A') ||
        setweight(to_tsvector('portuguese', coalesce("Candidates"."email", '')), 'B') ||
        setweight(to_tsvector('portuguese', coalesce("Candidates"."resumeContent", '')), 'C')
      `;

      const tsquery = `plainto_tsquery('portuguese', '${escapedSearch}')`;
      const rankExpr = `ts_rank_cd((${tsvector}), ${tsquery})`;

      const andConditions = where[Op.and] || [];
      andConditions.push(literal(`(${tsvector}) @@ ${tsquery}`));
      where[Op.and] = andConditions;

      attributes = {
        include: [
          [literal(rankExpr), 'rank'],
          [
            literal(`
              ts_headline(
                'portuguese',
                "Candidates"."resumeContent",
                ${tsquery},
                'StartSel=<mark>,StopSel=</mark>,MaxFragments=2,MaxWords=25,MinWords=5'
              )
            `),
            'resumeSnippet'
          ]
        ]
      };

      order = [
        [literal('"rank"'), 'DESC'],
        ['createdAt', 'DESC']
      ];
    }

    const { count, rows } = await Candidates.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order,
      attributes,
      include: [{
        model: User,
        as: 'user',
        attributes: ['username', 'email']
      }]
    });

    return {
      total: count,
      page: pageNumber,
      totalPages: Math.ceil(count / pageSize),
      perPage: pageSize,
      candidates: rows
    };
  }

  async update(candidate, updateData) {
    return await candidate.update(updateData);
  }

  async delete(candidate) {
    return await candidate.destroy();
  }

  belongsToUser(candidate, userId) {
    return candidate.userId === userId;
  }
}

module.exports = new CandidateRepository();
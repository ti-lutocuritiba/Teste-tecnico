'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'Candidates'
      ) THEN
        CREATE INDEX IF NOT EXISTS candidates_resumecontent_fts_idx
        ON "Candidates"
        USING GIN (to_tsvector('portuguese', COALESCE("resumeContent", '')));
      END IF;
    END $$;
  `);
  },

  async down(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      DROP INDEX IF EXISTS candidates_resumecontent_fts_idx;
    `);
  }
};
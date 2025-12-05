require('dotenv').config();

const common = {
  dialect: 'postgres',
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
  logging: false,
};

module.exports = {
  development: {
    ...common,
    url: process.env.DATABASE_URL,
    use_env_variable: 'DATABASE_URL',
  },
  test: {
    ...common,
    url: process.env.DATABASE_URL,
    use_env_variable: 'DATABASE_URL',
  },
  production: {
    ...common,
    url: process.env.DATABASE_URL,
    use_env_variable: 'DATABASE_URL',
  },
};
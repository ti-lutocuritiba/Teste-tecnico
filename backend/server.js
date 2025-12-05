require('dotenv').config();
const app = require('./app');
const sequelize = require('./src/config/database');
require('./src/models');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    console.log('Iniciando conexão com o banco...');
    await sequelize.authenticate();
    console.log('Conexão com o banco estabelecida.');
    
    console.log('Sincronizando tabelas...');
    await sequelize.sync({ alter: true });
    console.log('Banco conectado e tabelas sincronizadas');

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (err) {
    console.error('Erro ao iniciar:', err);
    process.exit(1);
  }
})();

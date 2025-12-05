const fs = require('fs');
const path = require('path');

const deleteFile = (filePath) => {
  if (!filePath) return;

  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.warn('Erro ao remover arquivo:', err.message);
    } else if (!err) {
      console.log('Arquivo removido:', filePath);
    }
  });
};

const fileExists = (filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch (error) {
    return false;
  }
};

const ensureDirectoryExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log('Diretório criado:', dirPath);
  }
};

const getFileSizeMB = (filePath) => {
  try {
    const stats = fs.statSync(filePath);
    return (stats.size / (1024 * 1024)).toFixed(2);
  } catch (error) {
    return 0;
  }
};

const isPDF = (file) => {
  return file && file.mimetype === 'application/pdf';
};

module.exports = {
  deleteFile,
  fileExists,
  ensureDirectoryExists,
  getFileSizeMB,
  isPDF
};
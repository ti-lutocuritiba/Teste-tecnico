const pdf = require('pdf-parse');
const fs = require('fs').promises;

async function extractTextFromPdf(input) {
  try {
    let buffer;

    if (Buffer.isBuffer(input)) {
      buffer = input;
    } else if (typeof input === 'string') {
      buffer = await fs.readFile(input);
    } else {
      throw new Error('Input inválido. Use Buffer ou caminho do arquivo.');
    }

    const data = await pdf(buffer);
    const text = data?.text || '';
    const cleanText = text.trim();

    if (!cleanText) {
      throw new Error(
        'PDF não contém texto extraível. ' +
        'Verifique se o arquivo não está corrompido ou escaneado.'
      );
    }

    if (cleanText.length < 50) {
      throw new Error(
        'PDF parece ser escaneado ou contém muito pouco texto. ' +
        'Por favor, envie um PDF com texto selecionável ou informe os dados manualmente.'
      );
    }

    return text;

  } catch (error) {
    console.error('Erro ao extrair texto do PDF:', error);
    throw error;
  }
}

module.exports = {
  extractTextFromPdf
};
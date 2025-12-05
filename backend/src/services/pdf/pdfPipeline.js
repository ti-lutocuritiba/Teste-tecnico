const { extractTextFromPdf } = require('./pdfExtractor');
const { parseDataFromText } = require('./pdfParser');
const { sanitizeText, sanitizeName, sanitizeEmail, sanitizePhone } = require('./textSanitizer');

async function buildCandidateDataFromPdf({
  filePath,
  fileOriginalName,
  userId,
  body = {},
  viaCepAddress = {}
}) {
  try {
    const rawText = await extractTextFromPdf(filePath);
    const cleanedText = sanitizeText(rawText);
    const parsedData = parseDataFromText(cleanedText);

    const sanitizedData = {
      name: parsedData.name ? sanitizeName(parsedData.name) : null,
      email: parsedData.email ? sanitizeEmail(parsedData.email) : null,
      phone: parsedData.phone ? sanitizePhone(parsedData.phone) : null,
      text: cleanedText
    };

    const candidateData = {
      userId,
      name: body.name || sanitizedData.name,
      email: body.email || sanitizedData.email,
      phoneNumber: body.phoneNumber || sanitizedData.phone,
      cep: body.cep?.replace(/\D/g, ''),
      street: body.street || viaCepAddress?.street,
      neighborhood: body.neighborhood || viaCepAddress?.neighborhood,
      city: body.city || viaCepAddress?.city,
      state: body.state || viaCepAddress?.state,
      complement: body.complement || viaCepAddress?.complement,
      number: body.number || null,
      fileName: fileOriginalName,
      filePath: filePath,
      resumeContent: sanitizedData.text || rawText || ""
    };

    return {
      candidateData,
      pdfData: sanitizedData
    };

  } catch (error) {
    console.error('Erro no pipeline de PDF:', error);
    throw error;
  }
}

module.exports = {
  buildCandidateDataFromPdf
};
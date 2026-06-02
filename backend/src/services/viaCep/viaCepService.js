const axios = require('axios');

async function getAddressByCep(cep) {
  try {
    const cleanCep = cep.replace(/\D/g, '');

    if (cleanCep.length !== 8) {
      throw new Error('CEP deve ter 8 dígitos');
    }

    const response = await axios.get(
      `https://viacep.com.br/ws/${cleanCep}/json/`,
      { timeout: 5000 }
    );

    const data = response.data;

    if (data.erro) {
      throw new Error('CEP não encontrado');
    }

    return {
      cep: data.cep,
      street: data.logradouro || null,
      neighborhood: data.bairro || null,
      city: data.localidade || null,
      state: data.uf || null,
      complement: data.complemento || null
    };

  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      throw new Error('Timeout ao consultar ViaCEP');
    }

    if (error.response?.status === 400) {
      throw new Error('CEP inválido');
    }

    throw new Error(`Erro ao buscar CEP: ${error.message}`);
  }
}

module.exports = { getAddressByCep };
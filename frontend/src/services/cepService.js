const viaCep = async (cep) => {
  const sanitized = String(cep).replace(/[^0-9]/g, '')
  if (!sanitized || sanitized.length !== 8) {
    throw new Error('CEP deve ter 8 dígitos')
  }
  
  const res = await fetch(`https://viacep.com.br/ws/${sanitized}/json/`)
  
  if (!res.ok) {
    throw new Error('Erro ao buscar CEP')
  }
  
  const data = await res.json()
  
  if (data.erro) {
    throw new Error('CEP não encontrado')
  }
  
  return data
}

export default { viaCep }

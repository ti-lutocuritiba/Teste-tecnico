export const required = (value) => (value ? undefined : 'Campo obrigatório')

export const isEmail = (value) => {
  if (!value) return undefined
  const re = /^\S+@\S+\.\S+$/
  return re.test(value) ? undefined : 'Email inválido'
}

export default { required, isEmail }

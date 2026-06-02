import api from "./api"

const getCandidates = async (params) => {
  const res = await api.get("/candidates", { params })
  return res.data
}

const getCandidate = async (id) => {
  const res = await api.get(`/candidates/${id}`)
  return res.data
}

const createCandidate = async (file, cep) => {
  const formData = new FormData()
  formData.append("pdf", file)
  formData.append("cep", cep.replace(/\D/g, ""))

  const res = await api.post("/candidates", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })

  return res.data
}

const updateCandidate = async (id, data) => {
  const res = await api.put(`/candidates/${id}`, data)
  return res.data
}

const deleteCandidate = async (id) => {
  const res = await api.delete(`/candidates/${id}`)
  return res.data
}

const updateCandidateFile = async (
  candidateId,
  file,
  updateFromPdf = false
) => {
  const formData = new FormData()
  formData.append("pdf", file)

  const res = await api.put(
    `/candidates/${candidateId}/file?updateFromPdf=${updateFromPdf}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  )

  return res.data
}

const deleteCandidateFile = async (candidateId) => {
  const res = await api.delete(`/candidates/${candidateId}/file`)
  return res.data
}

export default {
  getCandidates,
  getCandidate,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  updateCandidateFile,
  deleteCandidateFile,
}

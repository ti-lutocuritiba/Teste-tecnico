import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, ArrowLeft, Save, X, FileText, Upload, Trash2 } from "lucide-react"
import candidateService from "@/services/candidateService"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import useCep from "@/hooks/useCep"
import { cepMask } from "@/utils/masks"
import { toast } from "sonner"
import { Checkbox } from "@/components/ui/checkbox"

export default function CandidateEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: cepData, loading: cepLoading, lookup: lookupCep } = useCep()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [candidate, setCandidate] = useState(null)

  const [uploadingFile, setUploadingFile] = useState(false)
  const [deletingFile, setDeletingFile] = useState(false)
  const [updateFromPdf, setUpdateFromPdf] = useState(false)
  const [fileInputKey, setFileInputKey] = useState(0)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    cep: "",
    street: "",
    neighborhood: "",
    city: "",
    state: "",
    complement: "",
    number: "",
  })

  useEffect(() => {
    loadCandidate()
  }, [id])

  useEffect(() => {
    if (cepData && !cepData.erro) {
      setFormData(prev => ({
        ...prev,
        street: cepData.logradouro || prev.street,
        neighborhood: cepData.bairro || prev.neighborhood,
        city: cepData.localidade || prev.city,
        state: cepData.uf || prev.state,
        complement: cepData.complemento || prev.complement,
      }))
    }
  }, [cepData])

  const loadCandidate = async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await candidateService.getCandidate(id)
      const c = data.candidate

      setCandidate(c)

      setFormData({
        name: c.name || "",
        email: c.email || "",
        phoneNumber: c.phoneNumber || "",
        cep: c.cep || "",
        street: c.street || "",
        neighborhood: c.neighborhood || "",
        city: c.city || "",
        state: c.state || "",
        complement: c.complement || "",
        number: c.number || "",
      })

    } catch (err) {
      console.error("Erro ao carregar candidato:", err)
      const errorMessage = err.response?.data?.error ||
        err.response?.data?.message ||
        "Erro ao carregar candidato."
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleCepChange = (e) => {
    const value = e.target.value
    const masked = cepMask(value)
    setFormData({ ...formData, cep: masked })
  }

  const handleCepBlur = () => {
    const cleanCep = formData.cep.replace(/\D/g, '')
    if (cleanCep.length === 8) {
      lookupCep(cleanCep)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.type !== "application/pdf") {
      toast.error("Por favor, envie apenas arquivos PDF")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("O arquivo deve ter no máximo 5MB")
      return
    }

    setUploadingFile(true)
    setError(null)

    try {
      const data = await candidateService.updateCandidateFile(id, file, updateFromPdf)

      if (data?.candidate) {
        const c = data.candidate
        setCandidate(c)

        setFormData({
          name: c.name || "",
          email: c.email || "",
          phoneNumber: c.phoneNumber || "",
          cep: c.cep || "",
          street: c.street || "",
          neighborhood: c.neighborhood || "",
          city: c.city || "",
          state: c.state || "",
          complement: c.complement || "",
          number: c.number || "",
        })

      }

      toast.success(
        updateFromPdf
          ? "PDF atualizado e dados extraídos com sucesso!"
          : "PDF atualizado com sucesso!"
      )

      setFileInputKey(prev => prev + 1)
      setUpdateFromPdf(false)

    } catch (err) {
      console.error("Erro ao atualizar PDF:", err)
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Erro ao atualizar PDF."

      setError(msg)
      toast.error(msg)

    } finally {
      setUploadingFile(false)
    }
  }


  const handleDeleteFile = async () => {
    setDeletingFile(true)
    setError(null)

    try {
      await candidateService.deleteCandidateFile(id)

      setCandidate(prev => ({
        ...prev,
        fileName: null,
      }))

      toast.success("PDF excluído com sucesso!")

    } catch (err) {
      console.error("Erro ao excluir PDF:", err)

      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Erro ao excluir PDF."

      setError(msg)
      toast.error(msg)

    } finally {
      setDeletingFile(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      await candidateService.updateCandidate(id, formData)
      navigate(`/candidates/${id}`, {
        state: { message: "Candidato atualizado com sucesso!" }
      })
    } catch (err) {
      console.error("Erro ao atualizar candidato:", err)
      const errorMessage = err.response?.data?.error ||
        err.response?.data?.message ||
        "Erro ao atualizar candidato."
      setError(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!candidate) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Candidato não encontrado</p>
            <Button className="mt-4 cursor-pointer hover:scale-[1.02] transition-all duration-200" onClick={() => navigate("/candidates")}>
              Voltar para Lista
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-gradient-to-r from-background via-primary/5 to-background backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="hover:bg-muted/60 transition-colors cursor-pointer hover:scale-[1.02] transition-all duration-200"
              onClick={() => navigate("/candidates")}
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Voltar
            </Button>

            <h1 className="text-xl font-semibold tracking-tight">
              <span className="text-gradient">Editar Candidato</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onSubmit={handleSubmit}
              size="sm"
              className="hover:bg-primary/90 transition-colors shadow-primary cursor-pointer hover:scale-[1.02] transition-all duration-200"
            >
              <Save className="w-4 h-4 mr-1" />
              Salvar
            </Button>
          </div>

        </div>
      </header>

      <main className="container mx-auto px-6 py-10 space-y-8">
        <div className="max-w-4xl mx-auto">
          <ErrorMessage
            error={error}
            onDismiss={() => setError(null)}
            className="mb-6"
          />

          <form onSubmit={handleSubmit} className="space-y-6">
            <Card className="border-primary/10 hover:shadow-md hover:shadow-primary/30 transition-all border-2 border-primary/20 hover:border-primary/50 bg-gradient-to-br from-background to-primary/5">
              <CardHeader className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-primary/5">
                <CardTitle>Dados Pessoais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome *</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      disabled={saving}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={saving}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Telefone</Label>
                    <Input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      disabled={saving}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/10 hover:shadow-md hover:shadow-primary/30 transition-all border-2 border-primary/20 hover:border-primary/50 bg-gradient-to-br from-background to-primary/5">
              <CardHeader className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-primary/5">
                <CardTitle>Endereço</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor="cep">CEP</Label>
                    <Input
                      id="cep"
                      name="cep"
                      type="text"
                      placeholder="00000-000"
                      value={formData.cep}
                      onChange={handleCepChange}
                      onBlur={handleCepBlur}
                      maxLength={9}
                      disabled={saving || cepLoading}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="button"
                      onClick={() => {
                        const cleanCep = formData.cep.replace(/\D/g, '')
                        if (cleanCep.length === 8) {
                          lookupCep(cleanCep)
                        }
                      }}
                      disabled={cepLoading || saving || formData.cep.replace(/\D/g, '').length !== 8}
                    >
                      {cepLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Buscar"
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="street">Logradouro</Label>
                    <Input
                      id="street"
                      name="street"
                      type="text"
                      value={formData.street}
                      onChange={handleChange}
                      disabled={saving}
                      className={cepData && !cepData.erro ? "bg-primary/5" : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="neighborhood">Bairro</Label>
                    <Input
                      id="neighborhood"
                      name="neighborhood"
                      type="text"
                      value={formData.neighborhood}
                      onChange={handleChange}
                      disabled={saving}
                      className={cepData && !cepData.erro ? "bg-primary/5" : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade</Label>
                    <Input
                      id="city"
                      name="city"
                      type="text"
                      value={formData.city}
                      onChange={handleChange}
                      disabled={saving}
                      className={cepData && !cepData.erro ? "bg-primary/5" : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">Estado (UF)</Label>
                    <Input
                      id="state"
                      name="state"
                      type="text"
                      maxLength={2}
                      value={formData.state}
                      onChange={handleChange}
                      disabled={saving}
                      className={cepData && !cepData.erro ? "bg-primary/5" : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="number">Número</Label>
                    <Input
                      id="number"
                      name="number"
                      type="text"
                      value={formData.number}
                      onChange={handleChange}
                      disabled={saving}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="complement">Complemento</Label>
                    <Input
                      id="complement"
                      name="complement"
                      type="text"
                      value={formData.complement}
                      onChange={handleChange}
                      disabled={saving}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-primary/10">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Currículo PDF
                  </CardTitle>
                  <CardDescription>
                    Gerencie o PDF associado ao candidato.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">

                  {candidate.fileName ? (
                    <>
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="w-5 h-5 text-primary" />
                          <span className="font-medium">{candidate.fileName}</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="updateFromPdf"
                            checked={updateFromPdf}
                            onChange={(e) => setUpdateFromPdf(e.target.checked)}
                            disabled={uploadingFile}
                          />
                          <Label
                            htmlFor="updateFromPdf"
                            className="text-sm cursor-pointer"
                          >
                            Atualizar dados do candidato a partir do novo PDF
                          </Label>
                        </div>

                        <div className="flex gap-2">
                          <label className="flex-1 cursor-pointer">
                            <input
                              key={fileInputKey}
                              type="file"
                              accept=".pdf"
                              onChange={handleFileChange}
                              className="hidden"
                              disabled={uploadingFile}
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full md:w-auto cursor-pointer hover:scale-[1.02] transition-all duration-200"
                              disabled={uploadingFile}
                              asChild
                            >
                              <span>
                                {uploadingFile ? (
                                  <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Enviando...
                                  </>
                                ) : (
                                  <>
                                    <Upload className="w-4 h-4 mr-2" />
                                    Trocar PDF
                                  </>
                                )}
                              </span>
                            </Button>
                          </label>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleDeleteFile}
                            disabled={deletingFile}
                            className="text-destructive hover:text-destructive cursor-pointer hover:scale-[1.02] transition-all duration-200"
                          >
                            {deletingFile ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Nenhum PDF cadastrado.
                      </p>

                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handleFileChange}
                          className="hidden"
                          disabled={uploadingFile}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full md:w-auto cursor-pointer hover:scale-[1.02] transition-all duration-200"
                          disabled={uploadingFile}
                          asChild
                        >
                          <span>
                            {uploadingFile ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Enviando...
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4 mr-2" />
                                Enviar PDF
                              </>
                            )}
                          </span>
                        </Button>
                      </label>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                size="sm"
                onClick={() => navigate(`/candidates`)}
                disabled={saving}
                className="cursor-pointer hover:bg-primary/90 hover:scale-[1.02] transition-all duration-200"
              >
                <X className="w-4 h-4 mr-1" />
                Cancelar
              </Button>

              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="cursor-pointer hover:bg-primary/90 hover:scale-[1.02] transition-all duration-200"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-1" />
                    Salvar Alterações
                  </>
                )}
              </Button>

            </div>

          </form>
        </div>
      </main>
    </div>
  )
}


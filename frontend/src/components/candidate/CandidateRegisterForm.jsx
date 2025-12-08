"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Upload, FileText, MapPin, CheckCircle2 } from "lucide-react"
import candidateService from "@/services/candidateService"
import useCep from "@/hooks/useCep"
import { cepMask } from "@/utils/masks"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { toast } from "sonner"

export function CandidateRegisterForm() {
  const navigate = useNavigate()
  const { data: cepData, loading: cepLoading, error: cepError, lookup: lookupCep } = useCep()

  const [isLoading, setIsLoading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(null)
  const [error, setError] = useState(null)
  const [extractedData, setExtractedData] = useState(null)
  const [successData, setSuccessData] = useState(null);

  const [formData, setFormData] = useState({
    cep: "",
    street: "",
    neighborhood: "",
    city: "",
    state: "",
    complement: "",
    number: "",
  })

  useEffect(() => {
    if (cepData && !cepData.erro) {
      setFormData(prev => ({
        ...prev,
        street: cepData.logradouro || "",
        neighborhood: cepData.bairro || "",
        city: cepData.localidade || "",
        state: cepData.uf || "",
        complement: cepData.complemento || "",
      }))
      setError(null)
    } else if (cepData?.erro) {
      setError("CEP não encontrado. Verifique o CEP informado.")
    }
  }, [cepData])

  useEffect(() => {
    if (cepError) {
      setError("Erro ao buscar CEP. Tente novamente.")
    }
  }, [cepError])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.type !== "application/pdf") {
        setError("Por favor, envie apenas arquivos PDF")
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("O arquivo deve ter no máximo 5MB")
        return
      }
      setUploadedFile(file)
      setError(null)
      setExtractedData(null)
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!uploadedFile) {
      setError("Por favor, envie o currículo em PDF")
      return
    }

    const cleanCep = formData.cep.replace(/\D/g, '')
    if (cleanCep.length !== 8) {
      setError("Por favor, informe um CEP válido (8 dígitos)")
      return
    }

    setIsLoading(true)

    try {
      const response = await candidateService.createCandidate(uploadedFile, cleanCep)

      if (response.candidate) {
        setExtractedData({
          name: response.candidate.name,
          email: response.candidate.email,
          phoneNumber: response.candidate.phoneNumber,
        })

        toast.success("Candidato cadastrado com sucesso!");

        setSuccessData({
          id: response.candidate.id,
          name: response.candidate.name,
        });

      }
    } catch (error) {
      console.error("Erro ao cadastrar candidato:", error)
      const errorMessage = error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Erro ao cadastrar candidato. Por favor, tente novamente."
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  if (successData) {
    return (
      <Card className="border-green-200 bg-green-50 dark:bg-green-900/10">
        <CardHeader>
          <CardTitle className="text-green-800 dark:text-green-200">
            Sucesso!
          </CardTitle>
          <CardDescription>
            Candidato cadastrado com sucesso.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p className="text-sm">Nome: <strong>{successData.name}</strong></p>
          <p className="text-xs text-muted-foreground">
            ID: {successData.id}
          </p>
        </CardContent>

        <div className="flex justify-end gap-2 p-6 pt-0">
          <Button
            onClick={() => navigate(`/candidates/${successData.id}`)}
            className="cursor-pointer"
          >
            Ver perfil
          </Button>

          <Button
            onClick={() => window.location.reload()}
            className="cursor-pointer"
          >
            Cadastrar outro
          </Button>

          <Button
            onClick={() => navigate("/candidates")}
            className="cursor-pointer"
          >
            Voltar para lista
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ErrorMessage
        error={error}
        onDismiss={() => setError(null)}
        className="mb-4"
      />

      <Card className="border-primary/10">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Upload do Currículo
          </CardTitle>
          <CardDescription>
            Envie o currículo em PDF. Nome, e-mail e telefone serão extraídos automaticamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center hover:border-primary hover:bg-primary/5 transition-all duration-200">
              <input
                type="file"
                id="resume"
                name="resume"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
                disabled={isLoading}
              />
              <label htmlFor="resume" className="cursor-pointer">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                {uploadedFile ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-primary">{uploadedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(uploadedFile.size / 1024).toFixed(2)} KB
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        document.getElementById("resume").value = ""
                        setUploadedFile(null)
                        setExtractedData(null)
                      }}
                      disabled={isLoading}
                      className="cursor-pointer hover:scale-[1.02] transition-all duration-200"
                    >
                      Trocar Arquivo
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Clique para enviar ou arraste o arquivo</p>
                    <p className="text-xs text-muted-foreground">Apenas PDF (máximo 5MB)</p>
                  </div>
                )}
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {extractedData && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-900/10">
          <CardHeader>
            <CardTitle className="text-green-800 dark:text-green-200">
              Dados Extraídos do PDF
            </CardTitle>
            <CardDescription>
              Os seguintes dados foram extraídos automaticamente do currículo:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">Nome</Label>
                <p className="font-medium">{extractedData.name || "Não encontrado"}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">E-mail</Label>
                <p className="font-medium">{extractedData.email || "Não encontrado"}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Telefone</Label>
                <p className="font-medium">{extractedData.phoneNumber || "Não encontrado"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-primary/10">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Endereço
          </CardTitle>
          <CardDescription>
            Informe o CEP para preencher automaticamente o endereço
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="cep">CEP *</Label>
              <Input
                id="cep"
                name="cep"
                type="text"
                placeholder="00000-000"
                value={formData.cep}
                onChange={handleCepChange}
                onBlur={handleCepBlur}
                maxLength={9}
                required
                disabled={isLoading}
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
                disabled={cepLoading || isLoading || formData.cep.replace(/\D/g, '').length !== 8}
              >
                {cepLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Buscando...
                  </>
                ) : cepData && !cepData.erro ? (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Encontrado
                  </>
                ) : (
                  "Buscar"
                )}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="street">Logradouro *</Label>
              <Input
                id="street"
                name="street"
                type="text"
                placeholder="Rua, Avenida, etc."
                value={formData.street}
                onChange={handleChange}
                required
                disabled={isLoading || (cepData && !cepData.erro)}
                className={cepData && !cepData.erro ? "bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="neighborhood">Bairro *</Label>
              <Input
                id="neighborhood"
                name="neighborhood"
                type="text"
                placeholder="Bairro"
                value={formData.neighborhood}
                onChange={handleChange}
                required
                disabled={isLoading || (cepData && !cepData.erro)}
                className={cepData && !cepData.erro ? "bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="number">Número</Label>
              <Input
                id="number"
                name="number"
                type="text"
                placeholder="Número"
                value={formData.number}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="complement">Complemento</Label>
              <Input
                id="complement"
                name="complement"
                type="text"
                placeholder="Apto, Bloco, etc."
                value={formData.complement}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Cidade *</Label>
              <Input
                id="city"
                name="city"
                type="text"
                placeholder="Cidade"
                value={formData.city}
                onChange={handleChange}
                required
                disabled={isLoading || (cepData && !cepData.erro)}
                className={cepData && !cepData.erro ? "bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">Estado (UF) *</Label>
              <Input
                id="state"
                name="state"
                type="text"
                placeholder="PR"
                value={formData.state}
                onChange={handleChange}
                maxLength={2}
                required
                disabled={isLoading || (cepData && !cepData.erro)}
                className={cepData && !cepData.erro ? "bg-primary/5" : ""}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4 mt-6">
        <Button
          type="button"
          onClick={() => navigate("/candidates")}
          disabled={isLoading}
          className="cursor-pointer bg-primary text-primary-foreground border-none hover:bg-primary/90 transition-all duration-200 flex items-center justify-center"
        >
          Cancelar
        </Button>

        <Button
          type="submit"
          disabled={isLoading}
          className="cursor-pointer bg-primary text-primary-foreground border-none hover:bg-primary/90 transition-all duration-200 flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Cadastrando...
            </>
          ) : (
            "Cadastrar Candidato"
          )}
        </Button>
      </div>

    </form>
  )
}

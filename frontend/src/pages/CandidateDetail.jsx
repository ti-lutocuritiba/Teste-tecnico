"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, ArrowLeft, Edit, FileText, Trash2, Upload } from "lucide-react"
import candidateService from "@/services/candidateService"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { cepMask, phoneMask } from "@/utils/masks"

export default function CandidateDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [candidate, setCandidate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadCandidate()
  }, [id])

  const loadCandidate = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await candidateService.getCandidate(id)
      setCandidate(data.candidate)
    } catch (err) {
      console.error("Erro ao carregar candidato:", err)
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Erro ao carregar candidato."

      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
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
            <Button
              className="mt-4 cursor-pointer hover:scale-[1.02] transition-all duration-200"
              onClick={() => navigate("/candidates")}
            >
              Voltar para Lista
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const openPdf = async (candidate) => {
    try {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const fileName = candidate.filePath.split(/[\\/]/).pop();
      const fileUrl = `${backendUrl}/files/${encodeURIComponent(fileName)}`;

      const response = await fetch(fileUrl, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Erro ao carregar PDF');
      }

      const blob = await response.blob();

      const blobUrl = URL.createObjectURL(blob);

      window.open(blobUrl, '_blank');

      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);

    } catch (error) {
      console.error('Erro ao abrir PDF:', error);
      toast('Erro ao abrir PDF');
    }
  };

  return (
    <div className="min-h-screen bg-background">

      <header className="border-b bg-gradient-to-r from-background via-primary/5 to-background sticky top-0 z-10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">

              <Button
                variant="ghost"
                onClick={() => navigate("/candidates")}
                className="cursor-pointer hover:scale-[1.02] transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>

              <h1 className="text-2xl font-bold">
                <span className="text-gradient">Perfil do Candidato</span>
              </h1>
            </div>

            <Button
              onClick={() => navigate(`/candidates/${id}/edit`)}
              className="shadow-primary cursor-pointer hover:scale-[1.02] transition-all duration-200"
            >
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </Button>

          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">

        <ErrorMessage
          error={error}
          onDismiss={() => setError(null)}
          className="mb-6"
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">

            <Card className="border-primary/10">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle>Dados Pessoais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Info label="Nome" value={candidate.name} />
                <Info label="E-mail" value={candidate.email} />
                <Info label="Telefone" value={candidate.phoneNumber} mask={phoneMask} />
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-primary/10">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Currículo PDF
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">

                  {candidate.fileName ? (
                    <>
                      <div className="p-3 bg-muted rounded-md text-sm">
                        <span className="font-medium">{candidate.fileName}</span>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full cursor-pointer hover:scale-[1.02] transition-all duration-200"
                        onClick={() => { openPdf(candidate) }}>
                        <FileText className="w-4 h-4 mr-2" />
                        Visualizar PDF
                      </Button>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nenhum PDF anexado.</p>
                  )}
                </CardContent>
              </Card>
            </div>


            <Card className="border-primary/10">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle>Resumo Profissional</CardTitle>
              </CardHeader>

              <CardContent>
                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {candidate.resumeContent || "Sem resumo disponível."}
                </p>
              </CardContent>
            </Card>

            <Card className="border-primary/10">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle>Endereço</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Info label="CEP" value={candidate.cep} mask={cepMask} />
                <Info label="Logradouro" value={candidate.street} />

                <div className="grid grid-cols-2 gap-4">
                  <Info label="Bairro" value={candidate.neighborhood} />
                  <Info label="Cidade" value={candidate.city} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Info label="Estado" value={candidate.state} />
                  <Info label="Número" value={candidate.number} />
                </div>

                {candidate.complement && (
                  <Info label="Complemento" value={candidate.complement} />
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </main>
    </div>
  )
}

function Info({ label, value, mask }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <p className="font-medium">
        {value ? (mask ? mask(value) : value) : "Não informado"}
      </p>
    </div>
  )
}
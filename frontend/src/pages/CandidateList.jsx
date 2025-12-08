import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Plus, Search, ChevronLeft, ChevronRight, X, LogOut } from "lucide-react"
import candidateService from "@/services/candidateService"
import { CandidateCard } from "@/components/candidate/CandidateCard"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { toast } from "sonner"
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog"
import { logout } from "@/utils/auth"

export default function CandidateList() {
  const navigate = useNavigate()
  const location = useLocation()
  const successMessage = location.state?.message

  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    perPage: 10,
  })

  const [filters, setFilters] = useState({
    name: "",
    email: "",
    search: "",
  })

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage)

      navigate(location.pathname, { replace: true })
    }
  }, [successMessage])

  const loadCandidates = async (page = 1, customFilters = null) => {
    setLoading(true)
    setError(null)

    try {
      const activeFilters = customFilters !== null ? customFilters : filters

      const params = {
        page,
        limit: pagination.perPage,
        ...(activeFilters.name && { name: activeFilters.name }),
        ...(activeFilters.email && { email: activeFilters.email }),
        ...(activeFilters.search && { search: activeFilters.search }),
      }

      const data = await candidateService.getCandidates(params)

      setCandidates(data.candidates || [])
      setPagination({
        page: data.page || 1,
        totalPages: data.totalPages || 1,
        total: data.total || 0,
        perPage: data.perPage || 10,
      })
    } catch (err) {
      console.error("Erro ao carregar candidatos:", err)

      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Erro ao carregar candidatos."

      toast.error(msg)
      setError(msg)

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCandidates(1)
  }, [])

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const handleSearch = () => {
    loadCandidates(1)
  }

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      loadCandidates(newPage)
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const refreshList = () => {
    loadCandidates(pagination.page)
  }

  const handleDelete = (id) => {
    setSelectedId(id)
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    setIsDeleting(true)

    try {
      await candidateService.deleteCandidate(selectedId)
      toast.success("Candidato deletado com sucesso!")

      await refreshList()

    } catch (err) {
      console.error("Erro ao deletar candidato:", err)
      toast.error("Erro ao deletar candidato.")
    } finally {
      setIsDeleting(false)
      setConfirmOpen(false)
      setSelectedId(null)
    }
  }

  const hasActiveFilters = filters.name || filters.email || filters.search

  useEffect(() => {
    if (!loading && candidates.length === 0 && hasActiveFilters) {
      toast.info("Nenhum candidato encontrado para os filtros aplicados.")
    }
  }, [loading, candidates.length, hasActiveFilters])

  return (
    <div className="min-h-screen bg-background">

      <header className="border-b bg-background/80 backdrop-blur-lg sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">

            <div>
              <h1 className="text-gradient text-3xl font-bold">
                Candidatos
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Gerencie todos os candidatos cadastrados
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Button
                onClick={() => navigate("/candidate-register")}
                className="cursor-pointer hover:scale-105 transition-all duration-200 shadow-lg shadow-primary/20"
                size="lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Candidato
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="cursor-pointer hover:scale-[1.05] transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
              </Button>

            </div>

          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <ErrorMessage
          error={error}
          onDismiss={() => setError(null)}
          className="mb-6"
        />

        <Card className="mb-6 border-primary/20 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">

          <CardHeader className="relative bg-gradient-to-r from-primary/10 via-purple-500/10 to-primary/10">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Search className="w-5 h-5 text-primary" />
              Filtros e Busca
            </CardTitle>
            <CardDescription className="text-base">
              Encontre candidatos por nome, e-mail ou busque no conteúdo do currículo
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6 relative">

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Nome</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Nome do candidato"
                  value={filters.name}
                  onChange={handleFilterChange}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="transition-all duration-200 focus:scale-[1.02]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">E-mail</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="email@exemplo.com"
                  value={filters.email}
                  onChange={handleFilterChange}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="transition-all duration-200 focus:scale-[1.02]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="search" className="text-sm font-medium">Busca no Currículo</Label>
                <Input
                  id="search"
                  name="search"
                  type="text"
                  placeholder="Buscar no conteúdo do CV..."
                  value={filters.search}
                  onChange={handleFilterChange}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="transition-all duration-200 focus:scale-[1.02]"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSearch}
                disabled={loading}
                className="cursor-pointer hover:scale-105 transition-all duration-200 shadow-lg shadow-primary/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Buscar
                  </>
                )}
              </Button>

              {hasActiveFilters && (
                <Button
                  variant="outline"
                  onClick={() => {
                    const emptyFilters = { name: "", email: "", search: "" }
                    setFilters(emptyFilters)
                    loadCandidates(1, emptyFilters)
                    toast.info("Filtros removidos")
                  }}
                  className="cursor-pointer hover:bg-destructive/10 hover:border-destructive hover:text-destructive transition-all duration-200"
                >
                  <X className="w-4 h-4 mr-2" />
                  Limpar Filtros
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {loading && candidates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Carregando candidatos...</p>
          </div>

        ) : candidates.length === 0 ? (
          <Card className="shadow-xl border-dashed border-2 border-primary/30 bg-transparent">
            <CardContent className="py-16 text-center bg-transparent">
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Search className="h-8 w-8 text-primary" />
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-2">
                    {hasActiveFilters
                      ? "Nenhum candidato encontrado"
                      : "Nenhum candidato cadastrado"}
                  </h3>

                  <p className="text-muted-foreground max-w-md">
                    {hasActiveFilters
                      ? "Tente ajustar os filtros ou fazer uma nova busca."
                      : "Comece cadastrando seu primeiro candidato no sistema."}
                  </p>
                </div>

                {!hasActiveFilters && (
                  <Button
                    className="mt-4 cursor-pointer hover:scale-105 transition-all duration-200 shadow-lg shadow-primary/20"
                    size="lg"
                    onClick={() => navigate("/candidate-register")}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Cadastrar Primeiro Candidato
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                <p className="text-sm font-medium text-muted-foreground">
                  Mostrando <span className="text-foreground font-semibold">{candidates.length}</span> de{" "}
                  <span className="text-foreground font-semibold">{pagination.total}</span> candidato(s)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  onView={() => navigate(`/candidates/${candidate.id}`)}
                  onEdit={() => navigate(`/candidates/${candidate.id}/edit`)}
                  onDelete={() => handleDelete(candidate.id)}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-8">

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1 || loading}
                  className="cursor-pointer hover:bg-primary/10 hover:border-primary hover:text-primary transition-all duration-200 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Anterior
                </Button>

                <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-lg border border-primary/20">
                  <span className="text-sm font-medium">
                    Página <span className="text-primary font-bold">{pagination.page}</span> de{" "}
                    <span className="font-bold">{pagination.totalPages}</span>
                  </span>
                </div>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages || loading}
                  className="cursor-pointer hover:bg-primary/10 hover:border-primary hover:text-primary transition-all duration-200 disabled:cursor-not-allowed"
                >
                  Próxima
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </>
        )}

        <ConfirmDeleteDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          onConfirm={confirmDelete}
          loading={isDeleting}
        />
      </main>
    </div>
  )
}
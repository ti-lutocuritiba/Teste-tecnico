import { CandidateRegisterForm } from "@/components/candidate/CandidateRegisterForm"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button" 

export default function CandidateRegisterPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-gradient-to-r from-background via-primary/5 to-background sticky top-0 z-10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" asChild>
            <Link to="/candidates" className="flex items-center gap-2 cursor-pointer hover:scale-[1.02] transition-all duration-200">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Link>
          </Button>
          <h1 className="text-xl font-semibold">
            <span className="text-gradient">Cadastro de Candidato</span>
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold mb-2">
              <span className="text-gradient">Register Candidate Profile</span>
            </h2>
            <p className="text-muted-foreground">Upload resume and complete candidate information for registration</p>
          </div>

          <CandidateRegisterForm />
        </div>
      </main>
    </div>
  )
}
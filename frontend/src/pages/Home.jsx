import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
      
      <div className="absolute -top-40 -right-40 h-[40rem] w-[40rem] rounded-full bg-primary/30 blur-[120px] animate-pulse" />
      <div className="absolute -bottom-40 -left-40 h-[40rem] w-[40rem] rounded-full bg-purple-500/20 blur-[120px] animate-pulse delay-1000" />

      <div className="relative space-y-10 text-center max-w-3xl">
        
        <h1 className="text-6xl font-bold tracking-tight">
          Centralize a gestão de 
          <span className="text-gradient"> candidatos </span>
        </h1>

        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Uma plataforma rápida e intuitiva para cadastrar currículos e organizar informações de candidatos em um só lugar.
        </p>

        <Button asChild size="lg" className="gap-2">
          <Link to="/register">
            Começar agora
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>

      </div>

    </div>
  )
}
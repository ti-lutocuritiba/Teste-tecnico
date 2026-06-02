import { RegisterForm } from "@/components/common/RegisterForm"
import { Link } from "react-router-dom"

export default function RegisterPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative">

      <div className="hidden lg:flex gradient-secondary items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10"></div>
        <div className="max-w-md space-y-4 text-center relative z-10">
          <h2 className="text-4xl font-bold text-balance">
            <span className="text-gradient">Gerencie Currículos</span>
          </h2>
          <p className="text-lg text-muted-foreground text-balance">
            Cadastre currículos, atualize perfis e mantenha o acompanhamento dos candidatos organizado e acessível.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight">
              <span className="text-gradient">Crie sua conta</span>
            </h1>
            <p className="text-muted-foreground">Comece com seu perfil de candidato hoje</p>
          </div>

          <RegisterForm />

          <p className="text-center text-sm text-muted-foreground">
            Já tem uma conta?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Faça login aqui
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

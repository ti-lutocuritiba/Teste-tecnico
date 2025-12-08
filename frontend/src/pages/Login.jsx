import { LoginForm } from "@/components/common/LoginForm"
import { Link, useLocation } from "react-router-dom"

export default function LoginPage() {
  const location = useLocation()
  const successMessage = location.state?.message

  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative">
      
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight">Bem-vindo de volta</h1>
            <p className="text-muted-foreground">Faça login para acessar o portal de candidatos</p>
          </div>

          {successMessage && (
            <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 text-sm p-3 rounded-md border border-green-200 dark:border-green-800">
              {successMessage}
            </div>
          )}

          <LoginForm />

          <p className="text-center text-sm text-muted-foreground">
            Não tem uma conta?{" "}
            <Link to="/register" className="font-medium text-primary hover:underline">
              Registre-se aqui
            </Link>
          </p>
        </div>
      </div>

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
    </div>
  )
}

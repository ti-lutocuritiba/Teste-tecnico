"use client"

import { useReducer, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Loader2, AlertCircle } from "lucide-react"
import useAuth from "@/hooks/useAuth"
import { toast } from "sonner"

const initialState = {
  isLoading: false,
  errors: {
    email: "",
    password: "",
    general: ""
  },
  formData: {
    email: "",
    password: "",
  }
}

function formReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_ERRORS':
      return { ...state, errors: action.payload, isLoading: false }
    case 'CLEAR_ERRORS':
      return { ...state, errors: { email: "", password: "", general: "" } }
    case 'SET_FORM_DATA':
      return { ...state, formData: action.payload }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

export function LoginForm() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [state, dispatch] = useReducer(formReducer, initialState)

  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isMounted.current) return

    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'CLEAR_ERRORS' })

    if (!state.formData.email.trim()) {
      dispatch({ type: 'SET_ERRORS', payload: { email: "E-mail é obrigatório", password: "", general: "" } })
      return
    }
    if (!state.formData.password.trim()) {
      dispatch({ type: 'SET_ERRORS', payload: { email: "", password: "Senha é obrigatória", general: "" } })
      return
    }

    try {
      await login(state.formData)

      if (isMounted.current) {
        navigate("/candidates")
      }
    } catch (error) {
      console.error("[LoginForm] Login failed:", error)
      if (isMounted.current) {
        const errorObj = {
          email: "Verifique suas credenciais",
          password: "Verifique suas credenciais",
          general: "E-mail ou senha incorretos. Verifique suas credenciais e tente novamente."
        }

        dispatch({ type: 'SET_ERRORS', payload: errorObj })
      }
    }
  }

  const handleGoogleLogin = () => {
    toast("Funcionalidade de login com Google não implementada neste teste.")
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    dispatch({
      type: 'SET_FORM_DATA',
      payload: { ...state.formData, [name]: value }
    })

    if (state.errors[name] || state.errors.general) {
      dispatch({ type: 'CLEAR_ERRORS' })
    }
  }

  return (
    <div className="space-y-6">
      <Button
        variant="outline"
        className="w-full bg-transparent hover:bg-accent cursor-pointer transition-colors"
        onClick={handleGoogleLogin}
        type="button"
      >
        <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Continue with Google
      </Button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
        </div>
      </div>

      {state.errors.general && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 flex items-start gap-2 animate-in fade-in-0 slide-in-from-top-2 duration-300">
          <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-sm text-destructive">{state.errors.general}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="seu@email.com"
            value={state.formData.email}
            onChange={handleChange}
            required
            disabled={state.isLoading}
            className={state.errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
            aria-invalid={state.errors.email ? "true" : "false"}
            aria-describedby={state.errors.email ? "email-error" : undefined}
            autoComplete="email"
          />
          {state.errors.email && (
            <p id="email-error" className="text-sm text-destructive flex items-center gap-1 animate-in fade-in-0 slide-in-from-top-1 duration-200">
              <AlertCircle className="h-3 w-3" />
              {state.errors.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Senha</Label>
            <button
              type="button"
              className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              onClick={() => {
                toast("Funcionalidade de recuperação de senha não implementada neste teste.")
              }}
            >
              Esqueceu a senha?
            </button>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Sua senha"
            value={state.formData.password}
            onChange={handleChange}
            required
            disabled={state.isLoading}
            className={state.errors.password ? "border-destructive focus-visible:ring-destructive" : ""}
            aria-invalid={state.errors.password ? "true" : "false"}
            aria-describedby={state.errors.password ? "password-error" : undefined}
            autoComplete="current-password"
          />
          {state.errors.password && (
            <p id="password-error" className="text-sm text-destructive flex items-center gap-1 animate-in fade-in-0 slide-in-from-top-1 duration-200">
              <AlertCircle className="h-3 w-3" />
              {state.errors.password}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full cursor-pointer" disabled={state.isLoading}>
          {state.isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Entrando...
            </>
          ) : (
            "Entrar"
          )}
        </Button>
      </form>
    </div>
  )
}
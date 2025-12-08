import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "@/services/authService";
import api from "@/services/api";
import { toast } from "sonner";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      try {
        const data = await authService.getProfile();
        setUser(data);
      } catch (err) {
        console.warn("[AuthContext] Token inválido. Limpando sessão.", err);

        setUser(null);
        setToken(null);
        localStorage.removeItem("token");
        delete api.defaults.headers.common["Authorization"];

        toast.error("Sessão expirada. Faça login novamente.");
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [token]);

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,

      (error) => {
        if (error?.response?.status === 401) {
          console.warn("[AuthContext] Interceptado 401. Limpando sessão.");

          setUser(null);
          setToken(null);
          localStorage.removeItem("token");
          delete api.defaults.headers.common["Authorization"];

          toast.error("Sessão expirada. Faça login novamente.");
          navigate("/login", { replace: true });
        }

        return Promise.reject(error);
      }
    );

    return () => api.interceptors.response.eject(interceptor);
  }, []);

  const login = useCallback(async (credentials) => {
    setAuthLoading(true);

    try {
      const data = await authService.login(credentials);

      if (!data?.token) {
        throw new Error("Token não retornado pelo servidor.");
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);

      api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

      if (data.user) {
        setUser(data.user);
      }

      toast.success("Login realizado com sucesso.");
      navigate("/candidates");

      return data;

    } catch (error) {
      console.error("[AuthContext] Erro de login:", error);
      throw error;

    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];

    toast.success("Você saiu da sua conta.");
    navigate("/login", { replace: true });
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      authLoading,
      login,
      logout,
      isAuthenticated: !!user,
    }),
    [user, token, loading, authLoading, login, logout]
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
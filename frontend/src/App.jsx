import { Routes, Route } from "react-router-dom"
import { AuthProvider } from "./contexts/AuthContext"
import { ProtectedRoute } from "./components/common/ProtectedRoute"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import CandidateRegister from "./pages/CandidateRegister"
import CandidateList from "./pages/CandidateList"
import CandidateDetail from "./pages/CandidateDetail"
import CandidateEdit from "./pages/CandidateEdit"
import { Toaster } from "sonner"

function App() {
  return (
      <AuthProvider>
        <Toaster richColors position="top-right" closeButton />
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/candidate-register"
          element={
            <ProtectedRoute>
              <CandidateRegister />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidates"
          element={
            <ProtectedRoute>
              <CandidateList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidates/:id"
          element={
            <ProtectedRoute>
              <CandidateDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidates/:id/edit"
          element={
            <ProtectedRoute>
              <CandidateEdit />
            </ProtectedRoute>
          }
        />
      </Routes>
      </AuthProvider>
  )
}

export default App

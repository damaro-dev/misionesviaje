import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Terminos from './pages/Terminos'
import Viajes from './pages/Viajes'
import Publicar from './pages/Publicar'
import MisViajes from './pages/MisViajes'
import Chat from './pages/Chat'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Registro />} />
              <Route path="/terminos" element={<Terminos />} />
              <Route path="/viajes" element={<Viajes />} />
              <Route
                path="/publicar"
                element={
                  <ProtectedRoute>
                    <Publicar />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mis-viajes"
                element={
                  <ProtectedRoute>
                    <MisViajes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat/:reservaId"
                element={
                  <ProtectedRoute>
                    <Chat />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

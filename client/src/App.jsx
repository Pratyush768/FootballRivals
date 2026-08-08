import { Routes, Route } from 'react-router-dom'
import { AuthProvider }  from './context/AuthContext'
import { DraftProvider } from './context/DraftContext'
import { ThemeProvider } from './context/ThemeContext'
import Navbar            from './components/layout/Navbar'
import Footer            from './components/layout/Footer'
import ProtectedRoute    from './components/auth/ProtectedRoute'
import Home              from './pages/Home'
import Login             from './pages/Login'
import Register          from './pages/Register'
import Draft             from './pages/Draft'
import Simulate          from './pages/Simulate'
import Tournament        from './pages/Tournament'
import Profile           from './pages/Profile'
import PvP               from './pages/PvP'
import NotFound          from './pages/NotFound'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DraftProvider>
          <Navbar />
          <main>
            <Routes>
              {/* Public */}
              <Route path="/"         element={<Home />} />
              <Route path="/login"    element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Open to everyone — no account needed */}
              <Route path="/draft"      element={<Draft />} />
              <Route path="/simulate"   element={<Simulate />} />
              <Route path="/tournament" element={<Tournament />} />
              <Route path="/pvp"        element={<PvP />} />

              {/* Profile is the only page that requires login */}
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<Profile />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </DraftProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

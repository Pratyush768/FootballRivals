import { Routes, Route } from 'react-router-dom'
import { DraftProvider } from './context/DraftContext'
import { ThemeProvider } from './context/ThemeContext'
import Navbar            from './components/layout/Navbar'
import Footer            from './components/layout/Footer'
import Home              from './pages/Home'
import Draft             from './pages/Draft'
import Simulate          from './pages/Simulate'
import Tournament        from './pages/Tournament'
import PvP               from './pages/PvP'
import NotFound          from './pages/NotFound'

export default function App() {
  return (
    <ThemeProvider>
      <DraftProvider>
        <Navbar />
        <main>
          <Routes>
            <Route path="/"         element={<Home />} />
            <Route path="/draft"      element={<Draft />} />
            <Route path="/simulate"   element={<Simulate />} />
            <Route path="/tournament" element={<Tournament />} />
            <Route path="/pvp"        element={<PvP />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </DraftProvider>
    </ThemeProvider>
  )
}

import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CinematicIntro from './components/CinematicIntro'
import { shouldShowIntro } from './utils/introSession'
import Projects from './pages/Projects'
import Certifications from './pages/Certifications'
import Contact from './pages/Contact'

import Home from './pages/Home'
import About from './pages/About'
import Experience from './pages/Experiance'
import Skills from './pages/Skills'

function App() {
  const [count, setCount] = useState(0)
  const [showIntro, setShowIntro] = useState(() => shouldShowIntro())

  return (
    <>
      {showIntro && <CinematicIntro onComplete={() => setShowIntro(false)} />}
      <Navbar />
      <Home />
      <About />
      <Experience />
      
      <Skills />
      <Projects />
      <Certifications />
      <Contact />
      <Footer />
    </>
  )
}

export default App

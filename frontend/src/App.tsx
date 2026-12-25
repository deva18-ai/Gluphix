import { useState } from 'react'
import Navbar from './components/Navbar'
import AboutPage from './pages/AboutPage'
import EffectsPage from './pages/EffectsPage'
import HomePage from './pages/HomePage'
import ImageConverterPage from './pages/ImageConverterPage'
import VideoConverterPage from './pages/VideoConverterPage'

export type Page = 'home' | 'image' | 'video' | 'effects' | 'about'

export default function App() {
  const [page, setPage] = useState<Page>('home')

  const navigate = (p: Page) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Navbar current={page} onNavigate={navigate} />
      <main>
        {page === 'home'    && <HomePage    onNavigate={navigate} />}
        {page === 'image'   && <ImageConverterPage />}
        {page === 'video'   && <VideoConverterPage />}
        {page === 'effects' && <EffectsPage onNavigate={navigate} />}
        {page === 'about'   && <AboutPage />}
      </main>
    </>
  )
}

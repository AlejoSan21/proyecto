import Hero from '@/components/landing/Hero'
import Features from '@/components/landing/Features'
import Contact from '@/components/landing/Contact'
import Footer from '@/components/landing/Footer'
import { Store } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  return (
    <main>
      <header style={{ 
        position: 'sticky', top: 0, zIndex: 100, 
        backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border)'
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 700, color: 'var(--secondary)' }}>
            <Store className="text-primary" />
            <span>MiBarrio</span>
          </div>
          <nav className="landing-nav" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <a href="#features" style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Características</a>
            <a href="#contact" style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Contacto</a>
            <Link href="/login" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>
              Iniciar Sesión
            </Link>
          </nav>
        </div>
      </header>

      <Hero />
      <Features />
      <Contact />
      <Footer />
    </main>
  )
}

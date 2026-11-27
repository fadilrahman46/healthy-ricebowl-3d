import { useEffect, useState } from 'react'
import { CartProvider, useCart } from './state/cart'
import { CartDrawer, StickyOrder, Toast } from './components/Cart'
import { BagIcon } from './components/Icons'
import { Hero, Perks } from './sections/Hero'
import { Menu } from './sections/Menu'
import { Contact, Testimonials, Unboxing } from './sections/More'

function Nav() {
  const { count, setOpen } = useCart()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container nav-inner">
        <a href="#home" className="brand">
          <img src="./img/logo.webp" alt="" width={40} height={40} />
          <span>
            Healthy Ricebowl
            <small>Madiun</small>
          </span>
        </a>
        <nav className="nav-links">
          <a href="#menu">Menu</a>
          <a href="#hampers">Hampers</a>
          <a href="#testimoni">Testimoni</a>
          <a href="#kontak">Kontak</a>
        </nav>
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Keranjang, ${count} item`}>
          <BagIcon />
          {count > 0 && <b className="badge">{count}</b>}
        </button>
      </div>
    </header>
  )
}

/** Fade-up reveal for elements with .reveal */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export default function App() {
  useReveal()
  return (
    <CartProvider>
      <Nav />
      <main>
        <Hero />
        <Perks />
        <Menu />
        <Unboxing />
        <Testimonials />
        <Contact />
      </main>
      <StickyOrder />
      <CartDrawer />
      <Toast />
    </CartProvider>
  )
}

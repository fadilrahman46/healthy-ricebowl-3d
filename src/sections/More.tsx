import { lazy, useState } from 'react'
import { Lazy3D } from '../components/Lazy3D'
import { DragIcon, IgIcon, WaIcon } from '../components/Icons'
import { track, useCart } from '../state/cart'
import { INSTAGRAM, PRODUCTS, WHATSAPP_DISPLAY, formatK } from '../data/catalog'
import { TESTIMONIALS } from '../data/testimonials'
import type { BoxSize } from '../three/SnackBox'
import { waGeneral } from './Hero'

const UnboxScene = lazy(() => import('../three/UnboxScene'))
const WallScene = lazy(() => import('../three/WallScene'))

const box = PRODUCTS.find((p) => p.id === 'kimbab-dimsum')!

export function Unboxing() {
  const { add, setOpen } = useCart()
  const [size, setSize] = useState<BoxSize>('m')
  const [open, setOpenBox] = useState(false)
  const variant = box.variants.find((v) => v.id === size)!

  return (
    <section id="hampers" className="section unbox">
      <div className="container unbox-grid">
        <div className="unbox-copy reveal">
          <span className="eyebrow eyebrow-light">Virtual Hamper Unboxing</span>
          <h2>Buka kotaknya. Rasakan kejutannya.</h2>
          <p>
            Snack Box <b>Kimbab Dimsum Oriental</b> — kimbab ayam oriental, dimsum lembut & saus mentai, ditata cantik di atas selada segar.
            Favorit untuk arisan, rapat kantor, ulang tahun, sampai hampers lebaran.
          </p>

          <div className="size-picker" role="radiogroup" aria-label="Ukuran box">
            {box.variants.map((v) => (
              <button
                key={v.id}
                role="radio"
                aria-checked={size === v.id}
                className={size === v.id ? 'is-on' : ''}
                onClick={() => setSize(v.id as BoxSize)}
              >
                <strong>{v.label}</strong>
                <span>{formatK(v.price)}</span>
              </button>
            ))}
          </div>
          <p className="unbox-note">📦 {variant.note}</p>

          <div className="unbox-ctas">
            <button className="btn btn-light" onClick={() => setOpenBox(!open)}>
              {open ? '🔒 Tutup Box' : '🎁 Buka Box'}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                add(box.id, size)
                setOpen(true)
              }}
            >
              Pesan {variant.label} · {formatK(variant.price)}
            </button>
          </div>
          <p className="unbox-small">Pesan banyak untuk acara? Chat kami untuk harga hampers & jadwal antar.</p>
        </div>

        <div className="unbox-stage">
          <Lazy3D
            className="unbox-canvas"
            fallback={<img className="fallback-img" src="./img/snackbox.webp" alt="Snack box Kimbab Dimsum Oriental" />}
            render={(active) => <UnboxScene active={active} size={size} open={open} />}
          />
          {!open && (
            <button className="unbox-tap" onClick={() => setOpenBox(true)}>
              Tap untuk membuka 🎁
            </button>
          )}
          <div className="viewer-hint light">
            <DragIcon /> Putar box
          </div>
        </div>
      </div>
    </section>
  )
}

export function Testimonials() {
  return (
    <section id="testimoni" className="section wall">
      <div className="container">
        <header className="section-head center reveal">
          <span className="eyebrow">What They Say?</span>
          <h2>Chat asli dari pelanggan kami.</h2>
          <p>Geser dinding chat untuk membaca — dari ibu-ibu, anak kos, sampai pesanan hampers kantor.</p>
        </header>
      </div>
      <Lazy3D
        className="wall-canvas"
        fallback={
          <div className="container wall-fallback">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="chat-bubble">
                <span className="chat-tag">{t.tag}</span>
                <p>{t.text}</p>
              </div>
            ))}
          </div>
        }
        render={(active) => <WallScene active={active} />}
      />
      <div className="container">
        <ul className="proof-stats">
          <li>
            <b>👶</b>Kid-friendly
            <small>Saus manis-gurih, tidak pedas</small>
          </li>
          <li>
            <b>🍱</b>Porsi mengenyangkan
            <small>"Segini aku makan sendiri kak"</small>
          </li>
          <li>
            <b>🎁</b>Hampers favorit
            <small>Repeat order 10+ paket</small>
          </li>
        </ul>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section id="kontak" className="section cta">
      <div className="container cta-card reveal">
        <img src="./img/logo.webp" alt="Logo Healthy Ricebowl" className="cta-logo" />
        <h2>Lapar sehat? Pesan sekarang.</h2>
        <p>Order via WhatsApp, kami balas cepat. Free delivery untuk area tertentu di Madiun (S&amp;K).</p>
        <div className="cta-actions">
          <a
            className="btn btn-wa btn-lg"
            href={waGeneral()}
            target="_blank"
            rel="noopener"
            onClick={() => track('order_click', { source: 'contact', items: 0 })}
          >
            <WaIcon /> Chat {WHATSAPP_DISPLAY}
          </a>
          <a className="btn btn-light btn-lg" href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener">
            <IgIcon /> @{INSTAGRAM}
          </a>
        </div>
      </div>
      <footer className="footer container">
        <div className="footer-brand">
          <img src="./img/logo.webp" alt="" />
          <div>
            <strong>Healthy Ricebowl Madiun</strong>
            <small>Koleksi Menu Kuliner Sehat Nusantara</small>
          </div>
        </div>
        <nav>
          <a href="#menu">Menu</a>
          <a href="#hampers">Hampers</a>
          <a href="#testimoni">Testimoni</a>
        </nav>
        <small>© {new Date().getFullYear()} Healthy Ricebowl Madiun · *Free delivery S&amp;K berlaku</small>
      </footer>
    </section>
  )
}

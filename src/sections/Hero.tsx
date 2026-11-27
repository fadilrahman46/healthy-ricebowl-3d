import { lazy, useMemo, useState } from 'react'
import { Lazy3D } from '../components/Lazy3D'
import { DragIcon, WaIcon } from '../components/Icons'
import { buildWhatsAppUrl, useCart } from '../state/cart'
import { hotspotsFor } from '../data/nutrition'
import type { IngredientId } from '../data/nutrition'
import type { RiceStyle } from '../data/catalog'

const HeroScene = lazy(() => import('../three/HeroScene'))

const RICE_OPTIONS: { id: RiceStyle; label: string }[] = [
  { id: 'putih', label: 'Nasi Pulen' },
  { id: 'merah', label: 'Nasi Merah' },
  { id: 'daunjeruk', label: 'Daun Jeruk' },
]

export function Hero() {
  const { add, setOpen } = useCart()
  const [rice, setRice] = useState<RiceStyle>('putih')
  const [selected, setSelected] = useState<IngredientId | null>(null)
  const hotspots = useMemo(() => hotspotsFor(rice), [rice])
  const info = hotspots.find((h) => h.id === selected)

  return (
    <section id="home" className="hero">
      <div className="hero-bg" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy reveal">
          <span className="eyebrow">🌿 Koleksi Menu Kuliner Sehat Nusantara</span>
          <h1>
            Ricebowl sehat,
            <br />
            <span className="accent">rasa rumahan</span> Madiun.
          </h1>
          <p className="lead">
            Nasi daun jeruk, nasi merah &amp; ayam oriental yang manis-gurih — bergizi, mengenyangkan, dan disukai anak-anak.
            Mulai <strong>13K</strong>, langsung pesan lewat WhatsApp.
          </p>
          <div className="hero-ctas">
            <button
              className="btn btn-wa"
              onClick={() => {
                add('ayam-oriental', 'reg')
                setOpen(true)
              }}
            >
              <WaIcon /> Order Ayam Oriental · 13K
            </button>
            <a href="#menu" className="btn btn-ghost">
              Lihat Menu
            </a>
          </div>
          <ul className="hero-trust">
            <li>
              <b>Free</b> Nasi Daun Jeruk
            </li>
            <li>
              <b>Free</b> Delivery*
            </li>
            <li>
              <b>Tidak pedas</b> · aman anak
            </li>
          </ul>
        </div>

        <div className="hero-stage">
          <div className="hero-ring" aria-hidden="true" />
          <Lazy3D
            eager
            className="hero-canvas"
            fallback={<img className="fallback-img" src="./img/bowl-photo.webp" alt="Ricebowl Healthy Ricebowl Madiun" />}
            render={(active) => (
              <HeroScene
                active={active}
                rice={rice}
                topping="oriental"
                hotspots={hotspots}
                selected={selected}
                onSelect={setSelected}
              />
            )}
          />
          <div className="hero-hint">
            <DragIcon /> Geser untuk memutar · tap titik untuk info gizi
          </div>

          <div className={`nutri-card ${info ? 'is-open' : ''}`} aria-live="polite">
            {info ? (
              <>
                <span className="nutri-icon">{info.icon}</span>
                <div>
                  <span className="nutri-benefit">{info.benefit}</span>
                  <h4>{info.title}</h4>
                  <p>{info.body}</p>
                </div>
                <button className="icon-btn" onClick={() => setSelected(null)} aria-label="Tutup">
                  ✕
                </button>
              </>
            ) : (
              <p className="nutri-empty">
                <b>Signature: Ayam Oriental</b> — tap ikon pada bowl untuk melihat manfaat tiap bahan.
              </p>
            )}
          </div>

          <div className="rice-switch" role="radiogroup" aria-label="Pilih jenis nasi">
            {RICE_OPTIONS.map((r) => (
              <button key={r.id} role="radio" aria-checked={rice === r.id} className={rice === r.id ? 'is-on' : ''} onClick={() => setRice(r.id)}>
                <i className={`swatch swatch-${r.id}`} /> {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <a className="scroll-cue" href="#menu" aria-label="Scroll ke menu">
        <span />
      </a>
    </section>
  )
}

export function Perks() {
  const items = ['🍚 Free Nasi Daun Jeruk semua varian', '🛵 Free Delivery Order*', '👶 Kid-friendly, tidak pedas', '🎁 Hampers & catering kantor', '🥗 Nasi merah kaya serat', '⭐ Mulai 13K']
  return (
    <div className="perks" aria-label="Keunggulan">
      <div className="perks-track">
        {[...items, ...items].map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  )
}

/** Static WhatsApp link (tracking happens in the click handler). */
export function waGeneral() {
  return buildWhatsAppUrl([], undefined, '')
}

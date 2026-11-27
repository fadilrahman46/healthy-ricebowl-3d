import { lazy, useMemo, useState } from 'react'
import { Lazy3D } from '../components/Lazy3D'
import { DragIcon } from '../components/Icons'
import { useCart } from '../state/cart'
import { CATEGORIES, PRODUCTS, formatK } from '../data/catalog'
import type { Category, Product } from '../data/catalog'
import type { MenuView } from '../three/MenuScene'

const MenuScene = lazy(() => import('../three/MenuScene'))

function priceLabel(p: Product) {
  const prices = p.variants.map((v) => v.price)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return min === max ? formatK(min) : `${formatK(min)} – ${formatK(max)}`
}

function viewFor(p: Product, variantId: string): MenuView | null {
  if (p.category === 'ricebowl' || p.category === 'paket') {
    const topping = variantId.includes('sambel') ? 'sambal' : variantId.includes('komplit') ? 'pokpok' : 'oriental'
    return { kind: 'bowl', rice: p.rice ?? 'putih', topping, key: p.id + variantId }
  }
  if (p.id === 'kimbab-dimsum') return { kind: 'box', size: variantId as 'xs' | 's' | 'm' | 'b', key: variantId }
  return null
}

function ProductCard({
  p,
  variantId,
  selected,
  onSelect,
  onVariant,
}: {
  p: Product
  variantId: string
  selected: boolean
  onSelect: () => void
  onVariant: (v: string) => void
}) {
  const { add, setOpen } = useCart()
  const [qty, setQty] = useState(1)
  const variant = p.variants.find((v) => v.id === variantId)!

  return (
    <article className={`card ${selected ? 'is-selected' : ''}`} onClick={onSelect}>
      <div className="card-media">
        <img src={p.image} alt={p.name} loading="lazy" />
        {p.badge && <span className="card-badge">{p.badge}</span>}
      </div>
      <div className="card-body">
        <div className="card-title">
          <h3>{p.name}</h3>
          <span className="card-price">{priceLabel(p)}</span>
        </div>
        <p className="card-desc">{p.description}</p>
        {p.variants.length > 1 && (
          <div className="chips" role="radiogroup" aria-label={`Varian ${p.name}`}>
            {p.variants.map((v) => (
              <button
                key={v.id}
                role="radio"
                aria-checked={v.id === variantId}
                className={`chip ${v.id === variantId ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onVariant(v.id)
                  onSelect()
                }}
              >
                {v.label}
                <small>{formatK(v.price)}</small>
              </button>
            ))}
          </div>
        )}
        {variant.note && <p className="card-note">📦 Isi: {variant.note}</p>}
        <div className="card-actions" onClick={(e) => e.stopPropagation()}>
          <div className="stepper">
            <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Kurangi">
              −
            </button>
            <span>{qty}</span>
            <button onClick={() => setQty(qty + 1)} aria-label="Tambah">
              +
            </button>
          </div>
          <button className="btn btn-sm btn-ghost" onClick={() => add(p.id, variantId, qty)}>
            + Keranjang
          </button>
          <button
            className="btn btn-sm btn-primary"
            onClick={() => {
              add(p.id, variantId, qty)
              setOpen(true)
            }}
          >
            Beli Sekarang
          </button>
        </div>
      </div>
    </article>
  )
}

export function Menu() {
  const [cat, setCat] = useState<Category>('ricebowl')
  const [selectedId, setSelectedId] = useState<Record<Category, string>>({
    ricebowl: 'ayam-oriental',
    paket: 'paket-combo',
    snackbox: 'kimbab-dimsum',
    dimsum: 'healthy-dimsum',
    drink: 'healthy-drinks',
  })
  const [variants, setVariants] = useState<Record<string, string>>(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.id, p.id === 'kimbab-dimsum' ? 'm' : p.variants[0].id])),
  )

  const list = PRODUCTS.filter((p) => p.category === cat)
  const current = PRODUCTS.find((p) => p.id === selectedId[cat])!
  const view = useMemo(() => viewFor(current, variants[current.id]), [current, variants])

  return (
    <section id="menu" className="section menu">
      <div className="container">
        <header className="section-head reveal">
          <span className="eyebrow">Menu</span>
          <h2>Pilih bowl favoritmu, lihat dalam 3D.</h2>
          <p>Semua harga dalam ribuan Rupiah. Tap menu untuk melihat model 3D-nya, lalu langsung pesan.</p>
        </header>

        <div className="tabs" role="tablist" aria-label="Kategori menu">
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={`tab ${cat === c.id ? 'is-on' : ''}`} onClick={() => setCat(c.id)}>
              <span>{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>

        <div className="menu-grid">
          <div className="viewer">
            <div className="viewer-inner">
              {view ? (
                <Lazy3D
                  className="viewer-canvas"
                  fallback={<img className="fallback-img" src={current.image} alt={current.name} />}
                  render={(active) => <MenuScene active={active} view={view} />}
                />
              ) : (
                <div className="viewer-photo">
                  <img src={current.image} alt={current.name} />
                </div>
              )}
              <div className="viewer-caption">
                <div>
                  <small>{current.tagline}</small>
                  <strong>{current.name}</strong>
                </div>
                <span>{formatK(current.variants.find((v) => v.id === variants[current.id])!.price)}</span>
              </div>
              {view && (
                <div className="viewer-hint">
                  <DragIcon /> Putar 360°
                </div>
              )}
            </div>
          </div>

          <div className="cards">
            {list.map((p) => (
              <ProductCard
                key={p.id}
                p={p}
                variantId={variants[p.id]}
                selected={p.id === current.id}
                onSelect={() => setSelectedId((s) => ({ ...s, [cat]: p.id }))}
                onVariant={(v) => setVariants((s) => ({ ...s, [p.id]: v }))}
              />
            ))}
            {cat === 'ricebowl' && (
              <p className="menu-footnote">🍚 Free upgrade Nasi Daun Jeruk untuk semua varian. Mau tambah Ayam Pokpok, Mentai, atau sayur? Tulis di catatan pesanan.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { buildWhatsAppUrl, lookup, useCart } from '../state/cart'
import type { CustomerInfo } from '../state/cart'
import { formatK } from '../data/catalog'
import { BagIcon, WaIcon } from './Icons'

const INFO_KEY = 'hrb-info-v1'

export function CartDrawer() {
  const { lines, total, open, setOpen, setQty, clear } = useCart()
  const [info, setInfo] = useState<CustomerInfo>(() => {
    try {
      return { name: '', address: '', note: '', ...JSON.parse(localStorage.getItem(INFO_KEY) || '{}') }
    } catch {
      return { name: '', address: '', note: '' }
    }
  })

  useEffect(() => {
    localStorage.setItem(INFO_KEY, JSON.stringify({ name: info.name, address: info.address }))
  }, [info.name, info.address])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = open ? 'hidden' : ''
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  const send = () => {
    window.open(buildWhatsAppUrl(lines, info, 'cart'), '_blank', 'noopener')
  }

  return (
    <>
      <div className={`drawer-scrim ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open} aria-label="Keranjang pesanan">
        <header className="drawer-head">
          <h3>
            <BagIcon /> Pesanan Kamu
          </h3>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Tutup">
            ✕
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <span>🍱</span>
            <p>Keranjang masih kosong.</p>
            <a href="#menu" className="btn btn-ghost" onClick={() => setOpen(false)}>
              Lihat Menu
            </a>
          </div>
        ) : (
          <>
            <ul className="drawer-lines">
              {lines.map((l) => {
                const { product, variant } = lookup(l.productId, l.variantId)
                return (
                  <li key={l.productId + l.variantId}>
                    <img src={product.image} alt="" loading="lazy" />
                    <div className="line-info">
                      <strong>{product.name}</strong>
                      {product.variants.length > 1 && <span>{variant.label}</span>}
                      <em>{formatK(variant.price)}</em>
                    </div>
                    <div className="stepper">
                      <button onClick={() => setQty(l.productId, l.variantId, l.qty - 1)} aria-label="Kurangi">
                        −
                      </button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.productId, l.variantId, l.qty + 1)} aria-label="Tambah">
                        +
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="drawer-form">
              <label>
                Nama
                <input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} placeholder="Nama kamu" />
              </label>
              <label>
                Alamat pengiriman
                <textarea
                  rows={2}
                  value={info.address}
                  onChange={(e) => setInfo({ ...info, address: e.target.value })}
                  placeholder="Jl. ..., Madiun"
                />
              </label>
              <label>
                Catatan (opsional)
                <input value={info.note} onChange={(e) => setInfo({ ...info, note: e.target.value })} placeholder="Jam antar, tanpa sayur, dll." />
              </label>
            </div>

            <footer className="drawer-foot">
              <div className="drawer-total">
                <span>Total</span>
                <strong>{formatK(Math.round(total * 10) / 10)}</strong>
              </div>
              <small>Belum termasuk ongkir. Free delivery S&amp;K berlaku.</small>
              <button className="btn btn-wa btn-block" onClick={send}>
                <WaIcon /> Kirim Pesanan via WhatsApp
              </button>
              <button className="link-btn" onClick={clear}>
                Kosongkan keranjang
              </button>
            </footer>
          </>
        )}
      </aside>
    </>
  )
}

export function StickyOrder() {
  const { count, setOpen, lastAdded } = useCart()
  const [bump, setBump] = useState(false)
  useEffect(() => {
    if (!lastAdded) return
    setBump(true)
    const t = setTimeout(() => setBump(false), 600)
    return () => clearTimeout(t)
  }, [lastAdded])

  const onClick = () => {
    if (count > 0) setOpen(true)
    else window.open(buildWhatsAppUrl([], undefined, 'sticky'), '_blank', 'noopener')
  }

  return (
    <button className={`sticky-order ${bump ? 'bump' : ''}`} onClick={onClick}>
      <WaIcon size={22} />
      <span>{count > 0 ? 'Checkout' : 'Order Now'}</span>
      {count > 0 && <b className="badge">{count}</b>}
    </button>
  )
}

export function Toast() {
  const { lastAdded, lines } = useCart()
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!lastAdded) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 1800)
    return () => clearTimeout(t)
  }, [lastAdded])
  const last = lines[lines.length - 1]
  const name = last ? lookup(last.productId, last.variantId).product.name : ''
  return (
    <div className={`toast ${show ? 'is-show' : ''}`} role="status">
      ✅ {name} masuk keranjang
    </div>
  )
}

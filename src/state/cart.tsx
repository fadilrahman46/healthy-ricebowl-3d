import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { PRODUCTS, WHATSAPP_NUMBER, formatK } from '../data/catalog'

export interface CartLine {
  productId: string
  variantId: string
  qty: number
}

export interface CustomerInfo {
  name: string
  address: string
  note: string
}

interface CartCtx {
  lines: CartLine[]
  count: number
  total: number
  open: boolean
  setOpen: (v: boolean) => void
  add: (productId: string, variantId: string, qty?: number) => void
  setQty: (productId: string, variantId: string, qty: number) => void
  clear: () => void
  lastAdded: number
}

const Ctx = createContext<CartCtx | null>(null)
const STORAGE_KEY = 'hrb-cart-v1'

export function lookup(productId: string, variantId: string) {
  const product = PRODUCTS.find((p) => p.id === productId)!
  const variant = product.variants.find((v) => v.id === variantId)!
  return { product, variant }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as CartLine[]
      return raw.filter((l) => PRODUCTS.some((p) => p.id === l.productId && p.variants.some((v) => v.id === l.variantId)))
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState(0)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  const add = useCallback((productId: string, variantId: string, qty = 1) => {
    setLines((prev) => {
      const i = prev.findIndex((l) => l.productId === productId && l.variantId === variantId)
      if (i >= 0) {
        const next = [...prev]
        next[i] = { ...next[i], qty: next[i].qty + qty }
        return next
      }
      return [...prev, { productId, variantId, qty }]
    })
    setLastAdded(Date.now())
    track('add_to_cart', { productId, variantId })
  }, [])

  const setQty = useCallback((productId: string, variantId: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => !(l.productId === productId && l.variantId === variantId))
        : prev.map((l) => (l.productId === productId && l.variantId === variantId ? { ...l, qty } : l)),
    )
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<CartCtx>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0)
    const total = lines.reduce((s, l) => s + lookup(l.productId, l.variantId).variant.price * l.qty, 0)
    return { lines, count, total, open, setOpen, add, setQty, clear, lastAdded }
  }, [lines, open, add, setQty, clear, lastAdded])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}

/** Analytics hook for the PRD's core conversion metric. Works with GA4/GTM/Meta Pixel if installed. */
export function track(event: string, params: Record<string, unknown> = {}) {
  const w = window as unknown as { dataLayer?: unknown[]; fbq?: (...a: unknown[]) => void }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event, ...params })
  if (event === 'order_click') w.fbq?.('track', 'Contact')
}

export function buildWhatsAppUrl(lines: CartLine[], info?: Partial<CustomerInfo>, source = 'cart') {
  let msg = 'Halo kak Healthy Ricebowl Madiun! 👋\n'
  if (lines.length) {
    msg += 'Saya mau pesan:\n\n'
    let total = 0
    lines.forEach((l, i) => {
      const { product, variant } = lookup(l.productId, l.variantId)
      const sub = variant.price * l.qty
      total += sub
      const vLabel = product.variants.length > 1 ? ` (${variant.label})` : ''
      msg += `${i + 1}. ${l.qty}x ${product.name}${vLabel} — ${formatK(sub)}\n`
    })
    msg += `\n*Total: ${formatK(Math.round(total * 10) / 10)}* (belum termasuk ongkir)\n`
  } else {
    msg += 'Saya mau tanya menu & pesan ya kak 😊\n'
  }
  if (info?.name || info?.address || info?.note) {
    msg += '\n'
    if (info.name) msg += `Nama: ${info.name}\n`
    if (info.address) msg += `Alamat: ${info.address}\n`
    if (info.note) msg += `Catatan: ${info.note}\n`
  }
  msg += '\nTerima kasih! 🙏'
  if (source) track('order_click', { source, items: lines.length })
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
}

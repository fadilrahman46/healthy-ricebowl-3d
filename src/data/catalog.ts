// Single source of truth for the product catalog, synced with the latest
// Healthy Ricebowl Madiun menu poster (Olive Green menu board).

export type Category = 'ricebowl' | 'paket' | 'snackbox' | 'dimsum' | 'drink'

/** Visual preset used by the 3D bowl for ricebowl items. */
export type RiceStyle = 'daunjeruk' | 'merah' | 'liwet' | 'putih'

export interface Variant {
  id: string
  label: string
  price: number // in thousands of Rupiah (K)
  note?: string
}

export interface Product {
  id: string
  category: Category
  name: string
  tagline: string
  description: string
  image: string
  variants: Variant[]
  rice?: RiceStyle
  badge?: string
}

export const WHATSAPP_NUMBER = '6287724397990' // 087724397990 in international format
export const WHATSAPP_DISPLAY = '0877-2439-7990'
export const INSTAGRAM = 'healthy_ricebowl_madiun'

export const CATEGORIES: { id: Category; label: string; emoji: string }[] = [
  { id: 'ricebowl', label: 'Ricebowls', emoji: '🍚' },
  { id: 'paket', label: 'Paket Hemat', emoji: '🔥' },
  { id: 'snackbox', label: 'Snack Box & Kimbab', emoji: '🎁' },
  { id: 'dimsum', label: 'Healthy Dimsum', emoji: '🥟' },
  { id: 'drink', label: 'Minuman & Extra', emoji: '🧋' },
]

export const PRODUCTS: Product[] = [
  // ---- RICEBOWLS ----
  {
    id: 'ayam-oriental',
    category: 'ricebowl',
    name: 'Ayam Oriental',
    tagline: 'Signature bowl',
    description: 'Ayam crispy dengan saus oriental manis, gurih, sedikit asam. Favorit anak-anak — free Nasi Daun Jeruk.',
    image: './img/ayam-oriental.webp',
    rice: 'daunjeruk',
    badge: 'Best Seller',
    variants: [{ id: 'reg', label: 'Regular', price: 13 }],
  },
  {
    id: 'ricebowl-reguler',
    category: 'ricebowl',
    name: 'Ricebowl Varian Favorit',
    tagline: 'Free Nasi Daun Jeruk',
    description: 'Pilihan saus gurih sampai pedas mantap. Semua varian sudah termasuk free Nasi Daun Jeruk.',
    image: './img/bowl-photo.webp',
    rice: 'daunjeruk',
    badge: '13K',
    variants: [
      { id: 'korean-garlic', label: 'Ayam Korean Garlic', price: 13 },
      { id: 'blackpaper', label: 'Ayam Blackpaper', price: 13 },
      { id: 'crispy-teriyaki', label: 'Ayam Crispy Teriyaki', price: 13 },
      { id: 'sambel-bawang', label: 'Sambal Bawang', price: 13 },
    ],
  },
  {
    id: 'ricebowl-spesial',
    category: 'ricebowl',
    name: 'Ricebowl Spesial & Diet',
    tagline: 'Porsi ekstra / tanpa nasi',
    description: 'Cocok untuk high-protein, diet rendah tepung, atau pecinta sambal seafood cumi tongkol.',
    image: './img/bowl-photo.webp',
    rice: 'merah',
    badge: 'Healthy Pick',
    variants: [
      { id: 'extra-ayam', label: 'Ricebowl Extra Ayam', price: 15 },
      { id: 'oriental-tanpa-nasi', label: 'Ayam Oriental Tanpa Nasi', price: 15 },
      { id: 'teriyaki-tanpa-tepung', label: 'Ayam Teriyaki (Tanpa Tepung)', price: 15 },
      { id: 'sambel-seafood', label: 'Sambal Seafood (Cumi Tongkol)', price: 15 },
    ],
  },

  // ---- PAKET COMBO / KOMPLIT / HEMAT ----
  {
    id: 'paket-hemat',
    category: 'paket',
    name: 'Paket Hemat',
    tagline: 'Makan + minum praktis',
    description: '1 Ricebowl pilihan + 1 Es Teh Reguler. Pas untuk makan siang harian.',
    image: './img/ayam-oriental.webp',
    rice: 'daunjeruk',
    badge: 'Paling Hemat',
    variants: [{ id: 'hemat', label: '1 Ricebowl + 1 Es Teh Reguler', price: 15 }],
  },
  {
    id: 'paket-combo',
    category: 'paket',
    name: 'Paket Combo',
    tagline: 'Ricebowl + Thai Tea',
    description: 'Kombinasi Ricebowl favorit dengan Thai Tea segar, tersedia untuk sendiri atau berdua.',
    image: './img/bowl-photo.webp',
    rice: 'putih',
    badge: 'Favorit',
    variants: [
      { id: 'combo-1', label: 'Combo 1', price: 20, note: '1 Ricebowl + 1 Thai Tea' },
      { id: 'combo-2', label: 'Combo 2', price: 25, note: '1 Ricebowl + 2 Thai Tea' },
      { id: 'combo-3', label: 'Combo 3', price: 35, note: '2 Ricebowl + 2 Thai Tea' },
    ],
  },
  {
    id: 'paket-komplit',
    category: 'paket',
    name: 'Paket Komplit',
    tagline: 'Plus Ayam Pok Pok',
    description: 'Paket kenyang maksimal: Ricebowl + Ayam Pok Pok renyah + Thai Tea dingin.',
    image: './img/ayam-oriental.webp',
    rice: 'liwet',
    variants: [
      { id: 'komplit-1', label: 'Komplit 1', price: 30, note: '1 Ricebowl + 1 Ayampok + 1 Thai Tea' },
      { id: 'komplit-2', label: 'Komplit 2', price: 35, note: '1 Ricebowl + 1 Ayampok + 2 Thai Tea' },
    ],
  },

  // ---- SNACK BOX & KIMBAB ----
  {
    id: 'kimbab-dimsum',
    category: 'snackbox',
    name: 'Kimbab Dimsum Oriental',
    tagline: 'Snack box & hampers',
    description: 'Kimbab ayam oriental + dimsum lembut + ayam crispy. Favorit untuk arisan, rapat kantor & hampers.',
    image: './img/snackbox.webp',
    badge: 'Hampers Favorit',
    variants: [
      { id: 'xs', label: 'Extra Small', price: 18, note: '½ kimbab, 2 dimsum, 20gr ayam' },
      { id: 's', label: 'Small', price: 25, note: '½ kimbab, 4 dimsum, 40gr ayam' },
      { id: 'm', label: 'Medium', price: 40, note: '1 kimbab, 6 dimsum, 60gr ayam' },
      { id: 'b', label: 'Big', price: 75, note: '2 kimbab, 9 dimsum, 90gr ayam' },
    ],
  },
  {
    id: 'chicken-kimbab',
    category: 'snackbox',
    name: 'Chicken Kimbab',
    tagline: 'Korean roll',
    description: 'Kimbab isi ayam & sayuran segar, tersedia ukuran Mini sampai Oriental Big.',
    image: './img/snackbox.webp',
    variants: [
      { id: 'mini', label: 'Kimbab Mini', price: 9 },
      { id: 'ori', label: 'Kimbab Original', price: 15 },
      { id: 'ori-small', label: 'Kimbab Oriental Small', price: 20 },
      { id: 'ori-big', label: 'Kimbab Oriental Big', price: 25 },
    ],
  },
  {
    id: 'dimsum-mix-big',
    category: 'snackbox',
    name: 'Snack Box Dimsum Mix Big',
    tagline: 'Isi 12 pcs',
    description: 'Paket sharing dimsum komplit dalam satu box rapi, bisa tambah kemasan hampers & gift card.',
    image: './img/dimsum.webp',
    variants: [
      { id: 'mix-big', label: 'Dimsum Mix Big', price: 30, note: '6 dimsum pangsit, 4 dimsum tahu, 2 dimsum sawi' },
      { id: 'hampers-card', label: '+ Box Hampers & Gift Card', price: 5, note: 'Tambahan kemasan hampers + kartu ucapan' },
    ],
  },

  // ---- HEALTHY DIMSUM ----
  {
    id: 'healthy-dimsum',
    category: 'dimsum',
    name: 'Healthy Dimsum',
    tagline: 'Kukus hangat & lembut',
    description: 'Dimsum ayam padat daging dengan pilihan kulit pangsit, kulit tahu, sawi, atau topping mentai.',
    image: './img/dimsum.webp',
    badge: 'Best Seller',
    variants: [
      { id: 'mini', label: 'Dimsum Mini', price: 8 },
      { id: 'ori', label: 'Dimsum Original', price: 15 },
      { id: 'tahu', label: 'Dimsum Kulit Tahu', price: 15 },
      { id: 'sawi', label: 'Dimsum Sawi', price: 15 },
      { id: 'mix', label: 'Dimsum Mix', price: 15 },
      { id: 'mentai', label: 'Dimsum Mentai', price: 20 },
    ],
  },

  // ---- MINUMAN, LAUK & EXTRA ----
  {
    id: 'healthy-drinks',
    category: 'drink',
    name: 'Minuman Segar',
    tagline: 'Teman makan',
    description: 'Es Teh segar dan Thai Tea creamy, lebih hemat dengan Paket 2 Thai Tea.',
    image: './img/drinks.webp',
    variants: [
      { id: 'esteh-reg', label: 'Es Teh Reguler', price: 3 },
      { id: 'esteh-jumbo', label: 'Es Teh Jumbo', price: 5 },
      { id: 'thai', label: 'Thai Tea', price: 8 },
      { id: 'thai-2', label: 'Paket 2 Thai Tea', price: 15 },
    ],
  },
  {
    id: 'lauk-extra',
    category: 'drink',
    name: 'Lauk & Extra Topping',
    tagline: 'Tambah nikmat',
    description: 'Tambah lauk Ayam Pok Pok atau ekstra saus & topping sesuai selera.',
    image: './img/ayam-oriental.webp',
    variants: [
      { id: 'ayampok', label: 'Ayam Pok Pok (Lauk)', price: 10 },
      { id: 'mentai', label: 'Extra Mentai', price: 3 },
      { id: 'mayo', label: 'Extra Mayo', price: 3 },
      { id: 'boncabe', label: 'Extra Bon Cabe', price: 3 },
      { id: 'kecap', label: 'Extra Kecap Asin', price: 3 },
      { id: 'sayuran', label: 'Extra Sayuran', price: 3 },
      { id: 'ayam', label: 'Extra Ayam', price: 3 },
    ],
  },
]

export const formatK = (k: number) => `${k.toString().replace('.', ',')}K`
export const formatRp = (k: number) => `Rp${Math.round(k * 1000).toLocaleString('id-ID')}`

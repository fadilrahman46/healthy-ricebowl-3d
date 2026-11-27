import type { RiceStyle } from './catalog'

export type IngredientId = 'rice' | 'protein' | 'veggie' | 'sauce'

export interface Hotspot {
  id: IngredientId
  label: string
  title: string
  benefit: string
  body: string
  icon: string
}

const riceInfo: Record<RiceStyle, { label: string; body: string }> = {
  merah: { label: 'Nasi Merah', body: 'Nasi merah mengandung serat lebih tinggi dari nasi putih, jadi energi dilepas perlahan & kenyang lebih lama.' },
  daunjeruk: { label: 'Nasi Daun Jeruk', body: 'Aroma daun jeruk bikin nafsu makan naik tanpa perlu banyak minyak atau penyedap.' },
  liwet: { label: 'Nasi Liwet', body: 'Dimasak dengan rempah daun salam & serai — gurih alami khas Sunda.' },
  putih: { label: 'Nasi Pulen', body: 'Porsi nasi pas sebagai sumber energi utama untuk aktivitas harianmu.' },
}

export function hotspotsFor(rice: RiceStyle): Hotspot[] {
  return [
    { id: 'rice', label: riceInfo[rice].label, title: riceInfo[rice].label, benefit: 'Complex Carbs', body: riceInfo[rice].body, icon: '🍚' },
    { id: 'protein', label: 'Ayam', title: 'Ayam Fillet', benefit: 'High Protein', body: 'Potongan dada ayam fillet sebagai sumber protein untuk otot & daya tahan tubuh.', icon: '🍗' },
    { id: 'veggie', label: 'Sayur', title: 'Jagung, Wortel & Daun', benefit: 'Serat & Vitamin', body: 'Sayuran segar menambah serat, vitamin A, dan warna alami di setiap bowl.', icon: '🥕' },
    { id: 'sauce', label: 'Saus', title: 'Saus Oriental', benefit: 'Kid-friendly', body: 'Manis, gurih, sedikit asam — tidak pedas, jadi aman & disukai anak-anak.', icon: '🥢' },
  ]
}

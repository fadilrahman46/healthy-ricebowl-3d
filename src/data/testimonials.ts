// Real customer chats, transcribed from the brand's testimonial images (Drive) + PRD.
export interface Testimonial {
  text: string
  tag: string
  meta: string
  side: 'in' | 'out'
}

export const TESTIMONIALS: Testimonial[] = [
  { text: 'Enak de... cocok.. anak2 pada suka 🥰', tag: 'Kid-friendly', meta: 'Ricebowl Oriental', side: 'in' },
  { text: 'Enak bangeeet hampers nyaa 😍😍😍🙏🙏', tag: 'Hampers', meta: 'Snack Box', side: 'in' },
  { text: 'Segini aku makan sendiri kak 🤣', tag: 'Porsi besar', meta: 'Kimbab Dimsum', side: 'in' },
  { text: 'Beiyuuuhh sampe ga sempet ngefotoooo 🥺🥺🥺', tag: 'Ludes!', meta: 'Ricebowl', side: 'in' },
  { text: 'Nambah 10 yg paket hampers harga 80k ya kak', tag: 'Repeat order', meta: 'Hampers', side: 'in' },
  { text: 'Sodaraku tak kasih nomornya Njenengan 🤩🙏', tag: 'Rekomendasi', meta: 'Word of mouth', side: 'in' },
  { text: 'Enak semuaaa asli kaaak', tag: 'Rasa', meta: 'Snack Box Big', side: 'in' },
  { text: 'cocok kakak, next order lagi ya kak say 🫶🫶', tag: 'Langganan', meta: 'Ricebowl', side: 'in' },
  { text: 'Uenduuuulll 😋', tag: 'Rasa', meta: 'Ayam Oriental', side: 'in' },
  { text: 'Syuka katane kak, Alhamdulillah 🤲', tag: 'Keluarga', meta: 'Kimbab Dimsum Oriental', side: 'in' },
]

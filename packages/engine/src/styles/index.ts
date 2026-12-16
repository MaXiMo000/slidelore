import { bestOn, readable } from '../color.ts'
import type { Style } from '../spec.ts'

type Def = Omit<Style, 'font' | 'color'> & {
  color: Omit<Style['color'], 'accentText' | 'onAccent'>
  font: Partial<Style['font']> & Pick<Style['font'], 'display' | 'text'>
}

const base: Omit<Style['font'], 'display' | 'text'> = {
  displayWeight: 700,
  displayLineHeight: 1.05,
  displayTracking: -2,
  displayUpper: false,
  textWeight: 400,
}

/** Fills in the type defaults and derives text colours that pass WCAG AA on bg and surface. */
const style = (d: Def): Style => {
  const c = d.color
  const on = [c.bg, c.surface]
  return {
    ...d,
    font: { ...base, ...d.font },
    color: { ...c, muted: readable(c.muted, on), accentText: readable(c.accent, on), onAccent: readable(bestOn(c.accent, c.bg, c.ink), [c.accent]) },
  }
}

// Every family is an OFL Google Font, so Google Slides renders it natively.
export const styles: Style[] = [
  style({
    id: 'night-editorial', name: 'Night Editorial', dark: true, mood: ['bold', 'editorial', 'warm'],
    color: { bg: '#0E0D0B', surface: '#1A1815', ink: '#F3EEE4', muted: '#A39A8B', accent: '#FF5A36', line: '#3A352E' },
    font: { display: 'Fraunces', displayWeight: 600, displayLineHeight: 1.02, text: 'Instrument Sans' },
    margin: 128, radius: 0, motion: { effect: 'rise', duration: 700, stagger: 120 },
  }),
  style({
    id: 'swiss-paper', name: 'Swiss Paper', dark: false, mood: ['clean', 'confident', 'corporate'],
    color: { bg: '#F4F1EA', surface: '#E8E3D8', ink: '#111111', muted: '#5C5C5C', accent: '#0047FF', line: '#C9C3B6' },
    font: { display: 'Archivo', displayWeight: 800, displayLineHeight: 0.95, displayTracking: -3, displayUpper: true, text: 'Archivo' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 500, stagger: 90 },
  }),
  style({
    id: 'gallery', name: 'Gallery', dark: false, mood: ['elegant', 'calm', 'luxury'],
    color: { bg: '#FBFAF7', surface: '#F0EEE8', ink: '#141414', muted: '#666159', accent: '#8C6A3F', line: '#DAD5CB' },
    font: { display: 'Instrument Serif', displayWeight: 400, displayLineHeight: 1.0, displayTracking: -1, text: 'DM Sans' },
    margin: 144, radius: 0, motion: { effect: 'fade', duration: 900, stagger: 160 },
  }),
  style({
    id: 'terminal', name: 'Terminal', dark: true, mood: ['technical', 'developer', 'bold'],
    color: { bg: '#0A0F0C', surface: '#111A15', ink: '#E6F2EA', muted: '#86A392', accent: '#3DFF8F', line: '#22352A' },
    font: { display: 'JetBrains Mono', displayWeight: 700, displayLineHeight: 1.1, displayTracking: -2, text: 'JetBrains Mono' },
    margin: 112, radius: 4, motion: { effect: 'wipe', duration: 420, stagger: 70 },
  }),
  style({
    id: 'riso', name: 'Riso', dark: false, mood: ['playful', 'creative', 'warm'],
    color: { bg: '#F6F1E4', surface: '#ECE4D0', ink: '#1E1B2E', muted: '#5B566B', accent: '#FF3EA5', line: '#D3C9B3' },
    font: { display: 'Bricolage Grotesque', displayWeight: 800, displayLineHeight: 0.98, displayTracking: -3, text: 'Work Sans' },
    margin: 120, radius: 28, motion: { effect: 'rise', duration: 600, stagger: 110 },
  }),
  style({
    id: 'midnight-gold', name: 'Midnight Gold', dark: true, mood: ['premium', 'formal', 'elegant'],
    color: { bg: '#0B1026', surface: '#141A38', ink: '#F4EFE3', muted: '#A7AEC8', accent: '#E8B04B', line: '#2A3156' },
    font: { display: 'Playfair Display', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -1, text: 'Source Sans 3' },
    margin: 136, radius: 0, motion: { effect: 'fade', duration: 800, stagger: 140 },
  }),
  style({
    id: 'brutal', name: 'Brutal', dark: false, mood: ['loud', 'startup', 'bold'],
    color: { bg: '#FFFFFF', surface: '#F2F2F2', ink: '#0A0A0A', muted: '#4A4A4A', accent: '#FF3B00', line: '#0A0A0A' },
    font: { display: 'Space Grotesk', displayWeight: 700, displayLineHeight: 0.98, displayTracking: -3, text: 'Space Grotesk' },
    margin: 104, radius: 0, motion: { effect: 'wipe', duration: 380, stagger: 60 },
  }),
  style({
    id: 'clay', name: 'Clay', dark: false, mood: ['warm', 'friendly', 'calm'],
    color: { bg: '#EFE6DA', surface: '#E4D7C6', ink: '#2B201A', muted: '#6E5F53', accent: '#C2502F', line: '#D1C1AD' },
    font: { display: 'DM Serif Display', displayWeight: 400, displayLineHeight: 1.04, displayTracking: -1, text: 'DM Sans' },
    margin: 128, radius: 24, motion: { effect: 'rise', duration: 750, stagger: 130 },
  }),
  style({
    id: 'forest', name: 'Forest', dark: true, mood: ['fresh', 'nature', 'bold'],
    color: { bg: '#0F2A1D', surface: '#16382A', ink: '#F1F5E9', muted: '#A9BFAE', accent: '#C6F432', line: '#2B4A3A' },
    font: { display: 'Syne', displayWeight: 700, displayLineHeight: 1.0, displayTracking: -2, text: 'Karla' },
    margin: 120, radius: 16, motion: { effect: 'rise', duration: 650, stagger: 110 },
  }),
  style({
    id: 'blueprint', name: 'Blueprint', dark: true, mood: ['technical', 'engineering', 'precise'],
    color: { bg: '#0D3B66', surface: '#124A7D', ink: '#F2F7FC', muted: '#B5CBE0', accent: '#FFD166', line: '#3F6E99' },
    font: { display: 'IBM Plex Sans Condensed', displayWeight: 700, displayLineHeight: 1.0, displayTracking: -1, displayUpper: true, text: 'IBM Plex Mono' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 500, stagger: 90 },
  }),
  style({
    id: 'newsprint', name: 'Newsprint', dark: false, mood: ['editorial', 'serious', 'classic'],
    color: { bg: '#F2EFE6', surface: '#E7E2D5', ink: '#161513', muted: '#5D5A52', accent: '#C1121F', line: '#BDB7A8' },
    font: { display: 'Newsreader', displayWeight: 600, displayLineHeight: 1.02, displayTracking: -2, text: 'Libre Franklin' },
    margin: 120, radius: 0, motion: { effect: 'fade', duration: 600, stagger: 100 },
  }),
  style({
    id: 'keynote-black', name: 'Keynote Black', dark: true, mood: ['product', 'minimal', 'cinematic'],
    color: { bg: '#000000', surface: '#111111', ink: '#F5F5F7', muted: '#A1A1A6', accent: '#2997FF', line: '#2C2C2E' },
    font: { display: 'Manrope', displayWeight: 800, displayLineHeight: 1.0, displayTracking: -4, text: 'Manrope' },
    margin: 136, radius: 20, motion: { effect: 'rise', duration: 800, stagger: 120 },
  }),
  style({
    id: 'slate', name: 'Slate', dark: false, mood: ['corporate', 'clear', 'trustworthy'],
    color: { bg: '#F5F7FA', surface: '#E8EDF3', ink: '#0F1B2D', muted: '#4F5B6B', accent: '#0B6E99', line: '#CDD5DF' },
    font: { display: 'IBM Plex Sans', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -2, text: 'IBM Plex Sans' },
    margin: 120, radius: 8, motion: { effect: 'fade', duration: 600, stagger: 100 },
  }),
  style({
    id: 'chalkboard', name: 'Chalkboard', dark: true, mood: ['classroom', 'friendly', 'handwritten'],
    color: { bg: '#22282B', surface: '#2D3438', ink: '#F2F0E6', muted: '#B9C0BF', accent: '#FFD54A', line: '#3E474C' },
    font: { display: 'Caveat', displayWeight: 700, displayLineHeight: 1.0, displayTracking: 0, text: 'Karla' },
    margin: 120, radius: 0, motion: { effect: 'fade', duration: 700, stagger: 140 },
  }),
  style({
    id: 'deep-ocean', name: 'Deep Ocean', dark: true, mood: ['calm', 'modern', 'premium'],
    color: { bg: '#04293A', surface: '#0A3A4F', ink: '#ECF4F3', muted: '#9FC2C7', accent: '#64CCC5', line: '#18516A' },
    font: { display: 'Sora', displayWeight: 700, displayLineHeight: 1.04, displayTracking: -3, text: 'DM Sans' },
    margin: 128, radius: 18, motion: { effect: 'rise', duration: 750, stagger: 120 },
  }),
  style({
    id: 'neon-arcade', name: 'Neon Arcade', dark: true, mood: ['playful', 'creator', 'loud'],
    color: { bg: '#120A2A', surface: '#1E1442', ink: '#F7F5FF', muted: '#B7AEDB', accent: '#FF3D81', line: '#33275F' },
    font: { display: 'Unbounded', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -2, text: 'Space Grotesk' },
    margin: 112, radius: 22, motion: { effect: 'wipe', duration: 450, stagger: 80 },
  }),
  style({
    id: 'hyperlegible', name: 'Hyperlegible', dark: false, mood: ['accessible', 'clear', 'clean', 'readable'],
    color: { bg: '#FFFFFF', surface: '#EEF1F6', ink: '#0B0F19', muted: '#4A5163', accent: '#1747D6', line: '#C9D0DC' },
    font: { display: 'Atkinson Hyperlegible Next', displayWeight: 700, displayLineHeight: 1.1, displayTracking: -1, text: 'Atkinson Hyperlegible Next' },
    margin: 112, radius: 12, motion: { effect: 'fade', duration: 450, stagger: 90 },
  }),
  style({
    id: 'playground', name: 'Playground', dark: false, mood: ['playful', 'kids', 'friendly', 'school'],
    color: { bg: '#FFF3C4', surface: '#FCE5A0', ink: '#1F1A3D', muted: '#5A5470', accent: '#FF4F6D', line: '#EBCF7E' },
    font: { display: 'Fredoka', displayWeight: 600, displayLineHeight: 1.05, displayTracking: -1, text: 'Nunito' },
    margin: 112, radius: 32, motion: { effect: 'rise', duration: 600, stagger: 110 },
  }),
  style({
    id: 'boardroom', name: 'Boardroom', dark: false, mood: ['corporate', 'formal', 'consulting', 'serious'],
    color: { bg: '#FFFFFF', surface: '#F1F4F8', ink: '#0A1F3D', muted: '#4D5B70', accent: '#00807A', line: '#D5DCE5' },
    font: { display: 'Libre Baskerville', displayWeight: 700, displayLineHeight: 1.18, displayTracking: -1, text: 'Source Sans 3' },
    margin: 120, radius: 0, motion: { effect: 'fade', duration: 450, stagger: 80 },
  }),
  style({
    id: 'poster', name: 'Poster', dark: true, mood: ['loud', 'bold', 'event', 'sport'],
    color: { bg: '#151312', surface: '#221F1D', ink: '#F7F2EA', muted: '#A8A098', accent: '#FF4D1F', line: '#3B3633' },
    font: { display: 'Anton', displayWeight: 400, displayLineHeight: 1.02, displayTracking: 0, displayUpper: true, text: 'Archivo' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 420, stagger: 70 },
  }),
  style({
    id: 'seventies', name: 'Seventies', dark: false, mood: ['retro', 'warm', 'friendly', 'creative'],
    color: { bg: '#F4E6C9', surface: '#EAD5AC', ink: '#3A2317', muted: '#6E5443', accent: '#D9541E', line: '#D9BF8E' },
    font: { display: 'Young Serif', displayWeight: 400, displayLineHeight: 1.06, displayTracking: -1, text: 'Work Sans' },
    margin: 120, radius: 24, motion: { effect: 'rise', duration: 650, stagger: 120 },
  }),
  style({
    id: 'bauhaus', name: 'Bauhaus', dark: false, mood: ['geometric', 'design', 'bold', 'creative'],
    color: { bg: '#F2EBDD', surface: '#E6DCC7', ink: '#161616', muted: '#555048', accent: '#E23B26', line: '#CFC3AA' },
    font: { display: 'Jost', displayWeight: 700, displayLineHeight: 0.98, displayTracking: -2, text: 'Jost' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 500, stagger: 90 },
  }),
  style({
    id: 'velvet', name: 'Velvet', dark: true, mood: ['elegant', 'dark', 'luxury', 'romantic'],
    color: { bg: '#1C1026', surface: '#2A1938', ink: '#F6EEF7', muted: '#B7A6BE', accent: '#F08BB0', line: '#43305A' },
    font: { display: 'Cormorant Garamond', displayWeight: 600, displayLineHeight: 1.0, displayTracking: -1, text: 'DM Sans' },
    margin: 136, radius: 0, motion: { effect: 'fade', duration: 900, stagger: 150 },
  }),
  style({
    id: 'mint', name: 'Mint', dark: false, mood: ['fresh', 'health', 'calm', 'friendly'],
    color: { bg: '#EAF7F1', surface: '#D3EEE2', ink: '#0D2E26', muted: '#456A5E', accent: '#00A37A', line: '#B5DCCB' },
    font: { display: 'Lexend', displayWeight: 600, displayLineHeight: 1.05, displayTracking: -2, text: 'Lexend' },
    margin: 120, radius: 20, motion: { effect: 'rise', duration: 600, stagger: 100 },
  }),
  style({
    id: 'candy', name: 'Candy', dark: false, mood: ['playful', 'pop', 'fun', 'creator'],
    color: { bg: '#FFE4EF', surface: '#FFD0E3', ink: '#2E0D2C', muted: '#6E4766', accent: '#7B2FF7', line: '#F3B5CF' },
    font: { display: 'Rubik', displayWeight: 800, displayLineHeight: 0.98, displayTracking: -2, text: 'Rubik' },
    margin: 112, radius: 28, motion: { effect: 'rise', duration: 550, stagger: 100 },
  }),
  style({
    id: 'notebook', name: 'Notebook', dark: false, mood: ['handwritten', 'school', 'friendly', 'teaching'],
    color: { bg: '#FBF9F1', surface: '#F0ECDC', ink: '#1E3A8A', muted: '#4F5D80', accent: '#E0462F', line: '#D9D3BE' },
    font: { display: 'Kalam', displayWeight: 700, displayLineHeight: 1.12, displayTracking: 0, text: 'Nunito' },
    margin: 120, radius: 8, motion: { effect: 'fade', duration: 600, stagger: 120 },
  }),
  style({
    id: 'ultraviolet', name: 'Ultraviolet', dark: true, mood: ['tech', 'modern', 'startup', 'dark'],
    color: { bg: '#0E0B1C', surface: '#191430', ink: '#F1EEFF', muted: '#A49DC6', accent: '#9B7BFF', line: '#2C2550' },
    font: { display: 'Outfit', displayWeight: 700, displayLineHeight: 1.0, displayTracking: -2.5, text: 'Outfit' },
    margin: 120, radius: 18, motion: { effect: 'rise', duration: 600, stagger: 100 },
  }),
  style({
    id: 'magazine', name: 'Magazine', dark: false, mood: ['editorial', 'fashion', 'elegant', 'bold'],
    color: { bg: '#FFFFFF', surface: '#F2EFEA', ink: '#0D0D0D', muted: '#5E5A55', accent: '#E4002B', line: '#DCD7D0' },
    font: { display: 'Libre Bodoni', displayWeight: 700, displayLineHeight: 1.0, displayTracking: -2, text: 'Libre Franklin' },
    margin: 128, radius: 0, motion: { effect: 'fade', duration: 700, stagger: 130 },
  }),
  style({
    id: 'sunrise', name: 'Sunrise', dark: false, mood: ['warm', 'optimistic', 'startup', 'friendly'],
    color: { bg: '#FFF5E8', surface: '#FFE6C7', ink: '#2B1A0A', muted: '#6F5640', accent: '#FF7A00', line: '#F2D3A6' },
    font: { display: 'Plus Jakarta Sans', displayWeight: 800, displayLineHeight: 1.0, displayTracking: -2.5, text: 'Plus Jakarta Sans' },
    margin: 120, radius: 22, motion: { effect: 'rise', duration: 600, stagger: 110 },
  }),
  style({
    id: 'clinic', name: 'Clinic', dark: false, mood: ['calm', 'health', 'trustworthy', 'clean'],
    color: { bg: '#F4F9FB', surface: '#E2F0F5', ink: '#0A2A38', muted: '#4B6673', accent: '#0A84A8', line: '#C3DCE6' },
    font: { display: 'Figtree', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -1.5, text: 'Figtree' },
    margin: 120, radius: 14, motion: { effect: 'fade', duration: 500, stagger: 90 },
  }),
  style({
    id: 'print', name: 'Print', dark: false, mood: ['academic', 'print', 'formal', 'minimal'],
    color: { bg: '#FFFFFF', surface: '#F1F1F1', ink: '#000000', muted: '#4D4D4D', accent: '#2B4C7E', line: '#CCCCCC' },
    font: { display: 'Source Serif 4', displayWeight: 700, displayLineHeight: 1.08, displayTracking: -1, text: 'Source Serif 4' },
    margin: 128, radius: 0, motion: { effect: 'fade', duration: 400, stagger: 60 },
  }),
  style({
    id: 'cinema', name: 'Cinema', dark: true, mood: ['dramatic', 'dark', 'bold', 'event'],
    color: { bg: '#000000', surface: '#141414', ink: '#FFFFFF', muted: '#A3A3A3', accent: '#FFD23F', line: '#2E2E2E' },
    font: { display: 'Oswald', displayWeight: 700, displayLineHeight: 1.02, displayTracking: 0, displayUpper: true, text: 'Archivo' },
    margin: 120, radius: 0, motion: { effect: 'wipe', duration: 450, stagger: 80 },
  }),
  style({
    id: 'pitch-blue', name: 'Pitch Blue', dark: true, mood: ['bold', 'startup', 'corporate', 'dark'],
    color: { bg: '#0B1B3F', surface: '#13285A', ink: '#F1F5FF', muted: '#A6B4D6', accent: '#3DD6F5', line: '#26407A' },
    font: { display: 'Montserrat', displayWeight: 800, displayLineHeight: 1.02, displayTracking: -2, text: 'Montserrat' },
    margin: 120, radius: 16, motion: { effect: 'rise', duration: 600, stagger: 100 },
  }),
  style({
    id: 'sakura', name: 'Sakura', dark: false, mood: ['soft', 'friendly', 'calm', 'creative'],
    color: { bg: '#FFF1F3', surface: '#FFE0E6', ink: '#2E1220', muted: '#6E4A59', accent: '#D9467A', line: '#F5C3CF' },
    font: { display: 'Quicksand', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -1, text: 'Quicksand' },
    margin: 120, radius: 28, motion: { effect: 'fade', duration: 650, stagger: 120 },
  }),
  style({
    id: 'ledger', name: 'Ledger', dark: false, mood: ['finance', 'formal', 'trustworthy', 'clean'],
    color: { bg: '#F3F6EE', surface: '#E3EAD9', ink: '#16261C', muted: '#4C5E52', accent: '#1E6B3A', line: '#C9D5C0' },
    font: { display: 'Zilla Slab', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -1, text: 'Source Sans 3' },
    margin: 120, radius: 4, motion: { effect: 'wipe', duration: 450, stagger: 80 },
  }),
  style({
    id: 'lagoon', name: 'Lagoon', dark: true, mood: ['calm', 'fresh', 'nature', 'dark'],
    color: { bg: '#0F3D3E', surface: '#165052', ink: '#EAF6F3', muted: '#9CC3BD', accent: '#F2C14E', line: '#2A6567' },
    font: { display: 'Red Hat Display', displayWeight: 700, displayLineHeight: 1.03, displayTracking: -2, text: 'Red Hat Display' },
    margin: 120, radius: 18, motion: { effect: 'rise', duration: 650, stagger: 110 },
  }),
  style({
    id: 'graphite', name: 'Graphite', dark: true, mood: ['modern', 'tech', 'minimal', 'dark'],
    color: { bg: '#1C1D21', surface: '#26282E', ink: '#EDEEF0', muted: '#9EA2AB', accent: '#7AA2F7', line: '#383B43' },
    font: { display: 'Inter', displayWeight: 700, displayLineHeight: 1.02, displayTracking: -3, text: 'Inter' },
    margin: 112, radius: 12, motion: { effect: 'rise', duration: 500, stagger: 90 },
  }),
  style({
    id: 'desert', name: 'Desert', dark: false, mood: ['warm', 'editorial', 'bold', 'travel'],
    color: { bg: '#EFE3CF', surface: '#E5D3B6', ink: '#2E1F14', muted: '#6B5644', accent: '#B4492A', line: '#D6BF9C' },
    font: { display: 'Abril Fatface', displayWeight: 400, displayLineHeight: 1.05, displayTracking: -1, text: 'DM Sans' },
    margin: 128, radius: 6, motion: { effect: 'fade', duration: 750, stagger: 130 },
  }),
  style({
    id: 'nordic', name: 'Nordic', dark: false, mood: ['clean', 'calm', 'minimal', 'corporate'],
    color: { bg: '#F4F7F9', surface: '#E6EDF2', ink: '#10202E', muted: '#4E6070', accent: '#2E5E8C', line: '#CFDAE3' },
    font: { display: 'Josefin Sans', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -1, text: 'Work Sans' },
    margin: 128, radius: 8, motion: { effect: 'fade', duration: 550, stagger: 100 },
  }),
  style({
    id: 'sticker', name: 'Sticker', dark: false, mood: ['playful', 'kids', 'friendly', 'fun'],
    color: { bg: '#FFFFFF', surface: '#F1F5FB', ink: '#111827', muted: '#4B5563', accent: '#0090FF', line: '#D7DEE9' },
    font: { display: 'Comfortaa', displayWeight: 700, displayLineHeight: 1.1, displayTracking: -1, text: 'Nunito' },
    margin: 112, radius: 30, motion: { effect: 'rise', duration: 550, stagger: 100 },
  }),
  style({
    id: 'academia', name: 'Academia', dark: false, mood: ['academic', 'elegant', 'formal', 'research'],
    color: { bg: '#F5EFE2', surface: '#EAE1CC', ink: '#24190F', muted: '#5E5040', accent: '#7A1F2B', line: '#D8CBB0' },
    font: { display: 'EB Garamond', displayWeight: 700, displayLineHeight: 1.04, displayTracking: -1, text: 'EB Garamond' },
    margin: 136, radius: 0, motion: { effect: 'fade', duration: 700, stagger: 120 },
  }),
  style({
    id: 'matcha', name: 'Matcha', dark: false, mood: ['calm', 'nature', 'health', 'fresh'],
    color: { bg: '#EEF2E2', surface: '#E1E8CF', ink: '#1F2A14', muted: '#56624A', accent: '#5B7B3A', line: '#CCD6B5' },
    font: { display: 'Epilogue', displayWeight: 700, displayLineHeight: 1.02, displayTracking: -2, text: 'Epilogue' },
    margin: 120, radius: 16, motion: { effect: 'rise', duration: 600, stagger: 110 },
  }),
  style({
    id: 'coral', name: 'Coral', dark: false, mood: ['warm', 'bold', 'friendly', 'startup'],
    color: { bg: '#FFF4EE', surface: '#FFE4D6', ink: '#2A1410', muted: '#6E4B42', accent: '#F2542D', line: '#F5CDBC' },
    font: { display: 'Poppins', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -2, text: 'Poppins' },
    margin: 120, radius: 20, motion: { effect: 'rise', duration: 550, stagger: 100 },
  }),
  style({
    id: 'typewriter', name: 'Typewriter', dark: false, mood: ['retro', 'writer', 'minimal', 'technical'],
    color: { bg: '#F7F5F0', surface: '#ECE8DF', ink: '#1A1A1A', muted: '#555049', accent: '#C1272D', line: '#D6D0C4' },
    font: { display: 'Courier Prime', displayWeight: 700, displayLineHeight: 1.1, displayTracking: -1, text: 'Courier Prime' },
    margin: 112, radius: 2, motion: { effect: 'wipe', duration: 450, stagger: 80 },
  }),
  style({
    id: 'aurora', name: 'Aurora', dark: true, mood: ['modern', 'tech', 'calm', 'dark'],
    color: { bg: '#0B1026', surface: '#141B3A', ink: '#EEF2FF', muted: '#A3ACD1', accent: '#57E2C3', line: '#262F57' },
    font: { display: 'Urbanist', displayWeight: 700, displayLineHeight: 1.0, displayTracking: -2, text: 'Urbanist' },
    margin: 120, radius: 20, motion: { effect: 'fade', duration: 700, stagger: 120 },
  }),
  style({
    id: 'kraft', name: 'Kraft', dark: false, mood: ['handmade', 'warm', 'retro', 'craft'],
    color: { bg: '#E8D5B5', surface: '#DDC6A0', ink: '#2B1D0E', muted: '#54402A', accent: '#1F4E79', line: '#C9AE84' },
    font: { display: 'Bitter', displayWeight: 800, displayLineHeight: 1.04, displayTracking: -1, text: 'Bitter' },
    margin: 120, radius: 6, motion: { effect: 'wipe', duration: 500, stagger: 90 },
  }),
  style({
    id: 'lavender', name: 'Lavender', dark: false, mood: ['soft', 'creative', 'calm', 'elegant'],
    color: { bg: '#F3F0FF', surface: '#E7E1FF', ink: '#1E1538', muted: '#554A75', accent: '#6C4AB6', line: '#D6CCF5' },
    font: { display: 'Raleway', displayWeight: 800, displayLineHeight: 1.03, displayTracking: -2, text: 'Raleway' },
    margin: 120, radius: 22, motion: { effect: 'rise', duration: 600, stagger: 110 },
  }),
  style({
    id: 'signal', name: 'Signal', dark: false, mood: ['loud', 'bold', 'safety', 'event'],
    color: { bg: '#FFD400', surface: '#F5C800', ink: '#111111', muted: '#3D3500', accent: '#111111', line: '#D9B400' },
    font: { display: 'Archivo Black', displayWeight: 400, displayLineHeight: 1.0, displayTracking: -1, displayUpper: true, text: 'Archivo' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 420, stagger: 70 },
  }),
  style({
    id: 'art-deco', name: 'Art Deco', dark: true, mood: ['luxury', 'vintage', 'elegant', 'event'],
    color: { bg: '#12100C', surface: '#1E1A13', ink: '#F3E9D2', muted: '#B5A687', accent: '#D4AF37', line: '#3A3222' },
    font: { display: 'Limelight', displayWeight: 400, displayLineHeight: 1.08, displayTracking: 0, text: 'Josefin Sans' },
    margin: 136, radius: 0, motion: { effect: 'fade', duration: 800, stagger: 140 },
  }),
  style({
    id: 'victorian', name: 'Victorian', dark: true, mood: ['vintage', 'formal', 'elegant', 'history'],
    color: { bg: '#1C2420', surface: '#26302A', ink: '#F2EBDD', muted: '#B9B19F', accent: '#C9A45C', line: '#3A463F' },
    font: { display: 'Cinzel', displayWeight: 700, displayLineHeight: 1.1, displayTracking: 0, text: 'EB Garamond' },
    margin: 136, radius: 0, motion: { effect: 'fade', duration: 750, stagger: 130 },
  }),
  style({
    id: 'memphis', name: 'Memphis', dark: false, mood: ['retro', 'playful', 'bold', 'creative'],
    color: { bg: '#FFF8EC', surface: '#FFE9C7', ink: '#1D1A33', muted: '#5B5470', accent: '#00A396', line: '#F0D3A6' },
    font: { display: 'Bungee', displayWeight: 400, displayLineHeight: 1.05, displayTracking: 0, text: 'Nunito' },
    margin: 112, radius: 24, motion: { effect: 'rise', duration: 550, stagger: 100 },
  }),
  style({
    id: 'dos', name: 'DOS', dark: true, mood: ['retro', 'technical', 'computer', 'fun'],
    color: { bg: '#0A2A8A', surface: '#12379E', ink: '#F2F2F2', muted: '#B9C4EA', accent: '#FFE14D', line: '#2B4DB3' },
    font: { display: 'VT323', displayWeight: 400, displayLineHeight: 1.0, displayTracking: 0, text: 'VT323' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 380, stagger: 60 },
  }),
  style({
    id: 'constructivist', name: 'Constructivist', dark: false, mood: ['bold', 'vintage', 'loud', 'poster'],
    color: { bg: '#EFE6D6', surface: '#E3D6BF', ink: '#141414', muted: '#4A443C', accent: '#C8102E', line: '#CDBFA6' },
    font: { display: 'Bebas Neue', displayWeight: 400, displayLineHeight: 0.98, displayTracking: 0, displayUpper: true, text: 'Archivo' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 450, stagger: 80 },
  }),
  style({
    id: 'mid-century', name: 'Mid-Century', dark: false, mood: ['retro', 'warm', 'friendly', 'design'],
    color: { bg: '#F5EEDF', surface: '#EADFC8', ink: '#2B2118', muted: '#65553F', accent: '#1F7A72', line: '#D9C9A8' },
    font: { display: 'Righteous', displayWeight: 400, displayLineHeight: 1.05, displayTracking: -1, text: 'Work Sans' },
    margin: 120, radius: 20, motion: { effect: 'rise', duration: 600, stagger: 110 },
  }),
  style({
    id: 'woodtype', name: 'Woodtype', dark: false, mood: ['vintage', 'western', 'bold', 'event'],
    color: { bg: '#F2E6CF', surface: '#E8D7B5', ink: '#2A1A10', muted: '#5F4A35', accent: '#B3261E', line: '#D4BE93' },
    font: { display: 'Rye', displayWeight: 400, displayLineHeight: 1.1, displayTracking: 0, text: 'Libre Franklin' },
    margin: 120, radius: 4, motion: { effect: 'wipe', duration: 500, stagger: 90 },
  }),
  style({
    id: 'silent-film', name: 'Silent Film', dark: true, mood: ['vintage', 'dramatic', 'elegant', 'story'],
    color: { bg: '#0F0F0F', surface: '#1B1B1B', ink: '#F4F1EA', muted: '#A9A49A', accent: '#C9B27C', line: '#2F2F2F' },
    font: { display: 'Poiret One', displayWeight: 400, displayLineHeight: 1.05, displayTracking: 0, text: 'DM Sans' },
    margin: 144, radius: 0, motion: { effect: 'fade', duration: 900, stagger: 160 },
  }),
  style({
    id: 'bento', name: 'Bento', dark: false, mood: ['modern', 'clean', 'product', 'startup'],
    color: { bg: '#F2F2F5', surface: '#FFFFFF', ink: '#111114', muted: '#5A5A66', accent: '#FF5A1F', line: '#DDDDE3' },
    font: { display: 'Hanken Grotesk', displayWeight: 800, displayLineHeight: 1.0, displayTracking: -3, text: 'Hanken Grotesk' },
    margin: 112, radius: 28, motion: { effect: 'rise', duration: 550, stagger: 100 },
  }),
  style({
    id: 'monochrome', name: 'Monochrome', dark: false, mood: ['minimal', 'technical', 'modern', 'serious'],
    color: { bg: '#FFFFFF', surface: '#F2F2F2', ink: '#0A0A0A', muted: '#555555', accent: '#0A0A0A', line: '#D6D6D6' },
    font: { display: 'Space Mono', displayWeight: 700, displayLineHeight: 1.08, displayTracking: -2, text: 'Space Mono' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 400, stagger: 70 },
  }),
  style({
    id: 'material', name: 'Material', dark: false, mood: ['modern', 'friendly', 'product', 'clean'],
    color: { bg: '#FEF7FF', surface: '#F3EDF7', ink: '#1D1B20', muted: '#49454F', accent: '#6750A4', line: '#E7E0EC' },
    font: { display: 'Roboto', displayWeight: 700, displayLineHeight: 1.05, displayTracking: -1, text: 'Roboto' },
    margin: 120, radius: 24, motion: { effect: 'rise', duration: 500, stagger: 90 },
  }),
  style({
    id: 'duotone', name: 'Duotone', dark: true, mood: ['bold', 'modern', 'creator', 'dark'],
    color: { bg: '#1A1A2E', surface: '#232342', ink: '#F5F5FA', muted: '#A9A9C8', accent: '#E94560', line: '#34345A' },
    font: { display: 'Big Shoulders Display', displayWeight: 800, displayLineHeight: 0.98, displayTracking: 0, text: 'Inter' },
    margin: 112, radius: 8, motion: { effect: 'wipe', duration: 450, stagger: 80 },
  }),
  style({
    id: 'swiss-red', name: 'Swiss Red', dark: false, mood: ['clean', 'confident', 'design', 'corporate'],
    color: { bg: '#FFFFFF', surface: '#F2F2F2', ink: '#0D0D0D', muted: '#555555', accent: '#E30613', line: '#DDDDDD' },
    font: { display: 'Inter Tight', displayWeight: 800, displayLineHeight: 0.98, displayTracking: -3, text: 'Inter Tight' },
    margin: 112, radius: 0, motion: { effect: 'wipe', duration: 450, stagger: 80 },
  }),
  style({
    id: 'earthy', name: 'Earthy', dark: false, mood: ['calm', 'nature', 'warm', 'organic'],
    color: { bg: '#F1EDE4', surface: '#E6DFD1', ink: '#2B2620', muted: '#625A4E', accent: '#8A5A3C', line: '#D3C9B6' },
    font: { display: 'Gloock', displayWeight: 400, displayLineHeight: 1.05, displayTracking: -1, text: 'Figtree' },
    margin: 128, radius: 12, motion: { effect: 'fade', duration: 700, stagger: 120 },
  }),
  style({
    id: 'sports', name: 'Sports', dark: true, mood: ['bold', 'energetic', 'event', 'loud'],
    color: { bg: '#0E1A2B', surface: '#16263D', ink: '#F2F5F9', muted: '#A7B4C6', accent: '#F5B700', line: '#263A57' },
    font: { display: 'Teko', displayWeight: 600, displayLineHeight: 0.95, displayTracking: 0, displayUpper: true, text: 'Archivo' },
    margin: 112, radius: 6, motion: { effect: 'wipe', duration: 380, stagger: 60 },
  }),
  style({
    id: 'ruby', name: 'Ruby', dark: false, mood: ['elegant', 'classic', 'bold', 'editorial'],
    color: { bg: '#FFFFFF', surface: '#F7EEF0', ink: '#1F1416', muted: '#5E4B50', accent: '#B0123A', line: '#E8D5DA' },
    font: { display: 'DM Serif Text', displayWeight: 400, displayLineHeight: 1.05, displayTracking: -1, text: 'DM Sans' },
    margin: 128, radius: 8, motion: { effect: 'fade', duration: 650, stagger: 120 },
  }),
]

export const styleById = (id: string): Style | undefined => styles.find((s) => s.id === id)

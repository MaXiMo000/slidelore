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
]

export const styleById = (id: string): Style | undefined => styles.find((s) => s.id === id)

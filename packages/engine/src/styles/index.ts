import type { Style } from '../spec.ts'

export const nightEditorial: Style = {
  id: 'night-editorial',
  name: 'Night Editorial',
  dark: true,
  mood: ['bold', 'editorial', 'warm'],
  color: { bg: '#0E0D0B', surface: '#1A1815', ink: '#F3EEE4', muted: '#9A9183', accent: '#FF5A36', line: '#3A352E' },
  font: {
    display: 'Fraunces',
    displayWeight: 600,
    displayLineHeight: 1.02,
    displayTracking: -2,
    displayUpper: false,
    text: 'Instrument Sans',
    textWeight: 400,
  },
  margin: 128,
  radius: 0,
  motion: { effect: 'rise', duration: 700, stagger: 120 },
}

export const swissPaper: Style = {
  id: 'swiss-paper',
  name: 'Swiss Paper',
  dark: false,
  mood: ['clean', 'confident', 'corporate'],
  color: { bg: '#F4F1EA', surface: '#E8E3D8', ink: '#111111', muted: '#6B6B6B', accent: '#0047FF', line: '#C9C3B6' },
  font: {
    display: 'Archivo',
    displayWeight: 800,
    displayLineHeight: 0.95,
    displayTracking: -3,
    displayUpper: true,
    text: 'Archivo',
    textWeight: 400,
  },
  margin: 112,
  radius: 0,
  motion: { effect: 'wipe', duration: 500, stagger: 90 },
}

export const styles: Style[] = [nightEditorial, swissPaper]

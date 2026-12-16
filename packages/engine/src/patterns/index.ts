import type { Pattern } from '../spec.ts'
import { bigNumber } from './big-number.ts'
import { threePillars } from './three-pillars.ts'
import { title } from './title.ts'

// Content shapes differ per pattern, so the registry is typed loosely.
export const patterns: Pattern<any>[] = [title, bigNumber, threePillars]

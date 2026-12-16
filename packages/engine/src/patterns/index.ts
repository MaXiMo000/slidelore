import type { Pattern } from '../spec.ts'
import { callToAction, thankYou } from './closers.ts'
import { bigNumber, beforeAfter, donutShare, growthChart, statTrio } from './numbers.ts'
import { agenda, sectionBreak, title } from './openers.ts'
import { quote, team } from './people.ts'
import { comparisonTable, featureHero, pricing } from './product.ts'
import { marketSize, problem, theAsk } from './story.ts'
import { grid2x2, processSteps, roadmap, threePillars, timeline, twoOptions } from './structure.ts'
import { keyIdea, question, recap } from './teaching.ts'

// Content shapes differ per pattern, so the registry is typed loosely.
export const patterns: Pattern<any>[] = [
  title, agenda, sectionBreak,
  bigNumber, statTrio, beforeAfter, growthChart, donutShare,
  threePillars, twoOptions, grid2x2, processSteps, timeline, roadmap,
  quote, team,
  featureHero, comparisonTable, pricing,
  problem, marketSize, theAsk,
  keyIdea, question, recap,
  callToAction, thankYou,
]

export const patternById = (id: string): Pattern<any> | undefined => patterns.find((p) => p.id === id)

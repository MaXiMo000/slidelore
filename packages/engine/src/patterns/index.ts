import type { Pattern } from '../spec.ts'
import { funnel, kpiGrid, lineTrend, ranking } from './charts.ts'
import { callToAction, thankYou } from './closers.ts'
import { cycle, matrix, prosCons, pyramid, venn } from './diagrams.ts'
import { bigNumber, beforeAfter, donutShare, growthChart, statTrio } from './numbers.ts'
import { agenda, schedule, sectionBreak, title } from './openers.ts'
import { quote, team, testimonialTrio } from './people.ts'
import { codeSnippet, comparisonTable, featureHero, pricing } from './product.ts'
import { marketSize, problem, theAsk } from './story.ts'
import { grid2x2, processSteps, roadmap, threePillars, timeline, twoOptions } from './structure.ts'
import { definition, faq, keyIdea, question, recap } from './teaching.ts'

// Content shapes differ per pattern, so the registry is typed loosely.
export const patterns: Pattern<any>[] = [
  title, agenda, sectionBreak, schedule,
  bigNumber, statTrio, beforeAfter, growthChart, donutShare, kpiGrid, lineTrend, ranking, funnel,
  threePillars, twoOptions, grid2x2, processSteps, timeline, roadmap, prosCons, matrix, cycle, pyramid, venn,
  quote, team, testimonialTrio,
  featureHero, comparisonTable, pricing, codeSnippet,
  problem, marketSize, theAsk,
  keyIdea, question, recap, faq, definition,
  callToAction, thankYou,
]

export const patternById = (id: string): Pattern<any> | undefined => patterns.find((p) => p.id === id)

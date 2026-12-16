import type { Pattern } from '../spec.ts'
import { funnel, kpiGrid, lineTrend, ranking } from './charts.ts'
import { callToAction, thankYou } from './closers.ts'
import { cycle, matrix, prosCons, pyramid, venn } from './diagrams.ts'
import { calendar, exitTicket, timetable, workedExample, youAreHere } from './classroom.ts'
import { causeEffect, decisionTree, hubSpoke, journey, orgChart } from './flows.ts'
import { abTest, milestone, rating, themes, trendTiles } from './insights.ts'
import { activity, doDont, glossary, instructions, mythFact, quiz, swot } from './lessons.ts'
import { bigNumber, beforeAfter, donutShare, growthChart, statTrio } from './numbers.ts'
import { agenda, schedule, sectionBreak, title } from './openers.ts'
import { quote, team, testimonialTrio } from './people.ts'
import { caseStudy, changelog, featureGrid, persona, solution, techStack } from './pitch.ts'
import { codeSnippet, comparisonTable, featureHero, pricing } from './product.ts'
import { fromTo, iceberg, spectrum, stairs, topList, venn3 } from './shapes.ts'
import { chat, openRoles, socialPost, speakers } from './social.ts'
import { marketSize, problem, theAsk } from './story.ts'
import { grid2x2, processSteps, roadmap, threePillars, timeline, twoOptions } from './structure.ts'
import { dataTable, dotShare, equation, progressGoal, stackedBars, waterfall } from './tables.ts'
import { aboutMe, breakSlide, contact, countdown, logoWall, objectives, spotlight } from './talk.ts'
import { definition, faq, keyIdea, question, recap } from './teaching.ts'
import { checklist, decision, gantt, kanban, nextSteps, okrs, risks, statusReport } from './work.ts'

// Content shapes differ per pattern, so the registry is typed loosely. Grouped by intent, in the order the library shows them.
export const patterns: Pattern<any>[] = [
  title, agenda, objectives, youAreHere, sectionBreak, schedule, countdown, breakSlide,
  bigNumber, statTrio, beforeAfter, growthChart, donutShare, kpiGrid, lineTrend, ranking, funnel, dataTable, waterfall, stackedBars, progressGoal, dotShare, equation, rating, trendTiles, abTest,
  threePillars, twoOptions, grid2x2, processSteps, timeline, roadmap, prosCons, matrix, cycle, pyramid, venn, venn3, swot, hubSpoke, causeEffect, decisionTree, journey, spectrum, iceberg, stairs, topList, fromTo,
  quote, team, testimonialTrio, socialPost, chat, aboutMe, spotlight, speakers, orgChart, logoWall,
  featureHero, featureGrid, comparisonTable, pricing, codeSnippet, changelog, techStack, persona,
  problem, solution, marketSize, caseStudy, themes, milestone, theAsk,
  keyIdea, question, quiz, recap, faq, definition, glossary, activity, workedExample, mythFact, instructions, doDont, timetable, exitTicket,
  statusReport, okrs, kanban, risks, decision, gantt, calendar, checklist, nextSteps, openRoles,
  contact, callToAction, thankYou,
]

export const patternById = (id: string): Pattern<any> | undefined => patterns.find((p) => p.id === id)

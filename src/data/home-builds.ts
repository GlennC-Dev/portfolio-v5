import {
  ChartBar,
  Coins,
  PaperPlaneTilt,
  ChatCircleDots,
  Basket,
  CheckCircle,
  Table,
  FileText,
} from '@/components/slab'
import type { Icon } from '@/components/slab'

/**
 * The two scrolling chip rows in Home's "AI Builds" card.
 *
 * They carry the real project names from the Projects page: row one is that
 * page's top row of cards, row two is the bottom row. If a card is renamed
 * or added in ProjectsGrid.tsx, change it here too.
 */
export type HomeBuild = { name: string; Icon: Icon }

export const HOME_BUILD_ROWS: [HomeBuild[], HomeBuild[]] = [
  [
    { name: 'Data Visualizations', Icon: ChartBar },
    { name: 'Financial Process Improvement', Icon: Coins },
    { name: 'Daily Information Assistant', Icon: PaperPlaneTilt },
    { name: 'AI-Driven Portfolio Chatbot', Icon: ChatCircleDots },
    { name: 'Laundromat Management System', Icon: Basket },
  ],
  [
    { name: 'Completion Rate', Icon: CheckCircle },
    { name: 'Apps Script Reports', Icon: Table },
    { name: 'Technical Writing', Icon: FileText },
  ],
]

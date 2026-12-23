/**
 * The Quick view (/quick): the portfolio as one scrolling page. Everything
 * except the four cards below is read from the data files the rest of the
 * site uses (profile, capabilities, experience, certifications).
 *
 * The four cards follow the Projects page: names and lines match its cards
 * (ProjectsGrid.tsx), so if one is renamed there, change it here too.
 * Covers are in public/quick/ (960x540). To add a project, add an entry and
 * drop its cover next to the others.
 */
export type QuickProject = { name: string; line: string; cover: string }

export const QUICK_PROJECTS: QuickProject[] = [
  {
    name: 'Data Visualizations',
    line: 'Dashboards made for self-service consumption and automated delivery.',
    cover: '/quick/dataviz.jpg',
  },
  {
    name: 'Completion Rate',
    line: 'A KPI redesign from ticket volume to workload completion, sustaining a 95-98% completion rate.',
    cover: '/quick/completion.jpg',
  },
  {
    name: 'Financial Process Improvement',
    line: 'A Lean Six Sigma case study: DMAIC applied to a finance workflow, from baseline to modeled outcome.',
    cover: '/quick/lss.jpg',
  },
  {
    name: 'Apps Script Reports',
    line: 'Scripted reports, form maintenance, and internal tooling that replace recurring manual work.',
    cover: '/quick/appscript.jpg',
  },
]

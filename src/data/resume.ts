/* UNUSED-MARK (Dec 23): the printable resume page. Kept aside, not linked from anywhere (reachable only at /resume). Glenn's own resume is the one in use; repurpose this for the quick view or delete. Find all with: grep -rn "UNUSED-MARK" src */
/**
 * The Resume page (/resume): a selection from the full site, not a copy of it.
 * Work history, credentials and the summary line are read from the same files
 * the other pages use (experience.ts, certifications.ts, profile.ts), so an
 * edit there shows up here. Only the two lists below are written for the
 * resume itself.
 */

/** The four projects shown. Names and lines follow the Projects page cards
 *  (ProjectsGrid.tsx); if one is renamed there, change it here too. */
export const RESUME_PROJECTS = [
  {
    name: 'Data Visualizations',
    line: 'Dashboards made for self-service consumption and automated delivery.',
  },
  {
    name: 'Completion Rate',
    line: 'A KPI redesign from ticket volume to workload completion, sustaining a 95-98% completion rate.',
  },
  {
    name: 'Financial Process Improvement',
    line: 'A Lean Six Sigma case study: DMAIC applied to a finance workflow, from baseline to modeled outcome.',
  },
  {
    name: 'Apps Script Reports',
    line: 'Scripted reports, form maintenance, and internal tooling that replace recurring manual work.',
  },
] as const

/** Grouped from the tools, stages and certificates already on the site. */
export const RESUME_SKILLS = [
  { label: 'BI and reporting', items: 'Tableau, Power BI, Power Query, dashboard design' },
  { label: 'Automation', items: 'n8n, Google Apps Script, Google Workspace, Microsoft 365' },
  { label: 'Languages', items: 'SQL, Python' },
  { label: 'Process', items: 'Lean Six Sigma, requirements, process mapping, technical writing (20+ knowledge articles)' },
] as const

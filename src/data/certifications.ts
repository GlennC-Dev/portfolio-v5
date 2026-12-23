export interface Certification {
  name: string
  issuer: string
  issued: string
  /** Certificates carry an ID. The degree does not: it carries `note` instead. */
  credentialId?: string
  /** Set on the degree only; the resume lists it under Education, not with the certificates. */
  kind?: 'degree'
  /** Shown in the ID slot when there is no credentialId, e.g. the degree's major. */
  note?: { label: string; value: string }
}

/** Listed in display order: the degree, then the Lean Six Sigma path, then the Programiz certificates. */
export const CERTIFICATIONS: Certification[] = [
  {
    name: 'Bachelor of Science in Computer Studies',
    issuer: 'University of the City of Manila',
    issued: '2013',
    kind: 'degree',
    note: { label: 'Major', value: 'Information Technology' },
  },
  {
    name: 'Lean Six Sigma Green Belt',
    issuer: 'Process Doctors Academy',
    issued: 'Apr 2024',
    credentialId: 'LSSGB-1714052159-11372-11048',
  },
  {
    name: 'AI-Enabled Lean Six Sigma Practitioner',
    issuer: 'Process Doctors Academy',
    issued: 'Oct 2023',
    credentialId: 'AILSSP-1697286707-89622-11048',
  },
  {
    name: 'Lean Six Sigma Yellow Belt',
    issuer: 'Process Doctors Academy',
    issued: 'Jan 2023',
    credentialId: 'LSSYB-1672930349-2001-11048',
  },
  {
    name: 'Python Mastery',
    issuer: 'Programiz',
    issued: 'Sep 2024',
    credentialId: '0D1886E8797B',
  },
  {
    name: 'SQL Basics',
    issuer: 'Programiz',
    issued: 'May 2024',
    credentialId: '3FF64426D575',
  },
]

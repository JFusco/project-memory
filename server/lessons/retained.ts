// Shared by the local reader and the paired checkout list. Apply this before
// filtering prose so a fully withheld checkout is still distinguishable.
export const retainedReports = `
  FROM lesson_candidates c
  JOIN records r ON r.id=c.source
  JOIN sessions u ON u.id=r.session
  JOIN lesson_policy l ON l.id=1`;

export const retainedWhere = `
  r.kind='checkpoint' AND r.status='ready' AND r.corrected IS NULL
  AND r.created>l.opened AND c.created>?`;
